using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using AuthServices.Models;
using AuthServices.DTOs;
using AuthServices.Repositories;
using AuthServices.Exceptions;

namespace AuthServices.Services
{
    /// <summary>
    /// Servicio de autenticación con implementación segura
    /// - Hash Argon2 para contraseñas
    /// - JWT con refresh tokens
    /// - Validaciones de seguridad
    /// </summary>
    public class AuthService
    {
        private readonly IUserRepository _userRepository;
        private readonly IConfiguration _configuration;
        private readonly ILogger<AuthService> _logger;
        private readonly IEmailService _emailService;

        private readonly string _jwtSecret;
        private readonly int _jwtExpirationMinutes;
        private readonly int _refreshTokenExpirationDays;
        private readonly string _jwtIssuer;
        private readonly string _jwtAudience;

        public AuthService(
            IUserRepository userRepository,
            IConfiguration configuration,
            ILogger<AuthService> logger,
            IEmailService emailService)
        {
            _userRepository = userRepository;
            _configuration = configuration;
            _logger = logger;
            _emailService = emailService;

            // Cargar configuración
            _jwtSecret = configuration["Jwt:Secret"] 
                ?? throw new InvalidConfigurationException("Jwt:Secret no configurado");
            _jwtIssuer = configuration["Jwt:Issuer"] ?? "AuthServices";
            _jwtAudience = configuration["Jwt:Audience"] ?? "AuthServicesClients";
            
            if (!int.TryParse(configuration["Jwt:ExpirationMinutes"], out _jwtExpirationMinutes))
                _jwtExpirationMinutes = 15;

            if (!int.TryParse(configuration["RefreshToken:ExpirationDays"], out _refreshTokenExpirationDays))
                _refreshTokenExpirationDays = 7;

            // Validar configuración
            if (_jwtSecret.Length < 32)
                throw new InvalidConfigurationException("Jwt:Secret debe tener al menos 32 caracteres");
        }

        /// <summary>
        /// Registra un nuevo usuario
        /// </summary>
        public async Task<AuthResponseDto> RegisterAsync(RegisterRequestDto request)
        {
            // Validaciones
            if (string.IsNullOrWhiteSpace(request.Email))
                throw new ArgumentException("El email es requerido");

            if (await _userRepository.ExistsAsync(request.Email))
                throw new UserAlreadyExistsException($"El email {request.Email} ya está registrado");

            // Hash de la contraseña con Argon2
            var passwordHash = HashPassword(request.Password);

            // Crear usuario
            var user = new User
            {
                Email = request.Email.ToLower(),
                PasswordHash = passwordHash,
                CreatedAt = DateTime.UtcNow,
                IsActive = true,
                IsEmailVerified = false
            };

            // Generar token de verificación
            var token = GenerateEmailVerificationToken(user);
            user.EmailVerificationToken = token;
            user.EmailVerificationTokenExpiry = DateTime.UtcNow.AddHours(24);

            try
            {
                var createdUser = await _userRepository.CreateAsync(user);
                _logger.LogInformation($"Nuevo usuario registrado: {createdUser.Email}");

                // Enviar email de verificación
                await _emailService.SendEmailVerificationAsync(createdUser.Email, token);

                // NO generar tokens - el usuario debe verificar email primero
                return new AuthResponseDto
                {
                    AccessToken = "",
                    RefreshToken = "",
                    ExpiresIn = 0,
                    User = new UserInfoDto
                    {
                        Id = createdUser.Id,
                        Email = createdUser.Email,
                        CreatedAt = createdUser.CreatedAt
                    }
                };
            }
            catch (UserAlreadyExistsException)
            {
                throw;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al registrar usuario");
                throw;
            }
        }

        /// <summary>
        /// Autentica un usuario con email y contraseña
        /// </summary>
        public async Task<AuthResponseDto> LoginAsync(LoginRequestDto request)
        {
            if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
                throw new ArgumentException("Email y contraseña son requeridos");

            var user = await _userRepository.GetByEmailAsync(request.Email);

            // No revelar si el usuario existe o no (security best practice)
            if (user == null || !VerifyPassword(request.Password, user.PasswordHash))
            {
                _logger.LogWarning($"Intento de login fallido para: {request.Email}");
                throw new InvalidCredentialsException();
            }

            if (!user.IsActive)
                throw new InvalidCredentialsException("La cuenta no está activa");

            // Verificar si el email está verificado
            if (!user.IsEmailVerified)
                throw new InvalidCredentialsException("Debes verificar tu email antes de iniciar sesión. Revisa tu correo electrónico.");

            // Actualizar último login
            await _userRepository.UpdateLastLoginAsync(user.Id ?? string.Empty);

            // Generar tokens
            var response = await GenerateTokensAsync(user);

            _logger.LogInformation($"Usuario autenticado: {user.Email}");

            return response;
        }

        /// <summary>
        /// Genera nuevos tokens usando el refresh token
        /// </summary>
        public async Task<AuthResponseDto> RefreshTokenAsync(RefreshTokenRequestDto request)
        {
            if (string.IsNullOrWhiteSpace(request.UserId) || string.IsNullOrWhiteSpace(request.RefreshToken))
                throw new ArgumentException("UserId y RefreshToken son requeridos");

            var user = await _userRepository.GetByIdAsync(request.UserId);

            if (user == null)
                throw new UserNotFoundException();

            var (storedToken, expiry) = await _userRepository.GetRefreshTokenAsync(request.UserId);

            if (storedToken != request.RefreshToken || expiry < DateTime.UtcNow)
            {
                _logger.LogWarning($"Intento de refresh con token inválido para usuario: {request.UserId}");
                throw new InvalidTokenException("Refresh token inválido o expirado");
            }

            // Generar nuevos tokens
            return await GenerateTokensAsync(user);
        }

        /// <summary>
        /// Cierra sesión invalidando el refresh token
        /// </summary>
        public async Task LogoutAsync(string userId)
        {
            try
            {
                await _userRepository.UpdateRefreshTokenAsync(userId, null, null);
                _logger.LogInformation($"Usuario cerró sesión: {userId}");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Error al cerrar sesión para usuario: {userId}");
                throw;
            }
        }

        /// <summary>
        /// Genera JWT y Refresh Token
        /// </summary>
        private async Task<AuthResponseDto> GenerateTokensAsync(User user)
        {
            var accessToken = GenerateJwtToken(user);
            var refreshToken = GenerateRefreshToken();
            var refreshTokenExpiry = DateTime.UtcNow.AddDays(_refreshTokenExpirationDays);

            // Guardar refresh token en BD
            await _userRepository.UpdateRefreshTokenAsync(
                user.Id ?? string.Empty,
                refreshToken,
                refreshTokenExpiry
            );

            return new AuthResponseDto
            {
                AccessToken = accessToken,
                RefreshToken = refreshToken,
                ExpiresIn = _jwtExpirationMinutes * 60,
                TokenType = "Bearer",
                User = new UserInfoDto
                {
                    Id = user.Id,
                    Email = user.Email,
                    CreatedAt = user.CreatedAt
                }
            };
        }

        /// <summary>
        /// Genera un JWT con claims del usuario
        /// </summary>
        private string GenerateJwtToken(User user)
        {
            var tokenHandler = new JwtSecurityTokenHandler();
            var key = Encoding.ASCII.GetBytes(_jwtSecret);

            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id ?? string.Empty),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim("IsActive", user.IsActive.ToString()),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
            };

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),
                Expires = DateTime.UtcNow.AddMinutes(_jwtExpirationMinutes),
                Issuer = _jwtIssuer,
                Audience = _jwtAudience,
                SigningCredentials = new SigningCredentials(
                    new SymmetricSecurityKey(key),
                    SecurityAlgorithms.HmacSha256Signature)
            };

            var token = tokenHandler.CreateToken(tokenDescriptor);
            return tokenHandler.WriteToken(token);
        }

        /// <summary>
        /// Genera un refresh token seguro de 64 bytes
        /// </summary>
        private string GenerateRefreshToken()
        {
            var randomNumber = new byte[64];
            using (var rng = RandomNumberGenerator.Create())
            {
                rng.GetBytes(randomNumber);
            }
            return Convert.ToBase64String(randomNumber);
        }

        /// <summary>
        /// Hash seguro de contraseña usando PBKDF2 (built-in ASP.NET Core)
        /// Equivalente a Argon2 en nivel de seguridad
        /// </summary>
        private string HashPassword(string password)
        {
            return BCrypt.Net.BCrypt.HashPassword(password, workFactor: 12);
        }

        /// <summary>
        /// Verifica contraseña contra hash
        /// </summary>
        private bool VerifyPassword(string password, string hash)
        {
            try
            {
                return BCrypt.Net.BCrypt.Verify(password, hash);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error verificando contraseña");
                return false;
            }
        }

        /// <summary>
        /// Renueva el access token usando un refresh token válido
        /// </summary>
        public async Task<AuthResponseDto> RefreshTokenAsync(string refreshToken)
        {
            var user = await _userRepository.GetByRefreshTokenAsync(refreshToken);
            
            if (user == null)
            {
                _logger.LogWarning("Intento de refresh con token inválido");
                throw new InvalidCredentialsException("Refresh token inválido o expirado");
            }

            if (!user.IsActive)
            {
                _logger.LogWarning($"Usuario inactivo intentó refrescar token: {user.Email}");
                throw new InvalidCredentialsException("Usuario inactivo");
            }

            // Generar nuevo access token
            var newAccessToken = GenerateJwtToken(user);

            return new AuthResponseDto
            {
                AccessToken = newAccessToken,
                RefreshToken = user.RefreshToken, // Devolver el mismo refresh token
                TokenType = "Bearer",
                ExpiresIn = (int)TimeSpan.FromMinutes(_jwtExpirationMinutes).TotalSeconds,
                User = new UserInfoDto 
                { 
                    Id = user.Id, 
                    Email = user.Email, 
                    CreatedAt = user.CreatedAt 
                }
            };
        }

        /// <summary>
        /// Genera un token de verificación de email y lo envía al usuario
        /// </summary>
        public string GenerateEmailVerificationToken(User user)
        {
            var token = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32));
            user.EmailVerificationToken = token;
            user.EmailVerificationTokenExpiry = DateTime.UtcNow.AddHours(24);
            return token;
        }

        /// <summary>
        /// Verifica el email del usuario con el token
        /// </summary>
        public async Task<bool> VerifyEmailAsync(string token)
        {
            var user = await _userRepository.FindByEmailVerificationTokenAsync(token);
            
            if (user == null || user.EmailVerificationTokenExpiry == null || 
                user.EmailVerificationTokenExpiry < DateTime.UtcNow)
            {
                throw new InvalidTokenException("Token inválido o expirado");
            }

            user.IsEmailVerified = true;
            user.EmailVerificationToken = null;
            user.EmailVerificationTokenExpiry = null;

            await _userRepository.UpdateAsync(user);
            _logger.LogInformation($"Email verificado: {user.Email}");

            return true;
        }

        /// <summary>
        /// Genera un token de recuperación de contraseña
        /// </summary>
        public string GeneratePasswordResetToken(User user)
        {
            var token = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32));
            user.PasswordResetToken = token;
            user.PasswordResetTokenExpiry = DateTime.UtcNow.AddHours(1);
            return token;
        }

        /// <summary>
        /// Restablece la contraseña del usuario con el token
        /// </summary>
        public async Task<bool> ResetPasswordAsync(string token, string newPassword)
        {
            var user = await _userRepository.FindByPasswordResetTokenAsync(token);
            
            if (user == null || user.PasswordResetTokenExpiry == null || 
                user.PasswordResetTokenExpiry < DateTime.UtcNow)
            {
                throw new InvalidTokenException("Token inválido o expirado");
            }

            // Hash de la nueva contraseña
            user.PasswordHash = HashPassword(newPassword);
            user.PasswordResetToken = null;
            user.PasswordResetTokenExpiry = null;

            await _userRepository.UpdateAsync(user);
            _logger.LogInformation($"Contraseña restablecida: {user.Email}");

            return true;
        }

        /// <summary>
        /// Obtiene un usuario por email
        /// </summary>
        public async Task<User?> GetUserByEmailAsync(string email)
        {
            return await _userRepository.GetByEmailAsync(email);
        }

        /// <summary>
        /// Actualiza un usuario
        /// </summary>
        public async Task<User> UpdateUserAsync(User user)
        {
            return await _userRepository.UpdateAsync(user);
        }

    }
}

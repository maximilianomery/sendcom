using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Cors;
using System.Security.Claims;
using AuthServices.DTOs;
using AuthServices.Services;
using AuthServices.Exceptions;

namespace AuthServices.Controllers
{
    /// <summary>
    /// Controlador de autenticación - Endpoints seguros para login, registro y renovación de tokens
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    [Produces("application/json")]
    [EnableCors("AllowWithCredentials")]
    public class AuthController : ControllerBase
    {
        private readonly AuthService _authService;
        private readonly IEmailService _emailService;
        private readonly ILogger<AuthController> _logger;

        public AuthController(AuthService authService, IEmailService emailService, ILogger<AuthController> logger)
        {
            _authService = authService;
            _emailService = emailService;
            _logger = logger;
        }

        /// <summary>
        /// Registra un nuevo usuario
        /// </summary>
        /// <param name="request">Datos de registro con email y contraseña</param>
        /// <returns>Token JWT y Refresh Token</returns>
        /// <response code="200">Usuario registrado exitosamente</response>
        /// <response code="400">Datos inválidos o email ya existe</response>
        /// <response code="500">Error del servidor</response>
        [HttpPost("register")]
        [ProducesResponseType(typeof(AuthResponseDto), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<ActionResult<AuthResponseDto>> Register([FromBody] RegisterRequestDto request)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                var response = await _authService.RegisterAsync(request);
                
                // Establecer cookies HTTP-only para mayor seguridad
                var isProduction = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") == "Production";
                var cookieOptions = new CookieOptions
                {
                    HttpOnly = true,
                    Secure = isProduction,
                    SameSite = SameSiteMode.Lax,
                    Expires = DateTimeOffset.UtcNow.AddSeconds(response.ExpiresIn)
                };
                
                Response.Cookies.Append("accessToken", response.AccessToken, cookieOptions);
                
                var refreshTokenCookieOptions = new CookieOptions
                {
                    HttpOnly = true,
                    Secure = isProduction,
                    SameSite = SameSiteMode.Lax,
                    Expires = DateTimeOffset.UtcNow.AddDays(7)
                };
                
                Response.Cookies.Append("refreshToken", response.RefreshToken, refreshTokenCookieOptions);
                
                return Ok(new 
                { 
                    response.ExpiresIn,
                    response.TokenType,
                    response.AccessToken,
                    response.User,
                    message = "Registro exitoso"
                });
            }
            catch (Exception)
            {
                // Las excepciones se manejan en el ErrorHandlingMiddleware
                throw;
            }
        }

        /// <summary>
        /// Autentica un usuario con email y contraseña
        /// </summary>
        /// <param name="request">Credenciales del usuario</param>
        /// <returns>Token JWT y Refresh Token</returns>
        /// <response code="200">Autenticación exitosa</response>
        /// <response code="400">Credenciales inválidas</response>
        /// <response code="500">Error del servidor</response>
        [HttpPost("login")]
        [ProducesResponseType(typeof(AuthResponseDto), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<ActionResult<AuthResponseDto>> Login([FromBody] LoginRequestDto request)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                var response = await _authService.LoginAsync(request);
                
                // Establecer cookies HTTP-only para mayor seguridad
                var isProduction = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") == "Production";
                var cookieOptions = new CookieOptions
                {
                    HttpOnly = true,
                    Secure = isProduction, // Solo HTTPS en producción
                    SameSite = SameSiteMode.Lax,
                    Expires = DateTimeOffset.UtcNow.AddSeconds(response.ExpiresIn)
                };
                
                Response.Cookies.Append("accessToken", response.AccessToken, cookieOptions);
                
                var refreshTokenCookieOptions = new CookieOptions
                {
                    HttpOnly = true,
                    Secure = isProduction,
                    SameSite = SameSiteMode.Lax,
                    Expires = DateTimeOffset.UtcNow.AddDays(7) // Refresh token dura más
                };
                
                Response.Cookies.Append("refreshToken", response.RefreshToken, refreshTokenCookieOptions);
                
                // Retornar SOLO el access token en JSON (el refresh token está seguro en la cookie)
                return Ok(new 
                { 
                    response.ExpiresIn,
                    response.TokenType,
                    response.AccessToken,
                    response.User,
                    message = "Login exitoso"
                });
            }
            catch (Exception)
            {
                // Las excepciones se manejan en el ErrorHandlingMiddleware
                throw;
            }
        }

        /// <summary>
        /// Genera un nuevo JWT usando el Refresh Token
        /// </summary>
        /// <param name="request">Refresh token del usuario</param>
        /// <returns>Nuevo JWT y Refresh Token</returns>
        /// <response code="200">Token renovado exitosamente</response>
        /// <response code="400">Refresh token inválido o expirado</response>
        /// <response code="500">Error del servidor</response>
        [HttpPost("refresh-token")]
        [ProducesResponseType(typeof(AuthResponseDto), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<ActionResult<AuthResponseDto>> RefreshToken([FromBody] RefreshTokenRequestDto request)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                var response = await _authService.RefreshTokenAsync(request);
                return Ok(response);
            }
            catch (Exception)
            {
                // Las excepciones se manejan en el ErrorHandlingMiddleware
                throw;
            }
        }

        /// <summary>
        /// Cierra la sesión del usuario invalidando el Refresh Token
        /// </summary>
        /// <returns>Confirmación de logout</returns>
        /// <response code="200">Sesión cerrada exitosamente</response>
        /// <response code="401">No autorizado</response>
        /// <response code="500">Error del servidor</response>
        [HttpPost("logout")]
        [Authorize]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        [ProducesResponseType(StatusCodes.Status500InternalServerError)]
        public async Task<IActionResult> Logout()
        {
            try
            {
                var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

                if (string.IsNullOrEmpty(userId))
                    return Unauthorized(new { message = "No se puede determinar el usuario" });

                await _authService.LogoutAsync(userId);
                return Ok(new { message = "Sesión cerrada exitosamente" });
            }
            catch (Exception)
            {
                // Las excepciones se manejan en el ErrorHandlingMiddleware
                throw;
            }
        }

        /// <summary>
        /// Obtiene información del usuario actual autenticado
        /// </summary>
        /// <returns>Información del usuario</returns>
        /// <response code="200">Información obtenida</response>
        /// <response code="401">No autorizado</response>
        [HttpGet("me")]
        [Authorize]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public IActionResult GetMe()
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var email = User.FindFirst(ClaimTypes.Email)?.Value;

            if (string.IsNullOrEmpty(userId))
                return Unauthorized();

            return Ok(new
            {
                userId,
                email,
                timestamp = DateTime.UtcNow
            });
        }

        /// <summary>
        /// Renueva el access token usando el refresh token de la cookie
        /// </summary>
        /// <returns>Nuevo access token</returns>
        /// <response code="200">Nuevo token generado</response>
        /// <response code="401">Refresh token inválido o expirado</response>
        [HttpPost("refresh")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<ActionResult> Refresh()
        {
            try
            {
                var refreshToken = Request.Cookies["refreshToken"];
                
                if (string.IsNullOrEmpty(refreshToken))
                {
                    _logger.LogWarning("Intento de refresh sin token");
                    return Unauthorized(new { message = "Refresh token ausente" });
                }

                var response = await _authService.RefreshTokenAsync(refreshToken);
                
                // El nuevo access token se devuelve en JSON
                return Ok(new 
                { 
                    response.ExpiresIn,
                    response.TokenType,
                    response.AccessToken,
                    message = "Token renovado exitosamente"
                });
            }
            catch (Exception)
            {
                // Las excepciones se manejan en el ErrorHandlingMiddleware
                throw;
            }
        }

        /// <summary>
        /// Verifica el email del usuario con el token recibido por correo
        /// </summary>
        [HttpPost("verify-email")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> VerifyEmail([FromBody] VerifyEmailRequestDto request)
        {
            try
            {
                await _authService.VerifyEmailAsync(request.Token);
                return Ok(new { message = "Email verificado exitosamente" });
            }
            catch (Exception)
            {
                throw;
            }
        }

        /// <summary>
        /// Solicita recuperación de contraseña - envía email con token
        /// </summary>
        [HttpPost("forgot-password")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequestDto request)
        {
            try
            {
                var user = await _authService.GetUserByEmailAsync(request.Email);
                
                if (user == null)
                {
                    // Por seguridad, no revelar si el email existe o no
                    return Ok(new { message = "Si el email existe, recibirás un enlace de recuperación" });
                }

                var token = _authService.GeneratePasswordResetToken(user);
                await _authService.UpdateUserAsync(user);
                await _emailService.SendPasswordResetAsync(user.Email, token);

                return Ok(new { message = "Si el email existe, recibirás un enlace de recuperación" });
            }
            catch (Exception)
            {
                throw;
            }
        }

        /// <summary>
        /// Restablece la contraseña con el token recibido por correo
        /// </summary>
        [HttpPost("reset-password")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequestDto request)
        {
            try
            {
                await _authService.ResetPasswordAsync(request.Token, request.NewPassword);
                return Ok(new { message = "Contraseña restablecida exitosamente" });
            }
            catch (Exception)
            {
                throw;
            }
        }

        /// <summary>
        /// Reenvía el email de verificación
        /// </summary>
        [HttpPost("resend-verification")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> ResendVerification([FromBody] ForgotPasswordRequestDto request)
        {
            try
            {
                var user = await _authService.GetUserByEmailAsync(request.Email);
                
                if (user == null || user.IsEmailVerified)
                {
                    return Ok(new { message = "Si el email existe y no está verificado, recibirás un nuevo enlace" });
                }

                var token = _authService.GenerateEmailVerificationToken(user);
                await _authService.UpdateUserAsync(user);
                await _emailService.SendEmailVerificationAsync(user.Email, token);

                return Ok(new { message = "Si el email existe y no está verificado, recibirás un nuevo enlace" });
            }
            catch (Exception)
            {
                throw;
            }
        }
    }
}

namespace AuthServices.Models
{
    /// <summary>
    /// Modelo de usuario para autenticación y almacenamiento en base de datos
    /// </summary>
    public class User
    {
        /// <summary>
        /// Identificador único del usuario
        /// </summary>
        public string Id { get; set; } = Guid.NewGuid().ToString();

        /// <summary>
        /// Correo electrónico único del usuario
        /// </summary>
        public required string Email { get; set; }

        /// <summary>
        /// Hash seguro de la contraseña (Argon2)
        /// </summary>
        public required string PasswordHash { get; set; }

        /// <summary>
        /// Fecha de creación de la cuenta
        /// </summary>
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        /// <summary>
        /// Último login del usuario
        /// </summary>
        public DateTime? LastLogin { get; set; }

        /// <summary>
        /// Indica si la cuenta está activa
        /// </summary>
        public bool IsActive { get; set; } = true;

        /// <summary>
        /// Indica si el email ha sido verificado
        /// </summary>
        public bool IsEmailVerified { get; set; } = false;

        /// <summary>
        /// Token para verificación de email
        /// </summary>
        public string? EmailVerificationToken { get; set; }

        /// <summary>
        /// Expiración del token de verificación de email
        /// </summary>
        public DateTime? EmailVerificationTokenExpiry { get; set; }

        /// <summary>
        /// Token para recuperación de contraseña
        /// </summary>
        public string? PasswordResetToken { get; set; }

        /// <summary>
        /// Expiración del token de recuperación de contraseña
        /// </summary>
        public DateTime? PasswordResetTokenExpiry { get; set; }

        /// <summary>
        /// Token de refresco para renovar el JWT
        /// </summary>
        public string? RefreshToken { get; set; }

        /// <summary>
        /// Expiración del refresh token
        /// </summary>
        public DateTime? RefreshTokenExpiry { get; set; }
    }
}

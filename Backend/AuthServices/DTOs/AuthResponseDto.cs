namespace AuthServices.DTOs
{
    /// <summary>
    /// DTO para respuesta de autenticación
    /// </summary>
    public class AuthResponseDto
    {
        /// <summary>
        /// Token JWT de acceso
        /// </summary>
        public string AccessToken { get; set; } = string.Empty;

        /// <summary>
        /// Token de refresco para renovar el JWT
        /// </summary>
        public string RefreshToken { get; set; } = string.Empty;

        /// <summary>
        /// Expiración del token de acceso en segundos
        /// </summary>
        public int ExpiresIn { get; set; }

        /// <summary>
        /// Tipo de token (Bearer)
        /// </summary>
        public string TokenType { get; set; } = "Bearer";

        /// <summary>
        /// Información del usuario
        /// </summary>
        public UserInfoDto? User { get; set; }
    }

    /// <summary>
    /// Información básica del usuario en la respuesta
    /// </summary>
    public class UserInfoDto
    {
        public string? Id { get; set; }
        public string? Email { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}

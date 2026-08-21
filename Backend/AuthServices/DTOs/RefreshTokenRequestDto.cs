using System.ComponentModel.DataAnnotations;

namespace AuthServices.DTOs
{
    /// <summary>
    /// DTO para solicitud de renovación de token
    /// </summary>
    public class RefreshTokenRequestDto
    {
        /// <summary>
        /// ID del usuario
        /// </summary>
        [Required(ErrorMessage = "El userId es requerido")]
        public required string UserId { get; set; }

        /// <summary>
        /// Token de refresco para obtener un nuevo JWT
        /// </summary>
        [Required(ErrorMessage = "El refresh token es requerido")]
        public required string RefreshToken { get; set; }
    }
}

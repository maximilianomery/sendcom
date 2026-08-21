using AuthServices.Models;

namespace AuthServices.Repositories
{
    /// <summary>
    /// Interfaz para el repositorio de usuarios - agnóstica de la base de datos
    /// </summary>
    public interface IUserRepository
    {
        /// <summary>
        /// Obtiene un usuario por su email
        /// </summary>
        Task<User?> GetByEmailAsync(string email);

        /// <summary>
        /// Obtiene un usuario por su ID
        /// </summary>
        Task<User?> GetByIdAsync(string id);

        /// <summary>
        /// Crea un nuevo usuario
        /// </summary>
        Task<User> CreateAsync(User user);

        /// <summary>
        /// Actualiza un usuario existente
        /// </summary>
        Task<User> UpdateAsync(User user);

        /// <summary>
        /// Elimina un usuario
        /// </summary>
        Task DeleteAsync(string id);

        /// <summary>
        /// Verifica si un usuario existe por email
        /// </summary>
        Task<bool> ExistsAsync(string email);

        /// <summary>
        /// Obtiene un usuario por su token de refresco
        /// </summary>
        Task<User?> GetByRefreshTokenAsync(string refreshToken);

        /// <summary>
        /// Obtiene el token de refresco de un usuario
        /// </summary>
        Task<(string? RefreshToken, DateTime? Expiry)> GetRefreshTokenAsync(string userId);

        /// <summary>
        /// Actualiza el token de refresco de un usuario
        /// </summary>
        Task UpdateRefreshTokenAsync(string userId, string? refreshToken, DateTime? expiry);

        /// <summary>
        /// Actualiza el último login del usuario
        /// </summary>
        Task UpdateLastLoginAsync(string userId);

        /// <summary>
        /// Obtiene un usuario por su token de verificación de email
        /// </summary>
        Task<User?> FindByEmailVerificationTokenAsync(string token);

        /// <summary>
        /// Obtiene un usuario por su token de recuperación de contraseña
        /// </summary>
        Task<User?> FindByPasswordResetTokenAsync(string token);
    }
}

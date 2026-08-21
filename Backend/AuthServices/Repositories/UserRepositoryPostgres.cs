using Microsoft.EntityFrameworkCore;
using AuthServices.Models;
using AuthServices.Database;
using AuthServices.Exceptions;

namespace AuthServices.Repositories
{
    /// <summary>
    /// Implementación del repositorio de usuarios para PostgreSQL con Entity Framework
    /// </summary>
    public class UserRepositoryPostgres : IUserRepository
    {
        private readonly AuthDbContext _context;

        public UserRepositoryPostgres(AuthDbContext context)
        {
            _context = context;
        }

        public async Task<User?> GetByEmailAsync(string email)
        {
            return await _context.Users
                .AsNoTracking()
                .FirstOrDefaultAsync(u => u.Email == email.ToLower());
        }

        public async Task<User?> GetByIdAsync(string id)
        {
            return await _context.Users
                .AsNoTracking()
                .FirstOrDefaultAsync(u => u.Id == id);
        }

        public async Task<User?> GetByRefreshTokenAsync(string refreshToken)
        {
            return await _context.Users
                .AsNoTracking()
                .FirstOrDefaultAsync(u => u.RefreshToken == refreshToken && u.RefreshTokenExpiry > DateTime.UtcNow);
        }

        public async Task<User> CreateAsync(User user)
        {
            if (await ExistsAsync(user.Email))
                throw new UserAlreadyExistsException($"El email {user.Email} ya está registrado");

            user.Email = user.Email.ToLower();
            user.CreatedAt = DateTime.UtcNow;

            _context.Users.Add(user);
            await _context.SaveChangesAsync();
            return user;
        }

        public async Task<User> UpdateAsync(User user)
        {
            user.Email = user.Email.ToLower();

            _context.Users.Update(user);
            await _context.SaveChangesAsync();
            return user;
        }

        public async Task DeleteAsync(string id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
                throw new UserNotFoundException("No se pudo eliminar el usuario");

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();
        }

        public async Task<bool> ExistsAsync(string email)
        {
            return await _context.Users
                .AnyAsync(u => u.Email == email.ToLower());
        }

        public async Task<(string? RefreshToken, DateTime? Expiry)> GetRefreshTokenAsync(string userId)
        {
            var user = await _context.Users
                .AsNoTracking()
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (user == null)
                throw new UserNotFoundException();

            return (user.RefreshToken, user.RefreshTokenExpiry);
        }

        public async Task UpdateRefreshTokenAsync(string userId, string? refreshToken, DateTime? expiry)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null)
                throw new UserNotFoundException();

            user.RefreshToken = refreshToken;
            user.RefreshTokenExpiry = expiry;

            _context.Users.Update(user);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateLastLoginAsync(string userId)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user != null)
            {
                user.LastLogin = DateTime.UtcNow;
                _context.Users.Update(user);
                await _context.SaveChangesAsync();
            }
        }

        public async Task<User?> FindByEmailVerificationTokenAsync(string token)
        {
            return await _context.Users
                .FirstOrDefaultAsync(u => u.EmailVerificationToken == token);
        }

        public async Task<User?> FindByPasswordResetTokenAsync(string token)
        {
            return await _context.Users
                .FirstOrDefaultAsync(u => u.PasswordResetToken == token);
        }
    }
}

using MongoDB.Driver;
using AuthServices.Models;
using AuthServices.Exceptions;

namespace AuthServices.Repositories
{
    /// <summary>
    /// Implementación del repositorio de usuarios para MongoDB
    /// </summary>
    public class UserRepositoryMongo : IUserRepository
    {
        private readonly IMongoCollection<User> _collection;
        private readonly IMongoDatabase _database;

        public UserRepositoryMongo(IMongoClient mongoClient, string databaseName = "AuthDb")
        {
            _database = mongoClient.GetDatabase(databaseName);
            _collection = _database.GetCollection<User>("Users");

            // Crear índices de forma asincrónica en background
            CreateIndexesAsync().GetAwaiter().GetResult();
        }

        private async Task CreateIndexesAsync()
        {
            try
            {
                // Índice único en Email
                var emailIndexModel = new CreateIndexModel<User>(
                    Builders<User>.IndexKeys.Ascending(u => u.Email),
                    new CreateIndexOptions { Unique = true }
                );

                // Índice en LastLogin
                var lastLoginIndexModel = new CreateIndexModel<User>(
                    Builders<User>.IndexKeys.Descending(u => u.LastLogin)
                );

                // Índice en IsActive
                var activeIndexModel = new CreateIndexModel<User>(
                    Builders<User>.IndexKeys.Ascending(u => u.IsActive)
                );

                await _collection.Indexes.CreateManyAsync(new[]
                {
                    emailIndexModel,
                    lastLoginIndexModel,
                    activeIndexModel
                });
            }
            catch (MongoCommandException ex) when (ex.ErrorMessage.Contains("already exists"))
            {
                // Los índices ya existen, esto es normal
            }
        }

        public async Task<User?> GetByEmailAsync(string email)
        {
            var filter = Builders<User>.Filter.Eq(u => u.Email, email.ToLower());
            return await _collection.Find(filter).FirstOrDefaultAsync();
        }

        public async Task<User?> GetByIdAsync(string id)
        {
            var filter = Builders<User>.Filter.Eq(u => u.Id, id);
            return await _collection.Find(filter).FirstOrDefaultAsync();
        }

        public async Task<User?> GetByRefreshTokenAsync(string refreshToken)
        {
            var filter = Builders<User>.Filter.And(
                Builders<User>.Filter.Eq(u => u.RefreshToken, refreshToken),
                Builders<User>.Filter.Gt(u => u.RefreshTokenExpiry, DateTime.UtcNow)
            );
            return await _collection.Find(filter).FirstOrDefaultAsync();
        }

        public async Task<User> CreateAsync(User user)
        {
            if (await ExistsAsync(user.Email))
                throw new UserAlreadyExistsException($"El email {user.Email} ya está registrado");

            user.Email = user.Email.ToLower();
            user.CreatedAt = DateTime.UtcNow;
            await _collection.InsertOneAsync(user);
            return user;
        }

        public async Task<User> UpdateAsync(User user)
        {
            user.Email = user.Email.ToLower();
            var result = await _collection.ReplaceOneAsync(
                Builders<User>.Filter.Eq(u => u.Id, user.Id),
                user
            );

            if (result.ModifiedCount == 0)
                throw new UserNotFoundException("No se pudo actualizar el usuario");

            return user;
        }

        public async Task DeleteAsync(string id)
        {
            var result = await _collection.DeleteOneAsync(
                Builders<User>.Filter.Eq(u => u.Id, id)
            );

            if (result.DeletedCount == 0)
                throw new UserNotFoundException("No se pudo eliminar el usuario");
        }

        public async Task<bool> ExistsAsync(string email)
        {
            var filter = Builders<User>.Filter.Eq(u => u.Email, email.ToLower());
            var count = await _collection.CountDocumentsAsync(filter);
            return count > 0;
        }

        public async Task<(string? RefreshToken, DateTime? Expiry)> GetRefreshTokenAsync(string userId)
        {
            var user = await GetByIdAsync(userId);
            if (user == null)
                throw new UserNotFoundException();

            return (user.RefreshToken, user.RefreshTokenExpiry);
        }

        public async Task UpdateRefreshTokenAsync(string userId, string? refreshToken, DateTime? expiry)
        {
            var update = Builders<User>.Update
                .Set(u => u.RefreshToken, refreshToken)
                .Set(u => u.RefreshTokenExpiry, expiry);

            var result = await _collection.UpdateOneAsync(
                Builders<User>.Filter.Eq(u => u.Id, userId),
                update
            );

            if (result.ModifiedCount == 0)
                throw new UserNotFoundException("No se pudo actualizar el token");
        }

        public async Task UpdateLastLoginAsync(string userId)
        {
            var update = Builders<User>.Update.Set(u => u.LastLogin, DateTime.UtcNow);

            await _collection.UpdateOneAsync(
                Builders<User>.Filter.Eq(u => u.Id, userId),
                update
            );
        }

        public async Task<User?> FindByEmailVerificationTokenAsync(string token)
        {
            return await _collection.Find(u => u.EmailVerificationToken == token)
                .FirstOrDefaultAsync();
        }

        public async Task<User?> FindByPasswordResetTokenAsync(string token)
        {
            return await _collection.Find(u => u.PasswordResetToken == token)
                .FirstOrDefaultAsync();
        }
    }
}

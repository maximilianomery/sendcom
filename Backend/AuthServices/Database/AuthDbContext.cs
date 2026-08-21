using Microsoft.EntityFrameworkCore;
using AuthServices.Models;

namespace AuthServices.Database
{
    /// <summary>
    /// DbContext para PostgreSQL con Entity Framework Core
    /// </summary>
    public class AuthDbContext : DbContext
    {
        public AuthDbContext(DbContextOptions<AuthDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users => Set<User>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<User>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Email).IsRequired().HasMaxLength(255);
                entity.Property(e => e.PasswordHash).IsRequired();
                entity.Property(e => e.CreatedAt).IsRequired();
                entity.Property(e => e.IsActive).IsRequired().HasDefaultValue(true);

                // Índice único en Email para búsquedas rápidas y unicidad
                entity.HasIndex(e => e.Email).IsUnique();

                // Índice en LastLogin para consultas de usuarios activos
                entity.HasIndex(e => e.LastLogin);

                // Índice en IsActive para filtros de cuentas activas
                entity.HasIndex(e => e.IsActive);
            });
        }
    }
}

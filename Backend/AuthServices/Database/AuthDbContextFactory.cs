using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace AuthServices.Database
{
    /// <summary>
    /// Factory para crear instancias de AuthDbContext en tiempo de diseño (design-time)
    /// Necesario para que Entity Framework CLI pueda crear migraciones
    /// </summary>
    public class AuthDbContextFactory : IDesignTimeDbContextFactory<AuthDbContext>
    {
        public AuthDbContext CreateDbContext(string[] args)
        {
            var configuration = new ConfigurationBuilder()
                .SetBasePath(Directory.GetCurrentDirectory())
                .AddJsonFile("appsettings.Development.json", optional: false, reloadOnChange: true)
                .Build();

            var connectionString = configuration.GetConnectionString("PostgresConnection");
            if (string.IsNullOrEmpty(connectionString))
            {
                throw new InvalidOperationException("PostgresConnection no está configurada en appsettings.json");
            }

            var optionsBuilder = new DbContextOptionsBuilder<AuthDbContext>();
            optionsBuilder.UseNpgsql(connectionString);

            return new AuthDbContext(optionsBuilder.Options);
        }
    }
}

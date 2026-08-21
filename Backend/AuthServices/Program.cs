using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using MongoDB.Driver;
using System.Text;
using AuthServices.Database;
using AuthServices.Repositories;
using AuthServices.Services;
using AuthServices.Middleware;

var builder = WebApplication.CreateBuilder(args);

// ==================== CONFIGURATION ====================
var configuration = builder.Configuration;

// ==================== SERVICES ====================

// Add OpenAPI
builder.Services.AddOpenApi();

// ==================== DATABASE CONFIGURATION ====================

var databaseType = configuration["Database:Type"]?.ToLower() ?? "postgresql";

switch (databaseType)
{
    case "postgresql":
        {
            var connectionString = configuration.GetConnectionString("PostgresConnection");
            if (string.IsNullOrEmpty(connectionString))
                throw new InvalidOperationException("PostgresConnection no está configurada");

            builder.Services.AddDbContext<AuthDbContext>(options =>
                options.UseNpgsql(connectionString));

            builder.Services.AddScoped<IUserRepository, UserRepositoryPostgres>();

            Console.WriteLine("✓ Base de datos: PostgreSQL");
            break;
        }
    case "mongodb":
        {
            var mongoConnectionString = configuration.GetConnectionString("MongoConnection");
            var mongoDatabaseName = configuration["Database:MongoDatabaseName"] ?? "AuthDb";

            if (string.IsNullOrEmpty(mongoConnectionString))
                throw new InvalidOperationException("MongoConnection no está configurada");

            var mongoClient = new MongoClient(mongoConnectionString);
            builder.Services.AddSingleton(mongoClient);

            builder.Services.AddScoped<IUserRepository>(sp =>
                new UserRepositoryMongo(
                    sp.GetRequiredService<IMongoClient>(),
                    mongoDatabaseName
                ));

            Console.WriteLine("✓ Base de datos: MongoDB");
            break;
        }
    default:
        throw new InvalidOperationException($"Tipo de base de datos no soportado: {databaseType}");
}

// ==================== JWT CONFIGURATION ====================

var jwtSecret = configuration["Jwt:Secret"];
if (string.IsNullOrEmpty(jwtSecret) || jwtSecret.Length < 32)
    throw new InvalidOperationException("Jwt:Secret debe estar configurado y tener al menos 32 caracteres");

var jwtIssuer = configuration["Jwt:Issuer"] ?? "AuthServices";
var jwtAudience = configuration["Jwt:Audience"] ?? "AuthServicesClients";

var key = Encoding.ASCII.GetBytes(jwtSecret);

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(key),
            ValidateIssuer = true,
            ValidIssuer = jwtIssuer,
            ValidateAudience = true,
            ValidAudience = jwtAudience,
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero // Sin margen de tiempo
        };

        options.Events = new JwtBearerEvents
        {
            OnAuthenticationFailed = context =>
            {
                Console.WriteLine($"Token validation failed: {context.Exception.Message}");
                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddAuthorization();

// ==================== SERVICES REGISTRATION ====================

builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<IEmailService, EmailService>();
builder.Services.AddControllers();
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", corsPolicyBuilder =>
    {
        corsPolicyBuilder
            .AllowAnyOrigin()
            .AllowAnyMethod()
            .AllowAnyHeader();
    });
    
    options.AddPolicy("AllowWithCredentials", corsPolicyBuilder =>
    {
        corsPolicyBuilder
            .WithOrigins("http://localhost:3000", "http://localhost:5173", "http://localhost:4321", "http://localhost:4200")
            .AllowAnyMethod()
            .AllowAnyHeader()
            .AllowCredentials();
    });
});

// ==================== BUILD ====================

var app = builder.Build();

// ==================== MIDDLEWARE ====================

// Registrar el middleware de manejo de errores PRIMERO
app.UseErrorHandling();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}
else
{
    app.UseHttpsRedirection();
}

app.UseCors("AllowWithCredentials");

// Crear/Migrar base de datos si es PostgreSQL
if (databaseType == "postgresql")
{
    using (var scope = app.Services.CreateScope())
    {
        try
        {
            var dbContext = scope.ServiceProvider.GetRequiredService<AuthDbContext>();
            dbContext.Database.Migrate();
            Console.WriteLine("✓ Migraciones aplicadas");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"✗ Error en migraciones: {ex.Message}");
        }
    }
}

app.UseHttpsRedirection();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// Health check endpoint
app.MapGet("/health", () => Results.Ok(new { status = "healthy", timestamp = DateTime.UtcNow }))
    .WithName("Health");

Console.WriteLine("╔════════════════════════════════════════╗");
Console.WriteLine("║  AuthServices API - Iniciando...      ║");
Console.WriteLine("║  Base de datos: " + databaseType.PadRight(22) + "║");
Console.WriteLine("║  Ambiente: " + app.Environment.EnvironmentName.PadRight(26) + "║");
Console.WriteLine("╚════════════════════════════════════════╝");

app.Run();

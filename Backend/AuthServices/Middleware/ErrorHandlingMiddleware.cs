using System.Net;
using AuthServices.Exceptions;

namespace AuthServices.Middleware
{
    /// <summary>
    /// Middleware para manejo centralizado de excepciones
    /// </summary>
    public class ErrorHandlingMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<ErrorHandlingMiddleware> _logger;

        public ErrorHandlingMiddleware(RequestDelegate next, ILogger<ErrorHandlingMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Excepción no manejada");
                await HandleExceptionAsync(context, ex);
            }
        }

        private static Task HandleExceptionAsync(HttpContext context, Exception exception)
        {
            context.Response.ContentType = "application/json";

            var response = new
            {
                message = exception.Message,
                timestamp = DateTime.UtcNow
            };

            return exception switch
            {
                UserNotFoundException => SetResponse(context, HttpStatusCode.NotFound, response),
                UserAlreadyExistsException => SetResponse(context, HttpStatusCode.Conflict, response),
                InvalidCredentialsException => SetResponse(context, HttpStatusCode.Unauthorized, response),
                InvalidTokenException => SetResponse(context, HttpStatusCode.Unauthorized, response),
                ArgumentException => SetResponse(context, HttpStatusCode.BadRequest, response),
                _ => SetResponse(context, HttpStatusCode.InternalServerError,
                    new { message = "Error interno del servidor", timestamp = DateTime.UtcNow })
            };
        }

        private static Task SetResponse(HttpContext context, HttpStatusCode statusCode, object response)
        {
            context.Response.StatusCode = (int)statusCode;
            return context.Response.WriteAsJsonAsync(response);
        }
    }

    /// <summary>
    /// Extensión para registrar el middleware en Program.cs
    /// </summary>
    public static class ErrorHandlingMiddlewareExtensions
    {
        public static IApplicationBuilder UseErrorHandling(this IApplicationBuilder builder)
        {
            return builder.UseMiddleware<ErrorHandlingMiddleware>();
        }
    }
}

using System.Net;
using System.Net.Mail;

namespace AuthServices.Services
{
    /// <summary>
    /// Servicio para envío de correos electrónicos
    /// </summary>
    public interface IEmailService
    {
        Task SendEmailVerificationAsync(string email, string token);
        Task SendPasswordResetAsync(string email, string token);
    }

    public class EmailService : IEmailService
    {
        private readonly IConfiguration _configuration;
        private readonly ILogger<EmailService> _logger;
        private readonly string _frontendUrl;

        public EmailService(IConfiguration configuration, ILogger<EmailService> logger)
        {
            _configuration = configuration;
            _logger = logger;
            _frontendUrl = configuration["Frontend:Url"] ?? "http://localhost:4321";
        }

        public async Task SendEmailVerificationAsync(string email, string token)
        {
            var verificationLink = $"{_frontendUrl}/verify-email?token={token}";
            
            var subject = "Verifica tu cuenta - Sendcom Notas";
            var body = $@"
                <html>
                <body style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;'>
                    <div style='background: linear-gradient(135deg, #690a0a, #8b0000); padding: 20px; text-align: center;'>
                        <h1 style='color: white; margin: 0;'>Sendcom Notas</h1>
                    </div>
                    <div style='padding: 30px; background-color: #f9f9f9;'>
                        <h2 style='color: #333;'>¡Bienvenido a Sendcom Notas!</h2>
                        <p style='color: #666; font-size: 16px;'>
                            Gracias por registrarte. Para activar tu cuenta, haz clic en el siguiente botón:
                        </p>
                        <div style='text-align: center; margin: 30px 0;'>
                            <a href='{verificationLink}' 
                               style='background-color: #690a0a; color: white; padding: 15px 30px; 
                                      text-decoration: none; border-radius: 5px; display: inline-block;
                                      font-weight: bold;'>
                                Verificar Email
                            </a>
                        </div>
                        <p style='color: #999; font-size: 14px;'>
                            Si no puedes hacer clic en el botón, copia y pega este enlace en tu navegador:
                        </p>
                        <p style='color: #690a0a; font-size: 12px; word-break: break-all;'>
                            {verificationLink}
                        </p>
                        <p style='color: #999; font-size: 12px; margin-top: 30px;'>
                            Este enlace expirará en 24 horas.
                        </p>
                    </div>
                    <div style='background-color: #333; color: white; padding: 20px; text-align: center; font-size: 12px;'>
                        <p>© 2026 Sendcom Notas. Todos los derechos reservados.</p>
                    </div>
                </body>
                </html>
            ";

            await SendEmailAsync(email, subject, body);
        }

        public async Task SendPasswordResetAsync(string email, string token)
        {
            var resetLink = $"{_frontendUrl}/reset-password?token={token}";
            
            var subject = "Recuperación de Contraseña - Sendcom Notas";
            var body = $@"
                <html>
                <body style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;'>
                    <div style='background: linear-gradient(135deg, #690a0a, #8b0000); padding: 20px; text-align: center;'>
                        <h1 style='color: white; margin: 0;'>Sendcom Notas</h1>
                    </div>
                    <div style='padding: 30px; background-color: #f9f9f9;'>
                        <h2 style='color: #333;'>Recuperación de Contraseña</h2>
                        <p style='color: #666; font-size: 16px;'>
                            Hemos recibido una solicitud para restablecer tu contraseña. 
                            Haz clic en el siguiente botón para continuar:
                        </p>
                        <div style='text-align: center; margin: 30px 0;'>
                            <a href='{resetLink}' 
                               style='background-color: #690a0a; color: white; padding: 15px 30px; 
                                      text-decoration: none; border-radius: 5px; display: inline-block;
                                      font-weight: bold;'>
                                Restablecer Contraseña
                            </a>
                        </div>
                        <p style='color: #999; font-size: 14px;'>
                            Si no puedes hacer clic en el botón, copia y pega este enlace en tu navegador:
                        </p>
                        <p style='color: #690a0a; font-size: 12px; word-break: break-all;'>
                            {resetLink}
                        </p>
                        <p style='color: #999; font-size: 12px; margin-top: 30px;'>
                            Este enlace expirará en 1 hora.
                        </p>
                        <p style='color: #999; font-size: 12px;'>
                            Si no solicitaste este cambio, ignora este correo.
                        </p>
                    </div>
                    <div style='background-color: #333; color: white; padding: 20px; text-align: center; font-size: 12px;'>
                        <p>© 2026 Sendcom Notas. Todos los derechos reservados.</p>
                    </div>
                </body>
                </html>
            ";

            await SendEmailAsync(email, subject, body);
        }

        private async Task SendEmailAsync(string to, string subject, string body)
        {
            try
            {
                // Configuración SMTP (puede ser Gmail, SendGrid, etc.)
                var smtpEnabled = _configuration.GetValue<bool>("Email:Enabled");
                
                if (!smtpEnabled)
                {
                    _logger.LogWarning("Email deshabilitado en configuración. Email no enviado a: {Email}", to);
                    _logger.LogInformation("Subject: {Subject}", subject);
                    _logger.LogInformation("Enlace: {Link}", ExtractLink(body));
                    return;
                }

                var smtpHost = _configuration["Email:SmtpHost"] ?? "smtp.gmail.com";
                var smtpPort = _configuration.GetValue<int>("Email:SmtpPort", 587);
                var smtpUsername = _configuration["Email:SmtpUsername"];
                var smtpPassword = _configuration["Email:SmtpPassword"];
                var fromEmail = _configuration["Email:FromEmail"] ?? smtpUsername;
                var fromName = _configuration["Email:FromName"] ?? "Sendcom Notas";

                using var client = new SmtpClient(smtpHost, smtpPort)
                {
                    EnableSsl = true,
                    Credentials = new NetworkCredential(smtpUsername, smtpPassword)
                };

                var message = new MailMessage
                {
                    From = new MailAddress(fromEmail!, fromName),
                    Subject = subject,
                    Body = body,
                    IsBodyHtml = true
                };

                message.To.Add(to);

                await client.SendMailAsync(message);
                _logger.LogInformation("Email enviado exitosamente a: {Email}", to);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error al enviar email a: {Email}", to);
                throw;
            }
        }

        private string ExtractLink(string body)
        {
            var match = System.Text.RegularExpressions.Regex.Match(body, @"href='([^']+)'");
            return match.Success ? match.Groups[1].Value : "N/A";
        }
    }
}

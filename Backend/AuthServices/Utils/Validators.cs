using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;

namespace AuthServices.Utils
{
    /// <summary>
    /// Validador personalizado para contraseñas seguras
    /// Requiere: mayúsculas, minúsculas, números y caracteres especiales
    /// </summary>
    public class StrongPasswordAttribute : ValidationAttribute
    {
        protected override ValidationResult? IsValid(object? value, ValidationContext validationContext)
        {
            if (value == null)
                return new ValidationResult("La contraseña es requerida");

            var password = value.ToString();

            if (string.IsNullOrWhiteSpace(password))
                return new ValidationResult("La contraseña no puede estar vacía");

            if (password.Length < 8)
                return new ValidationResult("La contraseña debe tener al menos 8 caracteres");

            // Validar requisitos
            var hasUpperCase = new Regex(@"[A-Z]").IsMatch(password);
            var hasLowerCase = new Regex(@"[a-z]").IsMatch(password);
            var hasDigits = new Regex(@"\d").IsMatch(password);
            var hasSpecialChar = new Regex(@"[@$!%*?&]").IsMatch(password);

            if (!hasUpperCase)
                return new ValidationResult("La contraseña debe contener mayúsculas");
            if (!hasLowerCase)
                return new ValidationResult("La contraseña debe contener minúsculas");
            if (!hasDigits)
                return new ValidationResult("La contraseña debe contener números");
            if (!hasSpecialChar)
                return new ValidationResult("La contraseña debe contener caracteres especiales (@$!%*?&)");

            return ValidationResult.Success;
        }
    }

    /// <summary>
    /// Validador de seguridad de contraseña
    /// </summary>
    public static class PasswordValidator
    {
        /// <summary>
        /// Valida si una contraseña es suficientemente segura
        /// </summary>
        public static (bool IsValid, string? Error) ValidatePassword(string? password)
        {
            if (string.IsNullOrWhiteSpace(password))
                return (false, "La contraseña es requerida");

            if (password.Length < 8)
                return (false, "La contraseña debe tener al menos 8 caracteres");

            if (password.Length > 128)
                return (false, "La contraseña no puede exceder 128 caracteres");

            var hasUpperCase = new Regex(@"[A-Z]").IsMatch(password);
            var hasLowerCase = new Regex(@"[a-z]").IsMatch(password);
            var hasDigits = new Regex(@"\d").IsMatch(password);
            var hasSpecialChar = new Regex(@"[@$!%*?&\-_#.+]").IsMatch(password);

            if (!hasUpperCase || !hasLowerCase || !hasDigits || !hasSpecialChar)
                return (false, "La contraseña debe contener mayúsculas, minúsculas, números y caracteres especiales");

            return (true, null);
        }
    }

    /// <summary>
    /// Validador de email
    /// </summary>
    public static class EmailValidator
    {
        /// <summary>
        /// Valida si un email tiene formato correcto
        /// </summary>
        public static (bool IsValid, string? Error) ValidateEmail(string? email)
        {
            if (string.IsNullOrWhiteSpace(email))
                return (false, "El email es requerido");

            if (email.Length > 254)
                return (false, "El email no puede exceder 254 caracteres");

            var emailPattern = @"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$";
            var isValidEmail = new Regex(emailPattern).IsMatch(email);

            if (!isValidEmail)
                return (false, "El email no tiene un formato válido");

            return (true, null);
        }
    }
}

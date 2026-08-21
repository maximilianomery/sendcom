namespace AuthServices.Exceptions
{
    /// <summary>
    /// Excepción lanzada cuando el usuario no existe
    /// </summary>
    public class UserNotFoundException : Exception
    {
        public UserNotFoundException(string message = "Usuario no encontrado") : base(message) { }
    }

    /// <summary>
    /// Excepción lanzada cuando el usuario ya existe
    /// </summary>
    public class UserAlreadyExistsException : Exception
    {
        public UserAlreadyExistsException(string message = "El usuario ya existe") : base(message) { }
    }

    /// <summary>
    /// Excepción lanzada cuando las credenciales son inválidas
    /// </summary>
    public class InvalidCredentialsException : Exception
    {
        public InvalidCredentialsException(string message = "Credenciales inválidas") : base(message) { }
    }

    /// <summary>
    /// Excepción lanzada cuando el token es inválido o expirado
    /// </summary>
    public class InvalidTokenException : Exception
    {
        public InvalidTokenException(string message = "Token inválido o expirado") : base(message) { }
    }

    /// <summary>
    /// Excepción lanzada cuando la configuración es inválida
    /// </summary>
    public class InvalidConfigurationException : Exception
    {
        public InvalidConfigurationException(string message) : base(message) { }
    }
}

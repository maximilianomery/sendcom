/**
 * Funciones de autenticación y manejo de tokens
 * - Access token en localStorage (corta duración)
 * - Refresh token en cookie HTTP-only (larga duración)
 */

const API_URL = "http://localhost:5169";

export interface TokenData {
  accessToken: string;
  expiresIn: number;
  expiryTime: number; // Timestamp cuando expira
}

/**
 * Obtiene el access token del localStorage
 */
export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("accessToken");
}

/**
 * Obtiene el timestamp de expiración del access token
 */
export function getTokenExpiry(): number | null {
  if (typeof window === "undefined") return null;
  const expiry = localStorage.getItem("accessTokenExpiry");
  return expiry ? parseInt(expiry, 10) : null;
}

/**
 * Verifica si el access token está próximo a expirar (en los próximos 5 minutos)
 */
export function isTokenExpiringSoon(): boolean {
  const expiry = getTokenExpiry();
  if (!expiry) return true; // Si no hay expiry, consideramos que está expirado

  const now = Date.now();
  const timeUntilExpiry = expiry - now;
  const fiveMinutesInMs = 5 * 60 * 1000;

  return timeUntilExpiry < fiveMinutesInMs;
}

/**
 * Verifica si hay un token válido
 */
export function hasValidToken(): boolean {
  const token = getAccessToken();
  if (!token) return false;

  const expiry = getTokenExpiry();
  if (!expiry) return false;

  return Date.now() < expiry;
}

/**
 * Refresca el access token usando el refresh token (en cookie HTTP-only)
 */
export async function refreshAccessToken(): Promise<boolean> {
  try {
    console.log("[Auth] Intentando refrescar token...");

    const response = await fetch(`${API_URL}/api/auth/refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include", // Enviar cookies (incluye refreshToken)
    });

    if (!response.ok) {
      console.error("[Auth] Refresh fallido:", response.status);
      clearAuth();
      return false;
    }

    const data = await response.json();
    console.log("[Auth] Token refrescado exitosamente");

    // Guardar nuevo access token
    localStorage.setItem("accessToken", data.accessToken);
    const expiryTime = Date.now() + data.expiresIn * 1000;
    localStorage.setItem("accessTokenExpiry", expiryTime.toString());

    return true;
  } catch (error) {
    console.error("[Auth] Error refrescando token:", error);
    clearAuth();
    return false;
  }
}

/**
 * Hace una solicitud API con el access token incluido automáticamente
 * Refresca el token si es necesario
 */
export async function apiCall(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  // Verificar si el token está próximo a expirar y refrescarlo si es necesario
  if (isTokenExpiringSoon()) {
    const refreshed = await refreshAccessToken();
    if (!refreshed) {
      // Si no se puede refrescar, redirigir a login
      window.location.href = "/login";
      throw new Error("Session expired");
    }
  }

  const token = getAccessToken();
  if (!token) {
    window.location.href = "/login";
    throw new Error("No token available");
  }

  const headers = {
    ...options.headers,
    Authorization: `Bearer ${token}`,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: "include",
  });

  // Si recibimos 401, el token es inválido o expiró
  if (response.status === 401) {
    console.log("[Auth] Token inválido, intentando refrescar...");
    const refreshed = await refreshAccessToken();

    if (refreshed) {
      // Reintentar la solicitud con el nuevo token
      const newToken = getAccessToken();
      if (newToken) {
        return fetch(`${API_URL}${endpoint}`, {
          ...options,
          headers: {
            ...options.headers,
            Authorization: `Bearer ${newToken}`,
          },
          credentials: "include",
        });
      }
    }

    // Si no se puede refrescar, redirigir a login
    window.location.href = "/login";
    throw new Error("Authentication failed");
  }

  return response;
}

/**
 * Limpia la autenticación (logout)
 */
export function clearAuth(): void {
  if (typeof window === "undefined") return;

  localStorage.removeItem("accessToken");
  localStorage.removeItem("accessTokenExpiry");
  localStorage.removeItem("userId");
  localStorage.removeItem("userRole");

  // Opcionalmente, notificar al backend para invalidar el refresh token
  // Esto se puede hacer con una llamada a /api/auth/logout

  console.log("[Auth] Autenticación limpiada");
}

/**
 * Configura un intervalo para refrescar el token automáticamente
 * Llama a esto cuando el usuario inicia sesión
 */
export function setupAutoRefresh(): NodeJS.Timeout | null {
  if (typeof window === "undefined") return null;

  // Refrescar cada 10 minutos (el token dura 15 minutos)
  const interval = setInterval(async () => {
    if (hasValidToken()) {
      const refreshed = await refreshAccessToken();
      if (!refreshed) {
        clearInterval(interval);
      }
    }
  }, 10 * 60 * 1000); // 10 minutos

  return interval;
}

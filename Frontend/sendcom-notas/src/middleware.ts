import { defineMiddleware } from "astro:middleware";

// Rutas públicas (sin autenticación requerida)
const publicRoutes = ["/login", "/registro", "/recuperar-contrasena"];

export const onRequest = defineMiddleware((context, next) => {
  const pathname = new URL(context.request.url).pathname;

  // Permitir rutas públicas
  if (publicRoutes.includes(pathname)) {
    return next();
  }

  // Permitir página de inicio
  if (pathname === "/" || pathname === "") {
    return next();
  }

  // TODO: Para ahora, permitir todas las demás rutas
  // La validación de autenticación se hace en el cliente (localStorage)
  // en las páginas protegidas (dashboard, etc)

  console.log(`[Middleware] Permitiendo acceso a: ${pathname}`);
  return next();
});

# SendCom Angular - Frontend de Autenticación

Frontend en Angular con Angular Material que consumerva el servicio de autenticación de SendCom.

## 🚀 Características

- ✅ Login y Registro de usuarios
- ✅ Autenticación JWT con tokens de acceso y refresh
- ✅ Guards de rutas para proteger componentes
- ✅ Interceptor HTTP para agregar tokens automáticamente
- ✅ Renovación automática de tokens
- ✅ Manejo de errores HTTP
- ✅ Interfaz moderna con Angular Material
- ✅ Validaciones que coinciden con el backend
- ✅ Almacenamiento seguro de tokens

## 📋 Requisitos Previos

- Node.js 14+
- Angular CLI 12+
- Backend ejecutándose en `http://localhost:5000`

## 🔧 Instalación

```bash
npm install
ng serve
```

## 🏗️ Estructura

```
src/app/
├── components/        # Login, Register, Dashboard
├── guards/           # AuthGuard
├── interceptors/     # AuthInterceptor
├── models/          # Interfaces TypeScript
└── services/        # AuthService, TokenService
```

## 📝 Configuración

Edita `src/environments/environment.ts` para cambiar la URL del backend:

```typescript
export const environment = {
  production: false,
  apiUrl: "http://localhost:5000/api",
};
```

## 🚀 Compilar

```bash
ng build --configuration production
```

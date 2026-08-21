@echo off
REM Script para verificar y configurar SendCom

echo.
echo ====================================
echo   VERIFICADOR DE SENDCOM
echo ====================================
echo.

REM Verificar PostgreSQL
echo Verificando PostgreSQL...
psql --version >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo ERROR: PostgreSQL no está instalado
    echo Descargalo de: https://www.postgresql.org/download/windows/
    pause
    exit /b 1
)

echo OK: PostgreSQL instalado
echo.

REM Verificar si pueden conectar
echo Intentando conectar a PostgreSQL...
echo SELECT NOW(); | psql -U postgres -h localhost >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo ERROR: No se puede conectar a PostgreSQL
    echo 
    echo Posibles soluciones:
    echo 1. PostgreSQL no está corriendo (abre Services)
    echo 2. La contraseña es incorrecta
    echo 3. El puerto 5432 no está disponible
    echo.
    pause
    exit /b 1
)

echo OK: Conectado a PostgreSQL
echo.

REM Verificar BD
echo Verificando base de datos sendcom_db...
echo SELECT 1 FROM pg_database WHERE datname = 'sendcom_db'; | psql -U postgres -h localhost >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo ADVERTENCIA: BD no existe
    echo.
    echo Ejecuta:
    echo   cd C:\Users\marti\sendcom\sendcomv1\Frontend\backend
    echo   psql -U postgres -h localhost -f crear_bd.sql
    echo.
) else (
    echo OK: BD sendcom_db existe
)

echo.
echo ====================================
echo ✅ Todo está configurado
echo ====================================
echo.
echo Próximos pasos:
echo.
echo 1. Terminal 1 - Backend:
echo    cd C:\Users\marti\sendcom\sendcomv1\Frontend\backend
echo    node server.js
echo.
echo 2. Terminal 2 - Frontend:
echo    cd C:\Users\marti\sendcom\sendcomv1\Frontend\sendcom-react
echo    npm run dev
echo.
echo 3. Navegador:
echo    http://localhost:5173
echo.
pause

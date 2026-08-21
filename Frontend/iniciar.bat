@echo off
REM Script para iniciar SendCom Frontend completo

echo.
echo ===================================
echo  Iniciando SendCom v1
echo ===================================
echo.

REM Verificar si PostgreSQL está corriendo
echo Verificando conexión a PostgreSQL...
node -e "const pg = require('pg'); const pool = new pg.Pool({user:'postgres',password:'postgres',host:'localhost',database:'postgres'}); pool.query('SELECT NOW()', (err,res) => { if(err) { console.log('ERROR: PostgreSQL no está corriendo'); process.exit(1); } else { console.log('✓ PostgreSQL conectado'); process.exit(0); } })" 2>nul

if %ERRORLEVEL% neq 0 (
  echo.
  echo ERROR: No se puede conectar a PostgreSQL
  echo Por favor, inicia PostgreSQL primero
  pause
  exit /b 1
)

echo.
echo Iniciando Backend...
start "Backend SendCom" cmd /k "cd backend && npm start"

echo Esperando 3 segundos...
timeout /t 3

echo.
echo Iniciando Frontend...
start "Frontend SendCom" cmd /k "cd sendcom-react && npm run dev"

echo.
echo ===================================
echo ✓ SendCom está iniciando
echo ===================================
echo.
echo Frontend: http://localhost:5173
echo Backend: http://localhost:5000
echo.
echo Datos de admin:
echo Email: admin@sendcom.com
echo Contraseña: Admin123!
echo.
pause

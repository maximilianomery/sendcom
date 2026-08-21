@echo off
REM Script para iniciar el backend de SendCom

cd /d "C:\Users\marti\sendcom\sendcomv1\Frontend\backend"
echo Iniciando backend SendCom...
echo Ubicacion: %CD%
echo.
node server.js
pause

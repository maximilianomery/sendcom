# Script para iniciar Backend + Frontend Angular

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  SendCom - Iniciando Full Stack" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$backendPath = "$PSScriptRoot\Backend\AuthServices"
$frontendPath = "$PSScriptRoot\Frontend\sendcom-notas-angular"

# Verificar que las rutas existen
if (-not (Test-Path $backendPath)) {
    Write-Host "Error: No se encontro el directorio del backend" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path $frontendPath)) {
    Write-Host "Error: No se encontro el directorio del frontend Angular" -ForegroundColor Red
    exit 1
}

Write-Host "1. Iniciando Backend (.NET)..." -ForegroundColor Yellow
Write-Host "   Ruta: $backendPath" -ForegroundColor Gray
Write-Host "   Puerto: http://localhost:5169" -ForegroundColor Gray
Write-Host ""

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendPath'; dotnet run" -WindowStyle Normal

Start-Sleep -Seconds 3

Write-Host "2. Iniciando Frontend (Angular)..." -ForegroundColor Yellow
Write-Host "   Ruta: $frontendPath" -ForegroundColor Gray
Write-Host "   Puerto: http://localhost:4200" -ForegroundColor Gray
Write-Host ""

Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:NODE_OPTIONS='--openssl-legacy-provider'; cd '$frontendPath'; npm start" -WindowStyle Normal

Start-Sleep -Seconds 2

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  Servicios iniciados!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Backend:  http://localhost:5169" -ForegroundColor Cyan
Write-Host "Frontend: http://localhost:4200" -ForegroundColor Cyan
Write-Host ""
Write-Host "Presiona cualquier tecla para cerrar esta ventana..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey('NoEcho,IncludeKeyDown')

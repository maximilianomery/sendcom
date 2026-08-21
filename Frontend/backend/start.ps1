# Script para iniciar backend
$backendPath = "C:\Users\marti\sendcom\sendcomv1\Frontend\backend"
Push-Location $backendPath
Write-Host "Iniciando backend desde: $(Get-Location)" -ForegroundColor Green
Write-Host "Presiona Ctrl+C para detener" -ForegroundColor Yellow
Write-Host ""
& node server.js

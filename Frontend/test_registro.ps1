$urlBackend = "http://localhost:5000/api/auth/registro"
$body = @{
    nombre = "Juan Perez"
    email = "juan@test.com"
    contraseña = "Test1234"
    confirmarContraseña = "Test1234"
} | ConvertTo-Json

Write-Host "🧪 Probando registro de usuario..." -ForegroundColor Cyan
Write-Host "URL: $urlBackend" -ForegroundColor Gray
Write-Host "Datos de prueba:" -ForegroundColor Gray
$body | Write-Host

$response = Invoke-WebRequest -Uri $urlBackend -Method Post -ContentType "application/json" -Body $body -ErrorAction SilentlyContinue

if ($response.StatusCode -eq 201) {
    Write-Host "`n✅ Registro exitoso!" -ForegroundColor Green
    $response.Content | ConvertFrom-Json | ConvertTo-Json | Write-Host -ForegroundColor Green
} else {
    Write-Host "`n❌ Error en registro" -ForegroundColor Red
    $response.Content | Write-Host
}

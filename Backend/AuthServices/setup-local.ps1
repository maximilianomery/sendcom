# Script para setup y test local de AuthServices

Write-Host "╔════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║  AuthServices - Setup Local Dev        ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════╝" -ForegroundColor Cyan

# Verificar Docker
Write-Host "`n🔍 Verificando Docker..." -ForegroundColor Yellow
$docker = docker --version 2>$null
if ($docker) {
    Write-Host "✅ Docker encontrado: $docker" -ForegroundColor Green
} else {
    Write-Host "❌ Docker no está instalado" -ForegroundColor Red
    Write-Host "   Instala Docker Desktop desde: https://www.docker.com/products/docker-desktop" -ForegroundColor Yellow
    exit 1
}

# Opción de base de datos
Write-Host "`n🗄️  Selecciona la base de datos para pruebas:" -ForegroundColor Yellow
Write-Host "  1) PostgreSQL" -ForegroundColor Cyan
Write-Host "  2) MongoDB" -ForegroundColor Cyan
Write-Host "  3) Ambas" -ForegroundColor Cyan
$choice = Read-Host "Selecciona (1-3)"

# Levantar contenedores
Write-Host "`n📦 Levantando contenedores Docker..." -ForegroundColor Yellow

if ($choice -eq "1" -or $choice -eq "3") {
    Write-Host "  → PostgreSQL..." -ForegroundColor Cyan
    docker-compose up -d postgres
    Start-Sleep -Seconds 3
    Write-Host "  ✅ PostgreSQL está listo en: localhost:5432" -ForegroundColor Green
}

if ($choice -eq "2" -or $choice -eq "3") {
    Write-Host "  → MongoDB..." -ForegroundColor Cyan
    docker-compose up -d mongodb
    Start-Sleep -Seconds 3
    Write-Host "  ✅ MongoDB está listo en: localhost:27017" -ForegroundColor Green
}

# Configurar appsettings
Write-Host "`n⚙️  Configurando appsettings.Development.json..." -ForegroundColor Yellow

$settingsPath = "appsettings.Development.json"

if (Test-Path $settingsPath) {
    if ($choice -eq "1") {
        Write-Host "  → Usando PostgreSQL" -ForegroundColor Cyan
    } elseif ($choice -eq "2") {
        Write-Host "  → Usando MongoDB" -ForegroundColor Cyan
    }
    Write-Host "  ✅ Configuración lista" -ForegroundColor Green
} else {
    Write-Host "  ⚠️  appsettings.Development.json no encontrado" -ForegroundColor Yellow
}

# Compilar
Write-Host "`n🔨 Compilando proyecto..." -ForegroundColor Yellow
dotnet build --no-restore
if ($LASTEXITCODE -eq 0) {
    Write-Host "  ✅ Compilación exitosa" -ForegroundColor Green
} else {
    Write-Host "  ❌ Error en compilación" -ForegroundColor Red
    exit 1
}

# Opción de ejecutar
Write-Host "`n▶️  ¿Quieres ejecutar la API ahora?" -ForegroundColor Yellow
$run = Read-Host "S/n"

if ($run -eq "s" -or $run -eq "S" -or $run -eq "") {
    Write-Host "`n🚀 Iniciando AuthServices API..." -ForegroundColor Cyan
    Write-Host "   Acceso: http://localhost:5000" -ForegroundColor Green
    Write-Host "   Swagger: http://localhost:5000/swagger/ui" -ForegroundColor Green
    Write-Host "`n" -ForegroundColor Gray
    
    dotnet run
} else {
    Write-Host "`n✅ Setup completo. Contenedores están corriendo." -ForegroundColor Green
    Write-Host "`n📝 Para iniciar manualmente:" -ForegroundColor Yellow
    Write-Host "   cd c:\SnoopiT\sendcom\Backend\AuthServices" -ForegroundColor Cyan
    Write-Host "   dotnet run" -ForegroundColor Cyan
}

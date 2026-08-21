# Comandos para subir a GitHub

# 1. Inicializar repositorio (si no está inicializado)
git init

# 2. Agregar todos los archivos (el .gitignore protegerá los sensibles)
git add .

# 3. Verificar qué se va a subir (REVISA que no haya archivos sensibles)
git status

# 4. Hacer commit inicial
git commit -m "Initial commit: Sistema de autenticación fullstack con verificación de email"

# 5. Crear repositorio en GitHub
# Ve a https://github.com/new
# Nombre sugerido: sendcom-notas
# NO inicialices con README (ya lo tenemos)

# 6. Conectar con tu repositorio remoto (reemplaza TU_USUARIO)
git remote add origin https://github.com/TU_USUARIO/sendcom-notas.git

# 7. Subir a GitHub
git branch -M main
git push -u origin main

# ========================================
# COMANDOS ÚTILES DESPUÉS DEL SETUP
# ========================================

# Ver estado
git status

# Ver diferencias
git diff

# Agregar cambios específicos
git add Backend/AuthServices/Controllers/

# Commit con mensaje descriptivo
git commit -m "feat: agregar endpoint de validación adicional"

# Push de cambios
git push

# Ver historial
git log --oneline --graph

# Crear rama para feature
git checkout -b feature/nueva-funcionalidad

# Volver a main
git checkout main

# ========================================
# IMPORTANTE: ANTES DE HACER PUSH
# ========================================

# Verifica que appsettings.json NO esté en staging
git status | grep appsettings.json

# Si aparece, remuévelo:
git rm --cached Backend/AuthServices/appsettings.json
git commit -m "Remove sensitive config file"

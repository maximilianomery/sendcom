#!/bin/bash
# Script para instalar y ejecutar SendCom en Linux/Mac

echo "🚀 Instalando SendCom..."

# Backend
cd backend
npm install
echo "✅ Backend instalado"

# Frontend
cd ../sendcom-react
npm install
echo "✅ Frontend instalado"

echo ""
echo "📝 PASOS SIGUIENTES:"
echo ""
echo "1. Configura PostgreSQL:"
echo "   psql -U postgres"
echo "   CREATE DATABASE sendcom_db;"
echo ""
echo "2. Edita Frontend/backend/.env con tu contraseña de PostgreSQL"
echo ""
echo "3. Inicia el backend (Terminal 1):"
echo "   cd Frontend/backend"
echo "   node server.js"
echo ""
echo "4. Inicia el frontend (Terminal 2):"
echo "   cd Frontend/sendcom-react"
echo "   npm run dev"
echo ""
echo "5. Abre: http://localhost:5173"
echo ""
echo "📧 Admin: admin@sendcom.com"
echo "🔐 Contraseña: Admin123!"

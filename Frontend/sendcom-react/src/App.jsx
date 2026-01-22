import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import axios from 'axios'
import './App.css'
import Menu from './components/Menu'
import Login from './pages/Login'
import Registro from './pages/Registro'
import Dashboard from './pages/Dashboard'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [autenticado, setAutenticado] = useState(false)
  const [usuario, setUsuario] = useState(null)
  const [cargando, setCargando] = useState(true)

  const toggleMenu = () => {
    setMenuOpen(!menuOpen)
  }

  // Verificar si el usuario ya está autenticado
  useEffect(() => {
    const verificarAutenticacion = async () => {
      try {
        const response = await axios.get(
          'http://localhost:5000/api/auth/verificar',
          { withCredentials: true }
        )
        if (response.data.autenticado) {
          setAutenticado(true)
          setUsuario(response.data.user)
        }
      } catch (err) {
        console.log('No autenticado')
      } finally {
        setCargando(false)
      }
    }

    verificarAutenticacion()
  }, [])

  if (cargando) {
    return <div className="app-loading">Cargando...</div>
  }

  if (autenticado) {
    return (
      <Router>
        <Routes>
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute autenticado={autenticado}>
                <Dashboard
                  usuario={usuario}
                  setAutenticado={setAutenticado}
                  setUsuario={setUsuario}
                />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    )
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home setMenuOpen={setMenuOpen} menuOpen={menuOpen} toggleMenu={toggleMenu} />} />
        <Route path="/login" element={<Login setUsuario={setUsuario} setAutenticado={setAutenticado} />} />
        <Route path="/registro" element={<Registro setUsuario={setUsuario} setAutenticado={setAutenticado} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  )
}

export default App

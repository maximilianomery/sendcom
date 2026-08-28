import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import axios from 'axios'
import './App.css'
import Header from './components/Header'
import Menu from './components/Menu'
import Login from './pages/Login'
import Registro from './pages/Registro'
import Dashboard from './pages/Dashboard'
import Services from './pages/Services'
import Portfolio from './pages/Portfolio'
import Contact from './pages/Contact'
import About from './pages/About'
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

  const handleLogout = async () => {
    try {
      await axios.post(
        'http://localhost:5000/api/auth/logout',
        {},
        { withCredentials: true }
      )
      setAutenticado(false)
      setUsuario(null)
      setMenuOpen(false)
    } catch (err) {
      console.error('Error al desconectar:', err)
    }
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
      <div className="app">
        <Header
          autenticado={autenticado}
          usuario={usuario}
          onLogout={handleLogout}
          menuOpen={menuOpen}
          onToggleMenu={toggleMenu}
        />
        <Menu 
          isOpen={menuOpen} 
          onToggle={toggleMenu}
          autenticado={autenticado}
          usuario={usuario}
          onLogout={handleLogout}
        />
        <Routes>
          <Route
            path="/"
            element={
              <Home 
                menuOpen={menuOpen} 
                toggleMenu={toggleMenu}
                setMenuOpen={setMenuOpen}
              />
            }
          />
          <Route
            path="/servicios"
            element={
              <Services
                menuOpen={menuOpen}
                toggleMenu={toggleMenu}
                autenticado={autenticado}
                usuario={usuario}
                onLogout={handleLogout}
              />
            }
          />
          <Route
            path="/portafolio"
            element={
              <Portfolio
                menuOpen={menuOpen}
                toggleMenu={toggleMenu}
                autenticado={autenticado}
                usuario={usuario}
                onLogout={handleLogout}
              />
            }
          />
          <Route
            path="/contacto"
            element={
              <Contact
                menuOpen={menuOpen}
                toggleMenu={toggleMenu}
                autenticado={autenticado}
                usuario={usuario}
                onLogout={handleLogout}
              />
            }
          />
          <Route
            path="/acerca-de"
            element={
              <About
                menuOpen={menuOpen}
                toggleMenu={toggleMenu}
                autenticado={autenticado}
                usuario={usuario}
                onLogout={handleLogout}
              />
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute autenticado={autenticado}>
                <Dashboard
                  usuario={usuario}
                  setAutenticado={setAutenticado}
                  setUsuario={setUsuario}
                  onLogout={handleLogout}
                />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
    </Router>
  )
  }

  return (
    <Router>
      <div className="app">
        <Header
          autenticado={autenticado}
          usuario={usuario}
          onLogout={handleLogout}
          menuOpen={menuOpen}
          onToggleMenu={toggleMenu}
        />
        <Menu 
          isOpen={menuOpen} 
          onToggle={toggleMenu}
          autenticado={autenticado}
          usuario={usuario}
          onLogout={handleLogout}
        />
        <Routes>
          <Route path="/" element={<Home setMenuOpen={setMenuOpen} menuOpen={menuOpen} toggleMenu={toggleMenu} />} />
          <Route 
            path="/servicios" 
            element={
              <Services
                menuOpen={menuOpen}
                toggleMenu={toggleMenu}
                autenticado={autenticado}
                usuario={usuario}
                onLogout={handleLogout}
              />
            } 
          />
          <Route 
            path="/portafolio" 
            element={
              <Portfolio
                menuOpen={menuOpen}
                toggleMenu={toggleMenu}
                autenticado={autenticado}
                usuario={usuario}
                onLogout={handleLogout}
              />
            } 
          />
          <Route 
            path="/contacto" 
            element={
              <Contact
                menuOpen={menuOpen}
                toggleMenu={toggleMenu}
                autenticado={autenticado}
                usuario={usuario}
                onLogout={handleLogout}
              />
            } 
          />
          <Route 
            path="/acerca-de" 
            element={
              <About
                menuOpen={menuOpen}
                toggleMenu={toggleMenu}
                autenticado={autenticado}
                usuario={usuario}
                onLogout={handleLogout}
              />
            } 
          />
          <Route path="/login" element={<Login setUsuario={setUsuario} setAutenticado={setAutenticado} />} />
          <Route path="/registro" element={<Registro setUsuario={setUsuario} setAutenticado={setAutenticado} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App

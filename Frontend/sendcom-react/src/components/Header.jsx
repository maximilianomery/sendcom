import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Header.css'

const Header = ({ autenticado, usuario, onLogout, menuOpen, onToggleMenu }) => {
  const navigate = useNavigate()

  const handleLogout = async () => {
    await onLogout()
    navigate('/')
  }

  return (
    <header className="header">
      <div className="header-container">
        {/* MENÚ HAMBURGUESA - LADO IZQUIERDO */}
        <div className="header-left">
          <button 
            className={`hamburger ${menuOpen ? 'active' : ''}`}
            onClick={onToggleMenu}
            aria-label="Toggle menu"
          >
            <span className="hamburger-line"></span>
            <span className="hamburger-line"></span>
            <span className="hamburger-line"></span>
          </button>
        </div>

        {/* LOGO - CENTRO */}
        <div className="header-center">
          <div className="logo">
            <h1>📨 SendCom</h1>
            {autenticado && usuario && (
              <span className="user-name">Bienvenido, {usuario.nombre}</span>
            )}
          </div>
        </div>

        {/* BOTONES AUTENTICACIÓN - LADO DERECHO */}
        <div className="header-right">
          {!autenticado ? (
            <div className="auth-buttons-header">
              <Link to="/login" className="btn-login-header">
                🔐 Iniciar Sesión
              </Link>
              <Link to="/registro" className="btn-registro-header">
                ✏️ Registrarse
              </Link>
            </div>
          ) : (
            <button onClick={handleLogout} className="btn-logout-header">
              🚪 Desconectar
            </button>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header

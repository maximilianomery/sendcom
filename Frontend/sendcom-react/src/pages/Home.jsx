import React from 'react'
import { Link } from 'react-router-dom'
import Menu from '../components/Menu'
import '../pages/Home.css'

function Home({ menuOpen, toggleMenu }) {
  return (
    <div className="app">
      <Menu isOpen={menuOpen} onToggle={toggleMenu} />
      <main className="main-content">
        <section className="hero">
          <div className="hero-header">
            <div className="auth-buttons">
              <Link to="/login" className="btn-login">
                🔐 Iniciar Sesión
              </Link>
              <Link to="/registro" className="btn-registro">
                ✏️ Registrarse
              </Link>
            </div>
          </div>
          <div className="hero-content">
            <h1 className="hero-title">Bienvenido a SendCom</h1>
            <p className="hero-subtitle">Presiona el menú para explorar</p>
            <p className="hero-description">
              Sitio web moderno con menú interactivo con efecto cascada
            </p>
          </div>
        </section>

        <section className="features">
          <div className="feature-card">
            <h2>Menú Interactivo</h2>
            <p>Menú hamburguesa con animaciones suaves y efecto cascada</p>
          </div>
          <div className="feature-card">
            <h2>Diseño Responsivo</h2>
            <p>Se adapta perfectamente a todos los dispositivos</p>
          </div>
          <div className="feature-card">
            <h2>Efectos Modernos</h2>
            <p>Animaciones CSS y JavaScript para una experiencia fluida</p>
          </div>
        </section>

        <section className="fade-section">
          <div className="fade-text">
            <h2>Descubre nuestros servicios</h2>
            <p>Conectamos tu negocio con el mundo</p>
          </div>
        </section>
      </main>
    </div>
  )
}

export default Home

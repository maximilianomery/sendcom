import React from 'react'
import { Link } from 'react-router-dom'
import Menu from '../components/Menu'
import '../pages/Services.css'

function Services({ menuOpen, toggleMenu, autenticado, usuario, onLogout }) {
  return (
    <>
      <Menu 
        isOpen={menuOpen} 
        onToggle={toggleMenu}
        autenticado={autenticado}
        usuario={usuario}
        onLogout={onLogout}
      />
      <main className="services-main">
        <section className="services-container">
          <h1 className="services-title">Nuestros Servicios</h1>
          
          <div className="services-grid">
            {/* Colectivapp */}
            <div className="service-card">
              <div className="service-icon">🚌</div>
              <h2 className="service-name">Colectivapp</h2>
              <p className="service-description">
                Pedir tu colectivo desde tu teléfono
              </p>
              <div className="service-details">
                <p>Solicita tu colectivo de forma rápida y segura desde la palma de tu mano. Rastreo en tiempo real, promociones exclusivas y más.</p>
              </div>
              <button className="service-btn">Conocer más</button>
            </div>

            {/* Sendcom Gestión Académica */}
            <div className="service-card">
              <div className="service-icon">📚</div>
              <h2 className="service-name">Sendcom</h2>
              <p className="service-description">
                Gestión académica
              </p>
              <div className="service-details">
                <p>Plataforma integral para la gestión de instituciones educativas. Administra calificaciones, asistencias, comunicaciones y más desde un solo lugar.</p>
              </div>
              <button className="service-btn">Conocer más</button>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="services-footer">
          <p>&copy; 2026 by SendCom. Todos los derechos reservados.</p>
        </footer>
      </main>
    </>
  )
}

export default Services

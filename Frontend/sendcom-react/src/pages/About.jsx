import React from 'react'
import Menu from '../components/Menu'
import '../pages/About.css'

function About({ menuOpen, toggleMenu, autenticado, usuario, onLogout }) {
  return (
    <>
      <Menu 
        isOpen={menuOpen} 
        onToggle={toggleMenu}
        autenticado={autenticado}
        usuario={usuario}
        onLogout={onLogout}
      />
      <main className="about-main">
        <section className="about-container">
          <div className="about-content">
            <h1 className="about-title">Acerca de SendCom</h1>
            
            <div className="about-card">
              <div className="about-icon">💭</div>
              <p className="about-description">
                SendCom es una organización de desarrollo de software amistoso con el humano
              </p>
            </div>

            <div className="about-details">
              <div className="detail-item">
                <h3>🎯 Nuestra Misión</h3>
                <p>
                  Desarrollar soluciones de software innovadoras que simplifiquen la vida de las personas y organizaciones, manteniendo siempre un enfoque humanista en cada proyecto.
                </p>
              </div>

              <div className="detail-item">
                <h3>💡 Nuestra Visión</h3>
                <p>
                  Ser una empresa referente en el desarrollo de software que pone al ser humano en el centro, creando herramientas intuitivas, accesibles y que generen un impacto positivo en la sociedad.
                </p>
              </div>

              <div className="detail-item">
                <h3>✨ Nuestros Valores</h3>
                <ul className="values-list">
                  <li><strong>Humanismo:</strong> Diseñamos pensando en las personas</li>
                  <li><strong>Innovación:</strong> Buscamos constantemente nuevas soluciones</li>
                  <li><strong>Calidad:</strong> Nos comprometemos con la excelencia</li>
                  <li><strong>Accesibilidad:</strong> Nuestras herramientas son para todos</li>
                  <li><strong>Transparencia:</strong> Comunicación clara y honesta</li>
                </ul>
              </div>

              <div className="detail-item">
                <h3>🚀 Nuestros Servicios</h3>
                <p>
                  En SendCom ofrecemos soluciones personalizadas que incluyen:
                </p>
                <ul className="services-list">
                  <li><strong>Colectivapp:</strong> Sistema de transporte y movilidad urbana</li>
                  <li><strong>Gestión Académica:</strong> Plataforma integral para instituciones educativas</li>
                  <li><strong>Desarrollo Personalizado:</strong> Soluciones a medida para tu negocio</li>
                </ul>
              </div>

              <div className="detail-item">
                <h3>👥 Nuestro Equipo</h3>
                <p>
                  Contamos con profesionales apasionados por la tecnología y comprometidos con crear software que haga diferencia. Cada miembro de nuestro equipo trae experiencia, creatividad y dedicación a cada proyecto.
                </p>
              </div>
            </div>

            <div className="about-cta">
              <h2>¿Quieres trabajar con nosotros?</h2>
              <p>Contáctanos para conocer cómo podemos ayudarte a transformar tu negocio</p>
              <a href="/contacto" className="cta-button">Enviar Mensaje</a>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="about-footer">
          <p>&copy; 2026 by SendCom. Todos los derechos reservados.</p>
        </footer>
      </main>
    </>
  )
}

export default About

import React, { useState } from 'react'
import axios from 'axios'
import Menu from '../components/Menu'
import '../pages/Contact.css'

function Contact({ menuOpen, toggleMenu, autenticado, usuario, onLogout }) {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    telefono: '',
    mensaje: ''
  })

  const [enviando, setEnviando] = useState(false)
  const [mensaje, setMensaje] = useState(null)
  const [tipoMensaje, setTipoMensaje] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validación básica
    if (!formData.nombre || !formData.email || !formData.mensaje) {
      setMensaje('Por favor completa los campos requeridos')
      setTipoMensaje('error')
      return
    }

    setEnviando(true)
    try {
      const response = await axios.post(
        'http://localhost:5000/api/contact/enviar',
        formData,
        { withCredentials: true }
      )

      if (response.data.success) {
        setMensaje('¡Mensaje enviado correctamente! Pronto nos pondremos en contacto.')
        setTipoMensaje('success')
        setFormData({
          nombre: '',
          email: '',
          telefono: '',
          mensaje: ''
        })
        setTimeout(() => setMensaje(null), 5000)
      }
    } catch (error) {
      console.error('Error al enviar mensaje:', error)
      setMensaje('Error al enviar el mensaje. Intenta nuevamente.')
      setTipoMensaje('error')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <Menu 
        isOpen={menuOpen} 
        onToggle={toggleMenu}
        autenticado={autenticado}
        usuario={usuario}
        onLogout={onLogout}
      />
      <main className="contact-main">
        <section className="contact-container">
          <h1 className="contact-title">📬 Contacto</h1>
          <p className="contact-subtitle">Nos gustaría saber de ti. Déjanos un mensaje.</p>
          
          <div className="contact-wrapper">
            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="nombre" className="form-label">Nombre *</label>
                <input
                  type="text"
                  id="nombre"
                  name="nombre"
                  className="form-input"
                  placeholder="Tu nombre completo"
                  value={formData.nombre}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email" className="form-label">Correo Electrónico *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="form-input"
                  placeholder="tu.email@ejemplo.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="telefono" className="form-label">Teléfono</label>
                <input
                  type="tel"
                  id="telefono"
                  name="telefono"
                  className="form-input"
                  placeholder="+54 11 2345-6789"
                  value={formData.telefono}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="mensaje" className="form-label">Mensaje *</label>
                <textarea
                  id="mensaje"
                  name="mensaje"
                  className="form-textarea"
                  placeholder="Cuéntanos en qué podemos ayudarte..."
                  rows="6"
                  value={formData.mensaje}
                  onChange={handleChange}
                  required
                ></textarea>
              </div>

              {mensaje && (
                <div className={`form-message ${tipoMensaje}`}>
                  {mensaje}
                </div>
              )}

              <button 
                type="submit" 
                className="form-button"
                disabled={enviando}
              >
                {enviando ? 'Enviando...' : '✉️ Enviar Mensaje'}
              </button>
            </form>

            <div className="contact-info">
              <h3>Información de Contacto</h3>
              <div className="info-item">
                <span className="info-icon">📧</span>
                <div>
                  <p className="info-label">Correo</p>
                  <p className="info-value">maximiliano.mery@gmail.com</p>
                </div>
              </div>
              <div className="info-item">
                <span className="info-icon">🌐</span>
                <div>
                  <p className="info-label">Sitio Web</p>
                  <p className="info-value">www.sendcom.com</p>
                </div>
              </div>
              <div className="info-item">
                <span className="info-icon">⏰</span>
                <div>
                  <p className="info-label">Horario de Atención</p>
                  <p className="info-value">Lunes a Viernes 9:00 - 18:00</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="contact-footer">
          <p>&copy; 2026 by SendCom. Todos los derechos reservados.</p>
        </footer>
      </main>
    </>
  )
}

export default Contact

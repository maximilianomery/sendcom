import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Menu.css'

const Menu = ({ isOpen, onToggle, autenticado, usuario, onLogout }) => {
  const [visibleItems, setVisibleItems] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    if (isOpen) {
      // Mostrar items con efecto cascada
      const delays = [0, 100, 150, 200, 250, 300]
      delays.forEach((delay, index) => {
        setTimeout(() => {
          setVisibleItems(prev => [...prev, index])
        }, delay)
      })
    } else {
      // Limpiar cuando se cierra el menú
      setVisibleItems([])
    }
  }, [isOpen])

  const handleLogout = () => {
    onLogout()
    onToggle()
    navigate('/')
  }

  const menuItems = autenticado ? [
    { label: '🏠 Inicio', href: '/', type: 'link' },
    { label: '👤 Mi Perfil', href: '/dashboard', type: 'link' },
    { label: '🌐 Servicios', href: '#servicios', type: 'scroll' },
    { label: '📧 Contacto', href: '#contacto', type: 'scroll' },
    { label: '🚪 Desconectar', action: handleLogout, type: 'button' }
  ] : [
    { label: '🏠 Inicio', href: '/', type: 'link' },
    { label: '💼 Servicios', href: '#servicios', type: 'scroll' },
    { label: '🎯 Portfolio', href: '#portfolio', type: 'scroll' },
    { label: '📧 Contacto', href: '#contacto', type: 'scroll' },
    { label: 'ℹ️ Acerca de', href: '#about', type: 'scroll' }
  ]

  return (
    <>
      {/* HEADER */}
      <header className="header">
        <div className="header-container">
          <div className="logo">
            <h1>📨 SendCom</h1>
            {autenticado && usuario && (
              <span className="user-name">Bienvenido, {usuario.nombre}</span>
            )}
          </div>
          <button 
            className={`hamburger ${isOpen ? 'active' : ''}`}
            onClick={onToggle}
            aria-label="Toggle menu"
          >
            <span className="hamburger-line"></span>
            <span className="hamburger-line"></span>
            <span className="hamburger-line"></span>
          </button>
        </div>
      </header>

      {/* MENU LATERAL CON CASCADA */}
      <nav className={`side-menu ${isOpen ? 'open' : ''}`}>
        <ul className="menu-list">
          {menuItems.map((item, index) => (
            <li 
              key={index}
              className={`menu-item ${visibleItems.includes(index) ? 'visible' : ''}`}
              style={{
                transitionDelay: visibleItems.includes(index) ? '0ms' : '0ms'
              }}
            >
              {item.type === 'link' ? (
                <Link to={item.href} onClick={() => onToggle()}>
                  {item.label}
                </Link>
              ) : item.type === 'button' ? (
                <button onClick={item.action} className="menu-button">
                  {item.label}
                </button>
              ) : (
                <a href={item.href} onClick={() => onToggle()}>
                  {item.label}
                </a>
              )}
            </li>
          ))}
        </ul>
      </nav>

      {/* OVERLAY */}
      {isOpen && (
        <div 
          className="menu-overlay" 
          onClick={onToggle}
        ></div>
      )}
    </>
  )
}

export default Menu

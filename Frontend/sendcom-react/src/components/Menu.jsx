import React, { useState, useEffect } from 'react'
import './Menu.css'

const Menu = ({ isOpen, onToggle }) => {
  const [visibleItems, setVisibleItems] = useState([])

  useEffect(() => {
    if (isOpen) {
      // Mostrar items con efecto cascada
      const delays = [0, 100, 150, 200, 250]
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

  const menuItems = [
    { label: 'Inicio', href: '#' },
    { label: 'Servicios', href: '#' },
    { label: 'Portfolio', href: '#' },
    { label: 'Contacto', href: '#' },
    { label: 'Acerca de', href: '#' }
  ]

  return (
    <>
      {/* HEADER */}
      <header className="header">
        <div className="header-container">
          <div className="logo">
            <h1>SendCom</h1>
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
              <a href={item.href} onClick={() => onToggle()}>
                {item.label}
              </a>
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

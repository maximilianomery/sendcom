import React from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import './Dashboard.css'

function Dashboard({ usuario, setAutenticado, setUsuario }) {
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await axios.post(
        'http://localhost:5000/api/auth/logout',
        {},
        { withCredentials: true }
      )
      setAutenticado(false)
      setUsuario(null)
      navigate('/')
    } catch (err) {
      console.error('Error al desconectar:', err)
    }
  }

  if (!usuario) {
    return <div className="dashboard-container">Cargando...</div>
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="dashboard-titulo">
          <h1>Dashboard</h1>
          <p className="bienvenida">Bienvenido, {usuario.nombre}</p>
        </div>
        <button onClick={handleLogout} className="btn-desconectar">
          🚪 Desconectar
        </button>
      </div>

      <div className="dashboard-content">
        <div className="user-info-card">
          <h2>Información de Usuario</h2>
          <div className="info-item">
            <span className="label">Nombre:</span>
            <span className="valor">{usuario.nombre}</span>
          </div>
          <div className="info-item">
            <span className="label">Email:</span>
            <span className="valor">{usuario.email}</span>
          </div>
          <div className="info-item">
            <span className="label">Rol:</span>
            <span className="valor">
              {usuario.rol === 'super_usuario' ? '👑 Super Usuario' : '👤 Usuario'}
            </span>
          </div>
        </div>

        {usuario.rol === 'super_usuario' && (
          <div className="admin-card">
            <h2>Área de Administración</h2>
            <p>Tienes acceso a funciones administrativas</p>
            <button className="btn-admin">Gestionar Usuarios</button>
          </div>
        )}

        <div className="quick-actions">
          <h2>Acciones Rápidas</h2>
          <div className="actions-grid">
            <button className="action-btn">📝 Editar Perfil</button>
            <button className="action-btn">🔒 Cambiar Contraseña</button>
            <button className="action-btn">⚙️ Configuración</button>
            <button className="action-btn">📞 Contacto</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard

# SendCom React - Sitio Web Interactivo

Proyecto React con Vite que incluye un menú hamburguesa con efecto cascada suave.

## 🚀 Características

- **Menú Hamburguesa Interactivo**: Botón hamburguesa con animación de transformación a X
- **Efecto Cascada**: Los items del menú aparecen uno por uno con transición suave tipo 3D flip
- **Animaciones CSS**: Efectos fluidos usando cubic-bezier y rotaciones
- **Diseño Responsivo**: Se adapta a todos los dispositivos (desktop, tablet, mobile)
- **Overlay Dinámico**: Fondo oscuro con blur cuando el menú está abierto
- **Efectos Hover**: Shine effect en los items del menú

## 📋 Requisitos

- Node.js 16+ 
- npm o yarn

## 🛠️ Instalación

```bash
cd Frontend/sendcom-react
npm install
```

## ▶️ Ejecutar en desarrollo

```bash
npm run dev
```

Se abrirá automáticamente en `http://localhost:5173`

## 🏗️ Estructura del Proyecto

```
sendcom-react/
├── index.html           # Archivo HTML principal
├── package.json         # Dependencias
├── vite.config.js       # Configuración de Vite
├── src/
│   ├── main.jsx        # Punto de entrada
│   ├── App.jsx         # Componente principal
│   ├── App.css         # Estilos globales
│   └── components/
│       ├── Menu.jsx    # Componente del menú
│       └── Menu.css    # Estilos del menú
```

## 🎨 Efectos Principales

### 1. **Hamburger Animado**
- Transforma las líneas en una X con rotación
- Usa `cubic-bezier(0.4, 0, 0.2, 1)` para fluidez

### 2. **Cascada de Items** 
- Los 5 items del menú aparecen con delay escalonado (100ms - 500ms)
- Efecto 3D flip: `rotateY(-90deg)` → `rotateY(0deg)`
- Cada item se mueve desde la izquierda hacia el centro

### 3. **Transiciones Suaves**
- `cubic-bezier(0.34, 1.56, 0.64, 1)` para bounce suave
- Fade in + transform simultáneos

### 4. **Efectos al Pasar el Mouse**
- Shine effect que atraviesa el texto
- Border izquierdo se expande
- Shadow sobre el texto

## 💡 Personalización

### Cambiar colores del gradiente
En `Menu.css`:
```css
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
```

### Agregar más items al menú
En `Menu.jsx`, edita el array `menuItems`:
```javascript
const menuItems = [
  { label: 'Nuevo Item', href: '#' },
  // ...
]
```

### Ajustar velocidad de cascada
En `Menu.jsx`, modifica los delays:
```javascript
const delays = [0, 100, 150, 200, 250] // en milisegundos
```

## 📱 Responsive Design

- Desktop (1200px+): Menú completo
- Tablet (768px - 1199px): Menú ajustado
- Mobile (480px - 767px): Menú optimizado para pantalla completa
- Small Mobile (<480px): Ancho máximo 80vw

## 🔗 Rutas

Actualmente todos los links del menú usan `href="#"`. Para agregar rutas reales, instala React Router:

```bash
npm install react-router-dom
```

## 📦 Build

```bash
npm run build
```

Los archivos compilados estarán en la carpeta `dist/`

## 🌐 Preview

```bash
npm run preview
```

---

Creado con ❤️ para SendCom

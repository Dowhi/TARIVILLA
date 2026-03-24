# 🚖 TARIVILLA (TARIfa-VIa-seviLLA)

**Calculadora de tarifas de taxi interurbanas para Andalucía.**

TARIVILLA es una PWA (Progressive Web App) diseñada para calcular con precisión los costes de trayectos de taxi urbanos en Sevilla e interurbanos en toda la Comunidad Autónoma de Andalucía (Tarifas 7 y 8).

🚀 **Prueba la aplicación aquí:** [https://dowhi.github.io/TARIVILLA/](https://dowhi.github.io/TARIVILLA/)

## ✨ Características

- 📍 **Localización automática:** Usa el GPS para detectar tu origen actual.
- 🗺️ **Cálculo preciso:** Integración con Google Maps para distancias por carretera.
- 🕒 **Tarificación automática:** Detecta Laboral (T7) o Festivo/Nocturno (T8) según la hora y calendario local.
- 🛠️ **Configuración flexible:** Panel de ajustes para actualizar los precios del BOJA.
- 📱 **Instalable:** Funciona como aplicación nativa en tu móvil (PWA).

## 🛠️ Tecnologías

- **Frontend:** React + Vite
- **Estilos:** Tailwind CSS (Dark Mode optimizado)
- **Maps API:** Google Maps (js-api-loader)
- **Deployment:** GitHub Actions

## 📦 Instalación Local

```bash
# Instalar dependencias
npm install

# Ejecutar en desarrollo
npm run dev

# Construir para producción
npm run build
```

---
*Desarrollado para la gestión eficiente de tarifas de taxi conforme a la normativa vigente.*

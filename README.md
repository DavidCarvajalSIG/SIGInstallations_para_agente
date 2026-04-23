# CamPlanner GIS Engine v3 (SLC)

¡Bienvenido a **CamPlanner**, la herramienta avanzada de diseño y planificación de sistemas de videovigilancia y seguridad perimetral para SIG Systems!

Este aplicativo permite a ingenieros y diseñadores proyectar instalaciones de seguridad de manera precisa sobre un entorno cartográfico profesional, visualizando coberturas reales y generando documentación técnica automática.

## 🚀 Características Principales

- **Visualización 3D Avanzada**: Renderizado de alta fidelidad utilizando **MapLibre GL**, permitiendo ajustes de inclinación (pitch) y rotación (bearing) para una perspectiva realista.
- **Simulación de FOV (Field of View)**: Cálculo dinámico de polígonos de cobertura para cámaras fijas, varifocales y PTZ, basado en especificaciones técnicas reales del fabricante.
- **Catálogo de Hardware Inteligente**: Base de datos centralizada de dispositivos (Damos, Balas, PTZ, Altavoces IP, APs, etc.) con parámetros preconfigurados.
- **Gestión por Áreas**: Organización de dispositivos por zonas lógicas para una mejor estructuración del proyecto.
- **Reporte BOM Automático**: Generación instantánea de la Lista de Materiales (Bill of Materials) detallada por tipo de cámara y área de instalación.
- **Interfaz Premium**: Diseño visual moderno con modo oscuro, efectos de desenfoque (backdrop-blur) y micro-animaciones fluidas.

## 🛠️ Stack Tecnológico

- **Frontend**: React 19 + TypeScript.
- **Mapas**: MapLibre GL JS para el motor de mapas.
- **Análisis Geoespacial**: Turf.js para el cálculo de polígonos y proyecciones geográficas.
- **Estado**: Zustand (store ligero y eficiente).
- **Estilos**: Tailwind CSS 4.0 para un diseño altamente personalizado y responsivo.
- **Iconografía**: Lucide React.
- **Animaciones**: Motion (framer-motion).

## 📁 Estructura del Proyecto

```text
src/
├── components/          # Componentes de la interfaz de usuario
│   ├── MapView.tsx      # Motor central del mapa y renderizado de capas
│   ├── DeviceLayer.tsx  # Lógica de dibujo de dispositivos y FOVs
│   ├── Sidebar.tsx      # Buscador y catálogo de hardware
│   ├── PropertyPanel.tsx# Editor dinámico de propiedades del dispositivo
│   └── HardwareReport.tsx # Visualizador del Reporte BOM
├── helpers/             # Funciones de utilidad (geometría, cálculos)
├── store.ts             # Estado global de la aplicación (Zustand)
├── catalog.ts           # Definiciones técnicas de hardware (Cámaras/Sensores)
├── App.tsx              # Layout principal y orquestación
└── main.tsx             # Punto de entrada de la aplicación
```

## 💻 Desarrollo Local

### Prerrequisitos

- **Node.js** (v18 o superior recomendado)
- **NPM** o **Yarn**

### Pasos para ejecutar

1.  **Clonar el repositorio** (o descargar los archivos).
2.  **Instalar dependencias**:
    ```bash
    npm install
    ```
3.  **Configurar variables de entorno**:
    Crea un archivo `.env` en la raíz (puedes basarte en `.env.example`) y añade tu API Key de ser necesario para servicios externos.
4.  **Iniciar servidor de desarrollo**:
    ```bash
    npm run dev
    ```
    La aplicación estará disponible en `http://localhost:3000`.

## ⚙️ Configuración de Hardware

El catálogo de dispositivos se encuentra en `src/catalog.ts`. Aquí se pueden definir:
- **Lentes**: Fijos, Varifocales o Híbridos.
- **Categorías**: 'camera' (con FOV) o 'static' (solo icono).
- **Parámetros Técnicos**: Resolución, rango IR, ángulos de visión, y alcances máximos.

---
*Desarrollado para la planificación profesional de infraestructura de seguridad.***

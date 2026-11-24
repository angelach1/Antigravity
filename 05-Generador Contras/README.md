# Generador de Contraseñas Seguras

Aplicación web para generar contraseñas aleatorias, seguras y complejas, desarrollada siguiendo al 100% las especificaciones definidas en [AGENTS.md](./AGENTS.md).

## Funcionalidades

- **Longitud variable (6 a 128 caracteres)**: Control deslizante (`range`) sincronizado en tiempo real con campo numérico (`number`).
- **Selección personalizada de caracteres**:
  - Letras minúsculas (`a-z`)
  - Letras mayúsculas (`A-Z`)
  - Números (`0-9`)
  - Símbolos especiales (`!@#$%^&*()_+`)
- **Botón Copiar**: Copia la contraseña actual (o cualquiera del historial) al portapapeles con confirmación visual integrada.
- **Botón Borrar**: Limpia la contraseña actual del visor y resetea el medidor.
- **Mostrar / Ocultar contraseña**: Alterna entre visualización en texto claro y máscara de seguridad (`••••`).
- **Indicador visual de fortaleza**: Evalúa en tiempo real la contraseña y muestra si su fortaleza es **Baja**, **Media** o **Alta** mediante barra de progreso y descripción.
- **Generación de más contraseñas**: Permite generar contraseñas individuales o lotes de 5 contraseñas adicionales en la sección de historial.

## Stack y Reglas Técnicas Cumplidas

- **HTML5 semántico y accesible (WCAG 2.1 AA)** en español de España (`lang="es"`).
- **CSS3 nativo con metodología BEM** (`.header`, `.generator`, `.display`, `.strength`, `.controls`, `.options`, `.history`, `.btn`), paleta de **colores azules y fríos**, variables CSS en `:root` y medidas en **`rem` con `font-size` base de `10px`** (`html { font-size: 10px; }`).
- **JavaScript Vanilla puro** sin dependencias externas:
  - Generación criptográfica con `window.crypto.getRandomValues`.
  - **Sin `innerHTML`**: Todos los nodos dinámicos se crean con `document.createElement()`, `textContent` y `appendChild()`.
  - **Sin `alert`, `confirm` ni `prompt`**: Todo el feedback está integrado visualmente en la interfaz.
  - Uso sistemático de `event.preventDefault()` en envíos de formulario y clics de botones.

## Estructura del Proyecto

```text
05-Generador Contras/
├── assets/
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   └── main.js
│   └── img/
│       └── shield-lock.svg
├── index.html
├── AGENTS.md
├── package.json
└── README.md
```

## Cómo ejecutar el proyecto

Puedes abrir directamente el archivo `index.html` en tu navegador o con la extensión **Go Live (Live Server)** desde Antigravity IDE.

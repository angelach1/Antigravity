# Apex Currency — Conversor de Monedas en Tiempo Real

Aplicación web de conversión de divisas en tiempo real desarrollada siguiendo al 100% las especificaciones de [AGENTS.md](./AGENTS.md) y los diseños visuales de la carpeta `/design`.

## Funcionalidades Implementadas

- **Seleccionar moneda de origen y moneda de destino**: Desplegables con todas las divisas internacionales traducidas al español y botón central (`⇅`) para intercambiarlas al instante.
- **Introducir la cantidad y botones de importe rápido**: Campo numérico y botones rápidos (`+100`, `+500`, `+1.000`, `+5.000`).
- **Conversión en tiempo real**: El resultado se calcula y actualiza instantáneamente al escribir o cambiar de divisa sin tener que pulsar ningún botón.
- **Consumo de API externa en vivo**:
  - Endpoint oficial: `https://cdn.moneyconvert.net/api/latest.json`
  - Actualización automática de tasas en cada petición e indicador visual de carga y latencia.
- **Manejo de errores de red y respaldo local JSON**:
  - Se ha clonado el fichero del API en `./assets/js/latest.json` (y `./latest.json`).
  - Si falla la conexión a internet o la petición al servicio externo, la aplicación consume automáticamente el JSON local clonado y actualiza el indicador visual de estado sin interrumpir el funcionamiento.
- **Tema Claro y Tema Oscuro + Vistas completas del diseño**:
  - Incluye las 4 vistas de las capturas de `/design`: **Conversor**, **Tasas en vivo**, **Histórico** y **Alertas**, además de selector de **Tema Claro / Tema Oscuro**.

## Reglas Técnicas y de Estilo Cumplidas

- **HTML5, CSS3 y JavaScript Vanilla** sin dependencias ni frameworks externos.
- **Medidas con `rem` sobre un `font-size` base de `10px`** (`html { font-size: 10px; }`) y uso de variables CSS (`:root` y `.theme-dark`).
- **Cero `innerHTML`**: Todos los elementos dinámicos (opciones de divisas, tarjetas de pares populares, gráfico SVG con `createElementNS`, tablas de tasas e histórico y alertas) se construyen con `document.createElement()` y `appendChild()`.
- **Cero `alert`, `confirm` ni `prompt`**: Todo el feedback al usuario es visual mediante notificaciones integradas en la interfaz.
- **Prevención de comportamiento por defecto**: Uso de `event.preventDefault()` en envíos de formulario y clics de botones.

## Estructura de Carpetas y Archivos

```text
06-Conversor Monedas/
├── design/
├── assets/
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   ├── main.js
│   │   └── latest.json
│   └── img/
│       └── logo.svg
├── index.html
├── latest.json
├── AGENTS.md
└── README.md
```

## Cómo ejecutar el proyecto

Abre `index.html` con **Go Live (Live Server)** desde Antigravity IDE o con cualquier servidor HTTP local en tu navegador.

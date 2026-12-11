# Bruma Nórdica — Aplicación web del tiempo

Aplicación web ligera y adaptable para consultar la previsión meteorológica en tiempo real y el pronóstico de las próximas 24 horas de cualquier ciudad del mundo, utilizando la API pública de [Open-Meteo](https://open-meteo.com/en/docs) (sin necesidad de clave API ni autenticación).

## Funcionalidades

- **Búsqueda de ciudades con sugerencias:**
  - Buscador con sugerencias automáticas mientras escribes (hasta un máximo de 5 localidades).
  - Búsqueda directa por nombre de ciudad mediante botón o tecla `Enter`.
  - Avisos visuales claros en caso de ciudad no encontrada o error de conexión.
- **Clima actual completo:**
  - Nombre de la ciudad y hora de la última actualización.
  - Temperatura actual, descripción del estado del cielo e icono representativo.
  - Sensación térmica, humedad relativa, velocidad y dirección del viento, presión atmosférica, visibilidad, cota de nieve estimada y coordenadas geográficas.
- **Pronóstico de las próximas 24 horas:**
  - Tira horizontal desplazable con tarjetas por hora que muestran hora, nombre de la ciudad, icono, temperatura, sensación térmica, humedad y velocidad del viento.
- **Mapa de ubicación en Google Maps:**
  - Mapa interactivo embebido centrado en las coordenadas de la ciudad elegida (sin necesidad de API key) y enlace directo para abrirla en Google Maps.
- **Gestión de localidades guardadas (`localStorage`):**
  - Botón para guardar la ciudad actual evitando duplicados.
  - Ventana modal nativa (`<dialog>`) con el mismo diseño de la aplicación para consultar el listado de ciudades guardadas, añadir nuevas localidades directamente, seleccionar cualquiera para ver su previsión o eliminarlas de la lista.

## Estructura del proyecto

```text
07-Tiempo/
├── AGENTS.md
├── README.md
├── index.html
├── design/
│   └── prototipo-diseño-en-formato-webl.html
└── assets/
    ├── css/
    │   └── styles.css
    ├── img/
    │   └── favicon.svg
    └── js/
        ├── api.js
        ├── main.js
        ├── storage.js
        ├── ui.js
        └── weatherUtils.js
```

## Tecnologías utilizadas

- **HTML5** semántico.
- **CSS3** nativo sin frameworks (variables CSS, Flexbox, Grid, medidas `rem` con base `10px` y animaciones suaves).
- **JavaScript (ES Modules)** Vanilla, sin dependencias externas ni uso de `innerHTML`, `alert`, `confirm` o `prompt`.
- **Open-Meteo API** (Geocoding API y Weather Forecast API).

## Cómo ejecutar la aplicación

Al utilizar módulos ES (`type="module"`), es recomendable servir la carpeta mediante un servidor local estático para evitar restricciones CORS del navegador al abrir `index.html` con `file://`.

Por ejemplo, con Python o Node.js desde la carpeta `07-Tiempo`:

```bash
# Opción 1: Python
python -m http.server 8080

# Opción 2: Node.js (npx)
npx serve .
```

Después, abre `http://localhost:8080` en tu navegador.

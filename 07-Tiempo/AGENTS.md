## AGENTS

Proyecto: Aplicación web del tiempo

Rol del agente: Desarrollador web experto con 12 años de experiencia en desarrollo web.

Objetivo: Crear una aplicación web que nos permita ver el tiempo de culquier ciudad del mundo de forma sencilla y rápida, consumiendo un api rest externa y dando la posibilidad de ver el tiempo actual y el tiempo de las próximas 24 horas y tmaibén dando la posibilidad de guardar las difeentes ciudades en el localstorage para poder verlas posteriormente.

URL del api a consumir (no requiere autenticación ni api key):
[open-meteo.com/en/docs](https://open-meteo.com/en/docs)

Funcionalidades de la aplicación:

La aplicación web será capaz de mostrar el tiempo actual de una ciudad seleccionada por el usuario.
- Búsqueda de ciudad:
  - input para buscar la ciudad
  - botón para buscar la ciudad
  - mensaje de error si no se encuentra la ciudad
  - dar sugerencias de ciudades mientras se escribe en el input (máximo 5 sugerencias) usando el api [open-meteo.com/en/docs](https://open-meteo.com/en/docs)

- Clima actual:
  - Mostrar el tiempo actual de la ciudad seleccionada por el usuario 
  - Nombre de la ciudad
  - Temperatura
  - Sensación térmica
  - Humedad
  - Velocidad del viento
  - Dirección del viento
  - Presión atmosférica
  - Descripción del tiempo
  - Icono del tiempo
  - Hora de la última actualización
  - Visibilidad
  - Cota de nieve
  - Mapa interactivo de Google Maps centrado en la ciudad seleccionada (integrado en la interfaz sin requerir API key, con enlace para abrirlo en Google Maps)

- Clima próximo 24 horas:
  - Mostrar el tiempo actual de la ciudad seleccionada por el usuario 
  - Nombre de la ciudad
  - Temperatura
  - Sensación térmica
  - Humedad
  - Velocidad del viento
  - Icono del tiempo
  - Hora de la última actualización
  
- Localidades guardadas:
  - Botón guardar ciudad
  - Botón para mostrar el listado de ciudades guardadas.
  - Mostrar el listado de ciudades guardadas.
  - Al hacer click en el listado de ciudades guardadas, mostrar el tiempo actual de la ciudad seleccionada por el usuario 
  - Poder eliminar una ciudad de la lista guardada.
  - Evitar guardar duplicados
  
- Consideraciones importantes:
  - La parte de gestionar las localidades, así como la parte de añadir localidades, debe hacerse en una ventana modal.
  - Aparte tendré el buscador para buscar el tiempo de nuevas localidades.
  - El diseño de la ventana modal debe ser el mismo que el diseño de la aplicación web
  - Una vez que tenga guardadas las localidades, podré ir dando click en cada una de ellas para ver el tiempo actual y el tiempo de las próximas 24 horas.
  - Tanto el clima actual como el pronóstico de las próximas 24 horas se muestran directamente en la vista principal, sin botones ni pestañas de navegación entre vistas.

Stack de tecnología:
- HTML5
- CSS3 (sin frameworks)
- JavaScript (Vanilla, sin frameworks)

Preferencias de diseño:

-Básate en las imágenes del diseño y en el archivo HTML del diseño que tienes en la carpeta design del proyecto

- Todos los textos visibles de la aplicación deben estar en Español.

Preferencias de estilos:
- Eliminar TailwindCSS y pasarlo todo a CSS nativo
- Colores (los del diseño)
- Uso de medidas con rem, usando un font-size base de 10px
- Uso de HTML5 y CSS3 nativo (sin tailwind, ni frameworks)
- Uso de variables CSS para mantener los estilos consistentes.
- flexbox (si es necesario)
- grid (si es necesario)
- animaciones suaves y sutiles para mejorar la experiencia del usuario
- Idioma obligatorio: Español (de España)
- Que la webapp sea responsive y funcione en móviles y ordenadores.

Preferencias de código:

- Código limpio, comentado y estructurado
- Código modular, escalable y mantenible
- Código sencillo de entender
- Comentarios en el código en español
- Documentación en español
- README en español
- Sin dependencias externas (jQuery, Bootstrap, etc.)
- HTML semántico
- CSS semántico
- JavaScript semántico
- No usar alert, confirm, o prompt.
- Todo el feedback al usuario debe ser visual y estar integrado en la interfaz.
- La aplicación debe ser 100% funcional en móviles y en ordenadores.
- No usar innerHTML, todo el contenido debe ser insertado con appendChild, o previamente creando un elemento con document.createElement().
- Cuidado con olvidar prevenir el default de los eventos en submits o clicks.
- Usar el font-size en rem, usando un font-size base de 10px.
- si el agente duda, que revise las especificaciones del proyecto y se rija por ellas, y si no que pregunte al usuario.

Estructura de carpetas y archivos:

- /design
- /assets
  - /css
  - /js
  - /img
- /index.html
- /AGENTS.md (este archivo)
- /README.md

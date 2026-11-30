## AGENTS

Proyecto: Conversor de monedas

Rol del agente: Desarrollador web experto con 12 años de experiencia en desarrollo web.

Objetivo: Crear una aplicación web que nos permita convertir el valor de cualquier moneda a otro, un típico conversor de monedas que además debe consumir un api res externa para conseguir el valor de las monedas actualizado.

URL del api a consumir (no requiere autenticación ni api key):
https://cdn.moneyconvert.net/api/latest.json

Funcionalidades de la aplicación:

Seleccionar moneda de origen.
Seleccionar moneda de destino
Introducir la cantidad
Conversión en tiempo real (sin tener que clicar ningún botón
Consumo de API externa (indicado arriba)
Manejo de errores de red (clonado de los valores del api por si falla la conexión o el servicio externo, copiar el fichero json al proyecto y si fallan las peticiones ajax o incluso no hay conexión a internet, tirar o consumir ese json local que hemos copiado)
Indicador de carga
Actualización automática de tasas en cada petición

Stack de tecnología:

- HTML5
- CSS3 (sin frameworks)
- JavaScript (Vanilla, sin frameworks)

Preferencias de diseño:

-Básate en las imágenes del diseño que tienes en la carpeta design del proyecto
- Todos los textos visibles de la aplicación deben estar en Español.

Preferencias de estilos:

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

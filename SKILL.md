---
name: ejecutar-agents
description: Lee y ejecuta de principio a fin todas las especificaciones, funcionalidades, stack tecnológico, reglas de diseño y estructura de carpetas definidas en el archivo AGENTS.md del proyecto actual. Úsalo cuando el usuario pida desarrollar o aplicar lo indicado en AGENTS.md o invoque /ejecutar-agents.
---

# Workflow Global: Ejecutar Especificaciones de AGENTS.md

Cuando se invoque este workflow (o cuando el usuario pida construir el proyecto según `AGENTS.md`), sigue rigurosamente estos pasos en orden:

## Paso 1: Localizar y analizar `AGENTS.md`
1. Identifica el archivo `AGENTS.md` correspondiente a la carpeta o documento activo del usuario (o en la raíz del proyecto en el que se esté trabajando).
2. Lee el archivo `AGENTS.md` completo y extrae todos sus apartados:
   - **Rol / Persona del agente** y **Objetivo del proyecto**.
   - **Funcionalidades de la aplicación** (checklist completo de requisitos funcionales).
   - **Stack de tecnología** (ej. HTML5, CSS3, JavaScript Vanilla, Angular, React, TypeScript, Tailwind CSS, etc.).
   - **Preferencias de diseño y estilos** (paleta de colores, tipografía, medidas en `rem` con base `10px` si se indica, variables CSS, responsive design, accesibilidad WCAG).
   - **Preferencias y restricciones de código** (ej. idioma español, sin `alert`/`confirm`/`prompt`, sin `innerHTML` usando `document.createElement()` y `appendChild` cuando se especifique, `preventDefault()` en eventos, código modular y comentado en español).
   - **Estructura de carpetas y archivos** exigida (ej. `/assets/css`, `/assets/js`, `/assets/img`, `index.html`, `package.json`, `README.md`).

## Paso 2: Inspeccionar el estado actual de la carpeta
1. Comprueba qué archivos y subcarpetas existen ya junto a ese `AGENTS.md`.
2. Si hay dudas o conflictos entre archivos preexistentes y el stack pedido en `AGENTS.md`, consulta al usuario antes de sobrescribir. Si la carpeta está limpia o lista para el desarrollo, procede directamente.

## Paso 3: Crear la estructura de carpetas y archivos
1. Crea exactamente la jerarquía de directorios y archivos solicitada en `AGENTS.md`.
2. Si el proyecto pide `package.json` o `README.md`, inclúyelos con metadatos claros y documentación en español.

## Paso 4: Implementar el código cumpliendo el 100% de las reglas
1. **HTML**: Semántico, accesible (atributos `aria-*`, `label`, `role`), en español (`lang="es"`) y enlazando correctamente hojas de estilo y scripts.
2. **CSS**: Variables CSS en `:root`, diseño limpio y moderno, responsive design (móvil y escritorio) y cumplimiento estricto de las preferencias de unidades (como `html { font-size: 62.5%; }` para base `10px` con `rem` cuando `AGENTS.md` lo pida).
3. **JavaScript / TypeScript**:
   - Implementa todas y cada una de las funcionalidades listadas en `AGENTS.md`.
   - Respeta estrictamente las restricciones técnicas del documento (por ejemplo, si prohíbe `innerHTML`, construye el DOM con `document.createElement` y `appendChild`; si prohíbe `alert/confirm/prompt`, muestra todo el feedback visual integrado en la interfaz).
   - Comenta el código claramente en español explicando la lógica.

## Paso 5: Verificar y documentar
// turbo
1. Revisa que todos los archivos creados estén completos, sin errores de sintaxis y que todas las rutas relativas (`css`, `js`, `img`) coincidan con la estructura creada.
2. Documenta el proyecto y cómo ejecutarlo en el archivo `README.md` en español.
3. Presenta al usuario un resumen claro con enlaces clicables a cada archivo creado y cómo probar la aplicación.

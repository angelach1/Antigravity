Analyzed index.html:L1-19
Analyzed styles.css:L1-33
Created repaso_variables.html
Created repaso_variables.css

He creado los archivos de guía y repaso en tu carpeta `06-VARIABLES CSS`:

- **HTML**: [repaso_variables.html](<file:///c:/Cursos/Antigravity/03-Repaso%20Desarrollo%20Web/06-VARIABLES%20CSS/repaso_variables.html>)
- **CSS**: [repaso_variables.css](<file:///c:/Cursos/Antigravity/03-Repaso%20Desarrollo%20Web/06-VARIABLES%20CSS/repaso_variables.css>)

### ¿Qué ejemplos incluye la guía?

1. **Variables globales en `:root` y lectura con `var()`**: paleta de colores, fuentes, radios de borde y sombras reutilizables en toda la página.
2. **Valores de respaldo (*Fallback*)**: cómo pasar un segundo valor a `var(--variable-inexistente, #dc2626)` por si una variable no está definida.
3. **Ámbito local y sobrescritura (*Scope*)**: tres tarjetas que usan la misma regla `var(--color-tarjeta)`, pero reasignan el color localmente en `.tarjeta-var--exito` y `.tarjeta-var--especial`.
4. **Cálculos dinámicos con `calc()`**: multiplicación de una variable base (`calc(var(--espaciado-base) * 2)`) para mantener proporciones.
5. **Modo Claro vs. Modo Oscuro**: cómo cambiar todo el aspecto de un componente añadiendo una clase `.tema-oscuro` que solo reasigna el valor de las variables sin repetir reglas CSS.

> **Nota sobre tu archivo [styles.css](<file:///c:/Cursos/Antigravity/03-Repaso%20Desarrollo%20Web/06-VARIABLES%20CSS/styles.css#L23-L25>)**: en la línea 24 tienes escrito `font-family: var(var(--fuente));` con doble `var()`. Recuerda dejarlo como `font-family: var(--fuente);` para que aplique la fuente Verdana al párrafo.

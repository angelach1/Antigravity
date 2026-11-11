Created repaso_em_rem.html
Created repaso_em_rem.css

He creado la guía práctica sobre medidas `rem` y `em` dentro de tu carpeta `06-VARIABLES CSS`:

- **HTML**: [repaso_em_rem.html](<file:///c:/Cursos/Antigravity/03-Repaso%20Desarrollo%20Web/06-VARIABLES%20CSS/repaso_em_rem.html>)
- **CSS**: [repaso_em_rem.css](<file:///c:/Cursos/Antigravity/03-Repaso%20Desarrollo%20Web/06-VARIABLES%20CSS/repaso_em_rem.css>)

### ¿Qué ejemplos incluye?

1. **Diferencia conceptual entre `px`, `rem` y `em`**: cómo `rem` toma siempre como referencia el tamaño de letra de la raíz `<html>` (por defecto `16px`) mientras que `em` depende de su contenedor padre o del propio elemento.
2. **Comparativa dentro de un padre de `24px`**: demostración visual de por qué `1.5rem` sigue midiendo `24px` (`16px × 1.5`) mientras que `1.5em` pasa a medir `36px` (`24px × 1.5`).
3. **El "efecto bola de nieve" al anidar `em` vs. la estabilidad de `rem`**: tres cajas anidadas con `1.3em` que se van multiplicando en cada nivel frente a tres cajas anidadas con `1.3rem` que mantienen siempre el mismo tamaño.
4. **Uso práctico de `em` en `padding` de botones**: tres botones (pequeño, normal y grande) donde el `padding: 0.65em 1.25em` crece o se reduce automáticamente solo cambiando el `font-size`.
5. **El truco del `62.5%` en `html`**: explicación de `html { font-size: 62.5%; }` para hacer que `1rem` equivalga exactamente a `10px`.

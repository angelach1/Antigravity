Analyzed index.html:L1-70
Analyzed styles.css:L1-93
Created repaso_bem.html
Created repaso_bem.css

He creado la guía práctica en tu carpeta `05-BEM`:

- **HTML**: [repaso_bem.html](<file:///c:/Cursos/Antigravity/03-Repaso%20Desarrollo%20Web/05-BEM/repaso_bem.html>)
- **CSS**: [repaso_bem.css](<file:///c:/Cursos/Antigravity/03-Repaso%20Desarrollo%20Web/05-BEM/repaso_bem.css>)

### ¿Qué ejemplos incluye?

1. **Resumen visual de la sintaxis BEM**:
   - **Bloque (`.card`)**: componente independiente.
   - **Elemento (`.card__title`)**: parte interna unida por doble guion bajo (`__`).
   - **Modificador (`.card--featured` / `.card__button--success`)**: variante de diseño o estado unida por doble guion medio (`--`).
2. **Barra de navegación (`.navbar`)**: ejemplo con `.navbar__brand`, `.navbar__menu`, `.navbar__item`, `.navbar__link` y modificadores `.navbar__link--active` y `.navbar__link--cta`.
3. **Tarjetas de planes (`.card`)**: comparativa entre una tarjeta estándar (`.card`), una destacada (`.card--featured`) y una oscura (`.card--dark`), combinando modificadores tanto en el bloque padre como en sus elementos hijos (`.card__badge--warning`, `.card__button--disabled`).
4. **Componentes reutilizables (`.btn` y `.alert`)**: cómo combinar la clase base con uno o varios modificadores (`class="btn btn--success btn--large"`) y las reglas principales para no anidar selectores en CSS.

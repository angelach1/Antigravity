Ran check 09-NODE-JS folder and Node.js installation · Exited with code 1
Ran check 09-NODE-JS contents and node binary
Analyzed index.js:L1-52
Analyzed package.json:L1-17
Created repaso_node_basico.js
Created repaso_express_api.js
Edited package.json
Ran ensure LF line endings in 09-NODE-JS

He creado dos archivos de repaso en tu carpeta `09-NODE-JS` y he añadido los comandos listos para usar en tu [package.json](<file:///c:/Cursos/Antigravity/03-Repaso%20Desarrollo%20Web/09-NODE-JS/package.json>):

1. **[repaso_node_basico.js](<file:///c:/Cursos/Antigravity/03-Repaso%20Desarrollo%20Web/09-NODE-JS/repaso_node_basico.js>)** *(Node.js puro sin librerías externas)*:

   - Variables globales de entorno (`process.version`, `__dirname`, `__filename`).
   - Módulo `os` (sistema operativo, CPU y memoria RAM libre/total).
   - Módulo `path` (construcción segura de rutas con `path.join`).
   - Módulo `fs` (*File System*): crea automáticamente un archivo `notas_repaso.txt` en disco y luego lo lee por consola.
2. **[repaso_express_api.js](<file:///c:/Cursos/Antigravity/03-Repaso%20Desarrollo%20Web/09-NODE-JS/repaso_express_api.js>)** *(Servidor Web y API REST completa con Express en el puerto `3128`)*:

   - `GET /`: Página de inicio con enlaces clicables para probar en el navegador.
   - `GET /api/videojuegos` y filtro por *Query Params* (`/api/videojuegos?genero=Acción`).
   - `GET /api/videojuegos/:id`: búsqueda de un juego concreto por parámetro de ruta (`req.params.id`) y manejo de error `404`.
   - `POST /api/videojuegos`: creación de un nuevo juego leyendo `req.body` y validación de datos (`400` / `201`).
   - `PUT /api/videojuegos/:id` y `DELETE /api/videojuegos/:id`: actualización y borrado.

---

### ¿Cómo ponerlo en funcionamiento paso a paso?

1. **Abre la terminal en la carpeta `09-NODE-JS`**:

   - En el panel izquierdo (Explorador), haz **clic derecho** sobre la carpeta **`09-NODE-JS`** y selecciona **"Abrir en terminal integrado"** (*Open in Integrated Terminal*).
   - *(O si ya tienes una terminal abierta, entra en la carpeta con)*:
     ```powershell
     cd "03-Repaso Desarrollo Web/09-NODE-JS"
     ```
2. **Elige qué ejemplo quieres ejecutar**:

   - **Para probar el repaso de Node.js básico (consola y archivos)**:

     ```powershell
     npm run repaso-basico
     ```

     *(o directamente `node repaso_node_basico.js`)*.
   - **Para arrancar tu servidor `index.js` con recarga automática (Nodemon)**:

     ```powershell
     npm run dev
     ```

     Y abre en tu navegador: http://localhost:3127
   - **Para arrancar el servidor de repaso completo (`repaso_express_api.js`)**:

     ```powershell
     npm run repaso-express
     ```

     Y abre en tu navegador: http://localhost:3128

> **Consejo**: Para detener cualquier servidor que esté escuchando en la terminal, pulsa **`Ctrl + C`** dentro de la terminal.

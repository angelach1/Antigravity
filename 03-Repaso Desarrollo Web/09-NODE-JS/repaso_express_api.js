/* =========================================================
   GUÍA 2: SERVIDOR WEB Y API REST CON EXPRESS (repaso_express_api.js)
   =========================================================
   Cómo ejecutar este servidor desde la terminal:
   node repaso_express_api.js
   (o con recarga automática: npx nodemon repaso_express_api.js)
*/

const express = require('express');
const app = express();
const port = 3128; // Usamos el 3128 para que no choque con el 3127 de tu index.js

// =========================================================
// 1. MIDDLEWARES
// =========================================================
// Permite que Express entienda los datos en formato JSON que llegan en el body (POST / PUT)
app.use(express.json());
// Permite recibir datos de formularios HTML tradicionales (x-www-form-urlencoded)
app.use(express.urlencoded({ extended: true }));


// =========================================================
// 2. DATOS DE EJEMPLO EN MEMORIA
// =========================================================
let videojuegos = [
    { id: 1, titulo: "Red Dead Redemption 2", genero: "Acción", anio: 2018, precio: 19.99 },
    { id: 2, titulo: "The Legend of Zelda: Breath of the Wild", genero: "Aventura", anio: 2017, precio: 59.99 },
    { id: 3, titulo: "Grand Theft Auto V", genero: "Acción", anio: 2013, precio: 14.99 },
    { id: 4, titulo: "Minecraft", genero: "Supervivencia", anio: 2011, precio: 29.99 },
    { id: 5, titulo: "The Witcher 3: Wild Hunt", genero: "RPG", anio: 2015, precio: 39.99 }
];


// =========================================================
// 3. RUTAS GET (Consultar información)
// =========================================================

// A) Ruta de inicio que devuelve una página HTML con enlaces de prueba
app.get('/', (req, res) => {
    res.send(`
        <body style="font-family: Arial, sans-serif; max-width: 800px; margin: 30px auto; line-height: 1.6;">
            <h1>Servidor Express de Repaso funcionando en el puerto ${port}</h1>
            <p>Haz clic en estas rutas para probar las respuestas JSON en el navegador:</p>
            <ul>
                <li><a href="/api/videojuegos">GET /api/videojuegos</a> (Ver todos los videojuegos)</li>
                <li><a href="/api/videojuegos?genero=Acción">GET /api/videojuegos?genero=Acción</a> (Filtrar con Query Params)</li>
                <li><a href="/api/videojuegos/2">GET /api/videojuegos/2</a> (Buscar juego con ID 2 usando Route Params)</li>
                <li><a href="/api/videojuegos/999">GET /api/videojuegos/999</a> (Probar error 404 cuando no existe)</li>
            </ul>
        </body>
    `);
});

// B) Listar todos los videojuegos (o filtrar por ?genero=... usando req.query)
app.get('/api/videojuegos', (req, res) => {
    const generoFiltro = req.query.genero; // Ejemplo: /api/videojuegos?genero=RPG

    if (generoFiltro) {
        const filtrados = videojuegos.filter(
            (juego) => juego.genero.toLowerCase() === generoFiltro.toLowerCase()
        );
        return res.status(200).json({
            total: filtrados.length,
            filtroAplicado: generoFiltro,
            datos: filtrados
        });
    }

    return res.status(200).json({
        total: videojuegos.length,
        datos: videojuegos
    });
});

// C) Obtener UN solo videojuego por su ID en la URL (:id -> req.params.id)
app.get('/api/videojuegos/:id', (req, res) => {
    // Los parámetros de la URL llegan como texto (string), lo convertimos a número
    const idBuscado = parseInt(req.params.id);
    const juegoEncontrado = videojuegos.find((juego) => juego.id === idBuscado);

    if (!juegoEncontrado) {
        return res.status(404).json({
            ok: false,
            mensaje: `No existe ningún videojuego con el id ${idBuscado}`
        });
    }

    return res.status(200).json({
        ok: true,
        juego: juegoEncontrado
    });
});


// =========================================================
// 4. RUTA POST (Crear un nuevo elemento usando req.body)
// =========================================================
app.post('/api/videojuegos', (req, res) => {
    const { titulo, genero, anio, precio } = req.body;

    // Validación básica
    if (!titulo || !genero) {
        return res.status(400).json({
            ok: false,
            mensaje: "Los campos 'titulo' y 'genero' son obligatorios en el body JSON."
        });
    }

    const nuevoJuego = {
        id: videojuegos.length > 0 ? videojuegos[videojuegos.length - 1].id + 1 : 1,
        titulo: titulo,
        genero: genero,
        anio: anio || new Date().getFullYear(),
        precio: precio || 0
    };

    videojuegos.push(nuevoJuego);

    // 201 Created indica que el recurso se ha creado con éxito
    return res.status(201).json({
        ok: true,
        mensaje: "Videojuego guardado correctamente",
        juego: nuevoJuego
    });
});


// =========================================================
// 5. RUTA PUT (Actualizar un elemento existente por ID)
// =========================================================
app.put('/api/videojuegos/:id', (req, res) => {
    const idBuscado = parseInt(req.params.id);
    const indice = videojuegos.findIndex((juego) => juego.id === idBuscado);

    if (indice === -1) {
        return res.status(404).json({
            ok: false,
            mensaje: `No se encontró el videojuego con id ${idBuscado} para actualizar`
        });
    }

    // Actualizamos solo los campos que nos envíen en el body, manteniendo el resto
    videojuegos[indice] = {
        ...videojuegos[indice],
        titulo: req.body.titulo ?? videojuegos[indice].titulo,
        genero: req.body.genero ?? videojuegos[indice].genero,
        anio: req.body.anio ?? videojuegos[indice].anio,
        precio: req.body.precio ?? videojuegos[indice].precio
    };

    return res.status(200).json({
        ok: true,
        mensaje: "Videojuego actualizado",
        juego: videojuegos[indice]
    });
});


// =========================================================
// 6. RUTA DELETE (Eliminar un elemento por ID)
// =========================================================
app.delete('/api/videojuegos/:id', (req, res) => {
    const idBuscado = parseInt(req.params.id);
    const existe = videojuegos.some((juego) => juego.id === idBuscado);

    if (!existe) {
        return res.status(404).json({
            ok: false,
            mensaje: `No existe el videojuego con id ${idBuscado}`
        });
    }

    // Filtramos dejando todos menos el que queremos borrar
    videojuegos = videojuegos.filter((juego) => juego.id !== idBuscado);

    return res.status(200).json({
        ok: true,
        mensaje: `Videojuego con id ${idBuscado} eliminado correctamente`
    });
});


// =========================================================
// 7. ARRANCAR EL SERVIDOR
// =========================================================
app.listen(port, () => {
    console.log(`Servidor Express de repaso escuchando en http://localhost:${port}`);
});

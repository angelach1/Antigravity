const express = require('express');
const app = express();
const port = 3127;

app.use(express.json());

// Datos de prueba
let videojuegos = [
    { id: 1, titulo: "Red Dead Redemption 2", genero: "Acción", anio: 2018, precio: 19.99 },
    { id: 2, titulo: "The Legend of Zelda: Breath of the Wild", genero: "Aventura", anio: 2017, precio: 59.99 },
    { id: 3, titulo: "Grand Theft Auto V", genero: "Acción", anio: 2013, precio: 14.99 },
    { id: 4, titulo: "Minecraft", genero: "Supervivencia", anio: 2011, precio: 29.99 },
    { id: 5, titulo: "The Witcher 3: Wild Hunt", genero: "RPG", anio: 2015, precio: 39.99 },
    { id: 6, titulo: "Grand Theft Auto V", genero: "Acción", anio: 2013, precio: 14.99 },
    { id: 7, titulo: "Minecraft", genero: "Supervivencia", anio: 2011, precio: 29.99 },
    { id: 8, titulo: "The Witcher 3: Wild Hunt", genero: "RPG", anio: 2015, precio: 39.99 },
    { id: 9, titulo: "Grand Theft Auto V", genero: "Acción", anio: 2013, precio: 14.99 },
    { id: 10, titulo: "Minecraft", genero: "Supervivencia", anio: 2011, precio: 29.99 },
    { id: 11, titulo: "The Witcher 3: Wild Hunt", genero: "RPG", anio: 2015, precio: 39.99 },
];


app.get('/', (req, res) => {
    //res.send('<h1>Pagina de inicio</h1>');
    return res.json(videojuegos);
});

app.get('/videojuegos', (req, res) => {
    return res.json([
        videojuegos[1],
        videojuegos[2],
        videojuegos[3],
        videojuegos[4],
        videojuegos[5],
    ]);
});

app.post('/guardar-juego', (req, res) => {
    let nuevoJuego = {
        id: videojuegos.length + 1,
        titulo: req.body.titulo,
        genero: req.body.genero,
        anio: req.body.anio,
        precio: req.body.precio,
    }
    videojuegos.push(nuevoJuego);
    return res.status(201).json(nuevoJuego);
});

app.listen(port, () => {
    console.log(`Servidor de node escuchando en http://localhost:${port}`);
});
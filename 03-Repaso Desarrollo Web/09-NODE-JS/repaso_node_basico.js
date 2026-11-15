/* =========================================================
   GUÍA 1: REPASO DE NODE.JS PURO (Módulos nativos sin instalar nada)
   =========================================================
   Cómo ejecutar este archivo desde la terminal:
   node repaso_node_basico.js
*/

// En CommonJS importamos módulos nativos de Node con require()
const os = require('os');       // Información del Sistema Operativo
const path = require('path');   // Manejo seguro de rutas de carpetas y archivos
const fs = require('fs');       // File System: leer y escribir archivos en el disco

console.log("==================================================");
console.log("1. ENTORNO DE EJECUCIÓN DE NODE.JS");
console.log("==================================================");
console.log("Versión de Node.js:", process.version);
console.log("Carpeta actual (__dirname):", __dirname);
console.log("Archivo actual (__filename):", __filename);

console.log("\n==================================================");
console.log("2. MÓDULO NATIVO 'os' (Sistema Operativo)");
console.log("==================================================");
console.log("Sistema operativo:", os.platform(), "-", os.release());
console.log("Arquitectura CPU:", os.arch());
console.log("Memoria RAM total:", (os.totalmem() / 1024 / 1024 / 1024).toFixed(2), "GB");
console.log("Memoria RAM libre:", (os.freemem() / 1024 / 1024 / 1024).toFixed(2), "GB");

console.log("\n==================================================");
console.log("3. MÓDULO NATIVO 'path' (Rutas de archivos)");
console.log("==================================================");
// path.join une rutas usando automáticamente '\' en Windows o '/' en Linux/Mac
const rutaArchivo = path.join(__dirname, 'notas_repaso.txt');
console.log("Ruta completa generada:", rutaArchivo);
console.log("Nombre del archivo:", path.basename(rutaArchivo));
console.log("Extensión:", path.extname(rutaArchivo));

console.log("\n==================================================");
console.log("4. MÓDULO NATIVO 'fs' (Crear y leer archivos)");
console.log("==================================================");
const contenido = `Archivo creado automáticamente desde Node.js
Fecha: ${new Date().toLocaleString('es-ES')}
Autor: Ángel Alhambra
`;

// Escribimos el archivo en el disco
fs.writeFileSync(rutaArchivo, contenido, 'utf-8');
console.log("-> Archivo 'notas_repaso.txt' creado correctamente.");

// Lo leemos del disco y lo mostramos por consola
const textoLeido = fs.readFileSync(rutaArchivo, 'utf-8');
console.log("-> Contenido leído de 'notas_repaso.txt':\n" + textoLeido);

// Alertas
//alert('Hola mundo desdeJavascript');

//Variables
let nombre = "Ángel";
let apellido = "Alhambra";
let edad = 25;
let precio = 10.99;
let altura = 1.75;
let peso = 80.5;

//Mostrar variables
console.log(nombre);
console.log(apellido);
console.log(edad);
console.log(precio);

// Constantes
const PI = 3.1415;
const NOMBRE = "Ángel";
const APELLIDO = "Alhambra Chaparro";
const ESTADO_CIVIL = true;
const IGV = 0.18;

//Mostrar constantes
console.log(PI);

// Concatenación de variables y constantes
var saludo = "Hola " + NOMBRE + " " + APELLIDO;
console.log(saludo);

// Seleccionar elementos del DOM (Document Object Model - Estructura del documento)
var datos = document.querySelector("#datos");
datos.innerHTML = `
    <hr>
    <h1>Soy la caja de datos</h1>
    <h2>Mi nombre es ${nombre} ${apellido}</h2>
    <h3>Mi edad es ${edad}</h3>
    <h4>Mi estado civil es ${ESTADO_CIVIL}</h4>
    <h5>El IGV es ${IGV}</h5>
    `;

// Condicionales
if (altura >= 1.75) {
    datos.innerHTML += "<br>Eres una persona alta";
} else {
    datos.innerHTML += "<br>Eres una persona baja";
}

// Bucles   
for (var year = 2000; year <= 2023; year++) {
    datos.innerHTML += `
        <p>El año es ${year}</p>
    `;
}

// Arrays
var nombres = ["Ángel", "María", "Juan", "Pedro"];
//var nombres = new Array("Ángel", "María", "Juan", "Pedro"); 
/*var nombres = [
    {
        nombre: "Ángel",
        apellido: "Alhambra",
        edad: 25,
        precio: 10.99,
        altura: 1.75,
        peso: 80.5
    }
];*/
var divNombres = document.querySelector("#nombres");
divNombres.innerHTML = "<h1>Soy la caja de nombres</h1><ul>";

nombres.forEach(function (nombre) {
    divNombres.innerHTML += `
        <li>${nombre}</li>
    `;
});

for (let nombre of nombres) {
    divNombres.innerHTML += `
        <li>${nombre}</li>
    `;
}

divNombres.innerHTML += "</ul>";

// Introducción a las funciones
const miInformacion = (nombre, altura) => {
    var misDatos = `
    <ul>
        <li>${nombre}</li>
        <li>${altura}</li>
    </ul>
    `;
    return misDatos;
}

console.log(miInformacion(nombre, altura));

const imprimir = () => {
    var datos = document.querySelector("#datos");
    datos.innerHTML += `
    <hr>
    <h1>Soy la caja de datos</h1>
    <h2>Mi nombre es ${nombre} ${apellido}</h2>
    <h3>Mi altura es ${altura}</h3>
    `;
}

imprimir();

/*
// Operadores
var a = 10;
var b = 20;
console.log(a + b); // Suma
console.log(a - b); // Resta
console.log(a * b); // Multiplicación
console.log(a / b); // División
console.log(a % b); // Módulo
console.log(a ** b); // Exponente
console.log(a && b); // AND
console.log(a || b); // OR
console.log(!a); // NOT
console.log(a == b); // Igualdad
console.log(a === b); // Igualdad estricta
console.log(a != b); // Desigualdad
console.log(a !== b); // Desigualdad estricta
console.log(a > b); // Mayor que
console.log(a < b); // Menor que
console.log(a >= b); // Mayor o igual que
console.log(a <= b); // Menor o igual que
*/
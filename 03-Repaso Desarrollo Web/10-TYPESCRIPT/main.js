// Definir una variable con typescript
let texto = "Hola Mundo";
let numero = 123;
let booleano = true;
let cualquier = "Hola Mundo";
booleano = false;
const nombre = "Juan";
console.log(texto, numero, booleano, cualquier, nombre);
// Array
let numeros = [1, 2, 3, 4, 5];
let personas = ["Juan", "Maria", "Pedro"];
let booleanos = [true, false, true];
let nulos = [null, null, null];
let indefinidos = [undefined, undefined, undefined];
let simbolos = [Symbol("simbolo"), Symbol("simbolo")];
console.log(numeros);
console.log(personas);
console.log(booleanos);
console.log(nulos);
console.log(indefinidos);
console.log(simbolos);
let div_personas = document.querySelector("#personas");
div_personas.innerHTML =
    "<ul>" +
        personas.map((persona) => {
            return `<li>${persona}</li>`;
        }).join('') +
        "</ul>";
// Constantes
const PI = 3.141592653589793;
const E = 2.718281828459045;
console.log(PI);
console.log(E);
// Constantes con el operador typeof
const PI_TYPEOF = typeof PI;
console.log(PI_TYPEOF);
export {};
//# sourceMappingURL=main.js.map
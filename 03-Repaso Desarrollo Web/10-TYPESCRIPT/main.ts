// Definir una variable con typescript
let texto: string = "Hola Mundo";
let numero: number = 123;
let booleano: boolean = true;
let cualquier: any = "Hola Mundo";

booleano = false;

const nombre: string = "Juan";

console.log(texto, numero, booleano, cualquier, nombre);


// Array
let numeros: number[] = [1, 2, 3, 4, 5];
let personas: string[] = ["Juan", "Maria", "Pedro"];
let booleanos: boolean[] = [true, false, true];
let nulos: null[] = [null, null, null];
let indefinidos: undefined[] = [undefined, undefined, undefined];
let simbolos: symbol[] = [Symbol("simbolo"), Symbol("simbolo")];

console.log(numeros);
console.log(personas);
console.log(booleanos);
console.log(nulos);
console.log(indefinidos);
console.log(simbolos);

let div_personas: HTMLElement = document.querySelector("#personas")!;
div_personas.innerHTML =
    "<ul>" +
    personas.map((persona: string) => {
        return `<li>${persona}</li>`;
    }).join('') +
    "</ul>";

// Constantes
const PI: number = 3.141592653589793;
const E: number = 2.718281828459045;

console.log(PI);
console.log(E);

// Constantes con el operador typeof
const PI_TYPEOF = typeof PI;
console.log(PI_TYPEOF);
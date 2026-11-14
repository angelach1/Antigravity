/* =========================================================
   GUÍA DE REPASO DE JAVASCRIPT MODERNO
   ========================================================= */

// =========================================================
// 1. VARIABLES (let, const, var) Y TIPOS DE DATOS
// =========================================================
// - const: valor constante que NO se puede reasignar
// - let: variable moderna con ámbito de bloque (recomendada frente a var)
const NOMBRE = "Ángel";
const APELLIDO = "Alhambra";
const IVA = 0.21;

let edad = 25;
let altura = 1.75;
let estaActivo = true;

// Mostramos también por consola (F12 -> Console)
console.log("Nombre completo:", `${NOMBRE} ${APELLIDO}`);
console.log("Tipos de datos:", typeof NOMBRE, typeof edad, typeof estaActivo);

// Seleccionamos la caja del DOM e inyectamos HTML con Template Strings (`...`)
const cajaVariables = document.querySelector("#demo-variables");
cajaVariables.innerHTML = `
    <p><strong>Usuario:</strong> ${NOMBRE} ${APELLIDO} (<code>typeof: ${typeof NOMBRE}</code>)</p>
    <p><strong>Edad:</strong> ${edad} años | <strong>Altura:</strong> ${altura} m (<code>typeof: ${typeof altura}</code>)</p>
    <p><strong>Activo:</strong> ${estaActivo} (<code>typeof: ${typeof estaActivo}</code>) | <strong>Constante IVA:</strong> ${IVA * 100}%</p>
`;


// =========================================================
// 2. CONDICIONALES (if / else y operador ternario)
// =========================================================
const inputAltura = document.querySelector("#input-altura");
const btnEvaluarAltura = document.querySelector("#btn-evaluar-altura");
const cajaCondicional = document.querySelector("#demo-condicional");

const evaluarAltura = () => {
    // Convertimos el texto del input a número decimal con parseFloat()
    const valorAltura = parseFloat(inputAltura.value);

    if (isNaN(valorAltura) || valorAltura <= 0) {
        cajaCondicional.innerHTML = "<p>Por favor, introduce una altura válida.</p>";
        return;
    }

    // Estructura condicional if / else if / else
    let mensaje = "";
    if (valorAltura >= 1.80) {
        mensaje = `Con <strong>${valorAltura} m</strong> eres una persona muy alta (<code>>= 1.80</code>).`;
    } else if (valorAltura >= 1.70) {
        mensaje = `Con <strong>${valorAltura} m</strong> tienes una estatura media-alta (<code>>= 1.70</code>).`;
    } else {
        mensaje = `Con <strong>${valorAltura} m</strong> tienes una estatura baja (<code>< 1.70</code>).`;
    }

    // Ejemplo de operador ternario: condicion ? valorSiTrue : valorSiFalse
    const resumenTernario = valorAltura >= 1.75 ? "Alta (>= 1.75m)" : "Menos de 1.75m";

    cajaCondicional.innerHTML = `
        <p>${mensaje}</p>
        <p><small>Resultado con operador ternario (<code>? :</code>): <strong>${resumenTernario}</strong></small></p>
    `;
};

// Ejecutamos una vez al cargar y también cuando se pulse el botón
evaluarAltura();
btnEvaluarAltura.addEventListener("click", evaluarAltura);


// =========================================================
// 3. BUCLES (for clásico)
// =========================================================
const cajaBucle = document.querySelector("#demo-bucle");
let htmlAnios = "";

for (let anio = 2018; anio <= 2026; anio++) {
    htmlAnios += `<span class="chip-anio">Año ${anio}</span>`;
}
cajaBucle.innerHTML = htmlAnios;


// =========================================================
// 4. ARRAYS Y MÉTODOS (forEach, filter, push)
// =========================================================
const nombres = ["Ángel", "María", "Juan", "Pedro"];
const cajaArrays = document.querySelector("#demo-arrays");
const inputNuevoNombre = document.querySelector("#input-nuevo-nombre");
const btnAgregarNombre = document.querySelector("#btn-agregar-nombre");

const renderizarNombres = () => {
    let listaHTML = `<p>Total de elementos (<code>nombres.length</code>): <strong>${nombres.length}</strong></p>`;
    listaHTML += `<ul class="lista-nombres">`;

    // Recorremos el array con forEach (recibe el elemento y su índice)
    nombres.forEach((persona, indice) => {
        listaHTML += `<li>#${indice + 1} - ${persona}</li>`;
    });

    listaHTML += `</ul>`;

    // Ejemplo con .filter(): filtramos los nombres que tienen más de 4 letras
    const nombresLargos = nombres.filter((persona) => persona.length > 4);
    listaHTML += `<p style="margin-top: 10px;"><small>Filtrados con más de 4 letras (<code>.filter()</code>): <strong>${nombresLargos.join(", ")}</strong></small></p>`;

    cajaArrays.innerHTML = listaHTML;
};

renderizarNombres();

btnAgregarNombre.addEventListener("click", () => {
    const nuevo = inputNuevoNombre.value.trim();
    if (nuevo !== "") {
        nombres.push(nuevo); // Añade el elemento al final del array
        inputNuevoNombre.value = "";
        renderizarNombres();
    }
});


// =========================================================
// 5. FUNCIONES Y ARROW FUNCTIONS (Funciones Flecha)
// =========================================================
// Función flecha que calcula el precio final con IVA y devuelve un texto formateado
const calcularPrecioConIva = (precioBase, porcentajeIva = 21) => {
    const total = precioBase + (precioBase * porcentajeIva) / 100;
    return `${precioBase}€ + ${porcentajeIva}% IVA = <strong>${total.toFixed(2)}€</strong>`;
};

const cajaFunciones = document.querySelector("#demo-funciones");
cajaFunciones.innerHTML = `
    <p>Llamada 1: <code>calcularPrecioConIva(100)</code> &rarr; ${calcularPrecioConIva(100)}</p>
    <p>Llamada 2: <code>calcularPrecioConIva(49.95, 10)</code> &rarr; ${calcularPrecioConIva(49.95, 10)}</p>
`;


// =========================================================
// 6. EVENTOS DEL DOM (Contador interactivo)
// =========================================================
let contador = 0;
const spanContador = document.querySelector("#valor-contador");
const btnSumar = document.querySelector("#btn-sumar");
const btnRestar = document.querySelector("#btn-restar");
const btnReset = document.querySelector("#btn-reset");

const actualizarVistaContador = () => {
    spanContador.textContent = contador;
};

btnSumar.addEventListener("click", () => {
    contador++;
    actualizarVistaContador();
});

btnRestar.addEventListener("click", () => {
    contador--;
    actualizarVistaContador();
});

btnReset.addEventListener("click", () => {
    contador = 0;
    actualizarVistaContador();
});


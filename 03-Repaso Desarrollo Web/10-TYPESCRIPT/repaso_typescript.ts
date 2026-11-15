/* =========================================================
   GUÍA DE REPASO DE TYPESCRIPT (repaso_typescript.ts)
   =========================================================
   Para compilar este archivo a JavaScript ejecuta en la terminal:
   tsc
*/

// =========================================================
// 1. TIPOS DE DATOS BÁSICOS (string, number, boolean, any)
// =========================================================
let alumno: string = "Ángel Alhambra";
let experienciaAnios: number = 2;
let estudiandoTS: boolean = true;
let datoFlexible: any = "Puede cambiar de tipo (evitar salvo necesidad)";
datoFlexible = 2026;

const VERSION_TS: string = "5.x";

const cajaTipos = document.querySelector("#ts-tipos-basicos") as HTMLElement;
cajaTipos.innerHTML = `
    <p><strong>string:</strong> ${alumno} | <strong>const string:</strong> TypeScript ${VERSION_TS}</p>
    <p><strong>number:</strong> ${experienciaAnios} años | <strong>boolean:</strong> ${estudiandoTS}</p>
    <p><strong>any:</strong> ${datoFlexible} (<code>typeof: ${typeof datoFlexible}</code>)</p>
`;


// =========================================================
// 2. ARRAYS TIPADOS Y TUPLAS
// =========================================================
// Array de strings: solo admite cadenas de texto
const tecnologias: string[] = ["HTML5", "CSS3", "Flexbox", "Grid", "JavaScript", "Node.js", "TypeScript"];

// Tupla: longitud y tipos fijos por posición -> [nombreCurso, horas, completado]
const cursoActual: [string, number, boolean] = ["Repaso Desarrollo Web", 15, true];

const cajaArrays = document.querySelector("#ts-arrays-tuplas")!;
cajaArrays.innerHTML = `
    <p><strong>Array (<code>string[]</code>):</strong></p>
    <ul class="lista-chips">
        ${tecnologias.map((tec: string): string => `<li>${tec}</li>`).join("")}
    </ul>
    <p><strong>Tupla (<code>[string, number, boolean]</code>):</strong> Curso "${cursoActual[0]}" — ${cursoActual[1]}h — Completado: ${cursoActual[2]}</p>
`;


// =========================================================
// 3. UNIÓN DE TIPOS (|) Y ALIAS DE TIPO (type)
// =========================================================
// Creamos un tipo personalizado con 'type'
type Identificador = string | number;
type RolUsuario = "Admin" | "Editor" | "Alumno";

let idProducto: Identificador = 1045;
idProducto = "PROD-1045"; // Válido porque Identificador acepta number o string

const mostrarId = (id: Identificador): string => {
    return `ID registrado: <strong>${id}</strong> (tipo actual: <code>${typeof id}</code>)`;
};

const cajaUniones = document.querySelector("#ts-uniones")!;
cajaUniones.innerHTML = `
    <p>Con número: ${mostrarId(500)}</p>
    <p>Con texto: ${mostrarId("USR-998")}</p>
`;


// =========================================================
// 4. INTERFACES (interface) Y PROPIEDADES OPCIONALES (?)
// =========================================================
interface Usuario {
    readonly id: number;   // readonly impide que se modifique después de crearse
    nombre: string;
    rol: RolUsuario;
    activo: boolean;
    github?: string;       // '?' indica que esta propiedad es opcional
}

const listaUsuarios: Usuario[] = [
    {
        id: 1,
        nombre: "Ángel Alhambra",
        rol: "Admin",
        activo: true,
        github: "github.com/angel"
    },
    {
        id: 2,
        nombre: "María López",
        rol: "Editor",
        activo: true
        // No incluimos 'github' y es válido porque es opcional (?)
    },
    {
        id: 3,
        nombre: "Carlos Ruiz",
        rol: "Alumno",
        activo: false,
        github: "github.com/carlos"
    }
];

const cajaInterfaces = document.querySelector("#ts-interfaces")!;
cajaInterfaces.innerHTML = listaUsuarios
    .map((user: Usuario): string => {
        return `
            <article class="tarjeta-usuario">
                <span class="etiqueta-rol">${user.rol} (ID #${user.id})</span>
                <h3>${user.nombre}</h3>
                <p>Estado: <strong>${user.activo ? "Activo" : "Inactivo"}</strong></p>
                <p>GitHub: <code>${user.github ?? "No especificado"}</code></p>
            </article>
        `;
    })
    .join("");


// =========================================================
// 5. FUNCIONES TIPADAS Y DOM CON CASTING (HTMLInputElement)
// =========================================================
// Tipamos los parámetros (precioBase: number, iva: number) y el retorno (: number)
const calcularTotalConIva = (precioBase: number, iva: number = 21): number => {
    return precioBase + (precioBase * iva) / 100;
};

// Para leer '.value' de un <input> en TypeScript usamos 'as HTMLInputElement'
const inputPrecio = document.querySelector("#input-precio") as HTMLInputElement;
const btnCalcular = document.querySelector("#btn-calcular-ts") as HTMLButtonElement;
const cajaFunciones = document.querySelector("#ts-funciones") as HTMLElement;

const actualizarCalculo = (): void => {
    const precio = parseFloat(inputPrecio.value) || 0;
    const total = calcularTotalConIva(precio, 21);

    cajaFunciones.innerHTML = `
        <p>
            <code>calcularTotalConIva(${precio}, 21): number</code> &rarr;
            Resultado devuelto: <strong>${total.toFixed(2)} €</strong>
        </p>
    `;
};

actualizarCalculo();
btnCalcular.addEventListener("click", actualizarCalculo);

/**
 * Punto de entrada principal de la aplicación Bruma Nórdica.
 * Coordina el estado global, los eventos de usuario, las peticiones a la API y el renderizado.
 */

import { buscarCiudades, obtenerPrevisionCiudad } from "./api.js";
import {
  cargarCiudadesGuardadas,
  agregarCiudadGuardada,
  eliminarCiudadDeLista
} from "./storage.js";
import {
  obtenerReferenciasDOM,
  establecerEstadoCarga,
  mostrarMensaje,
  ocultarMensaje,
  mostrarMensajeModal,
  actualizarContadorGuardadas,
  ocultarSugerencias,
  renderizarSugerencias,
  renderizarClimaActual,
  renderizarProximas24Horas,
  renderizarMapaCiudad,
  renderizarListaGuardadas,
  abrirModal,
  cerrarModal
} from "./ui.js";

const CIUDAD_POR_DEFECTO = {
  id: 3117735,
  nombre: "Madrid",
  region: "Comunidad de Madrid",
  pais: "España",
  latitud: 40.4165,
  longitud: -3.7026
};

const estado = {
  ciudadActual: CIUDAD_POR_DEFECTO,
  ciudadesGuardadas: [],
  temporizadorBusqueda: null
};

const dom = obtenerReferenciasDOM();

/**
 * Carga y renderiza la previsión actual y de 24 horas para una ciudad.
 * @param {Object} ciudad - Objeto ciudad seleccionado.
 */
async function cargarTiempoCiudad(ciudad) {
  ocultarMensaje(dom);
  ocultarSugerencias(dom);
  dom.inputBusqueda.removeAttribute("aria-invalid");
  estado.ciudadActual = ciudad;
  renderizarMapaCiudad(dom, ciudad);

  establecerEstadoCarga(dom, true);

  try {
    const datos = await obtenerPrevisionCiudad(ciudad);
    renderizarClimaActual(dom, ciudad, datos);
    renderizarProximas24Horas(dom, ciudad, datos);
  } catch {
    mostrarMensaje(
      dom,
      "error",
      `No se ha podido cargar el tiempo para ${ciudad.nombre}. Comprueba tu conexión e inténtalo de nuevo.`
    );
  } finally {
    establecerEstadoCarga(dom, false);
  }
}

/**
 * Actualiza el listado de la modal y el contador en la cabecera.
 */
function sincronizarVistaGuardadas() {
  actualizarContadorGuardadas(dom, estado.ciudadesGuardadas.length);
  renderizarListaGuardadas(
    dom,
    estado.ciudadesGuardadas,
    (ciudadSeleccionada) => {
      cerrarModal(dom);
      cargarTiempoCiudad(ciudadSeleccionada);
    },
    (idCiudad) => {
      estado.ciudadesGuardadas = eliminarCiudadDeLista(estado.ciudadesGuardadas, idCiudad);
      sincronizarVistaGuardadas();
      mostrarMensajeModal(dom, "info", "Localidad eliminada de tu lista.");
    }
  );
}

/**
 * Guarda una ciudad en localStorage evitando duplicados y notifica visualmente.
 * @param {Object} ciudad - Ciudad a guardar.
 * @param {boolean} desdeModal - Indica si la acción proviene de la ventana modal.
 * @returns {boolean} True si se guardó correctamente.
 */
function gestionarGuardadoCiudad(ciudad, desdeModal) {
  const resultado = agregarCiudadGuardada(estado.ciudadesGuardadas, ciudad);

  if (!resultado.agregado) {
    const aviso = `${ciudad.nombre} ya está en tu lista de ciudades guardadas.`;
    if (desdeModal) {
      mostrarMensajeModal(dom, "info", aviso);
    } else {
      mostrarMensaje(dom, "info", aviso);
    }
    return false;
  }

  estado.ciudadesGuardadas = resultado.lista;
  sincronizarVistaGuardadas();

  const exito = `${ciudad.nombre} se ha guardado correctamente.`;
  if (desdeModal) {
    mostrarMensajeModal(dom, "info", exito);
  } else {
    mostrarMensaje(dom, "info", exito);
  }
  return true;
}

/**
 * Configura los escuchadores de eventos de la aplicación.
 */
function inicializarEventos() {
  // Sugerencias automáticas mientras se escribe (máximo 5 resultados)
  dom.inputBusqueda.addEventListener("input", () => {
    const consulta = dom.inputBusqueda.value;
    dom.inputBusqueda.removeAttribute("aria-invalid");
    clearTimeout(estado.temporizadorBusqueda);

    estado.temporizadorBusqueda = setTimeout(async () => {
      try {
        const resultados = await buscarCiudades(consulta, 5);
        renderizarSugerencias(dom, resultados, cargarTiempoCiudad);
      } catch {
        ocultarSugerencias(dom);
      }
    }, 280);
  });

  // Búsqueda al enviar el formulario principal
  dom.formBusqueda.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    const consulta = dom.inputBusqueda.value.trim();

    if (!consulta) {
      dom.inputBusqueda.setAttribute("aria-invalid", "true");
      mostrarMensaje(dom, "error", "Introduce el nombre de una ciudad para buscar.");
      return;
    }

    try {
      const resultados = await buscarCiudades(consulta, 5);
      if (resultados.length === 0) {
        dom.inputBusqueda.setAttribute("aria-invalid", "true");
        ocultarSugerencias(dom);
        mostrarMensaje(dom, "error", `No hemos encontrado ninguna ciudad con el nombre «${consulta}».`);
        return;
      }
      cargarTiempoCiudad(resultados[0]);
    } catch {
      mostrarMensaje(dom, "error", "Error al buscar la ciudad. Comprueba tu conexión e inténtalo de nuevo.");
    }
  });

  // Cerrar sugerencias al hacer clic fuera del buscador o pulsar Escape
  document.addEventListener("click", (evento) => {
    if (!dom.formBusqueda.parentElement.contains(evento.target)) {
      ocultarSugerencias(dom);
    }
  });

  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape") {
      ocultarSugerencias(dom);
    }
  });

  // Guardar ciudad actual
  dom.btnGuardarCiudad.addEventListener("click", (evento) => {
    evento.preventDefault();
    gestionarGuardadoCiudad(estado.ciudadActual, false);
  });

  // Abrir y cerrar ventana modal de ciudades guardadas
  dom.btnAbrirModal.addEventListener("click", (evento) => {
    evento.preventDefault();
    sincronizarVistaGuardadas();
    abrirModal(dom);
  });

  dom.btnCerrarModal.addEventListener("click", (evento) => {
    evento.preventDefault();
    cerrarModal(dom);
  });

  dom.btnCerrarModalPie.addEventListener("click", (evento) => {
    evento.preventDefault();
    cerrarModal(dom);
  });

  // Cerrar la modal al hacer clic en el fondo (backdrop)
  dom.modalCiudades.addEventListener("click", (evento) => {
    if (evento.target === dom.modalCiudades) {
      cerrarModal(dom);
    }
  });

  // Añadir nueva ciudad desde la ventana modal
  dom.formAnadirModal.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    const consulta = dom.inputAnadirModal.value.trim();

    if (!consulta) {
      mostrarMensajeModal(dom, "error", "Escribe el nombre de la ciudad que deseas añadir.");
      return;
    }

    try {
      const resultados = await buscarCiudades(consulta, 5);
      if (resultados.length === 0) {
        mostrarMensajeModal(dom, "error", `No encontramos ninguna localidad llamada «${consulta}».`);
        return;
      }
      if (gestionarGuardadoCiudad(resultados[0], true)) {
        dom.inputAnadirModal.value = "";
      }
    } catch {
      mostrarMensajeModal(dom, "error", "No se pudo buscar la ciudad. Inténtalo de nuevo.");
    }
  });
}

/**
 * Inicializa el estado y carga la previsión inicial.
 */
function iniciarAplicacion() {
  estado.ciudadesGuardadas = cargarCiudadesGuardadas();
  sincronizarVistaGuardadas();
  inicializarEventos();

  const ciudadInicial =
    estado.ciudadesGuardadas.length > 0 ? estado.ciudadesGuardadas[0] : CIUDAD_POR_DEFECTO;
  cargarTiempoCiudad(ciudadInicial);
}

iniciarAplicacion();

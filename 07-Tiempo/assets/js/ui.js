/**
 * Módulo de interfaz de usuario (DOM).
 * Crea e inserta todos los elementos dinámicos mediante document.createElement y appendChild,
 * evitando el uso de innerHTML.
 */

import {
  obtenerInfoTiempoWMO,
  formatearDireccionViento,
  formatearHora,
  obtenerIndiceHoraActual
} from "./weatherUtils.js";

/**
 * Recopila las referencias a los elementos del DOM necesarios para la aplicación.
 * @returns {Object} Mapa de referencias DOM.
 */
export function obtenerReferenciasDOM() {
  return {
    mainContenedor: document.getElementById("weather-main"),
    formBusqueda: document.getElementById("search-form"),
    inputBusqueda: document.getElementById("city-search-input"),
    listaSugerencias: document.getElementById("suggestions-list"),
    bannerEstado: document.getElementById("status-banner"),
    iconoEstado: document.getElementById("status-icon"),
    textoEstado: document.getElementById("status-text"),
    btnGuardarCiudad: document.getElementById("save-city-btn"),
    btnAbrirModal: document.getElementById("open-cities-modal-btn"),
    contadorGuardadas: document.getElementById("saved-count-badge"),
    ciudadNombre: document.getElementById("current-city-name"),
    ultimaActualizacion: document.getElementById("current-updated"),
    iconoPrincipal: document.getElementById("current-weather-icon"),
    temperaturaPrincipal: document.getElementById("current-temp"),
    descripcionTiempo: document.getElementById("current-description"),
    valorSensacion: document.getElementById("metric-feels-like"),
    valorHumedad: document.getElementById("metric-humidity"),
    valorVientoVel: document.getElementById("metric-wind-speed"),
    valorVientoDir: document.getElementById("metric-wind-dir"),
    valorPresion: document.getElementById("metric-pressure"),
    valorVisibilidad: document.getElementById("metric-visibility"),
    valorCotaNieve: document.getElementById("metric-snow-level"),
    valorCoordenadas: document.getElementById("metric-coords"),
    titulo24hCiudad: document.getElementById("forecast-city-label"),
    actualizacion24h: document.getElementById("forecast-updated-label"),
    contenedor24h: document.getElementById("hourly-forecast-strip"),
    mapaCiudadLabel: document.getElementById("map-city-label"),
    mapaFrame: document.getElementById("city-map-frame"),
    mapaEnlaceExterno: document.getElementById("map-external-link"),
    modalCiudades: document.getElementById("saved-cities-modal"),
    btnCerrarModal: document.getElementById("close-modal-btn"),
    btnCerrarModalPie: document.getElementById("close-modal-footer-btn"),
    formAnadirModal: document.getElementById("modal-add-city-form"),
    inputAnadirModal: document.getElementById("modal-city-input"),
    mensajeModal: document.getElementById("modal-feedback"),
    listaGuardadas: document.getElementById("saved-cities-list")
  };
}

/**
 * Elimina todos los nodos hijos de un elemento de forma segura.
 * @param {HTMLElement} elemento - Contenedor a vaciar.
 */
export function limpiarElemento(elemento) {
  while (elemento.firstChild) {
    elemento.removeChild(elemento.firstChild);
  }
}

/**
 * Activa o desactiva el estado visual de carga en el contenido principal.
 * @param {Object} dom - Referencias DOM.
 * @param {boolean} cargando - True si está cargando.
 */
export function establecerEstadoCarga(dom, cargando) {
  dom.mainContenedor.classList.toggle("is-loading", cargando);
  dom.mainContenedor.setAttribute("aria-busy", cargando ? "true" : "false");
}

/**
 * Muestra un mensaje visual en el banner principal de la aplicación.
 * @param {Object} dom - Referencias DOM.
 * @param {"error"|"info"} tipo - Tipo de mensaje.
 * @param {string} mensaje - Texto a mostrar.
 */
export function mostrarMensaje(dom, tipo, mensaje) {
  dom.bannerEstado.hidden = false;
  dom.bannerEstado.className = `status-banner status-banner--${tipo}`;
  dom.iconoEstado.textContent = tipo === "error" ? "error" : "info";
  dom.textoEstado.textContent = mensaje;
}

/**
 * Oculta el banner principal de mensajes.
 * @param {Object} dom - Referencias DOM.
 */
export function ocultarMensaje(dom) {
  dom.bannerEstado.hidden = true;
}

/**
 * Muestra un mensaje visual dentro de la ventana modal.
 * @param {Object} dom - Referencias DOM.
 * @param {"error"|"info"} tipo - Tipo de mensaje.
 * @param {string} mensaje - Texto del aviso.
 */
export function mostrarMensajeModal(dom, tipo, mensaje) {
  dom.mensajeModal.hidden = false;
  dom.mensajeModal.className = `status-banner status-banner--${tipo}`;
  limpiarElemento(dom.mensajeModal);

  const icono = document.createElement("span");
  icono.className = "material-symbols-outlined";
  icono.setAttribute("aria-hidden", "true");
  icono.textContent = tipo === "error" ? "error" : "check_circle";

  const texto = document.createElement("span");
  texto.textContent = mensaje;

  dom.mensajeModal.appendChild(icono);
  dom.mensajeModal.appendChild(texto);
}

/**
 * Actualiza el contador numérico de ciudades guardadas en el botón de cabecera.
 * @param {Object} dom - Referencias DOM.
 * @param {number} total - Cantidad de ciudades guardadas.
 */
export function actualizarContadorGuardadas(dom, total) {
  dom.contadorGuardadas.textContent = String(total);
}

/**
 * Cierra y limpia la lista desplegable de sugerencias.
 * @param {Object} dom - Referencias DOM.
 */
export function ocultarSugerencias(dom) {
  limpiarElemento(dom.listaSugerencias);
  dom.listaSugerencias.hidden = true;
  dom.inputBusqueda.setAttribute("aria-expanded", "false");
}

/**
 * Renderiza hasta 5 sugerencias de ciudades en el buscador principal.
 * @param {Object} dom - Referencias DOM.
 * @param {Array<Object>} lista - Ciudades sugeridas.
 * @param {Function} alSeleccionar - Callback al pulsar una sugerencia.
 */
export function renderizarSugerencias(dom, lista, alSeleccionar) {
  limpiarElemento(dom.listaSugerencias);

  if (!lista || lista.length === 0) {
    dom.listaSugerencias.hidden = true;
    dom.inputBusqueda.setAttribute("aria-expanded", "false");
    return;
  }

  lista.forEach((ciudad) => {
    const li = document.createElement("li");
    li.setAttribute("role", "option");

    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "suggestion-btn";

    const spanNombre = document.createElement("span");
    spanNombre.className = "suggestion-city";
    spanNombre.textContent = ciudad.nombre;

    const spanRegion = document.createElement("span");
    spanRegion.className = "suggestion-region";
    spanRegion.textContent = [ciudad.region, ciudad.pais].filter(Boolean).join(", ");

    boton.appendChild(spanNombre);
    boton.appendChild(spanRegion);

    boton.addEventListener("click", (evento) => {
      evento.preventDefault();
      dom.inputBusqueda.value = ciudad.nombre;
      alSeleccionar(ciudad);
    });

    li.appendChild(boton);
    dom.listaSugerencias.appendChild(li);
  });

  dom.listaSugerencias.hidden = false;
  dom.inputBusqueda.setAttribute("aria-expanded", "true");
}

/**
 * Renderiza los datos del clima actual en la sección principal.
 * @param {Object} dom - Referencias DOM.
 * @param {Object} ciudad - Ciudad seleccionada.
 * @param {Object} datos - Respuesta de Open-Meteo.
 */
export function renderizarClimaActual(dom, ciudad, datos) {
  const actual = datos.current;
  const idx = obtenerIndiceHoraActual(datos);
  const infoTiempo = obtenerInfoTiempoWMO(actual.weather_code, actual.is_day === 1);

  dom.ciudadNombre.textContent = ciudad.pais ? `${ciudad.nombre}, ${ciudad.pais}` : ciudad.nombre;
  dom.ultimaActualizacion.textContent = `Última actualización: ${formatearHora(actual.time)}`;
  dom.iconoPrincipal.textContent = infoTiempo.icono;
  dom.temperaturaPrincipal.textContent = `${Math.round(actual.temperature_2m)}°C`;
  dom.descripcionTiempo.textContent = infoTiempo.desc;

  dom.valorSensacion.textContent = `${Math.round(actual.apparent_temperature)} °C`;
  dom.valorHumedad.textContent = `${Math.round(actual.relative_humidity_2m)} %`;
  dom.valorVientoVel.textContent = `${Math.round(actual.wind_speed_10m)} km/h`;
  dom.valorVientoDir.textContent = formatearDireccionViento(actual.wind_direction_10m);
  dom.valorPresion.textContent = `${Math.round(actual.surface_pressure)} hPa`;

  // Visibilidad: tomamos el valor actual o el de la hora en curso como respaldo
  const visibilidadMetros =
    typeof actual.visibility === "number"
      ? actual.visibility
      : datos.hourly && datos.hourly.visibility && datos.hourly.visibility[idx];
  dom.valorVisibilidad.textContent =
    typeof visibilidadMetros === "number" ? `${(visibilidadMetros / 1000).toFixed(1)} km` : "-- km";

  // Cota de nieve estimada a partir de la altitud de isoterma 0°C (~300 m por debajo)
  const nivelCongelacion =
    datos.hourly &&
    datos.hourly.freezing_level_height &&
    datos.hourly.freezing_level_height[idx];
  dom.valorCotaNieve.textContent =
    typeof nivelCongelacion === "number"
      ? `${Math.max(0, Math.round(nivelCongelacion - 300))} m`
      : "No disponible";

  dom.valorCoordenadas.textContent = `${ciudad.latitud.toFixed(2)}, ${ciudad.longitud.toFixed(2)}`;
}

/**
 * Crea una fila de detalle para las tarjetas de pronóstico por horas.
 * @param {string} etiqueta - Nombre del parámetro.
 * @param {string} valor - Valor formateado.
 * @returns {HTMLDivElement}
 */
function crearFilaDetalle(etiqueta, valor) {
  const fila = document.createElement("div");
  fila.className = "hourly-detail-row";

  const spanEtiqueta = document.createElement("span");
  spanEtiqueta.textContent = etiqueta;

  const spanValor = document.createElement("span");
  spanValor.className = "tabular-nums";
  spanValor.textContent = valor;

  fila.appendChild(spanEtiqueta);
  fila.appendChild(spanValor);
  return fila;
}

/**
 * Renderiza el pronóstico de las próximas 24 horas en tarjetas horizontales.
 * @param {Object} dom - Referencias DOM.
 * @param {Object} ciudad - Ciudad seleccionada.
 * @param {Object} datos - Respuesta de Open-Meteo.
 */
export function renderizarProximas24Horas(dom, ciudad, datos) {
  limpiarElemento(dom.contenedor24h);
  dom.titulo24hCiudad.textContent = ciudad.nombre;
  dom.actualizacion24h.textContent = `Actualizado a las ${formatearHora(datos.current.time)}`;

  const inicio = obtenerIndiceHoraActual(datos);
  const horas = datos.hourly;
  const limite = Math.min(inicio + 24, horas.time.length);

  for (let i = inicio; i < limite; i += 1) {
    const esDia = horas.is_day ? horas.is_day[i] === 1 : true;
    const info = obtenerInfoTiempoWMO(horas.weather_code[i], esDia);

    const tarjeta = document.createElement("article");
    tarjeta.className = "hourly-card";

    const horaEl = document.createElement("span");
    horaEl.className = "hourly-time tabular-nums";
    horaEl.textContent = formatearHora(horas.time[i]);

    const ciudadEl = document.createElement("span");
    ciudadEl.className = "hourly-city";
    ciudadEl.textContent = ciudad.nombre;

    const filaPrincipal = document.createElement("div");
    filaPrincipal.className = "hourly-main";

    const iconoEl = document.createElement("span");
    iconoEl.className = "material-symbols-outlined hourly-icon";
    iconoEl.setAttribute("aria-hidden", "true");
    iconoEl.textContent = info.icono;

    const tempEl = document.createElement("span");
    tempEl.className = "hourly-temp tabular-nums";
    tempEl.textContent = `${Math.round(horas.temperature_2m[i])}°`;

    filaPrincipal.appendChild(iconoEl);
    filaPrincipal.appendChild(tempEl);

    const detalles = document.createElement("div");
    detalles.className = "hourly-details";
    detalles.appendChild(crearFilaDetalle("Sensación", `${Math.round(horas.apparent_temperature[i])}°C`));
    detalles.appendChild(crearFilaDetalle("Humedad", `${Math.round(horas.relative_humidity_2m[i])}%`));
    detalles.appendChild(crearFilaDetalle("Viento", `${Math.round(horas.wind_speed_10m[i])} km/h`));

    tarjeta.appendChild(horaEl);
    tarjeta.appendChild(ciudadEl);
    tarjeta.appendChild(filaPrincipal);
    tarjeta.appendChild(detalles);

    dom.contenedor24h.appendChild(tarjeta);
  }
}

/**
 * Actualiza el mapa embebido de Google Maps y el enlace externo para la ciudad elegida.
 * @param {Object} dom - Referencias DOM.
 * @param {Object} ciudad - Ciudad seleccionada con latitud y longitud.
 */
export function renderizarMapaCiudad(dom, ciudad) {
  const nombreCompleto = ciudad.pais ? `${ciudad.nombre}, ${ciudad.pais}` : ciudad.nombre;
  const coords = `${ciudad.latitud},${ciudad.longitud}`;

  dom.mapaCiudadLabel.textContent = nombreCompleto;
  dom.mapaFrame.title = `Mapa de ${nombreCompleto} en Google Maps`;
  dom.mapaFrame.src = `https://maps.google.com/maps?q=${encodeURIComponent(coords)}&z=11&output=embed&hl=es`;
  dom.mapaEnlaceExterno.href = `https://www.google.com/maps?q=${encodeURIComponent(coords)}`;
}

/**
 * Renderiza el listado de ciudades guardadas dentro de la ventana modal.
 * @param {Object} dom - Referencias DOM.
 * @param {Array<Object>} ciudades - Lista de ciudades guardadas.
 * @param {Function} alSeleccionar - Callback al pulsar una ciudad.
 * @param {Function} alEliminar - Callback al pulsar el botón de eliminar.
 */
export function renderizarListaGuardadas(dom, ciudades, alSeleccionar, alEliminar) {
  limpiarElemento(dom.listaGuardadas);

  if (ciudades.length === 0) {
    const vacio = document.createElement("li");
    vacio.className = "empty-state";
    vacio.textContent =
      "Todavía no has guardado ninguna localidad. Usa el botón «Guardar ciudad» o añádela aquí arriba.";
    dom.listaGuardadas.appendChild(vacio);
    return;
  }

  ciudades.forEach((ciudad) => {
    const li = document.createElement("li");
    li.className = "saved-city-item";

    const btnSeleccionar = document.createElement("button");
    btnSeleccionar.type = "button";
    btnSeleccionar.className = "saved-city-select-btn";

    const spanNombre = document.createElement("span");
    spanNombre.className = "saved-city-name";
    spanNombre.textContent = ciudad.nombre;

    const spanMeta = document.createElement("span");
    spanMeta.className = "saved-city-meta";
    spanMeta.textContent = [ciudad.region, ciudad.pais].filter(Boolean).join(", ");

    btnSeleccionar.appendChild(spanNombre);
    btnSeleccionar.appendChild(spanMeta);

    btnSeleccionar.addEventListener("click", (evento) => {
      evento.preventDefault();
      alSeleccionar(ciudad);
    });

    const btnEliminar = document.createElement("button");
    btnEliminar.type = "button";
    btnEliminar.className = "btn btn-danger-ghost";
    btnEliminar.setAttribute("aria-label", `Eliminar ${ciudad.nombre}`);

    const iconoEliminar = document.createElement("span");
    iconoEliminar.className = "material-symbols-outlined";
    iconoEliminar.setAttribute("aria-hidden", "true");
    iconoEliminar.textContent = "delete";

    btnEliminar.appendChild(iconoEliminar);
    btnEliminar.addEventListener("click", (evento) => {
      evento.preventDefault();
      alEliminar(ciudad.id);
    });

    li.appendChild(btnSeleccionar);
    li.appendChild(btnEliminar);
    dom.listaGuardadas.appendChild(li);
  });
}

/**
 * Abre la ventana modal de ciudades guardadas.
 * @param {Object} dom - Referencias DOM.
 */
export function abrirModal(dom) {
  dom.mensajeModal.hidden = true;
  if (typeof dom.modalCiudades.showModal === "function") {
    dom.modalCiudades.showModal();
  } else {
    dom.modalCiudades.setAttribute("open", "");
  }
}

/**
 * Cierra la ventana modal de ciudades guardadas.
 * @param {Object} dom - Referencias DOM.
 */
export function cerrarModal(dom) {
  if (typeof dom.modalCiudades.close === "function") {
    dom.modalCiudades.close();
  } else {
    dom.modalCiudades.removeAttribute("open");
  }
}

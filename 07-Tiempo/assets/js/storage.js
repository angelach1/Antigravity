/**
 * Módulo de persistencia en localStorage para las localidades guardadas.
 */

const STORAGE_KEY = "bruma_nordica_ciudades_guardadas";

/**
 * Carga la lista de ciudades guardadas desde localStorage.
 * @returns {Array<Object>} Array de ciudades guardadas.
 */
export function cargarCiudadesGuardadas() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Guarda la lista completa de ciudades en localStorage.
 * @param {Array<Object>} ciudades - Lista de ciudades a persistir.
 */
export function guardarListaCiudades(ciudades) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ciudades));
  } catch {
    // Si el almacenamiento está lleno o bloqueado, evitamos que rompa la app
  }
}

/**
 * Comprueba si una ciudad ya existe en la lista (por ID o proximidad geográfica).
 * @param {Array<Object>} lista - Ciudades guardadas actualmente.
 * @param {Object} ciudad - Ciudad a comprobar.
 * @returns {boolean} True si ya está guardada.
 */
export function existeCiudadGuardada(lista, ciudad) {
  return lista.some((item) => {
    const mismoId = item.id === ciudad.id;
    const mismasCoords =
      Math.abs(item.latitud - ciudad.latitud) < 0.01 &&
      Math.abs(item.longitud - ciudad.longitud) < 0.01;
    return mismoId || mismasCoords;
  });
}

/**
 * Añade una ciudad a la lista si no está duplicada y la persiste.
 * @param {Array<Object>} lista - Lista actual de ciudades guardadas.
 * @param {Object} ciudad - Nueva ciudad a guardar.
 * @returns {{ agregado: boolean, lista: Array<Object> }} Resultado de la operación.
 */
export function agregarCiudadGuardada(lista, ciudad) {
  if (existeCiudadGuardada(lista, ciudad)) {
    return { agregado: false, lista };
  }

  const nuevaLista = [
    ...lista,
    {
      id: ciudad.id,
      nombre: ciudad.nombre,
      region: ciudad.region || "",
      pais: ciudad.pais || "",
      latitud: ciudad.latitud,
      longitud: ciudad.longitud
    }
  ];

  guardarListaCiudades(nuevaLista);
  return { agregado: true, lista: nuevaLista };
}

/**
 * Elimina una ciudad de la lista por su identificador y actualiza localStorage.
 * @param {Array<Object>} lista - Lista actual de ciudades guardadas.
 * @param {number|string} idCiudad - ID de la ciudad a eliminar.
 * @returns {Array<Object>} Nueva lista sin la ciudad eliminada.
 */
export function eliminarCiudadDeLista(lista, idCiudad) {
  const nuevaLista = lista.filter((item) => item.id !== idCiudad);
  guardarListaCiudades(nuevaLista);
  return nuevaLista;
}

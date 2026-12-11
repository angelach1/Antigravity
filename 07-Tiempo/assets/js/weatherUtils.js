/**
 * Utilidades de formateo y traducción de códigos meteorológicos WMO.
 */

/**
 * Devuelve la descripción en español y el icono de Material Symbols para un código WMO.
 * @param {number} codigo - Código meteorológico WMO de Open-Meteo.
 * @param {boolean} esDeDia - Indica si es de día para ajustar iconos de sol/luna.
 * @returns {{ desc: string, icono: string }}
 */
export function obtenerInfoTiempoWMO(codigo, esDeDia) {
  const mapa = {
    0: { desc: "Cielo despejado", icono: esDeDia ? "clear_day" : "clear_night" },
    1: { desc: "Mayormente despejado", icono: esDeDia ? "partly_cloudy_day" : "partly_cloudy_night" },
    2: { desc: "Parcialmente nublado", icono: esDeDia ? "partly_cloudy_day" : "partly_cloudy_night" },
    3: { desc: "Muy nuboso", icono: "cloud" },
    45: { desc: "Niebla", icono: "foggy" },
    48: { desc: "Niebla con cencellada", icono: "foggy" },
    51: { desc: "Llovizna ligera", icono: "rainy_light" },
    53: { desc: "Llovizna moderada", icono: "rainy" },
    55: { desc: "Llovizna intensa", icono: "rainy_heavy" },
    56: { desc: "Llovizna helada ligera", icono: "rainy_snow" },
    57: { desc: "Llovizna helada densa", icono: "rainy_snow" },
    61: { desc: "Lluvia débil", icono: "rainy_light" },
    63: { desc: "Lluvia moderada", icono: "rainy" },
    65: { desc: "Lluvia fuerte", icono: "rainy_heavy" },
    66: { desc: "Lluvia helada ligera", icono: "rainy_snow" },
    67: { desc: "Lluvia helada fuerte", icono: "rainy_snow" },
    71: { desc: "Nieve débil", icono: "weather_snowy" },
    73: { desc: "Nieve moderada", icono: "weather_snowy" },
    75: { desc: "Nieve intensa", icono: "weather_snowy" },
    77: { desc: "Granizo fino", icono: "weather_hail" },
    80: { desc: "Chubascos débiles", icono: "rainy" },
    81: { desc: "Chubascos moderados", icono: "rainy" },
    82: { desc: "Chubascos violentos", icono: "rainy_heavy" },
    85: { desc: "Chubascos de nieve débiles", icono: "weather_snowy" },
    86: { desc: "Chubascos de nieve fuertes", icono: "weather_snowy" },
    95: { desc: "Tormenta eléctrica", icono: "thunderstorm" },
    96: { desc: "Tormenta con granizo débil", icono: "thunderstorm" },
    99: { desc: "Tormenta con granizo fuerte", icono: "thunderstorm" }
  };

  return mapa[codigo] || { desc: "Tiempo variable", icono: "partly_cloudy_day" };
}

/**
 * Convierte grados de dirección del viento a punto cardinal en español.
 * @param {number} grados - Dirección en grados (0-360).
 * @returns {string} Ejemplo: "SO (225°)".
 */
export function formatearDireccionViento(grados) {
  if (typeof grados !== "number" || Number.isNaN(grados)) {
    return "--";
  }
  const puntos = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
  const indice = Math.round((grados % 360) / 45) % 8;
  return `${puntos[indice]} (${Math.round(grados)}°)`;
}

/**
 * Formatea una cadena ISO de fecha/hora a formato HH:MM (24h).
 * @param {string} isoString - Fecha y hora en formato ISO.
 * @returns {string} Hora formateada.
 */
export function formatearHora(isoString) {
  if (!isoString) {
    return "--:--";
  }
  const parteHora = isoString.slice(11, 16);
  if (/^\d{2}:\d{2}$/.test(parteHora)) {
    return parteHora;
  }
  const fecha = new Date(isoString);
  if (Number.isNaN(fecha.getTime())) {
    return "--:--";
  }
  return fecha.toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
}

/**
 * Localiza el índice dentro del array horario que corresponde a la hora actual.
 * @param {Object} datos - Respuesta completa de Open-Meteo.
 * @returns {number} Índice inicial para las próximas 24 horas.
 */
export function obtenerIndiceHoraActual(datos) {
  if (!datos.hourly || !datos.hourly.time || !datos.current || !datos.current.time) {
    return 0;
  }
  const prefijo = datos.current.time.slice(0, 13);
  const idx = datos.hourly.time.findIndex((t) => t.slice(0, 13) === prefijo);
  return idx >= 0 ? idx : 0;
}

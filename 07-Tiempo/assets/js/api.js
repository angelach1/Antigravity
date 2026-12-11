/**
 * Módulo de comunicación con las APIs públicas de Open-Meteo.
 * No requiere clave de API ni autenticación.
 */

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

/**
 * Busca localidades que coincidan con el texto introducido.
 * @param {string} consulta - Nombre de la ciudad a buscar.
 * @param {number} [limite=5] - Número máximo de sugerencias (por defecto 5).
 * @returns {Promise<Array<Object>>} Lista de ciudades normalizadas.
 */
export async function buscarCiudades(consulta, limite = 5) {
  const texto = consulta.trim();
  if (texto.length < 2) {
    return [];
  }

  const url = `${GEOCODING_URL}?name=${encodeURIComponent(texto)}&count=${limite}&language=es&format=json`;
  const respuesta = await fetch(url);

  if (!respuesta.ok) {
    throw new Error("No se pudo conectar con el servicio de geocodificación.");
  }

  const datos = await respuesta.json();
  if (!datos.results || !Array.isArray(datos.results)) {
    return [];
  }

  return datos.results.slice(0, limite).map((item) => ({
    id: item.id,
    nombre: item.name,
    region: item.admin1 || "",
    pais: item.country || "",
    latitud: item.latitude,
    longitud: item.longitude
  }));
}

/**
 * Obtiene el clima actual y el pronóstico horario (48h para cubrir las próximas 24h)
 * de una ciudad concreta usando sus coordenadas.
 * @param {Object} ciudad - Objeto ciudad con latitud y longitud.
 * @returns {Promise<Object>} Datos meteorológicos devueltos por Open-Meteo.
 */
export async function obtenerPrevisionCiudad(ciudad) {
  const parametros = new URLSearchParams({
    latitude: String(ciudad.latitud),
    longitude: String(ciudad.longitud),
    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "is_day",
      "weather_code",
      "surface_pressure",
      "wind_speed_10m",
      "wind_direction_10m",
      "visibility"
    ].join(","),
    hourly: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "weather_code",
      "wind_speed_10m",
      "freezing_level_height",
      "visibility",
      "is_day"
    ].join(","),
    timezone: "auto",
    forecast_days: "2"
  });

  const respuesta = await fetch(`${FORECAST_URL}?${parametros.toString()}`);

  if (!respuesta.ok) {
    throw new Error("No se pudo obtener la previsión meteorológica.");
  }

  return respuesta.json();
}

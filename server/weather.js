/*
 * Ruft die Drei-Tage-Vorhersage bei Open-Meteo ab und leitet aus Temperatur, Regen und
 * Wind eine Aktivität drinnen oder draußen ab. Ein Cache reduziert wiederholte Abrufe
 * und erlaubt bei einem Ausfall kurzzeitig ausdrücklich gekennzeichnete ältere Daten.
 */

import { LOCATIONS } from "../shared/catalog.mjs";

const CACHE_MS = 15 * 60 * 1000;
function describe(code) {
  if (code === 0) return "Sonnig";
  if (code <= 3) return "Wolkig";
  if (code <= 48) return "Neblig";
  if (code <= 67) return "Regnerisch";
  if (code <= 77) return "Schnee";
  if (code <= 86) return "Schauer";
  return "Gewitter";
}
export function createWeatherService(fetchImpl = fetch) {
  const cache = new Map();
  return async function weather(campus) {
    const cached = cache.get(campus);
    if (cached && Date.now() - cached.timestamp < CACHE_MS)
      return { ...cached.value, cached: true, stale: false };
    const { latitude, longitude } = LOCATIONS[campus];
    const params = new URLSearchParams({
      latitude,
      longitude,
      daily:
        "weather_code,temperature_2m_max,precipitation_probability_max,wind_speed_10m_max",
      timezone: "Europe/Berlin",
      forecast_days: "3",
    });
    try {
      const response = await fetchImpl(
        `https://api.open-meteo.com/v1/forecast?${params}`,
        { signal: AbortSignal.timeout(6000) },
      );
      if (!response.ok) throw new Error("Weather provider unavailable");
      const data = await response.json();
      const d = data.daily;
      if (!d || !Array.isArray(d.time) || d.time.length !== 3)
        throw new Error("Invalid forecast");
      const days = d.time.map((date, index) => {
        const code = d.weather_code?.[index],
          maxTemperature = d.temperature_2m_max?.[index];
        const rainProbability = d.precipitation_probability_max?.[index],
          windSpeed = d.wind_speed_10m_max?.[index];
        if (
          !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
          ![code, maxTemperature, rainProbability, windSpeed].every(
            Number.isFinite,
          )
        )
          throw new Error("Incomplete forecast");
        const indoors =
          rainProbability >= 50 ||
          maxTemperature < 12 ||
          windSpeed > 35 ||
          code >= 95;
        return {
          date,
          maxTemperature,
          rainProbability,
          windSpeed,
          description: describe(code),
          idea: indoors
            ? "Kaffee und ein Brettspiel im Café – ein Plan im Trockenen."
            : "Ein Spaziergang mit Kaffee zum Mitnehmen – Zeit zum Kennenlernen.",
        };
      });
      const value = {
        campus,
        days,
        fetchedAt: new Date().toISOString(),
        source: "Open-Meteo",
        sourceUrl: "https://open-meteo.com/",
      };
      cache.set(campus, { timestamp: Date.now(), value });
      return { ...value, cached: false, stale: false };
    } catch (error) {
      // Alte Vorhersagen werden erkennbar gekennzeichnet und nur kurz weiterverwendet.
      if (cached && Date.now() - cached.timestamp < 60 * 60 * 1000)
        return { ...cached.value, cached: true, stale: true };
      throw error;
    }
  };
}

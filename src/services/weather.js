export const WEATHER_CONFIG = {
  WEATHER_API_BASE: 'https://api.open-meteo.com/v1',
  GEO_API_BASE: 'https://geocoding-api.open-meteo.com/v1'
};

export function createWeatherService(getAirport, fetchImpl = fetch) {
  const cache = {};

  return {
    cache,

    getAirport(iata) {
      const code = (iata || '').toUpperCase();
      return getAirport(code) || null;
    },

    async getCityCoords(iata, cityName) {
      const key = `geo:${iata}`;
      if (cache[key]) return cache[key];

      try {
        const query = cityName || iata;
        const res = await fetchImpl(
          `${WEATHER_CONFIG.GEO_API_BASE}/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`
        );
        const data = await res.json();
        if (data.results && data.results.length > 0) {
          const result = {
            lat: data.results[0].latitude,
            lon: data.results[0].longitude,
            name: data.results[0].name
          };
          cache[key] = result;
          return result;
        }
      } catch (e) {
        console.warn('Geocoding failed', e);
      }
      return null;
    },

    async getCoords(iata) {
      const key = `coords:${iata}`;
      if (cache[key]) return cache[key];

      const airport = this.getAirport(iata);
      if (airport && airport.lat !== undefined && airport.lon !== undefined) {
        const result = {
          lat: airport.lat,
          lon: airport.lon,
          name: airport.city || airport.name || iata
        };
        cache[key] = result;
        return result;
      }

      const fallback = await this.getCityCoords(iata, airport?.city || airport?.name);
      if (fallback) {
        cache[key] = fallback;
        return fallback;
      }
      return null;
    },

    async getCurrent(iata, lat, lon) {
      const key = `current:${iata}`;
      if (cache[key]) return cache[key];

      try {
        const url = `${WEATHER_CONFIG.WEATHER_API_BASE}/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto`;
        const res = await fetchImpl(url);
        const data = await res.json();
        if (data.current) {
          const result = {
            temp: Math.round(data.current.temperature_2m),
            feels: Math.round(data.current.apparent_temperature),
            code: data.current.weather_code,
            wind: Math.round(data.current.wind_speed_10m),
            gust: Math.round(data.current.wind_gusts_10m)
          };
          cache[key] = result;
          return result;
        }
      } catch (e) {
        console.warn('Current weather fetch failed', e);
      }
      return null;
    },

    async getForecast(iata, lat, lon, date) {
      const key = `daily:${iata}:${date}`;
      if (cache[key]) return cache[key];

      try {
        const url = `${WEATHER_CONFIG.WEATHER_API_BASE}/forecast?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&temperature_unit=fahrenheit&wind_speed_unit=mph&start_date=${date}&end_date=${date}&timezone=auto`;
        const res = await fetchImpl(url);
        const data = await res.json();

        if (data.daily) {
          const result = {
            high: Math.round(data.daily.temperature_2m_max[0]),
            low: Math.round(data.daily.temperature_2m_min[0]),
            code: data.daily.weather_code[0],
            precip: data.daily.precipitation_probability_max[0],
            wind: Math.round(data.daily.wind_speed_10m_max[0])
          };
          cache[key] = result;
          return result;
        }
      } catch (e) {
        console.warn('Forecast fetch failed', e);
      }
      return null;
    },

    getCondition(code) {
      if (code === 0) return { label: 'Sunny', icon: '☀️' };
      if (code >= 1 && code <= 3) return { label: 'Partly Cloudy', icon: '⛅' };
      if (code >= 45 && code <= 48) return { label: 'Foggy', icon: '🌫️' };
      if (code >= 51 && code <= 67) return { label: 'Rainy', icon: '🌧️' };
      if (code >= 71 && code <= 77) return { label: 'Snow', icon: '❄️' };
      if (code >= 80 && code <= 82) return { label: 'Showers', icon: '🌦️' };
      if (code >= 95) return { label: 'T-Storms', icon: '⛈️' };
      return { label: 'Cloudy', icon: '☁️' };
    }
  };
}

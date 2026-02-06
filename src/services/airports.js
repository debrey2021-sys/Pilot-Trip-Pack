function normalizeAirport(raw) {
  const code = (raw.iata_code || raw.iata || raw.code || '').toUpperCase();
  if (!code) return null;

  const city = raw.city || raw.municipality || raw.name || '';
  const name = raw.name || raw.airport || city || code;
  const lat = Number(raw.lat || raw.latitude || (raw._geoloc && raw._geoloc.lat) || raw.lat_deg);
  const lon = Number(raw.lon || raw.lng || raw.longitude || (raw._geoloc && raw._geoloc.lng) || raw.lon_deg);

  if (Number.isNaN(lat) || Number.isNaN(lon)) {
    return { code, city, name };
  }

  return { code, city, name, lat, lon };
}

function toMap(airports) {
  return airports.reduce((acc, airport) => {
    acc[airport.code] = airport;
    return acc;
  }, {});
}

async function loadJson(fetchImpl, url) {
  const response = await fetchImpl(url);
  if (!response.ok) {
    throw new Error(`Failed to load ${url}: ${response.status}`);
  }
  return response.json();
}

export async function loadAirportData(fetchImpl = fetch) {
  try {
    const local = await loadJson(fetchImpl, '/data/airports.min.json');
    const normalized = local.map(normalizeAirport).filter(Boolean);
    return { airports: normalized, map: toMap(normalized), source: 'local' };
  } catch (localError) {
    console.warn('Local airport dataset unavailable, trying fallback source.', localError);
  }

  try {
    const remote = await loadJson(fetchImpl, 'https://raw.githubusercontent.com/algolia/datasets/master/airports/airports.json');
    const normalized = remote.map(normalizeAirport).filter(Boolean);
    return { airports: normalized, map: toMap(normalized), source: 'remote' };
  } catch (remoteError) {
    console.warn('Airport dataset fetch failed', remoteError);
    return { airports: [], map: {}, source: 'none' };
  }
}

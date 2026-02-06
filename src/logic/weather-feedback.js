function unique(values) {
  return [...new Set(values)];
}

export function buildWeatherNotices({ airportDataSource, weatherLoadStatus, validOvernightsCount }) {
  const notices = [];
  if (airportDataSource === 'none') {
    notices.push('Airport dataset unavailable. Weather lookups may fail for some or all stops.');
  }
  if (weatherLoadStatus.missingCoordsCodes.length > 0) {
    notices.push(`Could not find coordinates for: ${unique(weatherLoadStatus.missingCoordsCodes).join(', ')}.`);
  }
  if (!weatherLoadStatus.hasAnyData && validOvernightsCount > 0) {
    notices.push('Live weather is currently unavailable. Continue using manual weather conditions in Step 2.');
  } else if (weatherLoadStatus.partialCodes.length > 0) {
    notices.push(`Partial weather data for: ${unique(weatherLoadStatus.partialCodes).join(', ')}.`);
  }
  return notices;
}

export function getWeatherQuickbarNote({ inFlight, attempted, hasData, weatherFlags }) {
  if (inFlight) return 'Forecast loading';
  if (hasData) return weatherFlags.length ? `Weather: ${weatherFlags.join(' • ')}` : 'Mild weather profile';
  if (attempted) return 'Live forecast unavailable';
  return 'Forecast pending';
}

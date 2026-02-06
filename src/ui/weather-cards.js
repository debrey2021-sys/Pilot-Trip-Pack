export function renderLayoverWeatherCard({
  overnight,
  date,
  coords,
  current,
  forecast,
  getCondition
}) {
  const currentCond = current ? getCondition(current.code) : null;
  const forecastCond = forecast ? getCondition(forecast.code) : null;
  const cardId = `wx-${overnight.code}-${date}`.replace(/[^a-zA-Z0-9-_]/g, '');

  return `
    <div class="weather-snapshot-container">
      <div class="weather-title">
        <svg class="icon-svg-sm" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
        ${overnight.code} • ${date}
      </div>
      <div class="weather-card" id="${cardId}" onclick="toggleWeatherDetails('${cardId}')">
        <div class="weather-row-top">
          <div class="weather-city">${coords.name || overnight.code}</div>
          <div class="weather-condition">${currentCond ? `Now: ${currentCond.label}` : 'Current conditions unavailable'}</div>
        </div>
        <div class="weather-main">
          <div class="weather-icon-lg">${currentCond ? currentCond.icon : '—'}</div>
          <div class="weather-temps">
            <span class="weather-temp-high">${current ? `${current.temp}°` : '--'}</span>
            <span class="weather-temp-low">${current ? `Feels ${current.feels}°` : 'Current temp'}</span>
          </div>
        </div>
        <div class="weather-chips">
          ${forecastCond ? `<div class="weather-chip">${forecastCond.icon} ${forecastCond.label}</div>` : ''}
          ${forecast ? `<div class="weather-chip">H ${forecast.high}° / L ${forecast.low}°</div>` : ''}
          ${forecast && forecast.precip > 25 ? `<div class="weather-chip">☔ ${forecast.precip}% Precip</div>` : ''}
          ${current && current.wind > 10 ? `<div class="weather-chip">💨 ${current.wind} mph</div>` : ''}
        </div>
        <div class="weather-details">
          <div class="weather-details-grid">
            <div class="weather-details-label">Current Wind</div>
            <div class="weather-details-value">${current ? `${current.wind} mph` : '--'}</div>
            <div class="weather-details-label">Wind Gusts</div>
            <div class="weather-details-value">${current ? `${current.gust} mph` : '--'}</div>
            <div class="weather-details-label">Forecast High</div>
            <div class="weather-details-value">${forecast ? `${forecast.high}°` : '--'}</div>
            <div class="weather-details-label">Forecast Low</div>
            <div class="weather-details-value">${forecast ? `${forecast.low}°` : '--'}</div>
            <div class="weather-details-label">Precip Chance</div>
            <div class="weather-details-value">${forecast ? `${forecast.precip}%` : '--'}</div>
            <div class="weather-details-label">Max Wind</div>
            <div class="weather-details-value">${forecast ? `${forecast.wind} mph` : '--'}</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function calculateWeatherSignals(overnights, weatherCache, getISODate) {
  const signals = { rain: false, cold: false, wind: false, hot: false, snow: false, hasData: false };
  const list = Array.isArray(overnights) ? overnights : [];

  list.forEach((ov) => {
    if (!ov || !ov.code) return;
    const date = ov.date || getISODate(0);
    const entry = weatherCache[`daily:${ov.code}:${date}`];
    if (!entry) return;

    signals.hasData = true;
    if (entry.precip > 35 || (entry.code >= 51 && entry.code <= 67) || (entry.code >= 80 && entry.code <= 82)) {
      signals.rain = true;
    }
    if (entry.low < 45) signals.cold = true;
    if (entry.wind >= 15) signals.wind = true;
    if (entry.high >= 82) signals.hot = true;
    if (entry.code >= 71 && entry.code <= 77) signals.snow = true;
  });

  return signals;
}

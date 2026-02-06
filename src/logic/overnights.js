export function getISODate(offset, now = new Date()) {
  const d = new Date(now);
  d.setDate(d.getDate() + offset);
  return d.toISOString().split('T')[0];
}

export function createOvernightsForTripLength(tripLength, getISODateImpl = getISODate) {
  const len = Math.max(0, Number(tripLength) || 0);
  const result = [];
  for (let i = 0; i < len - 1; i += 1) {
    result.push({ code: '', date: getISODateImpl(i) });
  }
  return result;
}

export function appendOvernight(overnights, getISODateImpl = getISODate) {
  const list = Array.isArray(overnights) ? overnights : [];
  return [...list, { code: '', date: getISODateImpl(list.length) }];
}

export function removeOvernightAtIndex(overnights, index) {
  const list = Array.isArray(overnights) ? overnights : [];
  return list.filter((_, idx) => idx !== index);
}

export function setOvernightCodeAtIndex(overnights, index, code) {
  const list = Array.isArray(overnights) ? overnights : [];
  return list.map((item, idx) => (
    idx === index ? { ...item, code } : item
  ));
}

export function setOvernightDateAtIndex(overnights, index, date) {
  const list = Array.isArray(overnights) ? overnights : [];
  return list.map((item, idx) => (
    idx === index ? { ...item, date } : item
  ));
}

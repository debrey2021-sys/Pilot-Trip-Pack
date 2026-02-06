export function renderOvernightRow(overnight, index) {
  return `
    <div style="flex:1; position:relative;">
      <label style="font-size:0.75rem; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin-bottom:0.25rem; display:block;">Airport Code</label>
      <input type="text" placeholder="APT" value="${overnight.code}" class="ov-code input-field" data-idx="${index}" maxlength="4" style="text-transform:uppercase; font-weight:700; height:40px;">
      <div class="autocomplete-list" id="ac-${index}"></div>
    </div>
    <div style="flex:1;">
      <label style="font-size:0.75rem; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin-bottom:0.25rem; display:block;">Date</label>
      <input type="date" value="${overnight.date}" class="ov-date input-field" data-idx="${index}" style="height:40px;">
    </div>
    <button class="btn-ghost" onclick="removeOvernight(${index})" title="Remove Stop" style="color:var(--text-muted); padding:0.5rem; height:40px; width:40px; display:flex; align-items:center; justify-content:center;">
      <svg class="icon-svg-sm" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
    </button>
  `;
}

export function getAirportAutocompleteMatches(airports, query, limit = 5) {
  const list = Array.isArray(airports) ? airports : [];
  const q = (query || '').toUpperCase();
  if (q.length < 1) return [];
  return list.filter((airport) => airport.code.startsWith(q)).slice(0, limit);
}

export function renderAirportAutocomplete(matches, rowIndex) {
  return matches
    .map((airport) => `<div class="autocomplete-item" onclick="selectApt(${rowIndex}, '${airport.code}')"><strong>${airport.code}</strong> ${airport.city}</div>`)
    .join('');
}

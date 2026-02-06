import { setOvernightCodeAtIndex, setOvernightDateAtIndex } from '../logic/overnights.js';

export function isNativeDateInputSupported(documentRef = document) {
  const input = documentRef.createElement('input');
  input.setAttribute('type', 'date');
  return input.type === 'date';
}

export function createOvernightsController({
  documentRef = document,
  getOvernights,
  setOvernights,
  getAirports,
  renderOvernightRow,
  getAirportAutocompleteMatches,
  renderAirportAutocomplete,
  persistState,
  openDatePicker
}) {
  const controller = {
    render() {
      const list = documentRef.getElementById('overnights-list');
      if (!list) return;
      list.innerHTML = '';

      const overnights = getOvernights();
      if (overnights.length === 0) {
        list.innerHTML = '<div class="empty-hint">No overnights added yet—start by adding your first city.</div>';
        return;
      }

      const hasNativeDateInput = isNativeDateInputSupported(documentRef);

      overnights.forEach((overnight, idx) => {
        const row = documentRef.createElement('div');
        row.className = 'overnight-row';
        row.innerHTML = renderOvernightRow(overnight, idx);
        list.appendChild(row);
      });

      documentRef.querySelectorAll('.ov-code').forEach((input) => {
        input.addEventListener('input', (event) => {
          const idx = Number(event.target.dataset.idx);
          const value = String(event.target.value || '').toUpperCase();
          setOvernights(setOvernightCodeAtIndex(getOvernights(), idx, value));
          persistState();

          const autocomplete = documentRef.getElementById(`ac-${idx}`);
          if (!autocomplete) return;
          if (value.length < 1) {
            autocomplete.style.display = 'none';
            return;
          }

          const matches = getAirportAutocompleteMatches(getAirports(), value, 5);
          if (!matches.length) {
            autocomplete.style.display = 'none';
            return;
          }
          autocomplete.innerHTML = renderAirportAutocomplete(matches, idx);
          autocomplete.style.display = 'block';
        });
      });

      documentRef.querySelectorAll('.ov-date').forEach((input) => {
        if (!hasNativeDateInput) {
          input.type = 'text';
          input.readOnly = true;
          input.addEventListener('click', (event) => openDatePicker(event.target));
        }

        input.addEventListener('input', (event) => {
          const idx = Number(event.target.dataset.idx);
          setOvernights(setOvernightDateAtIndex(getOvernights(), idx, event.target.value));
          persistState();
        });
      });
    },

    closeAutocomplete(target) {
      if (!target.closest('.ov-code')) {
        documentRef.querySelectorAll('.autocomplete-list').forEach((list) => {
          list.style.display = 'none';
        });
      }
    }
  };

  return controller;
}

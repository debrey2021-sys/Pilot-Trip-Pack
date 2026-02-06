export function registerStep1Actions({
  state,
  persistState,
  regenerateOvernights,
  addOvernight,
  renderOvernights,
  removeOvernightAtIndex,
  setOvernightCodeAtIndex,
  overnightsController,
  documentRef = document,
  windowRef = window
}) {
  const tripLengthEl = documentRef.getElementById('tripLength');
  if (tripLengthEl) {
    tripLengthEl.value = state.tripLength;
    tripLengthEl.addEventListener('change', (e) => {
      state.tripLength = parseInt(e.target.value, 10);
      regenerateOvernights(state.tripLength);
      persistState();
    });
  }

  if (state.overnights.length === 0) regenerateOvernights(state.tripLength);
  else renderOvernights();

  const addOvernightBtn = documentRef.getElementById('addOvernightBtn');
  if (addOvernightBtn) addOvernightBtn.addEventListener('click', addOvernight);

  windowRef.removeOvernight = (idx) => {
    state.overnights = removeOvernightAtIndex(state.overnights, idx);
    renderOvernights();
    persistState();
  };

  windowRef.selectApt = (idx, code) => {
    state.overnights = setOvernightCodeAtIndex(state.overnights, idx, code);
    renderOvernights();
    persistState();
  };

  documentRef.addEventListener('click', (e) => {
    overnightsController.closeAutocomplete(e.target);
  });
}

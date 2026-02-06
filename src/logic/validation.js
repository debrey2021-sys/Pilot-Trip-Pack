export function validateStepState(state, stepId) {
  if (stepId === 1) {
    const hasTripLength = state.tripLength > 0;
    const hasOvernights = Array.isArray(state.overnights) && state.overnights.length > 0;
    const hasCodes = hasOvernights && state.overnights.every((o) => (o.code || '').trim().length > 0);
    const hasDates = hasOvernights && state.overnights.every((o) => (o.date || '').trim().length > 0);

    if (!hasTripLength || !hasOvernights || !hasCodes || !hasDates) {
      return {
        ok: false,
        message: 'Please complete trip length and at least one overnight with a code and date.'
      };
    }
  }

  if (stepId === 2) {
    if (state.workout?.planned && state.workout.sessions < 1) {
      return {
        ok: false,
        message: 'Please set at least one workout session or disable workout plans.'
      };
    }

    if (state.outdoor?.planned && (!state.outdoor.conditions || state.outdoor.conditions.length === 0)) {
      return {
        ok: false,
        message: 'Please select at least one outdoor exposure condition or disable outdoor plans.'
      };
    }
  }

  return { ok: true, message: '' };
}

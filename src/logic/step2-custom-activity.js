function toggleInArray(list, value) {
  const idx = list.indexOf(value);
  if (idx > -1) list.splice(idx, 1);
  else list.push(value);
}

export function toggleWorkoutActivity(state, id) {
  if (!Array.isArray(state.workoutActivities)) state.workoutActivities = [];
  toggleInArray(state.workoutActivities, id);
}

export function toggleExposureConditionInState(state, id) {
  if (!state.outdoor || !Array.isArray(state.outdoor.conditions)) {
    state.outdoor = { ...(state.outdoor || {}), conditions: [] };
  }
  toggleInArray(state.outdoor.conditions, id);
}

export function startCustomActivityInState(state, type) {
  if (!state.addingCustom || typeof state.addingCustom !== 'object') state.addingCustom = {};
  state.addingCustom[type] = true;
}

export function cancelCustomActivityInState(state, type) {
  if (!state.addingCustom || typeof state.addingCustom !== 'object') state.addingCustom = {};
  state.addingCustom[type] = false;
}

export function addCustomSuggestedItem(state, label, type, now = Date.now()) {
  if (!Array.isArray(state.customSuggestedItems)) state.customSuggestedItems = [];
  if (!state.gear || typeof state.gear !== 'object') state.gear = {};

  const exists = state.customSuggestedItems.find(
    (item) => item.label.toLowerCase() === label.toLowerCase() && item.type === type
  );
  if (exists) return exists.id;

  const id = `suggested-${type}-${now}`;
  state.customSuggestedItems.push({ id, label, type });
  if (state.gear[id] === undefined) state.gear[id] = false;
  return id;
}

export function saveCustomActivityInState(state, type, label, now = Date.now()) {
  const safeLabel = String(label || '').trim();
  if (!safeLabel) return null;

  if (!state.customActivityLabels || typeof state.customActivityLabels !== 'object') {
    state.customActivityLabels = {};
  }
  if (!state.customActivities || typeof state.customActivities !== 'object') {
    state.customActivities = { workout: [], outdoor: [] };
  }
  if (!Array.isArray(state.customActivities[type])) state.customActivities[type] = [];
  if (!Array.isArray(state.workoutActivities)) state.workoutActivities = [];
  if (!state.outdoor || typeof state.outdoor !== 'object') state.outdoor = { conditions: [] };
  if (!Array.isArray(state.outdoor.conditions)) state.outdoor.conditions = [];
  if (!state.addingCustom || typeof state.addingCustom !== 'object') state.addingCustom = {};

  const id = `custom-${type}-${now}`;
  state.customActivityLabels[id] = safeLabel;
  state.customActivities[type].push(id);

  if (type === 'workout') state.workoutActivities.push(id);
  else state.outdoor.conditions.push(id);

  addCustomSuggestedItem(state, safeLabel, type === 'workout' ? 'workout' : 'exposure', now);
  state.addingCustom[type] = false;
  return id;
}

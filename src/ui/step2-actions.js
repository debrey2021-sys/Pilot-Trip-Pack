import {
  toggleWorkoutActivity,
  toggleExposureConditionInState,
  startCustomActivityInState,
  cancelCustomActivityInState,
  saveCustomActivityInState
} from '../logic/step2-custom-activity.js';

export function registerStep2Actions({
  state,
  persistState,
  safeRenderPlanCards,
  getWeatherSignals,
  documentRef = document,
  windowRef = window,
  setTimeoutFn = setTimeout
}) {
  const persistAndRender = () => {
    persistState();
    safeRenderPlanCards();
  };

  windowRef.togglePlanCard = (id) => {
    state.planCardsOpen[id] = !state.planCardsOpen[id];
    persistAndRender();
  };

  windowRef.focusPlanSection = (id) => {
    const el = documentRef.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  windowRef.setPrimaryActivityMode = (mode) => {
    state.workout.planned = mode === 'workout' || mode === 'both';
    state.outdoor.planned = mode === 'outdoor' || mode === 'both';

    if (state.workout.planned && state.workout.sessions < 1) {
      state.workout.sessions = 1;
    }

    if (state.outdoor.planned && state.outdoor.conditions.length === 0) {
      const signals = getWeatherSignals();
      const defaults = [];
      if (signals.rain) defaults.push('rain');
      if (signals.cold) defaults.push('cold');
      if (signals.wind) defaults.push('wind');
      if (signals.hot) defaults.push('hot');
      if (signals.snow) defaults.push('snow');
      state.outdoor.conditions = defaults.length > 0 ? defaults : ['wind'];
    }

    persistAndRender();
  };

  windowRef.toggleStep2Advanced = () => {
    state.step2AdvancedOpen = !state.step2AdvancedOpen;
    persistAndRender();
  };

  windowRef.setCommutePlanned = (enabled) => {
    state.commute.planned = !!enabled;
    persistAndRender();
  };

  windowRef.handleCardKey = (event, id) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      windowRef.togglePlanCard(id);
    }
  };

  windowRef.togglePlanOptional = (id, enabled) => {
    if (id === 'workout') {
      state.workout.planned = enabled;
      if (enabled && state.workout.sessions < 1) state.workout.sessions = 1;
    }
    if (id === 'outdoor') state.outdoor.planned = enabled;
    if (id === 'commute') state.commute.planned = enabled;
    if (enabled) state.planCardsOpen[id] = true;
    persistAndRender();
  };

  windowRef.updateWorkoutSessions = (delta) => {
    const maxVal = 14;
    const next = Math.min(maxVal, Math.max(0, (state.workout.sessions || 0) + delta));
    state.workout.sessions = next;
    if (state.workout.planned && state.workout.sessions === 0) state.workout.sessions = 0;
    persistAndRender();
  };

  windowRef.setWorkoutRewear = (val) => {
    state.workout.rewear = val;
    persistAndRender();
  };

  windowRef.togglePlanActivity = (type, id) => {
    if (type !== 'workout') return;
    toggleWorkoutActivity(state, id);
    persistAndRender();
  };

  windowRef.setExposureLevel = (val) => {
    state.outdoor.exposureLevel = val;
    persistAndRender();
  };

  windowRef.toggleExposureCondition = (id) => {
    toggleExposureConditionInState(state, id);
    persistAndRender();
  };

  windowRef.toggleLaundry = (enabled) => {
    state.laundryEnabled = enabled;
    persistAndRender();
  };

  windowRef.setLaundryTiming = (val) => {
    state.laundryTiming = val;
    persistAndRender();
  };

  windowRef.setPackStyle = (val) => {
    state.packStyle = val;
    persistAndRender();
  };

  windowRef.updateCommuteDays = (which, delta) => {
    const maxVal = 2;
    if (which === 'before') {
      state.commute.beforeDays = Math.min(maxVal, Math.max(0, state.commute.beforeDays + delta));
    } else {
      state.commute.afterDays = Math.min(maxVal, Math.max(0, state.commute.afterDays + delta));
    }
    persistAndRender();
  };

  windowRef.toggleCommuteSleep = (label) => {
    const idx = state.commute.sleep.indexOf(label);
    if (idx > -1) state.commute.sleep.splice(idx, 1);
    else state.commute.sleep.push(label);
    persistAndRender();
  };

  windowRef.startCustomActivity = (type) => {
    startCustomActivityInState(state, type);
    persistAndRender();
    setTimeoutFn(() => documentRef.getElementById(`${type}-custom-input`)?.focus(), 50);
  };

  windowRef.cancelCustomActivity = (type) => {
    cancelCustomActivityInState(state, type);
    persistAndRender();
  };

  windowRef.saveCustomActivity = (type) => {
    const input = documentRef.getElementById(`${type}-custom-input`);
    if (!input) return;
    const label = input.value.trim();
    if (!label) return;
    saveCustomActivityInState(state, type, label);
    persistAndRender();
  };
}

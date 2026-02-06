export function getActivePlanModules(state) {
  return [
    state.workout.planned ? 'Workout' : '',
    state.outdoor.planned ? 'Outside' : '',
    state.commute.planned ? 'Commute' : ''
  ].filter(Boolean);
}

export function getWeatherFlagLabels(weather) {
  return [
    weather.rain ? 'Rain' : '',
    weather.cold ? 'Cold' : '',
    weather.wind ? 'Wind' : '',
    weather.hot ? 'Heat' : ''
  ].filter(Boolean);
}

export function renderStep2QuickInsights({
  packStyle,
  laundryEnabled,
  activeModules,
  workoutsLabel,
  commuteDays,
  weatherNote
}) {
  return `
    <button type="button" class="quickbar-card" onclick="focusPlanSection('step2-packing')">
      <div class="quickbar-label">Pack Strategy</div>
      <div class="quickbar-value">${packStyle} Pack</div>
      <div class="quickbar-note">Weight profile and baseline quantities</div>
    </button>
    <button type="button" class="quickbar-card" onclick="focusPlanSection('step2-activity')">
      <div class="quickbar-label">Activity Load</div>
      <div class="quickbar-value">${activeModules.length ? activeModules.join(' + ') : 'Base trip only'}</div>
      <div class="quickbar-note">${workoutsLabel}${commuteDays ? ` • +${commuteDays} commute day${commuteDays > 1 ? 's' : ''}` : ''}</div>
    </button>
    <button type="button" class="quickbar-card" onclick="focusPlanSection('step2-laundry')">
      <div class="quickbar-label">Laundry Plan</div>
      <div class="quickbar-value">${laundryEnabled ? 'On' : 'Off'}</div>
      <div class="quickbar-note">${weatherNote}</div>
    </button>
  `;
}

export function renderStep2PlanCardsShell({
  quickInsights,
  activityPanel,
  packingPanel,
  laundryPanel,
  commutePanel
}) {
  return `
    <div class="plans-quickbar">
      ${quickInsights}
    </div>
    ${activityPanel}
    ${packingPanel}
    ${laundryPanel}
    ${commutePanel}
  `;
}

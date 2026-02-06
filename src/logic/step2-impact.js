export function getWorkoutOutfitCount(planState) {
  const workout = planState?.workout || {};
  if (!workout.planned) return 0;

  const sessions = Math.max(0, workout.sessions || 0);
  if (sessions === 0) return 0;
  if (workout.rewear === 'Never') return sessions;
  if (workout.rewear === 'Always') return Math.max(1, Math.ceil(sessions * 0.5));
  return Math.max(1, Math.ceil(sessions * 0.75));
}

export function getWorkoutShoeSuggestion(planState) {
  const workout = planState?.workout || {};
  const activities = Array.isArray(planState?.workoutActivities) ? planState.workoutActivities : [];
  if (!workout.planned) return 'No workout footwear';

  let runScore = 0;
  let trainScore = 0;
  if (activities.includes('treadmill')) runScore += 3;
  if (activities.includes('weights')) trainScore += 3;
  if (activities.includes('spin')) trainScore += 2;
  if (activities.includes('row')) trainScore += 2;
  if (activities.includes('elliptical')) trainScore += 2;
  if (activities.includes('bands')) trainScore += 1;
  return runScore >= trainScore + 2 ? 'Running shoes suggested' : 'Training shoes suggested';
}

export function getExposureImpactItems(planState) {
  const outdoor = planState?.outdoor || {};
  const conditions = Array.isArray(outdoor.conditions) ? outdoor.conditions : [];
  const items = [];

  if (outdoor.exposureLevel === 'Minimal') items.push('Light layer only');
  if (outdoor.exposureLevel === 'Moderate') items.push('Standard layering');
  if (outdoor.exposureLevel === 'Heavy') items.push('Extra layers + spare socks');

  if (conditions.includes('rain')) items.push('Rain shell + waterproof pouch');
  if (conditions.includes('cold')) items.push('Warm layer + gloves');
  if (conditions.includes('wind')) items.push('Windbreaker');
  if (conditions.includes('hot')) items.push('Breathable tee + sun cap');
  if (conditions.includes('snow')) items.push('Insulated layer + traction');

  return items.length ? items : ['No special exposure gear'];
}

export function getPackMultipliers(planState) {
  const packStyle = planState?.packStyle;
  const laundryEnabled = !!planState?.laundryEnabled;
  const packMultiplier = packStyle === 'Light' ? 0.85 : packStyle === 'Extra' ? 1.15 : 1;
  const laundryFactor = laundryEnabled ? 0.85 : 1;
  const basics = Math.max(0.6, Math.min(1.3, packMultiplier * laundryFactor));
  return { packMultiplier, laundryFactor, basics };
}

export function getPackingImpactItems(planState) {
  const { basics } = getPackMultipliers(planState);
  return [
    `Basics multiplier: ${basics.toFixed(2)}x`,
    `Laundry: ${planState?.laundryEnabled ? 'Enabled' : 'None'}`,
    `Pack style: ${planState?.packStyle || 'Normal'}`
  ];
}

export function getCommuteImpactItems(planState) {
  const commute = planState?.commute || {};
  const before = Number(commute.beforeDays || 0);
  const after = Number(commute.afterDays || 0);
  const total = before + after;
  if (total === 0) return ['No buffer days applied'];
  return [
    `+${total} day${total === 1 ? '' : 's'} basics`,
    `+${Math.min(total, 2)} casual outfits`,
    'Adds comfort buffer items'
  ];
}

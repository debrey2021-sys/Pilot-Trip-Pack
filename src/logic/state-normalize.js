export function normalizeWizardState({
  incoming,
  base,
  version,
  allowedSteps,
  createBriefId
}) {
  const next = { ...base };
  const clean = incoming && typeof incoming === 'object' ? { ...incoming } : {};

  // Drop deprecated or unknown keys kept for legacy compatibility.
  delete clean.specialEvents;

  Object.keys(base).forEach((key) => {
    if (Object.prototype.hasOwnProperty.call(clean, key) && clean[key] !== undefined) {
      next[key] = clean[key];
    }
  });

  next.workout = { ...base.workout, ...(clean.workout || {}) };
  next.outdoor = { ...base.outdoor, ...(clean.outdoor || {}) };
  next.commute = { ...base.commute, ...(clean.commute || {}) };
  next.customActivities = { ...base.customActivities, ...(clean.customActivities || {}) };
  next.customActivityLabels = { ...base.customActivityLabels, ...(clean.customActivityLabels || {}) };
  next.addingCustom = { ...base.addingCustom, ...(clean.addingCustom || {}) };
  next.planCardsOpen = { ...base.planCardsOpen, ...(clean.planCardsOpen || {}) };
  next.packCatsOpen = { ...(clean.packCatsOpen || {}) };
  next.packGroupOpen = { ...(clean.packGroupOpen || {}) };
  next.clothingPlan = { ...base.clothingPlan, ...(clean.clothingPlan || {}) };
  next.summaryCounts = { ...base.summaryCounts, ...(clean.summaryCounts || {}) };

  // Legacy compatibility
  if (clean.isWorkoutPlanned !== undefined || clean.workoutSessions !== undefined) {
    next.workout.planned = !!clean.isWorkoutPlanned;
    next.workout.sessions = Math.max(0, clean.workoutSessions || next.workout.sessions || 1);
  }
  if (clean.isOutdoorPlanned !== undefined || clean.outdoorDays !== undefined) {
    next.outdoor.planned = !!clean.isOutdoorPlanned;
    next.outdoor.exposureLevel = next.outdoor.exposureLevel || 'Moderate';
  }

  // Defaults for newer fields
  if (!next.workout.rewear) next.workout.rewear = 'Sometimes';
  if (!next.outdoor.exposureLevel) next.outdoor.exposureLevel = 'Moderate';
  if (!next.packStyle) next.packStyle = 'Normal';
  if (next.laundryEnabled === undefined) next.laundryEnabled = false;
  if (next.step2AdvancedOpen === undefined) next.step2AdvancedOpen = false;
  if (next.commute.beforeDays === undefined) next.commute.beforeDays = 0;
  if (next.commute.afterDays === undefined) next.commute.afterDays = 0;
  if (next.configureSearchTerm === undefined) next.configureSearchTerm = '';

  // Safety for arrays
  if (!Array.isArray(next.workoutActivities)) next.workoutActivities = [];
  if (!Array.isArray(next.customItems)) next.customItems = [];
  if (!Array.isArray(next.customSuggestedItems)) next.customSuggestedItems = [];
  if (!Array.isArray(next.outdoor.conditions)) next.outdoor.conditions = [];
  if (!Array.isArray(next.commute.sleep)) next.commute.sleep = [];
  if (!Array.isArray(next.criticalItems)) next.criticalItems = [];
  if (!Array.isArray(next.addOnsSuggestions)) next.addOnsSuggestions = [];
  if (!next.packCatsOpen || typeof next.packCatsOpen !== 'object') next.packCatsOpen = {};
  if (!next.packGroupOpen || typeof next.packGroupOpen !== 'object') next.packGroupOpen = {};
  if (!next.step3ShowAllByCat || typeof next.step3ShowAllByCat !== 'object') next.step3ShowAllByCat = {};
  if (!next.reviewSectionsOpen || typeof next.reviewSectionsOpen !== 'object') next.reviewSectionsOpen = {};

  // Step safety
  if (!allowedSteps.includes(next.step)) next.step = 1;
  if (![1, 2, 3, 4, 5].includes(next.configureStep)) next.configureStep = 1;

  // Version + identity
  next.wizardStateVersion = version;
  if (!next.briefId) next.briefId = createBriefId();
  if (next.lastSavedAt === undefined) next.lastSavedAt = null;

  return next;
}

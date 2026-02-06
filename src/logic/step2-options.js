function mapCustomOptions(ids, labels, extra = {}) {
  const list = Array.isArray(ids) ? ids : [];
  const labelMap = labels && typeof labels === 'object' ? labels : {};
  return list.map((id) => ({
    id,
    label: labelMap[id] || 'Custom',
    ...extra
  }));
}

export function getActivityOptions(type, { workoutOptions, state }) {
  const base = type === 'workout' ? (Array.isArray(workoutOptions) ? workoutOptions : []) : [];
  const customIds = state?.customActivities?.[type] || [];
  const custom = mapCustomOptions(customIds, state?.customActivityLabels, { sub: '', icon: 'plus' });
  return [...base, ...custom];
}

export function getExposureOptions({ exposureConditions, state }) {
  const base = Array.isArray(exposureConditions) ? exposureConditions : [];
  const customIds = state?.customActivities?.outdoor || [];
  const custom = mapCustomOptions(customIds, state?.customActivityLabels);
  return [...base, ...custom];
}

export function getExposureConditionLabels(state, exposureOptions) {
  const conditions = state?.outdoor?.conditions || [];
  return conditions.map((id) => exposureOptions.find((opt) => opt.id === id)?.label || 'Custom');
}

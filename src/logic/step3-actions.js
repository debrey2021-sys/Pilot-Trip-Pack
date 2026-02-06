export function packIncludedByCategory(state, fullList, category) {
  let changed = 0;
  fullList
    .filter((item) => item.category === category && state.gear[item.id])
    .forEach((item) => {
      if (!state.packedItems[item.id]) {
        state.packedItems[item.id] = true;
        changed += 1;
      }
    });
  return changed;
}

export function packAllCriticalIncluded(state, fullList) {
  let changed = 0;
  fullList
    .filter((item) => item.isCritical && state.gear[item.id])
    .forEach((item) => {
      if (!state.packedItems[item.id]) {
        state.packedItems[item.id] = true;
        changed += 1;
      }
    });
  return changed;
}

export function includeAllMissing(state, fullList) {
  let changed = 0;
  fullList
    .filter((item) => !state.gear[item.id])
    .forEach((item) => {
      state.gear[item.id] = true;
      changed += 1;
    });
  return changed;
}

export function bulkSetCategoryIncluded(state, fullList, category, includeValue) {
  let changed = 0;
  fullList
    .filter((item) => item.category === category)
    .forEach((item) => {
      if (!!state.gear[item.id] !== !!includeValue) {
        state.gear[item.id] = !!includeValue;
        changed += 1;
      }
    });
  return changed;
}

export function includeAllCritical(state, fullList) {
  let changed = 0;
  fullList
    .filter((item) => item.isCritical)
    .forEach((item) => {
      if (!state.gear[item.id]) {
        state.gear[item.id] = true;
        changed += 1;
      }
    });
  return changed;
}

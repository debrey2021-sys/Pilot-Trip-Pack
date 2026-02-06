export function migrateLegacyGearState(state) {
  if (!state || typeof state !== 'object') return;

  if (state.gearQuantities?.['c-uniform-sets']) {
    state.gearQuantities['c-uniform-pants'] = state.gearQuantities['c-uniform-sets'];
    state.gearUserAdjusted['c-uniform-pants'] = state.gearUserAdjusted['c-uniform-sets'];
    if (state.gear['c-uniform-sets']) state.gear['c-uniform-pants'] = true;
    delete state.gearQuantities['c-uniform-sets'];
    delete state.gearUserAdjusted['c-uniform-sets'];
    delete state.gear['c-uniform-sets'];
  }

  if (state.gearQuantities?.['c-gym-clothes']) {
    const qty = state.gearQuantities['c-gym-clothes'];
    ['c-gym-shirt', 'c-gym-shorts', 'c-gym-underwear'].forEach((key) => {
      if (!state.gearUserAdjusted[key]) {
        state.gearQuantities[key] = qty;
        state.gearUserAdjusted[key] = true;
        if (state.gear['c-gym-clothes']) state.gear[key] = true;
      }
    });
    delete state.gearQuantities['c-gym-clothes'];
    delete state.gearUserAdjusted['c-gym-clothes'];
    delete state.gear['c-gym-clothes'];
  }

  if (state.gear?.['c-rain'] !== undefined) {
    state.gear['c-rain-shell'] = state.gear['c-rain'];
    delete state.gear['c-rain'];
  }
  if (state.gear?.['c-warm'] !== undefined) {
    state.gear['c-warm-layer'] = state.gear['c-warm'];
    delete state.gear['c-warm'];
  }
  if (state.gear?.['c-wind'] !== undefined) {
    state.gear['c-wind-shell'] = state.gear['c-wind'];
    delete state.gear['c-wind'];
  }

  if (state.gear?.['Tie (Optional)'] !== undefined) {
    state.gear.Tie = state.gear['Tie (Optional)'];
    delete state.gear['Tie (Optional)'];
  }
  if (state.packedItems?.['Tie (Optional)'] !== undefined) {
    state.packedItems.Tie = state.packedItems['Tie (Optional)'];
    delete state.packedItems['Tie (Optional)'];
  }
}

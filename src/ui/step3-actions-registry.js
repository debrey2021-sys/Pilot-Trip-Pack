export function registerStep3Actions({
  state,
  persistState,
  renderStep3,
  renderChecklistCategories,
  renderSidebar,
  getFullGearList,
  getConfigureSteps,
  buildPackPlan,
  getStep3Categories,
  ensureAddOnItemExists,
  resolveItemMetaById,
  packIncludedByCategory,
  packAllCriticalIncluded,
  includeAllMissing,
  bulkSetCategoryIncluded,
  includeAllCritical,
  PACK_ITEM_DEFS,
  GEAR_DATA,
  getWorkoutOutfitCount,
  documentRef = document,
  windowRef = window,
  confirmFn = (msg) => confirm(msg),
  nowFn = () => Date.now(),
  setTimeoutFn = setTimeout
}) {
  windowRef.setFilter = (mode) => {
    state.filterMode = mode;
    renderStep3();
    persistState();
  };

  windowRef.setStep3Tab = (tab) => {
    state.step3Tab = tab;
    if (tab === 'pack') {
      state.filterMode = 'missing';
      state.showPacked = false;
      state.packCatsOpen = {};
      state.packGroupOpen = {};
      state.packViewInit = true;
    }
    renderStep3();
    persistState();
  };

  windowRef.setConfigureStep = (step) => {
    const maxStep = getConfigureSteps(getFullGearList()).length;
    state.configureStep = Math.max(1, Math.min(maxStep, step));
    renderStep3();
    persistState();
  };

  windowRef.nextConfigureStep = () => {
    const maxStep = getConfigureSteps(getFullGearList()).length;
    if (state.configureStep < maxStep) state.configureStep += 1;
    renderStep3();
    persistState();
  };

  windowRef.prevConfigureStep = () => {
    if (state.configureStep > 1) state.configureStep -= 1;
    renderStep3();
    persistState();
  };

  windowRef.applyRecommendedClothing = () => {
    const plan = buildPackPlan(state);
    const recommended = plan.clothingItems || [];
    const quantities = plan.quantitiesById || {};
    recommended.forEach((id) => {
      state.gear[id] = true;
      if (PACK_ITEM_DEFS[id]?.countable) {
        state.gearQuantities[id] = quantities[id] !== undefined ? quantities[id] : (state.gearQuantities[id] || 1);
        state.gearUserAdjusted[id] = false;
      }
    });
    state.clothingPlan = { recommended, applied: true };
    renderStep3();
    persistState();
  };

  windowRef.resetClothingPlan = () => {
    const plan = buildPackPlan(state);
    const recommended = plan.clothingItems || [];
    const quantities = plan.quantitiesById || {};
    Object.keys(PACK_ITEM_DEFS).forEach((id) => {
      if (PACK_ITEM_DEFS[id].category !== 'Clothing') return;
      if (!state.gearUserAdjusted[id]) {
        state.gear[id] = false;
        if (PACK_ITEM_DEFS[id].countable) {
          state.gearQuantities[id] = quantities[id] !== undefined ? quantities[id] : 1;
        }
      }
    });
    state.clothingPlan = { recommended, applied: false };
    renderStep3();
    persistState();
  };

  windowRef.addAddOnItem = (id) => {
    const fullList = getFullGearList();
    ensureAddOnItemExists(id, fullList);
    const meta = resolveItemMetaById(id, fullList) || PACK_ITEM_DEFS[id];
    if (meta?.countable && state.gearQuantities[id] === undefined) {
      state.gearQuantities[id] = 1;
    }
    state.gear[id] = true;
    const found = (state.addOnsSuggestions || []).find((s) => s.id === id);
    if (found) found.added = true;
    renderStep3();
    persistState();
  };

  windowRef.addCustomAddOn = () => {
    const input = documentRef.getElementById('addonCustomInput');
    const name = (input?.value || '').trim();
    if (!name) return;
    const id = `custom-addon-${nowFn()}`;
    state.customItems.push({ id, label: name, category: 'Misc', isCritical: false });
    state.gear[id] = true;
    if (input) input.value = '';
    renderStep3();
    persistState();
  };

  windowRef.openPackChecklist = () => {
    state.step3Tab = 'pack';
    state.filterMode = 'missing';
    state.showPacked = false;
    state.packCatsOpen = {};
    state.packGroupOpen = {};
    state.packViewInit = true;
    renderStep3();
    persistState();
  };

  windowRef.updateConfigureSearch = (value) => {
    state.configureSearchTerm = (value || '').toLowerCase();
    renderStep3();
    persistState();
  };

  windowRef.toggleShowAllForCategory = (key) => {
    state.step3ShowAllByCat[key] = !state.step3ShowAllByCat[key];
    renderStep3();
    persistState();
  };

  windowRef.addRecommendedForCategory = (key) => {
    const fullList = getFullGearList();
    const steps = getConfigureSteps(fullList);
    const current = steps.find((s) => s.key === key);
    if (!current) return;
    (current.recommendedIds || []).forEach((id) => {
      state.gear[id] = true;
      if (PACK_ITEM_DEFS[id]?.countable && state.gearQuantities[id] === undefined) {
        const plan = buildPackPlan(state);
        state.gearQuantities[id] = plan.quantitiesById?.[id] ?? 1;
      }
    });
    renderStep3();
    persistState();
  };

  windowRef.toggleReviewSection = (cat) => {
    state.reviewSectionsOpen[cat] = !state.reviewSectionsOpen[cat];
    renderStep3();
    persistState();
  };

  windowRef.toggleShowPacked = () => {
    state.showPacked = !state.showPacked;
    const cats = getStep3Categories(getFullGearList());
    cats.forEach((cat) => {
      state.packGroupOpen[cat] = state.showPacked;
    });
    renderStep3();
    persistState();
  };

  windowRef.updateStep3SidebarOpen = (el) => {
    state.step3SidebarOpen = !!el?.open;
    persistState();
  };

  windowRef.updateQty = (id, delta) => {
    const current = state.gearQuantities[id] || 1;
    const newVal = Math.max(0, Math.min(20, current + delta));
    state.gearQuantities[id] = newVal;
    state.gearUserAdjusted[id] = true;
    renderStep3();
    persistState();
  };

  windowRef.toggleCatStep3 = (cat, mode = 'configure') => {
    if (mode === 'pack') state.packCatsOpen[cat] = !state.packCatsOpen[cat];
    else state.gearCatsOpen[cat] = !state.gearCatsOpen[cat];
    renderChecklistCategories(state.step3Tab);
    persistState();
  };

  windowRef.toggleGearStep3 = (id) => {
    state.gear[id] = !state.gear[id];
    renderStep3();
    persistState();
  };

  windowRef.togglePackedStep3 = (id) => {
    if (!state.gear[id]) return;
    state.packedItems[id] = !state.packedItems[id];
    renderStep3();
    persistState();
  };

  windowRef.togglePackGroup = (cat) => {
    state.packGroupOpen[cat] = !state.packGroupOpen[cat];
    renderChecklistCategories(state.step3Tab);
    persistState();
  };

  windowRef.packAllCategoryStep3 = (cat) => {
    const fullList = getFullGearList();
    packIncludedByCategory(state, fullList, cat);
    renderStep3();
    persistState();
  };

  windowRef.packAllCriticalStep3 = () => {
    const fullList = getFullGearList();
    if (!confirmFn('Mark all critical included items as packed?')) return;
    packAllCriticalIncluded(state, fullList);
    renderStep3();
    persistState();
  };

  windowRef.bringAllMissingItems = () => {
    const fullList = getFullGearList();
    if (!confirmFn('Include all items not currently in your Bring list?')) return;
    includeAllMissing(state, fullList);
    renderStep3();
    persistState();
  };

  windowRef.toggleSidebarMoreActions = () => {
    state.step3MoreActionsOpen = !state.step3MoreActionsOpen;
    renderSidebar();
    persistState();
  };

  windowRef.bulkToggleStep3 = (cat, val) => {
    const fullList = getFullGearList();
    bulkSetCategoryIncluded(state, fullList, cat, val);
    renderStep3();
    persistState();
  };

  windowRef.checkAllCritical = () => {
    const fullList = getFullGearList();
    includeAllCritical(state, fullList);
    renderStep3();
    persistState();
  };

  windowRef.addSuggestion = (item) => {
    if (!GEAR_DATA.Misc.includes(item)) {
      GEAR_DATA.Misc.push(item);
    }
    state.gear[item] = true;
    renderStep3();
    persistState();
  };

  windowRef.applySuggestion = (type, id, qty) => {
    if (type === 'fix') {
      state.gearQuantities[id] = qty;
      state.gearUserAdjusted[id] = true;
      if (state.gear[id] === undefined) state.gear[id] = true;
    } else if (type === 'add') {
      state.gear[id] = true;
      if (qty) state.gearQuantities[id] = qty;
    } else if (type === 'add-kit') {
      const sets = Math.max(1, getWorkoutOutfitCount(state));
      ['c-gym-shirt', 'c-gym-shorts', 'c-gym-underwear'].forEach((k) => {
        state.gear[k] = true;
        state.gearQuantities[k] = sets;
        state.gearUserAdjusted[k] = true;
      });
    }
    renderStep3();
    persistState();
  };

  windowRef.goBackFromStep3 = () => {
    windowRef.wizardController?.prevStep?.();
  };

  windowRef.startAddItem = (cat) => {
    state.addingItemTo = cat;
    renderStep3();
    setTimeoutFn(() => documentRef.getElementById('newItemName')?.focus(), 50);
    persistState();
  };

  windowRef.cancelAddItem = () => {
    state.addingItemTo = null;
    renderStep3();
    persistState();
  };

  windowRef.saveNewItem = () => {
    const name = documentRef.getElementById('newItemName')?.value.trim();
    const crit = !!documentRef.getElementById('newItemCrit')?.checked;
    if (!name) return;
    const id = `custom-${nowFn()}`;
    state.customItems.push({
      id,
      label: name,
      category: state.addingItemTo,
      isCritical: crit
    });
    state.gear[id] = true;
    state.addingItemTo = null;
    renderStep3();
    persistState();
  };

  windowRef.deleteCustomItem = (id) => {
    if (!confirmFn('Remove this item?')) return;
    state.customItems = state.customItems.filter((item) => item.id !== id);
    delete state.gear[id];
    renderStep3();
    persistState();
  };
}

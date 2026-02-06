export function createWizardController({
  state,
  allowedSteps,
  validateStep,
  clearValidationBanner,
  updateUI,
  handleStepEnter,
  scrollToTool,
  getConfigureSteps,
  getFullGearList,
  renderStep3,
  persistState,
  generateSummary,
  resetToDefaults,
  ensureGearDefaults,
  setTripLengthInputValue,
  regenerateOvernights,
  renderOvernights,
  safeRenderPlanCards,
  persistStateImmediate,
  loadState,
  applyStateSnapshot,
  setHasSavedState,
  normalizeWizardState
}) {
  function goToStep(stepId, options = {}) {
    clearValidationBanner();
    const target = allowedSteps.includes(stepId) ? stepId : 1;
    state.step = target;
    updateUI();
    handleStepEnter(target);
    if (options.scroll !== false) scrollToTool();
  }

  function resetPackTabState() {
    state.step3Tab = 'pack';
    state.filterMode = 'missing';
    state.showPacked = false;
    state.packCatsOpen = {};
    state.packGroupOpen = {};
    state.packViewInit = true;
  }

  function nextStep() {
    if (state.step >= 4) return;
    if (!validateStep(state.step)) return;
    if (state.step === 3) {
      const totalConfigureSteps = getConfigureSteps(getFullGearList()).length;
      if (state.step3Tab === 'configure') {
        if (state.configureStep < totalConfigureSteps) {
          state.configureStep += 1;
          renderStep3();
          persistState();
          return;
        }
        resetPackTabState();
        renderStep3();
        persistState();
        return;
      }
      if (state.step3Tab === 'pack') {
        state.step3Tab = 'review';
        renderStep3();
        persistState();
        return;
      }
      if (state.step3Tab === 'review') {
        generateSummary();
        return;
      }
    }
    goToStep(state.step + 1);
  }

  function prevStep() {
    if (state.step === 3) {
      const totalConfigureSteps = getConfigureSteps(getFullGearList()).length;
      if (state.step3Tab === 'review') {
        state.step3Tab = 'pack';
        renderStep3();
        persistState();
        return;
      }
      if (state.step3Tab === 'pack') {
        state.step3Tab = 'configure';
        state.configureStep = Math.min(state.configureStep || 1, totalConfigureSteps);
        renderStep3();
        persistState();
        return;
      }
      if (state.step3Tab === 'configure') {
        if (state.configureStep > 1) {
          state.configureStep -= 1;
          renderStep3();
          persistState();
          return;
        }
        goToStep(2, { scroll: false });
        return;
      }
    }
    goToStep(state.step - 1, { scroll: false });
  }

  function startNewBrief() {
    resetToDefaults();
    clearValidationBanner();
    state.step = 1;
    ensureGearDefaults();
    setTripLengthInputValue(state.tripLength);
    regenerateOvernights(state.tripLength);
    safeRenderPlanCards();
    state.lastSavedAt = new Date().toISOString();
    persistStateImmediate();
    goToStep(1);
  }

  function resumeBrief() {
    const result = loadState();
    if (!result.hasSavedState) return false;
    applyStateSnapshot(result.state);
    setHasSavedState(true);
    ensureGearDefaults();
    setTripLengthInputValue(state.tripLength);
    if (state.overnights.length === 0) regenerateOvernights(state.tripLength);
    else renderOvernights();
    updateUI();
    handleStepEnter(state.step);
    scrollToTool();
    return true;
  }

  return {
    startNewBrief,
    resumeBrief,
    goToStep,
    nextStep,
    prevStep,
    resetToDefaults,
    normalizeWizardState
  };
}

import { validateStepState } from './logic/validation.js';
import { normalizeWizardState as normalizeWizardStateBase } from './logic/state-normalize.js';
import { migrateLegacyGearState } from './logic/gear-migrations.js';
import { createWeatherService } from './services/weather.js';
import { loadAirportData } from './services/airports.js';
import { createStep3Helpers } from './logic/step3-helpers.js';
import { calculateWeatherSignals } from './logic/weather-signals.js';
import { buildWeatherNotices, getWeatherQuickbarNote } from './logic/weather-feedback.js';
import {
  getISODate as getISODateByOffset,
  createOvernightsForTripLength,
  appendOvernight,
  removeOvernightAtIndex,
  setOvernightCodeAtIndex
} from './logic/overnights.js';
import {
  getWorkoutOutfitCount,
  getWorkoutShoeSuggestion,
  getExposureImpactItems,
  getPackMultipliers,
  getPackingImpactItems,
  getCommuteImpactItems
} from './logic/step2-impact.js';
import {
  getActivityOptions as getActivityOptionsBase,
  getExposureOptions as getExposureOptionsBase,
  getExposureConditionLabels as getExposureConditionLabelsBase
} from './logic/step2-options.js';
import {
  packIncludedByCategory,
  packAllCriticalIncluded,
  includeAllMissing,
  bulkSetCategoryIncluded,
  includeAllCritical
} from './logic/step3-actions.js';
import { createSummaryRenderer } from './ui/summary.js';
import { renderLayoverWeatherCard } from './ui/weather-cards.js';
import {
  renderOvernightRow,
  getAirportAutocompleteMatches,
  renderAirportAutocomplete
} from './ui/overnights.js';
import { createOvernightsController } from './ui/overnights-controller.js';
import { createWizardController } from './ui/wizard-controller.js';
import {
  getActivePlanModules,
  getWeatherFlagLabels,
  renderStep2QuickInsights,
  renderStep2PlanCardsShell
} from './ui/step2-plan-cards.js';
import { registerStep1Actions } from './ui/step1-actions.js';
import {
  getPrimaryActivityMode,
  renderStep2AdvancedExposurePanel as renderStep2AdvancedExposurePanelUi,
  renderStep2ActivityPanel as renderStep2ActivityPanelUi,
  renderStep2PackingPanel as renderStep2PackingPanelUi,
  renderStep2LaundryPanel as renderStep2LaundryPanelUi,
  renderStep2CommutePanel as renderStep2CommutePanelUi
} from './ui/step2-panels.js';
import { renderWizardCard, renderImpactPreview } from './ui/plan-cards.js';
import { registerStep2Actions } from './ui/step2-actions.js';
import { registerStep3Actions } from './ui/step3-actions-registry.js';

  // --- SCROLL HELPER ---
  window.scrollToTool = function() {
    const el = document.getElementById('tool-mount');
    const offset = 80;
    const bodyRect = document.body.getBoundingClientRect().top;
    const elementRect = el.getBoundingClientRect().top;
    const elementPosition = elementRect - bodyRect;
    const offsetPosition = elementPosition - offset;

    window.scrollTo({
      top: offsetPosition,
      behavior: "smooth"
    });
  };

  // --- GLOBAL PRINT TRIGGER ---
  window.triggerPrint = function() {
    window.print();
  };

  // --- ICON MAP ---
  const SVG_DEFS = {
     laptop: '<rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>',
     ipad: '<rect x="4" y="2" width="16" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
     plug: '<path d="M6 7v6a5 5 0 0 0 5 5h2a5 5 0 0 0 5-5V7"/><path d="M6 7h12"/><line x1="9" y1="3" x2="9" y2="7"/><line x1="15" y1="3" x2="15" y2="7"/>',
     toiletries: '<path d="M7 12c-1.1 0-2 .9-2 2v6h14v-6c0-1.1-.9-2-2-2h-1"/><path d="M10 12V6c0-2.2 1.8-4 4-4s4 1.8 4 4v6"/>',
     passport: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
     misc: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
     chevron: '<polyline points="6 9 12 15 18 9"/>',
     walk: '<path d="M13 4v6m-4-6v6m-4 6h14m-14 4h14m-7-14a4 4 0 1 1 0-8 4 4 0 0 1 0 8z" style="display:none"/><circle cx="12" cy="5" r="2"/><path d="M10 22v-6l-2-3l1-4l3 1l3-1l1 4l-2 3v6"/>',
     run: '<path d="M4 16l4-2l2 4h4l2-2"/><path d="M14 10l-2-2l-3 1l-1 4"/><circle cx="16" cy="6" r="2"/>',
     park: '<path d="M8 18v-7.5c0-1.5 1.5-2.5 3-1.5l1 1l1-1c1.5-1 3 0 3 1.5V18"/><path d="M4 18h16"/><path d="M12 5v4"/>',
     camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
     bike: '<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h2"/><path d="M9 17.5l2-8"/>',
     plane: '<path d="M2 12h20"/><path d="M13 2l9 10-9 10"/><path d="M13 2v20"/>',
     beach: '<path d="M5 20h14"/><path d="M2 20h20"/><path d="M12 4v16"/><path d="M4 8l16 8"/><path d="M20 8l-16 8"/>',
     weights: '<path d="M6 5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H6z"/><path d="M16 5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2z"/><path d="M10 12h4"/>',
     row: '<path d="M12 2a4 4 0 0 1 4 4v2H8V6a4 4 0 0 1 4-4z"/><path d="M22 13l-4-3l-4 3v5h8z"/><path d="M2 13l4-3l4 3v5H2z"/><path d="M12 18v4"/>',
     elliptical: '<path d="M12 12v6"/><circle cx="12" cy="5" r="3"/><path d="M6 21h12"/><path d="M18 21l-2-9"/><path d="M6 21l2-9"/>',
     yoga: '<circle cx="12" cy="4" r="2"/><path d="M4 20h16"/><path d="M12 20V8l-4 5"/><path d="M12 8l4 5"/>',
     bands: '<path d="M4 8h16"/><path d="M4 12h16"/><path d="M4 16h16"/><path d="M2 6v12h2V6z"/><path d="M20 6v12h2V6z"/>',
     shirt: '<path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/>',
     socks: '<path d="M12 22a4 4 0 0 0 4-4V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a4 4 0 0 0 4 4h4z"/>',
     foot: '<path d="M4 16l4-2l2 4h4l2-2"/><path d="M14 10l-2-2l-3 1l-1 4"/>', 
     moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
     file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>',
     pulse: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
     radio: '<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.2 19.1 19.1"/>',
     umbrella: '<path d="M12 2v20"/><path d="M19 12a7 7 0 0 0-7-7a7 7 0 0 0-7 7z"/><path d="M19 12H5"/>',
     thermometer: '<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/>',
     wind: '<path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/>',
     plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
     trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
     headphone: '<path d="M3 14v-3a9 9 0 0 1 18 0v3"/><path d="M2 19h3a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H2v7z"/><path d="M22 19h-3a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3v7z"/>',
     pants: '<path d="M17 2H7a2 2 0 0 0-2 2v18h4v-7h6v7h4V4a2 2 0 0 0-2-2z"/>',
     shorts: '<path d="M17 2H7a2 2 0 0 0-2 2v11h4v-3h6v3h4V4a2 2 0 0 0-2-2z"/>',
     belt: '<rect x="2" y="10" width="20" height="4" rx="1"/><line x1="18" y1="10" x2="18" y2="14"/><line x1="6" y1="10" x2="6" y2="14"/>',
     tie: '<path d="M12 2l-2 3 2 3 2-3z"/><path d="M12 8l-3 3-1 9 4 2 4-2-1-9z"/>',
     towel: '<rect x="4" y="3" width="16" height="18" rx="2"/>',
     bottle: '<path d="M9 10a3 3 0 1 0 6 0"/><path d="M12 2v8"/><path d="M12 10v12"/>',
     droplet: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>'
  };

  function getIcon(name) {
    const n = name.toLowerCase();
    let path = SVG_DEFS.misc;
    if (n.includes('laptop')) path = SVG_DEFS.laptop;
    else if (n.includes('ipad') || n.includes('efb')) path = SVG_DEFS.ipad;
    else if (n.includes('charger') || n.includes('battery')) path = SVG_DEFS.plug;
    else if (n.includes('toothbrush') || n.includes('razor')) path = SVG_DEFS.toiletries;
    else if (n.includes('passport') || n.includes('id')) path = SVG_DEFS.passport;
    else if (n.includes('license')) path = SVG_DEFS.file;
    else if (n.includes('medical')) path = SVG_DEFS.pulse;
    else if (n.includes('radio')) path = SVG_DEFS.radio;
    else if (n.includes('walk')) path = SVG_DEFS.walk;
    else if (n.includes('run') || n.includes('treadmill')) path = SVG_DEFS.run;
    else if (n.includes('park')) path = SVG_DEFS.park;
    else if (n.includes('photos')) path = SVG_DEFS.camera;
    else if (n.includes('bike')) path = SVG_DEFS.bike;
    else if (n.includes('spotting')) path = SVG_DEFS.plane;
    else if (n.includes('beach') || n.includes('swim') || n.includes('suit')) path = SVG_DEFS.beach;
    else if (n.includes('weights')) path = SVG_DEFS.weights;
    else if (n.includes('row')) path = SVG_DEFS.row;
    else if (n.includes('elliptical')) path = SVG_DEFS.elliptical;
    else if (n.includes('yoga') || n.includes('mat')) path = SVG_DEFS.yoga;
    else if (n.includes('bands')) path = SVG_DEFS.bands;
    else if (n.includes('shirt') || n.includes('casual') || n.includes('outfit')) path = SVG_DEFS.shirt;
    else if (n.includes('pant') || n.includes('uniform')) path = SVG_DEFS.pants;
    else if (n.includes('short')) path = SVG_DEFS.shorts;
    else if (n.includes('sock') || n.includes('underwear')) path = SVG_DEFS.socks;
    else if (n.includes('shoe')) path = SVG_DEFS.foot;
    else if (n.includes('sleep') || n.includes('mask')) path = SVG_DEFS.moon;
    else if (n.includes('rain')) path = SVG_DEFS.umbrella;
    else if (n.includes('warm') || n.includes('layer') || n.includes('jacket') || n.includes('coat')) path = SVG_DEFS.thermometer;
    else if (n.includes('wind')) path = SVG_DEFS.wind;
    else if (n.includes('headphone')) path = SVG_DEFS.headphone;
    else if (n.includes('belt')) path = SVG_DEFS.belt;
    else if (n.includes('tie')) path = SVG_DEFS.tie;
    else if (n.includes('towel')) path = SVG_DEFS.towel;
    else if (n.includes('wash') || n.includes('bottle')) path = SVG_DEFS.bottle;
    else if (n.includes('cream') || n.includes('moist')) path = SVG_DEFS.droplet;
    
    return `<svg class="icon-svg-sm" viewBox="0 0 24 24">${path}</svg>`;
  }

  // --- DATA ---
  const GEAR_DATA = {
    'Tech & EFB': ['Laptop', 'iPad / EFB', 'Phone charger', 'Laptop charger', 'Headphones', 'Extra battery pack'],
    'Flight Gear': ['ID / Passport', 'Pilot license', 'Medical certificate', 'FCC Radio License', 'Belt', 'Tie', 'Company iPad charger', 'Extra pens', 'Sunglasses', 'Flashlight'],
    'Toiletries': ['Toothbrush', 'Toothpaste', 'Deodorant', 'Razor', 'Face wash', 'Moisturizer', 'Travel shampoo'],
    'Misc': ['Snacks', 'Reusable water bottle', 'Sleep mask / earplugs', 'Vitamins']
  };

  const CRITICAL_ITEMS = [
    'iPad / EFB', 'Laptop', 'ID / Passport', 'Pilot license', 'Medical certificate', 'FCC Radio License', 'Company iPad charger', 'Flashlight', 'Belt', 'Tie'
  ];

  const WORKOUT_OPTS = [
    { id: 'treadmill', label: 'Treadmill / Run', sub: 'Cardio staple', icon: 'treadmill' },
    { id: 'weights', label: 'Weights / Strength', sub: 'Full-body strength', icon: 'weights' },
    { id: 'spin', label: 'Peloton / Spin Bike', sub: 'High-intensity ride', icon: 'bike' },
    { id: 'row', label: 'Row Machine', sub: 'Fast full-body cardio', icon: 'row' },
    { id: 'elliptical', label: 'Elliptical', sub: 'Low impact cardio', icon: 'elliptical' },
    { id: 'yoga', label: 'Stretch / Mobility / Yoga', sub: 'Recovery + flexibility', icon: 'yoga' },
    { id: 'swim', label: 'Swim', sub: 'If hotel has pool', icon: 'swim' },
    { id: 'bands', label: 'Resistance Bands', sub: 'Lightweight, easy', icon: 'bands' }
  ];

  const EXPOSURE_CONDITIONS = [
    { id: 'rain', label: 'Rain likely' },
    { id: 'cold', label: 'Cold mornings' },
    { id: 'wind', label: 'Windy' },
    { id: 'hot', label: 'Hot afternoons' },
    { id: 'snow', label: 'Snow / ice' }
  ];

  const COMMUTE_SLEEP_OPTIONS = [
    'Hotel',
    'Crashpad',
    'Airport lounge',
    'Crew house'
  ];

  let AIRPORTS = []; // Will fetch
  let AIRPORT_MAP = {};

  // --- STATE ---
  const STATE_STORAGE_KEY = 'pilotTripPackState';
  const WIZARD_STATE_VERSION = 2;
  const PERSIST_DEBOUNCE_MS = 300;
  const ALLOWED_STEPS = [1, 2, 3, 4];

  const DEFAULT_STATE = {
    wizardStateVersion: WIZARD_STATE_VERSION,
    briefId: '',
    lastSavedAt: null,
    step: 1,
    tripLength: 3,
    overnights: [],
    workout: { planned: false, sessions: 1, rewear: 'Sometimes' },
    outdoor: { planned: false, exposureLevel: 'Moderate', conditions: [], conditionsInitialized: false },
    commute: { planned: false, beforeDays: 0, afterDays: 0, sleep: [] },
    gear: {}, // itemID -> boolean (Configured to bring)
    packedItems: {}, // itemID -> boolean (Actually checked in box)
    packingMode: false,
    gearQuantities: {}, // itemID -> number
    gearUserAdjusted: {}, // itemID -> boolean
    customItems: [],
    customSuggestedItems: [], // { id, label, type }
    gearCatsOpen: { 'Tech & EFB':true, 'Toiletries':true, 'Flight Gear':true, 'Clothing':true, 'Misc':true },
    packCatsOpen: {},
    packGroupOpen: {},
    checklistSectionsOpen: { 'Critical Flight Items': true, 'Flight Gear': true, 'Clothing': true, 'Tech & EFB': true, 'Toiletries': true, 'Misc': true },
    workoutActivities: [],
    filterMode: 'all',
    step3Tab: 'configure',
    configureStep: 1,
    configureSearchTerm: '',
    showPacked: false,
    packViewInit: false,
    step3SidebarOpen: false,
    step3MoreActionsOpen: false,
    searchTerm: '',
    addingItemTo: null,
    criticalItems: [],
    clothingPlan: { recommended: [], applied: false },
    addOnsSuggestions: [],
    summaryCounts: { includedTotal: 0, criticalIncluded: 0, criticalMissing: 0, clothingIncluded: 0, addOnsAdded: 0 },
    step3ShowAllByCat: {},
    reviewSectionsOpen: {},
    customActivities: { workout: [], outdoor: [] },
    customActivityLabels: {},
    addingCustom: { workout: false, outdoor: false },
    laundryEnabled: false,
    laundryTiming: 'mid-trip',
    laundryMethod: 'hotel',
    packStyle: 'Normal',
    planCardsOpen: { workout: true, outdoor: true, packing: true, commute: true },
    step2AdvancedOpen: false
  };

  function createBriefId() {
    return `brief_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function cloneDefaultState() {
    const base = JSON.parse(JSON.stringify(DEFAULT_STATE));
    base.wizardStateVersion = WIZARD_STATE_VERSION;
    base.briefId = createBriefId();
    base.lastSavedAt = null;
    return base;
  }

  function normalizeWizardState(incoming) {
    return normalizeWizardStateBase({
      incoming,
      base: DEFAULT_STATE,
      version: WIZARD_STATE_VERSION,
      allowedSteps: ALLOWED_STEPS,
      createBriefId
    });
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STATE_STORAGE_KEY);
      if (!raw) return { state: normalizeWizardState({}), hasSavedState: false };
      const parsed = JSON.parse(raw);
      return { state: normalizeWizardState(parsed || {}), hasSavedState: true };
    } catch (e) {
      console.warn('State load failed', e);
      return { state: normalizeWizardState({}), hasSavedState: false };
    }
  }

  let persistTimer = null;

  function persistStateNow() {
    try {
      state.lastSavedAt = new Date().toISOString();
      state.wizardStateVersion = WIZARD_STATE_VERSION;
      localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
      hasSavedState = true;
    } catch (e) {
      console.warn('State save failed', e);
    }
  }

  function persistState() {
    if (persistTimer) clearTimeout(persistTimer);
    persistTimer = setTimeout(() => {
      persistTimer = null;
      persistStateNow();
    }, PERSIST_DEBOUNCE_MS);
  }

  function persistStateImmediate() {
    if (persistTimer) {
      clearTimeout(persistTimer);
      persistTimer = null;
    }
    persistStateNow();
  }

  function applyStateSnapshot(nextState) {
    Object.keys(state).forEach((key) => {
      delete state[key];
    });
    Object.assign(state, nextState);
  }

  const loadResult = loadState();
  const state = loadResult.state;
  let hasSavedState = loadResult.hasSavedState;
  // State shape assumptions: preferences arrays store activity ids; packing strategy defaults set for legacy sessions.

  function resetToDefaults() {
    applyStateSnapshot(cloneDefaultState());
    hasSavedState = false;
  }

  function showValidationBanner(message) {
    const body = document.getElementById('wizard-body');
    if (!body) return;
    let banner = document.getElementById('wizard-validation-banner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'wizard-validation-banner';
      banner.style.cssText = 'background:#fef9c3;color:#92400e;padding:0.75rem 1rem;border:1px solid #fde68a;border-radius:12px;margin-bottom:1rem;font-size:0.9rem;font-weight:600;white-space:pre-wrap;';
      body.prepend(banner);
    }
    banner.textContent = message;
  }

  function clearValidationBanner() {
    const banner = document.getElementById('wizard-validation-banner');
    if (banner) banner.remove();
  }

  function validateStep(stepId) {
    clearValidationBanner();
    const result = validateStepState(state, stepId);
    if (!result.ok) {
      showValidationBanner(result.message);
      return false;
    }
    return true;
  }

  function handleStepEnter(stepId) {
    if (stepId === 2) {
      loadLayoverWeather().then(() => safeRenderPlanCards());
      safeRenderPlanCards();
    }
    if (stepId === 3) {
      if (!['configure', 'pack', 'review'].includes(state.step3Tab)) state.step3Tab = 'configure';
      if (![1,2,3,4,5].includes(state.configureStep)) state.configureStep = 1;
      renderStep3();
    }
    if (stepId === 4) {
      renderSummaryRedesign();
    }
  }

  function ensureGearDefaults() {
    Object.values(GEAR_DATA).flat().forEach((i) => {
      if (state.gear[i] === undefined) state.gear[i] = false;
    });
  }

  const wizardController = createWizardController({
    state,
    allowedSteps: ALLOWED_STEPS,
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
    setTripLengthInputValue: (value) => {
      const tripLengthEl = document.getElementById('tripLength');
      if (tripLengthEl) tripLengthEl.value = value;
    },
    regenerateOvernights,
    renderOvernights,
    safeRenderPlanCards,
    persistStateImmediate,
    loadState,
    applyStateSnapshot,
    setHasSavedState: (value) => {
      hasSavedState = value;
    },
    normalizeWizardState
  });

  window.wizardController = wizardController;

  function showRuntimeErrorBanner(message) {
    const body = document.getElementById('wizard-body');
    if (!body) return;
    let banner = document.getElementById('runtime-error-banner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'runtime-error-banner';
      banner.style.cssText = 'background:#fee2e2;color:#991b1b;padding:0.75rem 1rem;border:1px solid #fecaca;border-radius:12px;margin-bottom:1rem;font-size:0.9rem;font-weight:600;white-space:pre-wrap;';
      body.prepend(banner);
    }
    banner.textContent = `Wizard runtime error:\n${message}`;
  }

  window.addEventListener('error', (event) => {
    showRuntimeErrorBanner(event.message || 'Unknown error');
    console.error('Wizard runtime error', event.error || event.message);
  });
  window.addEventListener('unhandledrejection', (event) => {
    showRuntimeErrorBanner(event.reason?.message || 'Unhandled promise rejection');
    console.error('Wizard unhandled rejection', event.reason);
  });
  
  // Init Gear
  ensureGearDefaults();

  const WeatherService = createWeatherService((code) => AIRPORT_MAP[code] || null);
  let airportDataSource = 'loading';
  const weatherLoadStatus = {
    attempted: false,
    inFlight: false,
    hasAnyData: false,
    missingCoordsCodes: [],
    unavailableCodes: [],
    partialCodes: []
  };

  // --- MISSING FUNCTIONS IMPL ---
  async function loadLayoverWeather() {
    const mount = document.getElementById('layover-snapshot-mount');
    if (!mount) return;
    weatherLoadStatus.inFlight = true;
    weatherLoadStatus.attempted = true;
    weatherLoadStatus.hasAnyData = false;
    weatherLoadStatus.missingCoordsCodes = [];
    weatherLoadStatus.unavailableCodes = [];
    weatherLoadStatus.partialCodes = [];
    mount.innerHTML = '<div class="weather-loading">Loading live weather...</div>';
    try {
      let html = '';
      const validOvernights = state.overnights.filter(o => o.code);

      if (validOvernights.length === 0) {
        mount.innerHTML = '<div class="empty-hint">No locations added. Go back to Step 1 to add layovers.</div>';
        weatherLoadStatus.inFlight = false;
        return;
      }

      for (let i = 0; i < validOvernights.length; i++) {
          const ov = validOvernights[i];
          const date = ov.date || getISODate(0);
          const coords = await WeatherService.getCoords(ov.code);
          if (!coords) {
            weatherLoadStatus.missingCoordsCodes.push(ov.code);
            continue;
          }

          const current = await WeatherService.getCurrent(ov.code, coords.lat, coords.lon);
          const forecast = await WeatherService.getForecast(ov.code, coords.lat, coords.lon, date);
          const hasWeatherForStop = !!(current || forecast);

          if (hasWeatherForStop) weatherLoadStatus.hasAnyData = true;
          if (!current || !forecast) weatherLoadStatus.partialCodes.push(ov.code);
          if (!current && !forecast) weatherLoadStatus.unavailableCodes.push(ov.code);

          html += renderLayoverWeatherCard({
            overnight: ov,
            date,
            coords,
            current,
            forecast,
            getCondition: (code) => WeatherService.getCondition(code)
          });
      }

      const notices = buildWeatherNotices({
        airportDataSource,
        weatherLoadStatus,
        validOvernightsCount: validOvernights.length
      });

      const noticeHtml = notices.length
        ? `<div style="background:#fff7ed;color:#9a3412;border:1px solid #fdba74;border-radius:12px;padding:0.75rem 1rem;margin-bottom:0.75rem;font-size:0.9rem;font-weight:600;">${notices.join(' ')}</div>`
        : '';

      mount.innerHTML = `${noticeHtml}${html || '<div class="empty-hint">No weather cards available for current overnights.</div>'}`;
    } catch (error) {
      console.warn('Layover weather rendering failed', error);
      weatherLoadStatus.hasAnyData = false;
      mount.innerHTML = '<div class="empty-hint">Live weather is currently unavailable. Continue using manual weather conditions in Step 2.</div>';
    } finally {
      weatherLoadStatus.inFlight = false;
    }
  }

  function getActivityOptions(type) {
    return getActivityOptionsBase(type, {
      workoutOptions: WORKOUT_OPTS,
      state
    });
  }

  function getWeatherSignals(planState = state) {
    return calculateWeatherSignals(planState.overnights, WeatherService.cache, getISODate);
  }

  function renderPlanCards() {
    const mount = document.getElementById('plans-card-mount');
    if (!mount) return;

    if (!state.outdoor.conditionsInitialized && state.outdoor.conditions.length === 0) {
      const signals = getWeatherSignals();
      if (signals.hasData) {
        const defaults = [];
        if (signals.rain) defaults.push('rain');
        if (signals.cold) defaults.push('cold');
        if (signals.wind) defaults.push('wind');
        if (signals.hot) defaults.push('hot');
        if (signals.snow) defaults.push('snow');
        if (defaults.length > 0) {
          state.outdoor.conditions = defaults;
        }
        state.outdoor.conditionsInitialized = true;
        persistState();
      }
    }

    const quickInsights = getStep2QuickInsights();
    mount.innerHTML = renderStep2PlanCardsShell({
      quickInsights,
      activityPanel: renderStep2ActivityPanel(),
      packingPanel: renderStep2PackingPanel(),
      laundryPanel: renderStep2LaundryPanel(),
      commutePanel: renderStep2CommutePanel()
    });
  }

  function getStep2QuickInsights() {
    const activeModules = getActivePlanModules(state);

    const weather = getWeatherSignals();
    const weatherFlags = getWeatherFlagLabels(weather);

    const workouts = state.workout.planned ? `${getWorkoutOutfitCount(state)} workout outfits` : 'No workout outfits';
    const commuteDays = state.commute.planned ? state.commute.beforeDays + state.commute.afterDays : 0;
    const weatherNote = getWeatherQuickbarNote({
      inFlight: weatherLoadStatus.inFlight,
      attempted: weatherLoadStatus.attempted,
      hasData: weather.hasData,
      weatherFlags
    });

    return renderStep2QuickInsights({
      packStyle: state.packStyle,
      laundryEnabled: state.laundryEnabled,
      activeModules,
      workoutsLabel: workouts,
      commuteDays,
      weatherNote
    });
  }

  function renderStep2ActivityPanel() {
    const mode = getPrimaryActivityMode(state);

    const focusSummary = state.workoutActivities.length
      ? state.workoutActivities.slice(0, 3).map((id) => getActivityOptions('workout').find((o) => o.id === id)?.label || 'Custom').join(' • ')
      : 'No focus selected';

    const conditions = getExposureConditionLabels();
    const conditionsSummary = conditions.length ? conditions.slice(0, 3).join(' • ') : 'No weather conditions selected';

    return renderStep2ActivityPanelUi({
      state,
      mode,
      focusSummary,
      conditionsSummary,
      advancedExposurePanel: renderStep2AdvancedExposurePanel()
    });
  }

  function renderStep2AdvancedExposurePanel() {
    return renderStep2AdvancedExposurePanelUi({
      state,
      exposureOptions: getExposureOptions(),
      getIcon
    });
  }

  function renderStep2PackingPanel() {
    return renderStep2PackingPanelUi({
      state,
      basicsMultiplier: getPackMultipliers(state).basics,
      impactPreview: renderImpactPreview
    });
  }

  function renderStep2LaundryPanel() {
    return renderStep2LaundryPanelUi({ state });
  }

  function renderStep2CommutePanel() {
    const commuteDays = state.commute.beforeDays + state.commute.afterDays;
    return renderStep2CommutePanelUi({ state, commuteDays });
  }

  function syncPlanCardInteractivity() {
    document.querySelectorAll('.wizard-card').forEach(card => {
      const isDisabled = card.classList.contains('is-disabled');
      const content = card.querySelector('.plan-content-body');
      if (!content) return;
      content.querySelectorAll('button, input, select, textarea').forEach(el => {
        if (isDisabled) {
          el.setAttribute('disabled', '');
          el.setAttribute('aria-disabled', 'true');
          if (el.tagName === 'BUTTON') el.setAttribute('tabindex', '-1');
        } else {
          el.removeAttribute('disabled');
          el.removeAttribute('aria-disabled');
          if (el.tagName === 'BUTTON') el.removeAttribute('tabindex');
        }
      });
    });
  }

  function safeRenderPlanCards() {
    try {
      renderPlanCards();
    } catch (e) {
      console.error('Plans render failed', e);
      showRuntimeErrorBanner(e?.message || 'Plans render failed');
    }
  }

  function renderWorkoutCard() {
    const planned = state.workout.planned;
    const sessions = planned ? state.workout.sessions : 0;
    const selected = state.workoutActivities;
    const typesLabel = selected.length
      ? selected.slice(0, 2).map(id => (getActivityOptions('workout').find(o => o.id === id)?.label || 'Custom')).join(' + ') + (selected.length > 2 ? ` +${selected.length - 2}` : '')
      : 'General';
    const summaryChips = planned
      ? [`${sessions} sessions`, typesLabel, `Rewear ${state.workout.rewear}`]
      : ['No workout kit'];

    const outfits = getWorkoutOutfitCount(state);
    const impact = planned ? [
      `Workout outfits: ${outfits}`,
      getWorkoutShoeSuggestion(state),
      state.workout.rewear === 'Always' ? 'Quick-dry set recommended' : 'Backup top suggested'
    ] : ['No workout kit added'];

    const options = getActivityOptions('workout');
    const chipHtml = options.map(opt => {
      const isSelected = selected.includes(opt.id);
      return `
        <button type="button" class="chip ${isSelected ? 'is-selected' : ''}" aria-pressed="${isSelected}" onclick="togglePlanActivity('workout', '${opt.id}')">
          <span class="chip-icon">${getIcon(opt.label)}</span>
          <span>${opt.label}</span>
          <span class="chip-check">✓</span>
        </button>
      `;
    }).join('');

    const addChip = `
      <button type="button" class="chip chip-add" onclick="startCustomActivity('workout')" aria-label="Add custom workout">
        <span class="chip-icon">${getIcon('plus')}</span>
        <span>Add custom</span>
      </button>
    `;

    const inputRow = state.addingCustom.workout ? `
      <div class="chip-input-row">
        <input type="text" id="workout-custom-input" class="input-field" placeholder="e.g., Pilates class" aria-label="Custom workout">
        <button class="btn btn-primary btn-sm" onclick="saveCustomActivity('workout')">Add</button>
        <button class="btn btn-secondary btn-sm" onclick="cancelCustomActivity('workout')">Cancel</button>
      </div>
    ` : '';

    return renderWizardCard({
      id: 'workout',
      icon: SVG_DEFS.weights,
      title: 'Workout',
      helper: 'Fast selections that change workout gear counts.',
      optional: true,
      enabled: planned,
      summaryChips,
      content: `
        <div class="plan-grid two-col">
          <div class="plan-section">
            <div class="wizard-row">
              <div class="row-label">
                <span>Sessions</span>
                <small>How many workouts on this trip?</small>
              </div>
              <div class="qty-stepper" role="group" aria-label="Workout sessions">
                <button class="qty-stepper-btn" onclick="updateWorkoutSessions(-1)" aria-label="Decrease">-</button>
                <div class="qty-stepper-val" aria-live="polite">${state.workout.sessions}</div>
                <button class="qty-stepper-btn" onclick="updateWorkoutSessions(1)" aria-label="Increase">+</button>
              </div>
            </div>
          </div>
          <div class="plan-section">
            <div class="wizard-row">
              <div class="row-label">
                <span>Rewear Gear?</span>
                <small>Controls outfit counts.</small>
              </div>
              <div class="segmented" role="group" aria-label="Rewear workout gear">
                ${['Never','Sometimes','Always'].map(opt => `
                  <button class="seg-btn ${state.workout.rewear === opt ? 'is-active' : ''}" aria-pressed="${state.workout.rewear === opt}" onclick="setWorkoutRewear('${opt}')">${opt}</button>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
        <div class="plan-section">
          <div class="input-label">Workout focus</div>
          <div class="chip-grid compact" role="group" aria-label="Workout activities">
            ${chipHtml}
            ${addChip}
          </div>
          ${inputRow}
        </div>
        ${renderImpactPreview(impact)}
      `,
      expanded: state.planCardsOpen.workout
    });
  }

  function renderExposureCard() {
    const planned = state.outdoor.planned;
    const conditionLabels = getExposureConditionLabels();
    const summaryChips = planned
      ? [
          state.outdoor.exposureLevel,
          conditionLabels.length ? conditionLabels.slice(0,2).join(' + ') + (conditionLabels.length > 2 ? ` +${conditionLabels.length - 2}` : '') : 'No conditions'
        ]
      : ['No exposure items'];

    const impact = planned ? getExposureImpactItems(state) : ['No exposure-specific kit added'];

    const conditionChips = getExposureOptions().map(opt => {
      const isSelected = state.outdoor.conditions.includes(opt.id);
      return `
        <button type="button" class="chip ${isSelected ? 'is-selected' : ''}" aria-pressed="${isSelected}" onclick="toggleExposureCondition('${opt.id}')">
          <span class="chip-icon">${getIcon(opt.label)}</span>
          <span>${opt.label}</span>
          <span class="chip-check">✓</span>
        </button>
      `;
    }).join('');

    const addChip = `
      <button type="button" class="chip chip-add" onclick="startCustomActivity('outdoor')" aria-label="Add custom exposure">
        <span class="chip-icon">${getIcon('plus')}</span>
        <span>Add custom</span>
      </button>
    `;

    const inputRow = state.addingCustom.outdoor ? `
      <div class="chip-input-row">
        <input type="text" id="outdoor-custom-input" class="input-field" placeholder="e.g., Morning photo walk" aria-label="Custom exposure">
        <button class="btn btn-primary btn-sm" onclick="saveCustomActivity('outdoor')">Add</button>
        <button class="btn btn-secondary btn-sm" onclick="cancelCustomActivity('outdoor')">Cancel</button>
      </div>
    ` : '';

    return renderWizardCard({
      id: 'outdoor',
      icon: SVG_DEFS.park,
      title: 'Outside Exposure',
      helper: 'Controls layering, outerwear, and accessories.',
      optional: true,
      enabled: planned,
      summaryChips,
      content: `
        <div class="plan-grid two-col">
          <div class="plan-section">
            <div class="wizard-row">
              <div class="row-label">
                <span>Exposure level</span>
                <small>How much time you’ll spend outside.</small>
              </div>
              <div class="segmented" role="group" aria-label="Exposure level">
                ${['Minimal','Moderate','Heavy'].map(opt => `
                  <button class="seg-btn ${state.outdoor.exposureLevel === opt ? 'is-active' : ''}" aria-pressed="${state.outdoor.exposureLevel === opt}" onclick="setExposureLevel('${opt}')">${opt}</button>
                `).join('')}
              </div>
            </div>
          </div>
          <div class="plan-section">
            <div class="input-label">Conditions</div>
            <div class="chip-grid compact" role="group" aria-label="Exposure conditions">
              ${conditionChips}
              ${addChip}
            </div>
            ${inputRow}
          </div>
        </div>
        ${renderImpactPreview(impact)}
      `,
      expanded: state.planCardsOpen.outdoor
    });
  }

  function renderPackingStrategyCard() {
    const laundryOn = state.laundryEnabled;
    const summaryChips = [
      `Pack ${state.packStyle}`,
      `Laundry ${laundryOn ? state.laundryTiming.replace(/-/g, ' ') : 'Off'}`
    ];
    const impact = getPackingImpactItems(state);

    return renderWizardCard({
      id: 'packing',
      icon: SVG_DEFS.shirt,
      title: 'Packing Strategy',
      helper: 'Adjust pack weight and repeat cadence.',
      optional: false,
      enabled: true,
      summaryChips,
      content: `
        <div class="plan-grid two-col">
          <div class="plan-section">
            <div class="wizard-row">
              <div class="row-label">
                <span>Laundry</span>
                <small>Reduce basics if washing mid-trip.</small>
              </div>
              <label class="toggle-switch ${laundryOn ? 'is-on' : ''}" onclick="event.stopPropagation()">
                <input id="laundry-toggle" type="checkbox" ${laundryOn ? 'checked' : ''} aria-label="Laundry toggle" onchange="toggleLaundry(this.checked)">
                <span class="toggle-thumb"></span>
              </label>
            </div>
            ${laundryOn ? `
              <div class="wizard-row">
                <div class="row-label">
                  <span>Timing</span>
                  <small>When will you wash?</small>
                </div>
                <div class="segmented" role="group" aria-label="Laundry timing">
                  ${['mid-trip','after-day-2','as-needed'].map(opt => `
                    <button class="seg-btn ${state.laundryTiming === opt ? 'is-active' : ''}" aria-pressed="${state.laundryTiming === opt}" onclick="setLaundryTiming('${opt}')">
                      ${opt === 'mid-trip' ? 'Mid-trip' : opt === 'after-day-2' ? 'After day 2' : 'As needed'}
                    </button>
                  `).join('')}
                </div>
              </div>
            ` : `<div class="text-muted" style="font-size:0.85rem;">Laundry off for this trip.</div>`}
          </div>
          <div class="plan-section">
            <div class="input-label">Pack style</div>
            <div class="segmented" role="group" aria-label="Pack style">
              ${['Light','Normal','Extra'].map(opt => `
                <button class="seg-btn ${state.packStyle === opt ? 'is-active' : ''}" aria-pressed="${state.packStyle === opt}" onclick="setPackStyle('${opt}')">
                  ${opt}
                </button>
              `).join('')}
            </div>
          </div>
        </div>
        ${renderImpactPreview(impact)}
      `,
      expanded: state.planCardsOpen.packing
    });
  }

  function renderCommuteCard() {
    const planned = state.commute.planned;
    const total = state.commute.beforeDays + state.commute.afterDays;
    const sleepLabel = state.commute.sleep.length ? state.commute.sleep.slice(0,2).join(' + ') + (state.commute.sleep.length > 2 ? ` +${state.commute.sleep.length - 2}` : '') : 'Not set';
    const summaryChips = planned
      ? [`+${total} day${total === 1 ? '' : 's'}`, `Before ${state.commute.beforeDays} / After ${state.commute.afterDays}`, `Sleep ${sleepLabel}`]
      : ['No buffer days'];

    const impact = planned ? getCommuteImpactItems(state) : ['No buffer items added'];

    const sleepChips = COMMUTE_SLEEP_OPTIONS.map(opt => {
      const isSelected = state.commute.sleep.includes(opt);
      return `
        <button type="button" class="chip ${isSelected ? 'is-selected' : ''}" aria-pressed="${isSelected}" onclick="toggleCommuteSleep('${opt}')">
          <span class="chip-icon">${getIcon(opt)}</span>
          <span>${opt}</span>
          <span class="chip-check">✓</span>
        </button>
      `;
    }).join('');

    return renderWizardCard({
      id: 'commute',
      icon: SVG_DEFS.plane,
      title: 'Commute Buffer Days',
      helper: 'Adds pre/post days and buffer items.',
      optional: true,
      enabled: planned,
      summaryChips,
      content: `
        <div class="plan-grid two-col">
          <div class="plan-section">
            <div class="wizard-row">
              <div class="row-label">
                <span>Before</span>
                <small>Days before report.</small>
              </div>
              <div class="qty-stepper" role="group" aria-label="Buffer days before">
                <button class="qty-stepper-btn" onclick="updateCommuteDays('before', -1)" aria-label="Decrease">-</button>
                <div class="qty-stepper-val" aria-live="polite">${state.commute.beforeDays}</div>
                <button class="qty-stepper-btn" onclick="updateCommuteDays('before', 1)" aria-label="Increase">+</button>
              </div>
            </div>
          </div>
          <div class="plan-section">
            <div class="wizard-row">
              <div class="row-label">
                <span>After</span>
                <small>Days after release.</small>
              </div>
              <div class="qty-stepper" role="group" aria-label="Buffer days after">
                <button class="qty-stepper-btn" onclick="updateCommuteDays('after', -1)" aria-label="Decrease">-</button>
                <div class="qty-stepper-val" aria-live="polite">${state.commute.afterDays}</div>
                <button class="qty-stepper-btn" onclick="updateCommuteDays('after', 1)" aria-label="Increase">+</button>
              </div>
            </div>
          </div>
        </div>
        <div class="plan-section">
          <div class="input-label">Sleeping situation (optional)</div>
          <div class="chip-grid compact" role="group" aria-label="Sleeping situation">
            ${sleepChips}
          </div>
        </div>
        ${renderImpactPreview(impact)}
      `,
      expanded: state.planCardsOpen.commute
    });
  }

  function getExposureConditionLabels() {
    return getExposureConditionLabelsBase(state, getExposureOptions());
  }

  function getExposureOptions() {
    return getExposureOptionsBase({
      exposureConditions: EXPOSURE_CONDITIONS,
      state
    });
  }

  registerStep2Actions({
    state,
    persistState,
    safeRenderPlanCards,
    getWeatherSignals,
    documentRef: document,
    windowRef: window
  });

  window.toggleWeatherDetails = (id) => {
      const card = document.getElementById(id);
      if (card) card.classList.toggle('expanded');
  };
  
  // --- PACKING ENGINE ---
  const PACK_ITEM_DEFS = {
    'c-uniform-shirt': { label: 'Uniform Shirts', category: 'Clothing', countable: true },
    'c-undershirt': { label: 'Undershirts', category: 'Clothing', countable: true },
    'c-uniform-pants': { label: 'Uniform Pants', category: 'Clothing', countable: true },
    'c-socks-dress': { label: 'Dress Socks', category: 'Clothing', countable: true },
    'c-underwear': { label: 'Underwear', category: 'Clothing', countable: true },
    'c-casual': { label: 'Casual Outfits', category: 'Clothing', countable: true },
    'c-sleep': { label: 'Sleepwear', category: 'Clothing', countable: true },
    'c-socks-athletic': { label: 'Athletic Socks', category: 'Clothing', countable: true },
    'c-gym-shirt': { label: 'Workout Shirts', category: 'Clothing', countable: true },
    'c-gym-shorts': { label: 'Workout Shorts', category: 'Clothing', countable: true },
    'c-gym-underwear': { label: 'Workout Underwear', category: 'Clothing', countable: true },
    'c-gym-towel': { label: 'Gym Towel (Optional)', category: 'Clothing', countable: false },
    'c-shoe-gym': { label: 'Workout shoes', category: 'Clothing', countable: false },
    'c-shoe-walk': { label: 'Comfortable shoes', category: 'Clothing', countable: false },
    'c-outdoor-socks': { label: 'Extra socks', category: 'Clothing', countable: false },
    'c-rain-shell': { label: 'Rain shell', category: 'Clothing', countable: false },
    'c-umbrella': { label: 'Compact umbrella', category: 'Clothing', countable: false },
    'c-warm-layer': { label: 'Insulated layer', category: 'Clothing', countable: false },
    'c-gloves-beanie': { label: 'Gloves + beanie', category: 'Clothing', countable: false },
    'c-base-layer': { label: 'Base layer', category: 'Clothing', countable: false },
    'c-wind-shell': { label: 'Wind shell', category: 'Clothing', countable: false },
    'c-sun-hat': { label: 'Sun hat', category: 'Clothing', countable: false },
    'c-traction': { label: 'Slip-resistant traction', category: 'Clothing', countable: false },
    'c-buffer-comfort': { label: 'Travel day comfort layer', category: 'Clothing', countable: false },
    's-laundry-detergent': { label: 'Laundry detergent sheets', category: 'Trip Suggestions', countable: false },
    's-laundry-bag': { label: 'Laundry wash bag', category: 'Trip Suggestions', countable: false }
  };

  function buildPackPlan(planState = state) {
      const tripDays = Number.isFinite(planState.tripLength) ? Math.max(0, planState.tripLength) : 0;
      const bufferDays = planState.commute.planned ? (planState.commute.beforeDays + planState.commute.afterDays) : 0;
      const daysAway = Math.max(0, tripDays + bufferDays);
      const dutyDays = Math.max(0, tripDays);
      const { packMultiplier, basics } = getPackMultipliers(planState);

      const quantitiesById = {};
      const clothingItems = [];
      const suggestedItems = [];
      const tags = [];
      const notes = [];
      const outerwear = new Set();

      const addClothing = (id, qty = null) => {
        if (!clothingItems.includes(id)) clothingItems.push(id);
        if (qty !== null) quantitiesById[id] = Math.max(0, Math.round(qty));
      };
      const addSuggested = (id) => {
        if (!suggestedItems.includes(id)) suggestedItems.push(id);
      };

      const basicsQty = Math.max(1, Math.round(daysAway * basics));
      const uniformShirts = Math.max(1, Math.round(dutyDays * basics));
      const uniformPants = Math.max(1, Math.ceil((dutyDays / 2) * packMultiplier));
      const casualOutfits = Math.max(1, Math.round(Math.max(0, daysAway - 1) * packMultiplier));

      addClothing('c-uniform-shirt', uniformShirts);
      addClothing('c-undershirt', basicsQty);
      addClothing('c-uniform-pants', uniformPants);
      addClothing('c-socks-dress', basicsQty);
      addClothing('c-underwear', basicsQty);
      addClothing('c-casual', casualOutfits);
      addClothing('c-sleep', 1);

      if (planState.workout.planned || planState.outdoor.planned) {
          const sess = planState.workout.planned ? (planState.workout.sessions || 0) : 0;
          const exposureBoost = planState.outdoor.planned ? (planState.outdoor.exposureLevel === 'Heavy' ? 2 : 1) : 0;
          const athleticSockQty = Math.max(1, Math.min(3, sess + exposureBoost));
          addClothing('c-socks-athletic', athleticSockQty);
      }

      if (planState.workout.planned) {
          const sets = Math.max(0, getWorkoutOutfitCount(planState));
          if (sets > 0) {
            addClothing('c-gym-shirt', sets);
            addClothing('c-gym-shorts', sets);
            addClothing('c-gym-underwear', sets);
          }
          addClothing('c-gym-towel');
          const shoe = getWorkoutShoeSuggestion(planState).includes('Running') ? 'c-shoe-gym' : 'c-shoe-gym';
          addClothing(shoe);
      }

      if (planState.outdoor.planned) {
          if (!planState.workout.planned) addClothing('c-shoe-walk');
          if (planState.outdoor.exposureLevel === 'Heavy') addClothing('c-outdoor-socks');
          if (planState.outdoor.conditions.includes('rain')) {
            outerwear.add('c-rain-shell');
            outerwear.add('c-umbrella');
          }
          if (planState.outdoor.conditions.includes('cold') || planState.outdoor.conditions.includes('snow')) {
            outerwear.add('c-warm-layer');
            outerwear.add('c-gloves-beanie');
            outerwear.add('c-base-layer');
          }
          if (planState.outdoor.conditions.includes('wind')) outerwear.add('c-wind-shell');
          if (planState.outdoor.conditions.includes('hot')) outerwear.add('c-sun-hat');
      }

      const signals = getWeatherSignals(planState);
      if (signals.rain) {
        outerwear.add('c-rain-shell');
        outerwear.add('c-umbrella');
      }
      if (signals.cold) {
        outerwear.add('c-warm-layer');
        outerwear.add('c-gloves-beanie');
        outerwear.add('c-base-layer');
      }
      if (signals.wind) outerwear.add('c-wind-shell');
      if (signals.hot) outerwear.add('c-sun-hat');
      if (signals.snow) outerwear.add('c-traction');

      outerwear.forEach((id) => addClothing(id));

      if (bufferDays > 0) {
          addClothing('c-buffer-comfort');
          notes.push(`Includes ${bufferDays} buffer day(s).`);
      }

      if (planState.laundryEnabled) {
        addSuggested('s-laundry-detergent');
        addSuggested('s-laundry-bag');
        tags.push('laundry');
        notes.push('Laundry enabled for this trip.');
      }

      (planState.customSuggestedItems || []).forEach(c => {
        addSuggested(c.id);
      });

      if (planState.workout.planned) tags.push('workout');
      if (planState.outdoor.planned) tags.push('outdoor');
      if (planState.packStyle === 'Light') tags.push('pack-light');
      if (planState.packStyle === 'Extra') tags.push('pack-extra');

      return {
        tripDays,
        dutyDays,
        quantitiesById,
        clothingItems,
        suggestedItems,
        tags,
        notes
      };
  }
  
  function getFullGearList() {
      // 0. Migrations (run once effectively per loaded session)
      migrateLegacyGearState(state);

      // 1. Standard Items
      let combined = [];
      for (const [cat, items] of Object.entries(GEAR_DATA)) {
          items.forEach(label => {
             combined.push({ id: label, label, category: cat, isCritical: CRITICAL_ITEMS.includes(label), source: 'default' });
          });
      }
      // 2. Clothing Items + Suggested Items (Generated)
      const plan = buildPackPlan(state);
      const clothing = plan.clothingItems || [];
      const suggested = plan.suggestedItems || [];
      const quantities = plan.quantitiesById || {};

      const resolveItemMeta = (id) => {
        if (PACK_ITEM_DEFS[id]) return { id, ...PACK_ITEM_DEFS[id] };
        const customSuggested = state.customSuggestedItems.find(c => c.id === id);
        if (customSuggested) {
          return {
            id,
            label: customSuggested.label,
            category: 'Trip Suggestions',
            countable: false,
            suggestionType: customSuggested.type
          };
        }
        return { id, label: id, category: 'Trip Suggestions', countable: false };
      };

      const pushPlanItem = (id, source) => {
        const meta = resolveItemMeta(id);
        const already = combined.find(x => x.id === meta.id || x.label.toLowerCase() === meta.label.toLowerCase());
        if (already) return;
        const item = { ...meta, source };
        if (meta.countable) {
          const defaultQty = quantities[id] !== undefined ? quantities[id] : 1;
          if (state.gearUserAdjusted[id]) {
            item.quantity = state.gearQuantities[id] !== undefined ? state.gearQuantities[id] : defaultQty;
          } else {
            item.quantity = defaultQty;
            state.gearQuantities[id] = defaultQty;
          }
        }
        combined.push(item);
      };

      clothing.forEach(id => pushPlanItem(id, 'tripSuggested'));
      
      // 3. Custom Items
      state.customItems.forEach(c => {
          const exists = combined.find(item => item.id === c.id || item.label?.toLowerCase() === (c.label || '').toLowerCase());
          if (!exists) combined.push({ ...c, source: 'userAdded' });
      });

      // 4. Trip Suggestions (from Packing Engine)
      suggested.forEach(id => pushPlanItem(id, 'tripSuggested'));
      
      return combined;
  }

  // --- DOM & INIT ---
  const els = {
    stepperInds: [1,2,3].map(i => document.getElementById(`step-ind-${i}`)),
    steps: [1,2,3, 'summary'].map(i => document.getElementById(`step-${i}`)),
    footer: document.getElementById('wizard-footer'),
    nextBtn: document.getElementById('nextBtn'),
    backBtn: document.getElementById('backBtn')
  };

  const DEV_UI = false;

  function renderDebugPanel() {
    if (!DEV_UI) return;
    const body = document.getElementById('wizard-body');
    if (!body) return;
    let panel = document.getElementById('wizard-debug-panel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'wizard-debug-panel';
      panel.style.cssText = 'background:#0f172a;color:#e2e8f0;padding:0.75rem 1rem;border-radius:10px;margin-bottom:1rem;font-size:0.8rem;font-family:ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;';
      body.prepend(panel);
    }
    panel.textContent = `step=${state.step} | saved=${hasSavedState} | briefId=${state.briefId || 'n/a'} | lastSavedAt=${state.lastSavedAt || 'n/a'}`;
  }

  function runPackPlanScenarios() {
    const scenarios = [
      {
        name: '2-day quick hop',
        overrides: { tripLength: 2, workout: { planned: false }, outdoor: { planned: false }, laundryEnabled: false, packStyle: 'Light' }
      },
      {
        name: '3-day standard',
        overrides: { tripLength: 3, workout: { planned: false }, outdoor: { planned: false }, laundryEnabled: false, packStyle: 'Normal' }
      },
      {
        name: '4-day workout heavy',
        overrides: { tripLength: 4, workout: { planned: true, sessions: 5, rewear: 'Never' }, packStyle: 'Normal' }
      },
      {
        name: '5-day laundry mid-trip',
        overrides: { tripLength: 5, laundryEnabled: true, laundryTiming: 'mid-trip', packStyle: 'Light' }
      },
      {
        name: '6-day outdoors + weather buffer',
        overrides: { tripLength: 6, outdoor: { planned: true, exposureLevel: 'Heavy', conditions: ['rain', 'cold'] }, commute: { planned: true, beforeDays: 1, afterDays: 1 }, packStyle: 'Extra' }
      },
      {
        name: '1-day ultra light',
        overrides: { tripLength: 1, workout: { planned: false }, outdoor: { planned: false }, packStyle: 'Light' }
      },
      {
        name: '3-day outdoor windy',
        overrides: { tripLength: 3, outdoor: { planned: true, exposureLevel: 'Moderate', conditions: ['wind'] }, packStyle: 'Normal' }
      },
      {
        name: '7-day full stack',
        overrides: { tripLength: 7, workout: { planned: true, sessions: 4, rewear: 'Sometimes' }, outdoor: { planned: true, exposureLevel: 'Moderate', conditions: ['wind'] }, laundryEnabled: true, packStyle: 'Extra' }
      }
    ];

    scenarios.forEach(({ name, overrides }) => {
      const scenarioState = normalizeWizardState({ ...DEFAULT_STATE, ...overrides });
      const packResult = buildPackPlan(scenarioState);
      console.log(`[PackPlan] ${name}`);
      console.log(JSON.stringify(packResult, null, 2));
    });
  }

  window.runPackPlanScenarios = runPackPlanScenarios;

  function init() {
    window.SimplePicker?.init?.();
    loadAirportData()
      .then(({ airports, map, source }) => {
        AIRPORTS = airports;
        AIRPORT_MAP = map;
        airportDataSource = source;
        if (source !== 'local') {
          console.warn(`Airport data source: ${source}`);
        }
        if (state.step === 2) {
          loadLayoverWeather().then(() => safeRenderPlanCards());
        }
      })
      .catch(() => {
        airportDataSource = 'none';
        AIRPORTS = [];
        AIRPORT_MAP = {};
        console.log('Airport fetch failed');
        if (state.step === 2) {
          loadLayoverWeather().then(() => safeRenderPlanCards());
        }
      });

    // Populate Step 1 controls + actions
    registerStep1Actions({
      state,
      persistState,
      regenerateOvernights,
      addOvernight,
      renderOvernights,
      removeOvernightAtIndex,
      setOvernightCodeAtIndex,
      overnightsController,
      documentRef: document,
      windowRef: window
    });
    updateUI();
    safeRenderPlanCards();
    restoreStepContent();
    if (DEV_UI) runPackPlanScenarios();

    // Nav
    els.nextBtn.addEventListener('click', () => {
      window.wizardController.nextStep();
    });
    els.backBtn.addEventListener('click', () => {
      window.wizardController.prevStep();
    });
  }

  function restoreStepContent() {
    try {
      handleStepEnter(state.step);
    } catch (e) {
      console.error('Step restore failed', e);
      showRuntimeErrorBanner(e?.message || 'Failed to restore step content');
    }
  }

  // --- UI LOGIC ---
  function updateUI() {
    if (!ALLOWED_STEPS.includes(state.step)) {
      console.warn('Invalid step value; falling back to Step 1.', state.step);
      state.step = 1;
    }

    const activeId = `step-${state.step === 4 ? 'summary' : state.step}`;
    const activeEl = document.getElementById(activeId);
    const devBannerId = 'dev-step-warning';
    const existingBanner = document.getElementById(devBannerId);
    if (!activeEl) {
      console.error('Active step element missing; rendering fallback warning.');
      showRuntimeErrorBanner(`Missing active step element: ${activeId}`);
      if (DEV_UI && !existingBanner) {
        const banner = document.createElement('div');
        banner.id = devBannerId;
        banner.style.cssText = 'background:#fee2e2;color:#991b1b;padding:0.5rem 0.75rem;border:1px solid #fecaca;border-radius:8px;margin-bottom:0.75rem;font-size:0.85rem;font-weight:600;';
        banner.innerText = 'Dev warning: step component missing — check step registry/state.';
        document.getElementById('wizard-body')?.prepend(banner);
      }
      state.step = 1;
    } else if (existingBanner) {
      existingBanner.remove();
    }
    if (!DEV_UI && existingBanner) {
      existingBanner.remove();
    }

    // Show/Hide Steps
    els.steps.forEach((el, idx) => {
       if (!el) {
         console.warn('Missing step element in registry index', idx);
         return;
       }
       const stepNum = idx + 1; // 1,2,3,4(summary)
       if (stepNum === state.step || (state.step === 4 && stepNum === 4)) {
         el.classList.remove('hidden');
         el.classList.add('animate-in');
       } else {
         el.classList.add('hidden');
         el.classList.remove('animate-in');
       }
    });
    
    // Width Logic for Step 3 & 4
    if (state.step >= 3) {
      const toolWrapper = document.querySelector('.tool-wrapper');
      if (toolWrapper) {
        toolWrapper.style.border = 'none';
        toolWrapper.style.boxShadow = 'none';
      }
      document.getElementById('app-grid').classList.add('step-3-wide');
      document.getElementById('wizard-shell').style.background = 'transparent';
      document.getElementById('wizard-shell').style.border = 'none';
      document.getElementById('wizard-shell').style.boxShadow = 'none';
      document.getElementById('wizard-body').style.padding = '0';
      document.getElementById('stepper').style.display = state.step === 4 ? 'none' : 'flex';
      document.getElementById('wizard-footer').style.display = 'none';
    } else {
      const toolWrapper = document.querySelector('.tool-wrapper');
      if (toolWrapper) {
        toolWrapper.style.border = '1px solid var(--border-light)';
        toolWrapper.style.boxShadow = 'var(--shadow-lg)';
      }
      document.getElementById('app-grid').classList.remove('step-3-wide');
      document.getElementById('wizard-shell').style.background = 'white';
      document.getElementById('wizard-shell').style.border = 'none'; // reset
      document.getElementById('wizard-shell').style.boxShadow = 'none'; // reset
      document.getElementById('wizard-body').style.padding = '2rem';
      document.getElementById('stepper').style.display = 'flex';
      document.getElementById('wizard-footer').style.display = 'flex';
    }

    // Stepper
    if (state.step <= 3) {
      els.stepperInds.forEach((el, idx) => {
         const n = idx + 1;
         el.className = 'wizard-step-item';
         if (n === state.step) el.classList.add('active');
         else if (n < state.step) el.classList.add('completed');
         else el.classList.remove('active', 'completed');
      });
    }

    // Buttons
    els.backBtn.disabled = state.step === 1;
    if (state.step === 3) {
      els.nextBtn.innerText = state.step3Tab === 'review' ? 'Generate Briefing' : 'Next';
    } else {
      els.nextBtn.innerText = 'Next';
    }
    renderDebugPanel();
    persistState();
  }
  
  // --- STEP 3 REDESIGN RENDERER ---
  const step3Helpers = createStep3Helpers({
    state,
    buildPackPlan,
    getWeatherSignals,
    PACK_ITEM_DEFS,
    GEAR_DATA
  });

  function slugifyCategory(value) {
    return step3Helpers.slugifyCategory(value);
  }

  function getStep3Categories(fullList) {
    return step3Helpers.getStep3Categories(fullList);
  }

  function getConfigureSteps(fullList) {
    return step3Helpers.getConfigureSteps(fullList);
  }

  function getSuggestedExtrasByCategory(fullList) {
    return step3Helpers.getSuggestedExtrasByCategory(fullList);
  }

  function getStep3Metrics(fullList) {
    return step3Helpers.getStep3Metrics(fullList);
  }

  function resolveItemMetaById(id, fullList) {
    return step3Helpers.resolveItemMetaById(id, fullList);
  }

  function ensureAddOnItemExists(id, fullList) {
    return step3Helpers.ensureAddOnItemExists(id, fullList);
  }

  function syncStep3State(fullList) {
    return step3Helpers.syncStep3State(fullList);
  }

  function renderStep3Configure(fullList, metrics) {
    const steps = getConfigureSteps(fullList);
    const maxStep = steps.length;
    const stepIndex = Math.max(0, Math.min(maxStep - 1, (state.configureStep || 1) - 1));
    const current = steps[stepIndex];
    const searchTerm = (state.configureSearchTerm || '').toLowerCase();
    const matchesSearch = (item) => !searchTerm || item.label.toLowerCase().includes(searchTerm);
    const extrasByCat = getSuggestedExtrasByCategory(fullList);
    const extras = extrasByCat[current.category] || [];
    const recommendedIds = current.recommendedIds || [];
    const recommendedItems = current.items.filter(item => recommendedIds.includes(item.id));
    const showAll = !!state.step3ShowAllByCat[current.key];

    const stepper = `
      <div class="config-stepper">
        ${steps.map((step, idx) => {
          const n = idx + 1;
          const status = n === stepIndex + 1 ? 'is-active' : (n < stepIndex + 1 ? 'is-done' : '');
          return `
            <div class="config-step ${status}" onclick="setConfigureStep(${n})">
              <div class="step-dot">${n}</div>
              ${step.label}
            </div>
          `;
        }).join('')}
      </div>
    `;

    const chipGrid = (items) => `
      <div class="config-chip-grid">
        ${items.map(item => {
          const included = !!state.gear[item.id];
          const tags = [
            item.isCritical ? '<span class="chip-pill critical">Critical</span>' : '',
            item.source === 'userAdded' ? '<span class="chip-pill custom">Custom</span>' : ''
          ].filter(Boolean).join('');
          return `
            <div class="item-chip ${included ? 'is-selected' : ''} ${item.isCritical ? 'is-critical' : ''}" onclick="toggleGearStep3('${item.id}')">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
                <div class="item-chip-title">${item.label}</div>
                <div class="item-chip-check">
                  <svg class="icon-svg-sm" viewBox="0 0 24 24" style="stroke:currentColor;"><polyline points="20 6 9 17 4 12"/></svg>
                </div>
              </div>
              <div class="item-chip-meta">${tags}</div>
              <div class="item-chip-state">${included ? 'Included' : 'Excluded'}</div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    let content = `
      <div class="step3-config-header">
        <div class="step3-config-title">
          <h3>${current.title}</h3>
          <p>${current.desc}</p>
        </div>
        <div class="step3-config-nav">
          <div class="configure-search">
            <input type="text" class="input-field" placeholder="Search ${current.title.toLowerCase()}..." value="${state.configureSearchTerm}" oninput="updateConfigureSearch(this.value)">
            <div class="icon"><svg class="icon-svg-sm" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div>
          </div>
        </div>
      </div>
    `;

    if (current.key === 'critical') {
      const criticalItems = current.items.filter(item => item.isCritical);
      const criticalMissing = criticalItems.filter(item => !state.gear[item.id]);
      const nonCritical = current.items.filter(item => !item.isCritical).filter(matchesSearch);

      content += `
        <div class="config-callout ${criticalMissing.length === 0 ? 'success' : ''} ${criticalMissing.length > 0 ? 'critical-alert' : ''}">
          ${criticalMissing.length === 0 ? 'All critical items are covered.' : `${criticalMissing.length} critical item${criticalMissing.length > 1 ? 's are' : ' is'} missing.`}
          <button class="btn btn-secondary btn-sm" onclick="checkAllCritical()">Select all critical</button>
        </div>
        <div class="config-section">
          <div class="config-section-header">
            <div>
              <div class="config-section-title">Critical items</div>
              <div class="config-section-sub">Tap each tile to confirm it belongs in the bag.</div>
            </div>
          </div>
          <div class="tile-grid critical-tile-grid">
            ${criticalItems.filter(matchesSearch).map(item => {
              const included = !!state.gear[item.id];
              return `
                <div class="tile-card is-critical ${included ? 'is-selected' : ''}" onclick="toggleGearStep3('${item.id}')">
                  <div class="icon-circle">${getIcon(item.label)}</div>
                  <div class="tile-title">${item.label}</div>
                  <div class="tile-meta">${item.category}</div>
                  <div class="tile-status">${included ? 'Included' : 'Excluded'}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
        ${nonCritical.length ? `
          <div class="config-section">
            <div class="config-section-header">
              <div>
                <div class="config-section-title">Other flight gear</div>
                <div class="config-section-sub">Optional items for your bag.</div>
              </div>
            </div>
            ${chipGrid(nonCritical)}
          </div>
        ` : ''}
      `;
    } else if (current.key === 'clothing') {
      const clothingItems = current.items.filter(matchesSearch);
      const recommended = current.recommendedIds || [];
      const clothingTags = [
        { label: 'Uniform', count: recommended.filter(id => id.includes('uniform')).length },
        { label: 'Basics', count: recommended.filter(id => ['c-undershirt','c-underwear','c-socks-dress','c-sleep'].includes(id)).length },
        { label: 'Outerwear', count: recommended.filter(id => ['c-rain-shell','c-warm-layer','c-wind-shell','c-umbrella','c-sun-hat','c-gloves-beanie','c-base-layer','c-traction'].includes(id)).length },
        { label: 'Workout', count: recommended.filter(id => id.includes('gym')).length }
      ].filter(tag => tag.count > 0);

      content += `
        <div class="config-section">
          <div class="config-section-header">
            <div>
              <div class="config-section-title">Recommended for this trip</div>
              <div class="config-section-sub">Based on length, workouts, and exposure conditions.</div>
            </div>
            <div class="config-actions-inline">
              <button class="btn btn-secondary btn-sm" onclick="applyRecommendedClothing()">Add recommended clothing</button>
            </div>
          </div>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            ${clothingTags.map(tag => `<span class="stat-chip">${tag.label} <strong>${tag.count}</strong></span>`).join('')}
          </div>
        </div>
        <div class="config-section">
          <div class="config-section-header">
            <div>
              <div class="config-section-title">Clothing list</div>
              <div class="config-section-sub">Adjust quantities or skip items that do not apply.</div>
            </div>
            <div class="config-actions-inline">
              <button class="btn btn-ghost btn-sm" onclick="startAddItem('Clothing')">Add custom clothing item</button>
            </div>
          </div>
          <div class="clothing-list">
            ${clothingItems.map(item => {
              const included = !!state.gear[item.id];
              const qty = item.countable ? (state.gearQuantities[item.id] || item.quantity || 1) : null;
              const isRecommended = recommendedIds.includes(item.id);
              const tag = state.gearUserAdjusted[item.id] ? 'Custom' : (isRecommended ? 'Recommended' : 'Optional');
              const tagClass = state.gearUserAdjusted[item.id] ? 'custom' : (isRecommended ? 'auto' : '');
              return `
                <div class="clothing-row">
                  <div style="display:flex; align-items:center; gap:0.5rem;">
                    <div class="icon-circle">${getIcon(item.label)}</div>
                    <div>
                      <div style="font-weight:700;">${item.label}</div>
                      <div class="clothing-tag ${tagClass}">${tag}</div>
                    </div>
                  </div>
                  ${item.countable ? `
                    <div class="stepper-ctrl" onclick="event.stopPropagation()" style="display:flex; background:var(--bg-body); border-radius:6px; padding:4px;">
                      <button class="qty-stepper-btn" onclick="updateQty('${item.id}', -1)" style="border:none;background:none;cursor:pointer;padding:0 8px;">-</button>
                      <span class="qty-stepper-val" style="font-size:0.85rem; font-weight:600; min-width:18px; text-align:center;">${qty}</span>
                      <button class="qty-stepper-btn" onclick="updateQty('${item.id}', 1)" style="border:none;background:none;cursor:pointer;padding:0 8px;">+</button>
                    </div>
                  ` : `<div class="text-muted" style="font-size:0.8rem;">One item</div>`}
                  <div style="display:flex; justify-content:flex-end;">
                    <button class="btn btn-secondary btn-sm" onclick="toggleGearStep3('${item.id}')">${included ? 'Included' : 'Exclude'}</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          ${state.addingItemTo === 'Clothing' ? `
            <div class="chip-input-row" onclick="event.stopPropagation()">
              <input type="text" id="newItemName" placeholder="Item name" class="input-field" onkeydown="if(event.key==='Enter') saveNewItem()">
              <label style="display:flex; align-items:center; gap:0.25rem; font-size:0.8rem; font-weight:600; color:var(--text-muted); cursor:pointer; user-select:none;">
                <input type="checkbox" id="newItemCrit"> Critical
              </label>
              <button onclick="saveNewItem()" class="btn btn-secondary btn-sm">Add</button>
              <button onclick="cancelAddItem()" class="btn btn-secondary btn-sm" style="flex:0;">Cancel</button>
            </div>
          ` : ''}
        </div>
      `;
    } else {
      const allItems = current.items.filter(matchesSearch);
      const recommendedFiltered = recommendedItems.filter(matchesSearch);
      const displayItems = (showAll || searchTerm) ? allItems : (recommendedFiltered.length ? recommendedFiltered : allItems);
      content += `
        <div class="config-section">
          <div class="config-section-header">
            <div>
              <div class="config-section-title">Recommended for this trip</div>
              <div class="config-section-sub">Suggested based on your trip profile.</div>
            </div>
            <div class="config-actions-inline">
              <button class="btn btn-secondary btn-sm" onclick="addRecommendedForCategory('${current.key}')">Add all recommended</button>
              ${!searchTerm ? `<button class="btn btn-ghost btn-sm" onclick="toggleShowAllForCategory('${current.key}')">${showAll ? 'Show fewer' : 'Show all options'}</button>` : ''}
            </div>
          </div>
          ${displayItems.length ? chipGrid(displayItems) : `<div class="text-muted" style="font-size:0.85rem;">No items match this search.</div>`}
        </div>
        ${extras.length ? `
          <div class="config-section">
            <div class="config-section-header">
              <div>
                <div class="config-section-title">Suggested extras</div>
                <div class="config-section-sub">Optional add-ons for this trip.</div>
              </div>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:0.5rem;">
              ${extras.map(extra => {
                const added = !!state.gear[extra.id];
                return `
                  <div class="extra-chip ${added ? 'is-added' : ''}" onclick="addAddOnItem('${extra.id}')">
                    <span>${extra.label}</span>
                    <span style="font-size:0.7rem; color:var(--text-light);">${added ? 'Added' : 'Add'}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}
        <div class="config-section">
          <div class="config-section-header">
            <div>
              <div class="config-section-title">Add custom item</div>
              <div class="config-section-sub">Include anything unique to this trip.</div>
            </div>
            <div class="config-actions-inline">
              <button class="btn btn-ghost btn-sm" onclick="startAddItem('${current.category}')">Add custom item</button>
            </div>
          </div>
          ${state.addingItemTo === current.category ? `
            <div class="chip-input-row" onclick="event.stopPropagation()">
              <input type="text" id="newItemName" placeholder="Item name" class="input-field" onkeydown="if(event.key==='Enter') saveNewItem()">
              <label style="display:flex; align-items:center; gap:0.25rem; font-size:0.8rem; font-weight:600; color:var(--text-muted); cursor:pointer; user-select:none;">
                <input type="checkbox" id="newItemCrit"> Critical
              </label>
              <button onclick="saveNewItem()" class="btn btn-secondary btn-sm">Add</button>
              <button onclick="cancelAddItem()" class="btn btn-secondary btn-sm" style="flex:0;">Cancel</button>
            </div>
          ` : `<div class="text-muted" style="font-size:0.85rem;">Add a custom item to appear in your pack list.</div>`}
        </div>
      `;
    }

    return `
      <div class="step-3-main">
        ${renderStep3MobileSidebar()}
        <div class="step3-config">
          ${stepper}
          ${content}
        </div>
      </div>
    `;
  }

  function renderStep3MobileSidebar() {
    return `
      <div class="step3-mobile-sidebar">
        <details class="sidebar-collapsible" ${state.step3SidebarOpen ? 'open' : ''} ontoggle="updateStep3SidebarOpen(this)">
          <summary>Trip panel</summary>
          <div id="sidebar-mobile-mount" style="margin-top:0.75rem;"></div>
        </details>
      </div>
    `;
  }

  function renderStep3Pack(fullList, metrics, filterCounts) {
    const criticalMissing = metrics.criticalMissing || [];
    const criticalStrip = criticalMissing.length
      ? `
        <div class="critical-pack-strip">
          <div class="critical-pack-head">
            <div>
              <strong>Critical items still unpacked: ${criticalMissing.length}</strong>
              <p>Handle these first before packing category-by-category.</p>
            </div>
            <button class="btn btn-secondary btn-sm" onclick="packAllCriticalStep3()">Pack all critical</button>
          </div>
          <div class="critical-pack-items">
            ${criticalMissing.map(item => `
              <button class="critical-pack-pill" onclick="togglePackedStep3('${item.id}')">
                ${item.label}
              </button>
            `).join('')}
          </div>
        </div>
      `
      : `
        <div class="critical-pack-strip is-clear">
          <strong>Critical items are packed.</strong>
          <p>Great. Continue with remaining non-critical items.</p>
        </div>
      `;

    return `
      <div class="step-3-main">
        ${criticalStrip}
        <div class="step3-commandbar" role="region" aria-label="Bring list controls">
          <div class="step3-commandbar-inner">
            <div class="step3-search">
              <input type="text" id="gearSearch" class="input-field" placeholder="Search items..." value="${state.searchTerm}" aria-label="Search items">
              <div style="position:absolute; left:1rem; top:50%; transform:translateY(-50%); color:var(--text-light); pointer-events:none;">
                <svg class="icon-svg-sm" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              </div>
            </div>
            <div class="step3-filters" aria-label="Filters">
              <button class="filter-pill ${state.filterMode === 'missing' ? 'active' : ''}" onclick="setFilter('missing')">Missing (${filterCounts.missing})</button>
              <button class="filter-pill ${state.filterMode === 'critical' ? 'active' : ''}" onclick="setFilter('critical')">Critical (${filterCounts.critical})</button>
              <button class="filter-pill ${state.filterMode === 'all' ? 'active' : ''}" onclick="setFilter('all')">All (${filterCounts.all})</button>
            </div>
            <div class="step3-toggle-wrap">
              <span>Packing mode</span>
              <label class="toggle-switch ${!state.showPacked ? 'is-on' : ''}" role="switch" aria-checked="${!state.showPacked}" onclick="toggleShowPacked()">
                <input type="checkbox" ${!state.showPacked ? 'checked' : ''} tabindex="-1" aria-hidden="true">
                <span class="toggle-thumb"></span>
              </label>
            </div>
            <div class="step3-actions">
              <span class="${metrics.criticalMissing.length > 0 ? 'step3-action-warn' : 'step3-action-good'}">${metrics.criticalMissing.length > 0 ? `${metrics.criticalMissing.length} critical remaining` : 'All critical packed'}</span>
            </div>
          </div>
        </div>

        ${renderStep3MobileSidebar()}

        <div id="step-3-categories-mount"></div>

      </div>
    `;
  }

  function renderStep3Review(fullList) {
    const included = fullList.filter(i => state.gear[i.id]);
    const criticalMissing = fullList.filter(i => i.isCritical && !state.gear[i.id]);
    const customItems = fullList.filter(i => i.source === 'userAdded');
    const customByCat = customItems.reduce((acc, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    }, {});

    const categories = getStep3Categories(fullList);
    const includedByCat = categories.map(cat => ({
      cat,
      items: included.filter(i => i.category === cat || (cat === 'Flight Gear' && i.category === 'Flight Gear'))
    })).filter(entry => entry.items.length > 0);

    const criticalList = criticalMissing.length
      ? `<div class="review-list">
           ${criticalMissing.map(item => `<div class="review-item"><span>${item.label}</span><span class="meta">Critical</span></div>`).join('')}
         </div>`
      : `<div class="config-callout success" style="margin:0;">All critical items are covered. <span>✅</span></div>`;

    const customList = customItems.length
      ? Object.entries(customByCat).map(([cat, items]) => `
          <div style="margin-top:0.5rem;">
            <div style="font-weight:700; font-size:0.85rem; color:var(--text-muted); text-transform:uppercase; letter-spacing:0.04em;">${cat}</div>
            <div class="review-list" style="margin-top:0.35rem;">
              ${items.map(item => `<div class="review-item"><span>${item.label}</span><span class="meta">Custom</span></div>`).join('')}
            </div>
          </div>
        `).join('')
      : `<div class="text-muted" style="font-size:0.85rem;">No custom items added.</div>`;

    const includedList = includedByCat.map(entry => {
      const isOpen = state.reviewSectionsOpen[entry.cat] ?? false;
      return `
        <div style="margin-top:0.5rem;">
          <div class="review-toggle" onclick="toggleReviewSection('${entry.cat}')">
            <div>${entry.cat}</div>
            <span>${entry.items.length} items • ${isOpen ? 'Hide' : 'Show'}</span>
          </div>
          <div style="display:${isOpen ? 'grid' : 'none'}; gap:0.4rem; margin-top:0.4rem;">
            ${entry.items.map(item => `
              <div class="review-item">
                <span>${item.label}${item.countable ? ` (x${item.quantity})` : ''}</span>
                <span class="meta">${item.source === 'userAdded' ? 'Custom' : 'Included'}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="step-3-main">
        ${renderStep3MobileSidebar()}
        <div class="step3-config">
          <div class="review-panel">
            <h4>Critical check</h4>
            ${criticalList}
          </div>
          <div class="review-panel">
            <h4>Custom items</h4>
            ${customList}
          </div>
          <div class="review-panel">
            <h4>Included items</h4>
            ${includedList || `<div class="text-muted" style="font-size:0.85rem;">No items included yet. Go back and add recommendations.</div>`}
          </div>
        </div>
      </div>
    `;
  }

  function renderStep3() {
    const container = document.getElementById('step-3');
    const fullList = getFullGearList();
    syncStep3State(fullList);
    const totalConfigureSteps = getConfigureSteps(fullList).length;
    if (state.configureStep > totalConfigureSteps) state.configureStep = totalConfigureSteps;
    if (!['configure', 'pack', 'review'].includes(state.step3Tab)) state.step3Tab = 'configure';

    if (state.step3Tab === 'pack' && !state.packViewInit) {
      state.filterMode = 'missing';
      state.showPacked = false;
      state.packCatsOpen = {};
      state.packGroupOpen = {};
      state.packViewInit = true;
    }

    const metrics = getStep3Metrics(fullList);
    const criticalAll = fullList.filter(i => i.isCritical);
    const missingCount = metrics.missing.length;

    const filterCounts = {
      all: state.step3Tab === 'pack' ? metrics.included.length : fullList.length,
      missing: missingCount,
      critical: state.step3Tab === 'pack' ? metrics.criticalIncluded.length : criticalAll.length
    };

    const criticalExcluded = fullList.filter(i => i.isCritical && !state.gear[i.id]);
    const criticalBadge = criticalExcluded.length > 0
      ? `<span class="stat-chip crit">${criticalExcluded.length} critical not included</span>`
      : `<span class="stat-chip" style="color:#047857;background:#ecfdf3;border-color:#a7f3d0;">All critical covered</span>`;

    const mainContent = state.step3Tab === 'configure'
      ? renderStep3Configure(fullList, metrics)
      : state.step3Tab === 'pack'
        ? renderStep3Pack(fullList, metrics, filterCounts)
        : renderStep3Review(fullList);

    const modeMeta = {
      configure: {
        title: 'Configure what belongs in this trip bag',
        desc: 'Decide inclusion by category. Prioritize critical items first, then refine optional gear.'
      },
      pack: {
        title: 'Pack what you decided to bring',
        desc: 'Use filters and category sections to clear missing items with minimum scanning.'
      },
      review: {
        title: 'Final review before generating briefing',
        desc: 'Confirm critical coverage, included gear, and custom additions before summary output.'
      }
    };
    const activeMeta = modeMeta[state.step3Tab] || modeMeta.configure;
    const step3CtaLabel = state.step3Tab === 'review'
      ? 'Generate Briefing'
      : state.step3Tab === 'pack'
        ? 'Continue to Review'
        : 'Continue to Pack';
    const step3BackLabel = (state.step3Tab === 'configure' && state.configureStep === 1)
      ? 'Back to Plans'
      : 'Back';

    const subSteps = [
      { key: 'configure', label: '3A', text: 'Configure' },
      { key: 'pack', label: '3B', text: 'Pack' },
      { key: 'review', label: '3C', text: 'Review' }
    ];

    container.innerHTML = `
      <div class="wizard-step step-3-shell">
        <div class="step-3-header">
          <div>
            <h2 class="step-3-title">Gear & Bring List</h2>
            <p class="step-3-sub">Configure by category, then pack fast in checklist mode.</p>
          </div>
          <div class="step-3-stats">
            <span class="stat-chip">Included <strong>${metrics.included.length}</strong></span>
            <span class="stat-chip">Packed <strong>${metrics.packed.length}</strong></span>
            ${criticalBadge}
          </div>
        </div>

        <div class="step3-substepper" role="tablist" aria-label="Bring list workflow">
          ${subSteps.map((step, idx) => {
            const isActive = state.step3Tab === step.key;
            const isDone = subSteps.findIndex(s => s.key === state.step3Tab) > idx;
            return `
              <div class="step3-substep ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}" role="tab" aria-selected="${isActive}" onclick="setStep3Tab('${step.key}')">
                <div class="step-dot">${step.label}</div>
                ${step.text}
              </div>
            `;
          }).join('')}
        </div>

        <div class="step-3-grid" id="step3-panel" role="tabpanel">
          <div class="step-3-main-wrap">
            <div class="step3-mode-intro">
              <h3>${activeMeta.title}</h3>
              <p>${activeMeta.desc}</p>
            </div>
            <div class="step3-nav-bar">
              <button class="btn btn-secondary" onclick="window.wizardController.prevStep()">${step3BackLabel}</button>
              <button class="btn btn-primary" onclick="window.wizardController.nextStep()">${step3CtaLabel}</button>
            </div>
            ${mainContent}
          </div>
          <aside class="step-3-sidebar">
            <div id="sidebar-mount"></div>
          </aside>
        </div>
      </div>
    `;

    const searchEl = document.getElementById('gearSearch');
    if (searchEl) {
      searchEl.addEventListener('input', (e) => {
        state.searchTerm = e.target.value.toLowerCase();
        renderChecklistCategories(state.step3Tab);
      });
    }

    if (state.step3Tab === 'pack') {
      renderChecklistCategories(state.step3Tab);
    }
    renderSidebar();
  }

  function renderSidebar() {
    const mount = document.getElementById('sidebar-mount');
    const mobileMount = document.getElementById('sidebar-mobile-mount');
    const fullList = getFullGearList();
    const plan = buildPackPlan(state);
    const metrics = getStep3Metrics(fullList);

    const progressPct = metrics.included.length ? Math.round((metrics.packed.length / metrics.included.length) * 100) : 0;
    const missingByCat = getStep3Categories(fullList).map(cat => {
      const count = fullList.filter(i => i.category === cat && state.gear[i.id] && !state.packedItems[i.id]).length;
      return { cat, count, slug: slugifyCategory(cat) };
    }).filter(entry => entry.count > 0);

    const bringMissingCount = fullList.filter(i => !state.gear[i.id]).length;

    const riskScore = Math.max(0, (metrics.criticalMissing.length * 3) + Math.max(0, Math.ceil(missingByCat.length / 2)));
    const riskLabel = riskScore >= 6 ? 'High attention needed' : (riskScore >= 3 ? 'Moderate attention' : 'Low risk');
    const riskTone = riskScore >= 6 ? 'risk-high' : (riskScore >= 3 ? 'risk-med' : 'risk-low');

    let html = `
      <div class="sidebar-card risk-card ${riskTone}">
         <div class="sidebar-title">Risk Radar</div>
         <div class="sb-row"><span>Status</span><strong>${riskLabel}</strong></div>
         <div class="sb-row"><span>Critical not packed</span><strong>${metrics.criticalMissing.length}</strong></div>
         <div class="sb-row"><span>Categories with missing</span><strong>${missingByCat.length}</strong></div>
         <div style="margin-top:0.75rem;">
            ${metrics.criticalMissing.length > 0
              ? `<button class="btn btn-secondary btn-sm" onclick="packAllCriticalStep3()">Resolve critical first</button>`
              : `<span class="step3-action-good">Critical coverage complete</span>`}
         </div>
      </div>
    `;

    // --- 1. PACKING PROGRESS ---
    html += `
      <div class="sidebar-card">
         <div class="sidebar-title">Packing Progress</div>
         <div class="sb-row">
            <span>Packed</span>
            <span><strong>${metrics.packed.length}</strong> / ${metrics.included.length}</span>
         </div>
         <div class="progress-track" style="margin:0.5rem 0 0.75rem;">
            <div class="progress-fill" style="width:${progressPct}%;"></div>
         </div>
         <div class="sb-row">
            <span>Critical packed</span>
            <span><strong>${metrics.criticalPacked.length}</strong> / ${metrics.criticalIncluded.length}</span>
         </div>
      </div>
    `;

    // --- 2. WHAT'S MISSING ---
    html += `
      <div class="sidebar-card">
        <div class="sidebar-title">What's Missing</div>
        ${missingByCat.length === 0 ? `<div class="text-muted" style="font-size:0.85rem;">All packed. ✅</div>` : `
          <div class="missing-list">
            ${missingByCat.map(entry => `
              <a class="missing-link" href="#cat-${entry.slug}">
                <span>${entry.cat}</span>
                <strong>${entry.count}</strong>
              </a>
            `).join('')}
          </div>
        `}
      </div>
    `;

    // --- 3. TRIP SUMMARY ---
    const workoutFlag = state.workout.planned ? '<span class="sb-tag">🏋️ Workout</span>' : '';
    const outdoorFlag = state.outdoor.planned ? '<span class="sb-tag">🌲 Outdoors</span>' : '';
    let weatherTags = '';

    let hasRain=false, hasCold=false, hasWind=false;
    state.overnights.forEach(ov => {
        const date = ov.date || getISODate(0);
        const w = WeatherService.cache[`daily:${ov.code}:${date}`];
        if(w) {
            if(w.code >= 51 || w.precip > 40) hasRain=true;
            if(w.low < 40) hasCold=true;
            if(w.wind >= 15) hasWind=true;
        }
    });
    if(hasRain) weatherTags += '<span class="sb-tag rain">☔ Rain</span>';
    if(hasCold) weatherTags += '<span class="sb-tag cold">❄️ Cold</span>';
    if(hasWind) weatherTags += '<span class="sb-tag warn">💨 Windy</span>';

    const cities = state.overnights.map(o => o.code || '?').join(' → ');

    html += `
      <div class="sidebar-card">
         <div class="sidebar-title">Trip Summary</div>
         <div class="sb-row">
            <span class="sb-label">Route</span>
            <span class="sb-val">${cities}</span>
         </div>
         <div class="sb-row">
            <span class="sb-label">Length</span>
            <span class="sb-val">${state.tripLength} Days</span>
         </div>
         <div class="sb-row">
            <span class="sb-label">Overnights</span>
            <span class="sb-val">${state.overnights.length}</span>
         </div>
         <div class="sb-tags">
            ${workoutFlag} ${outdoorFlag} ${weatherTags}
         </div>
      </div>
    `;

    // --- 4. OVERNIGHTS TIMELINE ---
    let timelineHtml = '';
    const visibleOvernights = state.overnights.slice(0, 4);
    visibleOvernights.forEach(ov => {
        const date = ov.date || getISODate(0);
        let wInfo = WeatherService.cache[`daily:${ov.code}:${date}`] || null;

        let wIcon = '☁️';
        let wTemp = '--';
        if(wInfo) {
            const cond = WeatherService.getCondition(wInfo.code);
            wIcon = cond.icon;
            wTemp = `${wInfo.high}°/${wInfo.low}°`;
        }

        const dateObj = new Date(date);
        const dateStr = (dateObj.getMonth()+1) + '/' + (dateObj.getDate());

        timelineHtml += `
          <div style="display:flex; justify-content:space-between; padding:0.45rem 0; border-bottom:1px dashed var(--border-light); font-size:0.85rem;">
             <div>${dateStr} <span style="font-weight:600;">${ov.code}</span></div>
             <div style="display:flex; gap:0.5rem; color:var(--text-muted);">
                <span>${wTemp}</span>
                <span>${wIcon}</span>
             </div>
          </div>
        `;
    });

    if(state.overnights.length > 0) {
        html += `
          <div class="sidebar-card">
             <div class="sidebar-title">Overnights & Weather</div>
             <div style="margin-top:0.5rem;">${timelineHtml}</div>
             ${state.overnights.length > 4 ? `<div style="text-align:center; font-size:0.75rem; color:var(--text-light); margin-top:0.5rem;">+ ${state.overnights.length - 4} more</div>` : ''}
          </div>
        `;
    }

    // --- 5. SMART SUGGESTIONS ---
    const suggestions = [];
    const getQty = (id) => state.gearQuantities[id] || 0;
    const has = (id) => !!state.gear[id];
    const isUserSet = (id) => !!state.gearUserAdjusted[id];
    const uniformExpected = plan.quantitiesById?.['c-uniform-shirt'] || Math.max(1, state.tripLength);

    if(hasRain && !has('c-rain-shell')) {
        suggestions.push({ text: 'Rain expected → add Rain shell', action: 'Add', fn: `applySuggestion('add', 'c-rain-shell', 1, 'Rain shell', 'Clothing')`, type: 'warn' });
    }
    if(hasCold && !has('c-warm-layer')) {
        suggestions.push({ text: 'Cold temps → add Insulated layer', action: 'Add', fn: `applySuggestion('add', 'c-warm-layer', 1, 'Insulated layer', 'Clothing')`, type: 'warn' });
    }
    if(getQty('c-uniform-shirt') < uniformExpected && !isUserSet('c-uniform-shirt')) {
        suggestions.push({ text: `Trip length implies ${uniformExpected} Uniform Shirts`, action: 'Fix', fn: `applySuggestion('fix', 'c-uniform-shirt', ${uniformExpected})` });
    }
    if(state.workout.planned && !has('c-gym-shirt') && !has('c-gym-shorts')) {
        suggestions.push({ text: 'Workout planned → add gym clothes', action: 'Add', fn: `applySuggestion('add-kit')`, type: 'warn' });
    }

    if(suggestions.length > 0) {
        const listHtml = suggestions.slice(0, 4).map(s => `
           <div class="sug-card" style="${s.type === 'warn' ? 'border-left:3px solid #f59e0b;' : 'border-left:3px solid #3b82f6;'}">
              <div class="sug-text">${s.text}</div>
              <button class="btn-sug ${s.action==='Add' ? 'btn-sug-add' : 'btn-sug-fix'}" onclick="${s.fn}">${s.action}</button>
           </div>
        `).join('');

        html += `
          <div class="sidebar-card">
             <div class="sidebar-title">Smart Suggestions</div>
             ${listHtml}
          </div>
        `;
    }

    // --- 6. ACTIONS ---
    html += `
      <div class="sidebar-card">
        <div class="sidebar-title">Actions</div>
        <div class="sidebar-actions-grid">
          <button class="btn btn-secondary btn-sm" onclick="bringAllMissingItems()" ${bringMissingCount === 0 ? 'disabled' : ''}>Include all remaining</button>
          <button class="btn btn-ghost btn-sm sidebar-more-toggle" onclick="toggleSidebarMoreActions()" aria-expanded="${state.step3MoreActionsOpen ? 'true' : 'false'}">${state.step3MoreActionsOpen ? 'Fewer actions' : 'More actions'}</button>
          <div class="sidebar-more-actions" style="display:${state.step3MoreActionsOpen ? 'grid' : 'none'};">
            <button class="btn btn-secondary btn-sm" onclick="window.triggerPrint()">Print checklist</button>
          </div>
        </div>
      </div>
    `;

    mount.innerHTML = html;
    if (mobileMount) mobileMount.innerHTML = html;
  }

  function renderChecklistCategories(mode = 'configure') {
    const mount = document.getElementById('step-3-categories-mount');
    mount.innerHTML = '';

    const fullList = getFullGearList();
    const allCats = getStep3Categories(fullList);
    const isPackView = mode === 'pack';
    let hasItems = false;

    const matchesSearch = (item) => !state.searchTerm || item.label.toLowerCase().includes(state.searchTerm);
    const allowCriticalOnly = state.filterMode === 'critical';

    allCats.forEach(cat => {
      const catAll = fullList.filter(i => i.category === cat);
      if (catAll.length === 0) return;

      const catIncluded = catAll.filter(i => state.gear[i.id]);
      const catPacked = catIncluded.filter(i => state.packedItems[i.id]);
      const catMissing = catIncluded.filter(i => !state.packedItems[i.id]);
      const catCriticalCount = catAll.filter(i => i.isCritical).length;
      const catCriticalMissing = catMissing.filter(i => i.isCritical).length;

      if (isPackView && catIncluded.length === 0) return;

      let isOpen = true;
      if (isPackView) {
        if (state.packCatsOpen[cat] === undefined) state.packCatsOpen[cat] = catMissing.length > 0;
        isOpen = state.packCatsOpen[cat];
      } else {
        if (state.gearCatsOpen[cat] === undefined) state.gearCatsOpen[cat] = true;
        isOpen = state.gearCatsOpen[cat];
      }

      const slug = slugifyCategory(cat);
      const catEl = document.createElement('div');
      catEl.className = `category-card ${catCriticalCount ? 'has-critical' : ''} ${catCriticalMissing ? 'has-critical-missing' : ''}`.trim();
      catEl.id = `cat-${slug}`;

      const catMetrics = `
        <div class="cat-metrics">
          <span class="cat-metric">Included <strong>${catIncluded.length}</strong></span>
          <span class="cat-metric">Packed <strong>${catPacked.length}</strong></span>
          <span class="cat-metric">Missing <strong>${catMissing.length}</strong></span>
          ${catCriticalCount ? `<span class="cat-metric crit-metric">Critical <strong>${catCriticalCount}</strong></span>` : ''}
        </div>
      `;

      const headerActions = isPackView
        ? `<div class="cat-actions">
             <span class="action-link" onclick="event.stopPropagation(); packAllCategoryStep3('${cat}')" style="${catMissing.length === 0 ? 'opacity:0.5;pointer-events:none;' : ''}">Pack all</span>
           </div>`
        : `<div class="cat-actions">
             <span class="action-link" onclick="event.stopPropagation(); bulkToggleStep3('${cat}', true)">Include all</span>
           </div>`;

      const header = `
        <div class="cat-header">
          <div class="cat-header-top">
            <button class="cat-header-btn" aria-expanded="${isOpen}" aria-controls="cat-panel-${slug}" onclick="toggleCatStep3('${cat}', '${isPackView ? 'pack' : 'configure'}')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;transform:${isOpen ? 'rotate(180deg)' : 'rotate(0)'};transition:transform 0.2s; color:var(--text-light);"><polyline points="6 9 12 15 18 9"/></svg>
              ${cat}
            </button>
            ${headerActions}
          </div>
          ${catMetrics}
        </div>
      `;

      let bodyHtml = '';

      if (!isPackView) {
        let items = catAll.filter(item => {
          if (!matchesSearch(item)) return false;
          if (state.filterMode === 'missing' && !(state.gear[item.id] && !state.packedItems[item.id])) return false;
          if (allowCriticalOnly && !item.isCritical) return false;
          return true;
        });

        if (items.length === 0 && state.addingItemTo !== cat) return;
        hasItems = true;

        const rows = items.map(item => {
          const isIncluded = !!state.gear[item.id];
          return `
            <div class="gear-row ${isIncluded ? 'is-included' : 'is-excluded'} ${item.isCritical ? 'is-critical' : ''}" onclick="toggleGearStep3('${item.id}')">
              <div class="icon-circle">${getIcon(item.label)}</div>
              <div class="check-label gear-name">
                 ${item.label}
                 ${item.countable ? `<span style="opacity:0.6; font-size:0.8rem; margin-left:4px;">(x${item.quantity})</span>` : ''}
              </div>
              <div class="gear-meta" style="display:flex; align-items:center; gap:0.5rem;">
                 ${item.countable ? `
                    <div class="stepper-ctrl" onclick="event.stopPropagation()" style="display:flex; background:var(--bg-body); border-radius:4px; padding:2px;">
                       <button class="qty-stepper-btn" onclick="updateQty('${item.id}', -1)" style="border:none;background:none;cursor:pointer;padding:0 6px;">-</button>
                       <span class="qty-stepper-val" style="font-size:0.85rem; font-weight:600; min-width:16px; text-align:center;">${item.quantity}</span>
                       <button class="qty-stepper-btn" onclick="updateQty('${item.id}', 1)" style="border:none;background:none;cursor:pointer;padding:0 6px;">+</button>
                    </div>
                 ` : ''}
                 ${item.isCritical ? `<span class="tag-pill tag-crit">Crit</span>` : ''}
                 ${item.source === 'tripSuggested' ? `<span class="tag-pill tag-trip">${item.suggestionType ? item.suggestionType : 'Trip'}</span>` : ''}
                 ${item.source === 'userAdded' ? `<span class="tag-pill tag-custom">Custom</span>` : ''}
                 <input type="checkbox" class="check-input" ${isIncluded ? 'checked' : ''} disabled style="accent-color:var(--brand-600);">
              </div>
           </div>
          `;
        }).join('');

        let addRow = '';
        if (state.addingItemTo === cat) {
            addRow = `
              <div class="add-item-row" onclick="event.stopPropagation()" style="padding:0.75rem 1rem; background:var(--bg-body);">
                <div style="display:flex; gap:0.5rem; align-items:center;">
                   <input type="text" id="newItemName" placeholder="Item name" class="input-field" style="height:36px; padding:0 0.5rem; font-size:0.9rem;" autofocus onkeydown="if(event.key==='Enter') saveNewItem()">
                   <label style="display:flex; align-items:center; gap:0.25rem; font-size:0.8rem; font-weight:600; color:var(--text-muted); cursor:pointer; user-select:none;">
                      <input type="checkbox" id="newItemCrit"> Critical
                   </label>
                   <button onclick="saveNewItem()" class="btn btn-secondary btn-sm">Add</button>
                   <button onclick="cancelAddItem()" class="btn btn-secondary btn-sm" style="flex:0;">Cancel</button>
                </div>
              </div>
            `;
        } else {
            addRow = `
              <div class="add-item-row" onclick="startAddItem('${cat}')" style="cursor:pointer; color:var(--text-muted); padding:0.75rem 1rem; font-size:0.85rem; font-weight:500; display:flex; align-items:center; gap:0.5rem; transition:color 0.2s;">
                 <svg class="icon-svg-sm" viewBox="0 0 24 24">${SVG_DEFS.plus}</svg> Add item
              </div>
            `;
        }

        bodyHtml = `<div id="cat-panel-${slug}" style="display:${isOpen ? 'block' : 'none'}">${rows}${addRow}</div>`;
      } else {
        const missingItems = catMissing.filter(item => matchesSearch(item) && (!allowCriticalOnly || item.isCritical));
        const packedItems = catPacked.filter(item => matchesSearch(item) && (!allowCriticalOnly || item.isCritical));

        if (state.filterMode === 'missing' && missingItems.length === 0 && packedItems.length === 0) return;
        if (state.filterMode === 'critical' && missingItems.length === 0 && packedItems.length === 0) return;

        hasItems = true;

        const missingRows = missingItems.map(item => {
          return `
            <div class="gear-row ${item.isCritical ? 'is-critical' : ''}" onclick="togglePackedStep3('${item.id}')">
              <div class="icon-circle">${getIcon(item.label)}</div>
              <div class="check-label gear-name">
                 ${item.label}
                 ${item.countable ? `<span style="opacity:0.6; font-size:0.8rem; margin-left:4px;">(x${item.quantity})</span>` : ''}
              </div>
              <div class="gear-meta" style="display:flex; align-items:center; gap:0.5rem;">
                 ${item.isCritical ? `<span class="tag-pill tag-crit">Crit</span>` : ''}
                 ${item.source === 'tripSuggested' ? `<span class="tag-pill tag-trip">${item.suggestionType ? item.suggestionType : 'Trip'}</span>` : ''}
                 ${item.source === 'userAdded' ? `<span class="tag-pill tag-custom">Custom</span>` : ''}
                 <input type="checkbox" class="check-input" ${state.packedItems[item.id] ? 'checked' : ''} onclick="event.stopPropagation();" onchange="togglePackedStep3('${item.id}')" style="accent-color:var(--brand-600);">
              </div>
            </div>
          `;
        }).join('');

        if (state.packGroupOpen[cat] === undefined) state.packGroupOpen[cat] = false;
        const packedOpen = state.showPacked ? true : state.packGroupOpen[cat];
        const packedRows = packedItems.map(item => `
          <div class="gear-row is-packed ${item.isCritical ? 'is-critical' : ''}" onclick="togglePackedStep3('${item.id}')">
            <div class="icon-circle">${getIcon(item.label)}</div>
            <div class="check-label gear-name">
               ${item.label}
               ${item.countable ? `<span style="opacity:0.6; font-size:0.8rem; margin-left:4px;">(x${item.quantity})</span>` : ''}
            </div>
            <div class="gear-meta" style="display:flex; align-items:center; gap:0.5rem;">
               ${item.isCritical ? `<span class="tag-pill tag-crit">Crit</span>` : ''}
               ${item.source === 'tripSuggested' ? `<span class="tag-pill tag-trip">${item.suggestionType ? item.suggestionType : 'Trip'}</span>` : ''}
               ${item.source === 'userAdded' ? `<span class="tag-pill tag-custom">Custom</span>` : ''}
               <input type="checkbox" class="check-input" checked onclick="event.stopPropagation();" onchange="togglePackedStep3('${item.id}')" style="accent-color:var(--brand-600);">
            </div>
          </div>
        `).join('');

        const packedHeader = packedItems.length > 0 ? `
          <div class="packed-subheader" role="button" tabindex="0" aria-expanded="${packedOpen}" aria-controls="packed-${slug}" onclick="togglePackGroup('${cat}')" onkeydown="if(event.key==='Enter' || event.key===' ') { event.preventDefault(); togglePackGroup('${cat}'); }">
            Packed (${packedItems.length})
            <span style="color:var(--text-light); font-size:0.7rem;">${packedOpen ? 'Hide' : 'Show'}</span>
          </div>
        ` : '';

        bodyHtml = `
          <div id="cat-panel-${slug}" style="display:${isOpen ? 'block' : 'none'}">
            ${missingRows || `<div class="empty-hint" style="padding:0.75rem 1rem; color:var(--text-muted);">No missing items in this category.</div>`}
            ${packedHeader}
            <div id="packed-${slug}" style="display:${packedOpen ? 'block' : 'none'}">
              ${packedRows}
            </div>
          </div>
        `;
      }

      catEl.innerHTML = header + bodyHtml;
      mount.appendChild(catEl);
    });

    if (!hasItems) {
      mount.innerHTML = `<div class="empty-hint" style="text-align:center; padding:2rem; color:var(--text-muted);">No items match your filters.</div>`;
    }
  }

  // --- ACTIONS ---
  registerStep3Actions({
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
    documentRef: document,
    windowRef: window
  });

  // --- OVERNIGHTS ---
  function getISODate(offset) {
    return getISODateByOffset(offset);
  }
  function regenerateOvernights(len) {
     state.overnights = createOvernightsForTripLength(len, getISODate);
     if(document.getElementById('overnights-list')) renderOvernights();
  }
  function addOvernight() {
     state.overnights = appendOvernight(state.overnights, getISODate);
     if(document.getElementById('overnights-list')) renderOvernights();
     persistState();
  }
  const overnightsController = createOvernightsController({
    getOvernights: () => state.overnights,
    setOvernights: (value) => {
      state.overnights = value;
    },
    getAirports: () => AIRPORTS,
    renderOvernightRow,
    getAirportAutocompleteMatches,
    renderAirportAutocomplete,
    persistState,
    openDatePicker: (input) => window.SimplePicker?.open?.(input)
  });

  function renderOvernights() {
    overnightsController.render();
  }

  // --- SUMMARY (Step 4) ---
  const summaryRenderer = createSummaryRenderer({
    state,
    buildPackPlan,
    getFullGearList,
    getISODate,
    getIcon,
    WeatherService,
    persistState,
    updateUI,
    scrollToTool: window.scrollToTool
  });

  function generateSummary() {
    summaryRenderer.generateSummary();
  }

  function renderSummaryRedesign() {
    summaryRenderer.renderSummary();
  }

  summaryRenderer.registerActions();

  init();

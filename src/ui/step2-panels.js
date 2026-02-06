export function getPrimaryActivityMode(state) {
  if (state.workout.planned && state.outdoor.planned) return 'both';
  if (state.workout.planned) return 'workout';
  if (state.outdoor.planned) return 'outdoor';
  return 'none';
}

export function renderStep2AdvancedExposurePanel({ state, exposureOptions, getIcon }) {
  const conditionChips = exposureOptions.map((opt) => {
    const isSelected = state.outdoor.conditions.includes(opt.id);
    return `
      <button type="button" class="chip ${isSelected ? 'is-selected' : ''}" aria-pressed="${isSelected}" onclick="toggleExposureCondition('${opt.id}')">
        <span class="chip-icon">${getIcon(opt.label)}</span>
        <span>${opt.label}</span>
        <span class="chip-check">✓</span>
      </button>
    `;
  }).join('');

  return `
    <div class="step2-advanced-panel">
      <div class="wizard-row">
        <div class="row-label">
          <span>Outside Exposure</span>
          <small>Only tweak if weather risk or long outdoor time.</small>
        </div>
        <div class="segmented" role="group" aria-label="Exposure level">
          ${['Minimal', 'Moderate', 'Heavy'].map((opt) => `
            <button class="seg-btn ${state.outdoor.exposureLevel === opt ? 'is-active' : ''}" onclick="setExposureLevel('${opt}')">${opt}</button>
          `).join('')}
        </div>
      </div>
      <div class="chip-grid compact" role="group" aria-label="Exposure conditions">
        ${conditionChips}
      </div>
    </div>
  `;
}

export function renderStep2ActivityPanel({
  state,
  mode,
  focusSummary,
  conditionsSummary,
  advancedExposurePanel
}) {
  const modes = [
    { id: 'none', label: 'Recovery Mode', sub: 'No extra activity' },
    { id: 'workout', label: 'Workout Focus', sub: 'Gym sessions' },
    { id: 'outdoor', label: 'Outside Time', sub: 'Walking/exploring' },
    { id: 'both', label: 'Both', sub: 'Workout + outside' }
  ];
  const modeCards = modes.map((opt) => `
    <button type="button" class="decision-card ${mode === opt.id ? 'is-active' : ''}" onclick="setPrimaryActivityMode('${opt.id}')">
      <div class="decision-title">${opt.label}</div>
      <div class="decision-sub">${opt.sub}</div>
    </button>
  `).join('');

  return `
    <section class="step2-panel" id="step2-activity">
      <div class="step2-panel-head">
        <h3>1. Activity Profile</h3>
        <p>Start with one choice. This drives most clothing recommendations.</p>
      </div>
      <div class="decision-grid">${modeCards}</div>

      ${state.workout.planned ? `
        <div class="step2-inline-grid">
          <div class="step2-control-card">
            <div class="mini-label">Workout Sessions</div>
            <div class="qty-stepper" role="group" aria-label="Workout sessions">
              <button class="qty-stepper-btn" onclick="updateWorkoutSessions(-1)" aria-label="Decrease">-</button>
              <div class="qty-stepper-val" aria-live="polite">${state.workout.sessions}</div>
              <button class="qty-stepper-btn" onclick="updateWorkoutSessions(1)" aria-label="Increase">+</button>
            </div>
          </div>
          <div class="step2-control-card">
            <div class="mini-label">Rewear Preference</div>
            <div class="segmented" role="group" aria-label="Rewear workout gear">
              ${['Never', 'Sometimes', 'Always'].map((opt) => `
                <button class="seg-btn ${state.workout.rewear === opt ? 'is-active' : ''}" onclick="setWorkoutRewear('${opt}')">${opt}</button>
              `).join('')}
            </div>
          </div>
        </div>
        <div class="step2-note">Workout focus: ${focusSummary}</div>
      ` : ''}

      ${(state.outdoor.planned || mode === 'both') ? `
        <div class="step2-advanced-wrap">
          <button class="btn btn-secondary btn-sm" onclick="toggleStep2Advanced()">
            ${state.step2AdvancedOpen ? 'Hide' : 'Show'} Advanced Weather Adjustments
          </button>
          <span class="step2-note">${conditionsSummary}</span>
        </div>
        ${state.step2AdvancedOpen ? advancedExposurePanel : ''}
      ` : ''}
    </section>
  `;
}

export function renderStep2PackingPanel({ state, basicsMultiplier, impactPreview }) {
  return `
    <section class="step2-panel" id="step2-packing">
      <div class="step2-panel-head">
        <h3>2. Packing Strategy</h3>
        <p>Set how lean or prepared you want the base bag to be.</p>
      </div>
      <div class="decision-grid decision-grid-3">
        ${['Light', 'Normal', 'Extra'].map((opt) => `
          <button type="button" class="decision-card ${state.packStyle === opt ? 'is-active' : ''}" onclick="setPackStyle('${opt}')">
            <div class="decision-title">${opt}</div>
            <div class="decision-sub">${opt === 'Light' ? 'Lean bag' : opt === 'Normal' ? 'Balanced' : 'Prepared'}</div>
          </button>
        `).join('')}
      </div>
      ${impactPreview([
        `Pack style: ${state.packStyle}`,
        `Basics multiplier: ${basicsMultiplier.toFixed(2)}x`,
        'Laundry and commute handled in next sections'
      ])}
    </section>
  `;
}

export function renderStep2LaundryPanel({ state }) {
  return `
    <section class="step2-panel" id="step2-laundry">
      <div class="step2-panel-head">
        <h3>3. Laundry Plan</h3>
        <p>Simple toggle: if laundry is available, we reduce repeat clothing volume.</p>
      </div>
      <div class="step2-control-card">
        <div class="mini-label">Laundry Available</div>
        <label class="toggle-switch ${state.laundryEnabled ? 'is-on' : ''}">
          <input type="checkbox" ${state.laundryEnabled ? 'checked' : ''} onchange="toggleLaundry(this.checked)">
          <span class="toggle-thumb"></span>
        </label>
      </div>
      <div class="step2-note">${state.laundryEnabled ? 'Laundry enabled for this trip' : 'Laundry disabled for this trip'}</div>
    </section>
  `;
}

export function renderStep2CommutePanel({ state, commuteDays }) {
  return `
    <section class="step2-panel" id="step2-commute">
      <div class="step2-panel-head">
        <h3>4. Commute Buffer</h3>
        <p>Only use this if positioning/rest days are outside your trip length.</p>
      </div>
      <div class="step2-inline-grid">
        <div class="step2-control-card">
          <div class="mini-label">Commute Buffer</div>
          <label class="toggle-switch ${state.commute.planned ? 'is-on' : ''}">
            <input type="checkbox" ${state.commute.planned ? 'checked' : ''} onchange="setCommutePlanned(this.checked)">
            <span class="toggle-thumb"></span>
          </label>
        </div>
        <div class="step2-note">${state.commute.planned ? `+${commuteDays} day${commuteDays === 1 ? '' : 's'} selected` : 'No commute days added'}</div>
      </div>
      ${state.commute.planned ? `
        <div class="step2-inline-grid">
          <div class="step2-control-card">
            <div class="mini-label">Days Before Report</div>
            <div class="qty-stepper" role="group" aria-label="Buffer days before">
              <button class="qty-stepper-btn" onclick="updateCommuteDays('before', -1)" aria-label="Decrease">-</button>
              <div class="qty-stepper-val">${state.commute.beforeDays}</div>
              <button class="qty-stepper-btn" onclick="updateCommuteDays('before', 1)" aria-label="Increase">+</button>
            </div>
          </div>
          <div class="step2-control-card">
            <div class="mini-label">Days After Release</div>
            <div class="qty-stepper" role="group" aria-label="Buffer days after">
              <button class="qty-stepper-btn" onclick="updateCommuteDays('after', -1)" aria-label="Decrease">-</button>
              <div class="qty-stepper-val">${state.commute.afterDays}</div>
              <button class="qty-stepper-btn" onclick="updateCommuteDays('after', 1)" aria-label="Increase">+</button>
            </div>
          </div>
        </div>
        <div class="step2-note">Buffer days add extra basics and comfort items.</div>
      ` : ''}
    </section>
  `;
}

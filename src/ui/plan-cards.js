export function renderWizardCard({
  id,
  icon,
  title,
  helper,
  optional,
  enabled,
  summaryChips,
  content,
  expanded
}) {
  const toggleId = `${id}-toggle`;
  const statusLabel = optional ? (enabled ? 'On' : 'Off') : 'Always on';
  const statusClass = optional ? (enabled ? 'status-on' : 'status-off') : 'status-lock';
  const chips = (summaryChips || []).filter(Boolean).slice(0, 3);

  return `
    <div class="wizard-card ${expanded ? 'is-expanded' : ''} ${optional && !enabled ? 'is-disabled' : ''}" id="card-${id}">
      <div class="wizard-card-header" onclick="togglePlanCard('${id}')" onkeydown="handleCardKey(event, '${id}')" role="button" tabindex="0" aria-expanded="${expanded}">
        <div class="plan-head-left">
          <div class="wizard-card-icon"><svg class="icon-svg-sm" viewBox="0 0 24 24">${icon}</svg></div>
          <div class="plan-head-text">
            <div class="wizard-card-title">
              <div class="plan-title-row">
                <h3>${title}</h3>
                <span class="plan-flag">${optional ? 'Optional' : 'Required'}</span>
              </div>
              <p>${helper}</p>
            </div>
          </div>
        </div>
        <div class="plan-head-right">
          <div class="plan-chips" aria-label="${title} summary">
            <span class="plan-chip ${statusClass}">${statusLabel}</span>
            ${chips.map((chip) => `<span class="plan-chip">${chip}</span>`).join('')}
          </div>
          <div class="plan-head-actions">
            ${optional ? `
              <label class="toggle-switch ${enabled ? 'is-on' : ''}" onclick="event.stopPropagation()">
                <input id="${toggleId}" type="checkbox" ${enabled ? 'checked' : ''} aria-label="${title} toggle" onchange="togglePlanOptional('${id}', this.checked)">
                <span class="toggle-thumb"></span>
              </label>
            ` : ''}
            <span class="plan-chevron" aria-hidden="true"></span>
          </div>
        </div>
      </div>
      <div class="wizard-card-content">
        <div class="plan-content-body" aria-disabled="${optional && !enabled ? 'true' : 'false'}">
          ${optional && !enabled ? '<div class="plan-disabled-note">Enable this module to customize selections.</div>' : ''}
          ${content}
        </div>
      </div>
    </div>
  `;
}

export function renderImpactPreview(items) {
  const safeItems = items.filter(Boolean).slice(0, 5);
  return `
    <div class="impact-preview" role="status" aria-live="polite">
      <div class="impact-title">What this changes</div>
      <div class="impact-items">
        ${safeItems.map((item) => `<span class="impact-item">${item}</span>`).join('')}
      </div>
    </div>
  `;
}

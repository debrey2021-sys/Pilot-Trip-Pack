export function createSummaryRenderer({
  state,
  buildPackPlan,
  getFullGearList,
  getISODate,
  getIcon,
  WeatherService,
  persistState,
  updateUI,
  scrollToTool
}) {
  function generateSummary() {
    const btn = document.getElementById('nextBtn');
    if (btn) btn.classList.add('btn-loading');

    setTimeout(() => {
      if (btn) btn.classList.remove('btn-loading');
      state.step = 4;
      renderSummary();
      updateUI();
      scrollToTool();
    }, 600);
  }

  function renderSummary() {
    const container = document.getElementById('summary-content');
    container.innerHTML = '';

    const len = state.tripLength;
    const ovCount = state.overnights.length;
    const firstDest = state.overnights[0]?.code || '???';
    const firstDate = state.overnights[0]?.date || 'Date';

    const plan = buildPackPlan(state);
    const selectedItems = getFullGearList().filter((i) => state.gear[i.id]);
    const totalCount = selectedItems.length;
    const packedCount = selectedItems.filter((i) => state.packedItems[i.id]).length;
    const progressPct = Math.round((packedCount / totalCount) * 100) || 0;

    const criticalItems = selectedItems.filter((i) => i.isCritical);
    const critPacked = criticalItems.filter((i) => state.packedItems[i.id]).length;
    const critLeft = criticalItems.length - critPacked;

    const baseCats = ['Flight Gear', 'Clothing', 'Tech & EFB', 'Toiletries', 'Misc'];
    const extraCats = [...new Set(selectedItems.map((i) => i.category))].filter((c) => !baseCats.includes(c));
    const categories = [
      { id: 'Critical Flight Items', items: criticalItems },
      ...baseCats.map((cat) => ({ id: cat, items: selectedItems.filter((i) => !i.isCritical && i.category === cat) })),
      ...extraCats.map((cat) => ({ id: cat, items: selectedItems.filter((i) => !i.isCritical && i.category === cat) }))
    ];

    const headerHtml = `
      <div class="sum-header">
        <div class="container" style="display:flex; justify-content:space-between; align-items:center;">
          <div>
            <h1 style="font-size:1.5rem; font-weight:800; color:var(--text-main); margin:0;">Packing Checklist</h1>
            <div style="font-size:0.9rem; color:var(--text-muted); margin-top:0.25rem;">
               ${len} Days • ${ovCount} Overnights • ${firstDest} (${firstDate})
            </div>
          </div>
          <div class="no-print" style="display:flex; gap:0.75rem; align-items:center;">
             <button class="btn btn-secondary btn-sm" onclick="window.wizardController.startNewBrief()" title="Start Over" style="flex:initial;">New</button>
             <button class="btn btn-primary" onclick="window.triggerPrint()" style="flex:initial; padding:0.6rem 1.25rem; font-size:0.95rem;">
                <svg class="icon-svg-sm" viewBox="0 0 24 24" style="stroke:white; margin-right:0.5rem;"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
                <span>Print Checklist</span>
             </button>
          </div>
        </div>
      </div>
    `;

    let timelineHtml = '';
    state.overnights.forEach((ov) => {
      const date = ov.date || getISODate(0);
      let wTemp = '--';
      let wIcon = '☁️';
      const w = WeatherService.cache[`daily:${ov.code}:${date}`];
      if (w) {
        const cond = WeatherService.getCondition(w.code);
        wIcon = cond.icon;
        wTemp = `${w.high}°/${w.low}°`;
      }
      timelineHtml += `
        <div style="text-align:center; min-width:80px; flex:1; border-right:1px dashed #e2e8f0; padding:0.5rem; last-child:border-right:none;">
           <div style="font-size:0.75rem; color:var(--text-muted);">${date.substring(5)}</div>
           <div style="font-weight:700; color:var(--text-main); font-size:1.1rem;">${ov.code}</div>
           <div style="font-size:1.2rem; margin:0.25rem 0;">${wIcon}</div>
           <div style="font-size:0.8rem; font-weight:600;">${wTemp}</div>
        </div>
      `;
    });

    const wSess = state.workout.planned ? state.workout.sessions : 0;
    const qtyById = plan.quantitiesById || {};
    const getQty = (id, fallback = 1) => {
      if (state.gearQuantities && state.gearQuantities[id] !== undefined) return state.gearQuantities[id];
      if (qtyById[id] !== undefined) return qtyById[id];
      return fallback;
    };
    const uniformShirts = getQty('c-uniform-shirt', state.tripLength);
    const undershirts = getQty('c-undershirt', Math.max(1, state.tripLength));
    const uniformPants = getQty('c-uniform-pants', Math.max(1, Math.ceil(state.tripLength / 2)));
    const dressSocks = getQty('c-socks-dress', Math.max(1, state.tripLength));
    const casual = getQty('c-casual', 1);

    let packingListHtml = '';
    categories.forEach((cat) => {
      if (cat.items.length === 0) return;

      const isAllPacked = cat.items.every((i) => state.packedItems[i.id]);
      const catPackedCount = cat.items.filter((i) => state.packedItems[i.id]).length;
      const isOpen = state.checklistSectionsOpen[cat.id] ?? true;
      if (state.checklistSectionsOpen[cat.id] === undefined) state.checklistSectionsOpen[cat.id] = true;

      const rows = cat.items
        .map((i) => {
          const isPacked = !!state.packedItems[i.id];
          return `
            <div class="chk-item ${isPacked ? 'packed' : ''}" onclick="togglePacked('${i.id}')">
               <div class="chk-box">${isPacked ? '<svg class="icon-svg-sm" viewBox="0 0 24 24" style="stroke:white;"><polyline points="20 6 9 17 4 12"/></svg>' : ''}</div>
               <div style="flex:1; display:flex; align-items:center;">
                  <div style="margin-right:0.75rem;">${getIcon(i.label)}</div>
                  <div class="item-lbl">${i.label}</div>
                  ${i.countable ? `<div class="item-qty">x${i.quantity}</div>` : ''}
               </div>
               <div class="item-meta">
                  ${i.isCritical ? '<span class="tag-pill tag-crit">Crit</span>' : ''}
                  ${i.source === 'tripSuggested' ? `<span class="tag-pill tag-trip">${i.suggestionType ? i.suggestionType : 'Trip'}</span>` : ''}
                  ${i.source === 'userAdded' ? '<span class="tag-pill tag-custom">Custom</span>' : ''}
               </div>
            </div>
          `;
        })
        .join('');

      packingListHtml += `
        <div class="chk-section ${isAllPacked ? 'all-packed' : ''}">
           <div class="chk-header" onclick="toggleSection('${cat.id}')">
              <div style="display:flex; gap:0.5rem; align-items:center;">
                 <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;transform:${isOpen ? 'rotate(180deg)' : 'rotate(0)'};transition:transform 0.2s;"><polyline points="6 9 12 15 18 9"/></svg>
                 ${cat.id} <span style="font-weight:400; color:var(--text-muted); font-size:0.8rem; margin-left:0.5rem;">${catPackedCount}/${cat.items.length}</span>
              </div>
              <button class="btn-text no-print" onclick="event.stopPropagation(); packAllSection('${cat.id}')">Pack All</button>
           </div>
           <div class="chk-content" style="display:${isOpen ? 'block' : 'none'}">${rows}</div>
        </div>
      `;
    });

    container.innerHTML = `
      ${headerHtml}
      <div class="container sum-layout ${state.packingMode ? 'packing-mode' : ''}">
         <div class="sum-main">
            <div class="sum-card print-break-inside-avoid">
               <div style="padding:1rem; background:#f8fafc; border-bottom:1px solid var(--border-light); font-weight:700; color:var(--text-main); display:flex; justify-content:space-between;">
                  <span>Overview</span>
               </div>
               <div style="padding:1.5rem;">
                  <div style="display:flex; overflow-x:auto; padding-bottom:1rem; margin-bottom:1rem; border-bottom:1px solid var(--border-light);">
                     ${timelineHtml}
                  </div>
                  <div class="overview-grid" style="display:grid; grid-template-columns:1fr 1fr; gap:1rem;">
                     <div>
                        <div style="font-size:0.75rem; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin-bottom:0.5rem;">Activity Plan</div>
                        <div style="font-size:0.9rem;">
                           ${state.workout.planned ? `<div>• Workout (${wSess} sessions)</div>` : ''}
                           ${state.outdoor.planned ? `<div>• Outside exposure (${state.outdoor.exposureLevel})</div>` : ''}
                           ${!state.workout.planned && !state.outdoor.planned ? '<div>• No major activities</div>' : ''}
                        </div>
                     </div>
                     <div>
                        <div style="font-size:0.75rem; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin-bottom:0.5rem;">Clothing</div>
                        <div style="font-size:0.9rem;">
                           <div>• ${uniformShirts} Uniform Shirts</div>
                           <div>• ${undershirts} Undershirts</div>
                           <div>• ${uniformPants} Uniform Pants</div>
                           <div>• ${dressSocks} Dress Socks</div>
                           <div>• ${casual} Casual Outfits</div>
                        </div>
                     </div>
                     <div>
                        <div style="font-size:0.75rem; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin-bottom:0.5rem;">Packing Style</div>
                        <div style="font-size:0.9rem;">
                           <div>• ${state.packStyle}</div>
                           <div>• Laundry: ${state.laundryEnabled ? `${state.laundryTiming.replace(/-/g, ' ')}` : 'No'}</div>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
            <div class="no-print" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
               <div>
                 <h3 style="font-weight:800; color:var(--text-main); font-size:1.1rem; margin:0;">Packing Checklist</h3>
                 <div style="font-size:0.85rem; color:var(--text-muted);">Mark items as packed as you go.</div>
               </div>
               <label style="display:flex; align-items:center; gap:0.5rem; cursor:pointer; font-size:0.9rem; font-weight:600;">
                  <input type="checkbox" onchange="togglePackingMode()" ${state.packingMode ? 'checked' : ''}> Hide packed items
               </label>
            </div>
            <div>${packingListHtml}</div>
         </div>
         <aside class="sum-sidebar no-print">
            <div class="sum-card" style="background:linear-gradient(135deg, var(--brand-600), var(--accent-600)); color:white; padding:1.5rem; border:none; box-shadow:var(--shadow-lg);">
               <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem;">
                  <span style="font-weight:700;">Progress</span>
                  <span style="font-weight:600;">${progressPct}%</span>
               </div>
               <div class="progress-bar-bg" style="background:rgba(255,255,255,0.2);">
                  <div class="progress-bar-fill" style="width:${progressPct}%; background:#22c55e;"></div>
               </div>
               <div style="font-size:0.9rem; margin-top:1rem; display:flex; justify-content:space-between; align-items:center;">
                  <span>${critLeft === 0 ? '✅ All critical packed' : `⚠️ ${critLeft} critical left`}</span>
                  ${critLeft > 0 ? '<button class="btn-text" style="color:#fca5a5; font-size:0.8rem;" onclick="packAllCriticalSummary()">Check All</button>' : ''}
               </div>
            </div>
            <div class="sum-card">
               <div style="padding:1rem; font-weight:700; font-size:0.9rem; border-bottom:1px solid #f1f5f9;">Quick Actions</div>
               <div style="padding:0.5rem;">
                  <div class="gear-row" onclick="packAllEverything()">
                     <div class="icon-circle" style="width:24px; height:24px; margin-right:0.5rem;"><svg class="icon-svg-sm" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg></div>
                     <div class="gear-name">Mark All Packed</div>
                  </div>
                  <div class="gear-row" onclick="window.triggerPrint()" style="background:#f0f9ff; border:1px solid #bae6fd; border-radius:8px; margin:4px 0;">
                     <div class="icon-circle" style="width:24px; height:24px; margin-right:0.5rem; color:#0284c7; background:white;"><svg class="icon-svg-sm" viewBox="0 0 24 24"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg></div>
                     <div class="gear-name" style="color:#0369a1; font-weight:700;">Print Checklist</div>
                  </div>
                  <div class="gear-row" onclick="window.wizardController.startNewBrief()">
                     <div class="icon-circle" style="width:24px; height:24px; margin-right:0.5rem;"><svg class="icon-svg-sm" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg></div>
                     <div class="gear-name" style="color:var(--text-muted);">Start New Briefing</div>
                  </div>
               </div>
            </div>
         </aside>
      </div>
    `;
  }

  function registerActions() {
    window.togglePacked = (id) => {
      state.packedItems[id] = !state.packedItems[id];
      renderSummary();
      persistState();
    };

    window.togglePackingMode = () => {
      state.packingMode = !state.packingMode;
      renderSummary();
      persistState();
    };

    window.toggleSection = (id) => {
      state.checklistSectionsOpen[id] = !state.checklistSectionsOpen[id];
      renderSummary();
      persistState();
    };

    window.packAllSection = (catId) => {
      const items = getFullGearList().filter((i) => state.gear[i.id]);
      const criticalItems = items.filter((i) => i.isCritical);
      let targetItems = [];
      if (catId === 'Critical Flight Items') targetItems = criticalItems;
      else targetItems = items.filter((i) => !i.isCritical && i.category === catId);
      targetItems.forEach((i) => {
        state.packedItems[i.id] = true;
      });
      renderSummary();
      persistState();
    };

    window.packAllCriticalSummary = () => {
      getFullGearList()
        .filter((i) => i.isCritical && state.gear[i.id])
        .forEach((i) => {
          state.packedItems[i.id] = true;
        });
      renderSummary();
      persistState();
    };

    window.packAllEverything = () => {
      if (confirm('Mark every item as packed?')) {
        getFullGearList()
          .filter((i) => state.gear[i.id])
          .forEach((i) => {
            state.packedItems[i.id] = true;
          });
        renderSummary();
        persistState();
      }
    };
  }

  return {
    generateSummary,
    renderSummary,
    registerActions
  };
}

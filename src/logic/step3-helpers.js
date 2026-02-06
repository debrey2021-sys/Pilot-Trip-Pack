export function createStep3Helpers({ state, buildPackPlan, getWeatherSignals, PACK_ITEM_DEFS, GEAR_DATA }) {
  function slugifyCategory(value) {
    return (value || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }

  function getStep3Categories(fullList) {
    const cats = ['Flight Gear', 'Clothing', 'Tech & EFB', 'Toiletries', 'Misc'];
    const extraCats = [...new Set(fullList.map((i) => i.category))].filter((c) => !cats.includes(c));
    return [...cats, ...extraCats];
  }

  function getConfigureSteps(fullList) {
    const plan = buildPackPlan(state);
    const criticalItems = fullList.filter((i) => i.isCritical);
    const flightGearItems = fullList.filter((i) => i.category === 'Flight Gear');
    return [
      {
        key: 'critical',
        label: 'Critical',
        title: 'Critical flight items',
        desc: 'Confirm essentials that must be in your flight bag.',
        category: 'Flight Gear',
        items: flightGearItems,
        recommendedIds: criticalItems.map((i) => i.id)
      },
      {
        key: 'clothing',
        label: 'Clothing',
        title: 'Clothing',
        desc: 'Recommended counts based on trip length, workouts, and weather.',
        category: 'Clothing',
        items: fullList.filter((i) => i.category === 'Clothing'),
        recommendedIds: plan.clothingItems || []
      },
      {
        key: 'toiletries',
        label: 'Toiletries',
        title: 'Toiletries',
        desc: 'Personal care and routine essentials.',
        category: 'Toiletries',
        items: fullList.filter((i) => i.category === 'Toiletries'),
        recommendedIds: fullList.filter((i) => i.category === 'Toiletries').map((i) => i.id)
      },
      {
        key: 'tech',
        label: 'Tech & EFB',
        title: 'Tech & EFB',
        desc: 'Primary devices, chargers, and cockpit tools.',
        category: 'Tech & EFB',
        items: fullList.filter((i) => i.category === 'Tech & EFB'),
        recommendedIds: fullList.filter((i) => i.category === 'Tech & EFB').map((i) => i.id)
      },
      {
        key: 'misc',
        label: 'Misc',
        title: 'Misc',
        desc: 'Comfort, snacks, and travel helpers.',
        category: 'Misc',
        items: fullList.filter((i) => i.category === 'Misc'),
        recommendedIds: fullList.filter((i) => i.category === 'Misc').map((i) => i.id)
      }
    ];
  }

  function resolveItemMetaById(id, fullList) {
    const found = fullList.find((item) => item.id === id || item.label === id);
    if (found) return found;
    if (PACK_ITEM_DEFS[id]) return { id, ...PACK_ITEM_DEFS[id] };

    let fallback = null;
    let fallbackCat = 'Misc';
    Object.entries(GEAR_DATA).some(([cat, items]) => {
      if (items.includes(id)) {
        fallback = id;
        fallbackCat = cat;
        return true;
      }
      return false;
    });

    if (fallback) return { id: fallback, label: fallback, category: fallbackCat, countable: false };
    return null;
  }

  function getSuggestedExtrasByCategory(fullList) {
    const allowed = new Set(['Flight Gear', 'Clothing', 'Tech & EFB', 'Toiletries', 'Misc']);
    const extras = state.addOnsSuggestions || [];
    return extras.reduce((acc, extra) => {
      const meta = resolveItemMetaById(extra.id, fullList);
      let cat = meta?.category || 'Misc';
      if (!allowed.has(cat)) cat = 'Misc';
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push({ ...extra, label: meta?.label || extra.id });
      return acc;
    }, {});
  }

  function getStep3Metrics(fullList) {
    const included = fullList.filter((i) => state.gear[i.id]);
    const packed = included.filter((i) => state.packedItems[i.id]);
    const missing = included.filter((i) => !state.packedItems[i.id]);
    const criticalIncluded = included.filter((i) => i.isCritical);
    const criticalPacked = criticalIncluded.filter((i) => state.packedItems[i.id]);
    const criticalMissing = criticalIncluded.filter((i) => !state.packedItems[i.id]);
    return { included, packed, missing, criticalIncluded, criticalPacked, criticalMissing };
  }

  function ensureAddOnItemExists(id, fullList) {
    const exists = fullList.find((item) => item.id === id || item.label === id);
    if (exists) return;
    if (PACK_ITEM_DEFS[id]) {
      state.customItems.push({ id, label: PACK_ITEM_DEFS[id].label, category: PACK_ITEM_DEFS[id].category, isCritical: false });
      return;
    }
    state.customItems.push({ id, label: id, category: 'Misc', isCritical: false });
  }

  function computeSummaryCounts(fullList) {
    const included = fullList.filter((i) => state.gear[i.id]);
    const criticalAll = fullList.filter((i) => i.isCritical);
    const criticalIncluded = criticalAll.filter((i) => state.gear[i.id]);
    const criticalMissing = criticalAll.filter((i) => !state.gear[i.id]);
    const clothingIncluded = fullList.filter((i) => i.category === 'Clothing' && state.gear[i.id]).length;
    const addOnsAdded = (state.addOnsSuggestions || []).filter((s) => s.added).length;
    return {
      includedTotal: included.length,
      criticalIncluded: criticalIncluded.length,
      criticalMissing: criticalMissing.length,
      clothingIncluded,
      addOnsAdded
    };
  }

  function buildAddOnSuggestions(fullList) {
    const signals = getWeatherSignals(state);
    const base = [];
    if (signals.rain) base.push({ id: 'c-umbrella', reason: 'Rain expected' });
    if (signals.cold) base.push({ id: 'c-warm-layer', reason: 'Cold mornings' });
    if (signals.wind) base.push({ id: 'c-wind-shell', reason: 'Windy forecast' });
    if (signals.hot) base.push({ id: 'c-sun-hat', reason: 'Hot afternoons' });
    if (state.workout?.planned) base.push({ id: 'c-gym-towel', reason: 'Workout planned' });
    if (state.laundryEnabled) {
      base.push({ id: 's-laundry-detergent', reason: 'Laundry mid-trip' });
      base.push({ id: 's-laundry-bag', reason: 'Laundry kit' });
    }
    if (state.tripLength >= 4) {
      base.push({ id: 'Extra battery pack', reason: 'Long duty days' });
      base.push({ id: 'Reusable water bottle', reason: 'Stay hydrated' });
    }
    if (state.commute?.planned) base.push({ id: 'Sleep mask / earplugs', reason: 'Commute sleep' });
    base.push({ id: 'Snacks', reason: 'Quick fuel' });
    base.push({ id: 'Vitamins', reason: 'Routine support' });

    const unique = [];
    const seen = new Set();
    base.forEach((item) => {
      if (seen.has(item.id)) return;
      seen.add(item.id);
      unique.push(item);
    });

    const capped = unique.slice(0, 8);
    const prevMap = new Map((state.addOnsSuggestions || []).map((s) => [s.id, s]));

    return capped.map((item) => ({
      id: item.id,
      reason: item.reason,
      added: prevMap.get(item.id)?.added || !!state.gear[item.id]
    }));
  }

  function syncStep3State(fullList) {
    const criticalIds = fullList.filter((i) => i.isCritical).map((i) => i.id);
    state.criticalItems = criticalIds;
    const plan = buildPackPlan(state);
    state.clothingPlan = {
      recommended: plan.clothingItems || [],
      applied: !!state.clothingPlan?.applied
    };
    state.addOnsSuggestions = buildAddOnSuggestions(fullList);
    state.summaryCounts = computeSummaryCounts(fullList);
  }

  return {
    slugifyCategory,
    getStep3Categories,
    getConfigureSteps,
    getSuggestedExtrasByCategory,
    getStep3Metrics,
    resolveItemMetaById,
    ensureAddOnItemExists,
    computeSummaryCounts,
    buildAddOnSuggestions,
    syncStep3State
  };
}

# V1 Ship Checklist

## Product Scope (Must Ship)
- [x] Complete core flow: Step 1 -> Step 2 -> Step 3 -> Step 4 summary.
- [x] Render weather-aware suggestions when weather data is available.
- [x] Provide graceful fallback when weather or airport fetch fails.
- [x] Support print checklist flow from summary screen.
- [x] Persist and restore wizard state in local storage.

## Quality Gates (Must Pass)
- [x] `npm run verify` passes locally (`test` + `build`).
- [x] CI workflow passes on every PR and merge to default branch.
- [x] No browser console/page errors in happy-path Playwright smoke.
- [ ] No console errors in happy-path use (manual smoke).

## Manual Smoke Checklist
- Create a 3-day trip with at least 2 overnights and proceed through all steps.
- Enable workout and outdoor plans; verify suggestions update in Step 3.
- Mark/unmark packed items in Step 4 and confirm progress updates.
- Reload page and verify state is restored.
- Print summary and verify readable checklist layout.
- Test weather/airport fetch failure path (offline or blocked network) and verify app still works.

## Stabilization Work Before V1
- [~] Split `src/main.js` into step-focused modules without behavior changes.
- [x] Add at least one browser smoke test for the full happy path.
- [x] Harden date input behavior (invalid day/month combinations).
- [x] Add user-facing messaging for data fetch failures (weather/airports).

Progress note:
- Extracted modules so far: weather signals, weather feedback/status, weather card rendering, overnight/date logic, overnight row/autocomplete UI, overnight input controller wiring, Step 1 action/listener registration, wizard navigation/controller flow, Step 2 quickbar/shell rendering, Step 2 panel rendering, shared plan-card primitives, Step 2 impact calculators, Step 2 options/labels helpers, Step 2 custom-activity mutation handlers, Step 2 action handler registration, Step 3 action handler registration.
- Added a lightweight app-shell smoke guard in `tests/app-shell-smoke.test.js`.
- Added browser-driven happy-path smoke via Playwright: `e2e/wizard-smoke.spec.js`.

## Launch Readiness
- [x] Define supported browsers (minimum: latest Chrome + Safari).
- [x] Add a short privacy note confirming local-only trip state storage.
- [ ] Run 5-10 user pilot sessions and triage top issues.
- [ ] Freeze scope and label post-V1 items for later releases.

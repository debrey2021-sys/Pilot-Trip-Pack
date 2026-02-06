# Pilot Trip Pack Briefing

Single-page vanilla JavaScript wizard for building a pilot packing brief.

## Run locally

1. Install dependencies:
   `npm install`
2. Start dev server:
   `npm run dev`
3. Run logic tests:
   `npm test`
4. Build production bundle:
   `npm run build`
5. Run ship gate (tests + build):
   `npm run verify`
6. Run browser smoke test:
   `npm run test:e2e`

## Supported browsers (V1 target)

- Latest stable Google Chrome (desktop)
- Latest stable Safari on macOS (desktop)

Note: the automated browser smoke currently runs in Playwright's default desktop browser in CI/local.

## Project structure

- `index.html`: UI shell and styles
- `src/main.js`: application controller
- `src/logic/validation.js`: step validation logic (unit tested)
- `src/services/weather.js`: weather service wrapper
- `src/services/airports.js`: airport dataset loading
- `src/ui/datepicker.js`: fallback date picker behavior
- `public/data/airports.min.json`: local airport dataset
- `e2e/wizard-smoke.spec.js`: browser-driven happy-path smoke test (Playwright)

## V1 shipping

- Ship checklist: `/Users/jdebrey/Desktop/pilot-trip-pack-briefing (1)/docs/v1-ship-checklist.md`
- CI gate: GitHub Actions workflow at `/Users/jdebrey/Desktop/pilot-trip-pack-briefing (1)/.github/workflows/ci.yml`

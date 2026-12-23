# 04: Playwright Setup and StatusView E2E Tests

**What to build:** Configure Playwright for E2E testing and implement critical user flow tests for the StatusView — load app, status badge renders, next trains visible, vote toggle works, refresh works.

**Blocked by:** 01-vitest-setup-and-schedule-unit-tests, 02-useCrossingState-hook-integration-tests, 03-shared-component-tests (unit/integration tests should pass first)

**Status:** ready-for-agent

- [ ] Install/verify Playwright configuration (already in package.json)
- [ ] Create `playwright.config.ts` with proper settings (baseURL, browsers, trace)
- [ ] Write test: Load app → status badge renders with correct status/confidence
- [ ] Write test: Next trains section shows up to 5 trains with correct data
- [ ] Write test: Vote toggle — click 👍 updates localStorage and confidence pill
- [ ] Write test: Vote toggle — click 👎 updates localStorage and confidence pill
- [ ] Write test: Vote toggle — disabled when no active predictions
- [ ] Write test: Refresh button triggers re-fetch and updates lastUpdated
- [ ] Write test: Status colors — green for open, red for closed, yellow for closing-soon
- [ ] Write test: Relative time formatting displays correctly
- [ ] All tests pass with `npm run e2e`
# 06: PWA Offline E2E Tests

**What to build:** Implement Playwright E2E tests for offline functionality — service worker caching, offline fallback, cached schedule served when offline.

**Blocked by:** 04-playwright-setup-and-status-e2e-tests (Playwright must be configured first)

**Status:** ready-for-agent

- [ ] Write test: Service worker registers successfully on first load
- [ ] Write test: All static assets precached (HTML, JS, CSS, JSON, icons)
- [ ] Write test: Runtime caching — crossing-data.json uses StaleWhileRevalidate with 1-week expiry
- [ ] Write test: Offline mode — app loads and shows last known schedule/status
- [ ] Write test: Offline mode — vote toggle still works (localStorage only)
- [ ] Write test: Online again — service worker updates cache in background
- [ ] Write test: Manifest — name, icons, theme_color, display=standalone
- [ ] All tests pass with `npm run e2e`
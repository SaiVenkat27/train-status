# 05: ScheduleView E2E Tests

**What to build:** Implement Playwright E2E tests for the ScheduleView — table rendering, collapsible sections, day filtering, status badges.

**Blocked by:** 04-playwright-setup-and-status-e2e-tests (Playwright must be configured first)

**Status:** ready-for-agent

- [ ] Write test: Today's schedule table renders with correct columns and data
- [ ] Write test: Table rows show train name, number, type badge, scheduled/estimated times, closure end
- [ ] Write test: Active train row highlights with red background and "ACTIVE" badge
- [ ] Write test: Past trains show "Passed" with reduced opacity
- [ ] Write test: Future trains show "Scheduled" in green
- [ ] Write test: Days row highlights current day in blue, shows running days correctly
- [ ] Write test: "Other Days" collapsible section expands/collapses correctly
- [ ] Write test: Other days table shows train, type, scheduled time, days (no status column)
- [ ] Write test: Refresh button in schedule section works
- [ ] Write test: Summary cards show correct counts (trains today, total trains)
- [ ] All tests pass with `npm run e2e`
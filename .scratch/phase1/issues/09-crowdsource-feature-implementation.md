# 09: Crowdsource Feature Implementation

**What to build:** Implement the crowdsourcing feature in `src/features/crowdsource/` — a component that allows users to submit crossing status reports (open/closed) with optional notes, stored locally and displayed to improve community awareness. This addresses user story #6/#7 and the empty crowdsource folder.

**Blocked by:** 01-vitest-setup-and-schedule-unit-tests, 02-useCrossingState-hook-integration-tests (needs testing infrastructure)

**Status:** ready-for-agent

- [ ] Create `src/features/crowdsource/CrowdsourceView.tsx` component
- [ ] Add crowdsource state to CrossingContext (reports array, submitReport function)
- [ ] Report schema: `{ id, status: 'open'|'closed', timestamp, notes?, userId? }`
- [ ] Persist reports to localStorage (`crossing-reports`)
- [ ] Display recent reports (last 24h) in a collapsible section
- [ ] Add report form: status selector, optional notes textarea, submit button
- [ ] Show report count badge in header/navigation
- [ ] Style with Tailwind consistent with app design
- [ ] Dark mode support
- [ ] Add to App.tsx between StatusView and ScheduleView
- [ ] Write unit tests for crowdsource logic
- [ ] Write E2E tests for report submission and display
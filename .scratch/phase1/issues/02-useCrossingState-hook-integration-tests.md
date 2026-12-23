# 02: useCrossingState Hook Integration Tests

**What to build:** Write integration tests for the `useCrossingState` hook using Vitest + React Testing Library — covering reducer logic, context, localStorage sync, polling, and vote submission.

**Blocked by:** 01-vitest-setup-and-schedule-unit-tests (needs Vitest configured)

**Status:** ready-for-agent

- [ ] Test `fetchData` success — loads events, sets lastUpdated, clears loading
- [ ] Test `fetchData` error — sets error state, clears loading
- [ ] Test `computeStatus` — derives correct status/nextTrains/confidence from events
- [ ] Test `submitVote` accurate — updates userVote, updates userVotes map, persists to localStorage
- [ ] Test `submitVote` inaccurate — same as above with inaccurate vote
- [ ] Test `submitVote` disabled when no nextTrains — does nothing
- [ ] Test `refresh` — triggers fetchData and recomputes
- [ ] Test polling interval — setInterval called with 2-minute delay, cleanup on unmount
- [ ] Test localStorage persistence — votes survive page reload
- [ ] Test context provider — value accessible via useCrossingState()
- [ ] Test initial state — isLoading=true, events=[], error=null
- [ ] All tests pass with `npm test`
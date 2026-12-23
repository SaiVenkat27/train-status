# 01: Vitest Setup and Schedule Unit Tests

**What to build:** Configure Vitest for unit testing and implement comprehensive tests for all pure functions in `src/utils/schedule.ts` — this establishes the testing foundation and verifies the calculation engine works correctly.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Install/verify Vitest configuration (already in package.json)
- [ ] Create `vitest.config.ts` with proper settings for React + TypeScript
- [ ] Write tests for `trainRunsToday` — various day combinations (weekday, weekend, edge cases)
- [ ] Write tests for `parseTimeToDate` — edge cases (midnight, noon, DST boundaries)
- [ ] Write tests for `getEstimatedCrossing` — delay addition for each train type
- [ ] Write tests for `calculateConfidence` — type bases (express=90, passenger=75, freight=60) + vote adjustments
- [ ] Write tests for `computeCrossingStatus` — status transitions (open → closing-soon → closed → open), sorting, filtering
- [ ] Write tests for `getRelativeTime` — past/future formatting (minutes, hours)
- [ ] Write tests for `formatDisplayTime` — 12-hour format output
- [ ] Ensure all tests pass with `npm test`
- [ ] Add test coverage reporting
# 11: Accessibility Baseline (WCAG 2.1 AA Prep)

**What to build:** Implement basic accessibility improvements across the app — semantic HTML, ARIA labels, color contrast, keyboard navigation, focus management — laying groundwork for full WCAG 2.1 AA in v2.

**Blocked by:** 03-shared-component-tests, 04-playwright-setup-and-status-e2e-tests (tests should exist to verify a11y doesn't regress)

**Status:** ready-for-agent

- [ ] Add ARIA live region for status badge changes (polite announcement)
- [ ] Ensure all buttons have accessible names (VoteToggle, Refresh, etc.)
- [ ] Add focus-visible styles for all interactive elements
- [ ] Verify color contrast ratios meet AA (status colors, confidence pills, text)
- [ ] Add proper heading hierarchy (h1 → h2 → h3)
- [ ] Table accessibility: scope="col" on th, proper caption/summary
- [ ] VoteToggle keyboard navigation (Tab, Enter/Space to vote)
- [ ] Collapsible ScheduleView: proper ARIA expanded/controls on summary
- [ ] Add lang="en" to html element
- [ ] Test with axe-core or browser devtools accessibility audit
- [ ] Document any known gaps for v2 full audit
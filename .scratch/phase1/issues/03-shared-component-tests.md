# 03: Shared Component Tests (StatusBadge, NextTrainCard, VoteToggle)

**What to build:** Write component tests for the three shared UI components using Vitest + React Testing Library — covering prop variations, states, and user interactions.

**Blocked by:** 01-vitest-setup-and-schedule-unit-tests (needs Vitest configured)

**Status:** ready-for-agent

- [ ] **StatusBadge tests:**
  - Renders correct label/icon for each status (open, closed, closing-soon)
  - Renders correct confidence pill (high, medium, low)
  - Applies correct Tailwind classes for each combination
  - Dark mode variants render correctly

- [ ] **NextTrainCard tests:**
  - Renders train info (name, number, type badge, icon)
  - Shows scheduled vs estimated times with delay warning when applicable
  - Displays confidence badge correctly
  - Shows "NEXT" badge for index 0
  - Shows active closure banner when crossing is currently closed
  - Handles all train types (express, passenger, freight, suburban, other)
  - Handles freight-specific badge

- [ ] **VoteToggle tests:**
  - Renders both buttons with correct icons/labels
  - Shows selected state for accurate/inaccurate votes
  - Calls onVote with correct value when clicked
  - Disables buttons when disabled=true
  - Shows "Thanks for your feedback!" after vote
  - Dark mode variants render correctly

- [ ] All tests pass with `npm test`
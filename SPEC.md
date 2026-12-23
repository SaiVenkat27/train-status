# Train Status PWA - Specification

## Problem Statement

Commuters in Mahabubnagar, Telangana frequently wait at a railway crossing (16.74136°N, 77.98225°E) without knowing when it will close for passing trains or when it will reopen. This causes wasted time, frustration, and unsafe behavior (people crossing tracks when gates are down). There is no existing digital solution providing crossing-specific predictions for this location.

## Solution

A Progressive Web App (PWA) that predicts railway crossing closure windows using:
- **Static train timetables** (GTFS-derived, manually seeded for v1)
- **Historical delay patterns** per train type (express/passenger/freight)
- **Confidence scoring** combining train type reliability and crowdsourced accuracy votes
- **2-minute periodic updates** with last-updated timestamp
- **Offline-first** caching via Service Worker

The app shows a prominent status badge (OPEN/CLOSED/CLOSING SOON), next 5 trains with estimated crossing times, full weekly schedule, and a 👍/👎 voting mechanism to improve confidence over time.

## User Stories

1. As a **commuter approaching the crossing**, I want to see a large, clear status (OPEN/CLOSED/CLOSING SOON), so that I can decide whether to wait or take an alternate route without reading small text.

2. As a **commuter waiting at a closed crossing**, I want to see the estimated reopening time, so that I know how long to wait.

3. As a **commuter planning a trip**, I want to see the next 3-5 trains with estimated crossing times and confidence levels, so that I can time my crossing.

4. As a **regular commuter**, I want to see today's full schedule at a glance, so that I can plan around peak crossing times.

5. As a **weekend traveler**, I want to see which trains run on weekends vs weekdays, so that I know the schedule for any day.

6. As a **user who noticed a prediction was wrong**, I want to tap "Inaccurate" on the prediction, so that the system learns and improves confidence scores for everyone.

7. As a **user who noticed a prediction was right**, I want to tap "Accurate", so that high-confidence predictions are reinforced.

8. As a **user with poor connectivity**, I want the app to work offline showing the last known schedule and predictions, so that I'm not stranded without information.

9. As a **user on any device**, I want to install the app to my home screen without an app store, so that it's always one tap away.

10. As a **user checking the crossing at night**, I want dark mode support, so that the screen doesn't blind me.

11. As a **project maintainer**, I want the schedule to update automatically weekly from GTFS feeds, so that timetable changes are reflected without manual work.

12. As a **project maintainer**, I want to manually trigger schedule updates when emergency timetable changes occur, so that commuters get accurate info immediately.

13. As a **new user**, I want to understand how predictions work (schedule + historical delays), so that I trust the app's estimates.

14. As a **commuter**, I want to see the crossing location on a map, so that I can verify this is the right crossing.

15. As a **local business owner**, I want to see sponsorship/ad placement opportunities, so that I can reach commuters waiting at the crossing (future monetization).

16. As a **data consumer**, I want the predictions to have confidence scores, so that I can make risk-aware decisions (e.g., "low confidence = add 10 min buffer").

## Implementation Decisions

### Architecture
- **Single-page application** with two sections: Status (hero) + Schedule (collapsible)
- **React 19 + TypeScript strict mode** via Vite
- **React Context + useReducer** for global state (zero external deps)
- **Feature-based folder structure**: `features/status`, `features/schedule`, `components/shared`, `hooks`, `utils`, `types`

### Data Layer
- **Static JSON** at `/public/crossing-data.json` — single source of truth for v1
- **Schema** (from prototype):
  ```ts
  interface CrossingData {
    crossing: { id, name, lat, lon, closesBeforeMinutes, opensAfterMinutes };
    trains: TrainSchedule[];
    lastUpdated: ISO8601;
    source: string;
  }
  interface TrainSchedule {
    number, name, type: 'express'|'passenger'|'freight'|'suburban'|'other',
    direction: 'up'|'down'|'both',
    scheduledCrossingTime: 'HH:mm',
    days: number[], // 0=Sun..6=Sat
    typicalDelayMinutes: number,
    isFreight?: boolean,
    validFrom?: 'yyyy-MM-dd', validUntil?: 'yyyy-MM-dd';
  }
  ```
- **Manually collected timetable** of 83 trains that pass the crossing, about 175 m from Mahbubnagar Town Halt (MHBT). Times are the published MHBT times, or else estimated from Mahbubnagar (MBNR): departure + 2 min southbound, arrival - 3 min northbound. Freight is not published, so it is not listed
- **GitHub Actions weekly cron** (Mondays 2 AM UTC) + `workflow_dispatch` for manual runs
- **Update script** (`scripts/update-schedule.ts`) structured for future GTFS-RT integration

### Calculation Engine (Pure Functions)
- `trainRunsToday(train, date)` — filters by day bits
- `parseTimeToDate('HH:mm', baseDate)` — timezone-aware parsing
- `getEstimatedCrossing(train, baseDate)` — scheduled + typicalDelayMinutes
- `calculateConfidence(train, userVotes)` — base by type (express=90, passenger=75, freight=60) adjusted by vote ratio
- `computeCrossingStatus(trains, crossing, now, userVotes)` — returns `{ status, nextTrains[], confidence }`
  - Status logic: `closed` from `closesBeforeMinutes` before a train to `opensAfterMinutes` after it, `closing-soon` if ≤10 min to closing, else `open`
  - Next trains: filtered to future/active, sorted by estimated crossing, top 5

### UI Components
- **StatusBadge** — large animated badge with status icon + confidence pill
- **NextTrainCard** — train icon, name/number, type badge, scheduled vs estimated, delay warning, relative time, confidence pill, active closure banner
- **VoteToggle** — 👍 Accurate / 👎 Inaccurate buttons with selected state, disabled when no active prediction
- **ScheduleView** — today's trains in sortable table, other days in collapsible `<details>`, active/past/scheduled status badges

### State Management
- **CrossingContext** provides:
  - `events: TrainSchedule[]` — raw schedule
  - `currentStatus, nextTrains, confidence` — computed
  - `lastUpdated, isLoading, error`
  - `userVote` — current user's vote on active prediction
  - `userVotes: Map<key, {accurate, inaccurate}>` — all local votes
  - `refresh(), submitVote()`
- **Persistence**: `userVotes` saved to localStorage (`crossing-votes`)
- **Polling**: `fetchData()` every 2 minutes via `setInterval`

### PWA Configuration
- `vite-plugin-pwa` with `generateSW`
- **Manifest**: name, icons (192/512), standalone display, theme_color `#1e40af`
- **Caching**: 
  - Precache all assets
  - Runtime: `StaleWhileRevalidate` for `*.json` (schedule cache, 1 week expiry)

### Styling
- **Tailwind CSS v4** via `@tailwindcss/postcss`
- Mobile-first, dark mode via `prefers-color-scheme`
- Status colors: green (open), red (closed), yellow (closing-soon)
- Confidence: green (high), yellow (medium), red (low)

### Testing Strategy
- **Vitest** for pure functions in `utils/schedule.ts`:
  - `trainRunsToday` — various day combinations
  - `parseTimeToDate` — edge cases (midnight, DST)
  - `getEstimatedCrossing` — delay addition
  - `calculateConfidence` — type bases + vote adjustments
  - `computeCrossingStatus` — status transitions, sorting, filtering
  - `getRelativeTime` — past/future formatting
- **Playwright** for critical user flows:
  - Load app → status badge renders → next trains visible
  - Vote toggle updates localStorage and confidence
  - Schedule table shows today's trains, collapses other days
  - Offline: service worker serves cached schedule
  - Refresh button triggers re-fetch

### Deployment
- **Cloudflare Pages** (free tier, unlimited bandwidth)
- Build command: `npm run build`
- Output: `dist/`
- Custom domain可配置 later

## Testing Decisions

| Module | Test Type | Tool | Rationale |
|--------|-----------|------|-----------|
| `utils/schedule.ts` | Unit | Vitest | Pure functions, no React, easy to exhaustively test |
| `hooks/useCrossingState.tsx` | Integration | Vitest + React Testing Library | Tests reducer logic, context, localStorage sync |
| `components/shared/*` | Component | Vitest + RTL | Isolated rendering, prop variations |
| `features/status/StatusView` | E2E | Playwright | Full user journey: load → status → vote → refresh |
| `features/schedule/ScheduleView` | E2E | Playwright | Table rendering, collapsible sections, day filtering |
| PWA offline | E2E | Playwright | Service worker caching, offline fallback |

**Good test criteria**: Test external behavior (what user sees/does), not implementation details. Each test should survive refactoring of internal logic.

## Out of Scope

- **Real-time railway API integration** (NTES, IRCTC, GTFS-RT) — v2, requires API access research
- **Push notifications** ("Crossing opening in 5 min") — requires backend/service worker push
- **Multi-crossing support** — single crossing for v1
- **User accounts/auth** — anonymous voting only
- **Historical analytics dashboard** — aggregate delay analysis
- **Crowdsourced photo uploads** — verification mechanism
- **Native mobile apps** — PWA covers installability
- **AdSense/sponsorship integration** — placeholder in footer only
- **Multi-language support** — English only for v1
- **Accessibility audit** — basic semantic HTML only, full WCAG 2.1 AA in v2

## Further Notes

### GTFS Integration (Future)
The `scripts/update-schedule.ts` is structured to accept GTFS feeds when available. Key integration points:
1. South Central Railway GTFS static feed (if published on data.gov.in)
2. GTFS-RT trip updates for real-time delays
3. Level crossing mapping: need stop_id for Mahabubnagar (MBNR) and crossing gate timing data

### Confidence Algorithm Evolution
Current: `base[type] * (0.5 + accuracy_ratio * 0.5)`
Future: Bayesian update with prior from train type, likelihood from votes, decay over time.

### Monetization Hooks
- Footer "Sponsor this crossing" link placeholder
- Ad slot component (hidden until AdSense approved)
- Anonymous analytics (Plausible/Umami) for traffic data to show sponsors

### Performance Budget
- JS bundle: ~270 KB gzipped (81 KB) — acceptable for PWA
- CSS: ~21 KB gzipped (5 KB)
- Target: <3s TTI on 3G, <1s on 4G

### Security
- No API keys in client (static only)
- HTTPS enforced via Cloudflare
- CSP headers via Cloudflare Pages defaults
- No user PII collected

### Accessibility (Planned v2)
- ARIA live regions for status changes
- Keyboard navigation for vote toggle
- Color contrast audit (Tailwind defaults mostly pass)
- Screen reader test for schedule table

---

**Generated from grilling session** covering architecture, data sources, UI, state, testing, deployment, and monetization. All decisions reflect explicit answers from Q1-Q42.
# 07: GitHub Actions Weekly Cron + Manual Dispatch

**What to build:** Create GitHub Actions workflow (`.github/workflows/update-schedule.yml`) that runs weekly on Mondays 2 AM UTC and supports manual trigger via workflow_dispatch — runs the update-schedule script and commits updated crossing-data.json.

**Blocked by:** None (can start immediately, independent of tests)

**Status:** ready-for-agent

- [ ] Create `.github/workflows/update-schedule.yml`
- [ ] Configure cron: `0 2 * * 1` (Mondays 2 AM UTC)
- [ ] Add `workflow_dispatch` for manual triggers
- [ ] Job steps: checkout → setup Node → npm ci → npm run update-schedule → commit/push if changed
- [ ] Use GitHub token for authentication
- [ ] Commit message: "chore: update schedule [skip ci]"
- [ ] Only commit if crossing-data.json actually changed
- [ ] Workflow runs successfully on push and manual dispatch
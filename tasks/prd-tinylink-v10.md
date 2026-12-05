# PRD: TinyLink v10.0 — Global Telemetry & Goals Console View

## 1. Overview
Option 1 turns `GET /api/telemetry/d1` into a full executive observability backend with D1 SQL aggregations (`totalClicks`, `totalGoals`, `topSlugs`, `countryBreakdown`, `deviceBreakdown`, `timeline`, `sentinelLogs`) and adds a dedicated **Telemetry** tab to the iOS Glassmorphic TinyLink Console (`#navTelemetryBtn` / `#viewTelemetry`) supporting `24h / 7d / 30d / All` time windows.

## 2. User Stories

### US-034: /api/telemetry/d1 SQL Aggregates & KV Fallback Summaries
- Return `totalClicks`, `totalGoals`, `topSlugs` (top 8), `countryBreakdown` (top 8), `deviceBreakdown` (top 6), and `timeline` (hourly/daily buckets) alongside existing `recentClicks`, `goalTotals`, `sentinelLogs` in `handleTelemetryD1`.
- Support `?range=24h|7d|30d|all` across both D1 SQL queries and the KV fallback ring buffer.

### US-035: Glassmorphic Telemetry Tab & `24h / 7d / 30d / All` Console View
- Add `#navTelemetryBtn` ("Telemetry") to `.workspace-nav` tablist alongside `#navLinksBtn` and `#navBioBtn` with accessible `role="tab"`, `aria-controls="viewTelemetry"`, and Left/Right keyboard arrow support.
- Render `#viewTelemetry` with iOS frosted glass cards: `24h | 7d | 30d | All` pill selector (`#telemetryRangePills`), 4 KPI bento cards, Traffic Timeline bar strip, Top Links table (clickable to inspect slug), Countries/Devices breakdown, Conversion Goals, and Sentinel Uptime Latency list.

### US-036: Tests, Builds, Production Deployments, DevTools Audit & Commit
- Add unit tests in `test/worker.test.ts` validating `handleTelemetryD1` aggregates (KV fallback + mocked D1), `#viewTelemetry` DOM presence, and `new Function(appJs)`.
- Run `npm run check`, `npm test`, `npm run build:pages`, deploy TinyLink Worker & Pages, run `npm run smoke` and Chrome DevTools MCP verification, commit cleanly on `main`, and write v10 executive briefing.

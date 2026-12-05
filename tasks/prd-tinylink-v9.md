# PRD: TinyLink v9.0 — Telemetry Retention Pruner, Public Glassmorphic Pages & RequestBin Theme Toggle

## 1. Overview
TinyLink v9.0 pairs backend sustainability (`pruneOldTelemetry` cron + admin maintenance endpoint) with a full glassmorphic visual pass on all public TinyLink templates (`renderStatusPage`, `renderPublicStatsPage`) and brings an iOS dark/light glassmorphic theme toggle to RequestBin (`webhook-tester`).

## 2. User Stories

### US-030: D1 Telemetry Retention Pruner & `/api/maintenance/prune`
- Add `pruneOldTelemetry(env, options?)` trimming D1 `click_events` & `audit_logs` older than 90 days (configurable 7-365) and `webhook_deliveries` & `sentinel_logs` older than 30 days.
- Wire `pruneOldTelemetry(env)` alongside `runSentinelScan(env, ctx)` inside `scheduled()`.
- Expose `POST /api/maintenance/prune` (admin auth required) returning per-table pruned counts cleanly (graceful no-op when `env.DB` is absent).

### US-031: iOS Glassmorphic Public Templates & Form Autocomplete Polish
- Upgrade `.card`, `.kpi`, `.chart-box`, and status badges in `renderStatusPage` and `renderPublicStatsPage` (`src/pages.ts`) with frosted `backdrop-filter: blur(24px) saturate(185%)`, `24px` squircle radii, and specular rim shadows.
- Verify no missing `autocomplete` attributes trigger DOM hints in `/`.

### US-032: RequestBin iOS Light/Dark Glass Theme Toggle (`webhook-tester`)
- Add `[data-theme="light"]` cool porcelain iOS frosted tokens alongside `[data-theme="dark"]` in `webhook-tester/src/ui.ts`.
- Add accessible `#themeToggleBtn` in RequestBin topbar with `aria-pressed`, `localStorage` persistence (`requestbin_theme_v1`), and >= 44px touch target.
- Keep Lighthouse Accessibility at 100 and `new Function(APP_JS)` valid.

### US-033: Verification, Production Deployments, Live Chrome DevTools Audits & Commit
- Run `npm run check`, `npm test`, and `npm run build:pages` across `url-shortener` and `webhook-tester`.
- Deploy TinyLink Worker, TinyLink Pages, and Webhook Tester Worker.
- Verify live via `npm run smoke` and Chrome DevTools MCP (Lighthouse + DOM + theme toggle check), commit cleanly on `main`, and generate v9.0 release summary.

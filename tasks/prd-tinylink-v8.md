# PRD: TinyLink v8.0 — Edge Delivery Telemetry, Audit Exports, Docs A11y & RequestBin Studio Pro

## 1. Introduction & Goals
TinyLink v7.0 delivered Edge Audit Logs, Batch Operations, SSE click streaming, and 100/100 mobile accessibility on `/` and RequestBin. v8.0 deepens operational observability and fixes any remaining accessibility or workflow gaps across secondary routes (`/api/docs`, status/unlock pages) and webhook testing.

## 2. User Stories

### US-025: Webhook Delivery Ledger & Replay Protection Headers
- Add `webhook_deliveries` table + index in `url-shortener/schema.sql`.
- Emit `X-TinyLink-Delivery` (UUID) and `X-TinyLink-Timestamp` (epoch seconds) headers on outgoing webhook dispatches alongside `X-TinyLink-Signature`.
- Record webhook delivery attempts (`id`, `event`, `slug`, `ok`, `status`, `latency_ms`, `ts`) to D1 `webhook_deliveries` and KV `webhook:deliveries:recent` ring buffer.
- Add `GET /api/webhooks/deliveries` and render delivery receipt table inside the Webhooks modal (`src/frontend.ts`).

### US-026: Audit Log CSV Export & D1 Telemetry Date-Range Filtering
- Extend `GET /api/audit` to support `?format=csv` download (`Content-Disposition: attachment; filename="tinylink-audit.csv"`) and text search `?q=...`, plus Export CSV button in Audit Trail modal.
- Extend `GET /api/telemetry/d1` to support `?range=24h|7d|30d|all` time-window filtering on `click_events` and `goal_conversions`.

### US-027: Chrome DevTools A11y Audit & Remediation on `/api/docs` & `src/pages.ts`
- Audit `https://url-shortener.alteron-link.workers.dev/api/docs` and secondary templates in `src/pages.ts` (unlock page, status page, public stats page) via Chrome DevTools MCP (`a11y-debugging` + Lighthouse).
- Add `<meta name="description">`, verify semantic single `<h1>`, ensure zero orphaned inputs/buttons, >= 44px touch targets, and valid external JS syntax (`new Function(...)`).

### US-028: RequestBin Clear Requests & Signed Webhook Test Trigger (`webhook-tester`)
- Add `DELETE /api/bins/:slug/requests` to clear captured requests in D1 while preserving bin secret and mock response configuration.
- Add client-side signed webhook preset selector & "Clear Requests" button in `webhook-tester/src/ui.ts` with cache-busted `/assets/app.js?v=8.0.0` script tag and full WCAG labels.

### US-029: D1 Migrations, Full Check/Test/Deploy, Live Audit, Commit & Executive Summary
- Apply `--local` and `--remote` D1 migrations (`tinylink_telemetry`), run `npm run check`, `npm test`, `npm run build:pages`, deploy TinyLink Worker/Pages and Webhook Tester Worker.
- Verify live with `npm run smoke` and Chrome DevTools MCP (`lighthouse_audit`, DOM scan, screenshots) across `/` and `/api/docs` and RequestBin.
- Commit cleanly on `url-shortener` `main` and produce updated executive release deck.

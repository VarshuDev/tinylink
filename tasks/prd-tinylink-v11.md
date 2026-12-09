# PRD: TinyLink v11.0 — Webhook Auto-Retry & Replay + Link Cloning & Redirect Hop Tracer

## 1. Overview
v11.0 adds two high-utility operational features:
1. **Webhook Auto-Retry & One-Click Replay (`POST /api/webhooks/deliveries/:id/replay`)** so transient webhook errors automatically retry once and any logged delivery can be replayed from the Webhooks modal.
2. **One-Click Link Cloning & Redirect Hop Tracer (`POST /api/links/:slug/probe`)** so users can duplicate link configurations cleanly or inspect full multi-hop redirect latency & iframe-blocking headers from the Inspector.

## 2. User Stories

### US-037: Webhook Auto-Retry & One-Click Delivery Replay
- Extend `webhook_deliveries` table (`payload TEXT`) and `WebhookDeliveryRecord` (`payload?`, `attempts?`).
- On `5xx`/network failure inside `dispatchWebhookEvent`, wait 300ms and automatically retry once before recording.
- Add `POST /api/webhooks/deliveries/:id/replay` and a Retry button per delivery row inside `openWebhooksModal()`.

### US-038: Clone Link & SSRF-Safe Redirect Hop Tracer
- Add `POST /api/links/:slug/probe` tracing up to 5 manual redirect hops with SSRF validation on every hop, returning hop status, URL, latency, final URL, and frameability.
- Add **Clone Link** button (`.modal-quick-bar` -> prefills Shorten Studio) and **Trace Hops** button (displays live hop waterfall inside Inspector).

### US-039: Tests, D1 Migration, Deploys, DevTools Verification & Commit
- Add Vitest coverage for auto-retry, replay, and probe endpoints, migrate local + remote D1, deploy Worker + Pages, verify live, and commit cleanly.

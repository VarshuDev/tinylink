# PRD: TinyLink v7.0 & RequestBin Pro — Observability, Batch Control, A11y & Companion Upgrades

## Introduction

With TinyLink v6.0 live on Cloudflare Workers, KV, and D1 SQLite—alongside the RequestBin (`webhook-tester`) companion app—the next evolutionary step focuses on operational visibility, bulk fleet management, live streaming latency, strict WCAG accessibility compliance, and turning RequestBin into a full cryptographic webhook debugging workbench.

## Goals

- Persist an immutable audit log across link, API key, and custom domain mutations in D1 SQLite (with KV fallback).
- Enable batch tag and workspace mutations over selected link fleets in one atomic API call.
- Provide a real-time Server-Sent Events (`text/event-stream`) feed (`GET /api/stream/live`) and `Server-Timing` telemetry headers on redirects.
- Audit both TinyLink and RequestBin live deployments using Chrome DevTools MCP (`a11y-debugging` + Lighthouse) and remediate all orphaned inputs, missing ARIA labels, and contrast/tap-target issues.
- Upgrade `webhook-tester` (`webhook_db`) with custom mock HTTP responses, constant-time HMAC-SHA256 webhook signature verification (`X-TinyLink-Signature` / `X-Hub-Signature-256`), and NDJSON/JSON exports.
- Summarize the entire platform with an executive release deck (`slides` + `design-system`) and interactive architecture widget (`generative_ui`).

## User Stories

### US-019: Edge Audit Trail (`audit_logs` D1 Table + `/api/audit` + Console Modal)
**Description:** As an administrator, I want every link, API key, and custom domain mutation logged with actor, action, target, and timestamp so that I can audit changes across workspaces.

**Acceptance Criteria:**
- [ ] `schema.sql` adds `audit_logs (id, actor, action, target, details, ts)` with `idx_audit_ts` index
- [ ] `AuditLogEntry` type added in `src/types.ts`
- [ ] `recordAuditEvent` writes to D1 when `DB` is bound and maintains a 100-entry KV ring buffer (`audit:recent`)
- [ ] Link (`create`, `update`, `delete`, `bulk_delete`, `batch_update`), API key (`create`, `revoke`), and domain (`create`, `verify`, `delete`) handlers emit audit entries
- [ ] `GET /api/audit` returns recent entries filterable by `?action=` and `?actor=` (requires `read:analytics` or admin auth)
- [ ] Console provides an Audit Log modal (`#auditLogBtn`) displaying actor, action, target, details, and timestamps
- [ ] Typecheck and tests pass
- [ ] Verify in browser using chrome-devtools skill

### US-020: Batch Link Operations API (`POST /api/links/batch-update`) & Bulk Controls
**Description:** As an operations manager, I want to move multiple selected links into a workspace or apply tags in bulk without editing links one by one.

**Acceptance Criteria:**
- [ ] `POST /api/links/batch-update` accepts `{ slugs: string[], workspace?: string | null, addTags?: string[], removeTags?: string[] }` (max 50 slugs)
- [ ] Validates authentication (`write:links` scope or admin token) and emits an audit event
- [ ] Console Bulk Bar adds **Move Workspace** (`#bulkWorkspaceBtn`) and **Add Tag** (`#bulkTagBtn`) controls
- [ ] Typecheck and tests pass
- [ ] Verify in browser using chrome-devtools skill

### US-021: Real-Time SSE Click Stream (`GET /api/stream/live`) & `Server-Timing` Headers
**Description:** As a developer, I want an SSE endpoint for live click monitoring and `Server-Timing` headers on redirects to measure edge KV read latency.

**Acceptance Criteria:**
- [ ] `GET /api/stream/live` returns `Content-Type: text/event-stream; charset=utf-8` with initial `clicks` event payload and optional `?slug=` filtering (requires `read:analytics`)
- [ ] Redirect responses include `Server-Timing: kv;dur=<ms>` reflecting actual KV lookup duration
- [ ] Console includes a Live Click Feed viewer (`#liveStreamBtn`)
- [ ] Typecheck and tests pass
- [ ] Verify in browser using chrome-devtools skill

### US-022: WCAG Accessibility (a11y) Audit & Remediation Across TinyLink & RequestBin
**Description:** As a user relying on keyboard navigation or assistive technology, I want zero orphaned form inputs, accessible button names, proper landmarks, and >= 44px touch targets.

**Acceptance Criteria:**
- [ ] Live inspection via Chrome DevTools MCP `a11y-debugging` snippets runs against TinyLink and RequestBin
- [ ] Every `<input>`, `<select>`, and `<textarea>` has an explicit `<label for>`, `aria-label`, or `aria-labelledby`
- [ ] All icon-only controls have `aria-label`; modal focus and ESC handling remain intact
- [ ] Lighthouse accessibility score verified >= 95 after remediation
- [ ] Typecheck and tests pass

### US-023: RequestBin Pro — Mock Responses, HMAC Signature Verifier & Export
**Description:** As a webhook developer, I want to customize bin HTTP mock responses, cryptographically verify `X-TinyLink-Signature` / `X-Hub-Signature-256` payloads, and export captured requests.

**Acceptance Criteria:**
- [ ] `webhook-tester/schema.sql` supports `response_status`, `response_body`, `response_content_type` on `bins`
- [ ] `PUT /api/bins/:slug` updates bin mock response configuration (`status`, `body`, `contentType`)
- [ ] Catch-all `/bin/:slug/*` serves configured custom mock body/status/content-type when set
- [ ] `POST /api/bins/:slug/verify-signature` computes HMAC-SHA256 in constant time against captured request bodies
- [ ] `GET /api/bins/:slug/export?format=json|ndjson` downloads captured requests
- [ ] Dashboard UI in `webhook-tester/src/ui.ts` includes Signature Verifier, Mock Response editor, Export button, and zero orphaned inputs
- [ ] Typecheck and tests pass

### US-024: Production Deploy, Live Verification, Executive Release Deck & Interactive Summary
**Description:** As a stakeholder, I want both apps migrated and deployed live, verified with Chrome DevTools MCP & Lighthouse, committed cleanly, and summarized in an executive HTML deck and inline widget.

**Acceptance Criteria:**
- [ ] D1 schemas applied to both `--local` and `--remote` for `tinylink_telemetry` and `webhook_db`
- [ ] TinyLink Worker, TinyLink Pages, and Webhook Tester Worker deployed and passing smoke tests
- [ ] Chrome DevTools MCP post-deploy screenshots & Lighthouse audits verified
- [ ] Executive HTML release presentation (`slides` + `design-system`) and interactive telemetry/architecture widget (`generative_ui`) created
- [ ] Changes committed to git cleanly

## Non-Goals

- External user registration / multi-tenant billing accounts (stays self-hosted admin + scoped API keys).
- Stateful WebSockets / Durable Objects (SSE initial frame + polling keeps free-tier worker compatibility).

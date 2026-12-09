import { DASHBOARD_APP_JS, renderDashboardHtml } from "./frontend";
import {
  BIO_PAGE_JS,
  CTA_OVERLAY_JS,
  DOCS_PAGE_JS,
  PIXEL_BRIDGE_JS,
  STATUS_PAGE_JS,
  THEME_INIT_JS,
  UNLOCK_PAGE_JS,
  escapeHtml,
  renderBioPageHtml,
  renderCtaOverlayHtml,
  renderDeepLinkBridgeHtml,
  renderDocsHtml,
  renderPasswordPage,
  renderPixelBridgeHtml,
  renderPreviewMetaPage,
  renderPublicStatsPage,
  renderStatusPage,
} from "./pages";
import {
  API_CSP,
  AUTH_WINDOW_SECONDS,
  BIO_HANDLE_RE,
  CTA_OVERLAY_CSP,
  HTML_CSP,
  HTML_UNLOCK_CSP,
  LINK_PASSWORD_WINDOW_SECONDS,
  MAX_AUTH_FAILURES,
  MAX_FORM_BODY_BYTES,
  MAX_IMPORT_JSON_BYTES,
  MAX_JSON_BODY_BYTES,
  MAX_KV_META_BYTES,
  MAX_LINK_PASSWORD_ATTEMPTS,
  MAX_UNIQUE_STAT_KEYS,
  MAX_URL_LENGTH,
  MAX_WEBHOOK_URL_LENGTH,
  PBKDF2_ITERATIONS,
  PIXEL_BRIDGE_CSP,
  RESERVED_BIO_HANDLES,
  RESERVED_SLUGS,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  SLUG_RE,
  WEBHOOK_SETTINGS_KEY,
  applySecurityHeaders,
  authenticateApiRequest,
  buildSessionSetCookieHeader,
  bytesToHex,
  computeIpHash,
  constantTimeEqual,
  corsHeadersFor,
  deriveHmacKey,
  err,
  extractHeaderAdminToken,
  generateApiKeyToken,
  generateKeyId,
  getClientIp,
  getRequestOrigin,
  hashApiKey,
  hashPassword,
  isAuthRequired,
  isMisconfigured,
  isSuspiciousThreatUrl,
  json,
  mintSessionCookieValue,
  readBoundedJson,
  readRateLimit,
  recordRateLimitFailure,
  resolveAllowedOrigin,
  safeRedirect,
  sha256Hex,
  validateDestinationUrl,
  validateExternalUrl,
  verifyApiKey,
  verifyCsrf,
  verifyPassword,
  verifySessionCookie,
} from "./security";
import {
  aggregateTimeline,
  computeExpiration,
  decodeSlugParam,
  detectAppDeepLink,
  detectDevice,
  detectOsCategory,
  evaluateTimeRoute,
  generateAiSuggestions,
  generateBrandedQrSvg,
  generateQR,
  generateSlug,
  getVisitorCountry,
  hasAnyPixel,
  isLinkExhausted,
  isLinkExpired,
  isLinkPending,
  isMobileUserAgent,
  isPreviewBot,
  normalizeBioLeadCapture,
  normalizeCampaign,
  normalizeCtaOverlay,
  normalizeDeviceRoutes,
  normalizeExpiredAction,
  normalizeGeoRoutes,
  normalizeLabel,
  normalizeOgText,
  normalizePixelConfig,
  normalizeSplitRoutes,
  normalizeTags,
  normalizeTimeRoutes,
  normalizeWorkspace,
  parseExpiryInput,
  parseFallbackUrl,
  parseMaxClicks,
  parseReferrer,
  parseScheduleInput,
  pickSplitVariant,
  resolveDestinationUrl,
  trimBucketRecord,
  trimTopRecord,
} from "./utils";
import type {
  AiMetadataResponse,
  AiSuggestResponse,
  ApiKeyRecord,
  ApiKeyScope,
  AnalyticsResponse,
  AuditLogEntry,
  BioLead,
  BioLeadCapture,
  BioLinkItem,
  BioPageData,
  BioPageSummary,
  BioSocials,
  BioTheme,
  BrandedQrOptions,
  ClickStreamEntry,
  CtaOverlayConfig,
  CustomDomainRecord,
  Env,
  GoalConversionRecord,
  ImportLinkInput,
  LinkHealthStatus,
  PixelConfig,
  PublicWebhookConfig,
  SplitRoute,
  TimeRoute,
  TimelineBucket,
  URLData,
  URLListEntry,
  URLMetadata,
  WebhookConfig,
  WebhookDeliveryRecord,
  WebhookDispatchPayload,
} from "./types";

export {
  BIO_HANDLE_RE,
  CTA_OVERLAY_CSP,
  PIXEL_BRIDGE_CSP,
  RESERVED_BIO_HANDLES,
  RESERVED_SLUGS,
  detectAppDeepLink,
  detectOsCategory,
  evaluateTimeRoute,
  generateAiSuggestions,
  generateApiKeyToken,
  generateBrandedQrSvg,
  generateKeyId,
  getRequestOrigin,
  hasAnyPixel,
  hashApiKey,
  isMobileUserAgent,
  isSuspiciousThreatUrl,
  normalizeBioLeadCapture,
  normalizeCampaign,
  normalizeCtaOverlay,
  normalizeExpiredAction,
  normalizePixelConfig,
  normalizeSplitRoutes,
  normalizeTimeRoutes,
  normalizeWorkspace,
  pickSplitVariant,
  resolveDestinationUrl,
};

const APP_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="112" fill="#090D16"/>
  <rect x="24" y="24" width="464" height="464" rx="92" fill="none" stroke="#22C55E" stroke-opacity="0.28" stroke-width="8"/>
  <path d="M214 298a72 72 0 0 0 101.82 0l50.91-50.91a72 72 0 0 0-101.82-101.82L239.45 170.7M298 214a72 72 0 0 0-101.82 0l-50.91 50.91a72 72 0 0 0 101.82 101.82l25.46-25.43" fill="none" stroke="#22C55E" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const SERVICE_WORKER_JS = `const CACHE_NAME = 'tinylink-shell-v4';
const SHELL_ASSETS = ['/icon.svg', '/manifest.webmanifest', '/assets/theme.js', '/assets/app.js'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname === '/assets/app.js') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  if (
    url.pathname === '/icon.svg' ||
    url.pathname === '/manifest.webmanifest' ||
    url.pathname === '/assets/theme.js'
  ) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  if (req.mode === 'navigate' && url.pathname === '/') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match('/'))
    );
  }
});
`;

function renderManifest(origin: string): string {
  return JSON.stringify(
    {
      name: "TinyLink — Link Console",
      short_name: "TinyLink",
      description: "Personal edge URL shortener, QR code studio, and click analytics.",
      start_url: "/",
      scope: "/",
      id: "/",
      display: "standalone",
      background_color: "#090D16",
      theme_color: "#090D16",
      icons: [
        {
          src: `${origin}/icon.svg`,
          sizes: "any",
          type: "image/svg+xml",
          purpose: "any maskable",
        },
      ],
      share_target: {
        action: "/",
        method: "GET",
        enctype: "application/x-www-form-urlencoded",
        params: {
          title: "title",
          text: "text",
          url: "url",
        },
      },
    },
    null,
    2
  );
}

async function handleAuthLogin(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  if (isMisconfigured(env)) {
    return err("Server configuration incomplete: ADMIN_TOKEN secret is not configured.", 503);
  }
  if (!env.ADMIN_TOKEN) {
    return json({ ok: true, authenticated: true, authRequired: false });
  }

  const ip = getClientIp(req);
  const rlKey = `rl:${(await computeIpHash(ip, env)).slice(0, 16)}`;
  const rlRecord = await readRateLimit(env, rlKey);
  const now = Date.now();

  if (rlRecord && rlRecord.count >= MAX_AUTH_FAILURES && now < rlRecord.resetAt) {
    const retryAfter = Math.max(1, Math.ceil((rlRecord.resetAt - now) / 1000));
    return err(
      "Too many failed authentication attempts. Please try again later.",
      429,
      { "Retry-After": String(retryAfter) }
    );
  }

  const bodyParsed = await readBoundedJson<{ token?: unknown }>(req, 4096);
  if (bodyParsed.error || !bodyParsed.data) {
    return err(bodyParsed.error || "Invalid JSON body", bodyParsed.status || 400);
  }

  const submitted = typeof bodyParsed.data.token === "string" ? bodyParsed.data.token : "";
  if (!submitted || !(await constantTimeEqual(submitted, env.ADMIN_TOKEN))) {
    await recordRateLimitFailure(env, rlKey, rlRecord, AUTH_WINDOW_SECONDS);
    return err("Invalid admin token", 401);
  }

  if (rlRecord) {
    ctx.waitUntil(env.URL_KV.delete(rlKey));
  }

  const cookieVal = await mintSessionCookieValue(env.ADMIN_TOKEN);
  return json(
    { ok: true, authenticated: true, authRequired: true },
    200,
    { "Set-Cookie": buildSessionSetCookieHeader(req, cookieVal, SESSION_TTL_SECONDS) }
  );
}

async function handleAuthLogout(req: Request): Promise<Response> {
  return json(
    { ok: true, authenticated: false },
    200,
    { "Set-Cookie": buildSessionSetCookieHeader(req, "", 0) }
  );
}

async function handleAuthSession(req: Request, env: Env): Promise<Response> {
  if (isMisconfigured(env)) {
    return json(
      {
        authRequired: true,
        authenticated: false,
        configured: false,
        error: "Server configuration incomplete: ADMIN_TOKEN secret is not configured.",
      },
      503
    );
  }
  if (!env.ADMIN_TOKEN) {
    return json({ authRequired: false, authenticated: true, configured: true });
  }
  const headerValid = await extractHeaderAdminToken(req, env);
  const cookieValid = headerValid ? false : await verifySessionCookie(req, env);
  return json({
    authRequired: true,
    authenticated: headerValid || cookieValid,
    configured: true,
  });
}

function buildMetadataIfFits(data: URLData): URLMetadata | undefined {
  const encoder = new TextEncoder();
  const base: URLMetadata = {
    originalUrl: data.originalUrl,
    clicks: data.clicks || 0,
    createdAt: data.createdAt,
    expiresAt: data.expiresAt,
  };
  const full: URLMetadata = {
    ...base,
    ...(data.label ? { label: data.label } : {}),
    ...(data.tags && data.tags.length ? { tags: data.tags } : {}),
    ...(data.maxClicks ? { maxClicks: data.maxClicks } : {}),
    ...(data.passwordHash ? { hasPassword: true } : {}),
    ...(data.publicStats ? { publicStats: true } : {}),
    ...(data.botClicks ? { botClicks: data.botClicks } : {}),
    ...(data.startsAt ? { startsAt: data.startsAt } : {}),
    ...(data.deepLink ? { deepLink: true } : {}),
    ...(data.campaign ? { campaign: data.campaign } : {}),
    ...(data.expiredAction ? { expiredAction: data.expiredAction } : {}),
    ...(data.expiredUrl ? { expiredUrl: data.expiredUrl } : {}),
    ...(data.pixels && hasAnyPixel(data.pixels) ? { hasPixels: true } : {}),
    ...(data.pixelBridge ? { pixelBridge: true } : {}),
    ...(data.autoFailover ? { autoFailover: true } : {}),
    ...(data.timeRoutes && data.timeRoutes.length ? { hasTimeRoutes: true } : {}),
    ...(data.ctaOverlay?.enabled ? { hasCtaOverlay: true } : {}),
    ...(data.workspace ? { workspace: data.workspace } : {}),
  };

  if (encoder.encode(JSON.stringify(full)).length <= MAX_KV_META_BYTES) {
    return full;
  }
  const compact: URLMetadata = {
    ...base,
    ...(data.maxClicks ? { maxClicks: data.maxClicks } : {}),
    ...(data.passwordHash ? { hasPassword: true } : {}),
    ...(data.publicStats ? { publicStats: true } : {}),
    ...(data.startsAt ? { startsAt: data.startsAt } : {}),
  };
  if (encoder.encode(JSON.stringify(compact)).length <= MAX_KV_META_BYTES) {
    return compact;
  }
  if (encoder.encode(JSON.stringify(base)).length <= MAX_KV_META_BYTES) {
    return base;
  }
  return undefined;
}

async function saveUrlRecord(env: Env, slug: string, data: URLData): Promise<void> {
  const metadata = buildMetadataIfFits(data);
  if (metadata) {
    await env.URL_KV.put(key(slug), JSON.stringify(data), { metadata });
  } else {
    await env.URL_KV.put(key(slug), JSON.stringify(data));
  }
}

function key(slug: string) {
  return `u:${slug}`;
}

function toListEntry(
  slug: string,
  d: Pick<
    URLData,
    | "originalUrl"
    | "clicks"
    | "createdAt"
    | "expiresAt"
    | "label"
    | "tags"
    | "maxClicks"
    | "passwordHash"
    | "ogTitle"
    | "ogDescription"
    | "publicStats"
    | "botClicks"
    | "startsAt"
    | "fallbackUrl"
    | "geoRoutes"
    | "deviceRoutes"
    | "splits"
    | "healthStatus"
  >,
  now: Date
): URLListEntry {
  return {
    slug,
    originalUrl: d.originalUrl,
    clicks: d.clicks || 0,
    createdAt: d.createdAt,
    expiresAt: d.expiresAt,
    isExpired: isLinkExpired(d, now),
    maxClicks: d.maxClicks ?? null,
    isExhausted: isLinkExhausted(d),
    hasPassword: !!d.passwordHash,
    label: d.label ?? null,
    tags: d.tags ?? [],
    ogTitle: d.ogTitle ?? null,
    ogDescription: d.ogDescription ?? null,
    publicStats: !!d.publicStats,
    botClicks: d.botClicks ?? 0,
    startsAt: d.startsAt ?? null,
    fallbackUrl: d.fallbackUrl ?? null,
    isPending: isLinkPending(d, now),
    geoRoutes: d.geoRoutes || {},
    deviceRoutes: d.deviceRoutes || {},
    splits: d.splits || [],
    healthStatus: d.healthStatus ?? null,
    deepLink: !!(d as any).deepLink,
    campaign: (d as any).campaign ?? null,
    expiredAction: (d as any).expiredAction ?? null,
    expiredUrl: (d as any).expiredUrl ?? null,
    pixels: (d as any).pixels ?? null,
    pixelBridge: !!(d as any).pixelBridge,
    autoFailover: !!(d as any).autoFailover,
    timeRoutes: (d as any).timeRoutes ?? [],
    ctaOverlay: (d as any).ctaOverlay ?? null,
    workspace: (d as any).workspace ?? null,
  };
}

async function listAllEntries(env: Env): Promise<URLListEntry[]> {
  const urls: URLListEntry[] = [];
  const now = new Date();
  const fallbackGets: Promise<void>[] = [];

  let cursor: string | undefined;
  do {
    const entries = await env.URL_KV.list<URLMetadata>({ prefix: "u:", cursor });

    for (const entry of entries.keys) {
      const slug = entry.name.slice(2);
      const meta = entry.metadata;
      if (meta && meta.originalUrl) {
        const clicks = meta.clicks || 0;
        const maxClicks = meta.maxClicks ?? null;
        const startsAt = meta.startsAt || null;
        urls.push({
          slug,
          originalUrl: meta.originalUrl,
          clicks,
          createdAt: meta.createdAt || now.toISOString(),
          expiresAt: meta.expiresAt || null,
          isExpired: isLinkExpired(meta, now),
          maxClicks,
          isExhausted: isLinkExhausted({ maxClicks, clicks }),
          hasPassword: !!meta.hasPassword,
          label: meta.label ?? null,
          tags: meta.tags ?? [],
          ogTitle: null,
          ogDescription: null,
          publicStats: !!meta.publicStats,
          botClicks: meta.botClicks ?? 0,
          startsAt,
          fallbackUrl: null,
          isPending: isLinkPending({ startsAt }, now),
          geoRoutes: {},
          deviceRoutes: {},
          splits: [],
          healthStatus: null,
          deepLink: !!meta.deepLink,
          campaign: meta.campaign ?? null,
          expiredAction: meta.expiredAction ?? null,
          expiredUrl: meta.expiredUrl ?? null,
          pixels: null,
          pixelBridge: !!meta.pixelBridge,
          autoFailover: !!meta.autoFailover,
          timeRoutes: [],
          ctaOverlay: null,
          workspace: meta.workspace ?? null,
        });
      } else {
        fallbackGets.push(
          (async () => {
            try {
              const raw = await env.URL_KV.get(entry.name);
              if (raw) {
                const d: URLData = JSON.parse(raw);
                urls.push(toListEntry(slug, d, now));
              }
            } catch {}
          })()
        );
      }
    }

    cursor = entries.list_complete ? undefined : entries.cursor;
  } while (cursor);

  if (fallbackGets.length > 0) {
    await Promise.all(fallbackGets);
  }

  urls.sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
  return urls;
}

// ─── Outgoing Webhook Event Stream ────────────────────────────────────────────

async function computeHmacSha256(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return bytesToHex(new Uint8Array(signature));
}

async function getWebhookConfig(env: Env): Promise<WebhookConfig | null> {
  try {
    const raw = await env.URL_KV.get(WEBHOOK_SETTINGS_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as WebhookConfig;
  } catch {
    return null;
  }
}

function sanitizeWebhookConfig(config: WebhookConfig | null): PublicWebhookConfig | null {
  if (!config) return null;
  return {
    url: config.url,
    hasSecret: Boolean(config.secret && config.secret.trim()),
    events: config.events,
    enabled: config.enabled,
    updatedAt: config.updatedAt,
  };
}

function sanitizeDiscordText(input: string): string {
  return input.replace(/@(everyone|here)/gi, "@\u200b$1");
}

async function sendWebhookPost(
  url: string,
  secret: string | null | undefined,
  payload: WebhookDispatchPayload
): Promise<{
  ok: boolean;
  status: number;
  statusText: string;
  error?: string;
  deliveryId?: string;
  latencyMs?: number;
}> {
  let parsedWebhookUrl: URL;
  try {
    parsedWebhookUrl = new URL(url);
  } catch {
    return { ok: false, status: 400, statusText: "Invalid URL", error: "Invalid webhook URL" };
  }

  const webhookHost = parsedWebhookUrl.hostname.toLowerCase();
  const isDiscord =
    (webhookHost === "discord.com" || webhookHost === "discordapp.com") &&
    parsedWebhookUrl.pathname.startsWith("/api/webhooks/");
  const isSlack =
    webhookHost === "hooks.slack.com" &&
    parsedWebhookUrl.pathname.startsWith("/services/");

  let bodyString: string;
  const deliveryId = crypto.randomUUID();
  const timestampSec = Math.floor(Date.now() / 1000).toString();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "User-Agent": "TinyLink-Webhooks/1.0",
  };

  if (isDiscord) {
    const eventTitle =
      payload.event === "link.clicked"
        ? "Link Clicked"
        : payload.event === "link.limit_reached"
        ? "Click Limit Reached"
        : payload.event === "link.expired"
        ? "Link Expired"
        : payload.event === "link.down"
        ? "Link Destination DOWN (Failover Triggered)"
        : payload.event === "link.recovered"
        ? "Link Destination RECOVERED"
        : "Webhook Ping Test";

    const color =
      payload.event === "link.down"
        ? 0xef4444
        : payload.event === "link.recovered"
        ? 0x22c55e
        : payload.event === "link.limit_reached"
        ? 0xf59e0b
        : payload.event === "link.expired"
        ? 0xef4444
        : 0x22c55e;

    const safeSlug = sanitizeDiscordText(payload.link.slug);
    const safeLabel = payload.link.label ? sanitizeDiscordText(payload.link.label) : null;
    const safeTarget = sanitizeDiscordText(payload.link.targetUrl || payload.link.originalUrl);
    const safeRef = sanitizeDiscordText(payload.visitor.referrer || "direct");

    const discordBody = {
      allowed_mentions: { parse: [] as string[] },
      embeds: [
        {
          title: `TinyLink: ${eventTitle}`,
          color,
          description: safeLabel
            ? `**${safeLabel}** (\`/${safeSlug}\`)`
            : `Slug: \`/${safeSlug}\``,
          fields: [
            { name: "Target URL", value: safeTarget, inline: false },
            {
              name: "Visitor",
              value: `${payload.visitor.country} · ${payload.visitor.device}`,
              inline: true,
            },
            {
              name: "Clicks",
              value: payload.link.maxClicks
                ? `${payload.link.clicks} / ${payload.link.maxClicks}`
                : `${payload.link.clicks}`,
              inline: true,
            },
            {
              name: "Referrer",
              value: safeRef,
              inline: true,
            },
          ],
          timestamp: payload.timestamp,
          footer: { text: "TinyLink Smart Traffic & Automation" },
        },
      ],
    };
    bodyString = JSON.stringify(discordBody);
  } else if (isSlack) {
    const eventTitle =
      payload.event === "link.clicked"
        ? "Link Clicked"
        : payload.event === "link.limit_reached"
        ? "Click Limit Reached"
        : payload.event === "link.expired"
        ? "Link Expired"
        : payload.event === "link.down"
        ? "Link Destination DOWN (Failover Triggered)"
        : payload.event === "link.recovered"
        ? "Link Destination RECOVERED"
        : "Webhook Ping Test";

    const slackBody = {
      text: `TinyLink Event: ${eventTitle} (/${payload.link.slug})`,
      blocks: [
        {
          type: "header",
          text: {
            type: "plain_text",
            text: `TinyLink: ${eventTitle}`,
          },
        },
        {
          type: "section",
          fields: [
            { type: "mrkdwn", text: `*Slug:*\n\`/${payload.link.slug}\`` },
            {
              type: "mrkdwn",
              text: `*Clicks:*\n${payload.link.clicks}${
                payload.link.maxClicks ? ` / ${payload.link.maxClicks}` : ""
              }`,
            },
            { type: "mrkdwn", text: `*Visitor Country:*\n${payload.visitor.country}` },
            { type: "mrkdwn", text: `*Device / OS:*\n${payload.visitor.device}` },
          ],
        },
        {
          type: "section",
          text: {
            type: "mrkdwn",
            text: `*Target URL:*\n${payload.link.targetUrl || payload.link.originalUrl}`,
          },
        },
      ],
    };
    bodyString = JSON.stringify(slackBody);
  } else {
    bodyString = JSON.stringify(payload);
    headers["X-TinyLink-Event"] = payload.event;
    headers["X-TinyLink-Delivery"] = deliveryId;
    headers["X-TinyLink-Timestamp"] = timestampSec;
    if (secret && secret.trim()) {
      const sig = await computeHmacSha256(secret.trim(), bodyString);
      headers["X-TinyLink-Signature"] = `sha256=${sig}`;
    }
  }

  const startedAt = Date.now();
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(url, {
      method: "POST",
      headers,
      body: bodyString,
      redirect: "manual",
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    const latencyMs = Math.max(0, Date.now() - startedAt);
    if (res.status >= 300 && res.status < 400) {
      return {
        ok: false,
        status: res.status,
        statusText: "Redirect Blocked",
        error: "Webhook endpoint attempted an HTTP redirect, which is blocked for security.",
        deliveryId,
        latencyMs,
      };
    }
    return { ok: res.ok, status: res.status, statusText: res.statusText, deliveryId, latencyMs };
  } catch (err: unknown) {
    const latencyMs = Math.max(0, Date.now() - startedAt);
    const errMsg = err instanceof Error ? err.message : String(err);
    return { ok: false, status: 500, statusText: "Fetch Error", error: errMsg, deliveryId, latencyMs };
  }
}

const WEBHOOK_DELIVERIES_KV_KEY = "webhook:deliveries:recent";

async function recordWebhookDelivery(
  env: Env,
  entry: WebhookDeliveryRecord
): Promise<void> {
  const safePayload = typeof entry.payload === "string" ? entry.payload.slice(0, 8192) : null;
  if (env.DB) {
    try {
      await env.DB.prepare(
        "INSERT INTO webhook_deliveries (id, event, slug, ok, status, latency_ms, error, payload, ts) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
      )
        .bind(
          entry.id,
          entry.event,
          entry.slug,
          entry.ok ? 1 : 0,
          entry.status,
          entry.latencyMs,
          entry.error ?? null,
          safePayload,
          entry.ts
        )
        .run();
    } catch {}
  }

  try {
    const raw = await env.URL_KV.get(WEBHOOK_DELIVERIES_KV_KEY);
    const list: WebhookDeliveryRecord[] = raw ? JSON.parse(raw) : [];
    list.unshift({ ...entry, payload: safePayload });
    if (list.length > 50) list.length = 50;
    await env.URL_KV.put(WEBHOOK_DELIVERIES_KV_KEY, JSON.stringify(list));
  } catch {}
}

async function handleGetWebhookDeliveries(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx, "read:analytics");
  if (!auth.ok) return auth.response!;

  const url = new URL(req.url);
  const limitRaw = Number(url.searchParams.get("limit") || "25");
  const limit = Number.isFinite(limitRaw) ? Math.min(100, Math.max(1, Math.floor(limitRaw))) : 25;

  if (env.DB) {
    try {
      const res = await env.DB.prepare(
        "SELECT id, event, slug, ok, status, latency_ms as latencyMs, error, payload, ts FROM webhook_deliveries ORDER BY ts DESC LIMIT ?"
      )
        .bind(limit)
        .all<WebhookDeliveryRecord & { ok: number | boolean }>();
      if (res && Array.isArray(res.results)) {
        const deliveries = res.results.map((r) => ({
          id: r.id,
          event: r.event,
          slug: r.slug,
          ok: Boolean(r.ok),
          status: r.status,
          latencyMs: r.latencyMs,
          error: r.error ?? null,
          hasPayload: Boolean(r.payload),
          ts: r.ts,
        }));
        return json({ ok: true, backend: "d1", deliveries });
      }
    } catch {}
  }

  const raw = await env.URL_KV.get(WEBHOOK_DELIVERIES_KV_KEY);
  const stored: WebhookDeliveryRecord[] = raw ? JSON.parse(raw) : [];
  const deliveries = stored.slice(0, limit).map((r) => ({
    id: r.id,
    event: r.event,
    slug: r.slug,
    ok: r.ok,
    status: r.status,
    latencyMs: r.latencyMs,
    error: r.error ?? null,
    hasPayload: Boolean(r.payload),
    attempts: r.attempts,
    ts: r.ts,
  }));
  return json({ ok: true, backend: "kv", deliveries });
}

async function handleReplayWebhookDelivery(
  deliveryId: string,
  req: Request,
  env: Env,
  ctx: ExecutionContext
): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;

  let targetRecord: WebhookDeliveryRecord | null = null;
  if (env.DB) {
    try {
      const res = await env.DB.prepare(
        "SELECT id, event, slug, ok, status, latency_ms as latencyMs, error, payload, ts FROM webhook_deliveries WHERE id = ? LIMIT 1"
      )
        .bind(deliveryId)
        .all<WebhookDeliveryRecord & { ok: number | boolean }>();
      const row = res?.results?.[0];
      if (row) targetRecord = { ...row, ok: Boolean(row.ok) };
    } catch {}
  }

  if (!targetRecord) {
    const raw = await env.URL_KV.get(WEBHOOK_DELIVERIES_KV_KEY);
    const list: WebhookDeliveryRecord[] = raw ? JSON.parse(raw) : [];
    targetRecord = list.find((d) => d.id === deliveryId) || null;
  }

  if (!targetRecord) {
    return err("Webhook delivery record not found", 404);
  }

  const config = await getWebhookConfig(env);
  if (!config || !config.url) {
    return err("No outgoing webhook URL configured", 400);
  }

  const checked = validateExternalUrl(config.url, req.url, {
    requireHttps: true,
    maxLength: MAX_WEBHOOK_URL_LENGTH,
  });
  if (checked.error || !checked.url) {
    return err(`Webhook URL invalid: ${checked.error || "blocked destination"}`, 400);
  }

  let payloadObj: WebhookDispatchPayload | null = null;
  if (targetRecord.payload) {
    try {
      payloadObj = JSON.parse(targetRecord.payload) as WebhookDispatchPayload;
    } catch {}
  }
  if (!payloadObj) {
    payloadObj = {
      event: (targetRecord.event as WebhookDispatchPayload["event"]) || "test.ping",
      timestamp: new Date().toISOString(),
      link: {
        slug: targetRecord.slug || "replay",
        originalUrl: "https://example.com/",
        targetUrl: "https://example.com/",
        clicks: 0,
        maxClicks: null,
        label: null,
        tags: [],
      },
      visitor: {
        country: "XX",
        device: "replay",
        referrer: "tinylink-replay",
        ipHash: "000000000000",
        userAgent: "TinyLink-Webhook-Replay/1.0",
      },
    };
  }

  const replayRes = await sendWebhookPost(checked.url, config.secret, payloadObj);
  await recordWebhookDelivery(env, {
    id: replayRes.deliveryId || crypto.randomUUID(),
    event: payloadObj.event,
    slug: targetRecord.slug,
    ok: replayRes.ok,
    status: replayRes.status,
    latencyMs: replayRes.latencyMs || 0,
    error: replayRes.error ?? null,
    payload: JSON.stringify(payloadObj),
    ts: new Date().toISOString(),
  });
  await recordAuditEvent(env, {
    actor: resolveActor(auth),
    action: "webhook.replay",
    target: deliveryId,
    details: `status=${replayRes.status}`,
  });

  return json({
    ok: replayRes.ok,
    replayedFrom: deliveryId,
    deliveryId: replayRes.deliveryId,
    status: replayRes.status,
    latencyMs: replayRes.latencyMs || 0,
    error: replayRes.error ?? null,
  });
}

function dispatchWebhookEvent(
  env: Env,
  ctx: ExecutionContext,
  event: "link.clicked" | "link.limit_reached" | "link.expired" | "link.down" | "link.recovered",
  slug: string,
  data: URLData,
  req: Request,
  targetUrl: string
) {
  ctx.waitUntil(
    (async () => {
      try {
        const config = await getWebhookConfig(env);
        if (!config || !config.enabled || !config.url) return;

        const checkedUrl = validateExternalUrl(config.url, req.url, {
          requireHttps: true,
          maxLength: MAX_WEBHOOK_URL_LENGTH,
        });
        if (checkedUrl.error || !checkedUrl.url) return;

        if (event === "link.clicked" && config.events?.onClicked === false) return;
        if (event === "link.limit_reached" && !config.events?.onLimitReached) return;
        if (event === "link.expired" && !config.events?.onExpired) return;
        if (event === "link.down" && config.events?.onDown === false) return;
        if (event === "link.recovered" && config.events?.onRecovered === false) return;

        const ip = getClientIp(req);
        const ipHash = (await computeIpHash(ip, env)).slice(0, 12);
        const ua = req.headers.get("User-Agent") || "unknown";
        const country = getVisitorCountry(req);
        const device = `${detectDevice(ua)} (${detectOsCategory(ua)})`;
        const referrer = parseReferrer(req.headers.get("Referer"));

        const payload: WebhookDispatchPayload = {
          event,
          timestamp: new Date().toISOString(),
          link: {
            slug,
            originalUrl: data.originalUrl,
            targetUrl,
            clicks: data.clicks || 0,
            maxClicks: data.maxClicks ?? null,
            label: data.label ?? null,
            tags: data.tags ?? [],
          },
          visitor: {
            country,
            device,
            referrer,
            ipHash,
            userAgent: ua.slice(0, 200),
          },
        };

        let attempts = 1;
        let deliveryRes = await sendWebhookPost(checkedUrl.url, config.secret, payload);
        if (!deliveryRes.ok && (deliveryRes.status >= 500 || deliveryRes.status === 0)) {
          attempts = 2;
          await new Promise((r) => setTimeout(r, 300));
          deliveryRes = await sendWebhookPost(checkedUrl.url, config.secret, payload);
        }

        await recordWebhookDelivery(env, {
          id: deliveryRes.deliveryId || crypto.randomUUID(),
          event: payload.event,
          slug,
          ok: deliveryRes.ok,
          status: deliveryRes.status,
          latencyMs: deliveryRes.latencyMs || 0,
          error: deliveryRes.error ?? null,
          payload: JSON.stringify(payload),
          attempts,
          ts: new Date().toISOString(),
        });
      } catch {}
    })()
  );
}

// ─── API Handlers ─────────────────────────────────────────────────────────────

async function handleShorten(req: Request, env: Env, ctx: ExecutionContext) {
  const auth = await authenticateApiRequest(req, env, ctx, "write:links");
  if (!auth.ok) return auth.response!;

  let body: {
    url?: string;
    custom?: string;
    expiresIn?: string;
    label?: string;
    tags?: string[] | string;
    maxClicks?: number | string | null;
    password?: string;
    ogTitle?: string;
    ogDescription?: string;
    publicStats?: boolean;
    dedupe?: boolean;
    startsAt?: string | null;
    fallbackUrl?: string | null;
    geoRoutes?: Record<string, string>;
    deviceRoutes?: { ios?: string | null; android?: string | null; desktop?: string | null };
    splits?: unknown;
    deepLink?: boolean;
    campaign?: string | null;
    expiredAction?: ("message" | "redirect") | null;
    expiredUrl?: string | null;
    pixels?: unknown;
    pixelBridge?: boolean;
    autoFailover?: boolean;
    timeRoutes?: unknown;
    ctaOverlay?: unknown;
    workspace?: string | null;
  };
  const bodyParsed = await readBoundedJson<typeof body>(req);
  if (bodyParsed.error || !bodyParsed.data) {
    return err(bodyParsed.error || "Invalid JSON body", bodyParsed.status || 400);
  }
  body = bodyParsed.data;

  const validUrl = validateDestinationUrl(body.url, req.url);
  if (validUrl.error || !validUrl.url) {
    return err(validUrl.error || "Invalid URL");
  }
  const url = validUrl.url;

  const custom = body.custom?.trim();
  const maxClicksParsed = parseMaxClicks(body.maxClicks);
  if (maxClicksParsed.error) return err(maxClicksParsed.error);

  const startsAtParsed = parseScheduleInput(body.startsAt);
  if (startsAtParsed.error) return err(startsAtParsed.error);

  const fallbackUrlParsed = parseFallbackUrl(body.fallbackUrl, req.url);
  if (fallbackUrlParsed.error) return err(fallbackUrlParsed.error);

  const geoRoutesParsed = normalizeGeoRoutes(body.geoRoutes, req.url);
  if (geoRoutesParsed.error) return err(geoRoutesParsed.error);

  const deviceRoutesParsed = normalizeDeviceRoutes(body.deviceRoutes, req.url);
  if (deviceRoutesParsed.error) return err(deviceRoutesParsed.error);

  const splitsParsed = normalizeSplitRoutes(body.splits, req.url);
  if (splitsParsed.error) return err(splitsParsed.error);

  const label = normalizeLabel(body.label);
  const workspace = normalizeWorkspace(body.workspace);
  const tags = normalizeTags(body.tags);
  const ogTitle = normalizeOgText(body.ogTitle, 100);
  const ogDescription = normalizeOgText(body.ogDescription, 220);
  const publicStats = body.publicStats === true;
  const deepLink = body.deepLink === true;
  const campaign = normalizeCampaign(body.campaign);
  const expiredParsed = normalizeExpiredAction(body.expiredAction, body.expiredUrl, req.url);
  if (expiredParsed.error) return err(expiredParsed.error);

  const pixels = normalizePixelConfig(body.pixels);
  const pixelBridge = body.pixelBridge === true;
  const autoFailover = body.autoFailover === true;
  const timeRoutesParsed = normalizeTimeRoutes(body.timeRoutes, req.url);
  if (timeRoutesParsed.error) return err(timeRoutesParsed.error);
  const ctaOverlayParsed = normalizeCtaOverlay(body.ctaOverlay, req.url);
  if (ctaOverlayParsed.error) return err(ctaOverlayParsed.error);

  let passwordHash: string | null = null;
  if (typeof body.password === "string" && body.password.length > 0) {
    if (body.password.length > 128) return err("Link password must be 128 characters or fewer");
    passwordHash = await hashPassword(body.password);
  }

  // Optional duplicate URL detection when dedupe: true (and no custom slug requested)
  if (body.dedupe === true && !custom) {
    const existingList = await listAllEntries(env);
    const match = existingList.find(
      (item) => item.originalUrl === url && !item.isExpired && !item.isExhausted
    );
    if (match) {
      const origin = getRequestOrigin(req);
      const shortUrl = `${origin}/${match.slug}`;
      const qrSvg = await generateQR(shortUrl);
      return json({
        slug: match.slug,
        shortUrl,
        originalUrl: match.originalUrl,
        createdAt: match.createdAt,
        expiresAt: match.expiresAt,
        maxClicks: match.maxClicks,
        hasPassword: match.hasPassword,
        label: match.label,
        tags: match.tags,
        ogTitle: match.ogTitle,
        ogDescription: match.ogDescription,
        publicStats: match.publicStats,
        startsAt: match.startsAt,
        fallbackUrl: match.fallbackUrl,
        isPending: match.isPending,
        geoRoutes: match.geoRoutes,
        deviceRoutes: match.deviceRoutes,
        splits: match.splits ?? [],
        healthStatus: match.healthStatus ?? null,
        deepLink: !!match.deepLink,
        campaign: match.campaign ?? null,
        expiredAction: match.expiredAction ?? null,
        expiredUrl: match.expiredUrl ?? null,
        pixels: match.pixels ?? null,
        pixelBridge: !!match.pixelBridge,
        autoFailover: !!match.autoFailover,
        timeRoutes: match.timeRoutes ?? [],
        ctaOverlay: match.ctaOverlay ?? null,
        workspace: match.workspace ?? null,
        deduplicated: true,
        qrSvg,
      });
    }
  }

  const expiresIn = parseExpiryInput(body.expiresIn);
  const expiresAt = computeExpiration(expiresIn);
  if (startsAtParsed.value && expiresAt && new Date(startsAtParsed.value) >= new Date(expiresAt)) {
    return err("Activation start time must be before link expiration time");
  }

  let slug: string;
  if (custom) {
    if (RESERVED_SLUGS.has(custom.toLowerCase())) {
      return err(`Custom slug '${custom}' is reserved`);
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(custom)) {
      return err("Custom slug may only contain letters, numbers, _, -");
    }
    if (custom.length < 2 || custom.length > 50) {
      return err("Custom slug must be 2-50 characters");
    }
    const existing = await env.URL_KV.get(key(custom));
    if (existing) {
      return err(`Custom slug '${custom}' is already taken`);
    }
    slug = custom;
  } else {
    let isUnique = false;
    for (let i = 0; i < 10; i++) {
      slug = generateSlug();
      if (RESERVED_SLUGS.has(slug.toLowerCase())) continue;
      const existing = await env.URL_KV.get(key(slug));
      if (!existing) {
        isUnique = true;
        break;
      }
    }
    if (!isUnique) {
      return err("Could not generate a unique slug. Please try again or specify a custom slug.", 500);
    }
  }

  const now = new Date().toISOString();
  const data: URLData = {
    originalUrl: url,
    createdAt: now,
    expiresAt,
    clicks: 0,
    clickTimeline: [],
    referrers: {},
    devices: {},
    countries: {},
    botClicks: 0,
    dailyClicks: {},
    hourlyClicks: {},
    lastClicked: null,
    label,
    tags,
    maxClicks: maxClicksParsed.value,
    passwordHash,
    ogTitle,
    ogDescription,
    publicStats,
    startsAt: startsAtParsed.value,
    fallbackUrl: fallbackUrlParsed.url,
    geoRoutes: geoRoutesParsed.routes,
    deviceRoutes: deviceRoutesParsed.routes,
    splits: splitsParsed.splits,
    deepLink,
    campaign,
    expiredAction: expiredParsed.expiredAction,
    expiredUrl: expiredParsed.expiredUrl,
    pixels,
    pixelBridge,
    autoFailover,
    timeRoutes: timeRoutesParsed.routes,
    ctaOverlay: ctaOverlayParsed.config,
    workspace,
  };

  await saveUrlRecord(env, slug!, data);
  await recordAuditEvent(env, {
    actor: resolveActor(auth),
    action: "link.create",
    target: slug!,
    details: url,
  });

  const origin = getRequestOrigin(req);
  const shortUrl = `${origin}/${slug!}`;
  const qrSvg = await generateQR(shortUrl);

  return json({
    slug: slug!,
    shortUrl,
    originalUrl: url,
    createdAt: now,
    expiresAt,
    maxClicks: data.maxClicks,
    hasPassword: !!passwordHash,
    label,
    tags,
    ogTitle,
    ogDescription,
    publicStats,
    startsAt: data.startsAt ?? null,
    fallbackUrl: data.fallbackUrl ?? null,
    isPending: isLinkPending(data),
    geoRoutes: data.geoRoutes ?? {},
    deviceRoutes: data.deviceRoutes ?? {},
    splits: data.splits ?? [],
    healthStatus: null,
    deepLink: !!data.deepLink,
    campaign: data.campaign ?? null,
    expiredAction: data.expiredAction ?? null,
    expiredUrl: data.expiredUrl ?? null,
    pixels: data.pixels ?? null,
    pixelBridge: !!data.pixelBridge,
    autoFailover: !!data.autoFailover,
    timeRoutes: data.timeRoutes ?? [],
    ctaOverlay: data.ctaOverlay ?? null,
    workspace: data.workspace ?? null,
    qrSvg,
  });
}

async function handleList(env: Env, req: Request, ctx: ExecutionContext) {
  const auth = await authenticateApiRequest(req, env, ctx, "read:links");
  if (!auth.ok) return auth.response!;

  let urls = await listAllEntries(env);
  const url = new URL(req.url);
  const workspaceFilter = url.searchParams.get("workspace")?.trim();
  if (workspaceFilter) {
    urls = urls.filter((u) => (u.workspace || "").toLowerCase() === workspaceFilter.toLowerCase());
  }
  return json({ urls });
}

async function handleListWorkspaces(env: Env, req: Request, ctx: ExecutionContext): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx, "read:links");
  if (!auth.ok) return auth.response!;

  const urls = await listAllEntries(env);
  const map = new Map<string, { name: string; count: number; totalClicks: number }>();
  for (const u of urls) {
    const ws = u.workspace || "Default";
    const cur = map.get(ws) || { name: ws, count: 0, totalClicks: 0 };
    cur.count += 1;
    cur.totalClicks += u.clicks || 0;
    map.set(ws, cur);
  }
  return json({
    ok: true,
    workspaces: Array.from(map.values()).sort((a, b) => b.count - a.count),
  });
}

async function handleAnalytics(slug: string, env: Env, req: Request, ctx: ExecutionContext) {
  const auth = await authenticateApiRequest(req, env, ctx, "read:analytics");
  if (!auth.ok) return auth.response!;
  if (!SLUG_RE.test(slug)) return err("Invalid slug", 400);

  const raw = await env.URL_KV.get(key(slug));
  if (!raw) return err("URL not found", 404);

  const data: URLData = JSON.parse(raw);
  const origin = getRequestOrigin(req);
  const shortUrl = `${origin}/${slug}`;
  const expired = isLinkExpired(data);
  const exhausted = isLinkExhausted(data);

  const timeline = aggregateTimeline(data);
  const qrSvg = await generateQR(shortUrl);

  return json<AnalyticsResponse>({
    slug,
    originalUrl: data.originalUrl,
    clicks: data.clicks || 0,
    createdAt: data.createdAt,
    expiresAt: data.expiresAt,
    lastClicked: data.lastClicked,
    isExpired: expired,
    maxClicks: data.maxClicks ?? null,
    isExhausted: exhausted,
    hasPassword: !!data.passwordHash,
    label: data.label ?? null,
    tags: data.tags ?? [],
    referrers: data.referrers || {},
    devices: data.devices || {},
    countries: data.countries || {},
    botClicks: data.botClicks || 0,
    clickTimeline: timeline,
    ogTitle: data.ogTitle ?? null,
    ogDescription: data.ogDescription ?? null,
    publicStats: !!data.publicStats,
    startsAt: data.startsAt ?? null,
    fallbackUrl: data.fallbackUrl ?? null,
    isPending: isLinkPending(data),
    geoRoutes: data.geoRoutes ?? {},
    deviceRoutes: data.deviceRoutes ?? {},
    splits: data.splits ?? [],
    splitClicks: data.splitClicks ?? {},
    healthStatus: data.healthStatus ?? null,
    deepLink: !!data.deepLink,
    campaign: data.campaign ?? null,
    expiredAction: data.expiredAction ?? null,
    expiredUrl: data.expiredUrl ?? null,
    goals: data.goals || {},
    workspace: data.workspace ?? null,
    qrSvg,
  });
}

async function handleUpdate(slug: string, env: Env, req: Request, ctx: ExecutionContext) {
  const auth = await authenticateApiRequest(req, env, ctx, "write:links");
  if (!auth.ok) return auth.response!;
  if (!SLUG_RE.test(slug)) return err("Invalid slug", 400);

  const raw = await env.URL_KV.get(key(slug));
  if (!raw) return err("URL not found", 404);

  let body: {
    url?: string;
    expiresIn?: string;
    expiresAt?: string | null;
    label?: string | null;
    tags?: string[] | string;
    maxClicks?: number | string | null;
    password?: string | null;
    clearPassword?: boolean;
    ogTitle?: string | null;
    ogDescription?: string | null;
    publicStats?: boolean;
    startsAt?: string | null;
    fallbackUrl?: string | null;
    geoRoutes?: Record<string, string> | null;
    deviceRoutes?: { ios?: string | null; android?: string | null; desktop?: string | null } | null;
    splits?: unknown;
    deepLink?: boolean;
    campaign?: string | null;
    expiredAction?: ("message" | "redirect") | null;
    expiredUrl?: string | null;
    pixels?: unknown;
    pixelBridge?: boolean;
    autoFailover?: boolean;
    timeRoutes?: unknown;
    ctaOverlay?: unknown;
    workspace?: string | null;
  };
  const bodyParsed = await readBoundedJson<typeof body>(req);
  if (bodyParsed.error || !bodyParsed.data) {
    return err(bodyParsed.error || "Invalid JSON body", bodyParsed.status || 400);
  }
  body = bodyParsed.data;

  const hasUrl = body.url !== undefined;
  const hasExpiry = (body.expiresIn !== undefined && body.expiresIn !== "keep") || body.expiresAt !== undefined;
  const hasLabel = body.label !== undefined;
  const hasTags = body.tags !== undefined;
  const hasMaxClicks = body.maxClicks !== undefined;
  const hasPasswordChange = body.password !== undefined || body.clearPassword === true;
  const hasOgTitle = body.ogTitle !== undefined;
  const hasOgDesc = body.ogDescription !== undefined;
  const hasPublicStats = body.publicStats !== undefined;
  const hasStartsAt = body.startsAt !== undefined;
  const hasFallbackUrl = body.fallbackUrl !== undefined;
  const hasGeoRoutes = body.geoRoutes !== undefined;
  const hasDeviceRoutes = body.deviceRoutes !== undefined;
  const hasSplits = body.splits !== undefined;
  const hasDeepLink = body.deepLink !== undefined;
  const hasCampaign = body.campaign !== undefined;
  const hasExpiredAction = body.expiredAction !== undefined || body.expiredUrl !== undefined;
  const hasPixels = body.pixels !== undefined;
  const hasPixelBridge = body.pixelBridge !== undefined;
  const hasAutoFailover = body.autoFailover !== undefined;
  const hasTimeRoutes = body.timeRoutes !== undefined;
  const hasCtaOverlay = body.ctaOverlay !== undefined;
  const hasWorkspace = body.workspace !== undefined;

  if (
    !hasUrl &&
    !hasExpiry &&
    body.expiresIn !== "keep" &&
    !hasLabel &&
    !hasTags &&
    !hasMaxClicks &&
    !hasPasswordChange &&
    !hasOgTitle &&
    !hasOgDesc &&
    !hasPublicStats &&
    !hasStartsAt &&
    !hasFallbackUrl &&
    !hasGeoRoutes &&
    !hasDeviceRoutes &&
    !hasSplits &&
    !hasDeepLink &&
    !hasCampaign &&
    !hasExpiredAction &&
    !hasPixels &&
    !hasPixelBridge &&
    !hasAutoFailover &&
    !hasTimeRoutes &&
    !hasCtaOverlay &&
    !hasWorkspace
  ) {
    return err("Provide at least one field to update");
  }

  const data: URLData = JSON.parse(raw);

  if (hasUrl) {
    const validUrl = validateDestinationUrl(body.url, req.url);
    if (validUrl.error || !validUrl.url) {
      return err(validUrl.error || "Invalid URL");
    }
    data.originalUrl = validUrl.url;
  }

  if (hasExpiry) {
    if (body.expiresAt !== undefined) {
      if (body.expiresAt === null || body.expiresAt === "") {
        data.expiresAt = null;
      } else {
        const d = new Date(body.expiresAt);
        if (isNaN(d.getTime())) {
          return err("Invalid 'expiresAt' timestamp");
        }
        data.expiresAt = d.toISOString();
      }
    } else {
      const expStr = String(body.expiresIn).trim();
      if (expStr === "never") {
        data.expiresAt = null;
      } else {
        const days = parseInt(expStr, 10);
        if (isNaN(days) || days < 1) {
          return err("Invalid 'expiresIn' value");
        }
        data.expiresAt = computeExpiration(days);
      }
    }
  }

  if (hasLabel) {
    data.label = normalizeLabel(body.label);
  }
  if (hasTags) {
    data.tags = normalizeTags(body.tags);
  }
  if (hasMaxClicks) {
    const parsedMax = parseMaxClicks(body.maxClicks);
    if (parsedMax.error) return err(parsedMax.error);
    data.maxClicks = parsedMax.value;
  }
  if (body.clearPassword === true || body.password === null || body.password === "") {
    data.passwordHash = null;
  } else if (typeof body.password === "string" && body.password.length > 0) {
    if (body.password.length > 128) return err("Link password must be 128 characters or fewer");
    data.passwordHash = await hashPassword(body.password);
  }
  if (hasOgTitle) {
    data.ogTitle = normalizeOgText(body.ogTitle, 100);
  }
  if (hasOgDesc) {
    data.ogDescription = normalizeOgText(body.ogDescription, 220);
  }
  if (hasPublicStats) {
    data.publicStats = body.publicStats === true;
  }

  if (hasStartsAt) {
    if (body.startsAt === null || body.startsAt === "") {
      data.startsAt = null;
    } else {
      const parsed = parseScheduleInput(body.startsAt);
      if (parsed.error) return err(parsed.error);
      data.startsAt = parsed.value;
    }
  }

  if (hasFallbackUrl) {
    if (body.fallbackUrl === null || body.fallbackUrl === "") {
      data.fallbackUrl = null;
    } else {
      const parsed = parseFallbackUrl(body.fallbackUrl, req.url);
      if (parsed.error) return err(parsed.error);
      data.fallbackUrl = parsed.url;
    }
  }

  if (hasGeoRoutes) {
    if (body.geoRoutes === null) {
      data.geoRoutes = {};
    } else {
      const parsed = normalizeGeoRoutes(body.geoRoutes, req.url);
      if (parsed.error) return err(parsed.error);
      data.geoRoutes = parsed.routes;
    }
  }

  if (hasDeviceRoutes) {
    if (body.deviceRoutes === null) {
      data.deviceRoutes = {};
    } else {
      const parsed = normalizeDeviceRoutes(body.deviceRoutes, req.url);
      if (parsed.error) return err(parsed.error);
      data.deviceRoutes = parsed.routes;
    }
  }

  if (hasSplits) {
    if (body.splits === null || (Array.isArray(body.splits) && body.splits.length === 0)) {
      data.splits = [];
    } else {
      const parsed = normalizeSplitRoutes(body.splits, req.url);
      if (parsed.error) return err(parsed.error);
      data.splits = parsed.splits;
    }
  }

  if (hasDeepLink) {
    data.deepLink = body.deepLink === true;
  }

  if (hasCampaign) {
    data.campaign = normalizeCampaign(body.campaign);
  }

  if (hasExpiredAction) {
    const nextAction = body.expiredAction !== undefined ? body.expiredAction : data.expiredAction;
    const nextUrl = body.expiredUrl !== undefined ? body.expiredUrl : data.expiredUrl;
    const expParsed = normalizeExpiredAction(nextAction, nextUrl, req.url);
    if (expParsed.error) return err(expParsed.error);
    data.expiredAction = expParsed.expiredAction;
    data.expiredUrl = expParsed.expiredUrl;
  }

  if (hasPixels) {
    data.pixels = normalizePixelConfig(body.pixels);
  }

  if (hasPixelBridge) {
    data.pixelBridge = body.pixelBridge === true;
  }

  if (hasAutoFailover) {
    data.autoFailover = body.autoFailover === true;
  }

  if (hasTimeRoutes) {
    if (body.timeRoutes === null || (Array.isArray(body.timeRoutes) && body.timeRoutes.length === 0)) {
      data.timeRoutes = [];
    } else {
      const parsed = normalizeTimeRoutes(body.timeRoutes, req.url);
      if (parsed.error) return err(parsed.error);
      data.timeRoutes = parsed.routes;
    }
  }

  if (hasCtaOverlay) {
    if (body.ctaOverlay === null) {
      data.ctaOverlay = null;
    } else {
      const parsed = normalizeCtaOverlay(body.ctaOverlay, req.url);
      if (parsed.error) return err(parsed.error);
      data.ctaOverlay = parsed.config ?? null;
    }
  }

  if (hasWorkspace) {
    data.workspace = normalizeWorkspace(body.workspace);
  }

  if (data.startsAt && data.expiresAt && new Date(data.startsAt) >= new Date(data.expiresAt)) {
    return err("Activation start time must be before link expiration time");
  }

  await saveUrlRecord(env, slug, data);
  await recordAuditEvent(env, {
    actor: resolveActor(auth),
    action: "link.update",
    target: slug,
    details: data.originalUrl,
  });

  return json({
    slug,
    originalUrl: data.originalUrl,
    expiresAt: data.expiresAt,
    maxClicks: data.maxClicks ?? null,
    hasPassword: !!data.passwordHash,
    label: data.label ?? null,
    tags: data.tags ?? [],
    ogTitle: data.ogTitle ?? null,
    ogDescription: data.ogDescription ?? null,
    publicStats: !!data.publicStats,
    startsAt: data.startsAt ?? null,
    fallbackUrl: data.fallbackUrl ?? null,
    isPending: isLinkPending(data),
    geoRoutes: data.geoRoutes ?? {},
    deviceRoutes: data.deviceRoutes ?? {},
    splits: data.splits ?? [],
    healthStatus: data.healthStatus ?? null,
    deepLink: !!data.deepLink,
    campaign: data.campaign ?? null,
    expiredAction: data.expiredAction ?? null,
    expiredUrl: data.expiredUrl ?? null,
    pixels: data.pixels ?? null,
    pixelBridge: !!data.pixelBridge,
    autoFailover: !!data.autoFailover,
    timeRoutes: data.timeRoutes ?? [],
    ctaOverlay: data.ctaOverlay ?? null,
    workspace: data.workspace ?? null,
    message: "Link updated successfully",
  });
}

async function handleDelete(slug: string, env: Env, req: Request, ctx: ExecutionContext) {
  const auth = await authenticateApiRequest(req, env, ctx, "delete:links");
  if (!auth.ok) return auth.response!;
  if (!SLUG_RE.test(slug)) return err("Invalid slug", 400);

  const raw = await env.URL_KV.get(key(slug));
  if (!raw) return err("URL not found", 404);

  await env.URL_KV.delete(key(slug));
  await recordAuditEvent(env, {
    actor: resolveActor(auth),
    action: "link.delete",
    target: slug,
  });
  return json({ deleted: slug });
}

export async function checkDestinationHealth(targetUrl: string): Promise<LinkHealthStatus> {
  const start = Date.now();
  let status = 0;
  let statusText = "Network Error";
  let ok = false;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    let res: Response;
    try {
      res = await fetch(targetUrl, {
        method: "HEAD",
        redirect: "follow",
        signal: controller.signal,
        headers: { "User-Agent": "TinyLink-Sentinel/4.0" },
      });
      if (res.status === 405) {
        res = await fetch(targetUrl, {
          method: "GET",
          redirect: "follow",
          signal: controller.signal,
          headers: { "User-Agent": "TinyLink-Sentinel/4.0" },
        });
      }
    } catch (e: unknown) {
      const errObj = e as { name?: string; message?: string };
      if (errObj?.name === "AbortError") {
        statusText = "Timeout (4s)";
        throw e;
      }
      throw e;
    } finally {
      clearTimeout(timeoutId);
    }
    status = res.status;
    statusText = res.statusText || (status >= 200 && status < 300 ? "OK" : status >= 300 && status < 400 ? "Redirect" : `HTTP ${status}`);
    ok = status >= 200 && status < 400;
  } catch (errCatch: unknown) {
    if (statusText !== "Timeout (4s)") {
      const msg = errCatch instanceof Error ? errCatch.message : String(errCatch);
      statusText = msg ? msg.slice(0, 50) : "Connection Failed";
    }
  }

  const latencyMs = Math.max(1, Date.now() - start);
  return {
    ok,
    status,
    statusText,
    latencyMs,
    checkedAt: new Date().toISOString(),
  };
}

export async function runSentinelScan(
  env: Env,
  ctx?: ExecutionContext
): Promise<{
  scanned: number;
  healthy: number;
  broken: number;
  recovered: number;
  failovers: number;
  results: Array<{ slug: string; status: number; ok: boolean; latencyMs: number }>;
}> {
  const list = await listAllEntries(env);
  const activeLinks = list.filter((l) => !l.isExpired && !l.isExhausted).slice(0, 50);

  let healthy = 0;
  let broken = 0;
  let recovered = 0;
  let failovers = 0;
  const results: Array<{ slug: string; status: number; ok: boolean; latencyMs: number }> = [];

  for (const item of activeLinks) {
    try {
      const raw = await env.URL_KV.get(key(item.slug));
      if (!raw) continue;
      const data: URLData = JSON.parse(raw);

      const oldHealthOk = data.healthStatus ? data.healthStatus.ok : true;
      const newHealth = await checkDestinationHealth(data.originalUrl);
      data.healthStatus = newHealth;

      if (newHealth.ok) {
        healthy++;
        if (!oldHealthOk) {
          recovered++;
          if (ctx) {
            dispatchWebhookEvent(
              env,
              ctx,
              "link.recovered",
              item.slug,
              data,
              new Request(`https://tinylink.internal/${item.slug}`),
              data.originalUrl
            );
          }
        }
      } else {
        broken++;
        if (data.autoFailover && data.fallbackUrl) {
          failovers++;
        }
        if (oldHealthOk && ctx) {
          dispatchWebhookEvent(
            env,
            ctx,
            "link.down",
            item.slug,
            data,
            new Request(`https://tinylink.internal/${item.slug}`),
            data.originalUrl
          );
        }
      }

      await saveUrlRecord(env, item.slug, data);
      if (env.DB) {
        try {
          await env.DB.prepare(
            "INSERT INTO sentinel_logs (slug, ok, status, latency_ms, checked_at) VALUES (?, ?, ?, ?, ?)"
          )
            .bind(item.slug, newHealth.ok ? 1 : 0, newHealth.status, newHealth.latencyMs, newHealth.checkedAt)
            .run();
        } catch {}
      }
      results.push({
        slug: item.slug,
        status: newHealth.status,
        ok: newHealth.ok,
        latencyMs: newHealth.latencyMs,
      });
    } catch {}
  }

  return {
    scanned: results.length,
    healthy,
    broken,
    recovered,
    failovers,
    results,
  };
}

async function handleCheckHealth(slug: string, env: Env, req: Request, ctx: ExecutionContext): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;
  if (!SLUG_RE.test(slug)) return err("Invalid slug", 400);

  const raw = await env.URL_KV.get(key(slug));
  if (!raw) return err("URL not found", 404);

  const data: URLData = JSON.parse(raw);
  const targetUrl = data.originalUrl;
  const valid = validateDestinationUrl(targetUrl, req.url);
  if (valid.error || !valid.url) {
    return err("Target URL failed security verification", 400);
  }

  const healthStatus = await checkDestinationHealth(targetUrl);
  data.healthStatus = healthStatus;
  await saveUrlRecord(env, slug, data);

  return json({
    slug,
    health: healthStatus,
  });
}

async function handleProbeLink(
  slug: string,
  req: Request,
  env: Env,
  ctx: ExecutionContext
): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx, "read:analytics");
  if (!auth.ok) return auth.response!;
  if (!SLUG_RE.test(slug)) return err("Invalid slug", 400);

  const raw = await env.URL_KV.get(key(slug));
  if (!raw) return err("URL not found", 404);

  const data: URLData = JSON.parse(raw);
  const hops: Array<{ hop: number; url: string; status: number; latencyMs: number; location?: string | null }> = [];
  let currentUrl = data.originalUrl;
  let totalLatencyMs = 0;
  let lastHeaders = new Headers();

  for (let hopIdx = 1; hopIdx <= 5; hopIdx++) {
    const checked = validateExternalUrl(currentUrl, req.url);
    if (checked.error || !checked.url) {
      hops.push({ hop: hopIdx, url: currentUrl, status: 400, latencyMs: 0, location: checked.error || "Blocked" });
      break;
    }

    const t0 = Date.now();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    try {
      let res = await fetch(checked.url, { method: "HEAD", redirect: "manual", signal: controller.signal });
      if (res.status === 405 || res.status === 501) {
        res = await fetch(checked.url, { method: "GET", redirect: "manual", signal: controller.signal });
        try {
          await res.body?.cancel();
        } catch {}
      }
      const latencyMs = Math.max(0, Date.now() - t0);
      totalLatencyMs += latencyMs;
      lastHeaders = res.headers;
      const locHeader = res.headers.get("location");
      const nextUrl = locHeader ? new URL(locHeader, checked.url).toString() : null;
      hops.push({
        hop: hopIdx,
        url: checked.url,
        status: res.status,
        latencyMs,
        location: nextUrl,
      });
      if (res.status >= 300 && res.status < 400 && nextUrl) {
        currentUrl = nextUrl;
        continue;
      }
      break;
    } catch {
      const latencyMs = Math.max(0, Date.now() - t0);
      totalLatencyMs += latencyMs;
      hops.push({ hop: hopIdx, url: checked.url, status: 502, latencyMs, location: null });
      break;
    } finally {
      clearTimeout(timer);
    }
  }

  const xfo = (lastHeaders.get("x-frame-options") || "").trim();
  const csp = lastHeaders.get("content-security-policy") || "";
  const faMatch = csp.match(/frame-ancestors\s+([^;]+)/i);
  const frameBlocked = Boolean(
    xfo.toUpperCase().includes("DENY") ||
      xfo.toUpperCase().includes("SAMEORIGIN") ||
      (faMatch && !faMatch[1].includes("*"))
  );

  return json({
    ok: true,
    slug,
    hops,
    finalUrl: currentUrl,
    totalLatencyMs,
    frameBlocked,
    xFrameOptions: xfo || null,
  });
}

async function handleSentinelScan(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;

  const summary = await runSentinelScan(env, ctx);
  return json(summary);
}

async function handleGenerateQr(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;

  try {
    const body = (await req.json()) as BrandedQrOptions & { url?: string; slug?: string };
    let targetUrl = body.url;
    if (!targetUrl && body.slug) {
      const raw = await env.URL_KV.get(key(body.slug));
      if (raw) {
        targetUrl = (JSON.parse(raw) as URLData).originalUrl;
      }
    }
    if (!targetUrl) {
      return err("Missing url or valid slug", 400);
    }
    const svg = generateBrandedQrSvg(targetUrl, body);
    return json({
      svg,
      url: targetUrl,
      slug: body.slug || null,
    });
  } catch (e: any) {
    return err(e.message || "Failed to generate QR code", 500);
  }
}

async function handleGetQr(slug: string, req: Request, env: Env): Promise<Response> {
  const raw = await env.URL_KV.get(key(slug));
  if (!raw) {
    return err("Short link not found", 404);
  }
  const data = JSON.parse(raw) as URLData;
  const reqUrl = new URL(req.url);
  const targetUrl = `${reqUrl.origin}/${slug}`;
  const searchParams = reqUrl.searchParams;

  const qrOpts: BrandedQrOptions = {
    errorCorrectionLevel: (searchParams.get("ec") as any) || "M",
    colorDark: searchParams.get("dark") || "#0F172A",
    colorLight: searchParams.get("light") || "#FFFFFF",
    gradientStart: searchParams.get("gradStart") || undefined,
    gradientEnd: searchParams.get("gradEnd") || undefined,
    useGradient: searchParams.has("gradStart") && searchParams.has("gradEnd"),
    cornerStyle: (searchParams.get("corner") as any) || "square",
    logo: (searchParams.get("logo") as any) || "none",
    customLogoUrl: searchParams.get("customLogo") || undefined,
    width: parseInt(searchParams.get("width") || "512", 10) || 512,
  };

  const svg = generateBrandedQrSvg(targetUrl, qrOpts);
  if (searchParams.get("format") === "svg" || searchParams.get("download") === "1") {
    const headers: Record<string, string> = {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    };
    if (searchParams.get("download") === "1") {
      headers["Content-Disposition"] = `attachment; filename="qr-${slug}.svg"`;
    }
    return new Response(svg, { status: 200, headers });
  }

  return json({
    svg,
    slug,
    shortUrl: targetUrl,
    originalUrl: data.originalUrl,
  });
}

async function handleAiSuggest(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;

  const bodyParsed = await readBoundedJson<{ url?: string; title?: string }>(req);
  if (bodyParsed.error || !bodyParsed.data || !bodyParsed.data.url) {
    return err("Missing 'url' parameter", 400);
  }

  const valid = validateDestinationUrl(bodyParsed.data.url, req.url);
  if (valid.error || !valid.url) {
    return err(valid.error || "Invalid destination URL", 400);
  }

  const result = await generateAiSuggestions(valid.url, bodyParsed.data.title, env);

  const availableSlugs: string[] = [];
  for (const slug of result.slugs) {
    const existing = await env.URL_KV.get(key(slug));
    if (!existing) {
      availableSlugs.push(slug);
    } else {
      const alt = `${slug}-${Math.floor(10 + Math.random() * 89)}`;
      availableSlugs.push(alt);
    }
  }

  return json({
    ok: true,
    slugs: availableSlugs,
    tags: result.tags,
    title: result.title,
  });
}

async function handleAiMetadata(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;

  const bodyParsed = await readBoundedJson<{ url?: string }>(req);
  if (bodyParsed.error || !bodyParsed.data || !bodyParsed.data.url) {
    return err("Missing 'url' parameter", 400);
  }

  const valid = validateDestinationUrl(bodyParsed.data.url, req.url);
  if (valid.error || !valid.url) {
    return err(valid.error || "Invalid destination URL", 400);
  }

  let ogTitle = "";
  let ogDescription = "";
  let siteName = "";
  const tags: string[] = [];

  const parsedUrl = new URL(valid.url);
  const host = parsedUrl.hostname.toLowerCase().replace(/^www\./, "");
  siteName = host.split(".")[0];
  tags.push(siteName);

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);

    const resp = await fetch(valid.url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "TinyLink-Bot/1.0 (+https://tinylink.dev/bot)",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
    });
    clearTimeout(timeout);

    if (resp.ok) {
      const text = await resp.text();
      const snippet = text.slice(0, 131072);
      const unescapeMeta = (v: string) =>
        v
          .replace(/&amp;/gi, "&")
          .replace(/&quot;/gi, '"')
          .replace(/&#39;|&apos;/gi, "'")
          .replace(/&lt;/gi, "<")
          .replace(/&gt;/gi, ">")
          .trim();

      const titleMatch =
        snippet.match(/<meta[^>]*property=["']og:title["'][^>]*content=["']([^"']+)["']/i) ||
        snippet.match(/<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:title["']/i) ||
        snippet.match(/<meta[^>]*name=["']twitter:title["'][^>]*content=["']([^"']+)["']/i) ||
        snippet.match(/<title[^>]*>([^<]+)<\/title>/i);
      if (titleMatch && titleMatch[1]) {
        ogTitle = escapeHtml(unescapeMeta(titleMatch[1])).slice(0, 100);
      }

      const descMatch =
        snippet.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i) ||
        snippet.match(/<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:description["']/i) ||
        snippet.match(/<meta[^>]*name=["']twitter:description["'][^>]*content=["']([^"']+)["']/i) ||
        snippet.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i) ||
        snippet.match(/<meta[^>]*content=["']([^"']+)["'][^>]*name=["']description["']/i);
      if (descMatch && descMatch[1]) {
        ogDescription = escapeHtml(unescapeMeta(descMatch[1])).slice(0, 200);
      }

      const kwMatch = snippet.match(/<meta[^>]*name=["']keywords["'][^>]*content=["']([^"']+)["']/i);
      if (kwMatch && kwMatch[1]) {
        const extracted = kwMatch[1]
          .split(",")
          .map((k) => k.trim().toLowerCase().replace(/[^a-z0-9_-]/g, ""))
          .filter((k) => k.length >= 2)
          .slice(0, 5);
        tags.push(...extracted);
      }
    }
  } catch {}

  if (!ogTitle) {
    const pathSlug = parsedUrl.pathname.split("/").filter(Boolean).pop() || siteName;
    ogTitle = pathSlug
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase())
      .slice(0, 90);
  }
  if (!ogDescription) {
    ogDescription = `Direct short link to ${siteName.toUpperCase()} destination via TinyLink.`;
  }

  const cleanTags = Array.from(new Set(tags)).filter(Boolean).slice(0, 6);

  return json({
    ok: true,
    ogTitle,
    ogDescription,
    tags: cleanTags,
    siteName,
  });
}

const RECENT_CLICKS_KEY = "recent:clicks";
const MAX_RECENT_CLICKS = 50;

export async function recordClickStream(
  env: Env,
  entry: ClickStreamEntry,
  ctx?: ExecutionContext,
  splitLabel?: string | null
): Promise<void> {
  const task = (async () => {
    try {
      const raw = await env.URL_KV.get(RECENT_CLICKS_KEY);
      const list: ClickStreamEntry[] = raw ? JSON.parse(raw) : [];
      list.unshift(entry);
      if (list.length > MAX_RECENT_CLICKS) list.length = MAX_RECENT_CLICKS;
      await env.URL_KV.put(RECENT_CLICKS_KEY, JSON.stringify(list));
    } catch {}
    if (env.DB) {
      try {
        await env.DB.prepare(
          "INSERT INTO click_events (slug, ts, country, device, referrer, destination, split_label) VALUES (?, ?, ?, ?, ?, ?, ?)"
        )
          .bind(
            entry.slug,
            entry.timestamp,
            entry.country,
            entry.device,
            entry.referrer,
            entry.destination,
            splitLabel ?? null
          )
          .run();
      } catch {}
    }
  })();
  if (ctx) ctx.waitUntil(task);
  else await task;
}

async function handleStreamClicks(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx, "read:analytics");
  if (!auth.ok) return auth.response!;

  const url = new URL(req.url);
  const filterSlug = url.searchParams.get("slug")?.trim().toLowerCase();

  if (env.DB) {
    try {
      const stmt = filterSlug
        ? env.DB.prepare(
            "SELECT slug, ts as timestamp, country, device, referrer, destination FROM click_events WHERE LOWER(slug) = ? ORDER BY ts DESC LIMIT 50"
          ).bind(filterSlug)
        : env.DB.prepare(
            "SELECT slug, ts as timestamp, country, device, referrer, destination FROM click_events ORDER BY ts DESC LIMIT 50"
          );
      const res = await stmt.all<ClickStreamEntry>();
      if (res && Array.isArray(res.results)) {
        return json({
          ok: true,
          source: "d1",
          count: res.results.length,
          clicks: res.results,
        });
      }
    } catch {}
  }

  const raw = await env.URL_KV.get(RECENT_CLICKS_KEY);
  let list: ClickStreamEntry[] = raw ? JSON.parse(raw) : [];
  if (filterSlug) {
    list = list.filter((item) => item.slug.toLowerCase() === filterSlug);
  }

  return json({
    ok: true,
    source: "kv",
    count: list.length,
    clicks: list,
  });
}

async function handleTrackGoal(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  let body: { slug?: string; goal?: string };
  const bodyParsed = await readBoundedJson<typeof body>(req);
  if (bodyParsed.error || !bodyParsed.data) {
    return err(bodyParsed.error || "Invalid JSON body", 400);
  }
  body = bodyParsed.data;

  const slug = typeof body.slug === "string" ? body.slug.trim() : "";
  const goal = typeof body.goal === "string" ? body.goal.trim().toLowerCase().slice(0, 32) : "";

  if (!slug || !SLUG_RE.test(slug)) {
    return err("Invalid or missing 'slug'", 400);
  }
  if (!goal || !/^[a-z0-9_-]{2,32}$/.test(goal)) {
    return err("Invalid 'goal' name: must be 2-32 lowercase alphanumeric, '-', or '_'", 400);
  }

  const raw = await env.URL_KV.get(key(slug));
  if (!raw) {
    return err("Short link not found", 404);
  }

  const data = JSON.parse(raw) as URLData;
  if (!data.goals) {
    data.goals = {};
  }
  data.goals[goal] = (data.goals[goal] || 0) + 1;

  await saveUrlRecord(env, slug, data);
  if (env.DB) {
    const d1GoalTask = (async () => {
      try {
        await env.DB!.prepare("INSERT INTO goal_conversions (slug, goal, ts) VALUES (?, ?, ?)")
          .bind(slug, goal, new Date().toISOString())
          .run();
      } catch {}
    })();
    if (ctx) ctx.waitUntil(d1GoalTask);
    else await d1GoalTask;
  }

  const totalClicks = data.clicks || 0;
  const count = data.goals[goal];
  const conversionRate = totalClicks > 0 ? Number(((count / totalClicks) * 100).toFixed(2)) : 0;

  return json({
    ok: true,
    slug,
    goal,
    count,
    totalClicks,
    conversionRate: `${conversionRate}%`,
  });
}

function resolveTelemetrySinceIso(rangeParam: string | null): { range: "24h" | "7d" | "30d" | "all"; sinceIso: string | null } {
  const norm = (rangeParam || "").trim().toLowerCase();
  const hours = norm === "24h" ? 24 : norm === "7d" ? 24 * 7 : norm === "30d" ? 24 * 30 : 0;
  if (!hours) return { range: "all", sinceIso: null };
  return {
    range: norm as "24h" | "7d" | "30d",
    sinceIso: new Date(Date.now() - hours * 3600 * 1000).toISOString(),
  };
}

function buildTelemetryPayload(
  backend: "d1" | "kv",
  range: "24h" | "7d" | "30d" | "all",
  clicks: ClickStreamEntry[],
  goalTotals: Array<{ goal: string; count: number }>,
  sentinelLogs: Array<{ slug: string; ok: number | boolean; status: number; latency_ms: number; checked_at: string }>,
  totalClicksOverride?: number
) {
  const slugCounts = new Map<string, number>();
  const countryCounts = new Map<string, number>();
  const deviceCounts = new Map<string, number>();
  const timelineCounts = new Map<string, number>();

  for (const c of clicks) {
    if (c.slug) slugCounts.set(c.slug, (slugCounts.get(c.slug) || 0) + 1);
    const country = c.country || "XX";
    countryCounts.set(country, (countryCounts.get(country) || 0) + 1);
    const device = c.device || "desktop";
    deviceCounts.set(device, (deviceCounts.get(device) || 0) + 1);
    const ts = c.timestamp || "";
    const bucket = range === "24h" ? (ts.length >= 13 ? `${ts.slice(0, 13)}:00` : ts.slice(0, 10)) : ts.slice(0, 10);
    if (bucket.length >= 10) {
      timelineCounts.set(bucket, (timelineCounts.get(bucket) || 0) + 1);
    }
  }

  const sortTop = <K extends string>(m: Map<string, number>, field: K, limit: number) =>
    Array.from(m.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([k, count]) => ({ [field]: k, count }) as Record<K, string> & { count: number });

  const totalClicks = typeof totalClicksOverride === "number" ? totalClicksOverride : clicks.length;
  const totalGoals = goalTotals.reduce((acc, g) => acc + Number(g.count || 0), 0);
  const healthyChecks = sentinelLogs.filter((s) => Boolean(s.ok)).length;
  const avgSentinelLatencyMs = sentinelLogs.length
    ? Math.round(sentinelLogs.reduce((acc, s) => acc + Number(s.latency_ms || 0), 0) / sentinelLogs.length)
    : 0;

  return {
    ok: true,
    backend,
    range,
    summary: {
      totalClicks,
      totalGoals,
      uniqueSlugs: slugCounts.size,
      avgSentinelLatencyMs,
      healthyChecks,
      totalChecks: sentinelLogs.length,
    },
    topSlugs: sortTop(slugCounts, "slug", 8),
    countryBreakdown: sortTop(countryCounts, "country", 8),
    deviceBreakdown: sortTop(deviceCounts, "device", 6),
    timeline: Array.from(timelineCounts.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-24)
      .map(([bucket, count]) => ({ bucket, count })),
    recentClicks: clicks.slice(0, 50),
    goalTotals,
    sentinelLogs,
  };
}

async function handleTelemetryD1(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx, "read:analytics");
  if (!auth.ok) return auth.response!;

  const url = new URL(req.url);
  const filterSlug = url.searchParams.get("slug")?.trim().toLowerCase() || null;
  const { range, sinceIso } = resolveTelemetrySinceIso(url.searchParams.get("range"));

  if (!env.DB) {
    const raw = await env.URL_KV.get(RECENT_CLICKS_KEY);
    let list: ClickStreamEntry[] = raw ? JSON.parse(raw) : [];
    if (filterSlug) list = list.filter((c) => c.slug.toLowerCase() === filterSlug);
    if (sinceIso) list = list.filter((c) => c.timestamp >= sinceIso);
    return json(buildTelemetryPayload("kv", range, list, [], []));
  }

  try {
    const clickWhere: string[] = [];
    const clickParams: unknown[] = [];
    if (filterSlug) {
      clickWhere.push("LOWER(slug) = ?");
      clickParams.push(filterSlug);
    }
    if (sinceIso) {
      clickWhere.push("ts >= ?");
      clickParams.push(sinceIso);
    }
    const clickWhereSql = clickWhere.length ? `WHERE ${clickWhere.join(" AND ")}` : "";
    const clicksRes = await env.DB.prepare(
      `SELECT slug, ts as timestamp, country, device, referrer, destination, split_label FROM click_events ${clickWhereSql} ORDER BY ts DESC LIMIT 500`
    )
      .bind(...clickParams)
      .all<ClickStreamEntry>();

    const goalsRes = await env.DB.prepare(
      `SELECT goal, COUNT(*) as count FROM goal_conversions ${clickWhereSql} GROUP BY goal ORDER BY count DESC`
    )
      .bind(...clickParams)
      .all<{ goal: string; count: number }>();

    const sentinelRes = filterSlug
      ? await env.DB.prepare(
          "SELECT slug, ok, status, latency_ms, checked_at FROM sentinel_logs WHERE LOWER(slug) = ? ORDER BY checked_at DESC LIMIT 25"
        )
          .bind(filterSlug)
          .all<{ slug: string; ok: number; status: number; latency_ms: number; checked_at: string }>()
      : await env.DB.prepare(
          "SELECT slug, ok, status, latency_ms, checked_at FROM sentinel_logs ORDER BY checked_at DESC LIMIT 25"
        ).all<{ slug: string; ok: number; status: number; latency_ms: number; checked_at: string }>();

    let exactTotal: number | undefined;
    try {
      const cntRes = await env.DB.prepare(`SELECT COUNT(*) as total FROM click_events ${clickWhereSql}`)
        .bind(...clickParams)
        .all<{ total?: number }>();
      const row = cntRes?.results?.[0];
      if (row && typeof row.total === "number") exactTotal = row.total;
    } catch {}

    return json(
      buildTelemetryPayload(
        "d1",
        range,
        clicksRes.results || [],
        goalsRes.results || [],
        sentinelRes.results || [],
        exactTotal
      )
    );
  } catch (e: any) {
    return err(`D1 query failed: ${e?.message || "unknown error"}`, 500);
  }
}

const AUDIT_LOGS_KV_KEY = "audit:recent";

function resolveActor(auth: { apiKey?: ApiKeyRecord }): string {
  return auth.apiKey ? `key:${auth.apiKey.name}` : "admin";
}

async function recordAuditEvent(
  env: Env,
  entry: Omit<AuditLogEntry, "id" | "ts">
): Promise<void> {
  const fullEntry: AuditLogEntry = {
    id: crypto.randomUUID(),
    actor: entry.actor,
    action: entry.action,
    target: entry.target,
    details: entry.details ?? null,
    ts: new Date().toISOString(),
  };

  if (env.DB) {
    try {
      await env.DB.prepare(
        "INSERT INTO audit_logs (id, actor, action, target, details, ts) VALUES (?, ?, ?, ?, ?, ?)"
      )
        .bind(fullEntry.id, fullEntry.actor, fullEntry.action, fullEntry.target, fullEntry.details, fullEntry.ts)
        .run();
    } catch {}
  }

  try {
    const raw = await env.URL_KV.get(AUDIT_LOGS_KV_KEY);
    const list: AuditLogEntry[] = raw ? JSON.parse(raw) : [];
    list.unshift(fullEntry);
    if (list.length > 100) list.length = 100;
    await env.URL_KV.put(AUDIT_LOGS_KV_KEY, JSON.stringify(list));
  } catch {}
}

function safeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? "" : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

async function handleGetAudit(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx, "read:analytics");
  if (!auth.ok) return auth.response!;

  const url = new URL(req.url);
  const limitRaw = Number(url.searchParams.get("limit") || "50");
  const limit = Number.isFinite(limitRaw) ? Math.min(200, Math.max(1, Math.floor(limitRaw))) : 50;
  const actionFilter = url.searchParams.get("action")?.trim() || null;
  const searchQ = url.searchParams.get("q")?.trim().toLowerCase() || "";
  const format = url.searchParams.get("format")?.trim().toLowerCase() === "csv" ? "csv" : "json";

  let backend = "kv";
  let logs: AuditLogEntry[] = [];

  if (env.DB) {
    try {
      const fetchCap = searchQ ? 200 : limit;
      const res = actionFilter
        ? await env.DB.prepare(
            "SELECT id, actor, action, target, details, ts FROM audit_logs WHERE action = ? ORDER BY ts DESC LIMIT ?"
          )
            .bind(actionFilter, fetchCap)
            .all<AuditLogEntry>()
        : await env.DB.prepare(
            "SELECT id, actor, action, target, details, ts FROM audit_logs ORDER BY ts DESC LIMIT ?"
          )
            .bind(fetchCap)
            .all<AuditLogEntry>();
      if (res && Array.isArray(res.results)) {
        backend = "d1";
        logs = res.results;
      }
    } catch {}
  }

  if (backend !== "d1") {
    const raw = await env.URL_KV.get(AUDIT_LOGS_KV_KEY);
    logs = raw ? JSON.parse(raw) : [];
    if (actionFilter) logs = logs.filter((l) => l.action === actionFilter);
  }

  if (searchQ) {
    logs = logs.filter(
      (l) =>
        l.action.toLowerCase().includes(searchQ) ||
        l.target.toLowerCase().includes(searchQ) ||
        l.actor.toLowerCase().includes(searchQ) ||
        (l.details || "").toLowerCase().includes(searchQ)
    );
  }
  logs = logs.slice(0, limit);

  if (format === "csv") {
    const header = "id,ts,actor,action,target,details";
    const lines = logs.map((l) =>
      [l.id, l.ts, l.actor, l.action, l.target, l.details || ""].map(safeCsvCell).join(",")
    );
    return new Response([header, ...lines].join("\r\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="tinylink-audit.csv"',
        "Cache-Control": "no-store",
      },
    });
  }

  return json({ ok: true, backend, logs });
}

async function fetchRecentClicksForLive(env: Env, filterSlug: string | null): Promise<ClickStreamEntry[]> {
  if (env.DB) {
    try {
      const stmt = filterSlug
        ? env.DB.prepare(
            "SELECT slug, ts as timestamp, country, device, referrer, destination, split_label FROM click_events WHERE LOWER(slug) = ? ORDER BY ts DESC LIMIT 20"
          ).bind(filterSlug)
        : env.DB.prepare(
            "SELECT slug, ts as timestamp, country, device, referrer, destination, split_label FROM click_events ORDER BY ts DESC LIMIT 20"
          );
      const res = await stmt.all<ClickStreamEntry>();
      if (res && Array.isArray(res.results)) return res.results;
    } catch {}
  }
  const raw = await env.URL_KV.get(RECENT_CLICKS_KEY);
  const list: ClickStreamEntry[] = raw ? JSON.parse(raw) : [];
  return filterSlug ? list.filter((c) => c.slug.toLowerCase() === filterSlug).slice(0, 20) : list.slice(0, 20);
}

async function handleStreamLive(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx, "read:analytics");
  if (!auth.ok) return auth.response!;

  const url = new URL(req.url);
  const filterSlug = url.searchParams.get("slug")?.trim().toLowerCase() || null;
  const onceMode = url.searchParams.get("once") === "1";

  const encoder = new TextEncoder();
  const seen = new Set<string>();
  let closed = false;
  let timer: ReturnType<typeof setInterval> | null = null;

  const formatSse = (eventName: string, payload: unknown) =>
    encoder.encode(`event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`);

  const clickSig = (c: ClickStreamEntry) => `${c.slug}|${c.timestamp}|${c.country}|${c.device}`;

  const cleanup = (controller?: ReadableStreamDefaultController<Uint8Array>) => {
    if (closed) return;
    closed = true;
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
    try {
      controller?.close();
    } catch {}
  };

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      req.signal?.addEventListener("abort", () => cleanup(controller));
      try {
        const initial = await fetchRecentClicksForLive(env, filterSlug);
        for (const item of initial) seen.add(clickSig(item));
        controller.enqueue(
          formatSse("snapshot", {
            ok: true,
            ts: new Date().toISOString(),
            clicks: initial,
          })
        );
      } catch (e: any) {
        controller.enqueue(formatSse("error", { message: e?.message || "Failed to load snapshot" }));
      }

      if (onceMode || closed) {
        cleanup(controller);
        return;
      }

      let ticks = 0;
      const maxTicks = 8;
      timer = setInterval(async () => {
        if (closed || req.signal?.aborted) {
          cleanup(controller);
          return;
        }
        ticks++;
        try {
          const latest = await fetchRecentClicksForLive(env, filterSlug);
          const fresh: ClickStreamEntry[] = [];
          for (const item of latest) {
            const sig = clickSig(item);
            if (!seen.has(sig)) {
              seen.add(sig);
              fresh.push(item);
            }
          }
          if (fresh.length > 0) {
            for (const c of fresh.reverse()) {
              controller.enqueue(formatSse("click", c));
            }
          } else {
            controller.enqueue(encoder.encode(`: keepalive ${Date.now()}\n\n`));
          }
        } catch {}

        if (ticks >= maxTicks) {
          cleanup(controller);
        }
      }, 3000);
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-store, must-revalidate",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}

async function handleExportAnalytics(
  slug: string,
  env: Env,
  req: Request,
  ctx: ExecutionContext
): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx, "read:analytics");
  if (!auth.ok) return auth.response!;

  const raw = await env.URL_KV.get(key(slug));
  if (!raw) return err("Short link not found", 404);

  const data = JSON.parse(raw) as URLData;
  const url = new URL(req.url);
  const format = (url.searchParams.get("format") || "csv").toLowerCase();

  const totalClicks = data.clicks || 0;
  const topCountry = Object.entries(data.countries || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || "None";
  const topDevice = Object.entries(data.devices || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || "None";
  const topReferrer = Object.entries(data.referrers || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || "Direct";
  const goalsTotal = Object.values(data.goals || {}).reduce((sum, c) => sum + c, 0);

  if (format === "json") {
    return new Response(
      JSON.stringify(
        {
          slug,
          originalUrl: data.originalUrl,
          createdAt: data.createdAt,
          totalClicks,
          topCountry,
          topDevice,
          topReferrer,
          goals: data.goals || {},
          countries: data.countries || {},
          devices: data.devices || {},
          referrers: data.referrers || {},
          dailyClicks: data.dailyClicks || {},
          hourlyClicks: data.hourlyClicks || {},
        },
        null,
        2
      ),
      {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Content-Disposition": `attachment; filename="tinylink-analytics-${slug}.json"`,
          "Cache-Control": "no-store",
        },
      }
    );
  }

  const rows: string[] = [
    "Metric,Value",
    `Slug,"${slug}"`,
    `Destination,"${data.originalUrl.replace(/"/g, '""')}"`,
    `Created At,"${data.createdAt}"`,
    `Total Clicks,${totalClicks}`,
    `Top Country,"${topCountry}"`,
    `Top Device,"${topDevice}"`,
    `Top Referrer,"${topReferrer}"`,
    `Total Goal Conversions,${goalsTotal}`,
    "",
    "Goal Name,Conversions,Conversion Rate",
  ];

  if (data.goals && Object.keys(data.goals).length > 0) {
    for (const [g, count] of Object.entries(data.goals)) {
      const rate = totalClicks > 0 ? ((count / totalClicks) * 100).toFixed(2) + "%" : "0%";
      rows.push(`"${g}",${count},${rate}`);
    }
  } else {
    rows.push("None,0,0%");
  }

  rows.push("");
  rows.push("Country,Clicks");
  for (const [c, count] of Object.entries(data.countries || {})) {
    rows.push(`"${c}",${count}`);
  }

  rows.push("");
  rows.push("Device,Clicks");
  for (const [d, count] of Object.entries(data.devices || {})) {
    rows.push(`"${d}",${count}`);
  }

  rows.push("");
  rows.push("Referrer,Clicks");
  for (const [r, count] of Object.entries(data.referrers || {})) {
    rows.push(`"${r}",${count}`);
  }

  const csvBody = rows.join("\r\n");
  return new Response(csvBody, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="tinylink-analytics-${slug}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}

async function handleBulkDelete(req: Request, env: Env, ctx: ExecutionContext) {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;

  let body: { slugs?: unknown };
  const bodyParsed = await readBoundedJson<typeof body>(req);
  if (bodyParsed.error || !bodyParsed.data) {
    return err(bodyParsed.error || "Invalid JSON body", bodyParsed.status || 400);
  }
  body = bodyParsed.data;

  if (!Array.isArray(body.slugs) || body.slugs.length === 0) {
    return err("Provide a non-empty 'slugs' array");
  }
  if (body.slugs.length > 45) {
    return err("Bulk delete is limited to 45 slugs per request");
  }

  const uniqueSlugs = Array.from(
    new Set(
      body.slugs
        .map((s) => (typeof s === "string" ? s.trim() : ""))
        .filter((s) => SLUG_RE.test(s) && !RESERVED_SLUGS.has(s.toLowerCase()))
    )
  );
  if (!uniqueSlugs.length) return err("No valid slugs provided");

  await Promise.all(uniqueSlugs.map((slug) => env.URL_KV.delete(key(slug))));
  await recordAuditEvent(env, {
    actor: resolveActor(auth),
    action: "link.bulk_delete",
    target: `${uniqueSlugs.length} links`,
    details: JSON.stringify(uniqueSlugs),
  });
  return json({ deleted: uniqueSlugs, count: uniqueSlugs.length });
}

async function handleBatchUpdate(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx, "write:links");
  if (!auth.ok) return auth.response!;

  let body: {
    slugs?: unknown;
    workspace?: unknown;
    addTags?: unknown;
    removeTags?: unknown;
  };
  const bodyParsed = await readBoundedJson<typeof body>(req);
  if (bodyParsed.error || !bodyParsed.data) {
    return err(bodyParsed.error || "Invalid JSON body", bodyParsed.status || 400);
  }
  body = bodyParsed.data;

  if (!Array.isArray(body.slugs) || body.slugs.length === 0) {
    return err("Provide a non-empty 'slugs' array");
  }
  if (body.slugs.length > 50) {
    return err("Batch update is limited to 50 links per request");
  }

  const uniqueSlugs = Array.from(
    new Set(body.slugs.filter((s): s is string => typeof s === "string" && SLUG_RE.test(s)))
  );
  if (!uniqueSlugs.length) return err("No valid slugs provided");

  const hasWorkspace = Object.prototype.hasOwnProperty.call(body, "workspace");
  const nextWorkspace = hasWorkspace ? normalizeWorkspace(body.workspace) : undefined;
  const tagsToAdd = Array.isArray(body.addTags) ? normalizeTags(body.addTags) : [];
  const tagsToRemove = Array.isArray(body.removeTags)
    ? new Set(normalizeTags(body.removeTags).map((t) => t.toLowerCase()))
    : new Set<string>();

  if (!hasWorkspace && tagsToAdd.length === 0 && tagsToRemove.size === 0) {
    return err("Specify 'workspace', 'addTags', or 'removeTags' to update");
  }

  const now = new Date();
  const updated: URLListEntry[] = [];
  const notFound: string[] = [];

  for (const slug of uniqueSlugs) {
    const raw = await env.URL_KV.get(key(slug));
    if (!raw) {
      notFound.push(slug);
      continue;
    }
    const data: URLData = JSON.parse(raw);
    if (hasWorkspace) {
      data.workspace = nextWorkspace ?? undefined;
    }
    if (tagsToAdd.length > 0 || tagsToRemove.size > 0) {
      const existingTags = Array.isArray(data.tags) ? data.tags : [];
      const merged = new Map<string, string>();
      for (const t of existingTags) {
        if (!tagsToRemove.has(t.toLowerCase())) {
          merged.set(t.toLowerCase(), t);
        }
      }
      for (const t of tagsToAdd) {
        if (!tagsToRemove.has(t.toLowerCase())) {
          merged.set(t.toLowerCase(), t);
        }
      }
      data.tags = Array.from(merged.values()).slice(0, 10);
    }
    await saveUrlRecord(env, slug, data);
    updated.push(toListEntry(slug, data, now));
  }

  await recordAuditEvent(env, {
    actor: resolveActor(auth),
    action: "link.batch_update",
    target: `${updated.length} links`,
    details: JSON.stringify({
      updatedSlugs: updated.map((u) => u.slug),
      workspace: hasWorkspace ? nextWorkspace : undefined,
      addTags: tagsToAdd,
      removeTags: Array.from(tagsToRemove),
    }),
  });

  return json({
    ok: true,
    count: updated.length,
    updated,
    notFound,
  });
}

async function handleImport(req: Request, env: Env, ctx: ExecutionContext) {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;

  let body: { links?: unknown; mode?: "skip" | "overwrite" };
  const bodyParsed = await readBoundedJson<typeof body>(req, MAX_IMPORT_JSON_BYTES);
  if (bodyParsed.error || !bodyParsed.data) {
    return err(bodyParsed.error || "Invalid JSON body", bodyParsed.status || 400);
  }
  body = bodyParsed.data;

  if (!Array.isArray(body.links) || body.links.length === 0) {
    return err("Provide a non-empty 'links' array");
  }
  if (body.links.length > 20) {
    return err("Import batch is limited to 20 links per request");
  }

  const mode = body.mode === "overwrite" ? "overwrite" : "skip";
  let imported = 0;
  let skipped = 0;
  const errors: string[] = [];
  const importedLinks: URLListEntry[] = [];
  const now = new Date();

  for (let i = 0; i < body.links.length; i++) {
    const item = body.links[i] as ImportLinkInput;
    const rawUrl = item?.originalUrl || item?.url;
    const validUrl = validateDestinationUrl(rawUrl, req.url);
    if (validUrl.error || !validUrl.url) {
      errors.push(`Item ${i + 1}: ${validUrl.error || "Invalid URL"}`);
      continue;
    }

    let slug = typeof item.slug === "string" ? item.slug.trim() : "";
    if (slug) {
      if (!/^[a-zA-Z0-9_-]{2,50}$/.test(slug) || RESERVED_SLUGS.has(slug.toLowerCase())) {
        errors.push(`Item ${i + 1} (${slug}): Invalid or reserved slug`);
        continue;
      }
      if (mode === "skip") {
        const existing = await env.URL_KV.get(key(slug));
        if (existing) {
          skipped++;
          continue;
        }
      }
    } else {
      slug = generateSlug();
    }

    let expiresAt: string | null = null;
    if (typeof item.expiresAt === "string" && item.expiresAt.trim()) {
      const parsedDate = new Date(item.expiresAt);
      if (!isNaN(parsedDate.getTime())) {
        expiresAt = parsedDate.toISOString();
      }
    } else if (typeof item.expiresIn === "string") {
      expiresAt = computeExpiration(parseExpiryInput(item.expiresIn));
    }

    const maxClicksParsed = parseMaxClicks(item.maxClicks);
    const clicks =
      typeof item.clicks === "number" && Number.isInteger(item.clicks) && item.clicks >= 0
        ? item.clicks
        : 0;

    let startsAt: string | null = null;
    if (typeof item.startsAt === "string" && item.startsAt.trim()) {
      const parsed = parseScheduleInput(item.startsAt);
      if (!parsed.error && parsed.value) startsAt = parsed.value;
    }
    let fallbackUrl: string | null = null;
    if (item.fallbackUrl) {
      const parsed = parseFallbackUrl(item.fallbackUrl, req.url);
      if (!parsed.error && parsed.url) fallbackUrl = parsed.url;
    }
    const geoRoutes = normalizeGeoRoutes(item.geoRoutes, req.url).routes;
    const deviceRoutes = normalizeDeviceRoutes(item.deviceRoutes, req.url).routes;
    const splits = normalizeSplitRoutes(item.splits, req.url).splits;

    const record: URLData = {
      originalUrl: validUrl.url,
      createdAt: new Date().toISOString(),
      expiresAt,
      clicks,
      clickTimeline: [],
      referrers: {},
      devices: {},
      countries: {},
      botClicks: 0,
      dailyClicks: {},
      hourlyClicks: {},
      lastClicked: null,
      label: normalizeLabel(item.label),
      tags: normalizeTags(item.tags),
      maxClicks: maxClicksParsed.error ? null : maxClicksParsed.value,
      passwordHash: null,
      ogTitle: normalizeOgText(item.ogTitle, 100),
      ogDescription: normalizeOgText(item.ogDescription, 220),
      publicStats: item.publicStats === true,
      startsAt,
      fallbackUrl,
      geoRoutes,
      deviceRoutes,
      splits,
      healthStatus: item.healthStatus ?? null,
      workspace: normalizeWorkspace(item.workspace),
    };

    await saveUrlRecord(env, slug, record);
    importedLinks.push(toListEntry(slug, record, now));
    imported++;
  }

  return json({ imported, skipped, errors, importedLinks });
}

// ─── Redirect, Unlock, & Public Stats Handlers ────────────────────────────────

function applyHumanHit(data: URLData, req: Request, splitVariantUrl?: string) {
  const now = new Date();
  const nowIso = now.toISOString();
  const referer = req.headers.get("Referer") ?? null;
  const ua = req.headers.get("User-Agent") ?? "unknown";
  const device = detectDevice(ua);
  const referrer = parseReferrer(referer);
  const country = getVisitorCountry(req);

  data.clicks = (data.clicks || 0) + 1;
  data.lastClicked = nowIso;

  if (!data.clickTimeline) data.clickTimeline = [];
  data.clickTimeline.push(nowIso);
  if (data.clickTimeline.length > 500) {
    data.clickTimeline = data.clickTimeline.slice(-500);
  }

  if (!data.referrers) data.referrers = {};
  data.referrers[referrer] = (data.referrers[referrer] || 0) + 1;
  data.referrers = trimTopRecord(data.referrers, MAX_UNIQUE_STAT_KEYS);

  if (!data.devices) data.devices = {};
  data.devices[device] = (data.devices[device] || 0) + 1;

  if (!data.countries) data.countries = {};
  data.countries[country] = (data.countries[country] || 0) + 1;
  data.countries = trimTopRecord(data.countries, MAX_UNIQUE_STAT_KEYS);

  const dailyKey = nowIso.slice(0, 10);
  if (!data.dailyClicks) data.dailyClicks = {};
  data.dailyClicks[dailyKey] = (data.dailyClicks[dailyKey] || 0) + 1;
  data.dailyClicks = trimBucketRecord(data.dailyClicks, 60);

  const hourlyKey = nowIso.slice(0, 13);
  if (!data.hourlyClicks) data.hourlyClicks = {};
  data.hourlyClicks[hourlyKey] = (data.hourlyClicks[hourlyKey] || 0) + 1;
  data.hourlyClicks = trimBucketRecord(data.hourlyClicks, 48);

  if (splitVariantUrl) {
    if (!data.splitClicks) data.splitClicks = {};
    data.splitClicks[splitVariantUrl] = (data.splitClicks[splitVariantUrl] || 0) + 1;
  }
}

async function readSubmittedPassword(req: Request): Promise<string> {
  const cl = req.headers.get("Content-Length");
  if (cl !== null) {
    const len = Number(cl);
    if (Number.isFinite(len) && len > MAX_FORM_BODY_BYTES) {
      return "";
    }
  }
  const contentType = (req.headers.get("Content-Type") || "").toLowerCase();
  try {
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const val = formData.get("password");
      return typeof val === "string" ? val.slice(0, 128) : "";
    }
    const rawText = await req.text();
    if (new TextEncoder().encode(rawText).byteLength > MAX_FORM_BODY_BYTES) {
      return "";
    }
    if (contentType.includes("application/json")) {
      const parsed = JSON.parse(rawText) as { password?: unknown };
      return typeof parsed.password === "string" ? parsed.password.slice(0, 128) : "";
    }
    const params = new URLSearchParams(rawText);
    const val = params.get("password");
    return typeof val === "string" ? val.slice(0, 128) : "";
  } catch {
    return "";
  }
}

async function handleRedirect(
  slug: string,
  req: Request,
  env: Env,
  ctx: ExecutionContext,
  customDomain?: CustomDomainRecord | null
) {
  if (!SLUG_RE.test(slug)) {
    if (customDomain?.custom404Html) {
      return new Response(customDomain.custom404Html, {
        status: 404,
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Custom-Domain": customDomain.domain },
      });
    }
    return new Response(
      renderStatusPage({
        status: 404,
        codeLabel: "404 · Not Found",
        title: "Link Not Found",
        message: "The short link you followed does not exist, was mistyped, or has been removed.",
      }),
      { status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }
    );
  }

  const kvStart = Date.now();
  const raw = await env.URL_KV.get(key(slug));
  const kvDur = Math.max(0, Date.now() - kvStart);
  const timingHeaders = { "Server-Timing": `kv;dur=${kvDur}` };

  if (!raw) {
    if (customDomain?.custom404Html) {
      return new Response(customDomain.custom404Html, {
        status: 404,
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Custom-Domain": customDomain.domain },
      });
    }
    return new Response(
      renderStatusPage({
        status: 404,
        codeLabel: "404 · Not Found",
        title: "Link Not Found",
        message: "The short link you followed does not exist, was mistyped, or has been removed.",
      }),
      { status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }
    );
  }

  const data: URLData = JSON.parse(raw);

  if (isLinkPending(data)) {
    if (data.fallbackUrl) {
      return safeRedirect(data.fallbackUrl, 302, undefined, timingHeaders);
    }
    return new Response(
      renderStatusPage({
        status: 425,
        codeLabel: "425 · Not Active Yet",
        title: "Link Not Active Yet",
        message: "This shortened link is scheduled to activate at a future time. Please check back later.",
        startsAt: data.startsAt,
      }),
      { status: 425, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }
    );
  }

  if (isLinkExpired(data)) {
    dispatchWebhookEvent(env, ctx, "link.expired", slug, data, req, data.originalUrl);
    if (data.expiredAction === "redirect" && data.expiredUrl) {
      return safeRedirect(data.expiredUrl, 302, undefined, timingHeaders);
    }
    return new Response(
      renderStatusPage({
        status: 410,
        codeLabel: "410 · Expired",
        title: "Link Expired",
        message: "This shortened link has passed its expiration date and is no longer active.",
      }),
      { status: 410, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }
    );
  }

  if (isLinkExhausted(data)) {
    dispatchWebhookEvent(env, ctx, "link.limit_reached", slug, data, req, data.originalUrl);
    return new Response(
      renderStatusPage({
        status: 410,
        codeLabel: "410 · Click Limit Reached",
        title: "Link Limit Reached",
        message: "This short link has reached its maximum click limit and is no longer active.",
      }),
      { status: 410, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }
    );
  }

  const ua = req.headers.get("User-Agent") ?? "";
  const origin = getRequestOrigin(req);
  const shortUrl = `${origin}/${slug}`;
  const country = getVisitorCountry(req);
  const os = detectOsCategory(ua);
  const { targetUrl, splitVariantUrl } = resolveDestinationUrl(data, country, os, req);

  // Handle POST unlock submission for password-protected links
  if (req.method === "POST") {
    if (!data.passwordHash) {
      return err("Method not allowed", 405);
    }

    const ip = getClientIp(req);
    const pwdRlKey = `rlpwd:${slug}:${(await computeIpHash(ip, env)).slice(0, 16)}`;
    const pwdRlRecord = await readRateLimit(env, pwdRlKey);
    const now = Date.now();
    if (pwdRlRecord && pwdRlRecord.count >= MAX_LINK_PASSWORD_ATTEMPTS && now < pwdRlRecord.resetAt) {
      const retryAfter = Math.max(1, Math.ceil((pwdRlRecord.resetAt - now) / 1000));
      return new Response(
        renderPasswordPage({
          slug,
          label: data.label,
          error: "Too many incorrect password attempts. Please wait a few minutes and try again.",
        }),
        {
          status: 429,
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store",
            "Content-Security-Policy": HTML_UNLOCK_CSP,
            "Retry-After": String(retryAfter),
          },
        }
      );
    }

    const submitted = await readSubmittedPassword(req);
    const valid = submitted ? await verifyPassword(submitted, data.passwordHash) : false;
    if (!valid) {
      await recordRateLimitFailure(env, pwdRlKey, pwdRlRecord, LINK_PASSWORD_WINDOW_SECONDS);
      return new Response(
        renderPasswordPage({
          slug,
          label: data.label,
          error: "Incorrect password. Please try again.",
        }),
        {
          status: 401,
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store",
            "Content-Security-Policy": HTML_UNLOCK_CSP,
          },
        }
      );
    }

    if (pwdRlRecord) {
      ctx.waitUntil(env.URL_KV.delete(pwdRlKey));
    }
    if (data.passwordHash.startsWith("v1:")) {
      data.passwordHash = await hashPassword(submitted);
    }

    applyHumanHit(data, req, splitVariantUrl);
    recordClickStream(
      env,
      {
        slug,
        timestamp: new Date().toISOString(),
        country: getVisitorCountry(req),
        device: detectDevice(req.headers.get("User-Agent") ?? ""),
        referrer: parseReferrer(req.headers.get("Referer")),
        destination: targetUrl,
      },
      ctx
    );
    const hitLimitNow = !!(data.maxClicks && data.clicks >= data.maxClicks);
    if (data.maxClicks) {
      await saveUrlRecord(env, slug, data);
    } else {
      ctx.waitUntil(saveUrlRecord(env, slug, data));
    }
    dispatchWebhookEvent(env, ctx, "link.clicked", slug, data, req, targetUrl);
    if (hitLimitNow) {
      dispatchWebhookEvent(env, ctx, "link.limit_reached", slug, data, req, targetUrl);
    }
    if (data.deepLink && isMobileUserAgent(ua)) {
      const deepTarget = detectAppDeepLink(targetUrl);
      if (deepTarget) {
        return new Response(
          renderDeepLinkBridgeHtml({
            slug,
            app: deepTarget.app,
            scheme: deepTarget.scheme,
            webUrl: targetUrl,
          }),
          {
            status: 200,
            headers: {
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "no-store",
              "Content-Security-Policy": HTML_UNLOCK_CSP,
            },
          }
        );
      }
    }
    if (data.ctaOverlay?.enabled) {
      return renderCtaOverlayResponse(slug, targetUrl, data.ctaOverlay, req.url);
    }
    if (data.pixelBridge && data.pixels && hasAnyPixel(data.pixels)) {
      return new Response(
        renderPixelBridgeHtml({
          slug,
          targetUrl,
          pixels: data.pixels,
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store",
            "Content-Security-Policy": PIXEL_BRIDGE_CSP,
          },
        }
      );
    }
    return safeRedirect(targetUrl, 303, undefined, timingHeaders);
  }

  // Handle social preview bots / unfurlers cleanly without inflating human click stats or burning single-use links
  if (isPreviewBot(ua)) {
    data.botClicks = (data.botClicks || 0) + 1;
    if (data.maxClicks) {
      await saveUrlRecord(env, slug, data);
    } else {
      ctx.waitUntil(saveUrlRecord(env, slug, data));
    }

    if (data.ogTitle || data.ogDescription || data.passwordHash) {
      return new Response(
        renderPreviewMetaPage({
          shortUrl,
          destinationUrl: data.passwordHash ? shortUrl : targetUrl,
          title:
            data.ogTitle ||
            data.label ||
            (data.passwordHash
              ? "Password-Protected Link — TinyLink"
              : `TinyLink — /${slug}`),
          description:
            data.ogDescription ||
            (data.passwordHash
              ? "Password-protected link shared via TinyLink."
              : "Shortened link powered by TinyLink."),
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "public, max-age=300",
            "Vary": "User-Agent",
            "Referrer-Policy": "no-referrer-when-downgrade",
          },
        }
      );
    }

    return safeRedirect(targetUrl, 302, "private, max-age=90", timingHeaders);
  }

  // Password gate on GET when link is password protected
  if (data.passwordHash) {
    return new Response(
      renderPasswordPage({ slug, label: data.label }),
      {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
          "Content-Security-Policy": HTML_UNLOCK_CSP,
        },
      }
    );
  }

  // Track human analytics
  applyHumanHit(data, req, splitVariantUrl);
  recordClickStream(
    env,
    {
      slug,
      timestamp: new Date().toISOString(),
      country: getVisitorCountry(req),
      device: detectDevice(req.headers.get("User-Agent") ?? ""),
      referrer: parseReferrer(req.headers.get("Referer")),
      destination: targetUrl,
    },
    ctx
  );
  const hitLimitNow = !!(data.maxClicks && data.clicks >= data.maxClicks);
  if (data.maxClicks) {
    await saveUrlRecord(env, slug, data);
  } else {
    ctx.waitUntil(saveUrlRecord(env, slug, data));
  }
  dispatchWebhookEvent(env, ctx, "link.clicked", slug, data, req, targetUrl);
  if (hitLimitNow) {
    dispatchWebhookEvent(env, ctx, "link.limit_reached", slug, data, req, targetUrl);
  }

  if (data.deepLink && isMobileUserAgent(ua)) {
    const deepTarget = detectAppDeepLink(targetUrl);
    if (deepTarget) {
      return new Response(
        renderDeepLinkBridgeHtml({
          slug,
          app: deepTarget.app,
          scheme: deepTarget.scheme,
          webUrl: targetUrl,
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store",
            "Content-Security-Policy": HTML_UNLOCK_CSP,
          },
        }
      );
    }
  }

  if (data.ctaOverlay?.enabled) {
    return renderCtaOverlayResponse(slug, targetUrl, data.ctaOverlay, req.url);
  }

  if (data.pixelBridge && data.pixels && hasAnyPixel(data.pixels)) {
    return new Response(
      renderPixelBridgeHtml({
        slug,
        targetUrl,
        pixels: data.pixels,
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
          "Content-Security-Policy": PIXEL_BRIDGE_CSP,
        },
      }
    );
  }

  return safeRedirect(targetUrl, 302, undefined, timingHeaders);
}

async function probeFrameableTarget(
  targetUrl: string,
  reqUrl: string
): Promise<{ frameBlocked: boolean; reason?: string }> {
  const checked = validateExternalUrl(targetUrl, reqUrl);
  if (checked.error || !checked.url) return { frameBlocked: false };

  let host = "";
  try {
    host = new URL(checked.url).hostname.toLowerCase();
  } catch {
    return { frameBlocked: false };
  }
  if (
    host === "example.com" ||
    host.endsWith(".example.com") ||
    host.endsWith(".example.org") ||
    host.endsWith(".example.net")
  ) {
    return { frameBlocked: false };
  }

  const inspectHeaders = (headers: Headers): { frameBlocked: boolean; reason?: string } => {
    const xfo = (headers.get("x-frame-options") || "").trim().toUpperCase();
    if (xfo.includes("DENY") || xfo.includes("SAMEORIGIN")) {
      return { frameBlocked: true, reason: `${host} sets X-Frame-Options: ${xfo}` };
    }
    const csp = headers.get("content-security-policy") || "";
    const faMatch = csp.match(/frame-ancestors\s+([^;]+)/i);
    if (faMatch) {
      const directive = faMatch[1].trim().toLowerCase();
      if (!directive.includes("*")) {
        const reqOrigin = new URL(reqUrl).origin.toLowerCase();
        if (!directive.includes(reqOrigin)) {
          return { frameBlocked: true, reason: `${host} sets CSP frame-ancestors policy` };
        }
      }
    }
    return { frameBlocked: false };
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1200);
  try {
    let res = await fetch(checked.url, {
      method: "HEAD",
      redirect: "follow",
      signal: controller.signal,
    });
    if (res.status === 405 || res.status === 501) {
      res = await fetch(checked.url, {
        method: "GET",
        redirect: "follow",
        signal: controller.signal,
      });
      try {
        await res.body?.cancel();
      } catch {}
    }
    return inspectHeaders(res.headers);
  } catch {
    return { frameBlocked: false };
  } finally {
    clearTimeout(timer);
  }
}

async function renderCtaOverlayResponse(
  slug: string,
  targetUrl: string,
  config: NonNullable<URLData["ctaOverlay"]>,
  reqUrl: string
): Promise<Response> {
  const probe = await probeFrameableTarget(targetUrl, reqUrl);
  return new Response(
    renderCtaOverlayHtml({
      slug,
      targetUrl,
      config,
      frameBlocked: probe.frameBlocked,
      frameReason: probe.reason,
    }),
    {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "Content-Security-Policy": CTA_OVERLAY_CSP,
      },
    }
  );
}

async function handlePublicStats(slug: string, req: Request, env: Env): Promise<Response> {
  const raw = await env.URL_KV.get(key(slug));
  if (!raw) {
    return new Response(
      renderStatusPage({
        status: 404,
        codeLabel: "404 · Not Found",
        title: "Stats Not Found",
        message: "No public statistics exist for this short link.",
      }),
      { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }

  const data: URLData = JSON.parse(raw);
  if (!data.publicStats) {
    return new Response(
      renderStatusPage({
        status: 404,
        codeLabel: "404 · Not Found",
        title: "Stats Not Found",
        message: "Public analytics are disabled for this short link.",
      }),
      { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }

  const host = new URL(req.url).host;
  const shortUrl = `https://${host}/${slug}`;
  const timeline = aggregateTimeline(data);
  const qrSvg = await generateQR(shortUrl);

  return new Response(
    renderPublicStatsPage({
      slug,
      shortUrl,
      originalUrl: data.originalUrl,
      hasPassword: !!data.passwordHash,
      label: data.label ?? null,
      tags: data.tags ?? [],
      clicks: data.clicks || 0,
      botClicks: data.botClicks || 0,
      maxClicks: data.maxClicks ?? null,
      isExpired: isLinkExpired(data),
      isExhausted: isLinkExhausted(data),
      createdAt: data.createdAt,
      expiresAt: data.expiresAt,
      lastClicked: data.lastClicked,
      clickTimeline: timeline,
      devices: data.devices || {},
      countries: data.countries || {},
      qrSvg,
    }),
    { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=30, stale-while-revalidate=60" } }
  );
}

// ─── Webhook Settings Handlers ────────────────────────────────────────────────

async function handleGetWebhookSettings(req: Request, env: Env, ctx: ExecutionContext) {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;
  const config = await getWebhookConfig(env);
  return json({ config: sanitizeWebhookConfig(config) });
}

async function handleSaveWebhookSettings(req: Request, env: Env, ctx: ExecutionContext) {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;

  let body: Partial<WebhookConfig> & { clearSecret?: boolean };
  const bodyParsed = await readBoundedJson<typeof body>(req);
  if (bodyParsed.error || !bodyParsed.data) {
    return err(bodyParsed.error || "Invalid JSON body", bodyParsed.status || 400);
  }
  body = bodyParsed.data;

  const enabled = body.enabled !== false;
  const url = typeof body.url === "string" ? body.url.trim() : "";
  if (enabled && !url) {
    return err("Webhook URL is required when enabled");
  }
  if (url) {
    const urlCheck = validateExternalUrl(url, req.url, {
      requireHttps: true,
      maxLength: MAX_WEBHOOK_URL_LENGTH,
    });
    if (urlCheck.error || !urlCheck.url) {
      return err(`Webhook URL invalid: ${urlCheck.error || "blocked destination"}`);
    }
  }

  const existing = await getWebhookConfig(env);
  let secret: string | null;
  if (body.clearSecret === true || body.secret === null) {
    secret = null;
  } else if (typeof body.secret === "string" && body.secret.trim()) {
    const trimmed = body.secret.trim();
    if (trimmed.length > 512) {
      return err("Webhook signing secret must be 512 characters or fewer");
    }
    secret = trimmed;
  } else {
    secret = existing?.secret ?? null;
  }

  const events = {
    onClicked: body.events?.onClicked ?? true,
    onLimitReached: body.events?.onLimitReached ?? true,
    onExpired: body.events?.onExpired ?? true,
  };

  const config: WebhookConfig = {
    url,
    secret,
    events,
    enabled,
    updatedAt: new Date().toISOString(),
  };

  await env.URL_KV.put(WEBHOOK_SETTINGS_KEY, JSON.stringify(config));
  return json({ ok: true, config: sanitizeWebhookConfig(config) });
}

async function handleTestWebhook(req: Request, env: Env, ctx: ExecutionContext) {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;

  const bodyParsed = await readBoundedJson<{ url?: string; secret?: string }>(req, 8192);
  const body = bodyParsed.data || {};

  const providedUrl = typeof body.url === "string" ? body.url.trim() : "";
  let targetUrl = providedUrl;
  let targetSecret = typeof body.secret === "string" ? body.secret.trim() : null;
  if (targetSecret && targetSecret.length > 512) {
    return err("Webhook signing secret must be 512 characters or fewer");
  }

  const savedConfig = await getWebhookConfig(env);
  if (!targetUrl) {
    if (!savedConfig || !savedConfig.url) {
      return err("No webhook URL configured or provided to test");
    }
    targetUrl = savedConfig.url;
    if (targetSecret === null && savedConfig.secret) {
      targetSecret = savedConfig.secret;
    }
  } else if (targetSecret === null && savedConfig?.url === targetUrl && savedConfig.secret) {
    targetSecret = savedConfig.secret;
  }

  const checked = validateExternalUrl(targetUrl, req.url, {
    requireHttps: true,
    maxLength: MAX_WEBHOOK_URL_LENGTH,
  });
  if (checked.error || !checked.url) {
    return err(`Webhook URL invalid: ${checked.error || "blocked destination"}`);
  }

  const testPayload: WebhookDispatchPayload = {
    event: "test.ping",
    timestamp: new Date().toISOString(),
    link: {
      slug: "test-ping",
      originalUrl: "https://example.com/test",
      targetUrl: "https://example.com/test",
      clicks: 42,
      maxClicks: 100,
      label: "Test Webhook Ping",
      tags: ["test", "webhook"],
    },
    visitor: {
      country: "US",
      device: "desktop (ios)",
      referrer: "https://github.com/VarshuDev/tinylink",
      ipHash: "a1b2c3d4e5f6",
      userAgent: "TinyLink/3.2 Webhook Engine",
    },
  };

  const res = await sendWebhookPost(checked.url, targetSecret, testPayload);
  await recordWebhookDelivery(env, {
    id: res.deliveryId || crypto.randomUUID(),
    event: testPayload.event,
    slug: testPayload.link.slug,
    ok: res.ok,
    status: res.status,
    latencyMs: res.latencyMs || 0,
    error: res.error ?? null,
    payload: JSON.stringify(testPayload),
    ts: new Date().toISOString(),
  });
  return json(res);
}

// ─── Scoped API Keys Handlers (US-013) ─────────────────────────────────────────

async function handleCreateApiKey(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;

  let body: {
    name?: string;
    scopes?: ApiKeyScope[];
    rateLimit?: number;
  };
  const bodyParsed = await readBoundedJson<typeof body>(req);
  if (bodyParsed.error || !bodyParsed.data) {
    return err(bodyParsed.error || "Invalid JSON body", bodyParsed.status || 400);
  }
  body = bodyParsed.data;

  if (!body.name || typeof body.name !== "string" || !body.name.trim()) {
    return err("Key name is required", 400);
  }
  if (body.name.trim().length > 100) {
    return err("Key name must not exceed 100 characters", 400);
  }

  const allowedScopes: ApiKeyScope[] = ["read:links", "write:links", "delete:links", "read:analytics"];
  let finalScopes: ApiKeyScope[] = ["read:links", "write:links"];
  if (Array.isArray(body.scopes)) {
    for (const s of body.scopes) {
      if (!allowedScopes.includes(s)) {
        return err(`Invalid scope: '${s}'. Allowed scopes: ${allowedScopes.join(", ")}`, 400);
      }
    }
    finalScopes = Array.from(new Set(body.scopes));
  }

  let finalRateLimit = 100;
  if (typeof body.rateLimit === "number" && Number.isFinite(body.rateLimit)) {
    if (body.rateLimit < 1 || body.rateLimit > 10000) {
      return err("rateLimit must be between 1 and 10000 requests per minute", 400);
    }
    finalRateLimit = Math.floor(body.rateLimit);
  }

  const rawToken = generateApiKeyToken();
  const id = generateKeyId();
  const keyHash = await hashApiKey(rawToken);
  const keyPrefix = `${rawToken.slice(0, 14)}...`;

  const record: ApiKeyRecord = {
    id,
    name: body.name.trim(),
    keyPrefix,
    keyHash,
    scopes: finalScopes,
    rateLimit: finalRateLimit,
    createdAt: new Date().toISOString(),
    lastUsedAt: null,
  };

  await env.URL_KV.put(`apikey:${keyHash}`, JSON.stringify(record));

  // Update index
  const indexRaw = await env.URL_KV.get("apikeys:index");
  const keysIndex: ApiKeyRecord[] = indexRaw ? JSON.parse(indexRaw) : [];
  keysIndex.unshift(record);
  await env.URL_KV.put("apikeys:index", JSON.stringify(keysIndex));

  await recordAuditEvent(env, {
    actor: resolveActor(auth),
    action: "apikey.create",
    target: record.name,
    details: `scopes=${finalScopes.join(",")}`,
  });

  return json({ ok: true, key: record, token: rawToken }, 201);
}

async function handleListApiKeys(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;

  const indexRaw = await env.URL_KV.get("apikeys:index");
  const keys: ApiKeyRecord[] = indexRaw ? JSON.parse(indexRaw) : [];
  return json({ ok: true, keys });
}

async function handleDeleteApiKey(id: string, req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;

  const indexRaw = await env.URL_KV.get("apikeys:index");
  const keysIndex: ApiKeyRecord[] = indexRaw ? JSON.parse(indexRaw) : [];
  const existing = keysIndex.find((k) => k.id === id);
  if (!existing) {
    return err("API key not found", 404);
  }

  await env.URL_KV.delete(`apikey:${existing.keyHash}`);
  const filtered = keysIndex.filter((k) => k.id !== id);
  await env.URL_KV.put("apikeys:index", JSON.stringify(filtered));

  await recordAuditEvent(env, {
    actor: resolveActor(auth),
    action: "apikey.delete",
    target: existing.name || id,
  });

  return json({ ok: true, deleted: id });
}

// ─── Custom Domain Multi-Tenancy Handlers (US-014) ───────────────────────────

const DOMAIN_NAME_RE = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;

async function handleListDomains(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;

  const indexRaw = await env.URL_KV.get("domains:index");
  const domainNames: string[] = indexRaw ? JSON.parse(indexRaw) : [];
  const domains: CustomDomainRecord[] = [];

  for (const name of domainNames) {
    const raw = await env.URL_KV.get(`domain:${name}`);
    if (raw) {
      try {
        domains.push(JSON.parse(raw));
      } catch {}
    }
  }

  return json({ ok: true, domains });
}

async function handleCreateDomain(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;

  let body: {
    domain?: string;
    rootRedirect?: string | null;
    custom404Html?: string | null;
  };
  const bodyParsed = await readBoundedJson<typeof body>(req);
  if (bodyParsed.error || !bodyParsed.data) {
    return err(bodyParsed.error || "Invalid JSON body", bodyParsed.status || 400);
  }
  body = bodyParsed.data;

  if (!body.domain || typeof body.domain !== "string") {
    return err("Domain is required", 400);
  }

  const cleanDomain = body.domain.replace(/^https?:\/\//i, "").replace(/\/.*$/, "").toLowerCase().trim();
  if (!DOMAIN_NAME_RE.test(cleanDomain) || cleanDomain.length > 253) {
    return err("Invalid domain format. Example: tinylink.devs.li or go.mybrand.com", 400);
  }

  let rootRedirect: string | null = null;
  if (body.rootRedirect && typeof body.rootRedirect === "string" && body.rootRedirect.trim()) {
    try {
      const parsedUrl = new URL(body.rootRedirect.trim());
      if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
        return err("rootRedirect must use http or https protocol", 400);
      }
      rootRedirect = parsedUrl.toString();
    } catch {
      return err("Invalid rootRedirect URL", 400);
    }
  }

  const record: CustomDomainRecord = {
    domain: cleanDomain,
    rootRedirect,
    custom404Html: typeof body.custom404Html === "string" ? body.custom404Html : null,
    status: "active",
    dnsVerified: false,
    dnsRecordType: null,
    dnsTarget: null,
    lastCheckedAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await env.URL_KV.put(`domain:${cleanDomain}`, JSON.stringify(record));

  // Add to index
  const indexRaw = await env.URL_KV.get("domains:index");
  const domainNames: string[] = indexRaw ? JSON.parse(indexRaw) : [];
  if (!domainNames.includes(cleanDomain)) {
    domainNames.push(cleanDomain);
    await env.URL_KV.put("domains:index", JSON.stringify(domainNames));
  }

  await recordAuditEvent(env, {
    actor: resolveActor(auth),
    action: "domain.create",
    target: cleanDomain,
  });

  return json({ ok: true, domain: record }, 201);
}

async function handleVerifyDomain(
  domain: string,
  req: Request,
  env: Env,
  ctx: ExecutionContext
): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;

  const cleanDomain = decodeURIComponent(domain)
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "")
    .toLowerCase()
    .trim();

  const raw = await env.URL_KV.get(`domain:${cleanDomain}`);
  if (!raw) return err("Custom domain not found", 404);

  let record: CustomDomainRecord;
  try {
    record = JSON.parse(raw);
  } catch {
    return err("Corrupted domain record", 500);
  }

  let dnsVerified = false;
  let dnsRecordType: string | null = null;
  let dnsTarget: string | null = null;
  const answers: Array<{ type: string; data: string }> = [];

  const queryDoh = async (type: "CNAME" | "A") => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    try {
      const res = await fetch(
        `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(cleanDomain)}&type=${type}`,
        {
          signal: controller.signal,
          headers: { Accept: "application/dns-json" },
        }
      );
      if (!res.ok) return [];
      const payload = (await res.json()) as { Answer?: Array<{ type: number; data: string }> };
      return payload.Answer || [];
    } catch {
      return [];
    } finally {
      clearTimeout(timer);
    }
  };

  const cnameAnswers = await queryDoh("CNAME");
  for (const ans of cnameAnswers) {
    if (ans.data) {
      answers.push({ type: "CNAME", data: String(ans.data).replace(/\.$/, "") });
    }
  }
  if (answers.length === 0) {
    const aAnswers = await queryDoh("A");
    for (const ans of aAnswers) {
      if (ans.data) {
        answers.push({ type: "A", data: String(ans.data) });
      }
    }
  }

  if (answers.length > 0) {
    dnsVerified = true;
    dnsRecordType = answers[0].type;
    dnsTarget = answers[0].data;
  }

  record.dnsVerified = dnsVerified;
  record.dnsRecordType = dnsRecordType;
  record.dnsTarget = dnsTarget;
  record.lastCheckedAt = new Date().toISOString();
  record.updatedAt = record.lastCheckedAt;
  record.status = dnsVerified ? "active" : "pending";

  await env.URL_KV.put(`domain:${cleanDomain}`, JSON.stringify(record));

  await recordAuditEvent(env, {
    actor: resolveActor(auth),
    action: "domain.verify",
    target: cleanDomain,
    details: dnsVerified ? `verified:${dnsRecordType || "DNS"}` : "pending",
  });

  return json({
    ok: true,
    verified: dnsVerified,
    domain: record,
    answers,
  });
}

async function handleDeleteDomain(domain: string, req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;

  const cleanDomain = domain.replace(/^https?:\/\//i, "").replace(/\/.*$/, "").toLowerCase().trim();
  await env.URL_KV.delete(`domain:${cleanDomain}`);

  const indexRaw = await env.URL_KV.get("domains:index");
  const domainNames: string[] = indexRaw ? JSON.parse(indexRaw) : [];
  const filtered = domainNames.filter((d) => d !== cleanDomain);
  await env.URL_KV.put("domains:index", JSON.stringify(filtered));

  await recordAuditEvent(env, {
    actor: resolveActor(auth),
    action: "domain.delete",
    target: cleanDomain,
  });

  return json({ ok: true, deleted: cleanDomain });
}

// ─── Bio Page Helpers & Handlers ──────────────────────────────────────────────

export function bioKey(handle: string): string {
  return "bio:" + handle.toLowerCase();
}

export function validateBioHandle(handle: string): { valid: boolean; error?: string } {
  if (!handle || typeof handle !== "string") return { valid: false, error: "Handle is required" };
  const h = handle.trim().toLowerCase();
  if (!BIO_HANDLE_RE.test(h)) {
    return { valid: false, error: "Bio handle must be 2-30 characters (letters, numbers, underscores, dashes)" };
  }
  if (RESERVED_BIO_HANDLES.has(h) || RESERVED_SLUGS.has(h)) {
    return { valid: false, error: `Handle '${h}' is reserved` };
  }
  return { valid: true };
}

export function normalizeBioLinks(linksRaw: unknown, baseOriginUrl: string): { links: BioLinkItem[]; error?: string } {
  if (!linksRaw) return { links: [] };
  if (!Array.isArray(linksRaw)) return { links: [], error: "Links must be an array" };
  if (linksRaw.length > 25) return { links: [], error: "Maximum 25 links allowed per bio page" };

  const allowedIcons = new Set(["globe", "github", "twitter", "instagram", "youtube", "linkedin", "email", "discord", "music"]);
  const links: BioLinkItem[] = [];

  for (let i = 0; i < linksRaw.length; i++) {
    const item = linksRaw[i];
    if (!item || typeof item !== "object") continue;
    const rawObj = item as Record<string, unknown>;
    const title = typeof rawObj.title === "string" ? rawObj.title.trim().slice(0, 100) : "";
    const urlStr = typeof rawObj.url === "string" ? rawObj.url.trim() : "";
    if (!title || !urlStr) continue;

    const validUrl = validateDestinationUrl(urlStr, baseOriginUrl);
    if (validUrl.error || !validUrl.url) {
      return { links: [], error: `Link #${i + 1} (${title}): ${validUrl.error || "Invalid destination URL"}` };
    }

    const id = typeof rawObj.id === "string" && rawObj.id.trim()
      ? rawObj.id.trim().slice(0, 36)
      : `lnk_${Math.random().toString(36).slice(2, 10)}`;
    const icon = typeof rawObj.icon === "string" && allowedIcons.has(rawObj.icon.toLowerCase())
      ? rawObj.icon.toLowerCase()
      : "globe";
    const highlight = !!rawObj.highlight;
    const clicks = typeof rawObj.clicks === "number" && rawObj.clicks >= 0 ? Math.floor(rawObj.clicks) : 0;

    links.push({ id, title, url: validUrl.url, icon, highlight, clicks });
  }

  return { links };
}

export function normalizeBioSocials(socialsRaw: unknown): BioSocials {
  if (!socialsRaw || typeof socialsRaw !== "object" || Array.isArray(socialsRaw)) return {};
  const raw = socialsRaw as Record<string, unknown>;
  const clean: BioSocials = {};
  const fields: (keyof BioSocials)[] = ["instagram", "twitter", "github", "youtube", "linkedin", "email", "discord", "website"];
  for (const f of fields) {
    if (typeof raw[f] === "string") {
      const v = (raw[f] as string).trim().slice(0, 100);
      if (v) clean[f] = v;
    }
  }
  return clean;
}

export function normalizeBioTheme(themeRaw: unknown): BioTheme {
  const validThemes: Set<BioTheme> = new Set(["midnight", "paper", "emerald", "sunset", "glass"]);
  if (typeof themeRaw === "string" && validThemes.has(themeRaw as BioTheme)) {
    return themeRaw as BioTheme;
  }
  return "midnight";
}

async function handlePublicBioPage(handle: string, req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const raw = await env.URL_KV.get(bioKey(handle));
  if (!raw) {
    return new Response(
      renderStatusPage({
        status: 404,
        codeLabel: "404 Not Found",
        title: "Bio Page Not Found",
        message: `The bio page @${escapeHtml(handle)} does not exist or has been removed.`,
      }),
      { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }

  const data: BioPageData = JSON.parse(raw);
  data.views = (data.views || 0) + 1;
  ctx.waitUntil(env.URL_KV.put(bioKey(handle), JSON.stringify(data)));

  const origin = getRequestOrigin(req);
  const html = renderBioPageHtml(data, origin);
  const headers: Record<string, string> = {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "public, max-age=30, s-maxage=60",
  };
  if (data.pixels && hasAnyPixel(data.pixels)) {
    headers["Content-Security-Policy"] = PIXEL_BRIDGE_CSP;
  }
  return new Response(html, {
    status: 200,
    headers,
  });
}

async function handleBioLinkRedirect(handle: string, linkId: string, req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const raw = await env.URL_KV.get(bioKey(handle));
  if (!raw) {
    return new Response(
      renderStatusPage({
        status: 404,
        codeLabel: "404 Not Found",
        title: "Bio Page Not Found",
        message: `The bio profile @${escapeHtml(handle)} was not found.`,
      }),
      { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }

  const data: BioPageData = JSON.parse(raw);
  const link = (data.links || []).find((l) => l.id === linkId);
  if (!link || !link.url) {
    return new Response(
      renderStatusPage({
        status: 404,
        codeLabel: "404 Not Found",
        title: "Link Not Found",
        message: "The requested link button is no longer available on this bio page.",
      }),
      { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }

  link.clicks = (link.clicks || 0) + 1;
  ctx.waitUntil(env.URL_KV.put(bioKey(handle), JSON.stringify(data)));

  return new Response(null, {
    status: 302,
    headers: {
      Location: link.url,
      "Referrer-Policy": "no-referrer-when-downgrade",
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}

async function handleBioList(env: Env, req: Request, ctx: ExecutionContext): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;

  const listResult = await env.URL_KV.list({ prefix: "bio:" });
  const summaries: BioPageSummary[] = [];

  for (const k of listResult.keys) {
    const raw = await env.URL_KV.get(k.name);
    if (!raw) continue;
    try {
      const page: BioPageData = JSON.parse(raw);
      const totalClicks = (page.links || []).reduce((acc, l) => acc + (l.clicks || 0), 0);
      const leadsRaw = await env.URL_KV.get(`b:leads:${page.handle.toLowerCase()}`);
      const subscribersCount = leadsRaw ? JSON.parse(leadsRaw).length : 0;
      summaries.push({
        handle: page.handle,
        title: page.title,
        avatarUrl: page.avatarUrl || null,
        verified: !!page.verified,
        theme: page.theme || "midnight",
        linksCount: (page.links || []).length,
        views: page.views || 0,
        totalClicks,
        subscribersCount,
        updatedAt: page.updatedAt || page.createdAt,
      });
    } catch {}
  }

  summaries.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  return json({ ok: true, pages: summaries, profiles: summaries });
}

async function handleBioGet(handle: string, env: Env, req: Request, ctx: ExecutionContext): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;

  const raw = await env.URL_KV.get(bioKey(handle));
  if (!raw) return err("Bio page not found", 404);

  const page: BioPageData = JSON.parse(raw);
  return json({ ok: true, page, profile: page });
}

async function handleBioCreate(env: Env, req: Request, ctx: ExecutionContext): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;

  let body: {
    handle?: string;
    title?: string;
    bio?: string | null;
    avatarUrl?: string | null;
    verified?: boolean;
    theme?: BioTheme;
    customAccentColor?: string | null;
    links?: unknown;
    socials?: unknown;
    ogTitle?: string | null;
    ogDescription?: string | null;
    ogImage?: string | null;
    leadCapture?: unknown;
    pixels?: unknown;
  };
  const bodyParsed = await readBoundedJson<typeof body>(req);
  if (bodyParsed.error || !bodyParsed.data) {
    return err(bodyParsed.error || "Invalid JSON body", bodyParsed.status || 400);
  }
  body = bodyParsed.data;

  const validHandle = validateBioHandle(body.handle || "");
  if (!validHandle.valid) return err(validHandle.error || "Invalid handle", 400);

  const cleanHandle = (body.handle || "").trim().toLowerCase();
  const existing = await env.URL_KV.get(bioKey(cleanHandle));
  if (existing) return err(`Bio handle '@${cleanHandle}' already exists`, 409);

  const title = typeof body.title === "string" ? body.title.trim().slice(0, 60) : "";
  if (!title) return err("Profile title is required (up to 60 characters)", 400);

  let avatarUrl: string | null = null;
  if (typeof body.avatarUrl === "string" && body.avatarUrl.trim()) {
    const validAvatar = validateDestinationUrl(body.avatarUrl.trim(), req.url);
    if (validAvatar.error || !validAvatar.url) {
      return err(`Avatar URL invalid: ${validAvatar.error || "unreachable or invalid format"}`);
    }
    avatarUrl = validAvatar.url;
  }

  const normalizedLinks = normalizeBioLinks(body.links, req.url);
  if (normalizedLinks.error) return err(normalizedLinks.error, 400);

  const socials = normalizeBioSocials(body.socials);
  const theme = normalizeBioTheme(body.theme);

  let customAccentColor: string | null = null;
  if (typeof body.customAccentColor === "string" && /^#[0-9a-fA-F]{6}$/.test(body.customAccentColor.trim())) {
    customAccentColor = body.customAccentColor.trim();
  }

  const now = new Date().toISOString();
  const bioPage: BioPageData = {
    handle: cleanHandle,
    title,
    bio: typeof body.bio === "string" ? body.bio.trim().slice(0, 250) : null,
    avatarUrl,
    verified: !!body.verified,
    theme,
    customAccentColor,
    links: normalizedLinks.links,
    socials,
    ogTitle: typeof body.ogTitle === "string" ? body.ogTitle.trim().slice(0, 100) : null,
    ogDescription: typeof body.ogDescription === "string" ? body.ogDescription.trim().slice(0, 220) : null,
    ogImage: typeof body.ogImage === "string" ? body.ogImage.trim() : null,
    leadCapture: normalizeBioLeadCapture(body.leadCapture),
    pixels: normalizePixelConfig(body.pixels),
    views: 0,
    createdAt: now,
    updatedAt: now,
  };

  await env.URL_KV.put(bioKey(cleanHandle), JSON.stringify(bioPage));
  return json({ ok: true, page: bioPage, profile: bioPage }, 201);
}

async function handleBioUpdate(handle: string, env: Env, req: Request, ctx: ExecutionContext): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;

  const cleanHandle = handle.trim().toLowerCase();
  const raw = await env.URL_KV.get(bioKey(cleanHandle));
  if (!raw) return err("Bio page not found", 404);

  const existingPage: BioPageData = JSON.parse(raw);

  let body: {
    title?: string;
    bio?: string | null;
    avatarUrl?: string | null;
    verified?: boolean;
    theme?: BioTheme;
    customAccentColor?: string | null;
    links?: unknown;
    socials?: unknown;
    ogTitle?: string | null;
    ogDescription?: string | null;
    ogImage?: string | null;
    leadCapture?: unknown;
    pixels?: unknown;
  };
  const bodyParsed = await readBoundedJson<typeof body>(req);
  if (bodyParsed.error || !bodyParsed.data) {
    return err(bodyParsed.error || "Invalid JSON body", bodyParsed.status || 400);
  }
  body = bodyParsed.data;

  if (body.title !== undefined) {
    const t = typeof body.title === "string" ? body.title.trim().slice(0, 60) : "";
    if (!t) return err("Profile title cannot be empty", 400);
    existingPage.title = t;
  }

  if (body.bio !== undefined) {
    existingPage.bio = typeof body.bio === "string" ? body.bio.trim().slice(0, 250) : null;
  }

  if (body.avatarUrl !== undefined) {
    if (body.avatarUrl === null || body.avatarUrl === "") {
      existingPage.avatarUrl = null;
    } else if (typeof body.avatarUrl === "string") {
      const validAvatar = validateDestinationUrl(body.avatarUrl.trim(), req.url);
      if (validAvatar.error || !validAvatar.url) {
        return err(`Avatar URL invalid: ${validAvatar.error || "unreachable or invalid format"}`);
      }
      existingPage.avatarUrl = validAvatar.url;
    }
  }

  if (body.verified !== undefined) {
    existingPage.verified = !!body.verified;
  }

  if (body.theme !== undefined) {
    existingPage.theme = normalizeBioTheme(body.theme);
  }

  if (body.customAccentColor !== undefined) {
    if (body.customAccentColor === null || body.customAccentColor === "") {
      existingPage.customAccentColor = null;
    } else if (typeof body.customAccentColor === "string" && /^#[0-9a-fA-F]{6}$/.test(body.customAccentColor.trim())) {
      existingPage.customAccentColor = body.customAccentColor.trim();
    }
  }

  if (body.links !== undefined) {
    const normalizedLinks = normalizeBioLinks(body.links, req.url);
    if (normalizedLinks.error) return err(normalizedLinks.error, 400);

    const oldClicksMap = new Map((existingPage.links || []).map((l) => [l.id, l.clicks || 0]));
    for (const newL of normalizedLinks.links) {
      if (oldClicksMap.has(newL.id)) {
        newL.clicks = oldClicksMap.get(newL.id)!;
      }
    }
    existingPage.links = normalizedLinks.links;
  }

  if (body.socials !== undefined) {
    existingPage.socials = normalizeBioSocials(body.socials);
  }

  if (body.ogTitle !== undefined) {
    existingPage.ogTitle = typeof body.ogTitle === "string" ? body.ogTitle.trim().slice(0, 100) : null;
  }
  if (body.ogDescription !== undefined) {
    existingPage.ogDescription = typeof body.ogDescription === "string" ? body.ogDescription.trim().slice(0, 220) : null;
  }
  if (body.ogImage !== undefined) {
    existingPage.ogImage = typeof body.ogImage === "string" ? body.ogImage.trim() : null;
  }
  if (body.leadCapture !== undefined) {
    existingPage.leadCapture = normalizeBioLeadCapture(body.leadCapture);
  }
  if (body.pixels !== undefined) {
    existingPage.pixels = normalizePixelConfig(body.pixels);
  }

  existingPage.updatedAt = new Date().toISOString();
  await env.URL_KV.put(bioKey(cleanHandle), JSON.stringify(existingPage));
  return json({ ok: true, page: existingPage, profile: existingPage });
}

async function handleBioDelete(handle: string, env: Env, req: Request, ctx: ExecutionContext): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;

  const cleanHandle = handle.trim().toLowerCase();
  const existing = await env.URL_KV.get(bioKey(cleanHandle));
  if (!existing) return err("Bio page not found", 404);

  await env.URL_KV.delete(bioKey(cleanHandle));
  return json({ ok: true, deleted: cleanHandle });
}

async function handleBioSubscribe(
  handle: string,
  req: Request,
  env: Env,
  ctx: ExecutionContext
): Promise<Response> {
  const cleanHandle = handle.trim().toLowerCase();
  const raw = await env.URL_KV.get(bioKey(cleanHandle));
  if (!raw) {
    return err("Bio page not found", 404);
  }
  const data: BioPageData = JSON.parse(raw);
  if (!data.leadCapture || !data.leadCapture.enabled) {
    return err("Lead capture is not enabled for this bio page", 400);
  }

  // Rate limiting by IP
  const ip = getClientIp(req);
  const ipHash = await computeIpHash(ip, env);
  const rlKey = `rlbio:sub:${cleanHandle}:${ipHash.slice(0, 16)}`;
  const rlRecord = await readRateLimit(env, rlKey);
  const now = Date.now();
  if (rlRecord && rlRecord.count >= 5 && now < rlRecord.resetAt) {
    return err("Too many subscription requests. Please try again later.", 429);
  }

  let email: string = "";
  const contentType = req.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const bodyParsed = await readBoundedJson<{ email?: string }>(req);
    if (bodyParsed.data && typeof bodyParsed.data.email === "string") {
      email = bodyParsed.data.email.trim();
    }
  } else {
    const text = await req.text();
    const params = new URLSearchParams(text);
    email = (params.get("email") || "").trim();
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return err("Please provide a valid email address", 400);
  }

  await recordRateLimitFailure(env, rlKey, rlRecord, 600);

  const leadsKey = `b:leads:${cleanHandle}`;
  const existingRaw = await env.URL_KV.get(leadsKey);
  const leads: BioLead[] = existingRaw ? JSON.parse(existingRaw) : [];

  const lowerEmail = email.toLowerCase();
  const existingIdx = leads.findIndex((l) => l.email.toLowerCase() === lowerEmail);
  const subDate = new Date().toISOString();
  if (existingIdx === -1) {
    leads.unshift({ email: lowerEmail, subscribedAt: subDate, ipHash: ipHash.slice(0, 16) });
    if (leads.length > 5000) leads.length = 5000;
    await env.URL_KV.put(leadsKey, JSON.stringify(leads));
  }

  const successMsg = data.leadCapture.successMessage || "Thank you for subscribing!";

  if (!contentType.includes("application/json")) {
    return new Response(null, {
      status: 303,
      headers: {
        Location: `/bio/${encodeURIComponent(cleanHandle)}?subscribed=1`,
      },
    });
  }

  return json({
    ok: true,
    message: successMsg,
    count: leads.length,
  });
}

async function handleBioSubscribers(
  handle: string,
  env: Env,
  req: Request,
  ctx: ExecutionContext
): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;

  const cleanHandle = handle.trim().toLowerCase();
  const leadsKey = `b:leads:${cleanHandle}`;
  const raw = await env.URL_KV.get(leadsKey);
  const leads: BioLead[] = raw ? JSON.parse(raw) : [];

  const url = new URL(req.url);
  if (url.searchParams.get("format") === "csv" || url.pathname.endsWith(".csv")) {
    let csv = "Email,Subscribed At\r\n";
    for (const lead of leads) {
      csv += `"${lead.email.replace(/"/g, '""')}","${lead.subscribedAt}"\r\n`;
    }
    return new Response(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${cleanHandle}-subscribers.csv"`,
        "Cache-Control": "no-store",
      },
    });
  }

  return json({
    ok: true,
    handle: cleanHandle,
    count: leads.length,
    subscribers: leads,
  });
}

async function handleCreateCampaign(
  req: Request,
  env: Env,
  ctx: ExecutionContext
): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;

  let body: {
    name?: string;
    url?: string;
    channels?: string[];
    expiresIn?: string;
  };
  const bodyParsed = await readBoundedJson<typeof body>(req);
  if (bodyParsed.error || !bodyParsed.data) {
    return err(bodyParsed.error || "Invalid JSON body", bodyParsed.status || 400);
  }
  body = bodyParsed.data;

  if (!body.name || typeof body.name !== "string" || !body.name.trim()) {
    return err("Campaign name is required");
  }
  const campaign = normalizeCampaign(body.name);
  if (!campaign) {
    return err("Invalid campaign name");
  }

  const validUrl = validateDestinationUrl(body.url, req.url);
  if (validUrl.error || !validUrl.url) {
    return err(validUrl.error || "Invalid destination URL");
  }

  const defaultChannels = ["instagram", "youtube", "twitter", "linkedin", "tiktok"];
  const channels = Array.isArray(body.channels) && body.channels.length > 0
    ? body.channels.map((c) => String(c).trim().toLowerCase().replace(/[^a-z0-9_-]/g, "")).filter(Boolean).slice(0, 8)
    : defaultChannels;

  if (channels.length === 0) {
    return err("At least one valid channel is required");
  }

  const expiresIn = parseExpiryInput(body.expiresIn);
  const expiresAt = computeExpiration(expiresIn);
  const origin = getRequestOrigin(req);
  const now = new Date().toISOString();

  const createdLinks: Array<{
    channel: string;
    slug: string;
    shortUrl: string;
    targetUrl: string;
  }> = [];

  for (const channel of channels) {
    const target = new URL(validUrl.url);
    target.searchParams.set("utm_source", channel);
    target.searchParams.set("utm_medium", "social");
    target.searchParams.set("utm_campaign", campaign);
    const finalDestUrl = target.toString();

    let slug: string = "";
    for (let i = 0; i < 10; i++) {
      const candidate = generateSlug();
      if (RESERVED_SLUGS.has(candidate.toLowerCase())) continue;
      const existing = await env.URL_KV.get(key(candidate));
      if (!existing) {
        slug = candidate;
        break;
      }
    }
    if (!slug) {
      return err("Failed to allocate unique slug for channel: " + channel, 500);
    }

    const data: URLData = {
      originalUrl: finalDestUrl,
      createdAt: now,
      expiresAt,
      clicks: 0,
      clickTimeline: [],
      referrers: {},
      devices: {},
      countries: {},
      botClicks: 0,
      dailyClicks: {},
      hourlyClicks: {},
      lastClicked: null,
      label: `${body.name.trim()} (${channel})`,
      tags: [campaign, channel],
      campaign,
      maxClicks: null,
      passwordHash: null,
      ogTitle: null,
      ogDescription: null,
      publicStats: true,
      deepLink: true,
    };

    await saveUrlRecord(env, slug, data);

    createdLinks.push({
      channel,
      slug,
      shortUrl: `${origin}/${slug}`,
      targetUrl: finalDestUrl,
    });
  }

  return json(
    {
      ok: true,
      campaign,
      name: body.name.trim(),
      count: createdLinks.length,
      links: createdLinks,
    },
    201
  );
}

// ─── Frontend HTML ────────────────────────────────────────────────────────────

function frontend(env: Env) {
  return new Response(renderDashboardHtml(isAuthRequired(env)), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

// ─── Route Dispatcher ─────────────────────────────────────────────────────────

export default {
  async fetch(
    req: Request,
    env: Env,
    ctx: ExecutionContext
  ): Promise<Response> {
    const res = await handleRoute(req, env, ctx);
    return applySecurityHeaders(res, req, env);
  },
  async scheduled(
    _controller: ScheduledController,
    env: Env,
    ctx: ExecutionContext
  ): Promise<void> {
    await runSentinelScan(env, ctx);
    ctx.waitUntil(pruneOldTelemetry(env));
  },
} as ExportedHandler<Env>;

async function pruneOldTelemetry(
  env: Env,
  opts?: { clickDays?: number; auditDays?: number; deliveryDays?: number; sentinelDays?: number }
): Promise<{
  ok: boolean;
  backend: "d1" | "kv";
  deleted: { clickEvents: number; auditLogs: number; webhookDeliveries: number; sentinelLogs: number };
}> {
  const zero = { clickEvents: 0, auditLogs: 0, webhookDeliveries: 0, sentinelLogs: 0 };
  if (!env.DB) return { ok: true, backend: "kv", deleted: zero };

  const clampDays = (val: number | undefined, fallback: number) =>
    typeof val === "number" && Number.isFinite(val) ? Math.min(365, Math.max(7, Math.floor(val))) : fallback;

  const cutoffs = {
    click: new Date(Date.now() - clampDays(opts?.clickDays, 90) * 86400 * 1000).toISOString(),
    audit: new Date(Date.now() - clampDays(opts?.auditDays, 90) * 86400 * 1000).toISOString(),
    delivery: new Date(Date.now() - clampDays(opts?.deliveryDays, 30) * 86400 * 1000).toISOString(),
    sentinel: new Date(Date.now() - clampDays(opts?.sentinelDays, 30) * 86400 * 1000).toISOString(),
  };

  const deleteOlderThan = async (table: string, col: string, cutoffIso: string): Promise<number> => {
    try {
      const res = await env.DB!.prepare(`DELETE FROM ${table} WHERE ${col} < ?`).bind(cutoffIso).run();
      return Number((res as any)?.meta?.changes || 0);
    } catch {
      return 0;
    }
  };

  const [clickEvents, auditLogs, webhookDeliveries, sentinelLogs] = await Promise.all([
    deleteOlderThan("click_events", "ts", cutoffs.click),
    deleteOlderThan("audit_logs", "ts", cutoffs.audit),
    deleteOlderThan("webhook_deliveries", "ts", cutoffs.delivery),
    deleteOlderThan("sentinel_logs", "checked_at", cutoffs.sentinel),
  ]);

  return {
    ok: true,
    backend: "d1",
    deleted: { clickEvents, auditLogs, webhookDeliveries, sentinelLogs },
  };
}

async function handleMaintenancePrune(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const auth = await authenticateApiRequest(req, env, ctx);
  if (!auth.ok) return auth.response!;

  let body: { clickDays?: number; auditDays?: number; deliveryDays?: number; sentinelDays?: number } = {};
  try {
    const rawText = await req.text();
    if (rawText.trim()) body = JSON.parse(rawText);
  } catch {
    return err("Invalid JSON body", 400);
  }

  const result = await pruneOldTelemetry(env, body);
  await recordAuditEvent(env, {
    actor: resolveActor(auth),
    action: "maintenance.prune",
    target: result.backend,
    details: JSON.stringify(result.deleted),
  });
  return json(result);
}

async function handleRoute(
  req: Request,
  env: Env,
  ctx: ExecutionContext
): Promise<Response> {
  const url = new URL(req.url);
  const path = url.pathname;

  const hostHeader = (req.headers.get("X-Forwarded-Host") || req.headers.get("Host") || "")
    .split(":")[0]
    .toLowerCase()
    .trim();

  let customDomain: CustomDomainRecord | null = null;
  if (hostHeader && env?.URL_KV) {
    try {
      const rawDomain = await env.URL_KV.get(`domain:${hostHeader}`);
      if (rawDomain) {
        customDomain = JSON.parse(rawDomain);
      }
    } catch {}
  }

  if (customDomain && (path === "/" || path === "") && customDomain.rootRedirect) {
    return Response.redirect(customDomain.rootRedirect, 302);
  }

  if (req.method === "OPTIONS") {
    const originCheck = resolveAllowedOrigin(req, env);
    if (!originCheck.allowed) {
      return err("Origin not allowed", 403);
    }
    return new Response(null, { headers: corsHeadersFor(req, env), status: 204 });
  }

  if (path === "/favicon.ico") {
    return new Response(null, { status: 204 });
  }

  if (path === "/icon.svg" && req.method === "GET") {
    return new Response(APP_ICON_SVG, {
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "public, max-age=86400",
      },
    });
  }

  if (path === "/manifest.webmanifest" && req.method === "GET") {
    return new Response(renderManifest(url.origin), {
      headers: {
        "Content-Type": "application/manifest+json; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  if (path === "/sw.js" && req.method === "GET") {
    return new Response(SERVICE_WORKER_JS, {
      headers: {
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": "no-cache",
      },
    });
  }

  if (path === "/assets/theme.js" && req.method === "GET") {
    return new Response(THEME_INIT_JS, {
      headers: {
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  if (path === "/assets/app.js" && req.method === "GET") {
    return new Response(DASHBOARD_APP_JS, {
      headers: {
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": "public, max-age=0, must-revalidate",
      },
    });
  }

  if (path === "/assets/docs.js" && req.method === "GET") {
    return new Response(DOCS_PAGE_JS, {
      headers: {
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  if (path === "/assets/unlock.js" && req.method === "GET") {
    return new Response(UNLOCK_PAGE_JS, {
      headers: {
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  if (path === "/assets/bio.js" && req.method === "GET") {
    return new Response(BIO_PAGE_JS, {
      headers: {
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  if (path === "/assets/status.js" && req.method === "GET") {
    return new Response(STATUS_PAGE_JS, {
      headers: {
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  if (path === "/assets/pixel-bridge.js" && req.method === "GET") {
    return new Response(PIXEL_BRIDGE_JS, {
      headers: {
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  if (path === "/assets/cta-overlay.js" && req.method === "GET") {
    return new Response(CTA_OVERLAY_JS, {
      headers: {
        "Content-Type": "application/javascript; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  if (path === "/robots.txt") {
    const robotsTxt = [
      "User-agent: *",
      "Allow: /",
      "Disallow: /api/",
      "Disallow: /stats/",
      "",
      "# Social media preview crawlers",
      "User-agent: facebookexternalhit",
      "Allow: /",
      "User-agent: Facebot",
      "Allow: /",
      "User-agent: Twitterbot",
      "Allow: /",
      "User-agent: LinkedInBot",
      "Allow: /",
      "User-agent: WhatsApp",
      "Allow: /",
      "User-agent: TelegramBot",
      "Allow: /",
      "User-agent: TikTokBot",
      "Allow: /",
      "User-agent: ByteSpider",
      "Allow: /",
      "User-agent: Pinterestbot",
      "Allow: /",
      "User-agent: Applebot",
      "Allow: /",
      "",
    ].join("\n");
    return new Response(robotsTxt, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=86400",
      },
    });
  }

  if (path === "/.well-known/security.txt") {
    const secTxt = [
      "Contact: mailto:security@tinylink.dev",
      "Expires: 2027-12-31T23:59:59.000Z",
      "Preferred-Languages: en",
      "Canonical: /.well-known/security.txt",
      "Policy: https://github.com/VarshuDev/tinylink",
      "",
    ].join("\n");
    return new Response(secTxt, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=86400",
      },
    });
  }

  // API routes
  if (path.startsWith("/api/")) {
    const csrfError = verifyCsrf(req, env);
    if (csrfError) return csrfError;
  }

  if (path === "/api/health" && req.method === "GET") {
    return json({ ok: true, authRequired: isAuthRequired(env), service: "tinylink" });
  }
  if (path === "/api/docs" && req.method === "GET") {
    return new Response(renderDocsHtml(getRequestOrigin(req)), {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Security-Policy": HTML_CSP,
        "Cache-Control": "public, max-age=3600",
      },
    });
  }
  if (path === "/api/auth/session" && req.method === "GET") return handleAuthSession(req, env);
  if (path === "/api/auth/login" && req.method === "POST") return handleAuthLogin(req, env, ctx);
  if (path === "/api/auth/logout" && req.method === "POST") return handleAuthLogout(req);
  if (path === "/api/keys" && req.method === "GET") return handleListApiKeys(req, env, ctx);
  if (path === "/api/keys" && req.method === "POST") return handleCreateApiKey(req, env, ctx);
  if (path.startsWith("/api/keys/") && req.method === "DELETE") {
    const id = path.slice("/api/keys/".length);
    if (!id) return err("Invalid key ID", 400);
    return handleDeleteApiKey(id, req, env, ctx);
  }
  if (path === "/api/domains" && req.method === "GET") return handleListDomains(req, env, ctx);
  if (path === "/api/domains" && req.method === "POST") return handleCreateDomain(req, env, ctx);
  if (path.startsWith("/api/domains/") && path.endsWith("/verify") && req.method === "POST") {
    const domain = path.slice("/api/domains/".length, -"/verify".length);
    if (!domain) return err("Invalid domain", 400);
    return handleVerifyDomain(domain, req, env, ctx);
  }
  if (path.startsWith("/api/domains/") && req.method === "DELETE") {
    const domain = path.slice("/api/domains/".length);
    if (!domain) return err("Invalid domain", 400);
    return handleDeleteDomain(domain, req, env, ctx);
  }
  if (path === "/api/settings/webhooks" && req.method === "GET") return handleGetWebhookSettings(req, env, ctx);
  if (path === "/api/settings/webhooks" && req.method === "POST") return handleSaveWebhookSettings(req, env, ctx);
  if (path === "/api/settings/webhooks/test" && req.method === "POST") return handleTestWebhook(req, env, ctx);
  if (path === "/api/webhooks/deliveries" && req.method === "GET") return handleGetWebhookDeliveries(req, env, ctx);
  if (
    path.startsWith("/api/webhooks/deliveries/") &&
    path.endsWith("/replay") &&
    req.method === "POST"
  ) {
    const id = decodeSlugParam(path.slice("/api/webhooks/deliveries/".length, -"/replay".length));
    if (!id) return err("Invalid delivery ID", 400);
    return handleReplayWebhookDelivery(id, req, env, ctx);
  }
  if (path === "/api/list" && req.method === "GET") return handleList(env, req, ctx);
  if (path === "/api/workspaces" && req.method === "GET") return handleListWorkspaces(env, req, ctx);
  if (path === "/api/telemetry/d1" && req.method === "GET") return handleTelemetryD1(req, env, ctx);
  if (path === "/api/audit" && req.method === "GET") return handleGetAudit(req, env, ctx);
  if (path === "/api/ai/suggest" && req.method === "POST") return handleAiSuggest(req, env, ctx);
  if (path === "/api/ai/metadata" && req.method === "POST") return handleAiMetadata(req, env, ctx);
  if (path === "/api/shorten" && req.method === "POST") return handleShorten(req, env, ctx);
  if (path === "/api/campaigns" && req.method === "POST") return handleCreateCampaign(req, env, ctx);
  if (path === "/api/sentinel/scan" && req.method === "POST") return handleSentinelScan(req, env, ctx);
  if (path === "/api/maintenance/prune" && req.method === "POST") return handleMaintenancePrune(req, env, ctx);
  if (path === "/api/bulk-delete" && req.method === "POST") return handleBulkDelete(req, env, ctx);
  if (path === "/api/links/batch-update" && req.method === "POST") return handleBatchUpdate(req, env, ctx);
  if (path === "/api/import" && req.method === "POST") return handleImport(req, env, ctx);
  if (path === "/api/qr" && req.method === "POST") return handleGenerateQr(req, env, ctx);
  if (path.startsWith("/api/qr/") && req.method === "GET") {
    const slug = decodeSlugParam(path.slice("/api/qr/".length));
    if (!slug || !SLUG_RE.test(slug)) return err("Invalid slug", 400);
    return handleGetQr(slug, req, env);
  }
  if (path === "/api/stream/clicks" && req.method === "GET") return handleStreamClicks(req, env, ctx);
  if (path === "/api/stream/live" && req.method === "GET") return handleStreamLive(req, env, ctx);
  if (path === "/api/goals/track" && req.method === "POST") return handleTrackGoal(req, env, ctx);
  if (path.startsWith("/api/analytics/") && req.method === "GET") {
    const rest = path.slice("/api/analytics/".length);
    if (rest.endsWith("/export")) {
      const slug = decodeSlugParam(rest.slice(0, -"/export".length));
      if (!slug || !SLUG_RE.test(slug)) return err("Invalid slug", 400);
      return handleExportAnalytics(slug, env, req, ctx);
    }
    const slug = decodeSlugParam(rest);
    if (!slug || !SLUG_RE.test(slug)) return err("Invalid slug", 400);
    return handleAnalytics(slug, env, req, ctx);
  }
  if (path.startsWith("/api/urls/") && req.method === "PUT") {
    const slug = decodeSlugParam(path.slice("/api/urls/".length));
    if (!slug || !SLUG_RE.test(slug)) return err("Invalid slug", 400);
    return handleUpdate(slug, env, req, ctx);
  }
  if (path.startsWith("/api/urls/") && req.method === "DELETE") {
    const slug = decodeSlugParam(path.slice("/api/urls/".length));
    if (!slug || !SLUG_RE.test(slug)) return err("Invalid slug", 400);
    return handleDelete(slug, env, req, ctx);
  }
  if (
    (path.startsWith("/api/links/") || path.startsWith("/api/urls/")) &&
    path.endsWith("/health") &&
    req.method === "POST"
  ) {
    const prefix = path.startsWith("/api/links/") ? "/api/links/" : "/api/urls/";
    const rawSlug = path.slice(prefix.length, -"/health".length);
    const slug = decodeSlugParam(rawSlug);
    if (!slug || !SLUG_RE.test(slug)) return err("Invalid slug", 400);
    return handleCheckHealth(slug, env, req, ctx);
  }
  if (
    (path.startsWith("/api/links/") || path.startsWith("/api/urls/")) &&
    path.endsWith("/probe") &&
    req.method === "POST"
  ) {
    const prefix = path.startsWith("/api/links/") ? "/api/links/" : "/api/urls/";
    const rawSlug = path.slice(prefix.length, -"/probe".length);
    const slug = decodeSlugParam(rawSlug);
    if (!slug || !SLUG_RE.test(slug)) return err("Invalid slug", 400);
    return handleProbeLink(slug, req, env, ctx);
  }

  // Bio API endpoints
  if (path === "/api/bio" && req.method === "GET") return handleBioList(env, req, ctx);
  if (path === "/api/bio" && req.method === "POST") return handleBioCreate(env, req, ctx);
  if (path.startsWith("/api/bio/") && path.includes("/subscribers") && req.method === "GET") {
    const subPath = path.slice("/api/bio/".length);
    const slashIdx = subPath.indexOf("/");
    const rawHandle = slashIdx === -1 ? subPath.replace(/\.csv$/, "") : subPath.slice(0, slashIdx);
    const handle = decodeSlugParam(rawHandle);
    if (!handle || !BIO_HANDLE_RE.test(handle)) return err("Invalid bio handle", 400);
    return handleBioSubscribers(handle, env, req, ctx);
  }
  if (path.startsWith("/api/bio/") && req.method === "GET") {
    const handle = decodeSlugParam(path.slice("/api/bio/".length));
    if (!handle || !BIO_HANDLE_RE.test(handle)) return err("Invalid bio handle", 400);
    return handleBioGet(handle, env, req, ctx);
  }
  if (path.startsWith("/api/bio/") && req.method === "PUT") {
    const handle = decodeSlugParam(path.slice("/api/bio/".length));
    if (!handle || !BIO_HANDLE_RE.test(handle)) return err("Invalid bio handle", 400);
    return handleBioUpdate(handle, env, req, ctx);
  }
  if (path.startsWith("/api/bio/") && req.method === "DELETE") {
    const handle = decodeSlugParam(path.slice("/api/bio/".length));
    if (!handle || !BIO_HANDLE_RE.test(handle)) return err("Invalid bio handle", 400);
    return handleBioDelete(handle, env, req, ctx);
  }

  // Public Bio subscribe endpoint: /bio/:handle/subscribe or /p/:handle/subscribe
  const bioSubMatch = path.match(/^\/(?:bio|p)\/([a-zA-Z0-9_-]+)\/subscribe$/);
  if (bioSubMatch && req.method === "POST") {
    const handle = decodeSlugParam(bioSubMatch[1]);
    if (!handle || !BIO_HANDLE_RE.test(handle)) return err("Invalid bio handle", 400);
    return handleBioSubscribe(handle, req, env, ctx);
  }

  // Public Bio click redirect: /bio/:handle/c/:linkId or /p/:handle/c/:linkId
  const bioClickMatch = path.match(/^\/(?:bio|p)\/([a-zA-Z0-9_-]+)\/c\/([^/]+)$/);
  if (bioClickMatch && req.method === "GET") {
    const handle = decodeSlugParam(bioClickMatch[1]);
    const linkId = decodeURIComponent(bioClickMatch[2]);
    if (!handle || !BIO_HANDLE_RE.test(handle)) return err("Invalid bio handle", 400);
    return handleBioLinkRedirect(handle, linkId, req, env, ctx);
  }

  // Public Bio profile page: /bio/:handle or /p/:handle
  const bioPageMatch = path.match(/^\/(?:bio|p)\/([a-zA-Z0-9_-]+)\/?$/);
  if (bioPageMatch && req.method === "GET") {
    const handle = decodeSlugParam(bioPageMatch[1]);
    if (!handle || !BIO_HANDLE_RE.test(handle)) return err("Invalid bio handle", 400);
    return handlePublicBioPage(handle, req, env, ctx);
  }

  // Opt-in public read-only stats route
  if (path.startsWith("/stats/") && req.method === "GET") {
    const cleanRaw = path.slice("/stats/".length).replace(/\/+$/, "");
    const slug = decodeSlugParam(cleanRaw);
    if (!slug || !SLUG_RE.test(slug)) return err("Invalid slug", 400);
    return handlePublicStats(slug, req, env);
  }

  // Redirect & unlock routes (strip accidental trailing slashes cleanly)
  if (path !== "/" && !path.startsWith("/api/") && (req.method === "GET" || req.method === "POST")) {
    let cleanRaw = path.slice(1).replace(/\/+$/, "");
    if (cleanRaw.endsWith("/unlock")) {
      cleanRaw = cleanRaw.slice(0, -"/unlock".length);
    }
    const slug = decodeSlugParam(cleanRaw);
    if (slug) {
      return handleRedirect(slug, req, env, ctx, customDomain);
    }
    if (customDomain?.custom404Html) {
      return new Response(customDomain.custom404Html, {
        status: 404,
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Custom-Domain": customDomain.domain },
      });
    }
  }

  // Frontend Dashboard
  if (customDomain && customDomain.custom404Html && path !== "/") {
    return new Response(customDomain.custom404Html, {
      status: 404,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Custom-Domain": customDomain.domain },
    });
  }
  return frontend(env);
}

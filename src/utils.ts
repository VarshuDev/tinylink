import QRCode from "qrcode";
import { escapeHtml } from "./pages";
import { RESERVED_SLUGS, validateDestinationUrl } from "./security";
import type {
  AiSuggestResponse,
  BioLeadCapture,
  BrandedQrOptions,
  CtaOverlayConfig,
  Env,
  PixelConfig,
  SplitRoute,
  TimeRoute,
  TimelineBucket,
  URLData,
} from "./types";

// ─── Slug, Device, Geo, Bot & Expiry Utilities ────────────────────────────────

export function generateSlug(len = 7): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  const arr = new Uint8Array(len);
  crypto.getRandomValues(arr);
  let out = "";
  for (let i = 0; i < len; i++) out += chars[arr[i] % chars.length];
  return out;
}

const PREVIEW_BOT_RE =
  /slackbot|discordbot|whatsapp|telegrambot|twitterbot|facebookexternalhit|facebookcatalog|facebot|instagram|linkedinbot|pinterest|skypeuripreview|embedly|quora link preview|applebot|googlebot|bingbot|yandexbot|baiduspider|duckduckbot|petalbot|bytespider|tiktokbot|snapchat|redditbot|ahrefsbot|semrushbot|mj12bot|gptbot|claudebot|ccbot/i;

export function isPreviewBot(ua: string): boolean {
  return PREVIEW_BOT_RE.test(ua);
}

export function detectDevice(ua: string): string {
  const low = ua.toLowerCase();
  if (/tablet|ipad|playbook|silk/i.test(low)) return "tablet";
  if (/mobile|android|iphone|ipod|blackberry|opera mini|windows phone/i.test(low))
    return "mobile";
  return "desktop";
}

export function detectOsCategory(ua: string): "ios" | "android" | "desktop" {
  const low = ua.toLowerCase();
  if (/iphone|ipad|ipod/i.test(low)) return "ios";
  if (/android/i.test(low)) return "android";
  return "desktop";
}

export function pickSplitVariant(splits: SplitRoute[]): { url: string; index: number } | null {
  if (!splits || splits.length === 0) return null;
  const total = splits.reduce((acc, s) => acc + (s.weight > 0 ? s.weight : 0), 0);
  if (total <= 0) return { url: splits[0].url, index: 0 };
  let rand = Math.random() * total;
  for (let i = 0; i < splits.length; i++) {
    const w = splits[i].weight > 0 ? splits[i].weight : 0;
    if (rand < w) {
      return { url: splits[i].url, index: i };
    }
    rand -= w;
  }
  return { url: splits[splits.length - 1].url, index: splits.length - 1 };
}

export function parseReferrer(referer: string | null): string {
  if (!referer) return "direct";
  try {
    const host = new URL(referer).hostname.trim().toLowerCase().slice(0, 100);
    return host || "direct";
  } catch {
    return "direct";
  }
}

export function getVisitorCountry(req: Request): string {
  const cf = (req as Request & { cf?: { country?: unknown } }).cf;
  if (cf && typeof cf.country === "string" && cf.country.trim()) {
    return cf.country.trim().toUpperCase();
  }
  const header = req.headers.get("CF-IPCountry") || req.headers.get("X-Country");
  if (header && header.trim()) {
    return header.trim().toUpperCase();
  }
  return "Unknown";
}

export function computeExpiration(days: number | null): string | null {
  if (days === null || days === 0) return null;
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

export function parseExpiryInput(input: string | undefined): number | null {
  if (!input || input === "never") return null;
  const val = parseInt(input, 10);
  if (isNaN(val) || val < 1) return null;
  return val;
}

export function decodeSlugParam(rawSlug: string): string | null {
  try {
    const decoded = decodeURIComponent(rawSlug).trim();
    return decoded || null;
  } catch {
    return null;
  }
}

// ─── Input Normalizers & Smart Routing Evaluators ─────────────────────────────

export function normalizeLabel(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().slice(0, 60);
  return trimmed || null;
}

export function normalizeWorkspace(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().replace(/[^a-zA-Z0-9 _-]/g, "").replace(/\s+/g, " ").slice(0, 40);
  return trimmed || null;
}

export function normalizeTags(raw: unknown): string[] {
  let items: string[] = [];
  if (Array.isArray(raw)) {
    items = raw.map((x) => (typeof x === "string" ? x : ""));
  } else if (typeof raw === "string") {
    items = raw.split(",");
  }
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const clean = item.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 24);
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
      if (out.length >= 5) break;
    }
  }
  return out;
}

export function parseMaxClicks(raw: unknown): { value: number | null; error?: string } {
  if (raw === undefined || raw === null || raw === "" || raw === 0 || raw === "0" || raw === "unlimited") {
    return { value: null };
  }
  const num = typeof raw === "number" ? raw : Number(String(raw).trim());
  if (!Number.isInteger(num) || num < 1 || num > 1_000_000) {
    return { value: null, error: "Max clicks must be a whole number between 1 and 1,000,000" };
  }
  return { value: num };
}

export function parseScheduleInput(raw: unknown): { value: string | null; error?: string } {
  if (raw === undefined || raw === null || raw === "") return { value: null };
  if (typeof raw !== "string") return { value: null, error: "Invalid schedule format" };
  const trimmed = raw.trim();
  if (!trimmed) return { value: null };
  const parsed = new Date(trimmed);
  if (isNaN(parsed.getTime())) {
    return { value: null, error: "Invalid schedule date/time format (use ISO 8601 or YYYY-MM-DDTHH:mm)" };
  }
  return { value: parsed.toISOString() };
}

export function parseFallbackUrl(raw: unknown, reqUrl: string): { url: string | null; error?: string } {
  if (raw === undefined || raw === null || raw === "") return { url: null };
  if (typeof raw !== "string" || !raw.trim()) return { url: null };
  const valid = validateDestinationUrl(raw, reqUrl);
  if (valid.error || !valid.url) {
    return { url: null, error: `Fallback URL: ${valid.error || "Invalid URL"}` };
  }
  return { url: valid.url };
}

export function normalizeGeoRoutes(
  raw: unknown,
  reqUrl: string
): { routes: Record<string, string>; error?: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { routes: {} };
  }
  const routes: Record<string, string> = {};
  const entries = Object.entries(raw as Record<string, unknown>);
  if (entries.length > 30) {
    return { routes: {}, error: "Geo routes limit is 30 countries" };
  }
  for (const [k, val] of entries) {
    const code = k.trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(code)) {
      return { routes: {}, error: `Invalid country code: '${k}' (must be 2-letter ISO code like US, IN, GB)` };
    }
    if (typeof val !== "string" || !val.trim()) continue;
    const valid = validateDestinationUrl(val, reqUrl);
    if (valid.error || !valid.url) {
      return { routes: {}, error: `Geo route [${code}]: ${valid.error || "Invalid URL"}` };
    }
    routes[code] = valid.url;
  }
  return { routes };
}

export function normalizeDeviceRoutes(
  raw: unknown,
  reqUrl: string
): { routes: { ios?: string | null; android?: string | null; desktop?: string | null }; error?: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { routes: {} };
  }
  const rec = raw as Record<string, unknown>;
  const routes: { ios?: string | null; android?: string | null; desktop?: string | null } = {};

  for (const deviceKey of ["ios", "android", "desktop"] as const) {
    const val = rec[deviceKey];
    if (typeof val === "string" && val.trim()) {
      const valid = validateDestinationUrl(val, reqUrl);
      if (valid.error || !valid.url) {
        return { routes: {}, error: `Device route [${deviceKey}]: ${valid.error || "Invalid URL"}` };
      }
      routes[deviceKey] = valid.url;
    }
  }
  return { routes };
}

export function normalizeSplitRoutes(
  raw: unknown,
  reqUrl: string
): { splits: SplitRoute[]; error?: string } {
  if (raw === null || raw === undefined) {
    return { splits: [] };
  }
  if (!Array.isArray(raw)) {
    return { splits: [], error: "Split routes must be an array of { url, weight, label? }" };
  }
  if (raw.length === 0) {
    return { splits: [] };
  }
  if (raw.length > 5) {
    return { splits: [], error: "A maximum of 5 split variants is supported" };
  }
  const result: SplitRoute[] = [];
  let totalWeight = 0;
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];
    if (!item || typeof item !== "object") {
      return { splits: [], error: `Split variant #${i + 1} must be an object` };
    }
    const rec = item as Record<string, unknown>;
    if (typeof rec.url !== "string" || !rec.url.trim()) {
      return { splits: [], error: `Split variant #${i + 1} is missing a destination URL` };
    }
    const valid = validateDestinationUrl(rec.url, reqUrl);
    if (valid.error || !valid.url) {
      return { splits: [], error: `Split variant #${i + 1}: ${valid.error || "Invalid URL"}` };
    }
    const weightNum = Number(rec.weight);
    if (!Number.isFinite(weightNum) || weightNum <= 0 || weightNum > 100) {
      return { splits: [], error: `Split variant #${i + 1} weight must be between 1% and 100%` };
    }
    const label = typeof rec.label === "string" ? rec.label.trim().slice(0, 40) : null;
    result.push({
      url: valid.url,
      weight: Math.round(weightNum),
      label: label || undefined,
    });
    totalWeight += Math.round(weightNum);
  }
  if (totalWeight !== 100) {
    return { splits: [], error: `Total split weight must equal 100% (currently ${totalWeight}%)` };
  }
  return { splits: result };
}

export function normalizeOgText(raw: unknown, maxLen: number): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().slice(0, maxLen);
  return trimmed || null;
}

export interface AppDeepLinkTarget {
  app: string;
  scheme: string;
}

export function isMobileUserAgent(ua: string): boolean {
  return /Android|iPhone|iPad|iPod|Mobile|webOS/i.test(ua);
}

export function detectAppDeepLink(urlStr: string): AppDeepLinkTarget | null {
  try {
    const u = new URL(urlStr);
    const host = u.hostname.toLowerCase();
    const path = u.pathname;

    if (host.includes("youtube.com") || host.includes("youtu.be")) {
      let videoId: string | null = null;
      if (host.includes("youtu.be")) {
        videoId = path.slice(1).split("/")[0] || null;
      } else if (path.startsWith("/watch")) {
        videoId = u.searchParams.get("v");
      } else if (path.startsWith("/shorts/")) {
        videoId = path.replace("/shorts/", "").split("/")[0] || null;
      }
      if (videoId) {
        return { app: "YouTube", scheme: `vnd.youtube:${videoId}` };
      }
      return { app: "YouTube", scheme: `vnd.youtube://${host}${path}${u.search}` };
    }

    if (host.includes("spotify.com")) {
      const parts = path.split("/").filter(Boolean);
      if (parts.length >= 2 && ["track", "album", "playlist", "artist", "show", "episode"].includes(parts[0])) {
        return { app: "Spotify", scheme: `spotify:${parts[0]}:${parts[1]}` };
      }
      return { app: "Spotify", scheme: `spotify://${host}${path}` };
    }

    if (host.includes("twitter.com") || host.includes("x.com")) {
      const parts = path.split("/").filter(Boolean);
      if (parts.length >= 3 && parts[1] === "status") {
        return { app: "X / Twitter", scheme: `twitter://status?id=${parts[2]}` };
      }
      if (parts.length === 1 && !["home", "explore", "notifications", "messages"].includes(parts[0])) {
        return { app: "X / Twitter", scheme: `twitter://user?screen_name=${parts[0]}` };
      }
      return { app: "X / Twitter", scheme: `twitter://timeline` };
    }

    if (host.includes("instagram.com")) {
      const parts = path.split("/").filter(Boolean);
      if (parts.length >= 2 && (parts[0] === "p" || parts[0] === "reel")) {
        return { app: "Instagram", scheme: `instagram://media?id=${parts[1]}` };
      }
      if (parts.length === 1 && !["explore", "reels", "direct", "accounts"].includes(parts[0])) {
        return { app: "Instagram", scheme: `instagram://user?username=${parts[0]}` };
      }
      return { app: "Instagram", scheme: `instagram://app` };
    }

    if (host.includes("tiktok.com")) {
      const parts = path.split("/").filter(Boolean);
      const videoIdx = parts.indexOf("video");
      if (videoIdx !== -1 && parts[videoIdx + 1]) {
        return { app: "TikTok", scheme: `snssdk1233://aweme/detail/${parts[videoIdx + 1]}` };
      }
      return { app: "TikTok", scheme: `tiktok://app` };
    }

    if (host.includes("t.me") || host.includes("telegram.me")) {
      const domain = path.slice(1).split("/")[0];
      if (domain) {
        return { app: "Telegram", scheme: `tg://resolve?domain=${domain}` };
      }
    }
  } catch {}
  return null;
}

export function normalizeCampaign(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const clean = raw.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "-").replace(/-+/g, "-").slice(0, 48);
  return clean || null;
}

export function normalizeExpiredAction(
  rawAction: unknown,
  rawUrl: unknown,
  reqUrl: string
): { expiredAction: "message" | "redirect" | null; expiredUrl: string | null; error?: string } {
  if (rawAction === undefined && rawUrl === undefined) {
    return { expiredAction: null, expiredUrl: null };
  }
  const actionStr = typeof rawAction === "string" ? rawAction.trim().toLowerCase() : "";
  if (actionStr === "redirect") {
    if (!rawUrl || typeof rawUrl !== "string" || !rawUrl.trim()) {
      return { expiredAction: null, expiredUrl: null, error: "Expired action 'redirect' requires an 'expiredUrl' destination" };
    }
    const valid = validateDestinationUrl(rawUrl, reqUrl);
    if (valid.error || !valid.url) {
      return { expiredAction: null, expiredUrl: null, error: `Expired URL: ${valid.error || "Invalid URL"}` };
    }
    return { expiredAction: "redirect", expiredUrl: valid.url };
  }
  if (actionStr === "message") {
    return { expiredAction: "message", expiredUrl: null };
  }
  if (rawAction === null || rawAction === "") {
    return { expiredAction: null, expiredUrl: null };
  }
  return { expiredAction: null, expiredUrl: null, error: "Expired action must be either 'message' or 'redirect'" };
}

export function hasAnyPixel(pixels?: PixelConfig | null): boolean {
  if (!pixels) return false;
  return Boolean(
    (pixels.facebookPixelId && pixels.facebookPixelId.trim()) ||
    (pixels.googleAnalyticsId && pixels.googleAnalyticsId.trim()) ||
    (pixels.tiktokPixelId && pixels.tiktokPixelId.trim()) ||
    (pixels.linkedinPartnerId && pixels.linkedinPartnerId.trim()) ||
    (pixels.twitterPixelId && pixels.twitterPixelId.trim())
  );
}

export function normalizePixelConfig(raw: unknown): PixelConfig | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;

  const clean = (val: unknown): string | null => {
    if (typeof val !== "string") return null;
    const trimmed = val.trim();
    if (!trimmed || trimmed.length > 64) return null;
    if (!/^[a-zA-Z0-9_\-]+$/.test(trimmed)) return null;
    return trimmed;
  };

  const fb = clean(obj.facebookPixelId ?? obj.meta ?? obj.facebook);
  const ga = clean(obj.googleAnalyticsId ?? obj.googleAnalytics ?? obj.google ?? obj.ga4);
  const tt = clean(obj.tiktokPixelId ?? obj.tiktok);
  const li = clean(obj.linkedinPartnerId ?? obj.linkedin);
  const tw = clean(obj.twitterPixelId ?? obj.twitter);

  if (!fb && !ga && !tt && !li && !tw) return null;

  return {
    ...(fb ? { facebookPixelId: fb, meta: fb } : {}),
    ...(ga ? { googleAnalyticsId: ga, google: ga } : {}),
    ...(tt ? { tiktokPixelId: tt, tiktok: tt } : {}),
    ...(li ? { linkedinPartnerId: li, linkedin: li } : {}),
    ...(tw ? { twitterPixelId: tw, twitter: tw } : {}),
  };
}

export function normalizeTimeRoutes(
  raw: unknown,
  baseOrigin: string
): { routes?: TimeRoute[]; error?: string } {
  if (!raw) return { routes: [] };
  if (!Array.isArray(raw)) return { error: "Time routes must be an array" };
  if (raw.length > 20) return { error: "Maximum 20 time routes allowed" };

  const routes: TimeRoute[] = [];
  for (let i = 0; i < raw.length; i++) {
    const r = raw[i];
    if (!r || typeof r !== "object") return { error: `Time route at index ${i} is invalid` };
    const obj = r as Record<string, unknown>;
    if (typeof obj.url !== "string" || !obj.url.trim()) {
      return { error: `Time route at index ${i} must specify a valid destination URL` };
    }
    const valid = validateDestinationUrl(obj.url.trim(), baseOrigin);
    if (valid.error || !valid.url) {
      return { error: `Time route at index ${i} URL error: ${valid.error || "invalid format"}` };
    }
    const startHour = Number(obj.startHour);
    const endHour = Number(obj.endHour);
    if (isNaN(startHour) || startHour < 0 || startHour > 23) {
      return { error: `Time route at index ${i} startHour must be between 0 and 23` };
    }
    if (isNaN(endHour) || endHour < 0 || endHour > 24) {
      return { error: `Time route at index ${i} endHour must be between 0 and 24` };
    }
    let days: number[] | undefined;
    if (Array.isArray(obj.days)) {
      days = obj.days
        .map((d) => Number(d))
        .filter((d) => !isNaN(d) && d >= 0 && d <= 6);
    }
    const tz = typeof obj.timezone === "string" && obj.timezone.trim() ? obj.timezone.trim().slice(0, 50) : undefined;
    const label = typeof obj.label === "string" && obj.label.trim() ? obj.label.trim().slice(0, 40) : null;

    routes.push({
      url: valid.url,
      startHour,
      endHour,
      ...(days && days.length ? { days } : {}),
      ...(tz ? { timezone: tz } : {}),
      label,
    });
  }
  return { routes };
}

export function normalizeCtaOverlay(
  raw: unknown,
  baseOrigin: string
): { config?: CtaOverlayConfig | null; error?: string } {
  if (!raw) return { config: null };
  if (typeof raw !== "object" || Array.isArray(raw)) return { error: "CTA overlay configuration must be an object" };
  const obj = raw as Record<string, unknown>;
  if (!obj.enabled) return { config: null };

  const bannerText = typeof obj.bannerText === "string" ? obj.bannerText.trim().slice(0, 150) : (typeof obj.message === "string" ? obj.message.trim().slice(0, 150) : "");
  const buttonText = typeof obj.buttonText === "string" ? obj.buttonText.trim().slice(0, 40) : "";
  const buttonUrlRaw = typeof obj.buttonUrl === "string" ? obj.buttonUrl.trim() : "";

  if (!bannerText) return { error: "CTA overlay requires bannerText (up to 150 characters)" };
  if (!buttonText) return { error: "CTA overlay requires buttonText (up to 40 characters)" };
  if (!buttonUrlRaw) return { error: "CTA overlay requires buttonUrl" };

  const validBtn = validateDestinationUrl(buttonUrlRaw, baseOrigin);
  if (validBtn.error || !validBtn.url) {
    return { error: `CTA overlay button URL error: ${validBtn.error || "invalid format"}` };
  }

  let avatarUrl: string | null = null;
  if (typeof obj.avatarUrl === "string" && obj.avatarUrl.trim()) {
    const validAv = validateDestinationUrl(obj.avatarUrl.trim(), baseOrigin);
    if (!validAv.error && validAv.url) {
      avatarUrl = validAv.url;
    }
  }

  const theme = obj.theme === "light" || obj.theme === "accent" ? obj.theme : "dark";
  const position = obj.position === "top" ? "top" : "bottom";

  return {
    config: {
      enabled: true,
      bannerText,
      buttonText,
      buttonUrl: validBtn.url,
      avatarUrl,
      theme,
      position,
    },
  };
}

export function evaluateTimeRoute(routes: TimeRoute[] | undefined, req?: Request): string | null {
  if (!routes || !routes.length) return null;

  const cfTimezone = req ? ((req as any).cf?.timezone as string | undefined) : undefined;

  for (const route of routes) {
    if (!route.url) continue;
    const tz = route.timezone || cfTimezone || "UTC";
    try {
      const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: tz,
        hourCycle: "h23",
        hour: "numeric",
        weekday: "short",
      });
      const parts = formatter.formatToParts(new Date());
      let hour = 0;
      let weekdayStr = "Sun";
      for (const p of parts) {
        if (p.type === "hour") hour = parseInt(p.value, 10);
        if (p.type === "weekday") weekdayStr = p.value;
      }
      const dayMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      const currentDay = dayMap[weekdayStr] ?? new Date().getDay();

      if (Array.isArray(route.days) && route.days.length > 0) {
        if (!route.days.includes(currentDay)) continue;
      }

      const start = Number(route.startHour) || 0;
      const end = Number(route.endHour) || 24;

      if (start <= end) {
        if (hour >= start && hour < end) {
          return route.url;
        }
      } else {
        if (hour >= start || hour < end) {
          return route.url;
        }
      }
    } catch {
      continue;
    }
  }

  return null;
}

export function resolveDestinationUrl(
  data: URLData,
  country: string,
  os: "ios" | "android" | "desktop",
  req?: Request
): { targetUrl: string; reason: "device" | "geo" | "split" | "fallback" | "time" | "default"; splitVariantUrl?: string } {
  if (
    data.fallbackUrl &&
    ((data.autoFailover && data.healthStatus && !data.healthStatus.ok) ||
      (data.healthStatus && !data.healthStatus.ok && data.healthStatus.status >= 500))
  ) {
    return { targetUrl: data.fallbackUrl, reason: "fallback" };
  }
  if (data.timeRoutes && data.timeRoutes.length > 0) {
    const timeMatch = evaluateTimeRoute(data.timeRoutes, req);
    if (timeMatch) {
      return { targetUrl: timeMatch, reason: "time" };
    }
  }
  if (data.deviceRoutes && data.deviceRoutes[os]?.trim()) {
    return { targetUrl: data.deviceRoutes[os]!.trim(), reason: "device" };
  }
  const upperCountry = country.toUpperCase();
  if (data.geoRoutes && data.geoRoutes[upperCountry]?.trim()) {
    return { targetUrl: data.geoRoutes[upperCountry]!.trim(), reason: "geo" };
  }
  if (data.splits && data.splits.length > 0) {
    const chosen = pickSplitVariant(data.splits);
    if (chosen) {
      return { targetUrl: chosen.url, reason: "split", splitVariantUrl: chosen.url };
    }
  }
  return { targetUrl: data.originalUrl, reason: "default" };
}

export function normalizeBioLeadCapture(raw: unknown): BioLeadCapture | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const rec = raw as Record<string, unknown>;
  const enabled = rec.enabled === true;
  return {
    enabled,
    title: typeof rec.title === "string" ? rec.title.trim().slice(0, 80) : undefined,
    description: typeof rec.description === "string" ? rec.description.trim().slice(0, 200) : undefined,
    buttonText: typeof rec.buttonText === "string" ? rec.buttonText.trim().slice(0, 40) : undefined,
    successMessage: typeof rec.successMessage === "string" ? rec.successMessage.trim().slice(0, 150) : undefined,
  };
}

export function isLinkExpired(data: { expiresAt?: string | null }, now = new Date()): boolean {
  return data.expiresAt ? new Date(data.expiresAt) < now : false;
}

export function isLinkPending(data: { startsAt?: string | null }, now = new Date()): boolean {
  if (!data.startsAt) return false;
  const d = new Date(data.startsAt);
  return !isNaN(d.getTime()) && d > now;
}

export function isLinkExhausted(data: { maxClicks?: number | null; clicks?: number }): boolean {
  return typeof data.maxClicks === "number" && data.maxClicks > 0 && (data.clicks || 0) >= data.maxClicks;
}

// ─── QR Code, Timeline, Trim & AI Suggestion Utilities ────────────────────────

export function trimBucketRecord(rec: Record<string, number>, maxKeys: number): Record<string, number> {
  const keys = Object.keys(rec).sort();
  if (keys.length <= maxKeys) return rec;
  const keep = keys.slice(-maxKeys);
  const next: Record<string, number> = {};
  for (const k of keep) next[k] = rec[k];
  return next;
}

export function trimTopRecord(rec: Record<string, number>, maxKeys: number): Record<string, number> {
  const entries = Object.entries(rec);
  if (entries.length <= maxKeys) return rec;
  let otherTotal = rec.other || 0;
  const nonOther = entries
    .filter(([k]) => k !== "other")
    .sort((a, b) => b[1] - a[1]);
  const keepLimit = Math.max(1, maxKeys - 1);
  const kept = nonOther.slice(0, keepLimit);
  for (let i = keepLimit; i < nonOther.length; i++) {
    otherTotal += nonOther[i][1];
  }
  const out: Record<string, number> = {};
  for (const [k, v] of kept) {
    out[k] = v;
  }
  if (otherTotal > 0) {
    out.other = otherTotal;
  }
  return out;
}

export function generateBrandedQrSvg(url: string, opts: BrandedQrOptions = {}): string {
  try {
    const hasLogo = Boolean(opts.logo && opts.logo !== "none");
    const requestedEc = opts.errorCorrectionLevel || "M";
    const ec: "L" | "M" | "Q" | "H" = hasLogo
      ? (requestedEc === "L" ? "M" : requestedEc)
      : requestedEc;

    const qr = QRCode.create(url, { errorCorrectionLevel: ec });
    const size = qr.modules.size;
    const margin = opts.margin ?? 3;
    const total = size + margin * 2;
    const width = opts.width || 512;
    const cornerStyle = opts.cornerStyle || "square";
    const colorDark = opts.colorDark || "#0F172A";
    const colorLight = opts.colorLight || "#FFFFFF";
    const useGrad = Boolean(opts.useGradient && opts.gradientStart && opts.gradientEnd);
    const fill = useGrad ? "url(#qrGrad)" : colorDark;

    let defs = "";
    if (useGrad) {
      defs = `<defs><linearGradient id="qrGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${escapeHtml(opts.gradientStart!)}"/><stop offset="100%" stop-color="${escapeHtml(opts.gradientEnd!)}"/></linearGradient></defs>`;
    }

    const logoModules = hasLogo ? Math.max(5, Math.floor(size * 0.22) | 1) : 0;
    const centerMod = Math.floor(size / 2);
    const halfLogo = Math.floor(logoModules / 2);

    const isFinder = (r: number, c: number) => {
      return (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);
    };

    const inLogoArea = (r: number, c: number) => {
      if (!hasLogo) return false;
      return (
        r >= centerMod - halfLogo &&
        r <= centerMod + halfLogo &&
        c >= centerMod - halfLogo &&
        c <= centerMod + halfLogo
      );
    };

    const paths: string[] = [];

    const finders = [
      { r: 0, c: 0 },
      { r: 0, c: size - 7 },
      { r: size - 7, c: 0 },
    ];

    finders.forEach((f) => {
      const fx = f.c + margin;
      const fy = f.r + margin;
      const rxOuter = cornerStyle === "dots" ? 2.2 : cornerStyle === "rounded" ? 1.2 : 0;
      const rxInner = cornerStyle === "dots" ? 1.2 : cornerStyle === "rounded" ? 0.6 : 0;

      paths.push(`<rect x="${fx}" y="${fy}" width="7" height="7" rx="${rxOuter}" fill="${fill}"/>`);
      paths.push(
        `<rect x="${fx + 1}" y="${fy + 1}" width="5" height="5" rx="${rxOuter * 0.7}" fill="${colorLight === "transparent" ? "#FFFFFF" : colorLight}"/>`
      );
      paths.push(`<rect x="${fx + 2}" y="${fy + 2}" width="3" height="3" rx="${rxInner}" fill="${fill}"/>`);
    });

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (isFinder(r, c) || inLogoArea(r, c)) continue;
        if (qr.modules.get(r, c)) {
          const mx = c + margin;
          const my = r + margin;
          if (cornerStyle === "dots") {
            paths.push(`<circle cx="${mx + 0.5}" cy="${my + 0.5}" r="0.42" fill="${fill}"/>`);
          } else if (cornerStyle === "rounded") {
            paths.push(`<rect x="${mx + 0.06}" y="${my + 0.06}" width="0.88" height="0.88" rx="0.28" fill="${fill}"/>`);
          } else {
            paths.push(`<rect x="${mx}" y="${my}" width="1" height="1" fill="${fill}"/>`);
          }
        }
      }
    }

    let logoSvg = "";
    if (hasLogo) {
      const badgeX = centerMod - halfLogo + margin - 0.2;
      const badgeY = centerMod - halfLogo + margin - 0.2;
      const badgeW = logoModules + 0.4;
      const badgeRx = cornerStyle === "dots" ? badgeW / 2 : cornerStyle === "rounded" ? 1.4 : 0.6;
      const badgeBg = colorLight === "transparent" ? "#FFFFFF" : colorLight;

      logoSvg += `<rect x="${badgeX}" y="${badgeY}" width="${badgeW}" height="${badgeW}" rx="${badgeRx}" fill="${badgeBg}" stroke="${colorDark}" stroke-width="0.2" stroke-opacity="0.15"/>`;

      const iconX = badgeX + badgeW * 0.18;
      const iconY = badgeY + badgeW * 0.18;
      const iconW = badgeW * 0.64;
      const stroke = colorDark;
      const fillBg = badgeBg;

      if (opts.logo === "globe") {
        logoSvg += `<g transform="translate(${iconX},${iconY}) scale(${iconW / 24})"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg></g>`;
      } else if (opts.logo === "instagram") {
        logoSvg += `<g transform="translate(${iconX},${iconY}) scale(${iconW / 24})"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="${stroke}" stroke="none"/></svg></g>`;
      } else if (opts.logo === "youtube") {
        logoSvg += `<g transform="translate(${iconX},${iconY}) scale(${iconW / 24})"><svg width="24" height="24" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="4" fill="${stroke}"/><polygon points="10,8 16,12 10,16" fill="${fillBg}"/></svg></g>`;
      } else if (opts.logo === "twitter") {
        logoSvg += `<g transform="translate(${iconX},${iconY}) scale(${iconW / 24})"><svg width="24" height="24" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" fill="${stroke}"/></svg></g>`;
      } else if (opts.logo === "github") {
        logoSvg += `<g transform="translate(${iconX},${iconY}) scale(${iconW / 24})"><svg width="24" height="24" viewBox="0 0 24 24" fill="${stroke}"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg></g>`;
      } else if (opts.logo === "linkedin") {
        logoSvg += `<g transform="translate(${iconX},${iconY}) scale(${iconW / 24})"><svg width="24" height="24" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="4" fill="${stroke}"/><path d="M6 9h3v9H6zM7.5 4a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM11 9h2.8v1.3h.04c.4-.7 1.4-1.5 2.9-1.5 3.1 0 3.7 2 3.7 4.7V18h-3v-4.1c0-1 0-2.3-1.4-2.3-1.4 0-1.6 1.1-1.6 2.2V18h-3z" fill="${fillBg}"/></svg></g>`;
      } else if (opts.logo === "custom" && opts.customLogoUrl) {
        logoSvg += `<image href="${escapeHtml(opts.customLogoUrl)}" x="${iconX}" y="${iconY}" width="${iconW}" height="${iconW}" preserveAspectRatio="xMidYMid meet"/>`;
      }
    }

    const bgRect = colorLight === "transparent" ? "" : `<rect width="${total}" height="${total}" fill="${colorLight}"/>`;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${width}" height="${width}">${defs}${bgRect}${paths.join("")}${logoSvg}</svg>`;
  } catch {
    return qrcodeFallback();
  }
}

export async function generateQR(url: string, opts?: BrandedQrOptions): Promise<string> {
  return generateBrandedQrSvg(url, opts);
}

function qrcodeFallback(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
    <rect width="200" height="200" fill="#ffffff"/>
    <rect x="10" y="10" width="60" height="60" fill="#0F172A"/>
    <rect x="20" y="20" width="40" height="40" fill="#ffffff"/>
    <rect x="130" y="10" width="60" height="60" fill="#0F172A"/>
    <rect x="140" y="20" width="40" height="40" fill="#ffffff"/>
    <rect x="10" y="130" width="60" height="60" fill="#0F172A"/>
    <rect x="20" y="140" width="40" height="40" fill="#ffffff"/>
    <text x="100" y="185" text-anchor="middle" fill="#475569" font-size="11" font-family="sans-serif">QR Code</text>
  </svg>`;
}

export function aggregateTimeline(data: Pick<URLData, "clickTimeline" | "dailyClicks" | "hourlyClicks">): TimelineBucket[] {
  const dailyKeys = Object.keys(data.dailyClicks || {}).sort();
  const hourlyKeys = Object.keys(data.hourlyClicks || {}).sort();

  if (hourlyKeys.length > 0 && dailyKeys.length <= 2) {
    const cutoffMs = Date.now() - 48 * 3600 * 1000;
    const recentHourly = hourlyKeys.filter((k) => {
      const parsed = Date.parse(`${k}:00:00Z`);
      return isNaN(parsed) || parsed >= cutoffMs;
    });
    if (recentHourly.length > 0) {
      return recentHourly.slice(-16).map((k) => ({
        label: `${k.slice(11, 13)}:00`,
        count: data.hourlyClicks![k],
      }));
    }
  }

  if (dailyKeys.length > 0) {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return dailyKeys.slice(-30).map((k) => {
      const mIdx = parseInt(k.slice(5, 7), 10) - 1;
      const dayNum = k.slice(8, 10);
      const label = mIdx >= 0 && mIdx < 12 ? `${months[mIdx]} ${dayNum}` : k;
      return { label, count: data.dailyClicks![k] };
    });
  }

  const timestamps = data.clickTimeline || [];
  if (!timestamps.length) return [];

  const now = Date.now();
  const ordered: { key: string; label: string; count: number }[] = [];
  const idxMap = new Map<string, number>();

  for (const ts of [...timestamps].sort()) {
    const d = new Date(ts);
    const diff = now - d.getTime();
    let bucketKey: string;
    let label: string;
    if (diff < 86400000) {
      const h = String(d.getUTCHours()).padStart(2, "0");
      bucketKey = `h:${ts.slice(0, 13)}`;
      label = `${h}:00`;
    } else if (diff < 604800000) {
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      bucketKey = `d:${ts.slice(0, 10)}`;
      label = days[d.getUTCDay()];
    } else {
      bucketKey = `m:${ts.slice(0, 7)}`;
      label = d.toLocaleString("en", { month: "short" });
    }
    const existingIdx = idxMap.get(bucketKey);
    if (existingIdx !== undefined) {
      ordered[existingIdx].count += 1;
    } else {
      idxMap.set(bucketKey, ordered.length);
      ordered.push({ key: bucketKey, label, count: 1 });
    }
  }

  return ordered.map(({ label, count }) => ({ label, count }));
}

export async function generateAiSuggestions(
  urlStr: string,
  title?: string,
  _env?: Env
): Promise<AiSuggestResponse> {
  const url = new URL(urlStr);
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  const domainBase = host.split(".")[0];
  const pathParts = url.pathname
    .split("/")
    .filter(Boolean)
    .map((p) => p.toLowerCase().replace(/[^a-z0-9_-]/g, ""))
    .filter((p) => p.length >= 2 && p.length <= 25);

  const words: string[] = [];
  if (title) {
    const titleWords = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !["the", "and", "for", "with", "this", "that", "from"].includes(w));
    words.push(...titleWords.slice(0, 5));
  }

  const candidates: string[] = [];
  if (pathParts.length > 0) {
    const lastPart = pathParts[pathParts.length - 1];
    candidates.push(lastPart);
    if (pathParts.length >= 2) {
      candidates.push(`${pathParts[0]}-${lastPart}`.slice(0, 30));
    }
    candidates.push(`${domainBase}-${lastPart}`.slice(0, 30));
  }
  if (words.length > 0) {
    candidates.push(words.slice(0, 2).join("-"));
    candidates.push(`${words[0]}-${domainBase}`.slice(0, 30));
  }
  candidates.push(`${domainBase}-link`);
  candidates.push(`${domainBase}-go`);

  const cleanSlugs: string[] = [];
  for (const c of candidates) {
    const clean = c.toLowerCase().replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, "");
    if (clean.length >= 3 && clean.length <= 32 && !RESERVED_SLUGS.has(clean) && !cleanSlugs.includes(clean)) {
      cleanSlugs.push(clean);
    }
  }

  const tagsSet = new Set<string>();
  if (domainBase && domainBase.length >= 3) tagsSet.add(domainBase);
  for (const p of pathParts.slice(0, 3)) {
    if (p.length >= 3) tagsSet.add(p);
  }
  for (const w of words.slice(0, 3)) {
    if (w.length >= 3) tagsSet.add(w);
  }

  return {
    slugs: cleanSlugs.slice(0, 5),
    tags: Array.from(tagsSet).slice(0, 6),
    title: title || `${domainBase.toUpperCase()} Resource`,
  };
}

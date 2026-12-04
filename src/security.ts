import type { ApiKeyRecord, ApiKeyScope, Env } from "./types";

// ─── Security Constants & CSP Policies ────────────────────────────────────────

export const RESERVED_SLUGS = new Set([
  "api",
  "assets",
  "health",
  "favicon.ico",
  "robots.txt",
  ".well-known",
  "manifest.webmanifest",
  "icon.svg",
  "sw.js",
  "stats",
  "bio",
  "p",
]);

export const BIO_HANDLE_RE = /^[a-zA-Z0-9_-]{2,30}$/;
export const RESERVED_BIO_HANDLES = new Set([
  "api",
  "assets",
  "health",
  "stats",
  "bio",
  "p",
  "admin",
  "login",
  "logout",
  "robots.txt",
  "favicon.ico",
  ".well-known",
]);

export const SLUG_RE = /^[a-zA-Z0-9_-]{2,50}$/;
export const MAX_AUTH_FAILURES = 10;
export const AUTH_WINDOW_SECONDS = 300;
export const MAX_LINK_PASSWORD_ATTEMPTS = 10;
export const LINK_PASSWORD_WINDOW_SECONDS = 300;
export const PBKDF2_ITERATIONS = 100_000;
export const SESSION_COOKIE_NAME = "tl_session";
export const SESSION_TTL_SECONDS = 86_400;
export const MAX_KV_META_BYTES = 980;
export const MAX_JSON_BODY_BYTES = 131_072;
export const MAX_IMPORT_JSON_BYTES = 262_144;
export const MAX_FORM_BODY_BYTES = 4096;
export const MAX_URL_LENGTH = 4096;
export const MAX_WEBHOOK_URL_LENGTH = 1024;
export const MAX_UNIQUE_STAT_KEYS = 100;
export const WEBHOOK_SETTINGS_KEY = "settings:webhooks";

export const HTML_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'",
].join("; ");

export const HTML_UNLOCK_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
].join("; ");

export const API_CSP = "default-src 'none'; frame-ancestors 'none'";

export const PIXEL_BRIDGE_CSP = [
  "default-src 'self'",
  "script-src 'self' https://connect.facebook.net https://www.googletagmanager.com https://analytics.tiktok.com https://snap.licdn.com https://static.ads-twitter.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://www.facebook.com https://www.google-analytics.com https://analytics.google.com https://analytics.tiktok.com https://px.ads.linkedin.com https://analytics.twitter.com",
  "connect-src 'self' https://www.facebook.com https://connect.facebook.net https://www.google-analytics.com https://analytics.google.com https://analytics.tiktok.com https://px.ads.linkedin.com https://analytics.twitter.com",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
].join("; ");

export const CTA_OVERLAY_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "connect-src 'self'",
  "frame-src * https: http:",
  "object-src 'none'",
  "base-uri 'self'",
].join("; ");

// ─── Response, Origin, CORS & CSRF Helpers ────────────────────────────────────

export function isAuthRequired(env: Env): boolean {
  return Boolean(env.ADMIN_TOKEN) || env.ALLOW_PUBLIC_ADMIN !== "true";
}

export function isMisconfigured(env: Env): boolean {
  return !env.ADMIN_TOKEN && env.ALLOW_PUBLIC_ADMIN !== "true";
}

export function parseAllowedOrigins(env: Env): Set<string> {
  const set = new Set<string>();
  if (!env.ALLOWED_ORIGINS) return set;
  for (const part of env.ALLOWED_ORIGINS.split(",")) {
    const trimmed = part.trim();
    if (!trimmed || trimmed === "*") continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        set.add(parsed.origin);
      }
    } catch {}
  }
  return set;
}

export function resolveAllowedOrigin(req: Request, env: Env): { allowed: boolean; origin: string | null } {
  const origin = req.headers.get("Origin");
  if (!origin) return { allowed: true, origin: null };
  try {
    const parsedOrigin = new URL(origin).origin;
    const reqOrigin = new URL(req.url).origin;
    if (parsedOrigin === reqOrigin || parseAllowedOrigins(env).has(parsedOrigin)) {
      return { allowed: true, origin: parsedOrigin };
    }
  } catch {}
  return { allowed: false, origin };
}

export function corsHeadersFor(req: Request, env: Env): Record<string, string> {
  const headers: Record<string, string> = {
    Vary: "Origin",
  };
  const resolved = resolveAllowedOrigin(req, env);
  if (resolved.allowed && resolved.origin) {
    headers["Access-Control-Allow-Origin"] = resolved.origin;
    headers["Access-Control-Allow-Credentials"] = "true";
    headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Content-Type, X-Auth-Token, Authorization, X-API-Key";
  }
  return headers;
}

export function verifyCsrf(req: Request, env: Env): Response | null {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return null;
  }

  const originHeader = req.headers.get("Origin");
  if (originHeader) {
    const resolved = resolveAllowedOrigin(req, env);
    if (!resolved.allowed) {
      return err("Cross-origin request blocked by CSRF policy", 403);
    }
  }

  const secFetchSite = req.headers.get("Sec-Fetch-Site")?.toLowerCase();
  if (secFetchSite === "cross-site") {
    if (!originHeader || !resolveAllowedOrigin(req, env).allowed) {
      return err("Cross-site request blocked by CSRF policy", 403);
    }
  }

  return null;
}

export function json<T = unknown>(data: T, status = 200, extraHeaders: Record<string, string> = {}) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { "Content-Type": "application/json", ...extraHeaders },
  });
}

export function err(msg: string, status = 400, extraHeaders: Record<string, string> = {}) {
  return json({ error: msg }, status, extraHeaders);
}

export function applySecurityHeaders(res: Response, req: Request, env: Env): Response {
  const url = new URL(req.url);
  const headers = new Headers(res.headers);
  const contentType = (headers.get("Content-Type") || "").toLowerCase();
  const isRedirect = res.status >= 300 && res.status < 400;
  const isApi = url.pathname.startsWith("/api/");

  if ((req as any)._rateLimitHeaders) {
    for (const [k, v] of Object.entries((req as any)._rateLimitHeaders)) {
      if (!headers.has(k)) headers.set(k, v as string);
    }
  }

  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (url.protocol === "https:") {
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }

  if (isApi) {
    const cors = corsHeadersFor(req, env);
    for (const [k, v] of Object.entries(cors)) {
      if (!headers.has(k)) headers.set(k, v);
    }
    headers.set("X-Frame-Options", "DENY");
    headers.set("Referrer-Policy", "no-referrer");
    if (!headers.has("Content-Security-Policy")) {
      headers.set("Content-Security-Policy", API_CSP);
    }
    if (!headers.has("Cache-Control")) {
      headers.set("Cache-Control", "no-store");
    }
  } else if (contentType.includes("text/html")) {
    headers.set("X-Frame-Options", "DENY");
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    if (!headers.has("Content-Security-Policy")) {
      headers.set("Content-Security-Policy", HTML_CSP);
    }
  } else if (isRedirect) {
    if (!headers.has("Referrer-Policy")) {
      headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    }
    if (!headers.has("Cache-Control")) {
      headers.set("Cache-Control", "no-store");
    }
  }

  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}

export function getRequestOrigin(req: Request): string {
  const url = new URL(req.url);
  const forwardedHost = req.headers.get("X-Forwarded-Host")?.split(",")[0]?.trim();
  const host = forwardedHost || req.headers.get("Host") || url.host;
  const forwardedProto = req.headers.get("X-Forwarded-Proto")?.split(",")[0]?.trim();
  const proto = forwardedProto || (url.protocol.replace(":", "") || "https");
  return `${proto}://${host}`;
}

export function safeRedirect(
  targetUrl: string,
  status: 302 | 303,
  cacheControl?: string,
  extraHeaders?: Record<string, string>
): Response {
  let parsed: URL;
  try {
    parsed = new URL(targetUrl);
  } catch {
    return err("Invalid redirect destination", 400);
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return err("Blocked unsafe redirect scheme", 400);
  }
  return new Response(null, {
    status,
    headers: {
      Location: parsed.toString(),
      "Cache-Control": cacheControl || "no-store",
      Vary: "User-Agent",
      "Referrer-Policy": "no-referrer-when-downgrade",
      ...(extraHeaders || {}),
    },
  });
}

// ─── Cryptography, Sessions & API Key Auth ────────────────────────────────────

export async function constantTimeEqual(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const keyMaterial = new Uint8Array(32);
  crypto.getRandomValues(keyMaterial);
  const key = await crypto.subtle.importKey(
    "raw",
    keyMaterial,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const [macA, macB] = await Promise.all([
    crypto.subtle.sign("HMAC", key, enc.encode(a)),
    crypto.subtle.sign("HMAC", key, enc.encode(b)),
  ]);
  const bytesA = new Uint8Array(macA);
  const bytesB = new Uint8Array(macB);
  let diff = a.length ^ b.length;
  for (let i = 0; i < bytesA.length; i++) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}

export function bytesToHex(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, "0");
  }
  return out;
}

export function hexToBytes(hex: string): Uint8Array | null {
  if (hex.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(hex)) return null;
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    out[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return out;
}

export function bytesToBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function base64UrlToBytes(input: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(input)) return null;
  const padLen = (4 - (input.length % 4)) % 4;
  const b64 = input.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat(padLen);
  try {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      out[i] = bin.charCodeAt(i);
    }
    return out;
  } catch {
    return null;
  }
}

export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return bytesToHex(new Uint8Array(digest));
}

export async function deriveHmacKey(secret: string, purpose: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const rootKey = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const derivedRaw = await crypto.subtle.sign("HMAC", rootKey, enc.encode(`tinylink:kdf:v1:${purpose}`));
  return crypto.subtle.importKey(
    "raw",
    derivedRaw,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function computeIpHash(ip: string, env: Env): Promise<string> {
  const secret = env.IP_HASH_SECRET || env.ADMIN_TOKEN;
  if (secret) {
    const hmacKey = await deriveHmacKey(secret, "ip-privacy-hash");
    const sig = await crypto.subtle.sign("HMAC", hmacKey, new TextEncoder().encode(ip));
    return bytesToHex(new Uint8Array(sig));
  }
  return sha256Hex(`public-fallback:${ip}`);
}

export async function hashPassword(password: string): Promise<string> {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const baseKey = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const derived = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    baseKey,
    256
  );
  return `v2:${PBKDF2_ITERATIONS}:${bytesToHex(salt)}:${bytesToHex(new Uint8Array(derived))}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split(":");
  if (parts.length === 4 && parts[0] === "v2") {
    const iterations = Number(parts[1]);
    const saltHex = parts[2];
    const expectedHex = parts[3];
    if (!Number.isInteger(iterations) || iterations < 1000 || iterations > PBKDF2_ITERATIONS) {
      return false;
    }
    const salt = hexToBytes(saltHex);
    if (!salt || !expectedHex) return false;
    const baseKey = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(password),
      "PBKDF2",
      false,
      ["deriveBits"]
    );
    const derived = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
      baseKey,
      256
    );
    return constantTimeEqual(bytesToHex(new Uint8Array(derived)), expectedHex);
  }

  if (parts.length === 3 && parts[0] === "v1") {
    const [, saltHex, expectedHex] = parts;
    if (!saltHex || !expectedHex) return false;
    const computedHex = await sha256Hex(`${saltHex}:${password}`);
    return constantTimeEqual(computedHex, expectedHex);
  }

  return false;
}

export function getClientIp(req: Request): string {
  return req.headers.get("CF-Connecting-IP")?.trim() || "unknown";
}

export function parseCookies(req: Request): Record<string, string> {
  const raw = req.headers.get("Cookie");
  if (!raw) return {};
  const cookies: Record<string, string> = {};
  for (const part of raw.split(";")) {
    const eq = part.indexOf("=");
    if (eq <= 0) continue;
    const name = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    if (name) cookies[name] = val;
  }
  return cookies;
}

export function buildSessionSetCookieHeader(req: Request, value: string, maxAgeSeconds: number): string {
  const isHttps = new URL(req.url).protocol === "https:";
  const parts = [
    `${SESSION_COOKIE_NAME}=${value}`,
    "HttpOnly",
    "SameSite=Strict",
    "Path=/api",
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isHttps) {
    parts.push("Secure");
  }
  return parts.join("; ");
}

export async function mintSessionCookieValue(adminToken: string): Promise<string> {
  const nowSec = Math.floor(Date.now() / 1000);
  const expSec = nowSec + SESSION_TTL_SECONDS;
  const payload = `${nowSec}.${expSec}`;
  const hmacKey = await deriveHmacKey(adminToken, "admin-session-cookie");
  const sig = await crypto.subtle.sign("HMAC", hmacKey, new TextEncoder().encode(payload));
  return `v1.${payload}.${bytesToBase64Url(new Uint8Array(sig))}`;
}

export async function verifySessionCookie(req: Request, env: Env): Promise<boolean> {
  if (!env.ADMIN_TOKEN) return false;
  const cookies = parseCookies(req);
  const rawCookie = cookies[SESSION_COOKIE_NAME];
  if (!rawCookie) return false;
  const parts = rawCookie.split(".");
  if (parts.length !== 4 || parts[0] !== "v1") return false;
  const iatSec = Number(parts[1]);
  const expSec = Number(parts[2]);
  const sigBytes = base64UrlToBytes(parts[3]);
  if (!Number.isInteger(iatSec) || !Number.isInteger(expSec) || !sigBytes) return false;
  const nowSec = Math.floor(Date.now() / 1000);
  if (nowSec > expSec || expSec - iatSec > SESSION_TTL_SECONDS) return false;
  const hmacKey = await deriveHmacKey(env.ADMIN_TOKEN, "admin-session-cookie");
  const payload = `${iatSec}.${expSec}`;
  return crypto.subtle.verify("HMAC", hmacKey, sigBytes, new TextEncoder().encode(payload));
}

export async function readRateLimit(
  env: Env,
  rlKey: string
): Promise<{ count: number; resetAt: number } | null> {
  try {
    const raw = await env.URL_KV.get(rlKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { count?: number; resetAt?: number };
    if (typeof parsed.count === "number" && typeof parsed.resetAt === "number") {
      return { count: parsed.count, resetAt: parsed.resetAt };
    }
  } catch {}
  return null;
}

export async function recordRateLimitFailure(
  env: Env,
  rlKey: string,
  rlRecord: { count: number; resetAt: number } | null,
  windowSeconds: number
): Promise<void> {
  const now = Date.now();
  const activeWindow = rlRecord && now < rlRecord.resetAt;
  const nextCount = activeWindow ? rlRecord!.count + 1 : 1;
  const nextResetAt = activeWindow ? rlRecord!.resetAt : now + windowSeconds * 1000;
  try {
    await env.URL_KV.put(
      rlKey,
      JSON.stringify({ count: nextCount, resetAt: nextResetAt }),
      { expirationTtl: windowSeconds }
    );
  } catch {}
}

export async function extractHeaderAdminToken(req: Request, env: Env): Promise<boolean> {
  if (!env.ADMIN_TOKEN) return false;
  const authHeader = req.headers.get("Authorization");
  const bearerToken = authHeader?.match(/^Bearer\s+(.+)$/i)?.[1]?.trim();
  const token = req.headers.get("X-Auth-Token") || bearerToken;
  if (!token) return false;
  return constantTimeEqual(token, env.ADMIN_TOKEN);
}

export async function readBoundedJson<T = unknown>(
  req: Request,
  maxBytes = MAX_JSON_BODY_BYTES
): Promise<{ data?: T; error?: string; status?: number }> {
  const cl = req.headers.get("Content-Length");
  if (cl !== null) {
    const parsedLen = Number(cl);
    if (Number.isFinite(parsedLen) && parsedLen > maxBytes) {
      return { error: "Request body too large", status: 413 };
    }
  }
  let text: string;
  try {
    text = await req.text();
  } catch {
    return { error: "Unable to read request body", status: 400 };
  }
  if (new TextEncoder().encode(text).byteLength > maxBytes) {
    return { error: "Request body too large", status: 413 };
  }
  if (!text.trim()) {
    return { error: "Invalid JSON body", status: 400 };
  }
  try {
    const data = JSON.parse(text) as T;
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return { error: "JSON body must be an object", status: 400 };
    }
    return { data };
  } catch {
    return { error: "Invalid JSON body", status: 400 };
  }
}

export async function hashApiKey(token: string): Promise<string> {
  const hashBuffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token.trim()));
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function generateApiKeyToken(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `tl_live_${hex}`;
}

export function generateKeyId(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `key_${hex}`;
}

export interface ApiKeyVerificationResult {
  ok: boolean;
  apiKey?: ApiKeyRecord;
  error?: string;
  status?: number;
  rateLimitHeaders?: Record<string, string>;
}

export async function verifyApiKey(
  token: string,
  env: Env,
  ctx: ExecutionContext,
  requiredScope?: ApiKeyScope
): Promise<ApiKeyVerificationResult> {
  if (!token || !token.startsWith("tl_live_")) {
    return { ok: false, error: "Invalid API key format", status: 401 };
  }
  const keyHash = await hashApiKey(token);
  const raw = await env.URL_KV.get(`apikey:${keyHash}`);
  if (!raw) {
    return { ok: false, error: "Invalid or revoked API key", status: 401 };
  }
  let record: ApiKeyRecord;
  try {
    record = JSON.parse(raw);
  } catch {
    return { ok: false, error: "Corrupted API key record", status: 500 };
  }

  if (requiredScope && (!record.scopes || !record.scopes.includes(requiredScope))) {
    return {
      ok: false,
      error: `Forbidden: API key lacks required scope '${requiredScope}'`,
      status: 403,
    };
  }

  const limit = record.rateLimit && record.rateLimit > 0 ? record.rateLimit : 60;
  const currentMinute = Math.floor(Date.now() / 60000);
  const windowKey = `rl:key:${record.id}:${currentMinute}`;
  const currentRaw = await env.URL_KV.get(windowKey);
  const currentCount = currentRaw ? parseInt(currentRaw, 10) : 0;
  const remaining = Math.max(0, limit - currentCount - 1);
  const resetSeconds = 60 - (Math.floor(Date.now() / 1000) % 60);

  const rateLimitHeaders: Record<string, string> = {
    "X-RateLimit-Limit": String(limit),
    "X-RateLimit-Remaining": String(remaining),
    "X-RateLimit-Reset": String(resetSeconds),
  };

  if (currentCount >= limit) {
    return {
      ok: false,
      error: "Rate limit exceeded for API key",
      status: 429,
      rateLimitHeaders: {
        ...rateLimitHeaders,
        "Retry-After": String(resetSeconds),
      },
    };
  }

  ctx.waitUntil(
    (async () => {
      try {
        await env.URL_KV.put(windowKey, String(currentCount + 1), { expirationTtl: 70 });
        record.lastUsedAt = new Date().toISOString();
        await env.URL_KV.put(`apikey:${keyHash}`, JSON.stringify(record));
      } catch {}
    })()
  );

  return { ok: true, apiKey: record, rateLimitHeaders };
}

export interface AuthResult {
  ok: boolean;
  apiKey?: ApiKeyRecord;
  response?: Response;
}

export async function authenticateApiRequest(
  req: Request,
  env: Env,
  ctx: ExecutionContext,
  requiredScope?: ApiKeyScope
): Promise<AuthResult> {
  const authHeader = req.headers.get("Authorization");
  const bearerMatch = authHeader?.match(/^Bearer\s+(.+)$/i)?.[1]?.trim();
  const apiKeyCandidate = req.headers.get("X-API-Key") || (bearerMatch?.startsWith("tl_live_") ? bearerMatch : null);

  if (apiKeyCandidate) {
    const keyRes = await verifyApiKey(apiKeyCandidate, env, ctx, requiredScope);
    if (keyRes.rateLimitHeaders) {
      (req as any)._rateLimitHeaders = keyRes.rateLimitHeaders;
    }
    if (!keyRes.ok) {
      return {
        ok: false,
        response: err(keyRes.error || "Unauthorized", keyRes.status || 401, keyRes.rateLimitHeaders || {}),
      };
    }
    return { ok: true, apiKey: keyRes.apiKey };
  }

  if (isMisconfigured(env)) {
    return {
      ok: false,
      response: err(
        "Server configuration incomplete: ADMIN_TOKEN secret is not configured.",
        503
      ),
    };
  }

  if (!env.ADMIN_TOKEN) {
    return { ok: true };
  }

  const ip = getClientIp(req);
  const rlKey = `rl:${(await computeIpHash(ip, env)).slice(0, 16)}`;
  const rlRecord = await readRateLimit(env, rlKey);
  const now = Date.now();

  if (rlRecord && rlRecord.count >= MAX_AUTH_FAILURES && now < rlRecord.resetAt) {
    const retryAfter = Math.max(1, Math.ceil((rlRecord.resetAt - now) / 1000));
    return {
      ok: false,
      response: err(
        "Too many failed authentication attempts. Please try again later.",
        429,
        { "Retry-After": String(retryAfter) }
      ),
    };
  }

  const headerValid = await extractHeaderAdminToken(req, env);
  const cookieValid = headerValid ? false : await verifySessionCookie(req, env);

  if (headerValid || cookieValid) {
    if (rlRecord) {
      ctx.waitUntil(env.URL_KV.delete(rlKey));
    }
    return { ok: true };
  }

  await recordRateLimitFailure(env, rlKey, rlRecord, AUTH_WINDOW_SECONDS);
  return { ok: false, response: err("Unauthorized", 401) };
}

// ─── SSRF & Threat Shield URL Validation ──────────────────────────────────────

function parseIpv4Uint32(hostname: string): number | null {
  const parts = hostname.split(".");
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^(0|[1-9]\d{0,2})$/.test(part)) return null;
    const octet = Number(part);
    if (octet < 0 || octet > 255) return null;
    value = ((value << 8) | octet) >>> 0;
  }
  return value;
}

function isDisallowedIpv4Uint32(ip: number): boolean {
  const a = (ip >>> 24) & 0xff;
  const b = (ip >>> 16) & 0xff;
  if (a === 0) return true;
  if (a === 10) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 0 && ((ip >>> 8) & 0xff) === 0) return true;
  if (a === 192 && b === 168) return true;
  if (a === 198 && (b === 18 || b === 19)) return true;
  if (a >= 224) return true;
  return false;
}

function parseIpv6Hextets(rawHost: string): number[] | null {
  const inner = rawHost.startsWith("[") && rawHost.endsWith("]") ? rawHost.slice(1, -1) : rawHost;
  const zoneIdx = inner.indexOf("%");
  const clean = (zoneIdx >= 0 ? inner.slice(0, zoneIdx) : inner).toLowerCase();
  if (!clean.includes(":")) return null;

  const doubleColonParts = clean.split("::");
  if (doubleColonParts.length > 2) return null;

  const parseSide = (side: string, allowIpv4Tail: boolean): number[] | null => {
    if (!side) return [];
    const tokens = side.split(":");
    const out: number[] = [];
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (!tok) return null;
      if (allowIpv4Tail && i === tokens.length - 1 && tok.includes(".")) {
        const v4 = parseIpv4Uint32(tok);
        if (v4 === null) return null;
        out.push((v4 >>> 16) & 0xffff, v4 & 0xffff);
      } else {
        if (!/^[0-9a-f]{1,4}$/.test(tok)) return null;
        out.push(parseInt(tok, 16));
      }
    }
    return out;
  };

  if (doubleColonParts.length === 1) {
    const full = parseSide(doubleColonParts[0], true);
    return full && full.length === 8 ? full : null;
  }

  const left = parseSide(doubleColonParts[0], false);
  const right = parseSide(doubleColonParts[1], true);
  if (!left || !right) return null;
  const missing = 8 - (left.length + right.length);
  if (missing < 1) return null;
  return [...left, ...new Array(missing).fill(0), ...right];
}

function isDisallowedIpv6(hextets: number[]): boolean {
  const isAllZeroPrefix = (count: number) => hextets.slice(0, count).every((h) => h === 0);

  if (isAllZeroPrefix(7) && (hextets[7] === 0 || hextets[7] === 1)) return true;

  if (isAllZeroPrefix(5) && hextets[5] === 0xffff) {
    const v4 = ((hextets[6] << 16) | hextets[7]) >>> 0;
    return isDisallowedIpv4Uint32(v4);
  }

  if (hextets[0] === 0x0064 && hextets[1] === 0xff9b && hextets[2] <= 1 && isAllZeroPrefix(6) === false) {
    if (isAllZeroPrefix(4) || (hextets[1] === 0xff9b && hextets[2] === 0 && hextets[3] === 0 && hextets[4] === 0 && hextets[5] === 0)) {
      const v4 = ((hextets[6] << 16) | hextets[7]) >>> 0;
      if (isDisallowedIpv4Uint32(v4)) return true;
    }
  }

  if (hextets[0] === 0x0100 && hextets[1] === 0 && hextets[2] === 0 && hextets[3] === 0) return true;
  if ((hextets[0] & 0xfe00) === 0xfc00) return true;
  if ((hextets[0] & 0xffc0) === 0xfe80) return true;
  if ((hextets[0] & 0xff00) === 0xff00) return true;

  return false;
}

export function validateExternalUrl(
  rawUrl: string | undefined,
  reqUrl: string,
  opts: { requireHttps?: boolean; maxLength?: number } = {}
): { url?: string; error?: string } {
  const maxLength = opts.maxLength ?? MAX_URL_LENGTH;
  const url = rawUrl?.trim();
  if (!url) return { error: "Missing URL" };
  if (url.length > maxLength) {
    return { error: `URL exceeds maximum length of ${maxLength} characters` };
  }
  if (/[\u0000-\u001F\u007F]/.test(url)) {
    return { error: "URL contains invalid control characters" };
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    return { error: "Invalid URL format" };
  }

  if (opts.requireHttps) {
    if (parsedUrl.protocol !== "https:") {
      return { error: "URL must start with https://" };
    }
  } else if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    return { error: "URL must start with http:// or https://" };
  }

  if (parsedUrl.username || parsedUrl.password) {
    return { error: "URLs must not embed credentials" };
  }

  const requestHost = new URL(reqUrl).host.toLowerCase();
  const targetHost = parsedUrl.host.toLowerCase();
  const targetHostname = parsedUrl.hostname.toLowerCase().replace(/\.+$/, "");
  if (!targetHostname) {
    return { error: "Invalid URL hostname" };
  }
  if (targetHost === requestHost) {
    return { error: "Cannot shorten or route a URL pointing to this shortener host" };
  }
  if (
    targetHostname === "localhost" ||
    targetHostname.endsWith(".localhost") ||
    targetHostname.endsWith(".local") ||
    targetHostname.endsWith(".internal") ||
    targetHostname.endsWith(".arpa")
  ) {
    return { error: "Private, internal, or localhost URLs are not allowed" };
  }

  if (targetHostname.startsWith("[") && targetHostname.endsWith("]")) {
    const hextets = parseIpv6Hextets(targetHostname);
    if (!hextets || isDisallowedIpv6(hextets)) {
      return { error: "Private, loopback, or reserved IPv6 destinations are not allowed" };
    }
    return { url };
  }

  const ipv4 = parseIpv4Uint32(targetHostname);
  if (ipv4 !== null) {
    if (isDisallowedIpv4Uint32(ipv4)) {
      return { error: "Private, loopback, link-local, or reserved IPv4 destinations are not allowed" };
    }
    return { url };
  }

  if (/^(?:\d+|0x[0-9a-f]+)(?:\.(?:\d+|0x[0-9a-f]+)){0,3}$/i.test(targetHostname)) {
    return { error: "Encoded or non-standard numeric IP hosts are not allowed" };
  }

  if (!targetHostname.includes(".")) {
    return { error: "Single-label or unqualified internal hostnames are not allowed" };
  }

  return { url };
}

export function isSuspiciousThreatUrl(targetUrl: string): { threat: boolean; reason?: string } {
  try {
    const parsed = new URL(targetUrl);
    const host = parsed.hostname.toLowerCase();
    const pathname = parsed.pathname.toLowerCase();
    const full = `${host}${pathname}`;

    const highRiskPhrases = [
      "login-verify",
      "account-update",
      "secure-banking-auth",
      "paypal-verify",
      "appleid-reset",
      "microsoft-online-login",
      "crypto-airdrop-claim",
      "free-giftcard-generator",
      "banking-confirm",
      "recover-wallet-seed",
      "discord-nitro-free",
      "steam-community-trade-verify",
    ];

    for (const phrase of highRiskPhrases) {
      if (full.includes(phrase)) {
        return { threat: true, reason: `Destination URL flagged as deceptive: contains suspicious phrase '${phrase}'` };
      }
    }

    if (host.startsWith("xn--") || host.includes(".xn--")) {
      const suspiciousBrands = ["paypal", "apple", "google", "bank", "crypto", "amazon", "microsoft"];
      for (const brand of suspiciousBrands) {
        if (full.includes(brand)) {
          return { threat: true, reason: "Destination URL flagged as potential punycode brand spoofing" };
        }
      }
    }

    const parts = host.split(".");
    if (parts.length >= 4) {
      const brandSpoofs = ["paypal", "chase", "bankofamerica", "wellsfargo", "coinbase", "binance", "metamask"];
      const prefix = parts.slice(0, parts.length - 2).join(".");
      for (const brand of brandSpoofs) {
        if (prefix.includes(brand)) {
          return { threat: true, reason: `Destination URL flagged as deceptive brand spoofing for '${brand}'` };
        }
      }
    }

    const disposableTlds = [".tk", ".ml", ".ga", ".cf", ".gq", ".top", ".xyz"];
    const phishingAuthWords = ["login", "signin", "verify", "wallet", "banking", "password", "auth", "secure"];
    if (disposableTlds.some((tld) => host.endsWith(tld)) && phishingAuthWords.some((w) => full.includes(w))) {
      return { threat: true, reason: "Destination URL flagged: suspicious disposable TLD combined with credential keywords" };
    }

    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) && phishingAuthWords.some((w) => pathname.includes(w))) {
      return { threat: true, reason: "Destination URL flagged: raw IP host serving authentication/credential path" };
    }

    return { threat: false };
  } catch {
    return { threat: false };
  }
}

export function validateDestinationUrl(rawUrl: string | undefined, reqUrl: string): { url?: string; error?: string } {
  if (!rawUrl || !rawUrl.trim()) return { error: "Missing 'url' field" };
  const res = validateExternalUrl(rawUrl, reqUrl, { requireHttps: false, maxLength: MAX_URL_LENGTH });
  if (res.error || !res.url) return res;

  const threat = isSuspiciousThreatUrl(res.url);
  if (threat.threat) {
    return { error: threat.reason || "Destination URL flagged as potentially malicious or deceptive" };
  }
  return res;
}

import { describe, expect, it } from "vitest";
import worker from "../src/index";
import type { Env } from "../src/types";

interface StoredEntry {
  value: string;
  metadata?: unknown;
  expiresAt?: number;
}

class MockKVNamespace {
  public store = new Map<string, StoredEntry>();

  private getValid(key: string): StoredEntry | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry;
  }

  async get(key: string): Promise<string | null> {
    const entry = this.getValid(key);
    return entry ? entry.value : null;
  }

  async put(
    key: string,
    value: string,
    options?: { metadata?: unknown; expirationTtl?: number }
  ): Promise<void> {
    if (options?.metadata !== undefined) {
      const metaBytes = new TextEncoder().encode(JSON.stringify(options.metadata)).length;
      if (metaBytes > 1024) {
        throw new Error(`KV metadata size ${metaBytes} exceeded 1024 byte limit`);
      }
    }
    const expiresAt = options?.expirationTtl
      ? Date.now() + options.expirationTtl * 1000
      : undefined;
    this.store.set(key, { value, metadata: options?.metadata, expiresAt });
  }

  async delete(key: string): Promise<void> {
    this.store.delete(key);
  }

  async list(options?: { prefix?: string; cursor?: string; limit?: number }) {
    const prefix = options?.prefix || "";
    const keys = Array.from(this.store.keys())
      .filter((k) => {
        if (!k.startsWith(prefix)) return false;
        return this.getValid(k) !== null;
      })
      .sort();

    const startIdx = options?.cursor ? parseInt(options.cursor, 10) : 0;
    const pageSize = options?.limit ?? 5; // Small page size to always exercise cursor pagination
    const slice = keys.slice(startIdx, startIdx + pageSize);
    const nextIdx = startIdx + slice.length;
    const list_complete = nextIdx >= keys.length;

    return {
      keys: slice.map((name) => ({
        name,
        metadata: this.store.get(name)?.metadata,
      })),
      list_complete,
      cursor: list_complete ? "" : String(nextIdx),
    };
  }
}

function makeCtx(): { ctx: ExecutionContext; flush: () => Promise<void> } {
  const pending: Promise<unknown>[] = [];
  const ctx = {
    waitUntil(p: Promise<unknown>) {
      pending.push(p);
    },
    passThroughOnException() {},
  } as unknown as ExecutionContext;
  return {
    ctx,
    flush: async () => {
      await Promise.all(pending.splice(0, pending.length));
    },
  };
}

function makeEnv(overrides?: string | Partial<Env>): Env {
  const base: Env = {
    URL_KV: new MockKVNamespace() as unknown as KVNamespace,
    ADMIN_TOKEN: "test-secret-token",
  };
  if (typeof overrides === "string") {
    return { ...base, ADMIN_TOKEN: overrides };
  }
  if (overrides) {
    return { ...base, ...overrides };
  }
  return base;
}

function makeRequest(
  path: string,
  init: RequestInit & { cf?: { country?: string } } = {}
): Request {
  const req = new Request(`https://tl.example.com${path}`, init);
  if (init.cf) {
    Object.defineProperty(req, "cf", { value: init.cf });
  }
  return req;
}

describe("TinyLink Worker", () => {
  it("serves PWA assets, service worker, robots, and health", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();

    const health = await worker.fetch!(makeRequest("/api/health"), env, ctx);
    expect(health.status).toBe(200);
    expect(await health.json()).toEqual({
      ok: true,
      authRequired: true,
      service: "tinylink",
    });

    const sw = await worker.fetch!(makeRequest("/sw.js"), env, ctx);
    expect(sw.status).toBe(200);
    expect(sw.headers.get("Content-Type")).toContain("javascript");
    const swText = await sw.text();
    expect(swText).toContain("tinylink-shell-v4");

    const manifest = await worker.fetch!(makeRequest("/manifest.webmanifest"), env, ctx);
    expect(manifest.status).toBe(200);
    const manifestJson = (await manifest.json()) as { share_target: { enctype: string } };
    expect(manifestJson.share_target.enctype).toBe("application/x-www-form-urlencoded");
  });

  it("enforces reserved slugs, labels/tags, dedupe, and huge UTM URL KV metadata safety", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    for (const slug of ["stats", "sw.js", "api", "assets"]) {
      const bad = await worker.fetch!(
        makeRequest("/api/shorten", {
          method: "POST",
          headers,
          body: JSON.stringify({ url: "https://example.com", custom: slug }),
        }),
        env,
        ctx
      );
      expect(bad.status).toBe(400);
      expect((await bad.json() as { error: string }).error).toContain("reserved");
    }

    const hugeUrl = "https://example.com/path?" + "utm_param=".padEnd(1100, "x");
    const createRes = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: hugeUrl,
          custom: "campaign1",
          label: "Campaign Link",
          tags: ["Marketing", "Q4", "marketing", "bad tag!"],
        }),
      }),
      env,
      ctx
    );
    expect(createRes.status).toBe(200);
    const created = (await createRes.json()) as { label: string; tags: string[] };
    expect(created.label).toBe("Campaign Link");
    expect(created.tags).toEqual(["marketing", "q4", "badtag"]);

    // Dedupe option returns existing active slug
    const dedupeRes = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({ url: hugeUrl, dedupe: true }),
      }),
      env,
      ctx
    );
    const deduped = (await dedupeRes.json()) as { slug: string; deduplicated: boolean };
    expect(deduped.slug).toBe("campaign1");
    expect(deduped.deduplicated).toBe(true);

    // Cursor-paginated list picks up huge-URL fallback entries cleanly
    const listRes = await worker.fetch!(
      makeRequest("/api/list", { headers: { "X-Auth-Token": "test-secret-token" } }),
      env,
      ctx
    );
    const listJson = (await listRes.json()) as { urls: { slug: string; label: string }[] };
    expect(listJson.urls.length).toBe(1);
    expect(listJson.urls[0].slug).toBe("campaign1");
    expect(listJson.urls[0].label).toBe("Campaign Link");
  });

  it("enforces burn-after-read maxClicks and shields against preview bots", async () => {
    const env = makeEnv();
    const { ctx, flush } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://example.org/secret-invite",
          custom: "once",
          maxClicks: 1,
          ogTitle: "Private Invite",
          ogDescription: "Open once",
        }),
      }),
      env,
      ctx
    );

    // WhatsApp/Slack unfurl bot should get OG preview HTML without burning the link
    const botHit = await worker.fetch!(
      makeRequest("/once", {
        headers: { "User-Agent": "WhatsApp/2.23.20 A" },
      }),
      env,
      ctx
    );
    expect(botHit.status).toBe(200);
    const botHtml = await botHit.text();
    expect(botHtml).toContain("Private Invite");
    await flush();

    // Real user click consumes the 1 allowed click and redirects
    const firstHuman = await worker.fetch!(
      makeRequest("/once", {
        headers: { "User-Agent": "Mozilla/5.0", Referer: "https://news.ycombinator.com/item" },
        cf: { country: "IN" },
      }),
      env,
      ctx
    );
    expect(firstHuman.status).toBe(302);
    expect(firstHuman.headers.get("Location")).toBe("https://example.org/secret-invite");

    // Second click gets 410 Click Limit Reached
    const secondHuman = await worker.fetch!(
      makeRequest("/once", { headers: { "User-Agent": "Mozilla/5.0" } }),
      env,
      ctx
    );
    expect(secondHuman.status).toBe(410);
    expect(await secondHuman.text()).toContain("Link Limit Reached");

    const analyticsRes = await worker.fetch!(
      makeRequest("/api/analytics/once", { headers: { "X-Auth-Token": "test-secret-token" } }),
      env,
      ctx
    );
    const analytics = (await analyticsRes.json()) as {
      clicks: number;
      botClicks: number;
      countries: Record<string, number>;
      referrers: Record<string, number>;
      isExhausted: boolean;
    };
    expect(analytics.clicks).toBe(1);
    expect(analytics.botClicks).toBe(1);
    expect(analytics.countries.IN).toBe(1);
    expect(analytics.referrers["news.ycombinator.com"]).toBe(1);
    expect(analytics.isExhausted).toBe(true);
  });

  it("supports password-protected links, unlock form, and public stats masking", async () => {
    const env = makeEnv();
    const { ctx, flush } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://secret.example.com/doc",
          custom: "vault-doc",
          password: "open-sesame",
          publicStats: true,
        }),
      }),
      env,
      ctx
    );

    // GET renders password prompt rather than redirecting
    const gate = await worker.fetch!(makeRequest("/vault-doc"), env, ctx);
    expect(gate.status).toBe(200);
    expect(await gate.text()).toContain("Protected Link");

    // Wrong password returns 401
    const wrong = await worker.fetch!(
      makeRequest("/vault-doc", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "password=nope",
      }),
      env,
      ctx
    );
    expect(wrong.status).toBe(401);
    expect(await wrong.text()).toContain("Incorrect password");

    // Right password returns 303 redirect and tracks click
    const right = await worker.fetch!(
      makeRequest("/vault-doc", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "password=open-sesame",
        cf: { country: "US" },
      }),
      env,
      ctx
    );
    expect(right.status).toBe(303);
    expect(right.headers.get("Location")).toBe("https://secret.example.com/doc");
    await flush();

    // Public stats page hides protected destination URL while showing telemetry
    const statsRes = await worker.fetch!(makeRequest("/stats/vault-doc"), env, ctx);
    expect(statsRes.status).toBe(200);
    const statsHtml = await statsRes.text();
    expect(statsHtml).toContain("Protected destination");
    expect(statsHtml).not.toContain("https://secret.example.com/doc");

    // Clear password via PUT unlocks direct 302 redirect
    await worker.fetch!(
      makeRequest("/api/urls/vault-doc", {
        method: "PUT",
        headers,
        body: JSON.stringify({ clearPassword: true }),
      }),
      env,
      ctx
    );
    const direct = await worker.fetch!(makeRequest("/vault-doc"), env, ctx);
    expect(direct.status).toBe(302);
  });

  it("serves external static scripts cleanly with strict non-inline CSP", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://example.org/script-check",
          custom: "script-doc",
          password: "secret",
          publicStats: true,
        }),
      }),
      env,
      ctx
    );

    const pages = [
      await worker.fetch!(makeRequest("/"), env, ctx),
      await worker.fetch!(makeRequest("/script-doc"), env, ctx),
      await worker.fetch!(makeRequest("/stats/script-doc"), env, ctx),
    ];

    for (const res of pages) {
      expect(res.status).toBe(200);
      const csp = res.headers.get("Content-Security-Policy") || "";
      expect(csp).toMatch(/(?:^|;\s*)script-src 'self'(?:;|$)/);
      const html = await res.text();
      const matches = Array.from(html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi));
      for (const m of matches) {
        expect(m[1].trim()).toBe("");
      }
    }

    for (const assetPath of ["/assets/theme.js", "/assets/app.js", "/assets/unlock.js"]) {
      const assetRes = await worker.fetch!(makeRequest(assetPath), env, ctx);
      expect(assetRes.status).toBe(200);
      expect(assetRes.headers.get("Content-Type")).toContain("javascript");
      const jsBody = await assetRes.text();
      expect(jsBody.length).toBeGreaterThan(20);
      expect(() => new Function(jsBody)).not.toThrow();
    }
  });

  it("updates link metadata via PUT and gates /stats/:slug by publicStats", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://example.org/initial",
          custom: "editable",
        }),
      }),
      env,
      ctx
    );

    const privateStats = await worker.fetch!(makeRequest("/stats/editable"), env, ctx);
    expect(privateStats.status).toBe(404);

    const putRes = await worker.fetch!(
      makeRequest("/api/urls/editable", {
        method: "PUT",
        headers,
        body: JSON.stringify({
          url: "https://example.org/updated",
          label: "Updated Note",
          tags: "ops, release",
          maxClicks: 25,
          ogTitle: "Release Notes",
          ogDescription: "v3 changelog",
          publicStats: true,
        }),
      }),
      env,
      ctx
    );
    expect(putRes.status).toBe(200);

    const analyticsRes = await worker.fetch!(
      makeRequest("/api/analytics/editable", { headers }),
      env,
      ctx
    );
    const analytics = (await analyticsRes.json()) as {
      originalUrl: string;
      label: string;
      tags: string[];
      maxClicks: number;
      ogTitle: string;
      ogDescription: string;
      publicStats: boolean;
    };
    expect(analytics.originalUrl).toBe("https://example.org/updated");
    expect(analytics.label).toBe("Updated Note");
    expect(analytics.tags).toEqual(["ops", "release"]);
    expect(analytics.maxClicks).toBe(25);
    expect(analytics.ogTitle).toBe("Release Notes");
    expect(analytics.ogDescription).toBe("v3 changelog");
    expect(analytics.publicStats).toBe(true);

    const publicStats = await worker.fetch!(makeRequest("/stats/editable"), env, ctx);
    expect(publicStats.status).toBe(200);
    expect(await publicStats.text()).toContain("Updated Note");
  });

  it("rate limits repeated failed admin auth attempts with 429", async () => {
    const env = makeEnv("real-secret");
    const { ctx } = makeCtx();

    for (let i = 0; i < 10; i++) {
      const res = await worker.fetch!(
        makeRequest("/api/list", {
          headers: { "X-Auth-Token": "wrong", "CF-Connecting-IP": "203.0.113.99" },
        }),
        env,
        ctx
      );
      expect(res.status).toBe(401);
    }

    // 11th request from same IP hits 429 even if wrong/right before window expires
    const locked = await worker.fetch!(
      makeRequest("/api/list", {
        headers: { "X-Auth-Token": "wrong", "CF-Connecting-IP": "203.0.113.99" },
      }),
      env,
      ctx
    );
    expect(locked.status).toBe(429);
    expect(locked.headers.get("Retry-After")).toBeTruthy();

    // Different IP still authenticates normally
    const ok = await worker.fetch!(
      makeRequest("/api/list", {
        headers: { "X-Auth-Token": "real-secret", "CF-Connecting-IP": "203.0.113.100" },
      }),
      env,
      ctx
    );
    expect(ok.status).toBe(200);
  });

  it("supports JSON import (skip/overwrite) and bulk delete", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    const imp1 = await worker.fetch!(
      makeRequest("/api/import", {
        method: "POST",
        headers,
        body: JSON.stringify({
          mode: "skip",
          links: [
            { slug: "a1", originalUrl: "https://example.com/1", tags: ["one"], clicks: 4 },
            { slug: "a2", originalUrl: "https://example.com/2" },
            { slug: "api", originalUrl: "https://example.com/bad-slug" },
            { slug: "local", originalUrl: "http://localhost:3000" },
          ],
        }),
      }),
      env,
      ctx
    );
    expect(imp1.status).toBe(200);
    const imp1Json = (await imp1.json()) as { imported: number; skipped: number; errors: string[] };
    expect(imp1Json.imported).toBe(2);
    expect(imp1Json.skipped).toBe(0);
    expect(imp1Json.errors.length).toBe(2);

    // Skip mode skips existing 'a1'
    const imp2 = await worker.fetch!(
      makeRequest("/api/import", {
        method: "POST",
        headers,
        body: JSON.stringify({
          mode: "skip",
          links: [{ slug: "a1", originalUrl: "https://example.com/new" }],
        }),
      }),
      env,
      ctx
    );
    const imp2Json = (await imp2.json()) as { imported: number; skipped: number };
    expect(imp2Json.imported).toBe(0);
    expect(imp2Json.skipped).toBe(1);

    // Bulk delete removes a1 and a2
    const bulkDel = await worker.fetch!(
      makeRequest("/api/bulk-delete", {
        method: "POST",
        headers,
        body: JSON.stringify({ slugs: ["a1", "a2"] }),
      }),
      env,
      ctx
    );
    expect(bulkDel.status).toBe(200);
    expect((await bulkDel.json()) as { count: number }).toEqual({
      deleted: ["a1", "a2"],
      count: 2,
    });
  });

  it("supports smart routing: geotargeting and device targeting overrides", async () => {
    const env = makeEnv();
    const { ctx, flush } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    const res = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://example.com/default",
          custom: "smart-link",
          geoRoutes: {
            IN: "https://example.com/india",
            GB: "https://example.com/uk",
          },
          deviceRoutes: {
            ios: "https://apps.apple.com/app/tinylink",
            android: "https://play.google.com/store/apps/tinylink",
          },
        }),
      }),
      env,
      ctx
    );
    expect(res.status).toBe(200);

    // 1. Visitor with iOS user agent -> routed to iOS target
    const iosHit = await worker.fetch!(
      makeRequest("/smart-link", {
        headers: { "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)" },
      }),
      env,
      ctx
    );
    expect(iosHit.status).toBe(302);
    expect(iosHit.headers.get("Location")?.replace(/\/$/, "")).toBe("https://apps.apple.com/app/tinylink");

    // 2. Visitor with Android user agent -> routed to Android target
    const androidHit = await worker.fetch!(
      makeRequest("/smart-link", {
        headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 13; Pixel 7)" },
      }),
      env,
      ctx
    );
    expect(androidHit.status).toBe(302);
    expect(androidHit.headers.get("Location")?.replace(/\/$/, "")).toBe("https://play.google.com/store/apps/tinylink");

    // 3. Desktop visitor from India -> routed to India geo target
    const indiaHit = await worker.fetch!(
      makeRequest("/smart-link", {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" },
        cf: { country: "IN" },
      }),
      env,
      ctx
    );
    expect(indiaHit.status).toBe(302);
    expect(indiaHit.headers.get("Location")?.replace(/\/$/, "")).toBe("https://example.com/india");

    // 4. Desktop visitor from US -> falls back to default originalUrl
    const usHit = await worker.fetch!(
      makeRequest("/smart-link", {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" },
        cf: { country: "US" },
      }),
      env,
      ctx
    );
    expect(usHit.status).toBe(302);
    expect(usHit.headers.get("Location")?.replace(/\/$/, "")).toBe("https://example.com/default");

    await flush();
  });

  it("handles activation schedules: pending links render 425 page or redirect to fallbackUrl", async () => {
    const env = makeEnv();
    const { ctx, flush } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    const futureDate = new Date(Date.now() + 24 * 3600 * 1000).toISOString();

    // 1. Scheduled link without fallback -> renders HTTP 425 Not Active Yet page
    await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://example.com/secret-launch",
          custom: "future-launch",
          startsAt: futureDate,
        }),
      }),
      env,
      ctx
    );

    const hitPending = await worker.fetch!(makeRequest("/future-launch"), env, ctx);
    expect(hitPending.status).toBe(425);
    const html425 = await hitPending.text();
    expect(html425).toContain("425 · Not Active Yet");
    expect(html425).toContain("scheduled to activate");

    // 2. Scheduled link with fallbackUrl -> redirects to fallbackUrl
    await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://example.com/secret-launch",
          custom: "future-with-fallback",
          startsAt: futureDate,
          fallbackUrl: "https://example.com/coming-soon",
        }),
      }),
      env,
      ctx
    );

    const hitFallback = await worker.fetch!(makeRequest("/future-with-fallback"), env, ctx);
    expect(hitFallback.status).toBe(302);
    expect(hitFallback.headers.get("Location")?.replace(/\/$/, "")).toBe("https://example.com/coming-soon");

    // 3. Updating schedule via PUT /api/urls/:slug
    const updateRes = await worker.fetch!(
      makeRequest("/api/urls/future-launch", {
        method: "PUT",
        headers,
        body: JSON.stringify({
          startsAt: null, // activate immediately
        }),
      }),
      env,
      ctx
    );
    expect(updateRes.status).toBe(200);

    const hitNowActive = await worker.fetch!(makeRequest("/future-launch"), env, ctx);
    expect(hitNowActive.status).toBe(302);
    expect(hitNowActive.headers.get("Location")?.replace(/\/$/, "")).toBe("https://example.com/secret-launch");

    await flush();
  });

  it("manages webhook configurations, tests connectivity, and fires events", async () => {
    const env = makeEnv();
    const { ctx, flush } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    // Initially no webhook configured
    const getInitial = await worker.fetch!(makeRequest("/api/settings/webhooks", { headers }), env, ctx);
    expect(getInitial.status).toBe(200);
    expect((await getInitial.json()) as { config: unknown }).toEqual({ config: null });

    // Save webhook config
    const saveRes = await worker.fetch!(
      makeRequest("/api/settings/webhooks", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://webhook.site/test-endpoint",
          secret: "super-secret-hmac-key",
          events: { onClicked: true, onLimitReached: true, onExpired: true },
          enabled: true,
        }),
      }),
      env,
      ctx
    );
    expect(saveRes.status).toBe(200);
    const saveJson = (await saveRes.json()) as {
      ok: boolean;
      config: { url: string; enabled: boolean; hasSecret: boolean; secret?: string };
    };
    expect(saveJson.ok).toBe(true);
    expect(saveJson.config.url).toBe("https://webhook.site/test-endpoint");
    expect(saveJson.config.enabled).toBe(true);
    expect(saveJson.config.hasSecret).toBe(true);
    expect(saveJson.config.secret).toBeUndefined();

    const getMasked = await worker.fetch!(makeRequest("/api/settings/webhooks", { headers }), env, ctx);
    const maskedJson = (await getMasked.json()) as { config: { hasSecret: boolean; secret?: string } };
    expect(maskedJson.config.hasSecret).toBe(true);
    expect(maskedJson.config.secret).toBeUndefined();

    // Preserves secret when omitted, and clears secret when clearSecret is true
    const keepRes = await worker.fetch!(
      makeRequest("/api/settings/webhooks", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://webhook.site/test-endpoint",
          events: { onClicked: true, onLimitReached: true, onExpired: true },
          enabled: true,
        }),
      }),
      env,
      ctx
    );
    expect((await keepRes.json() as { config: { hasSecret: boolean } }).config.hasSecret).toBe(true);

    // Mock global fetch to test webhook dispatch
    const originalFetch = globalThis.fetch;
    const dispatchedRequests: { url: string; headers: Record<string, string>; body: string; redirect?: string }[] = [];

    globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const urlStr = typeof input === "string" ? input : (input as Request).url;
      if (urlStr.includes("webhook.site") || urlStr.includes("evil-discord.com")) {
        const bodyStr = typeof init?.body === "string" ? init.body : "";
        const hdrObj: Record<string, string> = {};
        if (init?.headers) {
          const h = new Headers(init.headers as HeadersInit);
          h.forEach((v, k) => {
            hdrObj[k] = v;
          });
        }
        dispatchedRequests.push({ url: urlStr, headers: hdrObj, body: bodyStr, redirect: init?.redirect });
        if (urlStr.includes("redirect-trap")) {
          return new Response(null, { status: 302, statusText: "Found" });
        }
        return new Response(JSON.stringify({ ok: true }), { status: 200, statusText: "OK" });
      }
      return originalFetch(input, init);
    };

    try {
      // Test ping using saved webhook & saved secret
      const pingRes = await worker.fetch!(
        makeRequest("/api/settings/webhooks/test", { method: "POST", headers }),
        env,
        ctx
      );
      expect(pingRes.status).toBe(200);
      const pingJson = (await pingRes.json()) as { ok: boolean; status: number };
      expect(pingJson.ok).toBe(true);
      expect(dispatchedRequests.length).toBe(1);
      expect(dispatchedRequests[0].redirect).toBe("manual");
      expect(dispatchedRequests[0].headers["x-tinylink-event"]).toBe("test.ping");
      expect(dispatchedRequests[0].headers["x-tinylink-signature"]).toMatch(/^sha256=[0-9a-f]{64}$/);

      // Ad-hoc test URL must NOT leak the previously stored secret, and spoofed host does not get Discord format
      await worker.fetch!(
        makeRequest("/api/settings/webhooks/test", {
          method: "POST",
          headers,
          body: JSON.stringify({ url: "https://evil-discord.com/api/webhooks/123" }),
        }),
        env,
        ctx
      );
      expect(dispatchedRequests.length).toBe(2);
      expect(dispatchedRequests[1].headers["x-tinylink-event"]).toBe("test.ping");
      expect(dispatchedRequests[1].headers["x-tinylink-signature"]).toBeUndefined();

      // Redirect response from webhook endpoint is rejected
      const redirRes = await worker.fetch!(
        makeRequest("/api/settings/webhooks/test", {
          method: "POST",
          headers,
          body: JSON.stringify({ url: "https://webhook.site/redirect-trap" }),
        }),
        env,
        ctx
      );
      const redirJson = (await redirRes.json()) as { ok: boolean; statusText: string };
      expect(redirJson.ok).toBe(false);
      expect(redirJson.statusText).toBe("Redirect Blocked");

      // Shorten link and click it to trigger link.clicked webhook
      await worker.fetch!(
        makeRequest("/api/shorten", {
          method: "POST",
          headers,
          body: JSON.stringify({
            url: "https://example.com/webhook-tracked",
            custom: "hook-test",
          }),
        }),
        env,
        ctx
      );

      await worker.fetch!(
        makeRequest("/hook-test", {
          headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)", Referer: "https://twitter.com" },
          cf: { country: "DE" },
        }),
        env,
        ctx
      );

      await flush();

      expect(dispatchedRequests.length).toBe(4);
      expect(dispatchedRequests[3].headers["x-tinylink-event"]).toBe("link.clicked");
      const clickedPayload = JSON.parse(dispatchedRequests[3].body);
      expect(clickedPayload.link.slug).toBe("hook-test");
      expect(clickedPayload.visitor.country).toBe("DE");
      expect(clickedPayload.visitor.referrer).toBe("twitter.com");

      // Clear secret explicitly
      const clearRes = await worker.fetch!(
        makeRequest("/api/settings/webhooks", {
          method: "POST",
          headers,
          body: JSON.stringify({
            url: "https://webhook.site/test-endpoint",
            clearSecret: true,
            enabled: true,
          }),
        }),
        env,
        ctx
      );
      expect((await clearRes.json() as { config: { hasSecret: boolean } }).config.hasSecret).toBe(false);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("enforces fail-closed auth, cookie sessions, removes ?token=, and prevents cross-site CSRF", async () => {
    const envUnset = makeEnv({ ADMIN_TOKEN: undefined });
    const { ctx } = makeCtx();

    // Fail closed when ADMIN_TOKEN is unset without ALLOW_PUBLIC_ADMIN=true
    const lockedRes = await worker.fetch!(makeRequest("/api/list"), envUnset, ctx);
    expect(lockedRes.status).toBe(503);

    const sessionUnset = await worker.fetch!(makeRequest("/api/auth/session"), envUnset, ctx);
    expect(sessionUnset.status).toBe(503);

    // Explicit opt-in public admin mode works when enabled
    const envPublic = makeEnv({ ADMIN_TOKEN: undefined, ALLOW_PUBLIC_ADMIN: "true" });
    const publicList = await worker.fetch!(makeRequest("/api/list"), envPublic, ctx);
    expect(publicList.status).toBe(200);

    // Query parameter ?token= is rejected
    const env = makeEnv();
    const qsAuth = await worker.fetch!(makeRequest("/api/list?token=test-secret-token"), env, ctx);
    expect(qsAuth.status).toBe(401);

    // GET /api/auth/session without credentials does not fail-limit or authenticate
    const noSess = await worker.fetch!(makeRequest("/api/auth/session"), env, ctx);
    expect(noSess.status).toBe(200);
    expect(await noSess.json()).toEqual({ authRequired: true, authenticated: false, configured: true });

    // POST /api/auth/login mints HttpOnly SameSite=Strict Secure cookie
    const badLogin = await worker.fetch!(
      makeRequest("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: "wrong" }),
      }),
      env,
      ctx
    );
    expect(badLogin.status).toBe(401);

    const goodLogin = await worker.fetch!(
      makeRequest("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: "https://tl.example.com" },
        body: JSON.stringify({ token: "test-secret-token" }),
      }),
      env,
      ctx
    );
    expect(goodLogin.status).toBe(200);
    const setCookie = goodLogin.headers.get("Set-Cookie") || "";
    expect(setCookie).toContain("tl_session=v1.");
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie).toContain("SameSite=Strict");
    expect(setCookie).toContain("Path=/api");
    expect(setCookie).toContain("Secure");

    const cookiePair = setCookie.split(";")[0];

    // Cookie grants access to /api/auth/session and protected routes
    const authedSess = await worker.fetch!(
      makeRequest("/api/auth/session", { headers: { Cookie: cookiePair } }),
      env,
      ctx
    );
    expect(await authedSess.json()).toEqual({ authRequired: true, authenticated: true, configured: true });

    const authedList = await worker.fetch!(
      makeRequest("/api/list", { headers: { Cookie: cookiePair } }),
      env,
      ctx
    );
    expect(authedList.status).toBe(200);

    // Tampered signature rejected
    const forgedCookie = cookiePair.slice(0, -2) + (cookiePair.endsWith("AA") ? "BB" : "AA");
    const forgedRes = await worker.fetch!(
      makeRequest("/api/list", { headers: { Cookie: forgedCookie } }),
      env,
      ctx
    );
    expect(forgedRes.status).toBe(401);

    // Cross-origin CSRF blocked even with valid cookie
    const csrfOriginBlock = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: cookiePair,
          Origin: "https://evil.example",
        },
        body: JSON.stringify({ url: "https://example.org" }),
      }),
      env,
      ctx
    );
    expect(csrfOriginBlock.status).toBe(403);

    const csrfFetchSiteBlock = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: cookiePair,
          "Sec-Fetch-Site": "cross-site",
        },
        body: JSON.stringify({ url: "https://example.org" }),
      }),
      env,
      ctx
    );
    expect(csrfFetchSiteBlock.status).toBe(403);

    // CORS omits wildcard and rejects unknown Origin preflights
    const healthRes = await worker.fetch!(makeRequest("/api/health"), env, ctx);
    expect(healthRes.headers.get("Access-Control-Allow-Origin")).toBeNull();

    const evilOptions = await worker.fetch!(
      makeRequest("/api/shorten", { method: "OPTIONS", headers: { Origin: "https://evil.example" } }),
      env,
      ctx
    );
    expect(evilOptions.status).toBe(403);
    expect(evilOptions.headers.get("Access-Control-Allow-Origin")).toBeNull();

    const sameOptions = await worker.fetch!(
      makeRequest("/api/shorten", { method: "OPTIONS", headers: { Origin: "https://tl.example.com" } }),
      env,
      ctx
    );
    expect(sameOptions.status).toBe(204);
    expect(sameOptions.headers.get("Access-Control-Allow-Origin")).toBe("https://tl.example.com");

    // Forged X-Forwarded-For does not bypass CF-Connecting-IP rate-limit bucket
    for (let i = 0; i < 10; i++) {
      await worker.fetch!(
        makeRequest("/api/list", {
          headers: { "CF-Connecting-IP": "198.51.100.77", "X-Forwarded-For": `10.0.0.${i}`, "X-Auth-Token": "bad" },
        }),
        env,
        ctx
      );
    }
    const blockedIp = await worker.fetch!(
      makeRequest("/api/list", {
        headers: { "CF-Connecting-IP": "198.51.100.77", "X-Forwarded-For": "203.0.113.99", "X-Auth-Token": "bad" },
      }),
      env,
      ctx
    );
    expect(blockedIp.status).toBe(429);

    // Logout expires session cookie
    const logoutRes = await worker.fetch!(
      makeRequest("/api/auth/logout", { method: "POST", headers: { Cookie: cookiePair } }),
      env,
      ctx
    );
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.headers.get("Set-Cookie")).toContain("Max-Age=0");
  });

  it("blocks SSRF targets, credentials in URLs, private IPs, oversized bodies, and invalid slugs", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    const badUrls = [
      "http://127.0.0.1/admin",
      "http://localhost:8787/",
      "http://169.254.169.254/latest/meta-data/",
      "http://10.0.0.1/internal",
      "http://172.16.0.10/db",
      "http://192.168.1.1/router",
      "http://100.64.0.1/cgnat",
      "http://[::1]/",
      "http://[::ffff:127.0.0.1]/",
      "http://[fd00:ec2::254]/latest/meta-data/",
      "http://0x7f000001/",
      "http://2130706433/",
      "http://metadata/",
      "https://user:pass@example.com/",
      "https://tl.example.com/self-loop",
      "javascript:alert(1)",
      `https://example.com/${"a".repeat(4100)}`,
    ];

    for (const badUrl of badUrls) {
      const res = await worker.fetch!(
        makeRequest("/api/shorten", {
          method: "POST",
          headers,
          body: JSON.stringify({ url: badUrl }),
        }),
        env,
        ctx
      );
      expect(res.status, `Expected 400 for URL: ${badUrl}`).toBe(400);
    }

    // Also validate webhook URLs block insecure HTTP and metadata endpoints
    for (const badWebhook of ["http://webhook.site/plain", "https://169.254.169.254/hook", "https://[::1]/hook"]) {
      const res = await worker.fetch!(
        makeRequest("/api/settings/webhooks", {
          method: "POST",
          headers,
          body: JSON.stringify({ url: badWebhook, enabled: true }),
        }),
        env,
        ctx
      );
      expect(res.status, `Expected 400 for webhook: ${badWebhook}`).toBe(400);
    }

    // Body size limit returns 413
    const hugeRes = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({ url: "https://example.org", label: "x".repeat(140_000) }),
      }),
      env,
      ctx
    );
    expect(hugeRes.status).toBe(413);

    // Invalid slugs rejected cleanly before KV lookup
    const badDelete = await worker.fetch!(
      makeRequest("/api/urls/settings:webhooks", { method: "DELETE", headers }),
      env,
      ctx
    );
    expect(badDelete.status).toBe(400);
  });

  it("uses PBKDF2 v2 hashing, upgrades legacy v1 hashes, rate limits unlock attempts, and bounds analytics keys", async () => {
    const env = makeEnv();
    const { ctx, flush } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    // 1. Newly created password link uses v2:100000: PBKDF2 hash
    await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({ url: "https://example.org/v2-doc", custom: "v2-lock", password: "correct-horse" }),
      }),
      env,
      ctx
    );
    const storedV2 = JSON.parse((await env.URL_KV.get("u:v2-lock")) || "{}") as { passwordHash: string };
    expect(storedV2.passwordHash).toMatch(/^v2:100000:[0-9a-f]{32}:[0-9a-f]{64}$/);

    // 2. Repeated wrong passwords lock out with 429 on attempt 11
    for (let i = 0; i < 10; i++) {
      const fail = await worker.fetch!(
        makeRequest("/v2-lock", {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            "CF-Connecting-IP": "198.51.100.44",
          },
          body: "password=wrong",
        }),
        env,
        ctx
      );
      expect(fail.status).toBe(401);
    }

    const lockedOut = await worker.fetch!(
      makeRequest("/v2-lock", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "CF-Connecting-IP": "198.51.100.44",
        },
        body: "password=correct-horse",
      }),
      env,
      ctx
    );
    expect(lockedOut.status).toBe(429);

    // 3. Seed legacy v1 hash and verify backward-compat unlock + opportunistic upgrade to v2
    const salt = "0123456789abcdef0123456789abcdef";
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}:legacy-pass`));
    const hexDigest = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    await env.URL_KV.put(
      "u:legacy-v1",
      JSON.stringify({
        originalUrl: "https://example.org/legacy",
        createdAt: new Date().toISOString(),
        expiresAt: null,
        clicks: 0,
        clickTimeline: [],
        referrers: {},
        devices: {},
        countries: {},
        passwordHash: `v1:${salt}:${hexDigest}`,
      })
    );

    const legacyUnlock = await worker.fetch!(
      makeRequest("/legacy-v1", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "CF-Connecting-IP": "198.51.100.45",
        },
        body: "password=legacy-pass",
      }),
      env,
      ctx
    );
    await flush();
    expect(legacyUnlock.status).toBe(303);
    const upgraded = JSON.parse((await env.URL_KV.get("u:legacy-v1")) || "{}") as { passwordHash: string };
    expect(upgraded.passwordHash).toMatch(/^v2:100000:/);

    // 4. Analytics cardinality cap keeps distinct referrers <= 100 while preserving total click count
    await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({ url: "https://example.org/many-refs", custom: "capped-refs" }),
      }),
      env,
      ctx
    );
    for (let i = 0; i < 110; i++) {
      await worker.fetch!(
        makeRequest("/capped-refs", {
          headers: { Referer: `https://ref${i}.example.com/page` },
        }),
        env,
        ctx
      );
    }
    await flush();

    const cappedAnalytics = await worker.fetch!(makeRequest("/api/analytics/capped-refs", { headers }), env, ctx);
    const cappedJson = (await cappedAnalytics.json()) as {
      clicks: number;
      referrers: Record<string, number>;
    };
    expect(cappedJson.clicks).toBe(110);
    expect(Object.keys(cappedJson.referrers).length).toBeLessThanOrEqual(100);
    expect(cappedJson.referrers.other).toBeGreaterThan(0);
  });

  it("handles social media crawlers with transparent 302s, uncloaked canonical OG tags, and crawler standards", async () => {
    const env = makeEnv();
    const { ctx, flush } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    // 1. Standard links return transparent 302 directly to destination for social crawlers (zero cloaking)
    await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://myportfolio.com/projects",
          custom: "social-direct",
        }),
      }),
      env,
      ctx
    );

    const socialAgents = [
      "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
      "Twitterbot/1.0",
      "LinkedInBot/1.0 (compatible; Mozilla/5.0; Apache-HttpClient +http://www.linkedin.com)",
      "TikTokBot/1.0",
      "WhatsApp/2.23.20 A",
      "TelegramBot (like TwitterBot)",
      "ByteSpider",
    ];

    for (const userAgent of socialAgents) {
      const res = await worker.fetch!(
        makeRequest("/social-direct", { headers: { "User-Agent": userAgent } }),
        env,
        ctx
      );
      expect(res.status).toBe(302);
      expect(res.headers.get("Location")).toBe("https://myportfolio.com/projects");
      expect(res.headers.get("Vary")).toContain("User-Agent");
      expect(res.headers.get("Referrer-Policy")).toBe("no-referrer-when-downgrade");
    }
    await flush();

    const socialAnalytics = await worker.fetch!(
      makeRequest("/api/analytics/social-direct", { headers }),
      env,
      ctx
    );
    const socialStats = (await socialAnalytics.json()) as { clicks: number; botClicks: number };
    expect(socialStats.clicks).toBe(0);
    expect(socialStats.botClicks).toBe(socialAgents.length);

    // 2. Links with custom Open Graph tags serve uncloaked canonical destination and no noindex
    await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://myportfolio.com/showcase",
          custom: "social-og",
          ogTitle: "Portfolio Showcase",
          ogDescription: "Check out my work",
          ogImage: "https://myportfolio.com/og-image.png",
        }),
      }),
      env,
      ctx
    );

    const metaRes = await worker.fetch!(
      makeRequest("/social-og", {
        headers: { "User-Agent": "facebookexternalhit/1.1" },
      }),
      env,
      ctx
    );
    expect(metaRes.status).toBe(200);
    expect(metaRes.headers.get("Content-Type")).toContain("text/html");
    const metaHtml = await metaRes.text();

    expect(metaHtml).not.toContain("noindex");
    expect(metaHtml).not.toContain("nofollow");
    expect(metaHtml).toContain('<link rel="canonical" href="https://myportfolio.com/showcase">');
    expect(metaHtml).toContain('<meta property="og:url" content="https://myportfolio.com/showcase">');
    expect(metaHtml).toContain('<meta property="og:title" content="Portfolio Showcase">');
    expect(metaHtml).toContain('<meta property="og:description" content="Check out my work">');
    expect(metaHtml).toContain('<meta property="og:site_name" content="TinyLink">');
    expect(metaHtml).toContain('<meta name="twitter:card" content="summary_large_image">');
    expect(metaHtml).toContain('<meta http-equiv="refresh" content="0;url=https://myportfolio.com/showcase">');
    expect(metaHtml).toContain('href="https://myportfolio.com/showcase"');

    // 3. /robots.txt and /.well-known/security.txt standards compliance
    const robotsRes = await worker.fetch!(makeRequest("/robots.txt"), env, ctx);
    expect(robotsRes.status).toBe(200);
    expect(robotsRes.headers.get("Content-Type")).toContain("text/plain");
    const robotsText = await robotsRes.text();
    expect(robotsText).toContain("Allow: /");
    expect(robotsText).toContain("Disallow: /api/");
    expect(robotsText).toContain("Disallow: /stats/");

    const secRes = await worker.fetch!(makeRequest("/.well-known/security.txt"), env, ctx);
    expect(secRes.status).toBe(200);
    expect(secRes.headers.get("Content-Type")).toContain("text/plain");
    const secText = await secRes.text();
    expect(secText).toContain("Contact:");
    expect(secText).toContain("Policy:");

    // 4. .well-known is reserved slug
    const reservedSlugRes = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://example.org/reserved-check",
          custom: ".well-known",
        }),
      }),
      env,
      ctx
    );
    expect(reservedSlugRes.status).toBe(400);
    const reservedJson = (await reservedSlugRes.json()) as { error: string };
    expect(reservedJson.error).toContain("reserved");
  });

  it("handles A/B split testing creation, weight validation, traffic routing, and split click telemetry", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    // 1. Rejects invalid weights (sum != 100)
    const badWeightRes = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://example.com/main",
          custom: "ab-bad-weight",
          splits: [
            { url: "https://example.com/v1", weight: 40 },
            { url: "https://example.com/v2", weight: 40 },
          ],
        }),
      }),
      env,
      ctx
    );
    expect(badWeightRes.status).toBe(400);
    const badWeightJson = (await badWeightRes.json()) as { error: string };
    expect(badWeightJson.error).toContain("must equal 100%");

    // 2. Rejects SSRF target in splits
    const ssrfSplitRes = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://example.com/main",
          custom: "ab-ssrf",
          splits: [
            { url: "http://127.0.0.1/admin", weight: 50 },
            { url: "https://example.com/v2", weight: 50 },
          ],
        }),
      }),
      env,
      ctx
    );
    expect(ssrfSplitRes.status).toBe(400);

    // 3. Successfully creates link with 2 split variants
    const createRes = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://example.com/main",
          custom: "ab-test",
          splits: [
            { url: "https://example.com/landing-a", weight: 50, label: "Variant A" },
            { url: "https://example.com/landing-b", weight: 50, label: "Variant B" },
          ],
        }),
      }),
      env,
      ctx
    );
    expect(createRes.status).toBe(200);
    const createJson = (await createRes.json()) as { splits: Array<{ url: string; weight: number; label?: string }> };
    expect(createJson.splits).toHaveLength(2);
    expect(createJson.splits[0].weight).toBe(50);

    // 4. Exercise routing across variants and telemetry
    const destinationsSeen = new Set<string>();
    for (let i = 0; i < 20; i++) {
      const redirectRes = await worker.fetch!(
        makeRequest("/ab-test", { headers: { "User-Agent": "Mozilla/5.0" } }),
        env,
        ctx
      );
      expect(redirectRes.status).toBe(302);
      const loc = redirectRes.headers.get("Location")!;
      expect(loc === "https://example.com/landing-a" || loc === "https://example.com/landing-b").toBe(true);
      destinationsSeen.add(loc);
    }
    expect(destinationsSeen.size).toBe(2);

    // 5. Inspect analytics telemetry for splitClicks
    const analyticsRes = await worker.fetch!(
      makeRequest("/api/analytics/ab-test", { headers }),
      env,
      ctx
    );
    expect(analyticsRes.status).toBe(200);
    const analytics = (await analyticsRes.json()) as {
      clicks: number;
      splits: Array<{ url: string; weight: number }>;
      splitClicks?: Record<string, number>;
    };
    expect(analytics.clicks).toBe(20);
    expect(analytics.splits).toHaveLength(2);
    expect(analytics.splitClicks).toBeDefined();
    const sumSplitClicks =
      ((analytics.splitClicks && analytics.splitClicks["https://example.com/landing-a"]) || 0) +
      ((analytics.splitClicks && analytics.splitClicks["https://example.com/landing-b"]) || 0);
    expect(sumSplitClicks).toBe(20);

    // 6. Update splits via PUT to 3 variants
    const updateRes = await worker.fetch!(
      makeRequest("/api/urls/ab-test", {
        method: "PUT",
        headers,
        body: JSON.stringify({
          splits: [
            { url: "https://example.com/v1", weight: 20 },
            { url: "https://example.com/v2", weight: 30 },
            { url: "https://example.com/v3", weight: 50 },
          ],
        }),
      }),
      env,
      ctx
    );
    expect(updateRes.status).toBe(200);
    const updateJson = (await updateRes.json()) as { splits: Array<{ url: string; weight: number }> };
    expect(updateJson.splits).toHaveLength(3);
    expect(updateJson.splits[2].weight).toBe(50);
  });

  it("performs destination health checks, records latency, and supports auto-failover to fallbackUrl", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    const originalFetch = globalThis.fetch;
    try {
      globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
        const urlStr = typeof input === "string" ? input : (input as Request).url;
        if (urlStr.includes("healthy-site.com")) {
          return new Response("OK", { status: 200, statusText: "OK" });
        }
        if (urlStr.includes("broken-500.com")) {
          return new Response("Internal Server Error", { status: 500, statusText: "Internal Server Error" });
        }
        return originalFetch(input, init);
      };

      // 1. Create link to healthy site
      await worker.fetch!(
        makeRequest("/api/shorten", {
          method: "POST",
          headers,
          body: JSON.stringify({
            url: "https://healthy-site.com/welcome",
            custom: "health-test",
          }),
        }),
        env,
        ctx
      );

      // 2. Perform health check on healthy site
      const healthRes = await worker.fetch!(
        makeRequest("/api/links/health-test/health", { method: "POST", headers }),
        env,
        ctx
      );
      expect(healthRes.status).toBe(200);
      const healthJson = (await healthRes.json()) as {
        slug: string;
        health: { ok: boolean; status: number; statusText: string; latencyMs: number; checkedAt: string };
      };
      expect(healthJson.health.ok).toBe(true);
      expect(healthJson.health.status).toBe(200);
      expect(healthJson.health.statusText).toBe("OK");
      expect(healthJson.health.latencyMs).toBeGreaterThanOrEqual(1);
      expect(healthJson.health.checkedAt).toBeTruthy();

      // 3. Verify health status is persisted and returned in analytics
      const analyticsRes = await worker.fetch!(
        makeRequest("/api/analytics/health-test", { headers }),
        env,
        ctx
      );
      const analyticsJson = (await analyticsRes.json()) as { healthStatus?: { ok: boolean; status: number } };
      expect(analyticsJson.healthStatus?.ok).toBe(true);
      expect(analyticsJson.healthStatus?.status).toBe(200);

      // 4. Create link to broken site with fallbackUrl
      await worker.fetch!(
        makeRequest("/api/shorten", {
          method: "POST",
          headers,
          body: JSON.stringify({
            url: "https://broken-500.com/landing",
            custom: "failover-test",
            fallbackUrl: "https://healthy-site.com/backup-page",
          }),
        }),
        env,
        ctx
      );

      // Check health on broken site
      const brokenHealthRes = await worker.fetch!(
        makeRequest("/api/links/failover-test/health", { method: "POST", headers }),
        env,
        ctx
      );
      expect(brokenHealthRes.status).toBe(200);
      const brokenHealthJson = (await brokenHealthRes.json()) as { health: { ok: boolean; status: number } };
      expect(brokenHealthJson.health.ok).toBe(false);
      expect(brokenHealthJson.health.status).toBe(500);

      // 5. Test auto-failover: visiting /failover-test should route to fallbackUrl because health is 500
      const failoverRedirect = await worker.fetch!(
        makeRequest("/failover-test", { headers: { "User-Agent": "Mozilla/5.0" } }),
        env,
        ctx
      );
      expect(failoverRedirect.status).toBe(302);
      expect(failoverRedirect.headers.get("Location")).toBe("https://healthy-site.com/backup-page");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("supports dynamic custom domain resolution via X-Forwarded-Host and Host headers", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = {
      "Content-Type": "application/json",
      "X-Auth-Token": "test-secret-token",
      "X-Forwarded-Host": "go.acmecorp.com",
      "X-Forwarded-Proto": "https",
    };

    const shortenRes = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://example.com/custom-domain-target",
          custom: "cd-link",
        }),
      }),
      env,
      ctx
    );
    expect(shortenRes.status).toBe(200);
    const shortenJson = (await shortenRes.json()) as { shortUrl: string };
    expect(shortenJson.shortUrl).toBe("https://go.acmecorp.com/cd-link");

    const analyticsRes = await worker.fetch!(
      makeRequest("/api/analytics/cd-link", { headers }),
      env,
      ctx
    );
    expect(analyticsRes.status).toBe(200);
    const analyticsJson = (await analyticsRes.json()) as { qrSvg?: string };
    expect(analyticsJson.qrSvg).toContain("<svg");
  });

  it("manages Link-in-Bio profiles, renders theme landing pages, and tracks button redirects", async () => {
    const env = makeEnv();
    const { ctx, flush } = makeCtx();
    const adminHeaders = {
      "Content-Type": "application/json",
      "X-Auth-Token": "test-secret-token",
    };

    // 1. Validation: reject invalid handle
    const badHandleRes = await worker.fetch!(
      makeRequest("/api/bio", {
        method: "POST",
        headers: adminHeaders,
        body: JSON.stringify({
          handle: "a",
          title: "Alex",
        }),
      }),
      env,
      ctx
    );
    expect(badHandleRes.status).toBe(400);

    // 2. Validation: reject reserved handle
    const reservedHandleRes = await worker.fetch!(
      makeRequest("/api/bio", {
        method: "POST",
        headers: adminHeaders,
        body: JSON.stringify({
          handle: "admin",
          title: "Admin Bio",
        }),
      }),
      env,
      ctx
    );
    expect(reservedHandleRes.status).toBe(400);

    // 3. Validation: reject SSRF in links
    const ssrfLinkRes = await worker.fetch!(
      makeRequest("/api/bio", {
        method: "POST",
        headers: adminHeaders,
        body: JSON.stringify({
          handle: "creator",
          title: "Creator",
          links: [
            { id: "lnk_internal", title: "Internal", url: "http://127.0.0.1:8080/secret" },
          ],
        }),
      }),
      env,
      ctx
    );
    expect(ssrfLinkRes.status).toBe(400);

    // 4. Create valid bio profile
    const createRes = await worker.fetch!(
      makeRequest("/api/bio", {
        method: "POST",
        headers: adminHeaders,
        body: JSON.stringify({
          handle: "alex-dev",
          title: "Alex Morgan",
          bio: "Full-stack engineer building edge apps.",
          avatarUrl: "https://images.example.com/alex.jpg",
          verified: true,
          theme: "midnight",
          socials: {
            instagram: "alex_builds",
            github: "alexdev",
            twitter: "alex_tweets",
          },
          links: [
            {
              id: "lnk_portfolio",
              title: "My Portfolio",
              url: "https://alexmorgan.dev",
              icon: "globe",
              highlight: true,
            },
            {
              id: "lnk_repo",
              title: "Star on GitHub",
              url: "https://github.com/alexdev/project",
              icon: "github",
              highlight: false,
            },
          ],
        }),
      }),
      env,
      ctx
    );
    expect(createRes.status).toBe(201);
    const createJson = (await createRes.json()) as { ok: boolean; profile: { handle: string; links: unknown[] } };
    expect(createJson.ok).toBe(true);
    expect(createJson.profile.handle).toBe("alex-dev");
    expect(createJson.profile.links.length).toBe(2);

    // 5. Conflict: duplicate handle returns 409
    const dupRes = await worker.fetch!(
      makeRequest("/api/bio", {
        method: "POST",
        headers: adminHeaders,
        body: JSON.stringify({
          handle: "alex-dev",
          title: "Duplicate Alex",
        }),
      }),
      env,
      ctx
    );
    expect(dupRes.status).toBe(409);

    // 6. List bio profiles: GET /api/bio
    const listRes = await worker.fetch!(
      makeRequest("/api/bio", { headers: adminHeaders }),
      env,
      ctx
    );
    expect(listRes.status).toBe(200);
    const listJson = (await listRes.json()) as { ok: boolean; profiles: Array<{ handle: string; title: string; linksCount: number }> };
    expect(listJson.ok).toBe(true);
    expect(listJson.profiles.length).toBe(1);
    expect(listJson.profiles[0].handle).toBe("alex-dev");
    expect(listJson.profiles[0].linksCount).toBe(2);

    // 7. Get single profile: GET /api/bio/alex-dev
    const getRes = await worker.fetch!(
      makeRequest("/api/bio/alex-dev", { headers: adminHeaders }),
      env,
      ctx
    );
    expect(getRes.status).toBe(200);
    const getJson = (await getRes.json()) as { ok: boolean; profile: { title: string; theme: string; verified: boolean } };
    expect(getJson.profile.title).toBe("Alex Morgan");
    expect(getJson.profile.theme).toBe("midnight");
    expect(getJson.profile.verified).toBe(true);

    // 8. Public bio page rendering: GET /bio/alex-dev and GET /p/alex-dev
    for (const bioPath of ["/bio/alex-dev", "/p/alex-dev"]) {
      const pageRes = await worker.fetch!(makeRequest(bioPath), env, ctx);
      expect(pageRes.status).toBe(200);
      expect(pageRes.headers.get("Content-Type")).toContain("text/html");
      expect(pageRes.headers.get("Content-Security-Policy")).toContain("frame-ancestors 'none'");
      const pageHtml = await pageRes.text();
      expect(pageHtml).toContain("Alex Morgan");
      expect(pageHtml).toContain("Full-stack engineer building edge apps.");
      expect(pageHtml).toContain("My Portfolio");
      expect(pageHtml).toContain("/bio/alex-dev/c/lnk_portfolio");
      expect(pageHtml).toContain('property="og:title" content="Alex Morgan (@alex-dev)"');
      expect(pageHtml).toContain('name="twitter:card"');
    }

    // 9. Zero-JS click redirection: GET /bio/alex-dev/c/lnk_portfolio
    const clickRes = await worker.fetch!(
      makeRequest("/bio/alex-dev/c/lnk_portfolio"),
      env,
      ctx
    );
    expect(clickRes.status).toBe(302);
    expect(clickRes.headers.get("Location")).toBe("https://alexmorgan.dev");

    // Flush waitUntil so KV updates finish
    await flush();

    // Check that button click was incremented in KV
    const updatedProfileRes = await worker.fetch!(
      makeRequest("/api/bio/alex-dev", { headers: adminHeaders }),
      env,
      ctx
    );
    const updatedJson = (await updatedProfileRes.json()) as { profile: { links: Array<{ id: string; clicks: number }> } };
    const portfolioLink = updatedJson.profile.links.find((l) => l.id === "lnk_portfolio");
    expect(portfolioLink?.clicks).toBe(1);

    // 10. Update bio profile: PUT /api/bio/alex-dev
    const updateRes = await worker.fetch!(
      makeRequest("/api/bio/alex-dev", {
        method: "PUT",
        headers: adminHeaders,
        body: JSON.stringify({
          title: "Alex Morgan, Staff Engineer",
          theme: "sunset",
        }),
      }),
      env,
      ctx
    );
    expect(updateRes.status).toBe(200);

    const recheckPageRes = await worker.fetch!(makeRequest("/bio/alex-dev"), env, ctx);
    const recheckHtml = await recheckPageRes.text();
    expect(recheckHtml).toContain("Alex Morgan, Staff Engineer");
    expect(recheckHtml).toContain('data-theme="sunset"');

    // 11. Delete bio profile: DELETE /api/bio/alex-dev
    const deleteRes = await worker.fetch!(
      makeRequest("/api/bio/alex-dev", {
        method: "DELETE",
        headers: adminHeaders,
      }),
      env,
      ctx
    );
    expect(deleteRes.status).toBe(200);

    // 12. Subsequent public page returns 404
    const notFoundRes = await worker.fetch!(makeRequest("/bio/alex-dev"), env, ctx);
    expect(notFoundRes.status).toBe(404);
  });

  it("US-001: mobile responsive UI polish and layout overhaul", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();

    // Check dashboard HTML and assets
    const dashRes = await worker.fetch!(makeRequest("/"), env, ctx);
    expect(dashRes.status).toBe(200);
    const html = await dashRes.text();

    // Verify viewport and responsive css
    expect(html).toContain('name="viewport"');
    expect(html).toContain("overflow-x: hidden");
    expect(html).toContain("@media (max-width: 480px)");
    expect(html).toContain("@media (max-width: 360px)");
    expect(html).toContain("bio-form-grid-2");
    expect(html).toContain("workspace-tab");
    expect(html).toContain("min-height: 44px");

    // Check app.js asset
    const appJsRes = await worker.fetch!(makeRequest("/assets/app.js"), env, ctx);
    expect(appJsRes.status).toBe(200);
    const js = await appJsRes.text();
    expect(js).toContain("bio-form-grid-2");
  });

  it("US-002: branded QR code design studio endpoints & SVG generator", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    // 1. Create a link to test QR with
    const createRes = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://github.com/VarshuDev/tinylink",
          custom: "qr-test-link",
        }),
      }),
      env,
      ctx
    );
    expect(createRes.status).toBe(200);

    // 2. Test POST /api/qr with gradient, rounded corners, and globe logo
    const qrPostRes = await worker.fetch!(
      makeRequest("/api/qr", {
        method: "POST",
        headers,
        body: JSON.stringify({
          slug: "qr-test-link",
          cornerStyle: "rounded",
          useGradient: true,
          gradientStart: "#6366F1",
          gradientEnd: "#06B6D4",
          logo: "globe",
          errorCorrectionLevel: "H",
          width: 1024,
        }),
      }),
      env,
      ctx
    );
    expect(qrPostRes.status).toBe(200);
    const qrPostJson = (await qrPostRes.json()) as { svg: string; slug: string; url: string };
    expect(qrPostJson.slug).toBe("qr-test-link");
    expect(qrPostJson.svg).toContain("<svg");
    expect(qrPostJson.svg).toContain("linearGradient id=");
    expect(qrPostJson.svg).toContain("#6366F1");
    expect(qrPostJson.svg).toContain("#06B6D4");

    // 3. Test POST /api/qr with dots cornerStyle and custom logo URL
    const qrCustomRes = await worker.fetch!(
      makeRequest("/api/qr", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://example.com/custom-test",
          cornerStyle: "dots",
          logo: "custom",
          customLogoUrl: "https://example.com/brand-logo.png",
          colorDark: "#10B981",
          colorLight: "#0F172A",
          width: 2048,
        }),
      }),
      env,
      ctx
    );
    expect(qrCustomRes.status).toBe(200);
    const qrCustomJson = (await qrCustomRes.json()) as { svg: string };
    expect(qrCustomJson.svg).toContain("<image href=\"https://example.com/brand-logo.png\"");
    expect(qrCustomJson.svg).toContain("<circle");

    // 4. Test GET /api/qr/:slug JSON format
    const getQrJsonRes = await worker.fetch!(makeRequest("/api/qr/qr-test-link"), env, ctx);
    expect(getQrJsonRes.status).toBe(200);
    const getQrJson = (await getQrJsonRes.json()) as { svg: string; slug: string };
    expect(getQrJson.slug).toBe("qr-test-link");
    expect(getQrJson.svg).toContain("<svg");

    // 5. Test GET /api/qr/:slug?format=svg&download=1
    const getQrSvgRes = await worker.fetch!(
      makeRequest("/api/qr/qr-test-link?format=svg&download=1&logo=github&corner=rounded"),
      env,
      ctx
    );
    expect(getQrSvgRes.status).toBe(200);
    expect(getQrSvgRes.headers.get("Content-Type")).toContain("image/svg+xml");
    expect(getQrSvgRes.headers.get("Content-Disposition")).toContain("attachment; filename=\"qr-qr-test-link.svg\"");
    const rawSvg = await getQrSvgRes.text();
    expect(rawSvg).toContain("<svg");

    // 6. Test 404 on missing slug
    const notFoundQr = await worker.fetch!(makeRequest("/api/qr/non-existent-link"), env, ctx);
    expect(notFoundQr.status).toBe(404);
  });

  it("US-003: deep linking and smart mobile app launchers", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };
    const mobileUa = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";

    // 1. Create short link with deepLink: true pointing to YouTube
    const ytRes = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
          custom: "yt-video",
          deepLink: true,
        }),
      }),
      env,
      ctx
    );
    expect(ytRes.status).toBe(200);
    const ytJson = (await ytRes.json()) as { deepLink: boolean; slug: string };
    expect(ytJson.deepLink).toBe(true);
    expect(ytJson.slug).toBe("yt-video");

    // 2. Desktop user-agent: standard 302 redirect to originalUrl
    const desktopRedirect = await worker.fetch!(
      makeRequest("/yt-video", {
        headers: { "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36" },
      }),
      env,
      ctx
    );
    expect(desktopRedirect.status).toBe(302);
    expect(desktopRedirect.headers.get("Location")).toBe("https://www.youtube.com/watch?v=dQw4w9WgXcQ");

    // 3. Mobile user-agent: renders bridge page with universal scheme
    const mobileRedirect = await worker.fetch!(
      makeRequest("/yt-video", {
        headers: { "User-Agent": mobileUa },
      }),
      env,
      ctx
    );
    expect(mobileRedirect.status).toBe(200);
    const bridgeHtml = await mobileRedirect.text();
    expect(bridgeHtml).toContain("Opening in YouTube");
    expect(bridgeHtml).toContain("vnd.youtube:dQw4w9WgXcQ");
    expect(bridgeHtml).toContain('http-equiv="refresh"');

    // 4. Test Spotify scheme detection
    const spotRes = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT",
          custom: "spot-song",
          deepLink: true,
        }),
      }),
      env,
      ctx
    );
    expect(spotRes.status).toBe(200);

    const spotMobile = await worker.fetch!(
      makeRequest("/spot-song", {
        headers: { "User-Agent": mobileUa },
      }),
      env,
      ctx
    );
    expect(spotMobile.status).toBe(200);
    const spotHtml = await spotMobile.text();
    expect(spotHtml).toContain("Opening in Spotify");
    expect(spotHtml).toContain("spotify:track:4cOdK2wGLETKBW3PvgPWqT");

    // 5. Test Twitter / X scheme detection
    const twRes = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://twitter.com/jack/status/20",
          custom: "tw-post",
          deepLink: true,
        }),
      }),
      env,
      ctx
    );
    expect(twRes.status).toBe(200);

    const twMobile = await worker.fetch!(
      makeRequest("/tw-post", {
        headers: { "User-Agent": mobileUa },
      }),
      env,
      ctx
    );
    expect(twMobile.status).toBe(200);
    const twHtml = await twMobile.text();
    expect(twHtml).toContain("Opening in X / Twitter");
    expect(twHtml).toContain("twitter://status?id=20");

    // 6. Test updating deepLink setting via PUT
    const updateRes = await worker.fetch!(
      makeRequest("/api/urls/yt-video", {
        method: "PUT",
        headers,
        body: JSON.stringify({
          deepLink: false,
        }),
      }),
      env,
      ctx
    );
    expect(updateRes.status).toBe(200);
    const updatedJson = (await updateRes.json()) as { deepLink: boolean };
    expect(updatedJson.deepLink).toBe(false);

    // After updating deepLink: false, mobile UA gets direct 302 redirect
    const directMobile = await worker.fetch!(
      makeRequest("/yt-video", {
        headers: { "User-Agent": mobileUa },
      }),
      env,
      ctx
    );
    expect(directMobile.status).toBe(302);
  });

  it("US-004: one-click multi-channel campaign generator", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    // 1. Unauthorized attempt
    const unauthRes = await worker.fetch!(
      makeRequest("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "spring-promo", url: "https://example.com/spring" }),
      }),
      env,
      ctx
    );
    expect(unauthRes.status).toBe(401);

    // 2. Generate 5-channel campaign
    const campRes = await worker.fetch!(
      makeRequest("/api/campaigns", {
        method: "POST",
        headers,
        body: JSON.stringify({
          name: "Launch 2026",
          url: "https://example.com/app",
          channels: ["instagram", "youtube", "twitter", "linkedin", "tiktok"],
          expiresIn: "30",
        }),
      }),
      env,
      ctx
    );
    expect(campRes.status).toBe(201);
    const campJson = (await campRes.json()) as {
      campaign: string;
      count: number;
      links: Array<{ channel: string; slug: string; shortUrl: string; targetUrl: string }>;
    };

    expect(campJson.campaign).toBe("launch-2026");
    expect(campJson.count).toBe(5);
    expect(campJson.links.length).toBe(5);

    // Check UTM parameters on each channel link
    const instaLink = campJson.links.find((l) => l.channel === "instagram")!;
    expect(instaLink).toBeDefined();
    expect(instaLink.targetUrl).toContain("utm_source=instagram");
    expect(instaLink.targetUrl).toContain("utm_medium=social");
    expect(instaLink.targetUrl).toContain("utm_campaign=launch-2026");

    const ytLink = campJson.links.find((l) => l.channel === "youtube")!;
    expect(ytLink).toBeDefined();
    expect(ytLink.targetUrl).toContain("utm_source=youtube");

    // 3. Verify all links are in GET /api/list and tagged with campaign
    const listRes = await worker.fetch!(makeRequest("/api/list", { headers }), env, ctx);
    expect(listRes.status).toBe(200);
    const listJson = (await listRes.json()) as {
      urls: Array<{ slug: string; campaign?: string; tags?: string[] }>;
    };
    const campaignUrls = listJson.urls.filter((u) => u.campaign === "launch-2026");
    expect(campaignUrls.length).toBe(5);
    for (const cu of campaignUrls) {
      expect(cu.tags).toContain("launch-2026");
    }

    // 4. Test redirecting one of the campaign links
    const redirRes = await worker.fetch!(makeRequest("/" + instaLink.slug), env, ctx);
    expect(redirRes.status).toBe(302);
    expect(redirRes.headers.get("Location")).toBe(instaLink.targetUrl);
  });

  it("US-005: smart expired-link actions and real-time countdown timers", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    // 1. Create link with expiredAction: 'redirect' and expiredUrl
    const createRes = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://example.com/primary-event",
          custom: "event-link",
          expiredAction: "redirect",
          expiredUrl: "https://example.com/waitlist-form",
        }),
      }),
      env,
      ctx
    );
    expect(createRes.status).toBe(200);
    const createJson = (await createRes.json()) as { expiredAction: string; expiredUrl: string };
    expect(createJson.expiredAction).toBe("redirect");
    expect(createJson.expiredUrl).toBe("https://example.com/waitlist-form");

    // 2. Active link redirects to primary destination
    const activeRes = await worker.fetch!(makeRequest("/event-link"), env, ctx);
    expect(activeRes.status).toBe(302);
    expect(activeRes.headers.get("Location")).toBe("https://example.com/primary-event");

    // 3. Expire the link via PUT update
    const pastDate = new Date(Date.now() - 60000).toISOString();
    const updateRes = await worker.fetch!(
      makeRequest("/api/urls/event-link", {
        method: "PUT",
        headers,
        body: JSON.stringify({
          expiresAt: pastDate,
          expiredAction: "redirect",
          expiredUrl: "https://example.com/waitlist-form",
        }),
      }),
      env,
      ctx
    );
    expect(updateRes.status).toBe(200);

    // 4. Expired link redirects seamlessly to expiredUrl with 302
    const expiredRedirRes = await worker.fetch!(makeRequest("/event-link"), env, ctx);
    expect(expiredRedirRes.status).toBe(302);
    expect(expiredRedirRes.headers.get("Location")).toBe("https://example.com/waitlist-form");

    // 5. Update expiredAction to 'message' -> returns 410 Gone page
    await worker.fetch!(
      makeRequest("/api/urls/event-link", {
        method: "PUT",
        headers,
        body: JSON.stringify({
          expiredAction: "message",
        }),
      }),
      env,
      ctx
    );
    const expiredMsgRes = await worker.fetch!(makeRequest("/event-link"), env, ctx);
    expect(expiredMsgRes.status).toBe(410);
    const msgHtml = await expiredMsgRes.text();
    expect(msgHtml).toContain("410 · Expired");
    expect(msgHtml).toContain("Link Expired");

    // 6. Test scheduled link with future startsAt renders real-time countdown timer
    const futureDate = new Date(Date.now() + 3600000).toISOString();
    await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://example.com/scheduled-launch",
          custom: "scheduled-launch",
          startsAt: futureDate,
        }),
      }),
      env,
      ctx
    );

    const pendingRes = await worker.fetch!(makeRequest("/scheduled-launch"), env, ctx);
    expect(pendingRes.status).toBe(425);
    const pendingHtml = await pendingRes.text();
    expect(pendingHtml).toContain("countdownDigits");
    expect(pendingHtml).toContain(futureDate);
    expect(pendingHtml).toContain("/assets/status.js");

    // 7. Verify /assets/status.js script is served correctly
    const statusJsRes = await worker.fetch!(makeRequest("/assets/status.js"), env, ctx);
    expect(statusJsRes.status).toBe(200);
    expect(statusJsRes.headers.get("Content-Type")).toContain("application/javascript");
    const statusJsCode = await statusJsRes.text();
    expect(statusJsCode).toContain("countdownDigits");
    expect(() => new Function(statusJsCode)).not.toThrow();
  });

  it("US-006: bio page lead capture and newsletter subscription block", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    // 1. Create bio profile with lead capture enabled
    const createBioRes = await worker.fetch!(
      makeRequest("/api/bio", {
        method: "POST",
        headers,
        body: JSON.stringify({
          handle: "creator-pro",
          title: "Alex Morgan",
          bio: "Software architect & open source author",
          theme: "emerald",
          links: [{ title: "GitHub", url: "https://github.com", icon: "github" }],
          leadCapture: {
            enabled: true,
            title: "Join my developer newsletter",
            description: "Get weekly architecture and design tips.",
            buttonText: "Subscribe Free",
          },
        }),
      }),
      env,
      ctx
    );
    expect(createBioRes.status).toBe(201);
    const bioJson = (await createBioRes.json()) as { profile: { handle: string; leadCapture?: { enabled: boolean } } };
    expect(bioJson.profile.leadCapture?.enabled).toBe(true);

    // 2. Fetch public bio page and verify lead capture card & bio.js asset
    const publicBioRes = await worker.fetch!(makeRequest("/bio/creator-pro"), env, ctx);
    expect(publicBioRes.status).toBe(200);
    const bioHtml = await publicBioRes.text();
    expect(bioHtml).toContain("bio-lead-card");
    expect(bioHtml).toContain("Join my developer newsletter");
    expect(bioHtml).toContain("Subscribe Free");
    expect(bioHtml).toContain("/assets/bio.js");

    // 3. Verify /assets/bio.js is served cleanly
    const bioJsRes = await worker.fetch!(makeRequest("/assets/bio.js"), env, ctx);
    expect(bioJsRes.status).toBe(200);
    expect(bioJsRes.headers.get("Content-Type")).toContain("application/javascript");
    const bioJsCode = await bioJsRes.text();
    expect(bioJsCode).toContain("bioLeadForm");
    expect(() => new Function(bioJsCode)).not.toThrow();

    // 4. Test subscribing via POST /bio/:handle/subscribe
    const subRes = await worker.fetch!(
      makeRequest("/bio/creator-pro/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "subscriber@example.com" }),
      }),
      env,
      ctx
    );
    expect(subRes.status).toBe(200);
    const subJson = (await subRes.json()) as { ok: boolean; message: string };
    expect(subJson.ok).toBe(true);
    expect(subJson.message).toContain("Thank you for subscribing");

    // Duplicate subscription returns success
    const dupRes = await worker.fetch!(
      makeRequest("/bio/creator-pro/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "subscriber@example.com" }),
      }),
      env,
      ctx
    );
    expect(dupRes.status).toBe(200);

    // Invalid email returns 400
    const invRes = await worker.fetch!(
      makeRequest("/bio/creator-pro/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "not-an-email" }),
      }),
      env,
      ctx
    );
    expect(invRes.status).toBe(400);

    // 5. Test GET /api/bio/:handle/subscribers (admin endpoint)
    const getSubsRes = await worker.fetch!(
      makeRequest("/api/bio/creator-pro/subscribers", { headers }),
      env,
      ctx
    );
    expect(getSubsRes.status).toBe(200);
    const subsData = (await getSubsRes.json()) as {
      handle: string;
      count: number;
      subscribers: Array<{ email: string; subscribedAt: string }>;
    };
    expect(subsData.handle).toBe("creator-pro");
    expect(subsData.count).toBe(1);
    expect(subsData.subscribers[0].email).toBe("subscriber@example.com");

    // 6. Test GET /api/bio/:handle/subscribers?format=csv
    const getCsvRes = await worker.fetch!(
      makeRequest("/api/bio/creator-pro/subscribers?format=csv", { headers }),
      env,
      ctx
    );
    expect(getCsvRes.status).toBe(200);
    expect(getCsvRes.headers.get("Content-Type")).toContain("text/csv");
    expect(getCsvRes.headers.get("Content-Disposition")).toContain('filename="creator-pro-subscribers.csv"');
    const csvText = await getCsvRes.text();
    expect(csvText).toContain("Email,Subscribed At");
    expect(csvText).toContain("subscriber@example.com");

    // 7. Verify subscribersCount in GET /api/bio list
    const bioListRes = await worker.fetch!(makeRequest("/api/bio", { headers }), env, ctx);
    expect(bioListRes.status).toBe(200);
    const bioList = (await bioListRes.json()) as {
      profiles: Array<{ handle: string; subscribersCount: number }>;
    };
    const prof = bioList.profiles.find((p) => p.handle === "creator-pro");
    expect(prof).toBeDefined();
    expect(prof?.subscribersCount).toBe(1);
  });

  it("US-007: retargeting pixels & conversion tracking studio", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    // 1. Create link with pixel configuration and pixelBridge enabled
    const shortenRes = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://example.com/shop",
          custom: "pixel-track",
          pixels: {
            meta: "123456789012345",
            google: "G-TEST12345",
            tiktok: "C999999999",
            linkedin: "888888",
            twitter: "tw-999"
          },
          pixelBridge: true
        })
      }),
      env,
      ctx
    );
    expect(shortenRes.status).toBe(200);
    const shortData = (await shortenRes.json()) as { slug: string; pixels: any; pixelBridge: boolean };
    expect(shortData.slug).toBe("pixel-track");
    expect(shortData.pixels?.meta).toBe("123456789012345");
    expect(shortData.pixels?.google).toBe("G-TEST12345");
    expect(shortData.pixelBridge).toBe(true);

    // 2. Fetch redirect page — should render Pixel Bridge HTML with PIXEL_BRIDGE_CSP
    const redirectRes = await worker.fetch!(makeRequest("/pixel-track"), env, ctx);
    expect(redirectRes.status).toBe(200);
    expect(redirectRes.headers.get("Content-Type")).toContain("text/html");
    const csp = redirectRes.headers.get("Content-Security-Policy") || "";
    expect(csp).toContain("connect.facebook.net");
    expect(csp).toContain("googletagmanager.com");
    expect(csp).toContain("analytics.tiktok.com");
    const html = await redirectRes.text();
    expect(html).toContain('id="pixelBridgeConfig"');
    expect(html).toContain('src="/assets/pixel-bridge.js"');
    expect(html).toContain("123456789012345");
    expect(html).toContain("https://example.com/shop");

    // 3. Verify static asset /assets/pixel-bridge.js
    const assetRes = await worker.fetch!(makeRequest("/assets/pixel-bridge.js"), env, ctx);
    expect(assetRes.status).toBe(200);
    expect(assetRes.headers.get("Content-Type")).toContain("javascript");
    const assetBody = await assetRes.text();
    expect(assetBody).toContain("pixelBridgeConfig");
    expect(() => new Function(assetBody)).not.toThrow();

    // 4. Create bio page with retargeting pixels
    const bioRes = await worker.fetch!(
      makeRequest("/api/bio", {
        method: "POST",
        headers,
        body: JSON.stringify({
          handle: "pixel-creator",
          title: "Pixel Creator",
          pixels: {
            meta: "987654321098765",
            google: "G-BIO12345"
          },
          links: [{ id: "l1", title: "Store", url: "https://example.com/store" }]
        })
      }),
      env,
      ctx
    );
    expect(bioRes.status).toBe(201);

    // 5. Public bio page renders pixel config and script tag
    const bioPageRes = await worker.fetch!(makeRequest("/bio/pixel-creator"), env, ctx);
    expect(bioPageRes.status).toBe(200);
    const bioCsp = bioPageRes.headers.get("Content-Security-Policy") || "";
    expect(bioCsp).toContain("connect.facebook.net");
    const bioHtml = await bioPageRes.text();
    expect(bioHtml).toContain('id="pixelBridgeConfig"');
    expect(bioHtml).toContain('src="/assets/pixel-bridge.js"');
    expect(bioHtml).toContain("987654321098765");
  });

  it("US-008: automated link sentinel & broken URL auto-failover", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    // 1. Create link with autoFailover and fallbackUrl
    const createRes = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://down-service.example.com/api",
          custom: "sentinel-test",
          fallbackUrl: "https://backup.example.com/fallback",
          autoFailover: true
        })
      }),
      env,
      ctx
    );
    expect(createRes.status).toBe(200);

    // 2. Mock global fetch to simulate down destination (500)
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async (input: any, init?: any) => {
      const urlStr = typeof input === "string" ? input : (input?.url || "");
      if (urlStr.includes("down-service.example.com")) {
        return new Response("Service Unavailable", { status: 503, statusText: "Service Unavailable" });
      }
      return originalFetch(input, init);
    };

    try {
      // 3. Trigger manual sentinel scan via POST /api/sentinel/scan
      const scanRes = await worker.fetch!(
        makeRequest("/api/sentinel/scan", {
          method: "POST",
          headers
        }),
        env,
        ctx
      );
      expect(scanRes.status).toBe(200);
      const scanData = (await scanRes.json()) as { scanned: number; broken: number; recovered: number; results: any[] };
      expect(scanData.scanned).toBeGreaterThanOrEqual(1);
      const brokenEntry = scanData.results.find((r) => r.slug === "sentinel-test");
      expect(brokenEntry).toBeDefined();
      expect(brokenEntry?.ok).toBe(false);
      expect(brokenEntry?.status).toBe(503);

      // 4. Request the link — auto-failover redirects to fallbackUrl
      const redirectDown = await worker.fetch!(makeRequest("/sentinel-test"), env, ctx);
      expect(redirectDown.status).toBe(302);
      expect(redirectDown.headers.get("Location")).toBe("https://backup.example.com/fallback");

      // 5. Mock destination recovering (200)
      globalThis.fetch = async (input: any, init?: any) => {
        const urlStr = typeof input === "string" ? input : (input?.url || "");
        if (urlStr.includes("down-service.example.com")) {
          return new Response("OK", { status: 200, statusText: "OK" });
        }
        return originalFetch(input, init);
      };

      // 6. Run scan again — destination recovered
      const scanRes2 = await worker.fetch!(
        makeRequest("/api/sentinel/scan", {
          method: "POST",
          headers
        }),
        env,
        ctx
      );
      expect(scanRes2.status).toBe(200);
      const scanData2 = (await scanRes2.json()) as { scanned: number; broken: number; recovered: number; results: any[] };
      const recEntry = scanData2.results.find((r) => r.slug === "sentinel-test");
      expect(recEntry?.ok).toBe(true);
      expect(scanData2.recovered).toBeGreaterThanOrEqual(1);

      // 7. Request the link — redirects back to original URL
      const redirectUp = await worker.fetch!(makeRequest("/sentinel-test"), env, ctx);
      expect(redirectUp.status).toBe(302);
      expect(redirectUp.headers.get("Location")).toBe("https://down-service.example.com/api");

      // 8. Test scheduled cron handler
      if (typeof worker.scheduled === "function") {
        await worker.scheduled({ scheduledTime: Date.now(), cron: "*/15 * * * *" }, env, ctx);
      }
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("US-009: smart time-of-day & schedule routing", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    // Create link with timeRoutes
    const createRes = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://example.com/default-home",
          custom: "time-route-test",
          timeRoutes: [
            {
              startHour: 0,
              endHour: 23,
              days: [0, 1, 2, 3, 4, 5, 6],
              url: "https://example.com/all-day-match"
            }
          ]
        })
      }),
      env,
      ctx
    );
    expect(createRes.status).toBe(200);
    const data = (await createRes.json()) as { timeRoutes: any[] };
    expect(data.timeRoutes.length).toBe(1);
    expect(data.timeRoutes[0].url).toBe("https://example.com/all-day-match");

    // Visitor request matches 0-23 rule on all days
    const redirRes = await worker.fetch!(makeRequest("/time-route-test"), env, ctx);
    expect(redirRes.status).toBe(302);
    expect(redirRes.headers.get("Location")).toBe("https://example.com/all-day-match");

    // Update link with a non-matching rule (e.g. impossible hour)
    const updateRes = await worker.fetch!(
      makeRequest("/api/urls/time-route-test", {
        method: "PUT",
        headers,
        body: JSON.stringify({
          url: "https://example.com/default-home",
          timeRoutes: [
            {
              startHour: 1,
              endHour: 2,
              days: [(new Date().getUTCDay() + 3) % 7],
              url: "https://example.com/impossible-route"
            }
          ]
        })
      }),
      env,
      ctx
    );
    expect(updateRes.status).toBe(200);

    // Visitor request does not match, falls back to original destination
    const fallbackRes = await worker.fetch!(makeRequest("/time-route-test"), env, ctx);
    expect(fallbackRes.status).toBe(302);
    expect(fallbackRes.headers.get("Location")).toBe("https://example.com/default-home");
  });

  it("US-010: interactive call-to-action (CTA) overlay banners", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    // 1. Create link with CTA Overlay configuration
    const createRes = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://external-blog.example.com/article",
          custom: "cta-banner-link",
          ctaOverlay: {
            enabled: true,
            bannerText: "Get 20% off all developer tools this week only!",
            buttonText: "Claim Discount",
            buttonUrl: "https://mysite.example.com/discount",
            avatarUrl: "https://mysite.example.com/logo.png",
            color: "#6366f1"
          }
        })
      }),
      env,
      ctx
    );
    expect(createRes.status).toBe(200);
    const data = (await createRes.json()) as { ctaOverlay: any };
    expect(data.ctaOverlay?.enabled).toBe(true);
    expect(data.ctaOverlay?.bannerText).toBe("Get 20% off all developer tools this week only!");

    // 2. Fetch short URL — serves CTA overlay page with CTA_OVERLAY_CSP
    const ctaRes = await worker.fetch!(makeRequest("/cta-banner-link"), env, ctx);
    expect(ctaRes.status).toBe(200);
    expect(ctaRes.headers.get("Content-Type")).toContain("text/html");
    const csp = ctaRes.headers.get("Content-Security-Policy") || "";
    expect(csp).toContain("frame-src * https: http:");
    expect(csp).toContain("script-src 'self'");
    const html = await ctaRes.text();
    expect(html).toContain('id="ctaOverlayConfig"');
    expect(html).toContain('src="/assets/cta-overlay.js"');
    expect(html).toContain("Get 20% off all developer tools");
    expect(html).toContain("Claim Discount");
    expect(html).toContain("https://external-blog.example.com/article");

    // 3. Verify static asset /assets/cta-overlay.js
    const assetRes = await worker.fetch!(makeRequest("/assets/cta-overlay.js"), env, ctx);
    expect(assetRes.status).toBe(200);
    expect(assetRes.headers.get("Content-Type")).toContain("javascript");
    const assetBody = await assetRes.text();
    expect(assetBody).toContain("ctaOverlayConfig");
    expect(() => new Function(assetBody)).not.toThrow();

    // 4. Test CTA overlay with password protected link
    const pwdRes = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://secret-site.example.com",
          custom: "cta-locked",
          password: "my-overlay-pass",
          ctaOverlay: {
            enabled: true,
            bannerText: "Exclusive VIP preview",
            buttonText: "Join VIP",
            buttonUrl: "https://vip.example.com"
          }
        })
      }),
      env,
      ctx
    );
    expect(pwdRes.status).toBe(200);

    // Unlocking with correct password renders CTA overlay
    const unlockRes = await worker.fetch!(
      makeRequest("/cta-locked/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "password=my-overlay-pass"
      }),
      env,
      ctx
    );
    expect(unlockRes.status).toBe(200);
    const unlockHtml = await unlockRes.text();
    expect(unlockHtml).toContain('id="ctaOverlayConfig"');
    expect(unlockHtml).toContain("Exclusive VIP preview");

    // 5. Target blocking framing via X-Frame-Options renders Glassmorphic fallback card instead of broken iframe
    const blockedRes = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://blocked-video.org/watch",
          custom: "cta-blocked",
          ctaOverlay: {
            enabled: true,
            bannerText: "Watch & Subscribe",
            buttonText: "Subscribe",
            buttonUrl: "https://subscribe.example.com",
          },
        }),
      }),
      env,
      ctx
    );
    expect(blockedRes.status).toBe(200);

    const origFetch = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response(null, {
        status: 200,
        headers: { "X-Frame-Options": "SAMEORIGIN" },
      })) as typeof fetch;
    try {
      const fbRes = await worker.fetch!(makeRequest("/cta-blocked"), env, ctx);
      expect(fbRes.status).toBe(200);
      const fbHtml = await fbRes.text();
      expect(fbHtml).toContain("External Site Opens Directly");
      expect(fbHtml).toContain("Continue to blocked-video.org");
      expect(fbHtml).not.toContain("<iframe");
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  it("US-011: AI edge intelligence & threat shield studio", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    // 1. POST /api/ai/suggest returns contextual slugs and tags
    const sugRes = await worker.fetch!(
      makeRequest("/api/ai/suggest", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://github.com/facebook/react",
          title: "React UI Library",
        }),
      }),
      env,
      ctx
    );
    expect(sugRes.status).toBe(200);
    const sugData = (await sugRes.json()) as { ok: boolean; slugs: string[]; tags: string[] };
    expect(sugData.ok).toBe(true);
    expect(Array.isArray(sugData.slugs)).toBe(true);
    expect(sugData.slugs.length).toBeGreaterThanOrEqual(1);
    expect(sugData.slugs.some((s) => s.includes("react") || s.includes("github"))).toBe(true);
    expect(Array.isArray(sugData.tags)).toBe(true);

    // 2. POST /api/ai/metadata generates or extracts social preview metadata
    const metaRes = await worker.fetch!(
      makeRequest("/api/ai/metadata", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://example.com/products/wireless-headphones",
        }),
      }),
      env,
      ctx
    );
    expect(metaRes.status).toBe(200);
    const metaData = (await metaRes.json()) as { ok: boolean; ogTitle: string; ogDescription: string; tags: string[] };
    expect(metaData.ok).toBe(true);
    expect(typeof metaData.ogTitle).toBe("string");
    expect(metaData.ogTitle.length).toBeGreaterThan(0);
    expect(typeof metaData.ogDescription).toBe("string");
    expect(metaData.ogDescription.length).toBeGreaterThan(0);
    expect(Array.isArray(metaData.tags)).toBe(true);

    // 3. Pre-shortening threat scanner blocks phishing/malicious destination
    const badRes = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://malicious-phish-domain.com/login-verify-account-update",
        }),
      }),
      env,
      ctx
    );
    expect(badRes.status).toBe(400);
    const badData = (await badRes.json()) as { error: string };
    expect(badData.error).toContain("Destination URL flagged as deceptive");

    // 4. Dashboard serves AI Auto-Fill button
    const dashRes = await worker.fetch!(makeRequest("/"), env, ctx);
    expect(dashRes.status).toBe(200);
    const dashHtml = await dashRes.text();
    expect(dashHtml).toContain('id="aiAutoFillBtn"');
  });

  it("US-012: advanced real-time analytics & geo heatmap studio", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    // 1. Create link to test analytics & goal conversions
    const createRes = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({
          url: "https://myshop.example.com/checkout",
          custom: "goal-test-link",
        }),
      }),
      env,
      ctx
    );
    expect(createRes.status).toBe(200);

    // 2. Click the link with headers to populate click stream and geo metrics
    const clickRes = await worker.fetch!(
      makeRequest("/goal-test-link", {
        headers: {
          "CF-IPCountry": "US",
          "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)",
          Referer: "https://twitter.com/post/123",
        },
      }),
      env,
      ctx
    );
    expect(clickRes.status).toBe(302);

    // 3. GET /api/stream/clicks retrieves real-time click stream
    const streamRes = await worker.fetch!(makeRequest("/api/stream/clicks", { headers }), env, ctx);
    expect(streamRes.status).toBe(200);
    const streamData = (await streamRes.json()) as { ok: boolean; count: number; clicks: any[] };
    expect(streamData.ok).toBe(true);
    expect(streamData.count).toBeGreaterThanOrEqual(1);
    const clickItem = streamData.clicks.find((c) => c.slug === "goal-test-link");
    expect(clickItem).toBeDefined();
    expect(clickItem.country).toBe("US");
    expect(clickItem.device).toBe("mobile");

    // 4. POST /api/goals/track records conversion goal
    const goalRes = await worker.fetch!(
      makeRequest("/api/goals/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: "goal-test-link",
          goal: "purchase",
        }),
      }),
      env,
      ctx
    );
    expect(goalRes.status).toBe(200);
    const goalData = (await goalRes.json()) as { ok: boolean; count: number; conversionRate: string };
    expect(goalData.ok).toBe(true);
    expect(goalData.count).toBe(1);
    expect(goalData.conversionRate).toBe("100%");

    // 5. GET /api/analytics/:slug/export outputs CSV and JSON reports
    const exportCsvRes = await worker.fetch!(
      makeRequest("/api/analytics/goal-test-link/export?format=csv", { headers }),
      env,
      ctx
    );
    expect(exportCsvRes.status).toBe(200);
    expect(exportCsvRes.headers.get("Content-Type")).toContain("text/csv");
    expect(exportCsvRes.headers.get("Content-Disposition")).toContain('filename="tinylink-analytics-goal-test-link.csv"');
    const csvContent = await exportCsvRes.text();
    expect(csvContent).toContain("Total Clicks,1");
    expect(csvContent).toContain('"purchase",1');

    const exportJsonRes = await worker.fetch!(
      makeRequest("/api/analytics/goal-test-link/export?format=json", { headers }),
      env,
      ctx
    );
    expect(exportJsonRes.status).toBe(200);
    expect(exportJsonRes.headers.get("Content-Type")).toContain("application/json");
    const jsonContent = (await exportJsonRes.json()) as { slug: string; totalClicks: number; goals: any };
    expect(jsonContent.slug).toBe("goal-test-link");
    expect(jsonContent.totalClicks).toBe(1);
    expect(jsonContent.goals?.purchase).toBe(1);

    // 6. Verify frontend script includes export buttons and geo heatmap
    const appJsRes = await worker.fetch!(makeRequest("/assets/app.js"), env, ctx);
    expect(appJsRes.status).toBe(200);
    const appJs = await appJsRes.text();
    expect(appJs).toContain('id="modalExportCsvBtn"');
    expect(appJs).toContain('id="modalExportJsonBtn"');
    expect(appJs).toContain("buildWorldHeatmapHtml");
  });

  it("US-013: developer platform & scoped API key studio", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const adminHeaders = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    // 1. Unauthenticated requests to /api/keys return 401
    const unauthRes = await worker.fetch!(makeRequest("/api/keys", { method: "GET" }), env, ctx);
    expect(unauthRes.status).toBe(401);

    // 2. POST /api/keys provisions a scoped API key
    const createKeyRes = await worker.fetch!(
      makeRequest("/api/keys", {
        method: "POST",
        headers: adminHeaders,
        body: JSON.stringify({
          name: "CI/CD Pipeline Key",
          scopes: ["read:links", "write:links"],
          rateLimit: 30,
        }),
      }),
      env,
      ctx
    );
    expect(createKeyRes.status).toBe(201);
    const keyData = (await createKeyRes.json()) as { ok: boolean; token: string; key: any };
    expect(keyData.ok).toBe(true);
    expect(keyData.token).toMatch(/^tl_live_[0-9a-f]{32}$/);
    expect(keyData.key.name).toBe("CI/CD Pipeline Key");
    expect(keyData.key.scopes).toEqual(["read:links", "write:links"]);
    expect(keyData.key.rateLimit).toBe(30);

    const apiKeyToken = keyData.token;
    const apiKeyId = keyData.key.id;

    // 3. GET /api/keys lists provisioned keys
    const listKeysRes = await worker.fetch!(makeRequest("/api/keys", { headers: adminHeaders }), env, ctx);
    expect(listKeysRes.status).toBe(200);
    const listKeysData = (await listKeysRes.json()) as { ok: boolean; keys: any[] };
    expect(listKeysData.ok).toBe(true);
    expect(listKeysData.keys.some((k) => k.id === apiKeyId)).toBe(true);

    // 4. API key authentication validates key scopes and returns X-RateLimit-* headers
    // 4a. Shorten link with X-API-Key header (write:links is permitted)
    const shortenRes = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": apiKeyToken,
        },
        body: JSON.stringify({
          url: "https://stripe.com/developer",
          custom: "scoped-key-link",
        }),
      }),
      env,
      ctx
    );
    expect(shortenRes.status).toBe(200);
    expect(shortenRes.headers.get("X-RateLimit-Limit")).toBe("30");
    expect(shortenRes.headers.has("X-RateLimit-Remaining")).toBe(true);
    expect(shortenRes.headers.has("X-RateLimit-Reset")).toBe(true);

    // 4b. GET /api/list using Authorization: Bearer tl_live_... (read:links is permitted)
    const listWithKeyRes = await worker.fetch!(
      makeRequest("/api/list", {
        headers: {
          Authorization: `Bearer ${apiKeyToken}`,
        },
      }),
      env,
      ctx
    );
    expect(listWithKeyRes.status).toBe(200);
    expect(listWithKeyRes.headers.get("X-RateLimit-Limit")).toBe("30");

    // 4c. DELETE /api/urls/:slug with a key lacking delete:links returns 403 Forbidden
    const deleteForbiddenRes = await worker.fetch!(
      makeRequest("/api/urls/scoped-key-link", {
        method: "DELETE",
        headers: {
          "X-API-Key": apiKeyToken,
        },
      }),
      env,
      ctx
    );
    expect(deleteForbiddenRes.status).toBe(403);
    const forbiddenData = (await deleteForbiddenRes.json()) as { error: string };
    expect(forbiddenData.error).toContain("delete:links");

    // 5. DELETE /api/keys/:id revokes the key
    const revokeRes = await worker.fetch!(
      makeRequest(`/api/keys/${apiKeyId}`, {
        method: "DELETE",
        headers: adminHeaders,
      }),
      env,
      ctx
    );
    expect(revokeRes.status).toBe(200);
    const revokeData = (await revokeRes.json()) as { ok: boolean; deleted: string };
    expect(revokeData.ok).toBe(true);
    expect(revokeData.deleted).toBe(apiKeyId);

    // 5b. Revoked key now fails authentication
    const revokedUseRes = await worker.fetch!(
      makeRequest("/api/list", {
        headers: {
          "X-API-Key": apiKeyToken,
        },
      }),
      env,
      ctx
    );
    expect(revokedUseRes.status).toBe(401);

    // 6. GET /api/docs serves OpenAPI documentation and playground
    const docsRes = await worker.fetch!(makeRequest("/api/docs"), env, ctx);
    expect(docsRes.status).toBe(200);
    expect(docsRes.headers.get("Content-Type")).toContain("text/html");
    const docsHtml = await docsRes.text();
    expect(docsHtml).toContain("TinyLink Developer Platform");
    expect(docsHtml).toContain("OpenAPI 3.1");
    expect(docsHtml).toContain("/assets/docs.js");

    // 7. GET /assets/docs.js serves interactive playground script
    const docsJsRes = await worker.fetch!(makeRequest("/assets/docs.js"), env, ctx);
    expect(docsJsRes.status).toBe(200);
    expect(docsJsRes.headers.get("Content-Type")).toContain("application/javascript");
    const docsJs = await docsJsRes.text();
    expect(docsJs).toContain("docsSendBtn");

    // 8. Dashboard HTML includes the API Keys launcher button
    const dashRes = await worker.fetch!(makeRequest("/"), env, ctx);
    expect(dashRes.status).toBe(200);
    const dashHtml = await dashRes.text();
    expect(dashHtml).toContain('id="apiKeysBtn"');
  });

  it("US-014: custom domain multi-tenancy manager & branded 404 studio", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const adminHeaders = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    // 1. Unauthenticated requests to /api/domains return 401
    const unauthRes = await worker.fetch!(makeRequest("/api/domains", { method: "GET" }), env, ctx);
    expect(unauthRes.status).toBe(401);

    // 2. POST /api/domains provisions a custom domain with rootRedirect and custom404Html
    const custom404 = '<!DOCTYPE html><html><body><h1 id="brandTitle">Custom Branded 404 for MyBrand</h1></body></html>';
    const registerRes = await worker.fetch!(
      makeRequest("/api/domains", {
        method: "POST",
        headers: adminHeaders,
        body: JSON.stringify({
          domain: "tinylink.devs.li",
          rootRedirect: "https://varshudev.portfolio.example.com",
          custom404Html: custom404,
        }),
      }),
      env,
      ctx
    );
    expect(registerRes.status).toBe(201);
    const regData = (await registerRes.json()) as { ok: boolean; domain: any };
    expect(regData.ok).toBe(true);
    expect(regData.domain.domain).toBe("tinylink.devs.li");
    expect(regData.domain.rootRedirect).toBe("https://varshudev.portfolio.example.com/");
    expect(regData.domain.custom404Html).toBe(custom404);

    // 3. GET /api/domains lists the active custom domains
    const listRes = await worker.fetch!(makeRequest("/api/domains", { headers: adminHeaders }), env, ctx);
    expect(listRes.status).toBe(200);
    const listData = (await listRes.json()) as { ok: boolean; domains: any[] };
    expect(listData.ok).toBe(true);
    expect(listData.domains.some((d) => d.domain === "tinylink.devs.li")).toBe(true);

    // 4. Dynamic routing: Root request on custom domain redirects to configured rootRedirect
    const rootCustomRes = await worker.fetch!(
      makeRequest("/", {
        headers: {
          Host: "tinylink.devs.li",
        },
      }),
      env,
      ctx
    );
    expect(rootCustomRes.status).toBe(302);
    expect(rootCustomRes.headers.get("Location")).toBe("https://varshudev.portfolio.example.com/");

    // 5. Dynamic routing: Existing short link accessed through custom domain redirects properly
    await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers: adminHeaders,
        body: JSON.stringify({
          url: "https://myproduct.example.com/special-deal",
          custom: "special-deal",
        }),
      }),
      env,
      ctx
    );
    const linkCustomRes = await worker.fetch!(
      makeRequest("/special-deal", {
        headers: {
          Host: "tinylink.devs.li",
        },
      }),
      env,
      ctx
    );
    expect(linkCustomRes.status).toBe(302);
    expect(linkCustomRes.headers.get("Location")).toBe("https://myproduct.example.com/special-deal");

    // 6. Dynamic routing: Missing slug on custom domain renders custom branded 404 page
    const missingRes = await worker.fetch!(
      makeRequest("/non-existent-link", {
        headers: {
          Host: "tinylink.devs.li",
        },
      }),
      env,
      ctx
    );
    expect(missingRes.status).toBe(404);
    expect(missingRes.headers.get("Content-Type")).toContain("text/html");
    expect(missingRes.headers.get("X-Custom-Domain")).toBe("tinylink.devs.li");
    const missingHtml = await missingRes.text();
    expect(missingHtml).toContain("Custom Branded 404 for MyBrand");

    // 7. DELETE /api/domains/:domain disconnects the custom domain
    const deleteRes = await worker.fetch!(
      makeRequest("/api/domains/tinylink.devs.li", {
        method: "DELETE",
        headers: adminHeaders,
      }),
      env,
      ctx
    );
    expect(deleteRes.status).toBe(200);
    const deleteData = (await deleteRes.json()) as { ok: boolean; deleted: string };
    expect(deleteData.ok).toBe(true);
    expect(deleteData.deleted).toBe("tinylink.devs.li");

    // 8. Confirm domain is deleted from index
    const finalListRes = await worker.fetch!(makeRequest("/api/domains", { headers: adminHeaders }), env, ctx);
    const finalListData = (await finalListRes.json()) as { ok: boolean; domains: any[] };
    expect(finalListData.domains.some((d) => d.domain === "tinylink.devs.li")).toBe(false);

    // 9. Verify frontend application script includes domain management studio
    const appJsRes = await worker.fetch!(makeRequest("/assets/app.js"), env, ctx);
    const appJs = await appJsRes.text();
    expect(appJs).toContain("openDomainsModal");
    expect(appJs).toContain("openApiKeysModal");
  });

  it("US-015: Cloudflare D1 telemetry dual-write & SQL analytics endpoint", async () => {
    const clickRows: any[] = [];
    const goalRows: any[] = [];
    const sentinelRows: any[] = [];

    const mockD1 = {
      prepare(sql: string) {
        let params: unknown[] = [];
        const stmt = {
          bind(...args: unknown[]) {
            params = args;
            return stmt;
          },
          async run() {
            if (sql.includes("INSERT INTO click_events")) {
              clickRows.push({
                slug: params[0],
                timestamp: params[1],
                country: params[2],
                device: params[3],
                referrer: params[4],
                destination: params[5],
                split_label: params[6],
              });
            } else if (sql.includes("INSERT INTO goal_conversions")) {
              goalRows.push({ slug: params[0], goal: params[1], ts: params[2] });
            } else if (sql.includes("INSERT INTO sentinel_logs")) {
              sentinelRows.push({
                slug: params[0],
                ok: params[1],
                status: params[2],
                latency_ms: params[3],
                checked_at: params[4],
              });
            }
            return { success: true };
          },
          async all() {
            if (sql.includes("FROM click_events")) {
              const filtered = sql.includes("WHERE LOWER(slug)")
                ? clickRows.filter((r) => String(r.slug).toLowerCase() === String(params[0]).toLowerCase())
                : clickRows;
              return { results: [...filtered].reverse() };
            }
            if (sql.includes("FROM goal_conversions")) {
              const filtered = sql.includes("WHERE LOWER(slug)")
                ? goalRows.filter((r) => String(r.slug).toLowerCase() === String(params[0]).toLowerCase())
                : goalRows;
              const counts = new Map<string, number>();
              for (const g of filtered) counts.set(g.goal, (counts.get(g.goal) || 0) + 1);
              return {
                results: Array.from(counts.entries()).map(([goal, count]) => ({ goal, count })),
              };
            }
            if (sql.includes("FROM sentinel_logs")) {
              return { results: [...sentinelRows].reverse() };
            }
            return { results: [] };
          },
        };
        return stmt;
      },
    } as unknown as D1Database;

    const env = makeEnv({ DB: mockD1 });
    const { ctx, flush } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    // 1. Shorten link & trigger redirect click
    await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({ url: "https://docs.example.com/v6", custom: "d1-track" }),
      }),
      env,
      ctx
    );

    const clickRes = await worker.fetch!(
      makeRequest("/d1-track", { headers: { "CF-IPCountry": "IN", "User-Agent": "Mozilla/5.0 (Linux; Android 14)" } }),
      env,
      ctx
    );
    expect(clickRes.status).toBe(302);
    await flush();

    // 2. Track conversion goal
    await worker.fetch!(
      makeRequest("/api/goals/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: "d1-track", goal: "signup" }),
      }),
      env,
      ctx
    );
    await flush();

    // 3. Query /api/stream/clicks (reads from D1) & /api/telemetry/d1
    const streamRes = await worker.fetch!(makeRequest("/api/stream/clicks?slug=d1-track", { headers }), env, ctx);
    expect(streamRes.status).toBe(200);
    const streamJson = (await streamRes.json()) as { ok: boolean; source: string; clicks: any[] };
    expect(streamJson.source).toBe("d1");
    expect(streamJson.clicks.length).toBe(1);
    expect(streamJson.clicks[0].country).toBe("IN");

    const d1Res = await worker.fetch!(makeRequest("/api/telemetry/d1?slug=d1-track", { headers }), env, ctx);
    expect(d1Res.status).toBe(200);
    const d1Data = (await d1Res.json()) as { ok: boolean; backend: string; recentClicks: any[]; goalTotals: any[] };
    expect(d1Data.backend).toBe("d1");
    expect(d1Data.recentClicks.length).toBe(1);
    expect(d1Data.goalTotals[0]).toEqual({ goal: "signup", count: 1 });

    // 4. Verify KV fallback works seamlessly when DB is undefined
    const kvEnv = makeEnv();
    const kvTelemetryRes = await worker.fetch!(makeRequest("/api/telemetry/d1", { headers }), kvEnv, ctx);
    expect(kvTelemetryRes.status).toBe(200);
    const kvTelemetry = (await kvTelemetryRes.json()) as { ok: boolean; backend: string };
    expect(kvTelemetry.backend).toBe("kv");
  });

  it("US-016: real-time DNS-over-HTTPS verification for custom domains", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    await worker.fetch!(
      makeRequest("/api/domains", {
        method: "POST",
        headers,
        body: JSON.stringify({ domain: "tinylink.devs.li" }),
      }),
      env,
      ctx
    );

    const origFetch = globalThis.fetch;
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const urlStr = typeof input === "string" ? input : input.toString();
      if (urlStr.includes("cloudflare-dns.com/dns-query") && urlStr.includes("type=CNAME")) {
        return new Response(
          JSON.stringify({
            Status: 0,
            Answer: [{ type: 5, data: "tinylink-a6i.pages.dev." }],
          }),
          { status: 200, headers: { "Content-Type": "application/dns-json" } }
        );
      }
      return new Response("{}", { status: 404 });
    }) as typeof fetch;

    try {
      const verifyRes = await worker.fetch!(
        makeRequest("/api/domains/tinylink.devs.li/verify", { method: "POST", headers }),
        env,
        ctx
      );
      expect(verifyRes.status).toBe(200);
      const verifyData = (await verifyRes.json()) as { ok: boolean; verified: boolean; domain: any; answers: any[] };
      expect(verifyData.ok).toBe(true);
      expect(verifyData.verified).toBe(true);
      expect(verifyData.domain.dnsVerified).toBe(true);
      expect(verifyData.domain.dnsRecordType).toBe("CNAME");
      expect(verifyData.domain.dnsTarget).toBe("tinylink-a6i.pages.dev");
    } finally {
      globalThis.fetch = origFetch;
    }

    const appJsRes = await worker.fetch!(makeRequest("/assets/app.js"), env, ctx);
    const appJs = await appJsRes.text();
    expect(appJs).toContain("verify-domain-btn");
  });

  it("US-017: workspaces organization, live HTML OG extraction & hardened threat shield", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    // 1. Shorten links in distinct workspaces & verify workspace filtering
    const c1 = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({ url: "https://acme.example.com/q1", custom: "acme-q1", workspace: "Client Acme" }),
      }),
      env,
      ctx
    );
    expect(c1.status).toBe(200);
    const c1Data = (await c1.json()) as { workspace: string };
    expect(c1Data.workspace).toBe("Client Acme");

    await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({ url: "https://personal.example.com/blog", custom: "my-blog", workspace: "Personal" }),
      }),
      env,
      ctx
    );

    const wsFilterRes = await worker.fetch!(
      makeRequest("/api/list?workspace=Client%20Acme", { headers }),
      env,
      ctx
    );
    expect(wsFilterRes.status).toBe(200);
    const wsFilterData = (await wsFilterRes.json()) as { urls: any[] };
    expect(wsFilterData.urls.length).toBe(1);
    expect(wsFilterData.urls[0].slug).toBe("acme-q1");

    const wsSummaryRes = await worker.fetch!(makeRequest("/api/workspaces", { headers }), env, ctx);
    expect(wsSummaryRes.status).toBe(200);
    const wsSummary = (await wsSummaryRes.json()) as { ok: boolean; workspaces: any[] };
    expect(wsSummary.workspaces.some((w) => w.name === "Client Acme" && w.count === 1)).toBe(true);

    // 2. Hardened Threat Shield blocks disposable TLD credential phishing URLs
    const threatRes = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({ url: "https://secure-wallet-login.tk/verify" }),
      }),
      env,
      ctx
    );
    expect(threatRes.status).toBe(400);

    // 3. Real HTML OG metadata extractor unescapes entities safely
    const origFetch = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response(
        '<html><head><meta property="og:title" content="Stripe &amp; Co Docs"><meta name="twitter:description" content="Fast payments API"></head></html>',
        { status: 200, headers: { "Content-Type": "text/html" } }
      )) as typeof fetch;
    try {
      const metaRes = await worker.fetch!(
        makeRequest("/api/ai/metadata", {
          method: "POST",
          headers,
          body: JSON.stringify({ url: "https://stripe.com/docs" }),
        }),
        env,
        ctx
      );
      expect(metaRes.status).toBe(200);
      const metaData = (await metaRes.json()) as { ogTitle: string; ogDescription: string };
      expect(metaData.ogTitle).toContain("Stripe &amp; Co Docs");
      expect(metaData.ogDescription).toBe("Fast payments API");
    } finally {
      globalThis.fetch = origFetch;
    }

    // 4. Dashboard UI includes workspace input & filter
    const dashHtml = await (await worker.fetch!(makeRequest("/"), env, ctx)).text();
    expect(dashHtml).toContain('id="workspaceInput"');
    expect(dashHtml).toContain('id="workspaceFilterSelect"');

    // 5. Defensive Pages guard: /api/health and /icon.svg do not crash when URL_KV binding is missing
    const partialEnv = { ADMIN_TOKEN: "test-secret-token" } as unknown as Env;
    const healthMissingKv = await worker.fetch!(makeRequest("/api/health"), partialEnv, ctx);
    expect(healthMissingKv.status).toBe(200);
    const iconMissingKv = await worker.fetch!(makeRequest("/icon.svg"), partialEnv, ctx);
    expect(iconMissingKv.status).toBe(200);
  });

  it("supports v7.0 audit logs, batch updates, SSE click stream with Server-Timing, and WCAG a11y + valid JS", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = {
      Authorization: `Bearer ${env.ADMIN_TOKEN}`,
      "Content-Type": "application/json",
    };

    // 1. Create two links -> should record audit events
    const res1 = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({ url: "https://example.com/v7-one", custom: "v7-one", tags: ["alpha"] }),
      }),
      env,
      ctx
    );
    expect(res1.status).toBe(200);

    const res2 = await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({ url: "https://example.com/v7-two", custom: "v7-two", tags: ["beta"] }),
      }),
      env,
      ctx
    );
    expect(res2.status).toBe(200);

    // 2. Batch update workspace + tags
    const batchRes = await worker.fetch!(
      makeRequest("/api/links/batch-update", {
        method: "POST",
        headers,
        body: JSON.stringify({
          slugs: ["v7-one", "v7-two"],
          workspace: "Growth",
          addTags: ["q4", "Alpha"],
          removeTags: ["beta"],
        }),
      }),
      env,
      ctx
    );
    expect(batchRes.status).toBe(200);
    const batchData = (await batchRes.json()) as { ok: boolean; count: number; updated: any[] };
    expect(batchData.ok).toBe(true);
    expect(batchData.count).toBe(2);
    expect(batchData.updated[0].workspace).toBe("Growth");
    expect(batchData.updated[0].tags).toContain("q4");
    expect(batchData.updated[1].tags).not.toContain("beta");

    // Batch limit guard (>50 slugs)
    const tooMany = Array.from({ length: 51 }, (_, i) => `slug-${i}`);
    const capRes = await worker.fetch!(
      makeRequest("/api/links/batch-update", {
        method: "POST",
        headers,
        body: JSON.stringify({ slugs: tooMany, workspace: "X" }),
      }),
      env,
      ctx
    );
    expect(capRes.status).toBe(400);

    // 3. Audit trail records link.create and link.batch_update
    const auditRes = await worker.fetch!(makeRequest("/api/audit?limit=10", { headers }), env, ctx);
    expect(auditRes.status).toBe(200);
    const auditData = (await auditRes.json()) as { ok: boolean; logs: any[] };
    expect(auditData.ok).toBe(true);
    expect(auditData.logs.some((l) => l.action === "link.batch_update" && l.actor === "admin")).toBe(true);
    expect(auditData.logs.some((l) => l.action === "link.create" && l.target === "v7-one")).toBe(true);

    // 4. Redirect emits Server-Timing header & logs click, SSE /api/stream/live streams snapshot
    const redirRes = await worker.fetch!(makeRequest("/v7-one"), env, ctx);
    expect(redirRes.status).toBe(302);
    expect(redirRes.headers.get("Server-Timing")).toMatch(/^kv;dur=\d+/);

    const sseRes = await worker.fetch!(makeRequest("/api/stream/live?once=1&slug=v7-one", { headers }), env, ctx);
    expect(sseRes.status).toBe(200);
    expect(sseRes.headers.get("Content-Type")).toContain("text/event-stream");
    const sseBody = await sseRes.text();
    expect(sseBody).toContain("event: snapshot");
    expect(sseBody).toContain('"clicks"');

    // 5. Accessibility & zero-syntax-error JS check
    const dashHtml = await (await worker.fetch!(makeRequest("/"), env, ctx)).text();
    expect(dashHtml).toContain('<meta name="description"');
    expect(dashHtml).toContain('<h2 class="vault-title" id="vaultHeading">');
    expect(dashHtml).toContain('id="maxClicksCustom" class="adv-input mono" aria-label="Custom click count"');
    expect(dashHtml).toContain('id="expiredUrlInput" class="adv-input" aria-label="Expired redirect URL"');
    expect(dashHtml).toContain('id="importFileInput" accept=".json,application/json" aria-label="Import JSON backup file"');
    expect(dashHtml).toContain('id="auditLogBtn"');
    expect(dashHtml).toContain('id="liveStreamBtn"');
    expect(dashHtml).toContain('id="bulkWorkspaceBtn"');
    expect(dashHtml).toContain('id="bulkTagBtn"');

    const appJs = await (await worker.fetch!(makeRequest("/assets/app.js"), env, ctx)).text();
    expect(() => new Function(appJs)).not.toThrow();
  });

  it("supports v8.0 webhook delivery ledger with X-TinyLink-Delivery/Timestamp, audit CSV export with formula guard, telemetry range, and /api/docs JS + form", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = {
      Authorization: `Bearer ${env.ADMIN_TOKEN}`,
      "Content-Type": "application/json",
    };

    // 1. Audit log CSV export + formula injection neutralization & ?q= search
    await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({ url: "https://example.com/v8-item", custom: "v8-csv" }),
      }),
      env,
      ctx
    );

    const searchAuditRes = await worker.fetch!(
      makeRequest("/api/audit?q=v8-csv", { headers }),
      env,
      ctx
    );
    expect(searchAuditRes.status).toBe(200);
    const searchAuditData = (await searchAuditRes.json()) as { logs: any[] };
    expect(searchAuditData.logs.length).toBe(1);
    expect(searchAuditData.logs[0].target).toBe("v8-csv");

    const csvRes = await worker.fetch!(
      makeRequest("/api/audit?format=csv", { headers }),
      env,
      ctx
    );
    expect(csvRes.status).toBe(200);
    expect(csvRes.headers.get("Content-Type")).toContain("text/csv");
    expect(csvRes.headers.get("Content-Disposition")).toContain("tinylink-audit.csv");
    const csvBody = await csvRes.text();
    expect(csvBody).toContain("id,ts,actor,action,target,details");
    expect(csvBody).toContain("v8-csv");

    // 2. Webhook delivery test ping includes X-TinyLink-Delivery + X-TinyLink-Timestamp and writes to delivery ledger
    const origFetch = globalThis.fetch;
    let capturedHeaders: Record<string, string> = {};
    globalThis.fetch = (async (_url: RequestInfo | URL, init?: RequestInit) => {
      capturedHeaders = (init?.headers as Record<string, string>) || {};
      return new Response('{"ok":true}', { status: 202 });
    }) as typeof fetch;

    try {
      const pingRes = await worker.fetch!(
        makeRequest("/api/settings/webhooks/test", {
          method: "POST",
          headers,
          body: JSON.stringify({ url: "https://hooks.example.com/ingest", secret: "whsec_v8" }),
        }),
        env,
        ctx
      );
      expect(pingRes.status).toBe(200);
      expect(capturedHeaders["X-TinyLink-Delivery"]).toBeTruthy();
      expect(capturedHeaders["X-TinyLink-Timestamp"]).toMatch(/^\d+$/);
      expect(capturedHeaders["X-TinyLink-Signature"]).toMatch(/^sha256=/);
    } finally {
      globalThis.fetch = origFetch;
    }

    const delivRes = await worker.fetch!(
      makeRequest("/api/webhooks/deliveries?limit=10", { headers }),
      env,
      ctx
    );
    expect(delivRes.status).toBe(200);
    const delivData = (await delivRes.json()) as { ok: boolean; deliveries: any[] };
    expect(delivData.ok).toBe(true);
    expect(delivData.deliveries.length).toBeGreaterThanOrEqual(1);
    expect(delivData.deliveries[0].status).toBe(202);
    expect(delivData.deliveries[0].event).toBe("test.ping");

    // 3. Telemetry D1 endpoint handles ?range=24h gracefully
    const telRes = await worker.fetch!(
      makeRequest("/api/telemetry/d1?range=24h", { headers }),
      env,
      ctx
    );
    expect(telRes.status).toBe(200);
    const telData = (await telRes.json()) as { ok: boolean; range: string };
    expect(telData.ok).toBe(true);
    expect(telData.range).toBe("24h");

    // 4. Docs page uses accessible form wrapper & valid JS
    const docsHtml = await (await worker.fetch!(makeRequest("/api/docs"), env, ctx)).text();
    expect(docsHtml).toContain('id="docsPlaygroundForm"');
    expect(docsHtml).toContain('value="audit_list"');
    expect(docsHtml).toContain('value="webhook_deliveries"');
    const docsJs = await (await worker.fetch!(makeRequest("/assets/docs.js"), env, ctx)).text();
    expect(() => new Function(docsJs)).not.toThrow();
  });

  it("supports v9.0 maintenance telemetry prune endpoint and glassmorphic public templates", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();

    // Unauthenticated maintenance call should be rejected
    const unauthRes = await worker.fetch!(
      makeRequest("/api/maintenance/prune", { method: "POST" }),
      env,
      ctx
    );
    expect(unauthRes.status).toBe(401);

    // Mock D1 pruning deletes across tables
    const pruneQueries: string[] = [];
    const envWithDb = {
      ...env,
      DB: {
        prepare(sql: string) {
          return {
            bind() {
              return {
                async run() {
                  pruneQueries.push(sql);
                  return { success: true, meta: { changes: 3 } };
                },
                async all() {
                  return { results: [] };
                },
              };
            },
          };
        },
      } as unknown as D1Database,
    };

    const pruneRes = await worker.fetch!(
      makeRequest("/api/maintenance/prune", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.ADMIN_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ clickDays: 60, auditDays: 45, deliveryDays: 14, sentinelDays: 14 }),
      }),
      envWithDb,
      ctx
    );
    expect(pruneRes.status).toBe(200);
    const pruneData = (await pruneRes.json()) as {
      ok: boolean;
      backend: string;
      deleted: { clickEvents: number; auditLogs: number; webhookDeliveries: number; sentinelLogs: number };
    };
    expect(pruneData.ok).toBe(true);
    expect(pruneData.backend).toBe("d1");
    expect(pruneData.deleted.clickEvents).toBe(3);
    expect(pruneData.deleted.webhookDeliveries).toBe(3);
    expect(pruneQueries.some((q) => q.includes("DELETE FROM click_events"))).toBe(true);
    expect(pruneQueries.some((q) => q.includes("DELETE FROM audit_logs"))).toBe(true);

    // Public 404 status page & public stats page render frosted iOS glassmorphic cards
    const notFoundHtml = await (await worker.fetch!(makeRequest("/definitely-missing-slug-999"), env, ctx)).text();
    expect(notFoundHtml).toContain("backdrop-filter: blur(24px)");
    expect(notFoundHtml).toContain("border-radius: 24px");

    await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers: { Authorization: `Bearer ${env.ADMIN_TOKEN}`, "Content-Type": "application/json" },
        body: JSON.stringify({ url: "https://example.com/glass-stats", custom: "glass-stats", publicStats: true }),
      }),
      env,
      ctx
    );
    const statsHtml = await (await worker.fetch!(makeRequest("/s/glass-stats"), env, ctx)).text();
    expect(statsHtml).toContain("backdrop-filter: blur(24px)");
    expect(statsHtml).toContain("border-radius: 24px");
  });

  it("returns v10.0 D1/KV aggregate breakdowns in /api/telemetry/d1 and renders Telemetry console view", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = { Authorization: `Bearer ${env.ADMIN_TOKEN}`, "Content-Type": "application/json" };

    // Populate KV click stream & link
    await worker.fetch!(
      makeRequest("/api/shorten", {
        method: "POST",
        headers,
        body: JSON.stringify({ url: "https://example.com/tel-1", custom: "tel-one" }),
      }),
      env,
      ctx
    );
    await worker.fetch!(
      makeRequest("/tel-one", { headers: { "CF-IPCountry": "US", "User-Agent": "Mozilla/5.0 (iPhone)" } }),
      env,
      ctx
    );

    const telRes = await worker.fetch!(makeRequest("/api/telemetry/d1?range=7d", { headers }), env, ctx);
    expect(telRes.status).toBe(200);
    const telData = (await telRes.json()) as {
      ok: boolean;
      range: string;
      summary: { totalClicks: number; uniqueSlugs: number };
      topSlugs: Array<{ slug: string; count: number }>;
      countryBreakdown: Array<{ country: string; count: number }>;
      deviceBreakdown: Array<{ device: string; count: number }>;
      timeline: Array<{ bucket: string; count: number }>;
    };
    expect(telData.ok).toBe(true);
    expect(telData.range).toBe("7d");
    expect(telData.summary.totalClicks).toBeGreaterThanOrEqual(1);
    expect(telData.summary.uniqueSlugs).toBeGreaterThanOrEqual(1);
    expect(telData.topSlugs[0].slug).toBe("tel-one");
    expect(telData.countryBreakdown.some((c) => c.country === "US")).toBe(true);
    expect(telData.timeline.length).toBeGreaterThanOrEqual(1);

    const dashHtml = await (await worker.fetch!(makeRequest("/"), env, ctx)).text();
    expect(dashHtml).toContain('id="navTelemetryBtn"');
    expect(dashHtml).toContain('id="viewTelemetry"');
    expect(dashHtml).toContain('id="telemetryRangePills"');

    const appJs = await (await worker.fetch!(makeRequest("/assets/app.js"), env, ctx)).text();
    expect(() => new Function(appJs)).not.toThrow();
    expect(appJs).toContain("loadGlobalTelemetry");
  });

  it("auto-retries failed 5xx webhook deliveries and replays stored payloads via /api/webhooks/deliveries/:id/replay", async () => {
    const env = makeEnv();
    const { ctx, flush } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    let webhookCalls = 0;
    let shouldSucceed = false;
    const originalFetch = globalThis.fetch;
    try {
      globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
        const urlStr = typeof input === "string" ? input : (input as Request).url;
        if (urlStr.includes("hooks.example.com/v11")) {
          webhookCalls++;
          if (shouldSucceed) {
            return new Response("Accepted", { status: 200 });
          }
          return new Response("Bad Gateway", { status: 502 });
        }
        return originalFetch(input, init);
      };

      // Configure webhook URL
      const cfgRes = await worker.fetch!(
        makeRequest("/api/settings/webhooks", {
          method: "POST",
          headers,
          body: JSON.stringify({
            enabled: true,
            url: "https://hooks.example.com/v11",
            secret: "v11-secret",
            events: { onClicked: true, onLimitReached: true, onExpired: true },
          }),
        }),
        env,
        ctx
      );
      expect(cfgRes.status).toBe(200);

      // Create link and fire link.clicked event while receiver returns 502 -> auto-retries 1x (total 2 calls)
      const createRes = await worker.fetch!(
        makeRequest("/api/shorten", {
          method: "POST",
          headers,
          body: JSON.stringify({ url: "https://example.com/v11-hook", custom: "v11-hook" }),
        }),
        env,
        ctx
      );
      expect(createRes.status).toBe(200);

      const clickRes = await worker.fetch!(
        makeRequest("/v11-hook", { headers: { "User-Agent": "Mozilla/5.0", "CF-IPCountry": "US" } }),
        env,
        ctx
      );
      expect(clickRes.status).toBe(302);
      await flush();

      expect(webhookCalls).toBe(2);

      // Inspect delivery log
      const logRes = await worker.fetch!(makeRequest("/api/webhooks/deliveries", { headers }), env, ctx);
      expect(logRes.status).toBe(200);
      const logData = (await logRes.json()) as {
        deliveries: Array<{ id: string; ok: boolean; status: number; slug: string; hasPayload?: boolean; attempts?: number }>;
      };
      expect(logData.deliveries.length).toBeGreaterThanOrEqual(1);
      const failedEntry = logData.deliveries[0];
      expect(failedEntry.ok).toBe(false);
      expect(failedEntry.status).toBe(502);
      expect(failedEntry.slug).toBe("v11-hook");
      expect(failedEntry.hasPayload).toBe(true);
      expect(failedEntry.attempts).toBe(2);

      // Receiver recovers; replay manually via POST /api/webhooks/deliveries/:id/replay
      shouldSucceed = true;
      const replayRes = await worker.fetch!(
        makeRequest(`/api/webhooks/deliveries/${encodeURIComponent(failedEntry.id)}/replay`, {
          method: "POST",
          headers,
        }),
        env,
        ctx
      );
      expect(replayRes.status).toBe(200);
      const replayData = (await replayRes.json()) as {
        ok: boolean;
        status: number;
        replayedFrom: string;
        deliveryId: string;
      };
      expect(replayData.ok).toBe(true);
      expect(replayData.status).toBe(200);
      expect(replayData.replayedFrom).toBe(failedEntry.id);

      const logAfterRes = await worker.fetch!(makeRequest("/api/webhooks/deliveries", { headers }), env, ctx);
      const logAfter = (await logAfterRes.json()) as {
        deliveries: Array<{ ok: boolean; status: number; slug: string }>;
      };
      expect(logAfter.deliveries[0].ok).toBe(true);
      expect(logAfter.deliveries[0].status).toBe(200);
      expect(logAfter.deliveries[0].slug).toBe("v11-hook");

      // Missing delivery returns 404
      const missingReplay = await worker.fetch!(
        makeRequest("/api/webhooks/deliveries/does-not-exist/replay", { method: "POST", headers }),
        env,
        ctx
      );
      expect(missingReplay.status).toBe(404);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it("traces multi-hop redirects safely via POST /api/links/:slug/probe, detects frame restrictions, and blocks SSRF hops", async () => {
    const env = makeEnv();
    const { ctx } = makeCtx();
    const headers = { "Content-Type": "application/json", "X-Auth-Token": "test-secret-token" };

    const originalFetch = globalThis.fetch;
    try {
      globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
        const urlStr = typeof input === "string" ? input : (input as Request).url;
        if (urlStr === "https://trace.example.com/start") {
          return new Response(null, {
            status: 302,
            headers: { Location: "https://trace.example.com/final" },
          });
        }
        if (urlStr === "https://trace.example.com/final") {
          return new Response("OK", {
            status: 200,
            headers: { "X-Frame-Options": "DENY" },
          });
        }
        if (urlStr === "https://trace.example.com/ssrf-hop") {
          return new Response(null, {
            status: 302,
            headers: { Location: "http://127.0.0.1/internal" },
          });
        }
        return originalFetch(input, init);
      };

      await worker.fetch!(
        makeRequest("/api/shorten", {
          method: "POST",
          headers,
          body: JSON.stringify({ url: "https://trace.example.com/start", custom: "probe-ok" }),
        }),
        env,
        ctx
      );

      const probeRes = await worker.fetch!(
        makeRequest("/api/links/probe-ok/probe", { method: "POST", headers }),
        env,
        ctx
      );
      expect(probeRes.status).toBe(200);
      const probeData = (await probeRes.json()) as {
        ok: boolean;
        slug: string;
        hops: Array<{ hop: number; url: string; status: number }>;
        finalUrl: string;
        frameBlocked: boolean;
        xFrameOptions: string | null;
      };
      expect(probeData.ok).toBe(true);
      expect(probeData.hops.length).toBe(2);
      expect(probeData.hops[0].status).toBe(302);
      expect(probeData.hops[1].status).toBe(200);
      expect(probeData.finalUrl).toBe("https://trace.example.com/final");
      expect(probeData.frameBlocked).toBe(true);
      expect(probeData.xFrameOptions).toBe("DENY");

      // SSRF redirect hop should be blocked at hop 2 without fetching 127.0.0.1
      await worker.fetch!(
        makeRequest("/api/shorten", {
          method: "POST",
          headers,
          body: JSON.stringify({ url: "https://trace.example.com/ssrf-hop", custom: "probe-ssrf" }),
        }),
        env,
        ctx
      );
      const ssrfRes = await worker.fetch!(
        makeRequest("/api/links/probe-ssrf/probe", { method: "POST", headers }),
        env,
        ctx
      );
      expect(ssrfRes.status).toBe(200);
      const ssrfData = (await ssrfRes.json()) as {
        hops: Array<{ hop: number; url: string; status: number }>;
      };
      expect(ssrfData.hops.length).toBe(2);
      expect(ssrfData.hops[1].url).toBe("http://127.0.0.1/internal");
      expect(ssrfData.hops[1].status).toBe(400);

      // UI bundle check: replay, clone link, and hop tracer controls are present & valid JS
      const appJs = await (await worker.fetch!(makeRequest("/assets/app.js"), env, ctx)).text();
      expect(() => new Function(appJs)).not.toThrow();
      expect(appJs).toContain("webhook-replay-btn");
      expect(appJs).toContain("modalCloneLinkBtn");
      expect(appJs).toContain("modalTraceHopsBtn");
      expect(appJs).toContain("cloneLinkToStudio");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});

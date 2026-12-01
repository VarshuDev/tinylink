#!/usr/bin/env node

/**
 * TinyLink Live & Local Smoke Verification Script
 * Usage:
 *   node scripts/smoke-test.mjs --base https://url-shortener.alteron-link.workers.dev
 *   node scripts/smoke-test.mjs --base http://127.0.0.1:8787
 */

const args = process.argv.slice(2);
let baseUrl = "https://url-shortener.alteron-link.workers.dev";
let customHost = "";

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--base" && args[i + 1]) {
    baseUrl = args[++i].replace(/\/+$/, "");
  } else if (args[i] === "--host" && args[i + 1]) {
    customHost = args[++i].trim();
  }
}

const checks = [
  {
    name: "GET /api/health",
    path: "/api/health",
    expectedStatus: 200,
    validate: async (res) => {
      const data = await res.json();
      if (!data.ok || data.service !== "tinylink") {
        throw new Error(`Unexpected health payload: ${JSON.stringify(data)}`);
      }
    },
  },
  {
    name: "GET /api/docs",
    path: "/api/docs",
    expectedStatus: 200,
    validate: async (res) => {
      const text = await res.text();
      if (!text.includes("OpenAPI 3.1") || !text.includes("/assets/docs.js")) {
        throw new Error("OpenAPI docs page missing expected markers");
      }
    },
  },
  {
    name: "GET /assets/app.js",
    path: "/assets/app.js",
    expectedStatus: 200,
    validate: async (res) => {
      const text = await res.text();
      if (!text.includes("openDomainsModal") || !text.includes("openApiKeysModal")) {
        throw new Error("Frontend bundle missing v5+ studio handlers");
      }
    },
  },
  {
    name: "GET /robots.txt",
    path: "/robots.txt",
    expectedStatus: 200,
    validate: async (res) => {
      const text = await res.text();
      if (!text.includes("Disallow: /api/")) {
        throw new Error("robots.txt missing /api/ disallow rule");
      }
    },
  },
  {
    name: "GET /.well-known/security.txt",
    path: "/.well-known/security.txt",
    expectedStatus: 200,
    validate: async (res) => {
      const text = await res.text();
      if (!text.includes("Contact:")) {
        throw new Error("security.txt missing Contact field");
      }
    },
  },
];

let failed = 0;

console.log(`Running TinyLink smoke checks against: ${baseUrl}`);
for (const check of checks) {
  const url = `${baseUrl}${check.path}`;
  const headers = customHost ? { Host: customHost } : {};
  try {
    const t0 = Date.now();
    const res = await fetch(url, { headers, redirect: "manual" });
    const ms = Date.now() - t0;
    if (res.status !== check.expectedStatus) {
      throw new Error(`Expected HTTP ${check.expectedStatus}, got ${res.status}`);
    }
    await check.validate(res);
    console.log(`[PASS] ${check.name} (${res.status}, ${ms}ms)`);
  } catch (err) {
    failed++;
    console.error(`[FAIL] ${check.name}: ${err.message}`);
  }
}

if (failed > 0) {
  console.error(`\nSmoke test finished with ${failed} failure(s).`);
  process.exit(1);
}
console.log("\nAll smoke checks passed.");

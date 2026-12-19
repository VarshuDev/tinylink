export function renderDashboardHtml(authRequired: boolean): string {
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark" data-auth-required="${authRequired ? "true" : "false"}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>TinyLink — Link Console &amp; Analytics</title>
<meta name="description" content="TinyLink Edge Console — Cloudflare Workers URL shortener with smart routing, A/B splits, D1 telemetry, SSE live click stream, and zero-trust admin controls.">
<link rel="icon" type="image/svg+xml" href="/icon.svg">
<link rel="apple-touch-icon" href="/icon.svg">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" id="themeColorMeta" content="#090D16">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="TinyLink">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<script src="/assets/theme.js"></script>
<style>
  :root,
  [data-theme="dark"] {
    --bg: #070B14;
    --bg-mesh: radial-gradient(1100px 620px at 12% -10%, rgba(56, 189, 248, 0.16), transparent 60%), radial-gradient(920px 540px at 90% -4%, rgba(34, 197, 94, 0.12), transparent 58%);
    --surface: rgba(17, 24, 39, 0.68);
    --surface-solid: #111827;
    --surface-2: rgba(30, 41, 59, 0.56);
    --surface-3: rgba(51, 65, 85, 0.62);
    --border: rgba(255, 255, 255, 0.13);
    --border-subtle: rgba(255, 255, 255, 0.08);
    --glass-specular: inset 0 1px 0 rgba(255, 255, 255, 0.14);
    --text: #F8FAFC;
    --text-muted: #A3B3C6;
    --accent: #30D158;
    --accent-hover: #28BD4C;
    --accent-ink: #04240E;
    --accent-soft: rgba(48, 209, 88, 0.16);
    --accent-glow: rgba(48, 209, 88, 0.28);
    --link: #0A84FF;
    --link-soft: rgba(10, 132, 255, 0.16);
    --danger: #FF453A;
    --danger-hover: #E0352B;
    --danger-soft: rgba(255, 69, 58, 0.16);
    --warning: #FF9F0A;
    --warning-soft: rgba(255, 159, 10, 0.16);
    --geo: #BF5AF2;
    --geo-soft: rgba(191, 90, 242, 0.16);
    --ring: #38BDF8;
    --scrim: rgba(2, 6, 23, 0.64);
    --shadow-sm: 0 8px 24px rgba(0, 0, 0, 0.28), var(--glass-specular);
    --shadow-lg: 0 28px 64px rgba(0, 0, 0, 0.56), var(--glass-specular);
    --color-scheme: dark;
  }

  [data-theme="light"] {
    --bg: #EEF2F7;
    --bg-mesh: radial-gradient(1000px 580px at 14% -8%, rgba(10, 132, 255, 0.13), transparent 60%), radial-gradient(880px 500px at 88% 2%, rgba(48, 209, 88, 0.10), transparent 55%);
    --surface: rgba(255, 255, 255, 0.72);
    --surface-solid: #FFFFFF;
    --surface-2: rgba(241, 245, 249, 0.72);
    --surface-3: rgba(226, 232, 240, 0.82);
    --border: rgba(15, 23, 42, 0.10);
    --border-subtle: rgba(15, 23, 42, 0.06);
    --glass-specular: inset 0 1px 0 rgba(255, 255, 255, 0.92);
    --text: #0F172A;
    --text-muted: #475569;
    --accent: #16A34A;
    --accent-hover: #15803D;
    --accent-ink: #FFFFFF;
    --accent-soft: rgba(22, 163, 74, 0.12);
    --accent-glow: rgba(22, 163, 74, 0.22);
    --link: #007AFF;
    --link-soft: rgba(0, 122, 255, 0.12);
    --danger: #D70015;
    --danger-hover: #B80012;
    --danger-soft: rgba(215, 0, 21, 0.11);
    --warning: #B25000;
    --warning-soft: rgba(255, 159, 10, 0.14);
    --geo: #7E22CE;
    --geo-soft: rgba(126, 34, 206, 0.12);
    --ring: #007AFF;
    --scrim: rgba(15, 23, 42, 0.42);
    --shadow-sm: 0 8px 24px rgba(15, 23, 42, 0.06), var(--glass-specular);
    --shadow-lg: 0 28px 60px rgba(15, 23, 42, 0.18), var(--glass-specular);
    --color-scheme: light;
  }

  :root {
    --font-sans: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'IBM Plex Sans', 'Segoe UI', Roboto, sans-serif;
    --font-mono: 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    --radius-sm: 12px;
    --radius-md: 16px;
    --radius-lg: 22px;
    --glass-blur: blur(24px) saturate(185%);
    --spring-ios: cubic-bezier(0.32, 0.72, 0, 1);
    --space-1: 4px;
    --space-2: 8px;
    --space-3: 12px;
    --space-4: 16px;
    --space-5: 20px;
    --space-6: 24px;
    --space-8: 32px;
  }

  * { margin: 0; padding: 0; box-sizing: border-box; }
  html { color-scheme: var(--color-scheme); scroll-padding-top: 76px; overflow-x: hidden; }

  body {
    font-family: var(--font-sans);
    background-color: var(--bg);
    background-image: var(--bg-mesh);
    background-attachment: fixed;
    color: var(--text);
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
  }

  .sr-only {
    position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
    overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
  }

  [hidden] { display: none !important; }

  button, input, select { font-family: inherit; }
  button, a, [role="button"], [role="radio"] { cursor: pointer; }
  :focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }

  .mono { font-family: var(--font-mono); }
  .tabular { font-variant-numeric: tabular-nums; }

  /* ── Top Header (iOS Translucent Chrome) ── */
  .topbar {
    position: sticky;
    top: 0;
    z-index: 40;
    background: color-mix(in srgb, var(--surface-solid) 78%, transparent);
    backdrop-filter: var(--glass-blur);
    -webkit-backdrop-filter: var(--glass-blur);
    border-bottom: 1px solid var(--border);
    box-shadow: 0 1px 0 var(--border-subtle);
  }
  .topbar-inner {
    max-width: 1180px;
    margin: 0 auto;
    padding: 10px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-width: 0;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    text-decoration: none;
    color: var(--text);
    min-width: 0;
    flex-shrink: 0;
  }
  .brand-mark {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: var(--accent-soft);
    border: 1px solid color-mix(in srgb, var(--accent) 35%, transparent);
    color: var(--accent);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .brand-name {
    font-family: var(--font-mono);
    font-size: 1.08rem;
    font-weight: 700;
    letter-spacing: -0.03em;
    white-space: nowrap;
  }
  .brand-tag {
    font-size: 0.7rem;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 999px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text-muted);
    white-space: nowrap;
  }
  .brand-tag.secured {
    border-color: color-mix(in srgb, var(--accent) 40%, transparent);
    color: var(--accent);
    background: var(--accent-soft);
  }
  .topbar-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }
  .topbar-actions .btn-sm { min-height: 38px; padding: 0 13px; }
  .topbar-actions .btn-icon { width: 38px; height: 38px; min-height: 38px; }
  .dropdown-menu.tools-dropdown-menu {
    min-width: 280px;
    max-width: calc(100vw - 24px);
    padding: 8px;
  }
  .dropdown-item.tools-menu-item {
    min-height: 46px;
    padding: 8px 10px;
    border-radius: 10px;
    align-items: flex-start;
  }
  .tools-menu-item svg {
    flex-shrink: 0;
    margin-top: 2px;
    color: var(--link);
  }
  .tools-menu-copy {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
  }
  .tools-menu-title {
    font-size: 0.84rem;
    font-weight: 600;
    color: var(--text);
    line-height: 1.25;
  }
  .tools-menu-sub {
    font-size: 0.72rem;
    font-weight: 400;
    color: var(--text-muted);
    line-height: 1.25;
  }
  .tools-btn-label { white-space: nowrap; }

  /* ── Buttons ── */
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    min-height: 42px;
    padding: 0 16px;
    border-radius: 12px;
    font-size: 0.875rem;
    font-weight: 600;
    border: 1px solid transparent;
    transition: transform 120ms var(--spring-ios), background-color 150ms ease, border-color 150ms ease, color 150ms ease, box-shadow 150ms ease;
    white-space: nowrap;
    text-decoration: none;
    -webkit-tap-highlight-color: transparent;
  }
  .btn:active:not(:disabled) { transform: scale(0.975); }
  .btn:disabled { opacity: 0.5; cursor: not-allowed; }
  .btn-primary {
    background: var(--accent);
    color: var(--accent-ink);
    box-shadow: 0 6px 18px var(--accent-glow), inset 0 1px 0 rgba(255, 255, 255, 0.25);
  }
  .btn-primary:hover:not(:disabled) { background: var(--accent-hover); }
  .btn-secondary {
    background: var(--surface-2);
    border-color: var(--border);
    color: var(--text);
    box-shadow: var(--glass-specular);
  }
  .btn-secondary:hover:not(:disabled) {
    background: var(--surface-3);
    border-color: color-mix(in srgb, var(--text-muted) 45%, transparent);
  }
  .btn-ghost {
    background: transparent;
    color: var(--text-muted);
    border-color: var(--border);
  }
  .btn-ghost:hover:not(:disabled) {
    background: var(--surface-2);
    color: var(--text);
  }
  .btn-danger {
    background: var(--danger-soft);
    border-color: color-mix(in srgb, var(--danger) 40%, transparent);
    color: var(--danger);
  }
  .btn-danger:hover:not(:disabled) {
    background: var(--danger);
    color: #FFFFFF;
    border-color: var(--danger);
  }
  .btn-danger-solid {
    background: var(--danger);
    color: #FFFFFF;
  }
  .btn-danger-solid:hover:not(:disabled) { background: var(--danger-hover); }
  .btn-sm { min-height: 34px; padding: 0 11px; font-size: 0.8rem; }
  #domainHelpBtn {
    border-color: color-mix(in srgb, var(--warning) 45%, var(--border));
    color: var(--warning);
    background: var(--warning-soft);
    gap: 6px;
  }
  #domainHelpBtn:hover {
    background: color-mix(in srgb, var(--warning) 24%, transparent);
    color: var(--warning);
  }
  .btn-icon {
    width: 40px;
    height: 40px;
    min-height: 40px;
    padding: 0;
    border-radius: 11px;
  }

  /* ── Layout Container ── */
  .container {
    width: 100%;
    max-width: 1180px;
    margin: 0 auto;
    padding: 24px 20px 44px;
    flex: 1;
  }

  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-sm);
  }

  /* ── Auth Vault ── */
  .vault-wrap {
    max-width: 440px;
    margin: 56px auto 24px;
    padding: 32px 28px;
  }
  .vault-icon {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    background: var(--link-soft);
    color: var(--link);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 18px;
  }
  .vault-title {
    font-size: 1.35rem;
    font-weight: 700;
    letter-spacing: -0.02em;
    margin-bottom: 6px;
  }
  .vault-desc {
    color: var(--text-muted);
    font-size: 0.9rem;
    margin-bottom: 22px;
  }
  .input-wrap {
    position: relative;
    display: flex;
    align-items: center;
  }
  .input-field {
    width: 100%;
    min-height: 44px;
    padding: 10px 14px;
    background: var(--surface-2);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    color: var(--text);
    font-size: 0.92rem;
    transition: border-color 150ms ease, box-shadow 150ms ease;
  }
  .input-field::placeholder { color: var(--text-muted); opacity: 0.75; }
  .input-field:focus {
    outline: none;
    border-color: var(--ring);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--ring) 22%, transparent);
  }
  .input-field[aria-invalid="true"] {
    border-color: var(--danger);
  }
  .input-with-btn { padding-right: 46px; }
  .input-suffix-btn {
    position: absolute;
    right: 4px;
    width: 36px;
    height: 36px;
    background: transparent;
    border: none;
    border-radius: 6px;
    color: var(--text-muted);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .input-suffix-btn:hover { color: var(--text); background: var(--surface-3); }

  .alert-box {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 11px 14px;
    border-radius: var(--radius-sm);
    background: var(--danger-soft);
    border: 1px solid color-mix(in srgb, var(--danger) 40%, transparent);
    color: var(--danger);
    font-size: 0.85rem;
    margin-bottom: 14px;
  }
  .alert-box svg { flex-shrink: 0; margin-top: 2px; }

  /* ── Shorten Studio ── */
  .studio { padding: 22px 24px; margin-bottom: 20px; }
  .studio-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 16px;
    flex-wrap: wrap;
  }
  .studio-title {
    font-size: 1rem;
    font-weight: 700;
    letter-spacing: -0.01em;
  }
  .studio-sub {
    font-size: 0.82rem;
    color: var(--text-muted);
  }
  .shorten-primary-row {
    display: flex;
    gap: 10px;
    margin-bottom: 12px;
  }
  .shorten-primary-row .input-field { flex: 1; }
  .shorten-primary-row .btn-primary { min-height: 44px; padding: 0 22px; }

  .studio-options-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }
  .slug-group {
    display: flex;
    align-items: center;
    flex: 1;
    width: 100%;
    min-width: 0;
    background: var(--surface-2);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    overflow: hidden;
    min-height: 40px;
    transition: border-color 150ms ease, box-shadow 150ms ease;
  }
  .slug-group:focus-within {
    border-color: var(--ring);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--ring) 22%, transparent);
  }
  .slug-prefix {
    display: block;
    padding: 0 10px 0 12px;
    font-family: var(--font-mono);
    font-size: 0.78rem;
    line-height: 40px;
    color: var(--text-muted);
    background: var(--surface-3);
    border-right: 1px solid var(--border);
    white-space: nowrap;
    max-width: 340px;
    flex-shrink: 1;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .slug-input {
    flex: 1;
    width: 0;
    min-width: 90px;
    border: none;
    background: transparent;
    color: var(--text);
    font-family: var(--font-mono);
    font-size: 0.85rem;
    padding: 8px 12px;
    outline: none;
  }
  .slug-input::placeholder { color: var(--text-muted); font-family: var(--font-sans); opacity: 0.75; }
  .ai-suggest-btn {
    border: none;
    border-left: 1px solid var(--border);
    border-radius: 0;
    min-height: 40px;
    height: 100%;
    padding: 0 12px;
    white-space: nowrap;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    flex-shrink: 0;
    font-size: 0.78rem;
  }
  .ai-suggest-btn:hover:not(:disabled) {
    background: var(--accent-soft);
    color: var(--accent);
  }

  .expiry-group {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }
  .expiry-label {
    font-size: 0.78rem;
    color: var(--text-muted);
    font-weight: 500;
    margin-right: 2px;
  }
  .pill-group {
    display: inline-flex;
    background: var(--surface-2);
    border: 1px solid var(--border);
    border-radius: 999px;
    padding: 3px;
    gap: 2px;
    max-width: 100%;
  }
  .pill-btn {
    border: none;
    background: transparent;
    color: var(--text-muted);
    font-size: 0.76rem;
    font-weight: 600;
    padding: 5px 11px;
    border-radius: 999px;
    min-height: 32px;
    white-space: nowrap;
    transition: background-color 150ms ease, color 150ms ease, box-shadow 150ms ease;
  }
  .pill-btn:hover { color: var(--text); }
  .pill-btn[aria-checked="true"],
  .pill-btn[aria-pressed="true"] {
    background: var(--surface-3);
    color: var(--text);
    box-shadow: var(--shadow-sm);
  }

  /* ── Result Banner ── */
  .result-banner {
    margin-top: 16px;
    padding: 16px;
    border-radius: var(--radius-md);
    background: var(--surface-2);
    border: 1px solid color-mix(in srgb, var(--accent) 45%, var(--border));
    display: flex;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
    animation: fadeSlideIn 180ms ease;
  }
  .result-qr {
    width: 68px;
    height: 68px;
    border-radius: 8px;
    background: #FFFFFF;
    padding: 5px;
    flex-shrink: 0;
    border: 1px solid var(--border);
  }
  .result-qr svg { width: 100%; height: 100%; display: block; }
  .result-info { flex: 1; min-width: 180px; }
  .result-kicker {
    font-size: 0.72rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--accent);
    margin-bottom: 2px;
  }
  .result-url {
    font-family: var(--font-mono);
    font-size: 0.96rem;
    font-weight: 600;
    color: var(--link);
    word-break: break-all;
  }
  .result-actions {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }

  /* ── KPI Bento Grid ── */
  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
    margin-bottom: 20px;
  }
  .kpi-card {
    appearance: none;
    text-align: left;
    width: 100%;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    padding: 15px 17px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    box-shadow: var(--shadow-sm);
    transition: border-color 150ms ease, background-color 150ms ease, transform 180ms var(--spring-ios), box-shadow 150ms ease;
  }
  .kpi-card:hover {
    border-color: color-mix(in srgb, var(--link) 45%, var(--border));
    background: color-mix(in srgb, var(--surface-2) 45%, var(--surface));
    transform: translateY(-1px);
  }
  .kpi-card:active { transform: translateY(0); }
  .kpi-card.is-active {
    border-color: color-mix(in srgb, var(--accent) 55%, var(--border));
    box-shadow: 0 0 0 1px color-mix(in srgb, var(--accent) 30%, transparent);
  }
  .kpi-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: var(--text-muted);
    font-size: 0.74rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  .kpi-icon {
    width: 28px;
    height: 28px;
    border-radius: 7px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--surface-2);
    color: var(--text-muted);
  }
  .kpi-icon.green { background: var(--accent-soft); color: var(--accent); }
  .kpi-icon.sky { background: var(--link-soft); color: var(--link); }
  .kpi-icon.amber { background: var(--warning-soft); color: var(--warning); }
  .kpi-foot {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
  }
  .kpi-val {
    font-family: var(--font-mono);
    font-size: 1.65rem;
    font-weight: 700;
    line-height: 1.1;
    color: var(--text);
  }
  .kpi-hint {
    font-size: 0.7rem;
    font-weight: 500;
    color: var(--text-muted);
    opacity: 0.85;
  }

  /* ── Studio Live Preview Strip ── */
  .studio-preview-strip {
    margin-top: 10px;
    padding: 8px 12px;
    border-radius: var(--radius-sm);
    background: var(--surface-2);
    border: 1px solid var(--border-subtle);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
    font-size: 0.77rem;
  }
  .preview-link-group {
    display: flex;
    align-items: center;
    gap: 7px;
    min-width: 0;
  }
  .preview-kicker {
    font-size: 0.69rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted);
    flex-shrink: 0;
  }
  .preview-url-mono {
    font-family: var(--font-mono);
    font-size: 0.79rem;
    font-weight: 600;
    color: var(--link);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .preview-url-mono.is-invalid { color: var(--danger); }
  .preview-meta-pill {
    font-family: var(--font-mono);
    font-size: 0.71rem;
    color: var(--text-muted);
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .preview-meta-pill.is-valid { color: var(--accent); }

  /* ── Data Dropdown Menu ── */
  .dropdown-wrap { position: relative; }
  .dropdown-menu {
    position: absolute;
    right: 0;
    top: calc(100% + 8px);
    min-width: 204px;
    padding: 6px;
    border-radius: 16px;
    background: color-mix(in srgb, var(--surface-solid) 94%, transparent);
    backdrop-filter: var(--glass-blur);
    -webkit-backdrop-filter: var(--glass-blur);
    border: 1px solid var(--border);
    box-shadow: var(--shadow-lg);
    z-index: 40;
    display: flex;
    flex-direction: column;
    gap: 2px;
    animation: fadeSlideIn 150ms var(--spring-ios);
  }
  .dropdown-item {
    width: 100%;
    min-height: 38px;
    padding: 7px 10px;
    border: none;
    border-radius: 6px;
    background: transparent;
    color: var(--text);
    font-size: 0.82rem;
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 9px;
    text-align: left;
    transition: background-color 120ms ease;
  }
  .dropdown-item:hover { background: var(--surface-2); }
  .dropdown-divider {
    height: 1px;
    margin: 4px 2px;
    background: var(--border-subtle);
  }

  /* ── Links Command Center ── */
  .command-card { overflow: visible; }
  .command-toolbar {
    padding: 16px 20px;
    border-bottom: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
  .toolbar-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }
  .toolbar-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .command-title-group {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .command-title { font-size: 0.98rem; font-weight: 700; }
  .count-pill {
    font-family: var(--font-mono);
    font-size: 0.74rem;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--surface-2);
    border: 1px solid var(--border);
    color: var(--text-muted);
  }
  .toolbar-controls {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .search-box {
    position: relative;
    display: flex;
    align-items: center;
    flex: 1 1 240px;
    min-width: 210px;
  }
  .status-pills-scroll {
    overflow-x: auto;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
    max-width: 100%;
  }
  .status-pills-scroll::-webkit-scrollbar { display: none; }
  .search-icon {
    position: absolute;
    left: 11px;
    color: var(--text-muted);
    pointer-events: none;
    display: flex;
  }
  .search-input {
    width: 100%;
    min-height: 36px;
    padding: 6px 34px 6px 34px;
    background: var(--surface-2);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    color: var(--text);
    font-size: 0.84rem;
  }
  .search-input:focus {
    outline: none;
    border-color: var(--ring);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--ring) 20%, transparent);
  }
  .search-kbd {
    position: absolute;
    right: 9px;
    font-family: var(--font-mono);
    font-size: 0.68rem;
    padding: 1px 5px;
    border-radius: 4px;
    background: var(--surface-3);
    border: 1px solid var(--border);
    color: var(--text-muted);
    pointer-events: none;
  }
  .search-clear {
    position: absolute;
    right: 4px;
    width: 28px;
    height: 28px;
    border: none;
    background: transparent;
    color: var(--text-muted);
    border-radius: 5px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .search-clear:hover { color: var(--text); background: var(--surface-3); }

  .sort-select {
    min-height: 36px;
    padding: 0 28px 0 10px;
    background: var(--surface-2);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    color: var(--text);
    font-size: 0.8rem;
    font-weight: 500;
    appearance: none;
    background-image: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'><path fill='%2394A3B8' d='M6 8.5L1.5 4h9z'/></svg>");
    background-repeat: no-repeat;
    background-position: right 9px center;
  }

  /* ── Desktop Table ── */
  .table-scroll { width: 100%; overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; }
  thead th {
    text-align: left;
    padding: 11px 12px;
    font-size: 0.72rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted);
    background: var(--surface-2);
    border-bottom: 1px solid var(--border);
    white-space: nowrap;
  }
  tbody td {
    padding: 12px 12px;
    border-bottom: 1px solid var(--border-subtle);
    font-size: 0.875rem;
    vertical-align: middle;
  }
  tbody tr:last-child td { border-bottom: none; }
  tbody tr:hover { background: color-mix(in srgb, var(--surface-2) 60%, transparent); }

  .slug-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-family: var(--font-mono);
    font-weight: 600;
    font-size: 0.85rem;
    color: var(--link);
    text-decoration: none;
    white-space: nowrap;
  }
  .slug-link svg { flex-shrink: 0; opacity: 0.7; }
  .slug-link:hover { text-decoration: underline; }
  .dest-text {
    max-width: 300px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--text-muted);
    font-size: 0.82rem;
  }
  .clicks-num {
    font-family: var(--font-mono);
    font-weight: 600;
    color: var(--text);
  }
  .status-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 0.73rem;
    font-weight: 600;
    padding: 3px 9px;
    border-radius: 999px;
    white-space: nowrap;
  }
  .status-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
  .status-pill.active { background: var(--accent-soft); color: var(--accent); }
  .status-pill.active .status-dot { background: var(--accent); }
  .status-pill.expired { background: var(--danger-soft); color: var(--danger); }
  .status-pill.expired .status-dot { background: var(--danger); }

  .row-actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 2px;
  }
  .row-actions .btn-icon {
    width: 36px;
    height: 36px;
    min-height: 36px;
    background: transparent;
    border-color: transparent;
    color: var(--text-muted);
    box-shadow: none;
  }
  .row-actions .btn-icon:hover:not(:disabled) {
    background: var(--surface-2);
    border-color: var(--border);
    color: var(--text);
  }
  .row-actions .btn-icon[data-action="delete"]:hover:not(:disabled) {
    background: var(--danger-soft);
    border-color: color-mix(in srgb, var(--danger) 40%, transparent);
    color: var(--danger);
  }

  /* ── Mobile Card List ── */
  .mobile-list {
    display: flex;
    flex-direction: column;
  }
  .mobile-item {
    padding: 16px;
    border-bottom: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .mobile-item:last-child { border-bottom: none; }
  .mobile-item-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .mobile-dest {
    font-size: 0.84rem;
    color: var(--text-muted);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    word-break: break-all;
  }
  .mobile-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    font-size: 0.78rem;
    color: var(--text-muted);
  }
  .mobile-actions {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    margin-top: 2px;
  }
  .mobile-actions .btn { min-height: 44px; padding: 0 8px; font-size: 0.78rem; }

  /* ── Empty & Skeleton States ── */
  .empty-state {
    padding: 52px 24px;
    text-align: center;
    color: var(--text-muted);
  }
  .empty-icon {
    width: 48px;
    height: 48px;
    margin: 0 auto 14px;
    border-radius: 12px;
    background: var(--surface-2);
    color: var(--text-muted);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .empty-title { color: var(--text); font-weight: 600; font-size: 0.96rem; margin-bottom: 4px; }
  .empty-desc { font-size: 0.85rem; }

  .skeleton-wrap { padding: 16px 20px; display: flex; flex-direction: column; gap: 12px; }
  .skeleton-row {
    height: 44px;
    border-radius: var(--radius-sm);
    background: linear-gradient(90deg, var(--surface-2) 25%, var(--surface-3) 50%, var(--surface-2) 75%);
    background-size: 200% 100%;
    animation: shimmer 1.4s infinite linear;
  }

  /* ── Inspector Modal (iOS Floating / Sheet Surface) ── */
  .modal-overlay {
    position: fixed;
    inset: 0;
    background: var(--scrim);
    backdrop-filter: blur(12px) saturate(150%);
    -webkit-backdrop-filter: blur(12px) saturate(150%);
    z-index: 100;
    display: none;
    align-items: center;
    justify-content: center;
    padding: 18px;
  }
  .modal-overlay.open { display: flex; animation: fadeIn 180ms ease; }
  .modal-dialog {
    width: 100%;
    max-width: 640px;
    max-height: 90vh;
    background: color-mix(in srgb, var(--surface-solid) 82%, transparent);
    backdrop-filter: var(--glass-blur);
    -webkit-backdrop-filter: var(--glass-blur);
    border: 1px solid var(--border);
    border-radius: 24px;
    box-shadow: var(--shadow-lg);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    animation: slideUp 260ms var(--spring-ios);
  }
  .modal-header {
    padding: 16px 22px;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .modal-title {
    font-size: 1.05rem;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .modal-slug-badge {
    font-family: var(--font-mono);
    font-size: 0.85rem;
    padding: 2px 9px;
    border-radius: 6px;
    background: var(--link-soft);
    color: var(--link);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .modal-close {
    width: 40px;
    height: 40px;
    border-radius: var(--radius-sm);
    border: 1px solid transparent;
    background: transparent;
    color: var(--text-muted);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .modal-close:hover { background: var(--surface-2); color: var(--text); }
  .modal-body { padding: 22px; overflow-y: auto; display: flex; flex-direction: column; gap: 20px; }

  .modal-url-box {
    padding: 11px 14px;
    background: var(--surface-2);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    font-family: var(--font-mono);
    font-size: 0.8rem;
    color: var(--text-muted);
    word-break: break-all;
  }

  .modal-stats-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
  }
  .modal-stat {
    background: var(--surface-2);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    padding: 12px 14px;
  }
  .modal-stat-label {
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted);
    margin-bottom: 4px;
  }
  .modal-stat-val {
    font-family: var(--font-mono);
    font-size: 1.05rem;
    font-weight: 700;
  }

  .section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding-bottom: 8px;
    margin-bottom: 10px;
    border-bottom: 1px solid var(--border-subtle);
    font-size: 0.74rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--text-muted);
  }
  .chart-readout {
    font-family: var(--font-mono);
    font-size: 0.75rem;
    color: var(--link);
    text-transform: none;
    letter-spacing: 0;
  }

  /* ── SVG Timeline Chart ── */
  .svg-chart-wrap {
    background: var(--surface-2);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    padding: 14px 14px 8px;
  }
  .svg-chart { width: 100%; height: auto; display: block; overflow: visible; }
  .chart-bar-rect {
    fill: var(--link);
    transition: fill 120ms ease, opacity 120ms ease;
    cursor: pointer;
  }
  .chart-bar-rect:hover,
  .chart-bar-group:focus .chart-bar-rect {
    fill: var(--accent);
  }
  .chart-bar-group:focus { outline: none; }
  .chart-bar-group:focus .chart-focus-ring { opacity: 1; }
  .chart-focus-ring {
    fill: none;
    stroke: var(--ring);
    stroke-width: 2;
    opacity: 0;
  }

  /* ── QR Studio ── */
  .qr-studio {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 14px;
    background: var(--surface-2);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    flex-wrap: wrap;
  }
  .qr-studio-box {
    width: 116px;
    height: 116px;
    border-radius: 8px;
    background: #FFFFFF;
    padding: 6px;
    flex-shrink: 0;
  }
  .qr-studio-box svg { width: 100%; height: 100%; display: block; }
  .qr-studio-meta { flex: 1; min-width: 190px; display: flex; flex-direction: column; gap: 10px; }
  .qr-studio-link {
    font-family: var(--font-mono);
    font-size: 0.82rem;
    color: var(--link);
    word-break: break-all;
    text-decoration: none;
  }
  .qr-studio-link:hover { text-decoration: underline; }
  .qr-btn-row { display: flex; gap: 8px; flex-wrap: wrap; }

  /* ── Branded QR Designer Modal ── */
  .qr-designer-grid {
    display: grid;
    grid-template-columns: 240px 1fr;
    gap: 20px;
    align-items: start;
  }
  @media (max-width: 680px) {
    .qr-designer-grid {
      grid-template-columns: 1fr;
      gap: 16px;
    }
  }
  .qr-designer-preview-box {
    background: #FFFFFF;
    border-radius: var(--radius-sm);
    padding: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: var(--shadow-sm);
    border: 1px solid var(--border);
    max-width: 240px;
    margin: 0 auto;
    width: 100%;
  }
  .qr-designer-preview-box svg {
    width: 100%;
    height: auto;
    display: block;
    max-width: 212px;
  }
  .qr-designer-controls {
    display: flex;
    flex-direction: column;
    gap: 14px;
    min-width: 0;
  }
  .qr-control-section {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .qr-control-label {
    font-size: 0.74rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted);
  }
  .qr-chip-group {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }
  .qr-chip {
    padding: 5px 11px;
    border-radius: 999px;
    font-size: 0.78rem;
    font-weight: 600;
    cursor: pointer;
    border: 1px solid var(--border);
    background: var(--surface-2);
    color: var(--text-muted);
    transition: all 120ms ease;
  }
  .qr-chip:hover {
    color: var(--text);
    border-color: color-mix(in srgb, var(--accent) 50%, transparent);
  }
  .qr-chip.is-active {
    border-color: var(--accent);
    color: var(--accent);
    background: var(--accent-soft);
  }
  .qr-color-row {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .qr-color-input-wrap {
    display: flex;
    align-items: center;
    gap: 6px;
    background: var(--surface-2);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 4px 8px;
    font-size: 0.78rem;
    color: var(--text);
  }
  .qr-color-input-wrap input[type="color"] {
    appearance: none;
    -webkit-appearance: none;
    border: none;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    cursor: pointer;
    background: transparent;
  }
  .qr-export-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    padding-top: 10px;
    border-top: 1px solid var(--border-subtle);
  }

  /* ── Breakdown Lists ── */
  .breakdown-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }
  .device-stack-bar {
    display: flex;
    height: 8px;
    border-radius: 999px;
    overflow: hidden;
    background: var(--surface-2);
    margin-bottom: 10px;
  }
  .legend-list, .ref-list { display: flex; flex-direction: column; gap: 8px; }
  .legend-item, .ref-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 0.82rem;
    gap: 8px;
  }
  .legend-left { display: flex; align-items: center; gap: 7px; color: var(--text); }
  .legend-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
  .ref-bar-bg {
    height: 4px;
    background: var(--surface-2);
    border-radius: 999px;
    overflow: hidden;
    margin-top: 3px;
  }
  .ref-bar-fill { height: 100%; background: var(--link); border-radius: 999px; }

  /* ── Edit & Safe Delete ── */
  .edit-stack { display: flex; flex-direction: column; gap: 10px; }
  .edit-row { display: flex; gap: 8px; }
  .edit-row .input-field { flex: 1; }
  .tool-card {
    background: var(--surface-2);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    padding: 12px 14px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .tool-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
  }
  .tool-title { font-size: 0.86rem; font-weight: 600; color: var(--text); }
  .tool-desc { font-size: 0.8rem; color: var(--text-muted); line-height: 1.45; }
  .code-snippet {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 6px;
    padding: 9px 11px;
    font-family: var(--font-mono);
    font-size: 0.74rem;
    color: var(--link);
    overflow-x: auto;
    white-space: pre-wrap;
    word-break: break-all;
  }
  .danger-zone {
    padding: 14px;
    border-radius: var(--radius-sm);
    background: var(--surface-2);
    border: 1px solid var(--border-subtle);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }
  .danger-zone-text { font-size: 0.84rem; color: var(--text-muted); }
  .danger-zone-btns { display: flex; gap: 8px; align-items: center; }

  /* ── Duplicate Hint & Advanced Options Drawer ── */
  .dup-hint {
    margin-bottom: 12px;
    padding: 9px 12px;
    border-radius: var(--radius-sm);
    background: var(--link-soft);
    border: 1px solid color-mix(in srgb, var(--link) 35%, transparent);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
    font-size: 0.82rem;
    color: var(--text);
  }
  .dup-hint-left { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; }
  .dup-hint-slug { font-family: var(--font-mono); font-weight: 600; color: var(--link); }
  .dup-hint-actions { display: flex; gap: 6px; flex-wrap: wrap; }

  .adv-toggle-row {
    margin-top: 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
  }
  .adv-toggle-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: transparent;
    border: none;
    color: var(--text-muted);
    font-size: 0.8rem;
    font-weight: 600;
    padding: 4px 2px;
    min-height: 36px;
    text-align: left;
  }
  .adv-toggle-btn:hover { color: var(--text); }
  .adv-toggle-btn svg { transition: transform 150ms ease; }
  .adv-toggle-btn[aria-expanded="true"] svg { transform: rotate(180deg); }
  .adv-active-count {
    font-family: var(--font-mono);
    font-size: 0.7rem;
    padding: 1px 6px;
    border-radius: 999px;
    background: var(--accent-soft);
    color: var(--accent);
  }

  .adv-panel {
    margin-top: 10px;
    padding: 14px 16px 16px;
    border-radius: var(--radius-md);
    background: var(--surface-2);
    border: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    gap: 14px;
    animation: fadeSlideIn 150ms ease;
  }
  .adv-tabs {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px;
    border-radius: var(--radius-sm);
    background: var(--surface);
    border: 1px solid var(--border-subtle);
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
  }
  .adv-tabs::-webkit-scrollbar { display: none; }
  .adv-tab-btn {
    border: none;
    background: transparent;
    color: var(--text-muted);
    font-size: 0.78rem;
    font-weight: 600;
    padding: 6px 11px;
    border-radius: 6px;
    min-height: 34px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
    transition: background-color 140ms ease, color 140ms ease;
    flex-shrink: 0;
  }
  .adv-tab-btn:hover { color: var(--text); }
  .adv-tab-btn[aria-selected="true"] {
    background: var(--surface-3);
    color: var(--text);
    box-shadow: var(--shadow-sm);
  }
  .adv-tab-dot {
    width: 6px;
    height: 6px;
    border-radius: 999px;
    background: var(--accent);
    display: inline-block;
  }
  .adv-tab-panel {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .time-route-row {
    display: flex;
    gap: 8px;
    align-items: center;
    background: var(--surface-2);
    padding: 8px 10px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-subtle);
  }

  /* ── Modal Segmented Tabs ── */
  .modal-dialog {
    max-width: 700px;
  }
  .modal-tabs {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 6px;
    padding: 4px;
    border-radius: var(--radius-sm);
    background: var(--surface-2);
    border: 1px solid var(--border);
  }
  .modal-tab-btn {
    border: none;
    background: transparent;
    color: var(--text-muted);
    font-size: 0.82rem;
    font-weight: 600;
    min-height: 38px;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    transition: background-color 140ms ease, color 140ms ease;
  }
  .modal-tab-btn:hover { color: var(--text); }
  .modal-tab-btn[aria-selected="true"] {
    background: var(--surface);
    color: var(--text);
    box-shadow: var(--shadow-sm);
  }
  .modal-tab-panel {
    display: flex;
    flex-direction: column;
    gap: 18px;
  }
  .modal-quick-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 12px;
    border-radius: var(--radius-sm);
    background: color-mix(in srgb, var(--link-soft) 55%, var(--surface-2));
    border: 1px solid color-mix(in srgb, var(--link) 30%, var(--border));
    flex-wrap: wrap;
  }
  .modal-quick-url {
    font-family: var(--font-mono);
    font-size: 0.84rem;
    font-weight: 600;
    color: var(--link);
    text-decoration: none;
    word-break: break-all;
  }
  .modal-quick-url:hover { text-decoration: underline; }
  .adv-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
  .adv-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
  .adv-label {
    font-size: 0.73rem;
    font-weight: 600;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .adv-input {
    width: 100%;
    min-height: 38px;
    padding: 7px 11px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    color: var(--text);
    font-size: 0.84rem;
  }
  .adv-input:focus {
    outline: none;
    border-color: var(--ring);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--ring) 20%, transparent);
  }
  .adv-subhead {
    font-size: 0.72rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
  }
  .utm-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }
  .check-row {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 0.83rem;
    color: var(--text);
    cursor: pointer;
    min-height: 32px;
  }
  .check-row input[type="checkbox"],
  .row-check {
    width: 16px;
    height: 16px;
    accent-color: var(--accent);
    cursor: pointer;
    flex-shrink: 0;
  }

  /* ── Tag Filter & Bulk Action Bars ── */
  .tag-filter-bar {
    padding: 10px 20px;
    border-bottom: 1px solid var(--border-subtle);
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: nowrap;
    overflow-x: auto;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
    background: color-mix(in srgb, var(--surface-2) 45%, transparent);
  }
  .tag-filter-bar::-webkit-scrollbar { display: none; }
  .tag-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text-muted);
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 500;
    padding: 4px 10px;
    border-radius: 999px;
    min-height: 30px;
    white-space: nowrap;
    flex-shrink: 0;
    transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease;
  }
  .tag-chip:hover { color: var(--text); border-color: var(--link); }
  .tag-chip[aria-pressed="true"] {
    background: var(--link-soft);
    border-color: var(--link);
    color: var(--link);
    font-weight: 600;
  }

  .bulk-bar {
    padding: 10px 20px;
    border-bottom: 1px solid var(--border);
    background: var(--surface-2);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
    font-size: 0.82rem;
  }
  .bulk-bar-left { display: flex; align-items: center; gap: 10px; font-weight: 600; }
  .bulk-bar-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }

  .link-label-line {
    font-size: 0.84rem;
    font-weight: 600;
    color: var(--text);
    margin-bottom: 2px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 300px;
  }
  .meta-chips {
    display: flex;
    align-items: center;
    gap: 5px;
    flex-wrap: wrap;
    margin-top: 6px;
  }
  .meta-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-family: var(--font-mono);
    font-size: 0.67rem;
    padding: 2px 7px;
    border-radius: 6px;
    background: var(--surface-2);
    border: 1px solid var(--border-subtle);
    color: var(--text-muted);
    white-space: nowrap;
  }
  .meta-chip.lock { background: var(--link-soft); border-color: transparent; color: var(--link); }
  .meta-chip.limit { background: var(--warning-soft); border-color: transparent; color: var(--warning); }
  .meta-chip.stats { background: var(--accent-soft); border-color: transparent; color: var(--accent); }
  .meta-chip.geo { background: var(--geo-soft); border-color: transparent; color: var(--geo); }
  .meta-chip.device { background: var(--link-soft); border-color: transparent; color: var(--link); }
  .meta-chip.pending { background: var(--link-soft); border-color: transparent; color: var(--link); }
  .meta-chip.deep { background: rgba(56, 189, 248, 0.14); border-color: transparent; color: #38BDF8; }
  .meta-chip.camp { background: rgba(192, 132, 252, 0.14); border-color: transparent; color: #C084FC; }
  .meta-chip.exp-red { background: rgba(245, 158, 11, 0.14); border-color: transparent; color: #F59E0B; }
  .row-highlight td,
  .mobile-item.row-highlight {
    animation: rowFlash 1.8s ease;
  }
  .clicks-cell-sub {
    display: block;
    font-size: 0.7rem;
    color: var(--text-muted);
    margin-top: 2px;
  }
  .status-pill.exhausted { background: var(--warning-soft); color: var(--warning); }
  .status-pill.exhausted .status-dot { background: var(--warning); }
  .status-pill.pending { background: var(--link-soft); color: var(--link); }
  .status-pill.pending .status-dot { background: var(--link); }
  .geo-row { display: flex; align-items: center; gap: 8px; }
  .alert-box.alert-success { background: var(--accent-soft); border-color: rgba(34, 197, 94, 0.35); color: var(--accent); }
  .mobile-item-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
  .breakdown-grid-3 {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }

  /* ── Toast (iOS Dynamic Capsule Pill) ── */
  .toast {
    position: fixed;
    bottom: 24px;
    left: 50%;
    transform: translateX(-50%) translateY(16px);
    background: color-mix(in srgb, var(--surface-solid) 84%, transparent);
    backdrop-filter: var(--glass-blur);
    -webkit-backdrop-filter: var(--glass-blur);
    border: 1px solid var(--border);
    color: var(--text);
    padding: 10px 18px;
    border-radius: 999px;
    box-shadow: var(--shadow-lg);
    font-size: 0.85rem;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 8px;
    opacity: 0;
    pointer-events: none;
    transition: opacity 180ms ease, transform 240ms var(--spring-ios);
    z-index: 200;
  }
  .toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
  .toast.error { border-color: var(--danger); color: var(--danger); }
  .toast.success { border-color: var(--accent); }

  footer {
    text-align: center;
    padding: 20px;
    color: var(--text-muted);
    font-size: 0.76rem;
    border-top: 1px solid var(--border-subtle);
  }

  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes fadeSlideIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes slideUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
  @keyframes rowFlash {
    0% { background: color-mix(in srgb, var(--accent) 18%, transparent); }
    100% { background: transparent; }
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }

  @media (max-width: 900px) {
    .kpi-grid { grid-template-columns: repeat(2, 1fr); }
    .breakdown-grid, .breakdown-grid-3 { grid-template-columns: 1fr; }
  }

  @media (max-width: 767px) {
    .shorten-primary-row { flex-direction: column; }
    .shorten-primary-row .btn-primary { width: 100%; }
    .studio-options-row { flex-direction: column; align-items: stretch; }
    .slug-prefix { max-width: 132px; }
    .adv-grid, .utm-grid { grid-template-columns: 1fr; }
    .modal-stats-grid { grid-template-columns: 1fr; }
    .toolbar-controls { width: 100%; justify-content: flex-start; }
    .toolbar-actions { width: 100%; }
    .toolbar-actions .btn { flex: 1; }
    .toolbar-actions .dropdown-wrap { flex: 1; }
    .toolbar-actions .dropdown-wrap > .btn { width: 100%; }
    .search-box { max-width: none; width: 100%; flex: 1 1 100%; }
    .status-pills-scroll { width: 100%; }
    .edit-row { flex-direction: column; }
    .tag-filter-bar, .bulk-bar { padding-left: 14px; padding-right: 14px; }
    .modal-tab-btn { font-size: 0.78rem; min-height: 44px; padding: 6px 8px; }
    .dropdown-menu { right: 0; left: auto; }
    .command-toolbar { padding: 14px; }
  }

  @media (max-width: 560px) {
    .brand-tag { display: none; }
    .domain-btn-label { display: none; }
    .tools-btn-label { display: none; }
    .lock-label { display: none; }
    #toolsMenuBtn, #lockBtn, #themeBtn, #domainHelpBtn {
      width: 40px;
      min-width: 40px;
      min-height: 40px;
      padding: 0;
    }
    .bio-form-grid-2 { grid-template-columns: 1fr; gap: 8px; }
    .workspace-nav {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      width: 100%;
      max-width: none;
      gap: 4px;
      margin-bottom: 16px;
    }
    .workspace-tab {
      justify-content: center;
      padding: 8px 6px;
      font-size: 0.8rem;
      gap: 5px;
      min-height: 44px;
      white-space: nowrap;
      min-width: 0;
    }
    .workspace-tab-count { display: none; }
  }

  @media (max-width: 480px) {
    .topbar-inner { padding: 8px 12px; gap: 8px; }
    .brand { gap: 8px; }
    .container { padding: 16px 14px 32px; }
    .studio { padding: 18px 16px; }
    .kpi-card { padding: 13px 14px; }
    .kpi-val { font-size: 1.45rem; }
    .mobile-actions { gap: 6px; }
    .mobile-actions .btn { gap: 4px; padding: 0 4px; font-size: 0.74rem; min-height: 44px; touch-action: manipulation; }
    #toolsMenuBtn, #lockBtn, #themeBtn, #domainHelpBtn {
      width: 42px;
      min-width: 42px;
      min-height: 42px;
    }
    .modal-close { width: 44px; height: 44px; }
    .expiry-group { width: 100%; }
    .expiry-group .pill-group { width: 100%; overflow-x: auto; scrollbar-width: none; }
    .expiry-group .pill-group::-webkit-scrollbar { display: none; }
    .expiry-group .pill-btn { flex: 1; text-align: center; padding: 5px 8px; }
    .ai-suggest-btn span { display: none; }
    .ai-suggest-btn { padding: 0 11px; }

    /* Bio Profile View */
    .bio-view-header {
      flex-direction: column;
      align-items: stretch;
      gap: 12px;
      padding: 14px;
    }
    .bio-view-header .btn {
      width: 100%;
      min-height: 44px;
      justify-content: center;
    }
    .bio-grid {
      grid-template-columns: 1fr;
      gap: 12px;
    }
    .bio-card-actions {
      flex-wrap: wrap;
      gap: 8px;
    }
    .bio-card-actions .btn {
      flex: 1 1 calc(50% - 4px);
      min-height: 44px;
      justify-content: center;
    }
    .bio-card-actions a.btn {
      flex: 1 1 100%;
    }

    /* Bio Studio Link Editor */
    .bio-link-editor-row {
      flex-wrap: wrap;
      gap: 6px;
    }
    .bio-link-editor-row .bio-link-title-in {
      width: 100%;
      order: 2;
    }
    .bio-link-editor-row .bio-link-editor-actions {
      order: 1;
    }
    .bio-link-editor-row .bio-link-icon-sel {
      order: 3;
      flex: 1;
      min-height: 40px;
    }
    .bio-link-editor-row [data-action="remove-link"] {
      order: 4;
      min-height: 40px;
      min-width: 40px;
    }
    .bio-link-editor-row .bio-link-url-in {
      min-width: 0;
    }

    /* Modals & Dialogs (iOS Sheet Docking) */
    .modal-overlay {
      padding: 0;
      align-items: flex-end;
    }
    .modal-dialog {
      max-height: 92vh;
      border-radius: 24px 24px 0 0;
    }
    .modal-header {
      padding: 12px 14px;
    }
    .modal-body {
      padding: 14px;
      gap: 14px;
    }
    .modal-quick-bar {
      flex-direction: column;
      align-items: stretch;
      gap: 8px;
    }
    .modal-quick-bar .btn {
      width: 100%;
      min-height: 44px;
    }
    .danger-zone {
      flex-direction: column;
      align-items: stretch;
      gap: 10px;
    }
    .danger-zone-btns {
      width: 100%;
    }
    .danger-zone-btns .btn {
      flex: 1;
      min-height: 44px;
    }
    .geo-row {
      flex-wrap: wrap;
      gap: 6px;
    }
    .geo-row .geo-code-input {
      width: 65px;
    }
    .geo-row .geo-url-input {
      min-width: 140px;
      flex: 1;
    }
    .split-row {
      flex-direction: column;
      align-items: stretch;
      gap: 6px;
    }
    .split-row .split-url-input {
      width: 100%;
      min-width: 0;
    }
    .time-route-row {
      flex-wrap: wrap;
      gap: 6px;
    }
    .time-route-row .time-route-url {
      width: 100%;
      min-width: 0;
    }
  }

  @media (max-width: 400px) {
    .topbar-inner { padding: 8px 10px; gap: 6px; }
    .brand-name { font-size: 0.96rem; }
    .topbar-actions { gap: 4px; }
    .workspace-tab svg { display: none; }
    .workspace-tab { font-size: 0.78rem; padding: 8px 4px; }
    .dropdown-menu.tools-dropdown-menu { right: -48px; min-width: min(272px, calc(100vw - 24px)); }
  }

  @media (max-width: 360px) {
    .container {
      padding: 12px 10px 24px;
    }
    .kpi-grid {
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }
    .kpi-card {
      padding: 10px 8px;
    }
    .kpi-val {
      font-size: 1.25rem;
    }
    .mobile-actions {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  /* ── 2-Column Responsive Form Grid ── */
  .bio-form-grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }

  /* ── Workspace Nav Tabs ── */
  .workspace-nav {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-bottom: 22px;
    padding: 4px;
    border-radius: 999px;
    background: var(--surface-2);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border: 1px solid var(--border);
    box-shadow: var(--glass-specular);
  }
  .workspace-tab {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 18px;
    min-height: 44px;
    border-radius: 999px;
    font-size: 0.88rem;
    font-weight: 600;
    color: var(--text-muted);
    background: transparent;
    border: 1px solid transparent;
    cursor: pointer;
    touch-action: manipulation;
    user-select: none;
    -webkit-user-select: none;
    -webkit-tap-highlight-color: transparent;
    transition: all 180ms var(--spring-ios);
  }
  .workspace-tab:hover {
    color: var(--text);
  }
  .workspace-tab[aria-selected="true"] {
    color: var(--text);
    background: var(--surface);
    border-color: var(--border);
    box-shadow: var(--shadow-sm);
  }
  .workspace-tab-count {
    padding: 2px 7px;
    border-radius: 999px;
    font-size: 0.72rem;
    font-family: var(--font-mono);
    font-weight: 700;
    background: var(--surface-3);
    color: var(--text-muted);
  }
  .workspace-tab[aria-selected="true"] .workspace-tab-count {
    background: var(--accent-soft);
    color: var(--accent);
  }
  @media (max-width: 560px) {
    .workspace-nav {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      width: 100%;
      max-width: none;
      gap: 4px;
      margin-bottom: 16px;
    }
    .workspace-tab {
      justify-content: center;
      padding: 8px 6px;
      font-size: 0.8rem;
      gap: 5px;
      min-height: 44px;
      white-space: nowrap;
      min-width: 0;
      width: 100%;
    }
    .workspace-tab-count { display: none; }
  }
  @media (max-width: 400px) {
    .workspace-tab svg { display: none; }
    .workspace-tab { font-size: 0.78rem; padding: 8px 4px; }
  }

  /* ── Bio Pages View & Cards ── */
  .bio-view-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
    margin-bottom: 20px;
    padding: 16px 20px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-sm);
  }
  .bio-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 16px;
  }
  .bio-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    padding: 18px 20px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    box-shadow: var(--shadow-sm);
    transition: transform 180ms var(--spring-ios), border-color 150ms ease;
  }
  .bio-card:hover {
    border-color: color-mix(in srgb, var(--accent) 40%, transparent);
    transform: translateY(-2px);
  }
  .bio-card-head {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .bio-card-avatar {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    object-fit: cover;
    background: var(--surface-2);
    border: 2px solid var(--accent);
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    color: var(--accent);
    font-size: 1.2rem;
  }
  .bio-card-info {
    min-width: 0;
    flex: 1;
  }
  .bio-card-title {
    font-size: 0.98rem;
    font-weight: 700;
    color: var(--text);
    display: flex;
    align-items: center;
    gap: 6px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .bio-card-handle {
    font-size: 0.82rem;
    color: var(--text-muted);
    font-family: var(--font-mono);
  }
  .bio-card-stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
    padding: 10px 12px;
    background: var(--surface-2);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
  }
  .bio-stat-item {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .bio-stat-label {
    font-size: 0.68rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted);
  }
  .bio-stat-val {
    font-size: 1.05rem;
    font-weight: 700;
    font-family: var(--font-mono);
    color: var(--text);
  }
  .bio-card-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-top: auto;
    padding-top: 10px;
    border-top: 1px solid var(--border-subtle);
  }

  /* ── Modal Dialog Wide Modifier & Simulator ── */
  .modal-dialog.wide {
    max-width: 960px;
  }
  .bio-editor-grid {
    display: grid;
    grid-template-columns: 1fr 340px;
    gap: 24px;
    align-items: start;
  }
  @media (max-width: 860px) {
    .bio-editor-grid {
      grid-template-columns: 1fr;
    }
    .bio-sim-wrap {
      display: none;
    }
  }
  .bio-sim-wrap {
    position: sticky;
    top: 16px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }
  .bio-sim-frame {
    width: 320px;
    height: 520px;
    border: 8px solid var(--surface-3);
    border-radius: 36px;
    overflow-y: auto;
    padding: 24px 14px;
    display: flex;
    flex-direction: column;
    align-items: center;
    box-shadow: 0 16px 36px rgba(0,0,0,0.4);
    transition: background 0.2s ease, color 0.2s ease;
    background: var(--bio-bg, #090D16);
    color: var(--bio-text, #F8FAFC);
  }
  .bio-sim-avatar-img {
    width: 68px;
    height: 68px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid var(--bio-accent, #38BDF8);
    background: var(--bio-card-bg, #111827);
  }
  .bio-sim-avatar-fallback {
    width: 68px;
    height: 68px;
    border-radius: 50%;
    background: var(--bio-card-bg, #111827);
    border: 2px solid var(--bio-accent, #38BDF8);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--bio-accent, #38BDF8);
  }
  .bio-sim-title {
    font-size: 1.05rem;
    font-weight: 700;
    margin-top: 10px;
    display: flex;
    align-items: center;
    gap: 6px;
    text-align: center;
  }
  .bio-sim-badge {
    color: var(--bio-accent, #38BDF8);
    display: inline-flex;
    align-items: center;
  }
  .bio-sim-handle {
    font-size: 0.78rem;
    color: var(--bio-muted, #94A3B8);
    font-family: var(--font-mono);
  }
  .bio-sim-bio {
    font-size: 0.8rem;
    color: var(--bio-muted, #94A3B8);
    text-align: center;
    margin-top: 6px;
    line-height: 1.4;
    max-width: 270px;
    word-break: break-word;
  }
  .bio-sim-socials {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    margin-top: 12px;
    flex-wrap: wrap;
  }
  .bio-sim-social-pill {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    background: var(--bio-card-bg, #111827);
    border: 1px solid var(--bio-border, rgba(148, 163, 184, 0.16));
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--bio-muted, #94A3B8);
  }
  .bio-sim-links {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 16px;
  }
  .bio-sim-btn {
    width: 100%;
    padding: 10px 14px;
    border-radius: 12px;
    background: var(--bio-card-bg, #111827);
    border: 1px solid var(--bio-border, rgba(148, 163, 184, 0.16));
    color: var(--bio-text, #F8FAFC);
    font-size: 0.84rem;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: space-between;
    box-shadow: 0 2px 4px rgba(0,0,0,0.15);
  }
  .bio-sim-btn.highlight {
    border-color: var(--bio-accent, #38BDF8);
    box-shadow: 0 0 10px color-mix(in srgb, var(--bio-accent, #38BDF8) 40%, transparent);
  }
  .bio-theme-picker {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .bio-theme-swatch {
    padding: 6px 13px;
    border-radius: 999px;
    font-size: 0.78rem;
    font-weight: 600;
    cursor: pointer;
    border: 1px solid var(--border);
    background: var(--surface-2);
    color: var(--text-muted);
    transition: all 120ms ease;
  }
  .bio-theme-swatch:hover {
    color: var(--text);
    border-color: color-mix(in srgb, var(--accent) 50%, transparent);
  }
  .bio-theme-swatch.is-active {
    border-color: var(--accent);
    color: var(--accent);
    background: var(--accent-soft);
  }
  .bio-links-editor-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .bio-link-editor-item {
    background: var(--surface-2);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 10px 12px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .bio-link-editor-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .bio-link-editor-actions {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  /* ── Global Telemetry View ── */
  .tel-card { padding: 20px; margin-bottom: 18px; }
  .tel-section-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px; }
  .tel-section-title { font-size: 0.94rem; font-weight: 700; color: var(--text); }
  .tel-section-sub { font-size: 0.78rem; color: var(--text-muted); }
  .tel-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; margin-bottom: 18px; }
  @media (max-width: 820px) { .tel-grid-2 { grid-template-columns: 1fr; } }
  .tel-timeline {
    display: flex;
    align-items: flex-end;
    gap: 6px;
    height: 120px;
    padding-top: 10px;
  }
  .tel-bar-col {
    flex: 1;
    min-width: 10px;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    gap: 4px;
  }
  .tel-bar {
    width: 100%;
    max-width: 28px;
    min-height: 4px;
    border-radius: 6px 6px 3px 3px;
    background: linear-gradient(180deg, var(--link) 0%, color-mix(in srgb, var(--link) 45%, var(--accent)) 100%);
    transition: height 220ms var(--spring-ios);
  }
  .tel-bar-lbl { font-size: 0.65rem; font-family: var(--font-mono); color: var(--text-muted); white-space: nowrap; }
  .tel-list { display: flex; flex-direction: column; gap: 10px; }
  .tel-list-row { display: flex; flex-direction: column; gap: 4px; }
  .tel-list-meta { display: flex; align-items: center; justify-content: space-between; font-size: 0.82rem; gap: 8px; }
  .tel-track { height: 6px; border-radius: 999px; background: var(--surface-2); overflow: hidden; }
  .tel-fill { height: 100%; border-radius: 999px; background: var(--accent); }
  .tel-fill.blue { background: var(--link); }
  .tel-slug-btn {
    border: none;
    background: transparent;
    color: var(--link);
    font-family: var(--font-mono);
    font-size: 0.84rem;
    font-weight: 600;
    padding: 0;
    text-align: left;
  }
  .tel-slug-btn:hover { text-decoration: underline; }
</style>
</head>
<body>

<header class="topbar">
  <div class="topbar-inner">
    <a href="/" class="brand">
      <span class="brand-mark" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"><path d="M122.34,71.43l29.38-29.37a44,44,0,0,1,62.22,62.22l-41.37,41.38a44,44,0,0,1-62.23,0"/><path d="M133.66,184.57l-29.38,29.37a44,44,0,0,1-62.22-62.22l41.37-41.38a44,44,0,0,1,62.23,0"/></svg>
      </span>
      <span class="brand-name">TinyLink</span>
      <span class="brand-tag ${authRequired ? "secured" : ""}" id="modeBadge">${authRequired ? "Private Vault" : "Public Console"}</span>
    </a>

    <div class="topbar-actions">
      <button type="button" class="btn btn-ghost btn-sm" id="domainHelpBtn" hidden aria-label="Social Delivery &amp; Custom Domains" title="Social Delivery &amp; Custom Domains">
        <svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="128" cy="128" r="96"/><line x1="128" y1="80" x2="128" y2="136"/><circle cx="128" cy="172" r="8" fill="currentColor"/></svg>
        <span class="domain-btn-label">Custom Domain</span>
      </button>
      <div class="dropdown-wrap" id="toolsMenuWrap" hidden>
        <button type="button" class="btn btn-secondary btn-sm" id="toolsMenuBtn" aria-expanded="false" aria-haspopup="menu" aria-controls="toolsMenu" aria-label="Console tools menu" title="Tools &amp; Integrations">
          <svg width="16" height="16" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="40" y="40" width="72" height="72" rx="14"/><rect x="144" y="40" width="72" height="72" rx="14"/><rect x="40" y="144" width="72" height="72" rx="14"/><rect x="144" y="144" width="72" height="72" rx="14"/></svg>
          <span class="tools-btn-label">Tools</span>
          <svg class="tools-btn-label" width="12" height="12" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="64 96 128 160 192 96"/></svg>
        </button>
        <div class="dropdown-menu tools-dropdown-menu" id="toolsMenu" role="menu" hidden>
          <button type="button" class="dropdown-item tools-menu-item" role="menuitem" id="liveStreamBtn" hidden>
            <svg width="17" height="17" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="24 128 72 128 104 48 152 208 184 128 232 128"/></svg>
            <span class="tools-menu-copy"><span class="tools-menu-title">Live Click Stream</span><span class="tools-menu-sub">Real-time SSE event monitor</span></span>
          </button>
          <button type="button" class="dropdown-item tools-menu-item" role="menuitem" id="webhooksBtn" hidden>
            <svg width="17" height="17" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M48,128a80,80,0,0,1,160,0"/><path d="M76,128a52,52,0,0,1,104,0"/><path d="M104,128a24,24,0,0,1,48,0"/><circle cx="128" cy="184" r="16"/></svg>
            <span class="tools-menu-copy"><span class="tools-menu-title">Webhooks &amp; Replay</span><span class="tools-menu-sub">HMAC endpoints &amp; delivery log</span></span>
          </button>
          <button type="button" class="dropdown-item tools-menu-item" role="menuitem" id="apiKeysBtn" hidden>
            <svg width="17" height="17" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="40" y="88" width="176" height="128" rx="8"/><circle cx="128" cy="152" r="16"/><line x1="128" y1="168" x2="128" y2="188"/></svg>
            <span class="tools-menu-copy"><span class="tools-menu-title">API Keys &amp; Docs</span><span class="tools-menu-sub">Scoped tokens &amp; OpenAPI spec</span></span>
          </button>
          <button type="button" class="dropdown-item tools-menu-item" role="menuitem" id="auditLogBtn" hidden>
            <svg width="17" height="17" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M40,128V48a8,8,0,0,1,8-8H208a8,8,0,0,1,8,8v80c0,72-88,104-88,104S40,200,40,128Z"/><line x1="88" y1="104" x2="168" y2="104"/><line x1="88" y1="140" x2="144" y2="140"/></svg>
            <span class="tools-menu-copy"><span class="tools-menu-title">Audit Log</span><span class="tools-menu-sub">Control-plane change trail</span></span>
          </button>
          <div class="dropdown-divider" role="separator"></div>
          <button type="button" class="dropdown-item tools-menu-item" role="menuitem" id="shortcutsBtn" hidden>
            <svg width="17" height="17" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="32" y="64" width="192" height="128" rx="12"/><line x1="68" y1="104" x2="76" y2="104"/><line x1="104" y1="104" x2="112" y2="104"/><line x1="140" y1="104" x2="148" y2="104"/><line x1="176" y1="104" x2="188" y2="104"/><line x1="76" y1="148" x2="180" y2="148"/></svg>
            <span class="tools-menu-copy"><span class="tools-menu-title">Shortcuts &amp; Setup</span><span class="tools-menu-sub">Bookmarklet, omnibox &amp; keys</span></span>
          </button>
        </div>
      </div>
      <button type="button" class="btn btn-ghost btn-sm" id="lockBtn" hidden aria-label="Lock dashboard" title="Lock console">
        <svg width="16" height="16" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="40" y="88" width="176" height="128" rx="8"/><path d="M92,88V52a36,36,0,0,1,72,0V88"/></svg>
        <span class="lock-label">Lock</span>
      </button>
      <button type="button" class="btn btn-ghost btn-icon" id="themeBtn" aria-label="Toggle color theme" aria-pressed="false" title="Toggle Light/Dark theme">
        <span id="themeIcon" aria-hidden="true"></span>
      </button>
    </div>
  </div>
</header>

<main class="container">
  <!-- Auth Vault Screen -->
  <section class="card vault-wrap" id="authVault" hidden aria-labelledby="vaultHeading">
    <div class="vault-icon" aria-hidden="true">
      <svg width="24" height="24" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><rect x="40" y="88" width="176" height="128" rx="8"/><path d="M92,88V52a36,36,0,0,1,72,0V88"/><circle cx="128" cy="152" r="12"/></svg>
    </div>
    <h2 class="vault-title" id="vaultHeading">Unlock TinyLink Console</h2>
    <p class="vault-desc">This instance is password protected. Enter your admin token to create links and inspect analytics.</p>

    <div class="alert-box" id="authError" role="alert" tabindex="-1" hidden>
      <svg width="16" height="16" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="128" cy="128" r="96"/><line x1="128" y1="80" x2="128" y2="136"/><circle cx="128" cy="172" r="8" fill="currentColor"/></svg>
      <span id="authErrorText"></span>
    </div>

    <form id="authForm">
      <input type="text" name="username" autocomplete="username" value="tinylink-admin" aria-label="Admin username" class="sr-only" tabindex="-1" aria-hidden="true">
      <label for="adminToken" class="sr-only">Admin Token</label>
      <div class="input-wrap" style="margin-bottom:14px;">
        <input
          type="password"
          id="adminToken"
          name="token"
          class="input-field input-with-btn mono"
          placeholder="Enter admin token..."
          autocomplete="current-password"
          aria-describedby="authErrorText"
          required
        >
        <button type="button" class="input-suffix-btn" id="toggleTokenVis" aria-label="Show admin token" aria-pressed="false">
          <span id="eyeIcon" aria-hidden="true"></span>
        </button>
      </div>
      <button type="submit" class="btn btn-primary" id="unlockBtn" style="width:100%;min-height:44px;">
        <span>Unlock Console</span>
        <svg width="16" height="16" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="40" y1="128" x2="216" y2="128"/><polyline points="144 56 216 128 144 200"/></svg>
      </button>
    </form>
  </section>

  <!-- Authenticated Workspace -->
  <div id="appWorkspace" hidden>
    <nav class="workspace-nav" role="tablist" aria-label="Main Navigation">
      <button type="button" class="workspace-tab is-active" id="navLinksBtn" role="tab" aria-selected="true" aria-controls="viewLinks">
        <svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M122.34,71.43l29.38-29.37a44,44,0,0,1,62.22,62.22l-41.37,41.38a44,44,0,0,1-62.23,0"/><path d="M133.66,184.57l-29.38,29.37a44,44,0,0,1-62.22-62.22l41.37-41.38a44,44,0,0,1,62.23,0"/></svg>
        <span>Short Links</span>
        <span class="workspace-tab-count" id="linksCountBadge">0</span>
      </button>
      <button type="button" class="workspace-tab" id="navBioBtn" role="tab" aria-selected="false" aria-controls="viewBio" tabindex="-1">
        <svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="128" cy="96" r="64"/><path d="M32,216c0-48,42.67-80,96-80s96,32,96,80"/></svg>
        <span>Bio Pages</span>
        <span class="workspace-tab-count" id="bioCountBadge">0</span>
      </button>
      <button type="button" class="workspace-tab" id="navTelemetryBtn" role="tab" aria-selected="false" aria-controls="viewTelemetry" tabindex="-1">
        <svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="48" y1="208" x2="48" y2="136"/><line x1="104" y1="208" x2="104" y2="88"/><line x1="160" y1="208" x2="160" y2="120"/><line x1="216" y1="208" x2="216" y2="48"/></svg>
        <span>Telemetry</span>
        <span class="workspace-tab-count" id="telemetryBackendBadge">D1</span>
      </button>
    </nav>

    <!-- Links View -->
    <div id="viewLinks" role="tabpanel" aria-labelledby="navLinksBtn">
    <!-- Shorten Studio -->
    <section class="card studio" aria-labelledby="studioHeading">
      <div class="studio-header">
        <div>
          <h1 class="studio-title" id="studioHeading">Shorten &amp; Configure Link</h1>
          <p class="studio-sub">Create edge-cached redirects with instant QR generation and optional TTL expiration.</p>
        </div>
      </div>

      <div class="alert-box" id="shortenError" role="alert" tabindex="-1" hidden>
        <svg width="16" height="16" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="128" cy="128" r="96"/><line x1="128" y1="80" x2="128" y2="136"/><circle cx="128" cy="172" r="8" fill="currentColor"/></svg>
        <span id="shortenErrorText"></span>
      </div>

      <form id="shortenForm" novalidate>
        <div class="shorten-primary-row">
          <div class="input-wrap" style="flex:1;">
            <label for="urlInput" class="sr-only">Destination URL</label>
            <input
              type="url"
              id="urlInput"
              name="url"
              class="input-field input-with-btn"
              placeholder="https://example.com/very-long-destination-url..."
              autocomplete="url"
              aria-describedby="shortenErrorText"
              required
            >
            <button type="button" class="input-suffix-btn" id="pasteUrlBtn" title="Paste URL from clipboard" aria-label="Paste URL from clipboard">
              <svg width="16" height="16" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="48" y="40" width="160" height="184" rx="12"/><path d="M88,40V28a8,8,0,0,1,8-8h64a8,8,0,0,1,8,8V40"/><line x1="88" y1="112" x2="168" y2="112"/><line x1="88" y1="152" x2="144" y2="152"/></svg>
            </button>
          </div>
          <button type="submit" class="btn btn-primary" id="shortenBtn">
            <span>Shorten Link</span>
            <svg width="16" height="16" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="40" y1="128" x2="216" y2="128"/><polyline points="144 56 216 128 144 200"/></svg>
          </button>
        </div>

        <div class="dup-hint" id="duplicateHint" hidden aria-live="polite">
          <div class="dup-hint-left">
            <span>Already shortened as</span>
            <span class="dup-hint-slug" id="duplicateSlugText"></span>
          </div>
          <div class="dup-hint-actions">
            <button type="button" class="btn btn-secondary btn-sm" id="copyDupBtn">Copy Existing</button>
            <button type="button" class="btn btn-ghost btn-sm" id="inspectDupBtn">Inspect</button>
          </div>
        </div>

        <div class="studio-options-row">
          <div class="slug-group">
            <span class="slug-prefix" id="slugPrefix">/</span>
            <label for="customSlugInput" class="sr-only">Custom alias (optional)</label>
            <input
              type="text"
              id="customSlugInput"
              name="custom"
              class="slug-input"
              placeholder="custom-alias (optional)"
              maxlength="50"
              autocomplete="off"
            >
            <button type="button" class="btn btn-ghost btn-sm ai-suggest-btn" id="aiAutoFillBtn" title="AI Auto-Fill: Suggest slug, tags, and social previews" aria-label="AI Suggest slug, tags, and social previews">
              <svg width="14" height="14" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M128,24l16,64,64,16-64,16-16,64-16-64L48,104l64-16Z"/><path d="M192,168l8,32,32,8-32,8-8,32-8-32-32-8,32-8Z"/></svg>
              <span>AI Suggest</span>
            </button>
          </div>

          <div class="expiry-group">
            <span class="expiry-label" id="expiryLabel">Expires:</span>
            <div class="pill-group" role="radiogroup" aria-labelledby="expiryLabel" id="expiryPills">
              <button type="button" class="pill-btn" role="radio" aria-checked="true" data-expiry="never">Never</button>
              <button type="button" class="pill-btn" role="radio" aria-checked="false" data-expiry="1">1d</button>
              <button type="button" class="pill-btn" role="radio" aria-checked="false" data-expiry="7">7d</button>
              <button type="button" class="pill-btn" role="radio" aria-checked="false" data-expiry="30">30d</button>
              <button type="button" class="pill-btn" role="radio" aria-checked="false" data-expiry="90">90d</button>
              <button type="button" class="pill-btn" role="radio" aria-checked="false" data-expiry="365">1y</button>
            </div>
            <input type="hidden" id="expiresValue" name="expiresIn" value="never">
          </div>
        </div>

        <div class="studio-preview-strip" id="studioLivePreview" hidden>
          <div class="preview-link-group">
            <span class="preview-kicker">Short link</span>
            <span class="preview-url-mono" id="studioPreviewUrl">/auto</span>
          </div>
          <span class="preview-meta-pill" id="studioPreviewMeta">Ready to shorten</span>
        </div>

        <div class="adv-toggle-row">
          <button type="button" class="adv-toggle-btn" id="advancedToggleBtn" aria-expanded="false" aria-controls="advancedPanel">
            <svg width="14" height="14" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="64 96 128 160 192 96"/></svg>
            <span>Advanced Options (Limits, Routing &amp; UTM)</span>
            <span class="adv-active-count" id="advActiveCount" hidden>0 set</span>
          </button>
        </div>

        <div class="adv-panel" id="advancedPanel" hidden>
          <div class="adv-tabs" role="tablist" aria-label="Advanced link option sections">
            <button type="button" class="adv-tab-btn" role="tab" id="advTabGeneral" aria-selected="true" aria-controls="advPanelGeneral" data-adv-tab="general">
              <span>Organize &amp; Limits</span>
              <span class="adv-tab-dot" id="advDotGeneral" hidden aria-hidden="true"></span>
            </button>
            <button type="button" class="adv-tab-btn" role="tab" id="advTabRouting" aria-selected="false" aria-controls="advPanelRouting" data-adv-tab="routing" tabindex="-1">
              <span>Routing &amp; Schedule</span>
              <span class="adv-tab-dot" id="advDotRouting" hidden aria-hidden="true"></span>
            </button>
            <button type="button" class="adv-tab-btn" role="tab" id="advTabTime" aria-selected="false" aria-controls="advPanelTime" data-adv-tab="time" tabindex="-1">
              <span>Time Routing</span>
              <span class="adv-tab-dot" id="advDotTime" hidden aria-hidden="true"></span>
            </button>
            <button type="button" class="adv-tab-btn" role="tab" id="advTabPixels" aria-selected="false" aria-controls="advPanelPixels" data-adv-tab="pixels" tabindex="-1">
              <span>Tracking Pixels</span>
              <span class="adv-tab-dot" id="advDotPixels" hidden aria-hidden="true"></span>
            </button>
            <button type="button" class="adv-tab-btn" role="tab" id="advTabOverlay" aria-selected="false" aria-controls="advPanelOverlay" data-adv-tab="overlay" tabindex="-1">
              <span>CTA Overlay</span>
              <span class="adv-tab-dot" id="advDotOverlay" hidden aria-hidden="true"></span>
            </button>
            <button type="button" class="adv-tab-btn" role="tab" id="advTabUtm" aria-selected="false" aria-controls="advPanelUtm" data-adv-tab="utm" tabindex="-1">
              <span>UTM &amp; Social</span>
              <span class="adv-tab-dot" id="advDotUtm" hidden aria-hidden="true"></span>
            </button>
          </div>

          <div class="adv-tab-panel" role="tabpanel" id="advPanelGeneral" aria-labelledby="advTabGeneral">
            <div class="adv-grid">
              <div class="adv-field">
                <label for="labelInput" class="adv-label">Label / Note</label>
                <input type="text" id="labelInput" class="adv-input" maxlength="60" placeholder="Optional title or note">
              </div>
              <div class="adv-field">
                <label for="tagsInput" class="adv-label">Tags (comma-separated)</label>
                <input type="text" id="tagsInput" class="adv-input mono" placeholder="work, docs, social">
              </div>
              <div class="adv-field">
                <label for="workspaceInput" class="adv-label">Workspace / Folder</label>
                <input type="text" id="workspaceInput" class="adv-input" maxlength="40" placeholder="e.g. Marketing, Client A, Personal">
              </div>
              <div class="adv-field">
                <label for="maxClicksSelect" class="adv-label">Click Limit (Burn-after-read)</label>
                <div style="display:flex;gap:8px;">
                  <select id="maxClicksSelect" class="sort-select" style="flex:1;min-height:38px;">
                    <option value="">Unlimited</option>
                    <option value="1">1 click (Burn after read)</option>
                    <option value="5">5 clicks</option>
                    <option value="10">10 clicks</option>
                    <option value="50">50 clicks</option>
                    <option value="100">100 clicks</option>
                    <option value="custom">Custom count...</option>
                  </select>
                  <input type="number" id="maxClicksCustom" class="adv-input mono" aria-label="Custom click count" min="1" max="1000000" placeholder="Count" hidden style="width:110px;">
                </div>
              </div>
              <div class="adv-field">
                <label for="linkPasswordInput" class="adv-label">Link Password (optional)</label>
                <input type="password" id="linkPasswordInput" class="adv-input mono" maxlength="128" placeholder="Require password before redirect" autocomplete="new-password">
              </div>
              <div class="adv-field">
                <label for="expiredActionSelect" class="adv-label">Expired Link Action</label>
                <div style="display:flex;gap:8px;">
                  <select id="expiredActionSelect" class="sort-select" style="min-height:38px;width:160px;">
                    <option value="message">Show 410 Notice</option>
                    <option value="redirect">Redirect to URL</option>
                  </select>
                  <input type="url" id="expiredUrlInput" class="adv-input" aria-label="Expired redirect URL" placeholder="https://example.com/waitlist" style="flex:1;" hidden>
                </div>
              </div>
            </div>

            <label class="check-row" for="publicStatsCheck">
              <input type="checkbox" id="publicStatsCheck">
              <span>Enable shareable read-only stats page (<span class="mono" style="color:var(--link);">/stats/:slug</span>)</span>
            </label>
          </div>

          <div class="adv-tab-panel" role="tabpanel" id="advPanelRouting" aria-labelledby="advTabRouting" hidden>
            <div class="adv-grid">
              <div class="adv-field">
                <label for="startsAtInput" class="adv-label">Activation Schedule (Starts At)</label>
                <input type="datetime-local" id="startsAtInput" class="adv-input">
              </div>
              <div class="adv-field">
                <label for="fallbackUrlInput" class="adv-label">Scheduled Fallback URL (optional)</label>
                <input type="url" id="fallbackUrlInput" class="adv-input" placeholder="https://example.com/teaser (or 425 status page)">
              </div>
              <div class="adv-field">
                <label for="routeIosInput" class="adv-label">iOS Destination Override</label>
                <input type="url" id="routeIosInput" class="adv-input" placeholder="https://apps.apple.com/app/...">
              </div>
              <div class="adv-field">
                <label for="routeAndroidInput" class="adv-label">Android Destination Override</label>
                <input type="url" id="routeAndroidInput" class="adv-input" placeholder="https://play.google.com/store/apps/...">
              </div>
            </div>

            <label class="check-row" for="autoFailoverCheck" style="margin-top:6px;">
              <input type="checkbox" id="autoFailoverCheck">
              <span>Auto-Failover to Fallback URL if destination is broken or unreachable (Sentinel scan)</span>
            </label>

            <label class="check-row" for="deepLinkCheck" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border-subtle);">
              <input type="checkbox" id="deepLinkCheck">
              <span>Enable Smart Mobile App Deep Linking (auto-open YouTube, Spotify, X, Instagram, TikTok in app on mobile)</span>
            </label>

            <div>
              <div class="adv-subhead" style="margin-bottom:6px;">
                <span>Country Geotargeting Rules</span>
                <button type="button" class="btn btn-secondary btn-sm" id="addGeoRouteBtn" style="min-height:30px;font-size:0.74rem;">+ Add Country</button>
              </div>
              <div id="geoRoutesContainer" style="display:flex;flex-direction:column;gap:8px;"></div>
            </div>

            <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border-subtle);">
              <div class="adv-subhead" style="margin-bottom:6px;">
                <span>A/B Split Testing &amp; Traffic Weighting</span>
                <div style="display:flex;align-items:center;gap:8px;">
                  <span id="splitsTotalWeightBadge" class="meta-chip" style="font-size:0.7rem;font-weight:600;" hidden>Total: 0%</span>
                  <button type="button" class="btn btn-secondary btn-sm" id="addSplitVariantBtn" style="min-height:30px;font-size:0.74rem;">+ Add Split Variant</button>
                </div>
              </div>
              <p style="font-size:0.74rem;color:var(--text-muted);margin:0 0 8px 0;">Split incoming visitors across multiple destination URLs with custom percentage weights (must sum to 100%).</p>
              <div id="splitsContainer" style="display:flex;flex-direction:column;gap:8px;"></div>
            </div>
          </div>

          <div class="adv-tab-panel" role="tabpanel" id="advPanelTime" aria-labelledby="advTabTime" hidden>
            <div class="adv-subhead" style="margin-bottom:6px;display:flex;align-items:center;justify-content:space-between;">
              <span>Time-of-Day &amp; Day-of-Week Schedule Routing</span>
              <button type="button" class="btn btn-secondary btn-sm" id="addTimeRouteBtn" style="min-height:30px;font-size:0.74rem;">+ Add Time Route</button>
            </div>
            <p style="font-size:0.74rem;color:var(--text-muted);margin:0 0 8px 0;">Route visitors dynamically based on their local time of day or day of week (detected via visitor Cloudflare timezone or UTC).</p>
            <div id="timeRoutesContainer" style="display:flex;flex-direction:column;gap:8px;"></div>
          </div>

          <div class="adv-tab-panel" role="tabpanel" id="advPanelPixels" aria-labelledby="advTabPixels" hidden>
            <div class="adv-subhead" style="margin-bottom:6px;">
              <span>Retargeting Pixels &amp; Conversion Tracking</span>
            </div>
            <p style="font-size:0.74rem;color:var(--text-muted);margin:0 0 8px 0;">Track conversions and build custom retargeting audiences across Meta, Google Analytics 4, TikTok, LinkedIn, and Twitter/X.</p>
            <label class="check-row" for="pixelBridgeCheck" style="margin-bottom:8px;">
              <input type="checkbox" id="pixelBridgeCheck">
              <span>Enable Pixel Bridge Interstitial (fires retargeting pixels before redirecting visitors)</span>
            </label>
            <div class="adv-grid">
              <div class="adv-field">
                <label for="pixelMetaInput" class="adv-label">Meta / Facebook Pixel ID</label>
                <input type="text" id="pixelMetaInput" class="adv-input mono" placeholder="e.g. 123456789012345">
              </div>
              <div class="adv-field">
                <label for="pixelGa4Input" class="adv-label">Google Analytics 4 Measurement ID</label>
                <input type="text" id="pixelGa4Input" class="adv-input mono" placeholder="e.g. G-XXXXXXXXXX">
              </div>
              <div class="adv-field">
                <label for="pixelTiktokInput" class="adv-label">TikTok Pixel ID</label>
                <input type="text" id="pixelTiktokInput" class="adv-input mono" placeholder="e.g. C1234567890ABCDEF">
              </div>
              <div class="adv-field">
                <label for="pixelLinkedinInput" class="adv-label">LinkedIn Partner ID</label>
                <input type="text" id="pixelLinkedinInput" class="adv-input mono" placeholder="e.g. 1234567">
              </div>
              <div class="adv-field">
                <label for="pixelTwitterInput" class="adv-label">Twitter / X Pixel ID</label>
                <input type="text" id="pixelTwitterInput" class="adv-input mono" placeholder="e.g. o1234">
              </div>
            </div>
          </div>

          <div class="adv-tab-panel" role="tabpanel" id="advPanelOverlay" aria-labelledby="advTabOverlay" hidden>
            <div class="adv-subhead" style="margin-bottom:6px;">
              <span>Interactive Call-to-Action (CTA) Overlay</span>
            </div>
            <p style="font-size:0.74rem;color:var(--text-muted);margin:0 0 8px 0;">Float a branded banner with your custom message, call-to-action button, and avatar over external destination content.</p>
            <label class="check-row" for="ctaOverlayCheck" style="margin-bottom:8px;">
              <input type="checkbox" id="ctaOverlayCheck">
              <span>Enable CTA Overlay Banner on destination page</span>
            </label>
            <div class="adv-grid">
              <div class="adv-field" style="grid-column: 1 / -1;">
                <label for="ctaMessageInput" class="adv-label">Banner Message</label>
                <input type="text" id="ctaMessageInput" class="adv-input" maxlength="140" placeholder="e.g. Loved this article? Join 10k+ readers on our weekly newsletter!">
              </div>
              <div class="adv-field">
                <label for="ctaButtonTextInput" class="adv-label">Button Text</label>
                <input type="text" id="ctaButtonTextInput" class="adv-input" maxlength="40" placeholder="e.g. Subscribe Now">
              </div>
              <div class="adv-field">
                <label for="ctaButtonUrlInput" class="adv-label">Button Destination URL</label>
                <input type="url" id="ctaButtonUrlInput" class="adv-input" placeholder="https://example.com/join">
              </div>
              <div class="adv-field">
                <label for="ctaAvatarUrlInput" class="adv-label">Brand / Avatar Image URL (optional)</label>
                <input type="url" id="ctaAvatarUrlInput" class="adv-input" placeholder="https://example.com/logo.png">
              </div>
              <div class="adv-field">
                <label for="ctaColorInput" class="adv-label">Button Accent Color (hex)</label>
                <input type="text" id="ctaColorInput" class="adv-input mono" maxlength="20" placeholder="#6366f1">
              </div>
            </div>
          </div>

          <div class="adv-tab-panel" role="tabpanel" id="advPanelUtm" aria-labelledby="advTabUtm" hidden>
            <div>
              <div class="adv-subhead" style="margin-bottom:6px;">
                <span>UTM Builder</span>
                <button type="button" class="btn btn-secondary btn-sm" id="applyUtmBtn" style="min-height:30px;font-size:0.74rem;">Apply UTM to URL</button>
              </div>
              <div class="utm-grid">
                <input type="text" id="utmSource" class="adv-input" placeholder="utm_source (e.g. github)" aria-label="UTM Source">
                <input type="text" id="utmMedium" class="adv-input" placeholder="utm_medium (e.g. social)" aria-label="UTM Medium">
                <input type="text" id="utmCampaign" class="adv-input" placeholder="utm_campaign (e.g. launch)" aria-label="UTM Campaign">
              </div>
            </div>

            <div class="adv-grid">
              <div class="adv-field">
                <label for="ogTitleInput" class="adv-label">Social Preview Title (og:title)</label>
                <input type="text" id="ogTitleInput" class="adv-input" maxlength="100" placeholder="Custom card title for link previews">
              </div>
              <div class="adv-field">
                <label for="ogDescInput" class="adv-label">Social Preview Description (og:description)</label>
                <input type="text" id="ogDescInput" class="adv-input" maxlength="220" placeholder="Custom summary shown in Slack/WhatsApp/X">
              </div>
            </div>
          </div>
        </div>
      </form>

      <!-- Result Banner -->
      <div class="result-banner" id="resultBar" hidden aria-live="polite">
        <div class="result-qr" id="resultQr" aria-label="Generated QR code"></div>
        <div class="result-info">
          <div class="result-kicker" id="resultKicker">Link Ready</div>
          <div class="result-url" id="resultUrl"></div>
        </div>
        <div class="result-actions">
          <button type="button" class="btn btn-primary btn-sm" id="copyBtn">
            <svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="40" y="72" width="144" height="144" rx="8"/><path d="M88,72V40a8,8,0,0,1,8-8H216a8,8,0,0,1,8,8V160a8,8,0,0,1-8,8H184"/></svg>
            <span id="copyBtnText">Copy</span>
          </button>
          <button type="button" class="btn btn-secondary btn-sm" id="dlQrSvgBtn" title="Download SVG QR">SVG</button>
          <button type="button" class="btn btn-secondary btn-sm" id="dlQrPngBtn" title="Download PNG QR">PNG</button>
          <a class="btn btn-secondary btn-sm" id="tryBtn" href="#" target="_blank" rel="noopener noreferrer">
            <span>Open</span>
            <svg width="14" height="14" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M184,136v72a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V80a8,8,0,0,1,8-8h72"/><polyline points="152 40 216 40 216 104"/><line x1="128" y1="128" x2="216" y2="40"/></svg>
          </a>
        </div>
      </div>
    </section>

    <!-- 4 Bento KPI Cards -->
    <section class="kpi-grid" id="statsRow" hidden aria-label="Link metrics summary">
      <button type="button" class="kpi-card" data-kpi-action="all" title="Show all links">
        <span class="kpi-top">
          <span>Total Links</span>
          <span class="kpi-icon sky" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><path d="M122.34,71.43l29.38-29.37a44,44,0,0,1,62.22,62.22l-41.37,41.38a44,44,0,0,1-62.23,0"/><path d="M133.66,184.57l-29.38,29.37a44,44,0,0,1-62.22-62.22l41.37-41.38a44,44,0,0,1,62.23,0"/></svg>
          </span>
        </span>
        <span class="kpi-foot">
          <span class="kpi-val tabular" id="statLinks">0</span>
          <span class="kpi-hint">Show all</span>
        </span>
      </button>
      <button type="button" class="kpi-card" data-kpi-action="active" title="Filter active links">
        <span class="kpi-top">
          <span>Active</span>
          <span class="kpi-icon green" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><polyline points="88 136 112 160 168 104"/><circle cx="128" cy="128" r="96"/></svg>
          </span>
        </span>
        <span class="kpi-foot">
          <span class="kpi-val tabular" id="statActive">0</span>
          <span class="kpi-hint">Filter live</span>
        </span>
      </button>
      <button type="button" class="kpi-card" data-kpi-action="clicks" title="Sort by highest clicks">
        <span class="kpi-top">
          <span>Total Clicks</span>
          <span class="kpi-icon sky" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><polyline points="224 128 192 128 168 48 88 208 64 128 32 128"/></svg>
          </span>
        </span>
        <span class="kpi-foot">
          <span class="kpi-val tabular" id="statClicks">0</span>
          <span class="kpi-hint">Top first</span>
        </span>
      </button>
      <button type="button" class="kpi-card" data-kpi-action="expired" title="Filter expired or capped links">
        <span class="kpi-top">
          <span>Expired / Used</span>
          <span class="kpi-icon amber" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><circle cx="128" cy="128" r="96"/><polyline points="128 72 128 128 176 128"/></svg>
          </span>
        </span>
        <span class="kpi-foot">
          <span class="kpi-val tabular" id="statExpired">0</span>
          <span class="kpi-hint">Filter inactive</span>
        </span>
      </button>
    </section>

    <!-- Links Command Center -->
    <section class="card command-card" aria-labelledby="linksHeading">
      <div class="command-toolbar">
        <div class="toolbar-top">
          <div class="command-title-group">
            <h2 class="command-title" id="linksHeading">Your Links</h2>
            <span class="count-pill tabular" id="linkCount">0</span>
          </div>
          <div class="toolbar-actions">
            <button type="button" class="btn btn-secondary btn-sm" id="sentinelScanBtn" title="Run Automated Sentinel Scan across all destinations">
              <svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="224 128 192 128 168 48 88 208 64 128 32 128"/></svg>
              <span>Sentinel Scan</span>
            </button>

            <button type="button" class="btn btn-secondary btn-sm" id="campaignModalBtn" title="One-Click Multi-Channel Campaign Generator">
              <svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="128" cy="128" r="96"/><circle cx="128" cy="128" r="64"/><circle cx="128" cy="128" r="32"/></svg>
              <span>Campaigns</span>
            </button>

            <div class="dropdown-wrap">
              <button type="button" class="btn btn-secondary btn-sm" id="backupMenuBtn" aria-expanded="false" aria-haspopup="menu" aria-controls="backupMenu">
                <svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M216,152v56a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V152"/><polyline points="88 112 128 152 168 112"/><line x1="128" y1="40" x2="128" y2="152"/></svg>
                <span>Data</span>
                <svg width="12" height="12" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="64 96 128 160 192 96"/></svg>
              </button>
              <div class="dropdown-menu" id="backupMenu" role="menu" hidden>
                <button type="button" class="dropdown-item" role="menuitem" id="exportBtn">
                  <svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M216,152v56a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V152"/><polyline points="88 112 128 152 168 112"/><line x1="128" y1="40" x2="128" y2="152"/></svg>
                  <span>Export CSV</span>
                </button>
                <button type="button" class="dropdown-item" role="menuitem" id="exportJsonBtn">
                  <svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="80 88 32 128 80 168"/><polyline points="176 88 224 128 176 168"/><line x1="144" y1="56" x2="112" y2="200"/></svg>
                  <span>Export JSON Backup</span>
                </button>
                <div class="dropdown-divider" role="separator"></div>
                <button type="button" class="dropdown-item" role="menuitem" id="importJsonBtn">
                  <svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M216,152v56a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V152"/><polyline points="168 104 128 64 88 104"/><line x1="128" y1="176" x2="128" y2="64"/></svg>
                  <span>Import JSON Backup</span>
                </button>
              </div>
            </div>
            <input type="file" id="importFileInput" accept=".json,application/json" aria-label="Import JSON backup file" hidden>
          </div>
        </div>

        <div class="toolbar-controls">
          <div class="search-box">
            <span class="search-icon" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><circle cx="112" cy="112" r="80"/><line x1="168.57" y1="168.57" x2="224" y2="224"/></svg>
            </span>
            <input type="search" id="searchInput" class="search-input" placeholder="Search slug, URL, label, or #tag..." aria-label="Search links">
            <span class="search-kbd" id="searchKbd" aria-hidden="true">/</span>
            <button type="button" class="search-clear" id="clearSearchBtn" hidden aria-label="Clear search">
              <svg width="14" height="14" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="200" y1="56" x2="56" y2="200"/><line x1="200" y1="200" x2="56" y2="56"/></svg>
            </button>
          </div>

          <div class="status-pills-scroll">
            <div class="pill-group" role="group" aria-label="Filter links by status" id="statusFilterGroup">
              <button type="button" class="pill-btn" aria-pressed="true" data-filter="all">All</button>
              <button type="button" class="pill-btn" aria-pressed="false" data-filter="active">Active</button>
              <button type="button" class="pill-btn" aria-pressed="false" data-filter="expired">Expired</button>
              <button type="button" class="pill-btn" aria-pressed="false" data-filter="healthy">Healthy</button>
              <button type="button" class="pill-btn" aria-pressed="false" data-filter="broken">Broken</button>
              <button type="button" class="pill-btn" aria-pressed="false" data-filter="failover">Failover</button>
            </div>
          </div>

          <select id="sortSelect" class="sort-select" aria-label="Sort links">
            <option value="newest">Newest</option>
            <option value="clicks">Most Clicks</option>
            <option value="oldest">Oldest</option>
          </select>

          <select id="workspaceFilterSelect" class="sort-select" aria-label="Filter by workspace" hidden>
            <option value="">All Workspaces</option>
          </select>

          <select id="campaignFilterSelect" class="sort-select" aria-label="Filter by campaign" hidden>
            <option value="">All Campaigns</option>
          </select>
        </div>
      </div>

      <div class="campaign-summary-banner" id="campaignSummaryBanner" hidden style="margin-bottom:12px;padding:12px 16px;background:var(--link-soft);border:1px solid color-mix(in srgb, var(--link) 35%, transparent);border-radius:var(--radius-sm);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <div style="display:flex;align-items:center;gap:10px;">
          <span style="color:var(--link);display:flex;align-items:center;">
            <svg width="18" height="18" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="128" cy="128" r="96"/><circle cx="128" cy="128" r="64"/><circle cx="128" cy="128" r="32"/></svg>
          </span>
          <div>
            <div style="font-size:0.86rem;font-weight:700;color:var(--text);">Campaign: <span id="campaignBannerName" class="mono" style="color:var(--link);"></span></div>
            <div style="font-size:0.76rem;color:var(--text-muted);" id="campaignBannerStats">0 clicks across 0 links</div>
          </div>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="clearCampaignFilterBtn" style="font-size:0.75rem;min-height:30px;">Clear Filter</button>
      </div>

      <div class="tag-filter-bar" id="tagFilterBar" hidden aria-label="Filter links by tag"></div>

      <div class="bulk-bar" id="bulkBar" hidden>
        <div class="bulk-bar-left">
          <span id="bulkStatusText">0 selected</span>
        </div>
        <div class="bulk-bar-actions">
          <button type="button" class="btn btn-secondary btn-sm" id="selectExpiredBtn" hidden>Select Expired</button>
          <button type="button" class="btn btn-secondary btn-sm" id="bulkExportBtn" hidden>Export JSON</button>
          <button type="button" class="btn btn-ghost btn-sm" id="bulkWorkspaceBtn" hidden>Move Workspace</button>
          <button type="button" class="btn btn-ghost btn-sm" id="bulkTagBtn" hidden>Add Tag</button>
          <button type="button" class="btn btn-danger btn-sm" id="bulkDeleteBtn" hidden>Delete Selected</button>
          <button type="button" class="btn btn-secondary btn-sm" id="bulkCancelDelBtn" hidden>Cancel</button>
          <button type="button" class="btn btn-danger-solid btn-sm" id="bulkConfirmDelBtn" hidden>Confirm Delete</button>
          <button type="button" class="btn btn-ghost btn-sm" id="bulkClearBtn" hidden>Clear</button>
        </div>
      </div>

      <div id="linksContainer"></div>
    </section>
    </div>

    <!-- Link-in-Bio Pages View -->
    <div id="viewBio" role="tabpanel" aria-labelledby="navBioBtn" hidden>
      <div class="bio-view-header">
        <div>
          <h2 style="font-size:1.15rem;font-weight:700;color:var(--text);letter-spacing:-0.02em;">Link-in-Bio Profiles</h2>
          <p style="font-size:0.83rem;color:var(--text-muted);margin-top:2px;">Custom mobile-first profile landing pages designed for Instagram Stories, TikTok, and Twitter.</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="createBioBtn">
          <svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="128" y1="40" x2="128" y2="216"/><line x1="40" y1="128" x2="216" y2="128"/></svg>
          <span>Create Bio Page</span>
        </button>
      </div>

      <div id="bioPagesContainer"></div>
    </div>

    <!-- Global Telemetry & Goals View -->
    <div id="viewTelemetry" role="tabpanel" aria-labelledby="navTelemetryBtn" hidden>
      <div class="bio-view-header">
        <div>
          <h2 style="font-size:1.15rem;font-weight:700;color:var(--text);letter-spacing:-0.02em;">Global Edge Telemetry &amp; Goals</h2>
          <p style="font-size:0.83rem;color:var(--text-muted);margin-top:2px;">Windowed click throughput, goal conversions, top destinations, and Sentinel uptime latency.</p>
        </div>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <div class="pill-group" id="telemetryRangePills" role="radiogroup" aria-label="Telemetry time window">
            <button type="button" class="pill-btn" data-range="24h" role="radio" aria-checked="true">24h</button>
            <button type="button" class="pill-btn" data-range="7d" role="radio" aria-checked="false">7d</button>
            <button type="button" class="pill-btn" data-range="30d" role="radio" aria-checked="false">30d</button>
            <button type="button" class="pill-btn" data-range="all" role="radio" aria-checked="false">All</button>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="refreshTelemetryBtn">Refresh</button>
        </div>
      </div>

      <section class="kpi-grid" aria-label="Telemetry Window KPIs">
        <div class="kpi-card">
          <div class="kpi-top">
            <span>Window Clicks</span>
            <span class="kpi-icon green" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><polyline points="224 128 192 128 168 48 88 208 64 128 32 128"/></svg>
            </span>
          </div>
          <div class="kpi-foot"><span class="kpi-val tabular" id="telKpiClicks">-</span><span class="kpi-hint" id="telRangeLabel">Last 24h</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top">
            <span>Goal Conversions</span>
            <span class="kpi-icon sky" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><circle cx="128" cy="128" r="96"/><circle cx="128" cy="128" r="56"/><circle cx="128" cy="128" r="18"/></svg>
            </span>
          </div>
          <div class="kpi-foot"><span class="kpi-val tabular" id="telKpiGoals">-</span><span class="kpi-hint">Tracked events</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top">
            <span>Active Slugs</span>
            <span class="kpi-icon green" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><path d="M122.34,71.43l29.38-29.37a44,44,0,0,1,62.22,62.22l-41.37,41.38a44,44,0,0,1-62.23,0"/><path d="M133.66,184.57l-29.38,29.37a44,44,0,0,1-62.22-62.22l41.37-41.38a44,44,0,0,1,62.23,0"/></svg>
            </span>
          </div>
          <div class="kpi-foot"><span class="kpi-val tabular" id="telKpiSlugs">-</span><span class="kpi-hint">Unique targets</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top">
            <span>Sentinel Latency</span>
            <span class="kpi-icon amber" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><circle cx="128" cy="128" r="96"/><polyline points="128 72 128 128 168 152"/></svg>
            </span>
          </div>
          <div class="kpi-foot"><span class="kpi-val tabular" id="telKpiLatency">-</span><span class="kpi-hint" id="telKpiHealthHint">Monitor checks</span></div>
        </div>
      </section>

      <div id="telemetryContent">
        <div class="card tel-card" style="text-align:center;color:var(--text-muted);">Open Telemetry tab to load edge metrics.</div>
      </div>
    </div>
  </div>
</main>

<footer>TinyLink Edge Console · Cloudflare Workers, KV &amp; D1</footer>

<!-- Analytics & Inspector Modal -->
<div class="modal-overlay" id="analyticsModal" role="dialog" aria-modal="true" aria-labelledby="modalTitle" hidden>
  <div class="modal-dialog" tabindex="-1">
    <div class="modal-header">
      <h2 class="modal-title" id="modalTitle">
        <span id="modalLabel">Inspector</span>
        <span class="modal-slug-badge" id="modalSlug"></span>
      </h2>
      <button type="button" class="modal-close" id="modalClose" aria-label="Close modal">
        <svg width="18" height="18" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="200" y1="56" x2="56" y2="200"/><line x1="200" y1="200" x2="56" y2="56"/></svg>
      </button>
    </div>
    <div class="modal-body" id="modalBody"></div>
  </div>
</div>

<!-- Toast -->
<div class="toast" id="toast" role="status" aria-live="polite"></div>

<script src="/assets/app.js?v=3.5.1" defer></script>
</body>
</html>`;
}

export const DASHBOARD_APP_JS = `(function() {
  var AUTH_REQUIRED = document.documentElement.getAttribute('data-auth-required') !== 'false';

  // ── SVG Icon Library (Phosphor-style, 1.75px stroke) ──
  var ICONS = {
    sun: '<svg width="17" height="17" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><circle cx="128" cy="128" r="56"/><line x1="128" y1="16" x2="128" y2="40"/><line x1="128" y1="216" x2="128" y2="240"/><line x1="48.8" y1="48.8" x2="65.77" y2="65.77"/><line x1="190.23" y1="190.23" x2="207.2" y2="207.2"/><line x1="16" y1="128" x2="40" y2="128"/><line x1="216" y1="128" x2="240" y2="128"/><line x1="48.8" y1="207.2" x2="65.77" y2="190.23"/><line x1="190.23" y1="65.77" x2="207.2" y2="48.8"/></svg>',
    moon: '<svg width="17" height="17" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><path d="M216.7,152.6A91.9,91.9,0,0,1,103.4,39.3,92,92,0,1,0,216.7,152.6Z"/></svg>',
    eye: '<svg width="17" height="17" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><path d="M128,56C48,56,16,128,16,128s32,72,112,72,112-72,112-72S208,56,128,56Z"/><circle cx="128" cy="128" r="32"/></svg>',
    eyeSlash: '<svg width="17" height="17" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><line x1="48" y1="40" x2="208" y2="216"/><path d="M154.91,157.6a32,32,0,0,1-45.3-49.76"/><path d="M74,68.6C33.23,89.24,16,128,16,128s32,72,112,72a117.65,117.65,0,0,0,54-12.6"/><path d="M208.61,169.1C228.14,149.26,240,128,240,128S208,56,128,56a126.17,126.17,0,0,0-20.68,1.68"/></svg>',
    copy: '<svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><rect x="40" y="72" width="144" height="144" rx="8"/><path d="M88,72V40a8,8,0,0,1,8-8H216a8,8,0,0,1,8,8V160a8,8,0,0,1-8,8H184"/></svg>',
    check: '<svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"><polyline points="216 72 104 184 48 128"/></svg>',
    chart: '<svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><line x1="48" y1="208" x2="48" y2="136"/><line x1="104" y1="208" x2="104" y2="88"/><line x1="160" y1="208" x2="160" y2="120"/><line x1="216" y1="208" x2="216" y2="48"/></svg>',
    pencil: '<svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><path d="M92.69,216H48a8,8,0,0,1-8-8V163.31a8,8,0,0,1,2.34-5.65L165.66,34.34a8,8,0,0,1,11.31,0L221.66,79a8,8,0,0,1,0,11.31L98.34,213.66A8,8,0,0,1,92.69,216Z"/><line x1="136" y1="64" x2="192" y2="120"/></svg>',
    trash: '<svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><line x1="216" y1="56" x2="40" y2="56"/><line x1="104" y1="104" x2="104" y2="168"/><line x1="152" y1="104" x2="152" y2="168"/><path d="M200,56V208a8,8,0,0,1-8,8H64a8,8,0,0,1-8-8V56"/><path d="M168,56V40a16,16,0,0,0-16-16H104A16,16,0,0,0,88,40V56"/></svg>',
    download: '<svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><path d="M216,152v56a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V152"/><polyline points="88 112 128 152 168 112"/><line x1="128" y1="40" x2="128" y2="152"/></svg>',
    link: '<svg width="20" height="20" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><path d="M122.34,71.43l29.38-29.37a44,44,0,0,1,62.22,62.22l-41.37,41.38a44,44,0,0,1-62.23,0"/><path d="M133.66,184.57l-29.38,29.37a44,44,0,0,1-62.22-62.22l41.37-41.38a44,44,0,0,1,62.23,0"/></svg>',
    search: '<svg width="20" height="20" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><circle cx="112" cy="112" r="80"/><line x1="168.57" y1="168.57" x2="224" y2="224"/></svg>',
    desktop: '<svg width="14" height="14" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><rect x="32" y="48" width="192" height="144" rx="12"/><line x1="96" y1="224" x2="160" y2="224"/><line x1="128" y1="192" x2="128" y2="224"/></svg>',
    mobile: '<svg width="14" height="14" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><rect x="64" y="24" width="128" height="208" rx="16"/><line x1="112" y1="56" x2="144" y2="56"/></svg>',
    tablet: '<svg width="14" height="14" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><rect x="48" y="32" width="160" height="192" rx="16"/><line x1="112" y1="192" x2="144" y2="192"/></svg>',
    external: '<svg width="13" height="13" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><path d="M184,136v72a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V80a8,8,0,0,1,8-8h72"/><polyline points="152 40 216 40 216 104"/><line x1="128" y1="128" x2="216" y2="40"/></svg>',
    lockSm: '<svg width="11" height="11" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"><rect x="40" y="88" width="176" height="128" rx="8"/><path d="M92,88V52a36,36,0,0,1,72,0V88"/></svg>',
    globe: '<svg width="14" height="14" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><circle cx="128" cy="128" r="96"/><ellipse cx="128" cy="128" rx="40" ry="96"/><line x1="36" y1="96" x2="220" y2="96"/><line x1="36" y1="160" x2="220" y2="160"/></svg>',
    activity: '<svg width="13" height="13" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><polyline points="24 128 72 128 104 48 152 208 184 128 232 128"/></svg>',
    split: '<svg width="13" height="13" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><circle cx="64" cy="128" r="28"/><circle cx="192" cy="64" r="28"/><circle cx="192" cy="192" r="28"/><path d="M92,128h32a32,32,0,0,0,32-32V92"/><path d="M124,128a32,32,0,0,1,32,32v32"/></svg>',
    refresh: '<svg width="13" height="13" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><polyline points="176 16 224 16 224 64"/><polyline points="80 240 32 240 32 192"/><path d="M190.2,190.2a88,88,0,0,1-124.4,0L32,156"/><path d="M65.8,65.8a88,88,0,0,1,124.4,0L224,100"/></svg>',
    user: '<svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><circle cx="128" cy="96" r="64"/><path d="M32,216c0-48,42.67-80,96-80s96,32,96,80"/></svg>',
    plus: '<svg width="14" height="14" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"><line x1="128" y1="40" x2="128" y2="216"/><line x1="40" y1="128" x2="216" y2="128"/></svg>',
    arrowUp: '<svg width="13" height="13" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"><line x1="128" y1="216" x2="128" y2="40"/><polyline points="56 112 128 40 200 112"/></svg>',
    arrowDown: '<svg width="13" height="13" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"><line x1="128" y1="40" x2="128" y2="216"/><polyline points="56 144 128 216 200 144"/></svg>',
    sparkle: '<svg width="13" height="13" viewBox="0 0 256 256" fill="currentColor"><path d="M128,16a8,8,0,0,1,8,8c0,48,32,80,80,80a8,8,0,0,1,0,16c-48,0-80,32-80,80a8,8,0,0,1-16,0c0-48-32-80-80-80a8,8,0,0,1,0-16c48,0,80-32,80-80A8,8,0,0,1,128,16Z"/></svg>',
    instagram: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
    twitter: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
    github: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>',
    youtube: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>',
    linkedin: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>',
    email: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>',
    discord: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.894.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>',
    music: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    qr: '<svg width="15" height="15" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"><rect x="40" y="40" width="72" height="72" rx="8"/><rect x="144" y="40" width="72" height="72" rx="8"/><rect x="40" y="144" width="72" height="72" rx="8"/><rect x="156" y="156" width="48" height="48" rx="6" fill="currentColor"/></svg>'
  };

  // ── State ──
  try { localStorage.removeItem('tl_admin_token'); } catch (e) {}
  var sessionActive = false;
  var pendingPrefillUrl = '';
  try {
    var sp = new URLSearchParams(window.location.search);
    var rawUrlParam = (sp.get('url') || '').trim();
    var rawTextParam = (sp.get('text') || '').trim();
    var candUrl = '';
    if (rawUrlParam && /^https?:\\/\\//i.test(rawUrlParam)) {
      candUrl = rawUrlParam;
    } else if (rawTextParam) {
      var urlMatch = rawTextParam.match(/https?:\\/\\/[^\\s<>"']+/i);
      if (urlMatch) candUrl = urlMatch[0];
    }
    if (candUrl) {
      try {
        var parsedCand = new URL(candUrl);
        if (parsedCand.protocol === 'http:' || parsedCand.protocol === 'https:') {
          pendingPrefillUrl = parsedCand.href;
        }
      } catch (ex) {}
    }
    if (sp.has('url') || sp.has('text') || sp.has('title')) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  } catch (e) {}

  var urls = [];
  var isLoading = false;
  var currentSearch = '';
  var currentFilter = 'all';
  var currentTag = '';
  var currentCampaign = '';
  var currentWorkspace = '';
  var currentSort = 'newest';
  var selectedSlugs = new Set();
  var bulkConfirming = false;
  var dupMatchedSlug = '';
  var justCreatedSlug = '';
  var highlightTimer = null;
  var latestQrSvg = '';
  var latestSlug = '';
  var lastTriggerEl = null;
  var toastTimer = null;
  var isMobileMq = window.matchMedia('(max-width: 767px)');

  // ── DOM References ──
  var themeBtn = document.getElementById('themeBtn');
  var themeIcon = document.getElementById('themeIcon');
  var themeColorMeta = document.getElementById('themeColorMeta');
  var domainHelpBtn = document.getElementById('domainHelpBtn');
  var toolsMenuWrap = document.getElementById('toolsMenuWrap');
  var toolsMenuBtn = document.getElementById('toolsMenuBtn');
  var toolsMenu = document.getElementById('toolsMenu');
  var apiKeysBtn = document.getElementById('apiKeysBtn');
  var liveStreamBtn = document.getElementById('liveStreamBtn');
  var auditLogBtn = document.getElementById('auditLogBtn');
  var activeEventSource = null;
  var webhooksBtn = document.getElementById('webhooksBtn');
  var shortcutsBtn = document.getElementById('shortcutsBtn');
  var lockBtn = document.getElementById('lockBtn');
  var authVault = document.getElementById('authVault');
  var authForm = document.getElementById('authForm');
  var adminTokenInput = document.getElementById('adminToken');
  var toggleTokenVis = document.getElementById('toggleTokenVis');
  var eyeIcon = document.getElementById('eyeIcon');
  var unlockBtn = document.getElementById('unlockBtn');
  var authError = document.getElementById('authError');
  var authErrorText = document.getElementById('authErrorText');

  var appWorkspace = document.getElementById('appWorkspace');
  var shortenForm = document.getElementById('shortenForm');
  var urlInput = document.getElementById('urlInput');
  var pasteUrlBtn = document.getElementById('pasteUrlBtn');
  var duplicateHint = document.getElementById('duplicateHint');
  var duplicateSlugText = document.getElementById('duplicateSlugText');
  var copyDupBtn = document.getElementById('copyDupBtn');
  var inspectDupBtn = document.getElementById('inspectDupBtn');
  var customSlugInput = document.getElementById('customSlugInput');
  var aiAutoFillBtn = document.getElementById('aiAutoFillBtn');
  var slugPrefix = document.getElementById('slugPrefix');
  var expiryPills = document.getElementById('expiryPills');
  var expiresValue = document.getElementById('expiresValue');
  var shortenBtn = document.getElementById('shortenBtn');
  var shortenError = document.getElementById('shortenError');
  var shortenErrorText = document.getElementById('shortenErrorText');

  var advancedToggleBtn = document.getElementById('advancedToggleBtn');
  var advActiveCount = document.getElementById('advActiveCount');
  var advancedPanel = document.getElementById('advancedPanel');
  var studioLivePreview = document.getElementById('studioLivePreview');
  var studioPreviewUrl = document.getElementById('studioPreviewUrl');
  var studioPreviewMeta = document.getElementById('studioPreviewMeta');
  var advDotGeneral = document.getElementById('advDotGeneral');
  var advDotRouting = document.getElementById('advDotRouting');
  var advDotTime = document.getElementById('advDotTime');
  var advDotPixels = document.getElementById('advDotPixels');
  var advDotOverlay = document.getElementById('advDotOverlay');
  var advDotUtm = document.getElementById('advDotUtm');
  var labelInput = document.getElementById('labelInput');
  var tagsInput = document.getElementById('tagsInput');
  var workspaceInput = document.getElementById('workspaceInput');
  var maxClicksSelect = document.getElementById('maxClicksSelect');
  var maxClicksCustom = document.getElementById('maxClicksCustom');
  var linkPasswordInput = document.getElementById('linkPasswordInput');
  var expiredActionSelect = document.getElementById('expiredActionSelect');
  var expiredUrlInput = document.getElementById('expiredUrlInput');
  var utmSource = document.getElementById('utmSource');
  var utmMedium = document.getElementById('utmMedium');
  var utmCampaign = document.getElementById('utmCampaign');
  var applyUtmBtn = document.getElementById('applyUtmBtn');
  var ogTitleInput = document.getElementById('ogTitleInput');
  var ogDescInput = document.getElementById('ogDescInput');
  var publicStatsCheck = document.getElementById('publicStatsCheck');
  var autoFailoverCheck = document.getElementById('autoFailoverCheck');
  var deepLinkCheck = document.getElementById('deepLinkCheck');
  var startsAtInput = document.getElementById('startsAtInput');
  var fallbackUrlInput = document.getElementById('fallbackUrlInput');
  var routeIosInput = document.getElementById('routeIosInput');
  var routeAndroidInput = document.getElementById('routeAndroidInput');
  var addGeoRouteBtn = document.getElementById('addGeoRouteBtn');
  var geoRoutesContainer = document.getElementById('geoRoutesContainer');
  var addSplitVariantBtn = document.getElementById('addSplitVariantBtn');
  var splitsContainer = document.getElementById('splitsContainer');
  var splitsTotalWeightBadge = document.getElementById('splitsTotalWeightBadge');
  var addTimeRouteBtn = document.getElementById('addTimeRouteBtn');
  var timeRoutesContainer = document.getElementById('timeRoutesContainer');
  var pixelBridgeCheck = document.getElementById('pixelBridgeCheck');
  var pixelMetaInput = document.getElementById('pixelMetaInput');
  var pixelGa4Input = document.getElementById('pixelGa4Input');
  var pixelTiktokInput = document.getElementById('pixelTiktokInput');
  var pixelLinkedinInput = document.getElementById('pixelLinkedinInput');
  var pixelTwitterInput = document.getElementById('pixelTwitterInput');
  var ctaOverlayCheck = document.getElementById('ctaOverlayCheck');
  var ctaMessageInput = document.getElementById('ctaMessageInput');
  var ctaButtonTextInput = document.getElementById('ctaButtonTextInput');
  var ctaButtonUrlInput = document.getElementById('ctaButtonUrlInput');
  var ctaAvatarUrlInput = document.getElementById('ctaAvatarUrlInput');
  var ctaColorInput = document.getElementById('ctaColorInput');

  var resultBar = document.getElementById('resultBar');
  var resultQr = document.getElementById('resultQr');
  var resultKicker = document.getElementById('resultKicker');
  var resultUrl = document.getElementById('resultUrl');
  var copyBtn = document.getElementById('copyBtn');
  var copyBtnText = document.getElementById('copyBtnText');
  var dlQrSvgBtn = document.getElementById('dlQrSvgBtn');
  var dlQrPngBtn = document.getElementById('dlQrPngBtn');
  var tryBtn = document.getElementById('tryBtn');

  var statsRow = document.getElementById('statsRow');
  var statLinks = document.getElementById('statLinks');
  var statActive = document.getElementById('statActive');
  var statClicks = document.getElementById('statClicks');
  var statExpired = document.getElementById('statExpired');
  var linkCount = document.getElementById('linkCount');

  var searchInput = document.getElementById('searchInput');
  var searchKbd = document.getElementById('searchKbd');
  var clearSearchBtn = document.getElementById('clearSearchBtn');
  var statusFilterGroup = document.getElementById('statusFilterGroup');
  var sortSelect = document.getElementById('sortSelect');
  var workspaceFilterSelect = document.getElementById('workspaceFilterSelect');
  var campaignFilterSelect = document.getElementById('campaignFilterSelect');
  var sentinelScanBtn = document.getElementById('sentinelScanBtn');
  var campaignModalBtn = document.getElementById('campaignModalBtn');
  var campaignSummaryBanner = document.getElementById('campaignSummaryBanner');
  var campaignBannerName = document.getElementById('campaignBannerName');
  var campaignBannerStats = document.getElementById('campaignBannerStats');
  var clearCampaignFilterBtn = document.getElementById('clearCampaignFilterBtn');
  var backupMenuBtn = document.getElementById('backupMenuBtn');
  var backupMenu = document.getElementById('backupMenu');
  var exportBtn = document.getElementById('exportBtn');
  var exportJsonBtn = document.getElementById('exportJsonBtn');
  var importJsonBtn = document.getElementById('importJsonBtn');
  var importFileInput = document.getElementById('importFileInput');
  var tagFilterBar = document.getElementById('tagFilterBar');
  var bulkBar = document.getElementById('bulkBar');
  var bulkStatusText = document.getElementById('bulkStatusText');
  var selectExpiredBtn = document.getElementById('selectExpiredBtn');
  var bulkExportBtn = document.getElementById('bulkExportBtn');
  var bulkWorkspaceBtn = document.getElementById('bulkWorkspaceBtn');
  var bulkTagBtn = document.getElementById('bulkTagBtn');
  var bulkDeleteBtn = document.getElementById('bulkDeleteBtn');
  var bulkCancelDelBtn = document.getElementById('bulkCancelDelBtn');
  var bulkConfirmDelBtn = document.getElementById('bulkConfirmDelBtn');
  var bulkClearBtn = document.getElementById('bulkClearBtn');
  var linksContainer = document.getElementById('linksContainer');

  // Bio Navigation & State References
  var bioPages = [];
  var currentWorkspaceTab = 'links';
  var navLinksBtn = document.getElementById('navLinksBtn');
  var navBioBtn = document.getElementById('navBioBtn');
  var navTelemetryBtn = document.getElementById('navTelemetryBtn');
  var viewLinks = document.getElementById('viewLinks');
  var viewBio = document.getElementById('viewBio');
  var viewTelemetry = document.getElementById('viewTelemetry');
  var linksCountBadge = document.getElementById('linksCountBadge');
  var bioCountBadge = document.getElementById('bioCountBadge');
  var telemetryBackendBadge = document.getElementById('telemetryBackendBadge');
  var telemetryRangePills = document.getElementById('telemetryRangePills');
  var refreshTelemetryBtn = document.getElementById('refreshTelemetryBtn');
  var telemetryContent = document.getElementById('telemetryContent');
  var telKpiClicks = document.getElementById('telKpiClicks');
  var telKpiGoals = document.getElementById('telKpiGoals');
  var telKpiSlugs = document.getElementById('telKpiSlugs');
  var telKpiLatency = document.getElementById('telKpiLatency');
  var telRangeLabel = document.getElementById('telRangeLabel');
  var telKpiHealthHint = document.getElementById('telKpiHealthHint');
  var currentTelemetryRange = '24h';
  var createBioBtn = document.getElementById('createBioBtn');
  var bioPagesContainer = document.getElementById('bioPagesContainer');

  var modal = document.getElementById('analyticsModal');
  var modalDialog = modal.querySelector('.modal-dialog');
  var modalLabel = document.getElementById('modalLabel');
  var modalSlug = document.getElementById('modalSlug');
  var modalBody = document.getElementById('modalBody');
  var modalClose = document.getElementById('modalClose');
  var toast = document.getElementById('toast');

  // ── Utilities ──
  function escapeHtml(str) {
    if (typeof str !== 'string') return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function csvSafeCell(val) {
    var s = String(val == null ? '' : val);
    if (/^[\\s]*[=+\\-@\\t\\r]/.test(s)) {
      s = "'" + s;
    }
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function renderSafeSvg(container, svgMarkup) {
    if (!container) return;
    container.textContent = '';
    if (!svgMarkup || typeof svgMarkup !== 'string') return;
    try {
      var parser = new DOMParser();
      var doc = parser.parseFromString(svgMarkup, 'image/svg+xml');
      if (!doc || doc.querySelector('parsererror')) return;
      var root = doc.documentElement;
      if (!root || root.tagName.toLowerCase() !== 'svg') return;
      var allowed = { svg: 1, rect: 1, path: 1, circle: 1, line: 1, polyline: 1, polygon: 1, g: 1, title: 1 };
      var cleanAttrs = function(el) {
        var attrs = Array.prototype.slice.call(el.attributes || []);
        for (var i = 0; i < attrs.length; i++) {
          var name = attrs[i].name.toLowerCase();
          var val = String(attrs[i].value || '');
          if (name.indexOf('on') === 0 || name === 'href' || name === 'xlink:href' || /javascript:|url\\(/i.test(val)) {
            el.removeAttribute(attrs[i].name);
          }
        }
      };
      var walk = function(node) {
        cleanAttrs(node);
        var children = Array.prototype.slice.call(node.children || []);
        for (var j = 0; j < children.length; j++) {
          var ch = children[j];
          if (!allowed[ch.tagName.toLowerCase()]) {
            ch.remove();
          } else {
            walk(ch);
          }
        }
      };
      walk(root);
      container.appendChild(document.importNode(root, true));
    } catch (e) {}
  }

  function fmtDate(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function fmtRelative(iso) {
    if (!iso) return '';
    var diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
    if (diffSec < 60) return 'just now';
    if (diffSec < 3600) return Math.floor(diffSec / 60) + 'm ago';
    if (diffSec < 86400) return Math.floor(diffSec / 3600) + 'h ago';
    if (diffSec < 2592000) return Math.floor(diffSec / 86400) + 'd ago';
    return fmtDate(iso);
  }

  function showToast(msg, type) {
    toast.textContent = msg;
    toast.className = 'toast show' + (type ? ' ' + type : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function() {
      toast.classList.remove('show');
    }, 2400);
  }

  function isLinkExpired(u) {
    if (u && u.expiresAt) {
      return new Date(u.expiresAt) < new Date();
    }
    return !!(u && u.isExpired);
  }

  function isLinkExhausted(u) {
    return !!(u && typeof u.maxClicks === 'number' && u.maxClicks > 0 && (u.clicks || 0) >= u.maxClicks);
  }

  function isLinkInactive(u) {
    return isLinkExpired(u) || isLinkExhausted(u);
  }

  function upsertLinkRecord(entry) {
    if (!entry || !entry.slug) return;
    var found = false;
    for (var i = 0; i < urls.length; i++) {
      if (urls[i].slug === entry.slug) {
        urls[i] = Object.assign({}, urls[i], entry);
        found = true;
        break;
      }
    }
    if (!found) urls.unshift(entry);
  }

  // ── Theme Switcher ──
  function syncThemeUI() {
    var theme = document.documentElement.getAttribute('data-theme') || 'dark';
    var isLight = theme === 'light';
    themeIcon.innerHTML = isLight ? ICONS.moon : ICONS.sun;
    themeBtn.setAttribute('aria-pressed', isLight ? 'true' : 'false');
    themeBtn.setAttribute('title', isLight ? 'Switch to Dark theme' : 'Switch to Light theme');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', isLight ? '#F8FAFC' : '#090D16');
    }
  }
  syncThemeUI();

  themeBtn.addEventListener('click', function() {
    var current = document.documentElement.getAttribute('data-theme') || 'dark';
    var next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('tl_theme', next); } catch (e) {}
    syncThemeUI();
  });

  // ── Auth & Workspace State ──
  slugPrefix.textContent = window.location.host + '/';
  eyeIcon.innerHTML = ICONS.eye;

  toggleTokenVis.addEventListener('click', function() {
    var isPwd = adminTokenInput.type === 'password';
    adminTokenInput.type = isPwd ? 'text' : 'password';
    toggleTokenVis.setAttribute('aria-pressed', isPwd ? 'true' : 'false');
    toggleTokenVis.setAttribute('aria-label', isPwd ? 'Hide admin token' : 'Show admin token');
    eyeIcon.innerHTML = isPwd ? ICONS.eyeSlash : ICONS.eye;
  });

  function showVault(errorMsg) {
    appWorkspace.hidden = true;
    lockBtn.hidden = true;
    if (typeof closeToolsMenu === 'function') closeToolsMenu();
    if (toolsMenuWrap) toolsMenuWrap.hidden = true;
    shortcutsBtn.hidden = true;
    webhooksBtn.hidden = true;
    if (liveStreamBtn) liveStreamBtn.hidden = true;
    if (auditLogBtn) auditLogBtn.hidden = true;
    if (apiKeysBtn) apiKeysBtn.hidden = true;
    authVault.hidden = false;
    if (errorMsg) {
      authErrorText.textContent = errorMsg;
      authError.hidden = false;
      adminTokenInput.setAttribute('aria-invalid', 'true');
      adminTokenInput.focus();
    } else {
      authError.hidden = true;
      adminTokenInput.removeAttribute('aria-invalid');
    }
  }

  function checkDuplicateHint() {
    var val = urlInput.value.trim();
    if (!val || !urls.length) {
      duplicateHint.hidden = true;
      dupMatchedSlug = '';
      return;
    }
    var match = null;
    for (var i = 0; i < urls.length; i++) {
      if (urls[i].originalUrl === val && !isLinkInactive(urls[i])) {
        match = urls[i];
        break;
      }
    }
    if (match) {
      dupMatchedSlug = match.slug;
      duplicateSlugText.textContent = '/' + match.slug;
      duplicateHint.hidden = false;
    } else {
      dupMatchedSlug = '';
      duplicateHint.hidden = true;
    }
  }

  urlInput.addEventListener('input', checkDuplicateHint);
  copyDupBtn.addEventListener('click', async function() {
    if (!dupMatchedSlug) return;
    var full = window.location.origin + '/' + dupMatchedSlug;
    await copyText(full);
    showToast('Copied existing ' + full, 'success');
  });
  inspectDupBtn.addEventListener('click', function() {
    if (!dupMatchedSlug) return;
    lastTriggerEl = inspectDupBtn;
    openInspectorModal(dupMatchedSlug, 'view');
  });

  function applyPendingPrefill() {
    if (!pendingPrefillUrl) return;
    urlInput.value = pendingPrefillUrl;
    var hostHint = '';
    try { hostHint = new URL(pendingPrefillUrl).hostname; } catch (e) {}
    pendingPrefillUrl = '';
    setShortenError('');
    checkDuplicateHint();
    setTimeout(function() { customSlugInput.focus(); }, 30);
    showToast('Prefilled URL for ' + (hostHint || 'destination') + ' — verify before shortening', 'success');
  }

  function showWorkspace() {
    authVault.hidden = true;
    authError.hidden = true;
    adminTokenInput.removeAttribute('aria-invalid');
    appWorkspace.hidden = false;
    lockBtn.hidden = !AUTH_REQUIRED;
    if (toolsMenuWrap) toolsMenuWrap.hidden = false;
    shortcutsBtn.hidden = false;
    webhooksBtn.hidden = false;
    if (liveStreamBtn) liveStreamBtn.hidden = false;
    if (auditLogBtn) auditLogBtn.hidden = false;
    if (apiKeysBtn) apiKeysBtn.hidden = false;
    if (domainHelpBtn) {
      if (window.location.hostname.endsWith('.workers.dev')) {
        domainHelpBtn.hidden = false;
        domainHelpBtn.title = 'Social Delivery & Custom Domains';
        domainHelpBtn.innerHTML = ICONS.globe + '<span class="domain-btn-label">Custom Domain</span>';
      } else {
        domainHelpBtn.hidden = false;
        domainHelpBtn.style.borderColor = 'rgba(34,197,94,0.3)';
        domainHelpBtn.style.color = 'var(--accent)';
        domainHelpBtn.style.background = 'var(--accent-soft)';
        domainHelpBtn.innerHTML = ICONS.check + '<span class="domain-btn-label">' + escapeHtml(window.location.hostname) + '</span>';
        domainHelpBtn.title = 'Custom domain active & connected: ' + window.location.hostname;
      }
    }
    applyPendingPrefill();
    fetchBioPages();
  }

  // ── Workspace Tab Switching ──
  function switchWorkspaceTab(tab) {
    currentWorkspaceTab = tab;
    var tabs = [
      { id: 'links', btn: navLinksBtn, panel: viewLinks },
      { id: 'bio', btn: navBioBtn, panel: viewBio },
      { id: 'telemetry', btn: navTelemetryBtn, panel: viewTelemetry }
    ];
    for (var i = 0; i < tabs.length; i++) {
      var item = tabs[i];
      var active = item.id === tab;
      if (item.btn) {
        item.btn.setAttribute('aria-selected', active ? 'true' : 'false');
        item.btn.tabIndex = active ? 0 : -1;
        if (active) item.btn.classList.add('is-active');
        else item.btn.classList.remove('is-active');
      }
      if (item.panel) item.panel.hidden = !active;
    }
    if (tab === 'bio') {
      fetchBioPages();
    } else if (tab === 'telemetry') {
      loadGlobalTelemetry();
    }
  }

  function renderBreakdownBars(items, labelKey, fillCls) {
    if (!items || !items.length) {
      return '<div style="font-size:0.82rem;color:var(--text-muted);padding:8px 0;">No data in this window yet.</div>';
    }
    var maxCount = Math.max.apply(null, items.map(function(x) { return Number(x.count || 0); })) || 1;
    return '<div class="tel-list">' + items.map(function(it) {
      var pct = Math.max(4, Math.round((Number(it.count || 0) / maxCount) * 100));
      var lbl = String(it[labelKey] || 'Unknown');
      return '<div class="tel-list-row">' +
        '<div class="tel-list-meta">' +
          '<span class="mono" style="color:var(--text);">' + escapeHtml(lbl) + '</span>' +
          '<span class="mono" style="color:var(--text-muted);">' + Number(it.count || 0).toLocaleString() + '</span>' +
        '</div>' +
        '<div class="tel-track"><div class="tel-fill ' + (fillCls || '') + '" style="width:' + pct + '%;"></div></div>' +
      '</div>';
    }).join('') + '</div>';
  }

  function renderGlobalTelemetry(data) {
    var summary = data.summary || {};
    if (telemetryBackendBadge) telemetryBackendBadge.textContent = String(data.backend || 'kv').toUpperCase();
    if (telKpiClicks) telKpiClicks.textContent = Number(summary.totalClicks || 0).toLocaleString();
    if (telKpiGoals) telKpiGoals.textContent = Number(summary.totalGoals || 0).toLocaleString();
    if (telKpiSlugs) telKpiSlugs.textContent = Number(summary.uniqueSlugs || 0).toLocaleString();
    if (telKpiLatency) telKpiLatency.textContent = Number(summary.avgSentinelLatencyMs || 0) + 'ms';
    if (telKpiHealthHint) {
      var tot = Number(summary.totalChecks || 0);
      telKpiHealthHint.textContent = tot ? (Number(summary.healthyChecks || 0) + '/' + tot + ' healthy') : 'No checks yet';
    }
    if (telRangeLabel) {
      telRangeLabel.textContent = currentTelemetryRange === 'all' ? 'All time' : ('Last ' + currentTelemetryRange);
    }
    if (!telemetryContent) return;

    var timeline = data.timeline || [];
    var timelineMax = timeline.length
      ? Math.max.apply(null, timeline.map(function(t) { return Number(t.count || 0); })) || 1
      : 1;
    var timelineHtml = timeline.length
      ? '<div class="tel-timeline">' + timeline.map(function(b) {
          var hPct = Math.max(8, Math.round((Number(b.count || 0) / timelineMax) * 100));
          var shortLbl = currentTelemetryRange === '24h' ? String(b.bucket || '').slice(11, 16) : String(b.bucket || '').slice(5, 10);
          return '<div class="tel-bar-col" title="' + escapeHtml(String(b.bucket || '') + ': ' + b.count + ' clicks') + '">' +
            '<div class="tel-bar" style="height:' + hPct + '%;"></div>' +
            '<span class="tel-bar-lbl">' + escapeHtml(shortLbl) + '</span>' +
          '</div>';
        }).join('') + '</div>'
      : '<div style="padding:20px 0;text-align:center;color:var(--text-muted);font-size:0.84rem;">No click timeline events recorded for this time window.</div>';

    var topSlugs = data.topSlugs || [];
    var topSlugsHtml = topSlugs.length
      ? '<div class="tel-list">' + topSlugs.map(function(s) {
          return '<div class="tel-list-meta" style="padding:6px 0;border-bottom:1px solid var(--border-subtle);">' +
            '<button type="button" class="tel-slug-btn" data-tel-slug="' + escapeHtml(s.slug) + '">/' + escapeHtml(s.slug) + '</button>' +
            '<span class="mono" style="color:var(--text);">' + Number(s.count || 0).toLocaleString() + ' clicks</span>' +
          '</div>';
        }).join('') + '</div>'
      : '<div style="font-size:0.82rem;color:var(--text-muted);padding:8px 0;">No link traffic recorded yet.</div>';

    var sentinels = (data.sentinelLogs || []).slice(0, 8);
    var sentinelHtml = sentinels.length
      ? '<div class="tel-list">' + sentinels.map(function(st) {
          var ok = Boolean(st.ok);
          return '<div class="tel-list-meta" style="padding:6px 0;border-bottom:1px solid var(--border-subtle);">' +
            '<span class="mono" style="color:var(--text);">/' + escapeHtml(st.slug || '') + '</span>' +
            '<span style="display:flex;align-items:center;gap:8px;">' +
              '<span class="status-pill ' + (ok ? 'active' : 'expired') + '">' + (ok ? 'HTTP ' + st.status : 'ERR ' + st.status) + '</span>' +
              '<span class="mono" style="color:var(--text-muted);">' + Number(st.latency_ms || 0) + 'ms</span>' +
            '</span>' +
          '</div>';
        }).join('') + '</div>'
      : '<div style="font-size:0.82rem;color:var(--text-muted);padding:8px 0;">No Sentinel uptime checks logged yet.</div>';

    telemetryContent.innerHTML =
      '<section class="card tel-card">' +
        '<div class="tel-section-head"><div><div class="tel-section-title">Click Traffic Timeline</div><div class="tel-section-sub">Click velocity grouped by bucket across ' + escapeHtml(currentTelemetryRange) + '</div></div></div>' +
        timelineHtml +
      '</section>' +
      '<div class="tel-grid-2">' +
        '<section class="card tel-card"><div class="tel-section-head"><div class="tel-section-title">Top Performing Links</div><span class="tel-section-sub">Click slug to inspect</span></div>' + topSlugsHtml + '</section>' +
        '<section class="card tel-card"><div class="tel-section-head"><div class="tel-section-title">Top Countries</div><span class="tel-section-sub">Edge Geo-IP</span></div>' + renderBreakdownBars(data.countryBreakdown || [], 'country', 'blue') + '</section>' +
      '</div>' +
      '<div class="tel-grid-2">' +
        '<section class="card tel-card"><div class="tel-section-head"><div class="tel-section-title">Conversion Goals</div><span class="tel-section-sub">/api/goals/track</span></div>' + renderBreakdownBars(data.goalTotals || [], 'goal', '') + '</section>' +
        '<section class="card tel-card"><div class="tel-section-head"><div class="tel-section-title">Devices &amp; Sentinel Health</div><span class="tel-section-sub">Edge Uptime</span></div>' + renderBreakdownBars(data.deviceBreakdown || [], 'device', 'blue') + '<div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--border-subtle);">' + sentinelHtml + '</div></section>' +
      '</div>';

    telemetryContent.querySelectorAll('[data-tel-slug]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var s = btn.getAttribute('data-tel-slug');
        if (s) {
          lastTriggerEl = btn;
          openInspectorModal(s, 'view');
        }
      });
    });
  }

  async function loadGlobalTelemetry() {
    if (!telemetryContent) return;
    telemetryContent.innerHTML =
      '<div class="card tel-card">' +
        '<div class="skeleton-wrap" aria-busy="true" aria-label="Loading telemetry" style="padding:0;">' +
          '<div class="skeleton-row" style="height:120px;"></div>' +
          '<div class="skeleton-row"></div>' +
          '<div class="skeleton-row"></div>' +
        '</div>' +
      '</div>';
    try {
      var res = await api('/api/telemetry/d1?range=' + encodeURIComponent(currentTelemetryRange));
      renderGlobalTelemetry(res);
    } catch (err) {
      telemetryContent.innerHTML = '<div class="card tel-card" style="color:var(--danger);">Failed to load telemetry: ' + escapeHtml(err.message || 'Unknown error') + '</div>';
    }
  }

  if (telemetryRangePills) {
    telemetryRangePills.addEventListener('click', function(e) {
      var pill = e.target.closest('[data-range]');
      if (!pill) return;
      currentTelemetryRange = pill.getAttribute('data-range') || '24h';
      telemetryRangePills.querySelectorAll('[data-range]').forEach(function(el) {
        el.setAttribute('aria-checked', el === pill ? 'true' : 'false');
      });
      loadGlobalTelemetry();
    });
  }
  if (refreshTelemetryBtn) {
    refreshTelemetryBtn.addEventListener('click', loadGlobalTelemetry);
  }

  if (navLinksBtn && navBioBtn) {
    var onTabSelect = function(tab) {
      switchWorkspaceTab(tab);
      try {
        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, '', '#' + tab);
        }
      } catch (e) {}
    };

    navLinksBtn.addEventListener('click', function(e) { e.preventDefault(); onTabSelect('links'); });
    navBioBtn.addEventListener('click', function(e) { e.preventDefault(); onTabSelect('bio'); });
    if (navTelemetryBtn) {
      navTelemetryBtn.addEventListener('click', function(e) { e.preventDefault(); onTabSelect('telemetry'); });
    }

    var tabButtons = [navLinksBtn, navBioBtn];
    if (navTelemetryBtn) tabButtons.push(navTelemetryBtn);
    tabButtons.forEach(function(btn, idx, arr) {
      btn.addEventListener('keydown', function(e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        var dir = e.key === 'ArrowRight' ? 1 : -1;
        var nextBtn = arr[(idx + dir + arr.length) % arr.length];
        var nextTab = nextBtn === navBioBtn ? 'bio' : (nextBtn === navTelemetryBtn ? 'telemetry' : 'links');
        onTabSelect(nextTab);
        nextBtn.focus();
      });
    });

    if (window.location.hash === '#bio') {
      setTimeout(function() { switchWorkspaceTab('bio'); }, 20);
    } else if (window.location.hash === '#telemetry') {
      setTimeout(function() { switchWorkspaceTab('telemetry'); }, 20);
    }
  }

  if (createBioBtn) {
    createBioBtn.addEventListener('click', function() {
      openBioEditorModal(null);
    });
  }

  lockBtn.addEventListener('click', async function() {
    try { await api('/api/auth/logout', { method: 'POST' }); } catch (e) {}
    sessionActive = false;
    urls = [];
    selectedSlugs.clear();
    adminTokenInput.value = '';
    resultBar.hidden = true;
    showVault();
    showToast('Dashboard locked');
    adminTokenInput.focus();
  });

  // ── API Fetch Helper ──
  async function api(path, opts) {
    opts = opts || {};
    var headers = { 'Content-Type': 'application/json' };
    var res = await fetch(path, Object.assign({}, opts, {
      credentials: 'same-origin',
      headers: Object.assign(headers, opts.headers || {})
    }));
    var data = {};
    try { data = await res.json(); } catch (e) {}
    if (res.status === 401) {
      var err = new Error(data.error || 'Unauthorized');
      err.status = 401;
      throw err;
    }
    if (!res.ok) {
      var err2 = new Error(data.error || 'Request failed (' + res.status + ')');
      err2.status = res.status;
      throw err2;
    }
    return data;
  }

  // ── Auth Submit ──
  authForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    var val = adminTokenInput.value.trim();
    if (!val) {
      showVault('Please enter your admin token.');
      return;
    }
    unlockBtn.disabled = true;
    unlockBtn.querySelector('span').textContent = 'Verifying…';
    try {
      await api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ token: val })
      });
      var data = await api('/api/list');
      sessionActive = true;
      adminTokenInput.value = '';
      urls = data.urls || [];
      showWorkspace();
      checkDuplicateHint();
      renderLinksView();
      showToast('Console unlocked', 'success');
    } catch (err) {
      sessionActive = false;
      showVault(err.status === 401 ? 'Invalid admin token. Please check and try again.' : err.message);
    } finally {
      unlockBtn.disabled = false;
      unlockBtn.querySelector('span').textContent = 'Unlock Console';
    }
  });

  // ── Expiry Segmented Radio Group ──
  function selectExpiryBtn(btn) {
    var buttons = expiryPills.querySelectorAll('[data-expiry]');
    for (var i = 0; i < buttons.length; i++) {
      var active = buttons[i] === btn;
      buttons[i].setAttribute('aria-checked', active ? 'true' : 'false');
    }
    expiresValue.value = btn.getAttribute('data-expiry');
    updateStudioPreview();
  }

  expiryPills.addEventListener('click', function(e) {
    var btn = e.target.closest('[data-expiry]');
    if (!btn) return;
    selectExpiryBtn(btn);
  });

  expiryPills.addEventListener('keydown', function(e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    var buttons = Array.prototype.slice.call(expiryPills.querySelectorAll('[data-expiry]'));
    var idx = buttons.indexOf(document.activeElement);
    if (idx === -1) return;
    e.preventDefault();
    var nextIdx = e.key === 'ArrowRight'
      ? (idx + 1) % buttons.length
      : (idx - 1 + buttons.length) % buttons.length;
    selectExpiryBtn(buttons[nextIdx]);
    buttons[nextIdx].focus();
  });

  // ── Advanced Options & UTM Builder ──
  function addGeoRow(container, countryCode, url) {
    var row = document.createElement('div');
    row.className = 'geo-row';
    row.innerHTML =
      '<input type="text" maxlength="2" class="adv-input mono geo-code-input" value="' + escapeHtml(countryCode || '') + '" placeholder="US" style="width:65px;text-transform:uppercase;" title="2-letter ISO country code (e.g. US, IN, GB, DE)">' +
      '<input type="url" class="adv-input geo-url-input" value="' + escapeHtml(url || '') + '" placeholder="https://example.com/country-landing" style="flex:1;" title="Target destination for this country">' +
      '<button type="button" class="btn btn-ghost btn-icon geo-remove-btn" title="Remove country rule" style="min-width:32px;height:36px;padding:0;">' +
        '<svg width="14" height="14" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"><line x1="200" y1="56" x2="56" y2="200"/><line x1="200" y1="200" x2="56" y2="56"/></svg>' +
      '</button>';

    var removeBtn = row.querySelector('.geo-remove-btn');
    removeBtn.addEventListener('click', function() {
      row.remove();
      updateAdvCount();
    });

    var codeInput = row.querySelector('.geo-code-input');
    var urlInput = row.querySelector('.geo-url-input');
    codeInput.addEventListener('input', updateAdvCount);
    urlInput.addEventListener('input', updateAdvCount);

    container.appendChild(row);
    if (!countryCode) codeInput.focus();
  }

  addGeoRouteBtn.addEventListener('click', function() {
    addGeoRow(geoRoutesContainer, '', '');
    updateAdvCount();
  });

  function addSplitRow(container, url, weight, label) {
    if (container.querySelectorAll('.split-row').length >= 5) {
      showToast('Maximum 5 split variants allowed', 'warning');
      return;
    }
    var row = document.createElement('div');
    row.className = 'split-row';
    row.style = 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;';
    var defWeight = weight !== undefined && weight !== null ? String(weight) : '50';
    row.innerHTML =
      '<input type="url" class="adv-input split-url-input" value="' + escapeHtml(url || '') + '" placeholder="https://variant-destination.com" style="flex:2;min-width:170px;" required title="Variant destination URL">' +
      '<div style="display:flex;align-items:center;gap:4px;flex:1;min-width:105px;">' +
        '<input type="number" min="1" max="100" class="adv-input tabular split-weight-input" value="' + escapeHtml(defWeight) + '" placeholder="50" style="width:64px;" title="Traffic weight percentage">' +
        '<span style="font-size:0.75rem;color:var(--text-muted);font-weight:600;">%</span>' +
      '</div>' +
      '<input type="text" maxlength="40" class="adv-input split-label-input" value="' + escapeHtml(label || '') + '" placeholder="Variant note" style="flex:1;min-width:100px;" title="Optional variant label">' +
      '<button type="button" class="btn btn-ghost btn-icon split-remove-btn" title="Remove variant" style="min-width:32px;height:36px;padding:0;">' +
        '<svg width="14" height="14" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"><line x1="200" y1="56" x2="56" y2="200"/><line x1="200" y1="200" x2="56" y2="56"/></svg>' +
      '</button>';

    function updateThisTotal() {
      var editBadge = document.getElementById('editSplitsTotalBadge');
      if (container === splitsContainer) {
        updateSplitsTotal();
      } else if (editBadge) {
        updateSplitsTotal(container, editBadge);
      }
    }

    var removeBtn = row.querySelector('.split-remove-btn');
    removeBtn.addEventListener('click', function() {
      row.remove();
      updateThisTotal();
      updateAdvCount();
    });

    var urlInp = row.querySelector('.split-url-input');
    var weightInp = row.querySelector('.split-weight-input');
    var labelInp = row.querySelector('.split-label-input');
    urlInp.addEventListener('input', function() { updateThisTotal(); updateAdvCount(); });
    weightInp.addEventListener('input', function() { updateThisTotal(); updateAdvCount(); });
    labelInp.addEventListener('input', updateAdvCount);

    container.appendChild(row);
    updateThisTotal();
    if (!url) urlInp.focus();
  }

  function getSplitsFromContainer(container) {
    if (!container) return [];
    var rows = container.querySelectorAll('.split-row');
    var result = [];
    for (var i = 0; i < rows.length; i++) {
      var u = rows[i].querySelector('.split-url-input').value.trim();
      var w = parseInt(rows[i].querySelector('.split-weight-input').value, 10);
      var l = rows[i].querySelector('.split-label-input').value.trim();
      if (u) {
        result.push({
          url: u,
          weight: isNaN(w) ? 0 : w,
          label: l || undefined
        });
      }
    }
    return result;
  }

  function updateSplitsTotal(optContainer, optBadge) {
    var c = optContainer || splitsContainer;
    var badge = optBadge || document.getElementById('splitsTotalWeightBadge');
    if (!badge || !c) return;
    var rows = c.querySelectorAll('.split-row');
    if (!rows.length) {
      badge.hidden = true;
      return;
    }
    badge.hidden = false;
    var total = 0;
    for (var i = 0; i < rows.length; i++) {
      var w = parseInt(rows[i].querySelector('.split-weight-input').value, 10);
      if (!isNaN(w)) total += w;
    }
    badge.textContent = 'Total: ' + total + '%';
    if (total === 100) {
      badge.style.borderColor = 'rgba(34,197,94,0.3)';
      badge.style.color = 'var(--accent)';
    } else {
      badge.style.borderColor = 'rgba(239,68,68,0.3)';
      badge.style.color = 'var(--danger)';
    }
  }

  if (addSplitVariantBtn && splitsContainer) {
    addSplitVariantBtn.addEventListener('click', function() {
      addSplitRow(splitsContainer, '', 50, '');
      updateAdvCount();
    });
  }

  function addTimeRouteRow(container, route) {
    if (!container) return;
    var row = document.createElement('div');
    row.className = 'time-route-row';
    var days = [
      { val: '', label: 'All Days' },
      { val: 'weekdays', label: 'Mon - Fri' },
      { val: 'weekends', label: 'Sat - Sun' },
      { val: '1', label: 'Monday' },
      { val: '2', label: 'Tuesday' },
      { val: '3', label: 'Wednesday' },
      { val: '4', label: 'Thursday' },
      { val: '5', label: 'Friday' },
      { val: '6', label: 'Saturday' },
      { val: '0', label: 'Sunday' }
    ];
    var selDays = route && route.days && route.days.length > 0 ? (
      route.days.length === 5 && [1,2,3,4,5].every(function(d){ return route.days.indexOf(d) !== -1; }) ? 'weekdays' :
      route.days.length === 2 && [0,6].every(function(d){ return route.days.indexOf(d) !== -1; }) ? 'weekends' :
      String(route.days[0])
    ) : '';

    var daysOptHtml = days.map(function(d) {
      return '<option value="' + d.val + '"' + (selDays === d.val ? ' selected' : '') + '>' + d.label + '</option>';
    }).join('');

    var startH = route && typeof route.startHour === 'number' ? route.startHour : 9;
    var endH = route && typeof route.endHour === 'number' ? route.endHour : 17;
    var destU = (route && route.url) || '';

    row.innerHTML =
      '<select class="sort-select time-day-sel" style="min-width:110px;min-height:36px;">' + daysOptHtml + '</select>' +
      '<div style="display:flex;align-items:center;gap:4px;">' +
        '<input type="number" class="adv-input mono time-start-h" min="0" max="23" value="' + startH + '" style="width:54px;min-height:36px;" title="Start Hour (0-23)">' +
        '<span style="font-size:0.76rem;color:var(--text-muted);">-</span>' +
        '<input type="number" class="adv-input mono time-end-h" min="0" max="23" value="' + endH + '" style="width:54px;min-height:36px;" title="End Hour (0-23)">' +
        '<span style="font-size:0.72rem;color:var(--text-muted);">h</span>' +
      '</div>' +
      '<input type="url" class="adv-input time-route-url" placeholder="https://example.com/day-offer" value="' + escapeHtml(destU) + '" style="flex:1;min-height:36px;">' +
      '<button type="button" class="btn btn-ghost btn-icon time-route-del" style="min-width:32px;height:36px;padding:0;color:var(--danger);" title="Remove route">' +
        '<svg width="14" height="14" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"><line x1="200" y1="56" x2="56" y2="200"/><line x1="200" y1="200" x2="56" y2="56"/></svg>' +
      '</button>';

    row.querySelector('.time-route-del').addEventListener('click', function() {
      row.remove();
      updateAdvCount();
    });
    row.querySelectorAll('input, select').forEach(function(inp) {
      inp.addEventListener('input', updateAdvCount);
      inp.addEventListener('change', updateAdvCount);
    });
    container.appendChild(row);
    if (!route) row.querySelector('.time-route-url').focus();
    updateAdvCount();
  }

  function getTimeRoutesFromContainer(container) {
    if (!container) return [];
    var rows = container.querySelectorAll('.time-route-row');
    var res = [];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var daySel = r.querySelector('.time-day-sel');
      var startHInp = r.querySelector('.time-start-h');
      var endHInp = r.querySelector('.time-end-h');
      var urlInp = r.querySelector('.time-route-url');
      var urlVal = urlInp ? urlInp.value.trim() : '';
      if (!urlVal) continue;
      var sh = startHInp ? parseInt(startHInp.value, 10) : 0;
      var eh = endHInp ? parseInt(endHInp.value, 10) : 23;
      if (isNaN(sh) || sh < 0 || sh > 23) sh = 0;
      if (isNaN(eh) || eh < 0 || eh > 23) eh = 23;
      var dVal = daySel ? daySel.value : '';
      var daysArr = undefined;
      if (dVal === 'weekdays') daysArr = [1, 2, 3, 4, 5];
      else if (dVal === 'weekends') daysArr = [0, 6];
      else if (dVal !== '') daysArr = [parseInt(dVal, 10)];
      res.push({
        startHour: sh,
        endHour: eh,
        days: daysArr,
        url: urlVal
      });
    }
    return res;
  }

  if (addTimeRouteBtn && timeRoutesContainer) {
    addTimeRouteBtn.addEventListener('click', function() {
      addTimeRouteRow(timeRoutesContainer, null);
    });
  }

  function renderHealthBadge(status) {
    if (!status) return '<span style="color:var(--text-muted);">Not audited yet</span>';
    if (status.ok) {
      return '<span style="color:var(--accent);font-weight:600;">' + (status.status || 200) + ' ' + escapeHtml(status.statusText || 'OK') + '</span> <span style="font-size:0.74rem;color:var(--text-muted);">(' + status.latencyMs + 'ms · checked ' + fmtRelative(status.checkedAt) + ')</span>';
    }
    return '<span style="color:var(--danger);font-weight:600;">' + (status.status || 'Down') + ' ' + escapeHtml(status.statusText || 'Failed') + '</span> <span style="font-size:0.74rem;color:var(--text-muted);">(' + fmtRelative(status.checkedAt) + ')</span>';
  }

  function updateAdvCount() {
    var genCount = 0;
    if (labelInput.value.trim()) genCount++;
    if (tagsInput.value.trim()) genCount++;
    if (maxClicksSelect.value) genCount++;
    if (linkPasswordInput.value.length > 0) genCount++;
    if (publicStatsCheck.checked) genCount++;

    var routeCount = 0;
    if (startsAtInput.value) routeCount++;
    if (fallbackUrlInput.value.trim()) routeCount++;
    if (routeIosInput.value.trim()) routeCount++;
    if (routeAndroidInput.value.trim()) routeCount++;
    if (autoFailoverCheck && autoFailoverCheck.checked) routeCount++;
    var geoCount = geoRoutesContainer.querySelectorAll('.geo-row').length;
    if (geoCount > 0) routeCount += geoCount;
    var splitsCount = splitsContainer ? splitsContainer.querySelectorAll('.split-row').length : 0;
    if (splitsCount > 0) routeCount += splitsCount;

    var timeCount = timeRoutesContainer ? timeRoutesContainer.querySelectorAll('.time-route-row').length : 0;

    var pixelCount = 0;
    if (pixelBridgeCheck && pixelBridgeCheck.checked) pixelCount++;
    if (pixelMetaInput && pixelMetaInput.value.trim()) pixelCount++;
    if (pixelGa4Input && pixelGa4Input.value.trim()) pixelCount++;
    if (pixelTiktokInput && pixelTiktokInput.value.trim()) pixelCount++;
    if (pixelLinkedinInput && pixelLinkedinInput.value.trim()) pixelCount++;
    if (pixelTwitterInput && pixelTwitterInput.value.trim()) pixelCount++;

    var overlayCount = 0;
    if (ctaOverlayCheck && ctaOverlayCheck.checked) overlayCount++;
    if (ctaMessageInput && ctaMessageInput.value.trim()) overlayCount++;

    var utmCount = 0;
    if (utmSource.value.trim() || utmMedium.value.trim() || utmCampaign.value.trim()) utmCount++;
    if (ogTitleInput.value.trim() || ogDescInput.value.trim()) utmCount++;

    if (advDotGeneral) advDotGeneral.hidden = genCount === 0;
    if (advDotRouting) advDotRouting.hidden = routeCount === 0;
    if (advDotTime) advDotTime.hidden = timeCount === 0;
    if (advDotPixels) advDotPixels.hidden = pixelCount === 0;
    if (advDotOverlay) advDotOverlay.hidden = overlayCount === 0;
    if (advDotUtm) advDotUtm.hidden = utmCount === 0;

    var count = genCount + routeCount + timeCount + pixelCount + overlayCount + utmCount;
    if (count > 0) {
      advActiveCount.textContent = count + ' set';
      advActiveCount.hidden = false;
    } else {
      advActiveCount.hidden = true;
    }
    updateStudioPreview();
  }

  function updateStudioPreview() {
    if (!studioLivePreview || !studioPreviewUrl || !studioPreviewMeta) return;
    var rawUrl = urlInput.value.trim();
    var slug = customSlugInput.value.trim();
    var expiry = expiresValue.value;
    var hasAdv = !advActiveCount.hidden;
    if (!rawUrl && !slug && expiry === 'never' && !hasAdv) {
      studioLivePreview.hidden = true;
      return;
    }
    studioLivePreview.hidden = false;
    var slugValid = !slug || /^[a-zA-Z0-9_-]{2,50}$/.test(slug);
    var previewDisplaySlug = slug ? '/' + slug : '/<auto-6-char>';
    studioPreviewUrl.textContent = window.location.origin + previewDisplaySlug;
    studioPreviewUrl.classList.toggle('is-invalid', !slugValid);

    var badges = [];
    if (!slugValid) {
      studioPreviewMeta.textContent = 'Alias must be 2-50 chars (A-Z, 0-9, _ or -)';
      studioPreviewMeta.className = 'preview-meta-pill';
      return;
    }
    if (rawUrl) {
      try {
        var parsed = new URL(rawUrl);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
          badges.push(parsed.hostname);
        } else {
          badges.push('Use http:// or https://');
        }
      } catch (ex) {
        badges.push('Enter full https:// URL');
      }
    }
    if (expiry && expiry !== 'never') badges.push('Expires ' + expiry + 'd');
    if (linkPasswordInput.value) badges.push('Password');
    if (maxClicksSelect.value) {
      var cap = maxClicksSelect.value === 'custom' ? (maxClicksCustom.value || '?') : maxClicksSelect.value;
      badges.push('Cap ' + cap);
    }
    if (startsAtInput.value) badges.push('Scheduled');
    if (autoFailoverCheck && autoFailoverCheck.checked) badges.push('Failover');
    if (routeIosInput.value.trim() || routeAndroidInput.value.trim()) badges.push('Device route');
    var geoLen = geoRoutesContainer.querySelectorAll('.geo-row').length;
    if (geoLen > 0) badges.push('Geo (' + geoLen + ')');
    var splitLen = splitsContainer ? splitsContainer.querySelectorAll('.split-row').length : 0;
    if (splitLen > 0) badges.push('A/B (' + splitLen + ')');
    var timeLen = timeRoutesContainer ? timeRoutesContainer.querySelectorAll('.time-route-row').length : 0;
    if (timeLen > 0) badges.push('Time (' + timeLen + ')');
    if (pixelBridgeCheck && pixelBridgeCheck.checked) badges.push('Pixel Bridge');
    if (ctaOverlayCheck && ctaOverlayCheck.checked) badges.push('CTA Overlay');

    studioPreviewMeta.textContent = badges.length ? badges.join(' · ') : 'Ready to shorten';
    studioPreviewMeta.className = 'preview-meta-pill' + (rawUrl && /^https?:\\/\\//i.test(rawUrl) && slugValid ? ' is-valid' : '');
  }

  var advTabButtons = advancedPanel ? advancedPanel.querySelectorAll('[data-adv-tab]') : [];
  function switchAdvTab(tabKey) {
    var map = {
      general: document.getElementById('advPanelGeneral'),
      routing: document.getElementById('advPanelRouting'),
      time: document.getElementById('advPanelTime'),
      pixels: document.getElementById('advPanelPixels'),
      overlay: document.getElementById('advPanelOverlay'),
      utm: document.getElementById('advPanelUtm')
    };
    for (var i = 0; i < advTabButtons.length; i++) {
      var btn = advTabButtons[i];
      var key = btn.getAttribute('data-adv-tab');
      var active = key === tabKey;
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
      btn.tabIndex = active ? 0 : -1;
      if (map[key]) map[key].hidden = !active;
    }
  }
  for (var ati = 0; ati < advTabButtons.length; ati++) {
    advTabButtons[ati].addEventListener('click', function() {
      switchAdvTab(this.getAttribute('data-adv-tab'));
    });
    advTabButtons[ati].addEventListener('keydown', function(e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      var list = Array.prototype.slice.call(advTabButtons);
      var idx = list.indexOf(this);
      var nextIdx = e.key === 'ArrowRight' ? (idx + 1) % list.length : (idx - 1 + list.length) % list.length;
      switchAdvTab(list[nextIdx].getAttribute('data-adv-tab'));
      list[nextIdx].focus();
    });
  }

  urlInput.addEventListener('input', updateStudioPreview);
  customSlugInput.addEventListener('input', updateStudioPreview);

  advancedToggleBtn.addEventListener('click', function() {
    var isOpen = !advancedPanel.hidden;
    advancedPanel.hidden = isOpen;
    advancedToggleBtn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
  });

  maxClicksSelect.addEventListener('change', function() {
    maxClicksCustom.hidden = maxClicksSelect.value !== 'custom';
    if (!maxClicksCustom.hidden) maxClicksCustom.focus();
    updateAdvCount();
  });

  if (expiredActionSelect && expiredUrlInput) {
    expiredActionSelect.addEventListener('change', function() {
      expiredUrlInput.hidden = (expiredActionSelect.value !== 'redirect');
      if (!expiredUrlInput.hidden) expiredUrlInput.focus();
      updateAdvCount();
    });
  }

  [labelInput, tagsInput, maxClicksCustom, linkPasswordInput, utmSource, utmMedium, utmCampaign, ogTitleInput, ogDescInput, startsAtInput, fallbackUrlInput, routeIosInput, routeAndroidInput, pixelMetaInput, pixelGa4Input, pixelTiktokInput, pixelLinkedinInput, pixelTwitterInput, ctaMessageInput, ctaButtonTextInput, ctaButtonUrlInput, ctaAvatarUrlInput, ctaColorInput].forEach(function(el) {
    if (el) el.addEventListener('input', updateAdvCount);
  });
  [publicStatsCheck, autoFailoverCheck, deepLinkCheck, pixelBridgeCheck, ctaOverlayCheck].forEach(function(el) {
    if (el) el.addEventListener('change', updateAdvCount);
  });

  function mergeUtmIntoUrl(rawUrl) {
    var src = utmSource.value.trim();
    var med = utmMedium.value.trim();
    var cmp = utmCampaign.value.trim();
    if (!src && !med && !cmp) return rawUrl;
    var parsed = new URL(rawUrl);
    if (src) parsed.searchParams.set('utm_source', src);
    if (med) parsed.searchParams.set('utm_medium', med);
    if (cmp) parsed.searchParams.set('utm_campaign', cmp);
    return parsed.href;
  }

  applyUtmBtn.addEventListener('click', function() {
    var raw = urlInput.value.trim();
    if (!raw || (!raw.startsWith('http://') && !raw.startsWith('https://'))) {
      setShortenError('Enter a valid http:// or https:// destination URL before applying UTM parameters.');
      return;
    }
    try {
      urlInput.value = mergeUtmIntoUrl(raw);
      setShortenError('');
      checkDuplicateHint();
      showToast('Applied UTM parameters to URL', 'success');
    } catch (ex) {
      setShortenError('Invalid URL format for UTM parameters.');
    }
  });

  // ── Shorten Form ──
  function setShortenError(msg) {
    if (!msg) {
      shortenError.hidden = true;
      urlInput.removeAttribute('aria-invalid');
      return;
    }
    shortenErrorText.textContent = msg;
    shortenError.hidden = false;
    urlInput.setAttribute('aria-invalid', 'true');
    urlInput.focus();
  }

  pasteUrlBtn.addEventListener('click', async function() {
    if (!navigator.clipboard || typeof navigator.clipboard.readText !== 'function') {
      urlInput.focus();
      showToast('Paste URL into the field (Ctrl+V)', '');
      return;
    }
    try {
      var text = (await navigator.clipboard.readText()).trim();
      if (!text) {
        showToast('Clipboard is empty', 'error');
        urlInput.focus();
        return;
      }
      urlInput.value = text;
      setShortenError('');
      checkDuplicateHint();
      if (/^https?:\\/\\//i.test(text)) {
        customSlugInput.focus();
        showToast('Pasted URL from clipboard', 'success');
      } else {
        urlInput.focus();
        showToast('Pasted clipboard text — include https://', '');
      }
    } catch (e) {
      urlInput.focus();
      showToast('Press Ctrl+V (or long-press Paste) to insert URL', '');
    }
  });

  if (aiAutoFillBtn) {
    aiAutoFillBtn.addEventListener('click', async function() {
      var rawUrl = urlInput.value.trim();
      if (!rawUrl) {
        showToast('Please enter a destination URL first.', 'warning');
        urlInput.focus();
        return;
      }
      var origBtnHtml = aiAutoFillBtn.innerHTML;
      aiAutoFillBtn.disabled = true;
      aiAutoFillBtn.innerHTML = '<span>Thinking...</span>';

      try {
        var results = await Promise.all([
          authFetch('/api/ai/suggest', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: rawUrl, title: customSlugInput ? customSlugInput.value.trim() : '' })
          }),
          authFetch('/api/ai/metadata', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: rawUrl })
          })
        ]);

        var sugData = results[0].ok ? await results[0].json() : null;
        var metaData = results[1].ok ? await results[1].json() : null;

        if (sugData && sugData.slugs && sugData.slugs.length > 0) {
          if (!customSlugInput.value.trim()) {
            customSlugInput.value = sugData.slugs[0];
          }
        }
        if (tagsInput && sugData && sugData.tags && sugData.tags.length > 0) {
          if (!tagsInput.value.trim()) {
            tagsInput.value = sugData.tags.join(', ');
          }
        }
        if (metaData) {
          if (ogTitleInput && metaData.ogTitle) {
            ogTitleInput.value = metaData.ogTitle;
          }
          if (ogDescInput && metaData.ogDescription) {
            ogDescInput.value = metaData.ogDescription;
          }
          if (advancedPanel.hidden) {
            toggleAdvanced();
          }
          switchAdvTab('general');
          updateAdvIndicators();
        }

        showToast('AI suggestions applied to slug, tags, and social previews!', 'success');
      } catch (err) {
        showToast('Failed to generate AI suggestions: ' + ((err && err.message) || 'Network error'), 'error');
      } finally {
        aiAutoFillBtn.disabled = false;
        aiAutoFillBtn.innerHTML = origBtnHtml;
      }
    });
  }

  shortenForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    setShortenError('');

    var url = urlInput.value.trim();
    var custom = customSlugInput.value.trim();
    var expiresIn = expiresValue.value;

    if (!url) {
      setShortenError('Enter a destination URL to shorten.');
      return;
    }
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      setShortenError('Destination URL must start with http:// or https://');
      return;
    }
    try {
      url = mergeUtmIntoUrl(url);
    } catch (ex) {
      setShortenError('Destination URL is invalid.');
      return;
    }
    if (custom && !/^[a-zA-Z0-9_-]{2,50}$/.test(custom)) {
      setShortenError('Custom alias must be 2–50 characters using letters, numbers, "_" or "-".');
      return;
    }

    var maxClicksVal = null;
    if (maxClicksSelect.value === 'custom') {
      var customCount = parseInt(maxClicksCustom.value, 10);
      if (isNaN(customCount) || customCount < 1 || customCount > 1000000) {
        setShortenError('Custom click limit must be a whole number from 1 to 1,000,000.');
        return;
      }
      maxClicksVal = customCount;
    } else if (maxClicksSelect.value) {
      maxClicksVal = parseInt(maxClicksSelect.value, 10);
    }

    var payload = {
      url: url,
      custom: custom,
      expiresIn: expiresIn
    };
    if (labelInput.value.trim()) payload.label = labelInput.value.trim();
    if (workspaceInput && workspaceInput.value.trim()) payload.workspace = workspaceInput.value.trim();
    if (tagsInput.value.trim()) payload.tags = tagsInput.value.trim();
    if (maxClicksVal !== null) payload.maxClicks = maxClicksVal;
    if (linkPasswordInput.value.length > 0) payload.password = linkPasswordInput.value;
    if (ogTitleInput.value.trim()) payload.ogTitle = ogTitleInput.value.trim();
    if (ogDescInput.value.trim()) payload.ogDescription = ogDescInput.value.trim();
    if (publicStatsCheck.checked) payload.publicStats = true;
    if (deepLinkCheck && deepLinkCheck.checked) payload.deepLink = true;
    if (expiredActionSelect && expiredActionSelect.value === 'redirect' && expiredUrlInput && expiredUrlInput.value.trim()) {
      payload.expiredAction = 'redirect';
      payload.expiredUrl = expiredUrlInput.value.trim();
    } else if (expiredActionSelect && expiredActionSelect.value === 'message') {
      payload.expiredAction = 'message';
    }

    if (startsAtInput.value) {
      var d = new Date(startsAtInput.value);
      if (!isNaN(d.getTime())) payload.startsAt = d.toISOString();
    }
    if (fallbackUrlInput.value.trim()) payload.fallbackUrl = fallbackUrlInput.value.trim();
    if (autoFailoverCheck && autoFailoverCheck.checked) payload.autoFailover = true;

    var devRoutes = {};
    if (routeIosInput.value.trim()) devRoutes.ios = routeIosInput.value.trim();
    if (routeAndroidInput.value.trim()) devRoutes.android = routeAndroidInput.value.trim();
    if (Object.keys(devRoutes).length > 0) payload.deviceRoutes = devRoutes;

    var geoRoutes = {};
    var geoRows = geoRoutesContainer.querySelectorAll('.geo-row');
    for (var gi = 0; gi < geoRows.length; gi++) {
      var cInput = geoRows[gi].querySelector('.geo-code-input');
      var uInput = geoRows[gi].querySelector('.geo-url-input');
      if (cInput && uInput) {
        var code = cInput.value.trim().toUpperCase();
        var gUrl = uInput.value.trim();
        if (code && gUrl) geoRoutes[code] = gUrl;
      }
    }
    if (Object.keys(geoRoutes).length > 0) payload.geoRoutes = geoRoutes;

    var splits = getSplitsFromContainer(splitsContainer);
    if (splits.length > 0) {
      var splitTotal = splits.reduce(function(acc, s) { return acc + s.weight; }, 0);
      if (splitTotal !== 100) {
        setShortenError('Split testing variants must sum to exactly 100% (currently ' + splitTotal + '%).');
        return;
      }
      payload.splits = splits;
    }

    var tRoutes = getTimeRoutesFromContainer(timeRoutesContainer);
    if (tRoutes.length > 0) payload.timeRoutes = tRoutes;

    var pixObj = {};
    if (pixelMetaInput && pixelMetaInput.value.trim()) pixObj.meta = pixelMetaInput.value.trim();
    if (pixelGa4Input && pixelGa4Input.value.trim()) pixObj.google = pixelGa4Input.value.trim();
    if (pixelTiktokInput && pixelTiktokInput.value.trim()) pixObj.tiktok = pixelTiktokInput.value.trim();
    if (pixelLinkedinInput && pixelLinkedinInput.value.trim()) pixObj.linkedin = pixelLinkedinInput.value.trim();
    if (pixelTwitterInput && pixelTwitterInput.value.trim()) pixObj.twitter = pixelTwitterInput.value.trim();
    if (Object.keys(pixObj).length > 0) {
      payload.pixels = pixObj;
      if (pixelBridgeCheck && pixelBridgeCheck.checked) payload.pixelBridge = true;
    }

    if (ctaOverlayCheck && ctaOverlayCheck.checked && ctaMessageInput && ctaButtonTextInput && ctaButtonUrlInput) {
      var msg = ctaMessageInput.value.trim();
      var bTxt = ctaButtonTextInput.value.trim();
      var bUrl = ctaButtonUrlInput.value.trim();
      if (msg && bTxt && bUrl) {
        payload.ctaOverlay = {
          enabled: true,
          bannerText: msg,
          message: msg,
          buttonText: bTxt,
          buttonUrl: bUrl,
          avatarUrl: (ctaAvatarUrlInput && ctaAvatarUrlInput.value.trim()) || undefined,
          color: (ctaColorInput && ctaColorInput.value.trim()) || undefined
        };
      }
    }

    shortenBtn.disabled = true;
    shortenBtn.querySelector('span').textContent = 'Shortening…';

    try {
      var data = await api('/api/shorten', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      latestSlug = data.slug || 'tinylink';
      renderSafeSvg(resultQr, data.qrSvg || '');
      latestQrSvg = resultQr.innerHTML || '';
      var kickerParts = ['Link Ready'];
      if (data.expiresAt) kickerParts.push('Expires ' + fmtDate(data.expiresAt));
      if (data.maxClicks) kickerParts.push('Max ' + data.maxClicks + (data.maxClicks === 1 ? ' click' : ' clicks'));
      if (data.hasPassword) kickerParts.push('Locked');
      resultKicker.textContent = kickerParts.join(' · ');
      resultUrl.textContent = data.shortUrl;
      tryBtn.href = data.shortUrl;
      resultBar.hidden = false;
      copyBtnText.textContent = 'Copy';

      shortenForm.reset();
      expiresValue.value = 'never';
      maxClicksCustom.hidden = true;
      if (autoFailoverCheck) autoFailoverCheck.checked = false;
      if (pixelBridgeCheck) pixelBridgeCheck.checked = false;
      if (ctaOverlayCheck) ctaOverlayCheck.checked = false;
      if (deepLinkCheck) deepLinkCheck.checked = false;
      if (expiredActionSelect) expiredActionSelect.value = 'message';
      if (expiredUrlInput) { expiredUrlInput.value = ''; expiredUrlInput.hidden = true; }
      geoRoutesContainer.innerHTML = '';
      if (timeRoutesContainer) timeRoutesContainer.innerHTML = '';
      if (splitsContainer) splitsContainer.innerHTML = '';
      updateSplitsTotal();
      var pills = expiryPills.querySelectorAll('[data-expiry]');
      for (var i = 0; i < pills.length; i++) {
        pills[i].setAttribute('aria-checked', pills[i].getAttribute('data-expiry') === 'never' ? 'true' : 'false');
      }
      updateAdvCount();
      duplicateHint.hidden = true;

      upsertLinkRecord({
        slug: data.slug,
        originalUrl: data.originalUrl,
        clicks: 0,
        createdAt: data.createdAt || new Date().toISOString(),
        expiresAt: data.expiresAt || null,
        isExpired: data.expiresAt ? new Date(data.expiresAt) < new Date() : false,
        maxClicks: data.maxClicks || null,
        isExhausted: false,
        hasPassword: !!data.hasPassword,
        label: data.label || null,
        tags: data.tags || [],
        ogTitle: data.ogTitle || null,
        ogDescription: data.ogDescription || null,
        publicStats: !!data.publicStats,
        botClicks: 0,
        startsAt: data.startsAt || null,
        fallbackUrl: data.fallbackUrl || null,
        autoFailover: !!data.autoFailover,
        isPending: !!data.isPending,
        geoRoutes: data.geoRoutes || {},
        timeRoutes: data.timeRoutes || [],
        pixels: data.pixels || null,
        pixelBridge: !!data.pixelBridge,
        ctaOverlay: data.ctaOverlay || null,
        deviceRoutes: data.deviceRoutes || {},
        deepLink: !!data.deepLink,
        campaign: data.campaign || null,
        expiredAction: data.expiredAction || 'message',
        expiredUrl: data.expiredUrl || null
      });
      justCreatedSlug = data.slug;
      clearTimeout(highlightTimer);
      highlightTimer = setTimeout(function() { justCreatedSlug = ''; }, 2400);
      renderLinksView();
      checkDuplicateHint();
      showToast('Short link created', 'success');
    } catch (err) {
      if (err.status === 401) {
        showVault('Your session expired. Please re-enter your admin token.');
      } else {
        setShortenError(err.message);
      }
    } finally {
      shortenBtn.disabled = false;
      shortenBtn.querySelector('span').textContent = 'Shorten Link';
    }
  });

  // ── Clipboard & QR Download Helpers ──
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (ex) {}
      document.body.removeChild(ta);
      return ok;
    }
  }

  copyBtn.addEventListener('click', async function() {
    if (!resultUrl.textContent) return;
    await copyText(resultUrl.textContent);
    copyBtnText.textContent = 'Copied!';
    showToast('Copied short link', 'success');
    setTimeout(function() { copyBtnText.textContent = 'Copy'; }, 1800);
  });

  function triggerBlobDownload(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function downloadSvg(svgContent, filename) {
    if (!svgContent) return showToast('QR code unavailable', 'error');
    var blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    triggerBlobDownload(blob, filename);
    showToast('Downloaded SVG QR code', 'success');
  }

  function downloadPngFromSvg(svgContent, filename, requestedSize) {
    if (!svgContent) return showToast('QR code unavailable', 'error');
    var size = requestedSize || 512;
    var pad = Math.round(size * 0.05);
    var svgBlob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    var url = URL.createObjectURL(svgBlob);
    var img = new Image();
    img.onload = function() {
      var canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      var ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(img, pad, pad, size - pad * 2, size - pad * 2);
      URL.revokeObjectURL(url);
      canvas.toBlob(function(pngBlob) {
        if (pngBlob) {
          triggerBlobDownload(pngBlob, filename);
          showToast('Downloaded ' + size + 'px PNG QR code', 'success');
        }
      }, 'image/png');
    };
    img.onerror = function() {
      URL.revokeObjectURL(url);
      showToast('Failed to export PNG', 'error');
    };
    img.src = url;
  }

  dlQrSvgBtn.addEventListener('click', function() {
    downloadSvg(latestQrSvg, latestSlug + '-qr.svg');
  });
  dlQrPngBtn.addEventListener('click', function() {
    downloadPngFromSvg(latestQrSvg, latestSlug + '-qr.png');
  });

  // ── Load Links ──
  async function loadLinks() {
    isLoading = true;
    if (!urls.length) renderLinksView();
    try {
      var data = await api('/api/list');
      urls = data.urls || [];
      isLoading = false;
      renderLinksView();
      checkDuplicateHint();
    } catch (err) {
      isLoading = false;
      if (err.status === 401) {
        sessionActive = false;
        showVault('Authentication required. Please enter your admin token.');
      } else {
        linksContainer.innerHTML =
          '<div class="empty-state">' +
            '<div class="empty-icon">' + ICONS.link + '</div>' +
            '<div class="empty-title">Unable to load links</div>' +
            '<div class="empty-desc">' + escapeHtml(err.message) + '</div>' +
          '</div>';
        showToast('Failed to load links', 'error');
      }
    }
  }

  // ── Render KPI, Tags, Bulk Bar & Links View ──
  function getProcessedLinks() {
    var q = currentSearch.trim().toLowerCase();
    var qTag = q.startsWith('#') ? q.slice(1) : q;
    var list = urls.filter(function(u) {
      var inactive = isLinkInactive(u);
      if (currentFilter === 'active' && inactive) return false;
      if (currentFilter === 'expired' && !inactive) return false;
      if (currentFilter === 'healthy' && (!u.healthStatus || !u.healthStatus.ok)) return false;
      if (currentFilter === 'broken' && (!u.healthStatus || u.healthStatus.ok)) return false;
      if (currentFilter === 'failover' && (!u.autoFailover || !u.fallbackUrl)) return false;
      if (currentCampaign) {
        if (u.campaign !== currentCampaign && (!u.tags || u.tags.indexOf(currentCampaign) === -1)) return false;
      }
      if (currentWorkspace) {
        if ((u.workspace || 'Default') !== currentWorkspace) return false;
      }
      if (currentTag) {
        if (!u.tags || u.tags.indexOf(currentTag) === -1) return false;
      }
      if (q) {
        var inSlug = u.slug.toLowerCase().indexOf(q) !== -1;
        var inUrl = u.originalUrl.toLowerCase().indexOf(q) !== -1;
        var inLabel = u.label && u.label.toLowerCase().indexOf(q) !== -1;
        var inTags = u.tags && u.tags.some(function(t) { return t.toLowerCase().indexOf(qTag) !== -1; });
        return inSlug || inUrl || inLabel || inTags;
      }
      return true;
    });

    list.sort(function(a, b) {
      if (currentSort === 'clicks') return (b.clicks || 0) - (a.clicks || 0);
      if (currentSort === 'oldest') return a.createdAt > b.createdAt ? 1 : -1;
      return b.createdAt > a.createdAt ? 1 : -1;
    });
    return list;
  }

  function renderTagFilterBar() {
    var counts = {};
    for (var i = 0; i < urls.length; i++) {
      var tags = urls[i].tags || [];
      for (var j = 0; j < tags.length; j++) {
        counts[tags[j]] = (counts[tags[j]] || 0) + 1;
      }
    }
    var tagList = Object.entries(counts).sort(function(a, b) { return b[1] - a[1]; }).slice(0, 15);
    if (!tagList.length) {
      tagFilterBar.hidden = true;
      currentTag = '';
      return;
    }
    if (currentTag && !counts[currentTag]) currentTag = '';
    tagFilterBar.hidden = false;
    var html = '<button type="button" class="tag-chip" data-tag="" aria-pressed="' + (!currentTag ? 'true' : 'false') + '">All tags</button>';
    for (var k = 0; k < tagList.length; k++) {
      var t = tagList[k][0];
      var cnt = tagList[k][1];
      var tEsc = escapeHtml(t);
      html += '<button type="button" class="tag-chip" data-tag="' + tEsc + '" aria-pressed="' + (currentTag === t ? 'true' : 'false') + '">#' + tEsc + ' (' + cnt + ')</button>';
    }
    tagFilterBar.innerHTML = html;
  }

  function syncBulkBar() {
    var validSet = new Set();
    for (var i = 0; i < urls.length; i++) validSet.add(urls[i].slug);
    selectedSlugs.forEach(function(s) {
      if (!validSet.has(s)) selectedSlugs.delete(s);
    });

    var inactiveCount = urls.filter(function(u) { return isLinkInactive(u); }).length;
    var selCount = selectedSlugs.size;

    if (selCount === 0 && inactiveCount === 0) {
      bulkBar.hidden = true;
      bulkConfirming = false;
      return;
    }

    bulkBar.hidden = false;
    if (selCount > 0) {
      bulkStatusText.textContent = bulkConfirming
        ? 'Delete ' + selCount + (selCount === 1 ? ' selected link' : ' selected links') + ' permanently?'
        : selCount + ' selected';
      selectExpiredBtn.hidden = true;
      bulkExportBtn.hidden = bulkConfirming;
      if (bulkWorkspaceBtn) bulkWorkspaceBtn.hidden = bulkConfirming;
      if (bulkTagBtn) bulkTagBtn.hidden = bulkConfirming;
      bulkDeleteBtn.hidden = bulkConfirming;
      bulkCancelDelBtn.hidden = !bulkConfirming;
      bulkConfirmDelBtn.hidden = !bulkConfirming;
      bulkClearBtn.hidden = bulkConfirming;
    } else {
      bulkConfirming = false;
      bulkStatusText.textContent = inactiveCount + (inactiveCount === 1 ? ' expired or used link' : ' expired or used links');
      selectExpiredBtn.hidden = false;
      bulkExportBtn.hidden = true;
      if (bulkWorkspaceBtn) bulkWorkspaceBtn.hidden = true;
      if (bulkTagBtn) bulkTagBtn.hidden = true;
      bulkDeleteBtn.hidden = true;
      bulkCancelDelBtn.hidden = true;
      bulkConfirmDelBtn.hidden = true;
      bulkClearBtn.hidden = true;
    }
  }

  function buildStatusBadge(u) {
    if (u.isPending) {
      return '<span class="status-pill pending"><span class="status-dot"></span>Scheduled</span>';
    }
    if (isLinkExhausted(u)) {
      return '<span class="status-pill exhausted"><span class="status-dot"></span>Exhausted</span>';
    }
    if (isLinkExpired(u)) {
      return '<span class="status-pill expired"><span class="status-dot"></span>Expired</span>';
    }
    return '<span class="status-pill active"><span class="status-dot"></span>Active</span>';
  }

  function buildMetaChips(u) {
    var chips = [];
    if (u.hasPassword) chips.push('<span class="meta-chip lock">' + ICONS.lockSm + '<span>Locked</span></span>');
    if (u.maxClicks) chips.push('<span class="meta-chip limit">' + (u.clicks || 0) + '/' + u.maxClicks + ' max</span>');
    if (u.geoRoutes && Object.keys(u.geoRoutes).length > 0) {
      chips.push('<span class="meta-chip geo">' + ICONS.globe + '<span>' + Object.keys(u.geoRoutes).length + ' geos</span></span>');
    }
    if (u.deviceRoutes && (u.deviceRoutes.ios || u.deviceRoutes.android || u.deviceRoutes.desktop)) {
      chips.push('<span class="meta-chip device">' + ICONS.mobile + '<span>Devices</span></span>');
    }
    if (u.splits && u.splits.length > 0) {
      chips.push('<span class="meta-chip geo" style="border-color:rgba(192,132,252,0.3);color:var(--geo);">' + ICONS.split + '<span>A/B (' + u.splits.length + ')</span></span>');
    }
    if (u.autoFailover) {
      chips.push('<span class="meta-chip" style="border-color:rgba(239,68,68,0.3);color:var(--warning);">' + ICONS.activity + '<span>Failover</span></span>');
    }
    if (u.pixels && (u.pixels.meta || u.pixels.google || u.pixels.tiktok || u.pixels.linkedin || u.pixels.twitter)) {
      chips.push('<span class="meta-chip" style="border-color:rgba(168,85,247,0.3);color:var(--geo);">' + ICONS.chart + '<span>' + (u.pixelBridge ? 'Bridge' : 'Pixels') + '</span></span>');
    }
    if (u.timeRoutes && u.timeRoutes.length > 0) {
      chips.push('<span class="meta-chip" style="border-color:rgba(56,189,248,0.3);color:var(--link);"><span>Time (' + u.timeRoutes.length + ')</span></span>');
    }
    if (u.ctaOverlay && u.ctaOverlay.enabled) {
      chips.push('<span class="meta-chip" style="border-color:rgba(234,179,8,0.3);color:var(--warning);"><span>CTA</span></span>');
    }
    if (u.healthStatus) {
      if (u.healthStatus.ok) {
        chips.push('<span class="meta-chip" style="border-color:rgba(34,197,94,0.3);color:var(--accent);">' + ICONS.activity + '<span>' + (u.healthStatus.status || 200) + ' (' + u.healthStatus.latencyMs + 'ms)</span></span>');
      } else {
        chips.push('<span class="meta-chip" style="border-color:rgba(239,68,68,0.3);color:var(--danger);">' + ICONS.activity + '<span>' + (u.healthStatus.status || 'Down') + '</span></span>');
      }
    }
    if (u.startsAt && u.isPending) {
      chips.push('<span class="meta-chip pending">Starts ' + fmtDate(u.startsAt) + '</span>');
    }
    if (u.deepLink) {
      chips.push('<span class="meta-chip deep" title="Smart App Deep Linking">' + ICONS.mobile + '<span>App</span></span>');
    }
    if (u.workspace) {
      chips.push('<span class="meta-chip" title="Workspace: ' + escapeHtml(u.workspace) + '">' + escapeHtml(u.workspace) + '</span>');
    }
    if (u.campaign) {
      chips.push('<span class="meta-chip camp" title="Campaign: ' + escapeHtml(u.campaign) + '">' + ICONS.link + '<span>' + escapeHtml(u.campaign) + '</span></span>');
    }
    if (u.expiredAction === 'redirect') {
      chips.push('<span class="meta-chip exp-red" title="Auto-redirects to backup on expiry"><span>Redirect</span></span>');
    }
    if (u.publicStats) chips.push('<span class="meta-chip stats">Public stats</span>');
    if (u.tags && u.tags.length) {
      for (var i = 0; i < u.tags.length; i++) {
        chips.push('<span class="meta-chip">#' + escapeHtml(u.tags[i]) + '</span>');
      }
    }
    return chips.length ? '<div class="meta-chips">' + chips.join('') + '</div>' : '';
  }

  function renderCampaignFilterUI() {
    if (!campaignFilterSelect) return;
    var campaigns = {};
    for (var i = 0; i < urls.length; i++) {
      if (urls[i].campaign) {
        campaigns[urls[i].campaign] = (campaigns[urls[i].campaign] || 0) + 1;
      }
    }
    var campKeys = Object.keys(campaigns).sort();
    var prevVal = currentCampaign;
    var optHtml = '<option value="">All Campaigns</option>';
    for (var k = 0; k < campKeys.length; k++) {
      var cName = campKeys[k];
      optHtml += '<option value="' + escapeHtml(cName) + '"' + (currentCampaign === cName ? ' selected' : '') + '>' + escapeHtml(cName) + ' (' + campaigns[cName] + ')</option>';
    }
    campaignFilterSelect.innerHTML = optHtml;
    campaignFilterSelect.value = prevVal;

    if (currentCampaign && campaigns[currentCampaign]) {
      var campLinks = urls.filter(function(u) { return u.campaign === currentCampaign || (u.tags && u.tags.indexOf(currentCampaign) !== -1); });
      var campClicks = campLinks.reduce(function(sum, u) { return sum + (u.clicks || 0); }, 0);
      if (campaignBannerName) campaignBannerName.textContent = currentCampaign;
      if (campaignBannerStats) campaignBannerStats.textContent = campLinks.length + (campLinks.length === 1 ? ' link' : ' links') + ' · ' + campClicks.toLocaleString() + (campClicks === 1 ? ' click' : ' clicks');
      if (campaignSummaryBanner) campaignSummaryBanner.hidden = false;
    } else {
      if (campaignSummaryBanner) campaignSummaryBanner.hidden = true;
    }
  }

  function renderWorkspaceFilterUI() {
    if (!workspaceFilterSelect) return;
    var spaces = {};
    for (var i = 0; i < urls.length; i++) {
      if (urls[i].workspace) {
        spaces[urls[i].workspace] = (spaces[urls[i].workspace] || 0) + 1;
      }
    }
    var keys = Object.keys(spaces).sort();
    workspaceFilterSelect.hidden = keys.length === 0;
    var prevVal = currentWorkspace;
    var optHtml = '<option value="">All Workspaces</option>';
    for (var k = 0; k < keys.length; k++) {
      var wName = keys[k];
      optHtml += '<option value="' + escapeHtml(wName) + '"' + (currentWorkspace === wName ? ' selected' : '') + '>' + escapeHtml(wName) + ' (' + spaces[wName] + ')</option>';
    }
    workspaceFilterSelect.innerHTML = optHtml;
    workspaceFilterSelect.value = spaces[prevVal] ? prevVal : '';
    if (prevVal && !spaces[prevVal]) currentWorkspace = '';
  }

  function renderLinksView() {
    if (isLoading && !urls.length) {
      linksContainer.innerHTML =
        '<div class="skeleton-wrap" aria-busy="true" aria-label="Loading links">' +
          '<div class="skeleton-row"></div>' +
          '<div class="skeleton-row"></div>' +
          '<div class="skeleton-row"></div>' +
        '</div>';
      return;
    }

    var totalClicks = urls.reduce(function(s, u) { return s + (u.clicks || 0); }, 0);
    var activeCount = urls.filter(function(u) { return !isLinkInactive(u); }).length;
    var expiredCount = urls.filter(function(u) { return isLinkInactive(u); }).length;

    statsRow.hidden = urls.length === 0;
    statLinks.textContent = urls.length.toLocaleString();
    statActive.textContent = activeCount.toLocaleString();
    statClicks.textContent = totalClicks.toLocaleString();
    statExpired.textContent = expiredCount.toLocaleString();
    if (linksCountBadge) linksCountBadge.textContent = urls.length.toString();

    var kpiCards = statsRow.querySelectorAll('[data-kpi-action]');
    for (var ki = 0; ki < kpiCards.length; ki++) {
      var kAct = kpiCards[ki].getAttribute('data-kpi-action');
      var kActive = (kAct === 'clicks' && currentSort === 'clicks') || (kAct !== 'clicks' && currentFilter === kAct);
      kpiCards[ki].classList.toggle('is-active', kActive);
    }

    renderTagFilterBar();
    renderCampaignFilterUI();
    renderWorkspaceFilterUI();
    syncBulkBar();

    var filtered = getProcessedLinks();
    linkCount.textContent = filtered.length === urls.length
      ? String(urls.length)
      : filtered.length + ' / ' + urls.length;

    if (!urls.length) {
      linksContainer.innerHTML =
        '<div class="empty-state">' +
          '<div class="empty-icon">' + ICONS.link + '</div>' +
          '<div class="empty-title">No shortened links yet</div>' +
          '<div class="empty-desc">Paste a URL in the form above to generate your first short link and QR code.</div>' +
        '</div>';
      return;
    }

    if (!filtered.length) {
      linksContainer.innerHTML =
        '<div class="empty-state">' +
          '<div class="empty-icon">' + ICONS.search + '</div>' +
          '<div class="empty-title">No matching links</div>' +
          '<div class="empty-desc">Try adjusting your search query, tag, or status filter.</div>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="resetFiltersBtn" style="margin-top:14px;">Reset Filters</button>' +
        '</div>';
      var resetFiltersBtn = document.getElementById('resetFiltersBtn');
      if (resetFiltersBtn) {
        resetFiltersBtn.addEventListener('click', function() {
          searchInput.value = '';
          currentSearch = '';
          currentFilter = 'all';
          currentTag = '';
          currentWorkspace = '';
          currentCampaign = '';
          if (workspaceFilterSelect) workspaceFilterSelect.value = '';
          if (campaignFilterSelect) campaignFilterSelect.value = '';
          syncSearchUI();
          var fBtns = statusFilterGroup.querySelectorAll('[data-filter]');
          for (var j = 0; j < fBtns.length; j++) {
            fBtns[j].setAttribute('aria-pressed', fBtns[j].getAttribute('data-filter') === 'all' ? 'true' : 'false');
          }
          renderLinksView();
        });
      }
      return;
    }

    if (isMobileMq.matches) {
      linksContainer.innerHTML = '<div class="mobile-list">' + filtered.map(function(u) {
        var slugEsc = escapeHtml(u.slug);
        var urlEsc = escapeHtml(u.originalUrl);
        var checkedAttr = selectedSlugs.has(u.slug) ? ' checked' : '';
        var labelHtml = u.label ? '<div class="link-label-line" style="max-width:none;">' + escapeHtml(u.label) + '</div>' : '';
        var rowCls = justCreatedSlug === u.slug ? ' row-highlight' : '';
        var lastRel = u.lastClicked ? ' · Active ' + fmtRelative(u.lastClicked) : '';

        return '<article class="mobile-item' + rowCls + '">' +
          '<div class="mobile-item-head">' +
            '<div class="mobile-item-left">' +
              '<input type="checkbox" class="row-check" data-select-slug="' + slugEsc + '" aria-label="Select /' + slugEsc + '"' + checkedAttr + '>' +
              '<a class="slug-link" href="/' + slugEsc + '" target="_blank" rel="noopener noreferrer">/' + slugEsc + ' ' + ICONS.external + '</a>' +
            '</div>' +
            buildStatusBadge(u) +
          '</div>' +
          labelHtml +
          '<div class="mobile-dest" title="' + urlEsc + '">' + urlEsc + '</div>' +
          buildMetaChips(u) +
          '<div class="mobile-meta">' +
            '<span class="tabular"><strong>' + (u.clicks || 0).toLocaleString() + '</strong>' + (u.maxClicks ? ' / ' + u.maxClicks : '') + ' clicks' + lastRel + '</span>' +
            '<span>Created ' + fmtDate(u.createdAt) + (u.expiresAt ? ' · Exp ' + fmtDate(u.expiresAt) : '') + '</span>' +
          '</div>' +
          '<div class="mobile-actions">' +
            '<button type="button" class="btn btn-secondary" data-action="copy" data-slug="' + slugEsc + '" aria-label="Copy link /' + slugEsc + '">' + ICONS.copy + '<span>Copy</span></button>' +
            '<button type="button" class="btn btn-secondary" data-action="analytics" data-slug="' + slugEsc + '" aria-label="Analytics for /' + slugEsc + '">' + ICONS.chart + '<span>Stats</span></button>' +
            '<button type="button" class="btn btn-secondary" data-action="edit" data-slug="' + slugEsc + '" aria-label="Edit /' + slugEsc + '">' + ICONS.pencil + '<span>Edit</span></button>' +
            '<button type="button" class="btn btn-danger" data-action="delete" data-slug="' + slugEsc + '" aria-label="Delete /' + slugEsc + '">' + ICONS.trash + '<span>Del</span></button>' +
          '</div>' +
        '</article>';
      }).join('') + '</div>';
      return;
    }

    var allVisibleSelected = filtered.length > 0 && filtered.every(function(u) { return selectedSlugs.has(u.slug); });
    linksContainer.innerHTML =
      '<div class="table-scroll"><table><thead><tr>' +
        '<th style="width:38px;"><input type="checkbox" id="selectAllCheck" class="row-check" aria-label="Select all visible links"' + (allVisibleSelected ? ' checked' : '') + '></th>' +
        '<th>Short Link</th>' +
        '<th>Destination &amp; Tags</th>' +
        '<th>Clicks</th>' +
        '<th>Status</th>' +
        '<th>Created</th>' +
        '<th style="text-align:right;">Actions</th>' +
      '</tr></thead><tbody>' +
      filtered.map(function(u) {
        var slugEsc = escapeHtml(u.slug);
        var urlEsc = escapeHtml(u.originalUrl);
        var checkedAttr = selectedSlugs.has(u.slug) ? ' checked' : '';
        var labelHtml = u.label ? '<div class="link-label-line" title="' + escapeHtml(u.label) + '">' + escapeHtml(u.label) + '</div>' : '';
        var trCls = justCreatedSlug === u.slug ? ' class="row-highlight"' : '';
        var lastClickSub = u.lastClicked ? '<span class="clicks-cell-sub">' + fmtRelative(u.lastClicked) + '</span>' : '';

        return '<tr' + trCls + '>' +
          '<td><input type="checkbox" class="row-check" data-select-slug="' + slugEsc + '" aria-label="Select /' + slugEsc + '"' + checkedAttr + '></td>' +
          '<td><a class="slug-link" href="/' + slugEsc + '" target="_blank" rel="noopener noreferrer">/' + slugEsc + ' ' + ICONS.external + '</a></td>' +
          '<td>' + labelHtml + '<div class="dest-text" title="' + urlEsc + '">' + urlEsc + '</div>' + buildMetaChips(u) + '</td>' +
          '<td><span class="clicks-num tabular">' + (u.clicks || 0).toLocaleString() + '</span>' + (u.maxClicks ? '<span style="color:var(--text-muted);font-size:0.74rem;"> / ' + u.maxClicks + '</span>' : '') + lastClickSub + '</td>' +
          '<td>' + buildStatusBadge(u) + '</td>' +
          '<td><span class="tabular" style="color:var(--text-muted);font-size:0.8rem;white-space:nowrap;">' + fmtDate(u.createdAt) + '</span></td>' +
          '<td><div class="row-actions">' +
            '<button type="button" class="btn btn-secondary btn-icon" data-action="copy" data-slug="' + slugEsc + '" title="Copy short URL" aria-label="Copy short URL /' + slugEsc + '">' + ICONS.copy + '</button>' +
            '<button type="button" class="btn btn-secondary btn-icon" data-action="analytics" data-slug="' + slugEsc + '" title="Inspect analytics & QR" aria-label="Inspect analytics for /' + slugEsc + '">' + ICONS.chart + '</button>' +
            '<button type="button" class="btn btn-secondary btn-icon" data-action="qr" data-slug="' + slugEsc + '" title="Branded QR Studio" aria-label="Branded QR Studio for /' + slugEsc + '">' + ICONS.qr + '</button>' +
            '<button type="button" class="btn btn-secondary btn-icon" data-action="edit" data-slug="' + slugEsc + '" title="Edit link settings" aria-label="Edit link /' + slugEsc + '">' + ICONS.pencil + '</button>' +
            '<button type="button" class="btn btn-danger btn-icon" data-action="delete" data-slug="' + slugEsc + '" title="Delete link" aria-label="Delete /' + slugEsc + '">' + ICONS.trash + '</button>' +
          '</div></td>' +
        '</tr>';
      }).join('') +
      '</tbody></table></div>';
  }

  // ── Event Delegation for Table, Checkboxes & Mobile Actions ──
  linksContainer.addEventListener('change', function(e) {
    var cb = e.target;
    if (cb.id === 'selectAllCheck') {
      var visible = getProcessedLinks();
      for (var i = 0; i < visible.length; i++) {
        if (cb.checked) selectedSlugs.add(visible[i].slug);
        else selectedSlugs.delete(visible[i].slug);
      }
      var rowCbs = linksContainer.querySelectorAll('[data-select-slug]');
      for (var j = 0; j < rowCbs.length; j++) rowCbs[j].checked = cb.checked;
      bulkConfirming = false;
      syncBulkBar();
      return;
    }
    var selSlug = cb.getAttribute('data-select-slug');
    if (selSlug !== null) {
      if (cb.checked) selectedSlugs.add(selSlug);
      else selectedSlugs.delete(selSlug);
      bulkConfirming = false;
      syncBulkBar();
      var selectAll = document.getElementById('selectAllCheck');
      if (selectAll) {
        var vis = getProcessedLinks();
        selectAll.checked = vis.length > 0 && vis.every(function(u) { return selectedSlugs.has(u.slug); });
      }
    }
  });

  linksContainer.addEventListener('click', async function(e) {
    var btn = e.target.closest('[data-action]');
    if (!btn) return;
    var action = btn.getAttribute('data-action');
    var slug = btn.getAttribute('data-slug');
    if (!slug) return;

    if (action === 'copy') {
      var full = window.location.origin + '/' + slug;
      await copyText(full);
      var origHtml = btn.innerHTML;
      btn.innerHTML = ICONS.check + (isMobileMq.matches ? '<span>Copied</span>' : '');
      showToast('Copied ' + full, 'success');
      setTimeout(function() { btn.innerHTML = origHtml; }, 1400);
      return;
    }

    if (action === 'qr') {
      var qrShortUrl = window.location.origin + '/' + slug;
      lastTriggerEl = btn;
      openBrandedQrModal(slug, qrShortUrl);
      return;
    }

    if (action === 'analytics' || action === 'edit' || action === 'delete') {
      lastTriggerEl = btn;
      openInspectorModal(slug, action === 'edit' ? 'edit' : (action === 'delete' ? 'delete' : 'view'));
    }
  });

  // ── Tag Filter & Bulk Actions ──
  tagFilterBar.addEventListener('click', function(e) {
    var btn = e.target.closest('[data-tag]');
    if (!btn) return;
    currentTag = btn.getAttribute('data-tag') || '';
    renderLinksView();
  });

  selectExpiredBtn.addEventListener('click', function() {
    selectedSlugs.clear();
    for (var i = 0; i < urls.length; i++) {
      if (isLinkInactive(urls[i])) selectedSlugs.add(urls[i].slug);
    }
    bulkConfirming = false;
    renderLinksView();
  });

  bulkClearBtn.addEventListener('click', function() {
    selectedSlugs.clear();
    bulkConfirming = false;
    renderLinksView();
  });

  bulkDeleteBtn.addEventListener('click', function() {
    bulkConfirming = true;
    syncBulkBar();
  });

  bulkCancelDelBtn.addEventListener('click', function() {
    bulkConfirming = false;
    syncBulkBar();
  });

  bulkConfirmDelBtn.addEventListener('click', async function() {
    var slugsToDel = Array.from(selectedSlugs);
    if (!slugsToDel.length) return;
    bulkConfirmDelBtn.disabled = true;
    bulkConfirmDelBtn.textContent = 'Deleting…';
    try {
      var deletedTotal = 0;
      for (var i = 0; i < slugsToDel.length; i += 40) {
        var chunk = slugsToDel.slice(i, i + 40);
        var res = await api('/api/bulk-delete', {
          method: 'POST',
          body: JSON.stringify({ slugs: chunk })
        });
        deletedTotal += res.count || chunk.length;
      }
      var delSet = new Set(slugsToDel);
      urls = urls.filter(function(u) { return !delSet.has(u.slug); });
      selectedSlugs.clear();
      bulkConfirming = false;
      renderLinksView();
      checkDuplicateHint();
      showToast('Deleted ' + deletedTotal + ' links', 'success');
    } catch (err) {
      showToast('Bulk delete failed: ' + err.message, 'error');
    } finally {
      bulkConfirmDelBtn.disabled = false;
      bulkConfirmDelBtn.textContent = 'Confirm Delete';
    }
  });

  function downloadLinksJson(linkList, prefixName) {
    var payload = {
      exportedAt: new Date().toISOString(),
      version: 3,
      count: linkList.length,
      links: linkList.map(function(u) {
        return {
          slug: u.slug,
          originalUrl: u.originalUrl,
          createdAt: u.createdAt,
          expiresAt: u.expiresAt,
          clicks: u.clicks || 0,
          botClicks: u.botClicks || 0,
          label: u.label || null,
          tags: u.tags || [],
          maxClicks: u.maxClicks || null,
          publicStats: !!u.publicStats
        };
      })
    };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8;' });
    triggerBlobDownload(blob, prefixName + '-' + new Date().toISOString().slice(0, 10) + '.json');
  }

  bulkExportBtn.addEventListener('click', function() {
    var chosen = urls.filter(function(u) { return selectedSlugs.has(u.slug); });
    if (!chosen.length) return;
    downloadLinksJson(chosen, 'tinylink-selected');
    showToast('Exported ' + chosen.length + ' links to JSON', 'success');
  });

  // ── Search, Filter & Sort Listeners ──
  function syncSearchUI() {
    var hasVal = searchInput.value.length > 0;
    clearSearchBtn.hidden = !hasVal;
    searchKbd.hidden = hasVal || document.activeElement === searchInput;
  }

  searchInput.addEventListener('input', function() {
    currentSearch = searchInput.value;
    syncSearchUI();
    renderLinksView();
  });
  searchInput.addEventListener('focus', syncSearchUI);
  searchInput.addEventListener('blur', syncSearchUI);

  clearSearchBtn.addEventListener('click', function() {
    searchInput.value = '';
    currentSearch = '';
    syncSearchUI();
    renderLinksView();
    searchInput.focus();
  });

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && toolsMenu && !toolsMenu.hidden) {
      closeToolsMenu();
      if (toolsMenuBtn) toolsMenuBtn.focus();
      return;
    }
    if (e.key === 'Escape' && backupMenu && !backupMenu.hidden) {
      closeBackupMenu();
      backupMenuBtn.focus();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!modal.hidden || !authVault.hidden) return;
    var tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === '/') {
      e.preventDefault();
      searchInput.focus();
    } else if (e.key === 'n') {
      e.preventDefault();
      urlInput.focus();
    } else if (e.key === '?') {
      e.preventDefault();
      lastTriggerEl = toolsMenuBtn || shortcutsBtn;
      openShortcutsModal();
    }
  });

  function applyFilterUI(nextFilter) {
    currentFilter = nextFilter;
    var btns = statusFilterGroup.querySelectorAll('[data-filter]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-filter') === nextFilter ? 'true' : 'false');
    }
  }

  statsRow.addEventListener('click', function(e) {
    var card = e.target.closest('[data-kpi-action]');
    if (!card) return;
    var act = card.getAttribute('data-kpi-action');
    if (act === 'clicks') {
      currentSort = currentSort === 'clicks' ? 'newest' : 'clicks';
      sortSelect.value = currentSort;
    } else if (act === 'all' || act === 'active' || act === 'expired') {
      applyFilterUI(act);
    }
    renderLinksView();
  });

  statusFilterGroup.addEventListener('click', function(e) {
    var btn = e.target.closest('[data-filter]');
    if (!btn) return;
    applyFilterUI(btn.getAttribute('data-filter'));
    renderLinksView();
  });

  if (sentinelScanBtn) {
    sentinelScanBtn.addEventListener('click', async function() {
      sentinelScanBtn.disabled = true;
      var origHtml = sentinelScanBtn.innerHTML;
      sentinelScanBtn.innerHTML = ICONS.refresh + '<span>Scanning…</span>';
      try {
        var res = await api('/api/sentinel/scan', { method: 'POST' });
        showToast('Sentinel scan: ' + res.scanned + ' scanned, ' + res.broken + ' broken, ' + res.recovered + ' recovered', res.broken > 0 ? 'warning' : 'success');
        await loadLinks();
      } catch (err) {
        showToast('Sentinel scan failed: ' + err.message, 'error');
      } finally {
        sentinelScanBtn.disabled = false;
        sentinelScanBtn.innerHTML = origHtml;
      }
    });
  }

  sortSelect.addEventListener('change', function() {
    currentSort = sortSelect.value;
    renderLinksView();
  });

  function closeToolsMenu() {
    if (!toolsMenu || !toolsMenuBtn) return;
    toolsMenu.hidden = true;
    toolsMenuBtn.setAttribute('aria-expanded', 'false');
  }

  function closeBackupMenu() {
    if (!backupMenu || !backupMenuBtn) return;
    backupMenu.hidden = true;
    backupMenuBtn.setAttribute('aria-expanded', 'false');
  }

  if (toolsMenuBtn && toolsMenu) {
    toolsMenuBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      closeBackupMenu();
      var nextOpen = toolsMenu.hidden;
      toolsMenu.hidden = !nextOpen;
      toolsMenuBtn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
    });
    document.addEventListener('click', function(e) {
      if (!toolsMenu.hidden && !toolsMenu.contains(e.target) && !toolsMenuBtn.contains(e.target)) {
        closeToolsMenu();
      }
    });
  }

  if (backupMenuBtn && backupMenu) {
    backupMenuBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      closeToolsMenu();
      var nextOpen = backupMenu.hidden;
      backupMenu.hidden = !nextOpen;
      backupMenuBtn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
    });
    document.addEventListener('click', function(e) {
      if (!backupMenu.hidden && !backupMenu.contains(e.target) && !backupMenuBtn.contains(e.target)) {
        closeBackupMenu();
      }
    });
  }

  isMobileMq.addEventListener('change', renderLinksView);

  // ── CSV Export, JSON Export & JSON Import ──
  exportBtn.addEventListener('click', function() {
    closeBackupMenu();
    if (!urls.length) return showToast('No links to export', 'error');
    var header = ['Slug', 'Original URL', 'Short URL', 'Label', 'Tags', 'Clicks', 'Max Clicks', 'Created At', 'Expires At', 'Status'];
    var rows = urls.map(function(u) {
      var st = isLinkExhausted(u) ? 'Exhausted' : (isLinkExpired(u) ? 'Expired' : (u.isPending ? 'Scheduled' : 'Active'));
      return [
        csvSafeCell(u.slug),
        csvSafeCell(u.originalUrl),
        csvSafeCell(window.location.origin + '/' + u.slug),
        csvSafeCell(u.label || ''),
        csvSafeCell((u.tags || []).join(',')),
        u.clicks || 0,
        u.maxClicks || '',
        csvSafeCell(u.createdAt || ''),
        csvSafeCell(u.expiresAt || ''),
        csvSafeCell(st)
      ].join(',');
    });
    var csv = [header.join(',')].concat(rows).join('\\n');
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    triggerBlobDownload(blob, 'tinylink-export-' + new Date().toISOString().slice(0, 10) + '.csv');
    showToast('Exported ' + urls.length + ' links to CSV', 'success');
  });

  exportJsonBtn.addEventListener('click', function() {
    closeBackupMenu();
    if (!urls.length) return showToast('No links to export', 'error');
    downloadLinksJson(urls, 'tinylink-backup');
    showToast('Exported ' + urls.length + ' links to JSON backup', 'success');
  });

  importJsonBtn.addEventListener('click', function() {
    closeBackupMenu();
    lastTriggerEl = importJsonBtn;
    importFileInput.value = '';
    importFileInput.click();
  });

  function openImportModal(parsedLinks, filename) {
    modalLabel.textContent = 'Import Backup';
    modalSlug.textContent = filename || 'backup.json';
    modalSlug.hidden = false;
    modalBody.innerHTML =
      '<div class="tool-card">' +
        '<div class="tool-title">Ready to import ' + parsedLinks.length + (parsedLinks.length === 1 ? ' link' : ' links') + '</div>' +
        '<p class="tool-desc">Choose how TinyLink should handle slugs that already exist in your KV store. Links with invalid URLs or reserved paths are skipped automatically.</p>' +
        '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:4px;">' +
          '<label for="importModeSelect" style="font-size:0.82rem;color:var(--text-muted);">Conflict policy:</label>' +
          '<select id="importModeSelect" class="sort-select" style="flex:1;min-height:38px;">' +
            '<option value="skip">Skip existing slugs (safe default)</option>' +
            '<option value="overwrite">Overwrite matching slugs</option>' +
          '</select>' +
        '</div>' +
      '</div>' +
      '<div class="alert-box" id="importErrBox" role="alert" hidden><span id="importErrText"></span></div>' +
      '<div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;">' +
        '<button type="button" class="btn btn-secondary" id="cancelImportBtn">Cancel</button>' +
        '<button type="button" class="btn btn-primary" id="runImportBtn">Import ' + parsedLinks.length + ' Links</button>' +
      '</div>';

    openModalElement();

    document.getElementById('cancelImportBtn').addEventListener('click', closeModalElement);
    var runBtn = document.getElementById('runImportBtn');
    runBtn.addEventListener('click', async function() {
      var mode = document.getElementById('importModeSelect').value;
      var errBox = document.getElementById('importErrBox');
      var errText = document.getElementById('importErrText');
      errBox.hidden = true;
      runBtn.disabled = true;

      var totalImported = 0;
      var totalSkipped = 0;
      var totalErrors = [];

      try {
        for (var i = 0; i < parsedLinks.length; i += 15) {
          runBtn.textContent = 'Importing ' + Math.min(i + 15, parsedLinks.length) + ' / ' + parsedLinks.length + '…';
          var batch = parsedLinks.slice(i, i + 15);
          var res = await api('/api/import', {
            method: 'POST',
            body: JSON.stringify({ links: batch, mode: mode })
          });
          totalImported += res.imported || 0;
          totalSkipped += res.skipped || 0;
          if (res.importedLinks && res.importedLinks.length) {
            for (var j = 0; j < res.importedLinks.length; j++) {
              upsertLinkRecord(res.importedLinks[j]);
            }
          }
          if (res.errors && res.errors.length) totalErrors = totalErrors.concat(res.errors);
        }
        closeModalElement();
        renderLinksView();
        checkDuplicateHint();
        showToast('Imported ' + totalImported + ', skipped ' + totalSkipped + (totalErrors.length ? ', ' + totalErrors.length + ' invalid' : ''), 'success');
      } catch (err) {
        errText.textContent = err.message;
        errBox.hidden = false;
        runBtn.disabled = false;
        runBtn.textContent = 'Import ' + parsedLinks.length + ' Links';
      }
    });
  }

  importFileInput.addEventListener('change', function() {
    var file = importFileInput.files && importFileInput.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function() {
      try {
        var parsed = JSON.parse(String(reader.result || ''));
        var list = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.links) ? parsed.links : null);
        if (!list || !list.length) {
          showToast('JSON file contains no links array', 'error');
          return;
        }
        openImportModal(list, file.name);
      } catch (ex) {
        showToast('Invalid JSON backup file', 'error');
      }
    };
    reader.readAsText(file);
  });

  // ── SVG Timeline Chart Builder ──
  function buildSvgTimeline(timeline) {
    if (!timeline || !timeline.length) {
      return '<div class="svg-chart-wrap" style="text-align:center;color:var(--text-muted);font-size:0.84rem;padding:24px;">No clicks recorded yet.</div>';
    }
    var W = 540, H = 136, padL = 28, padR = 10, padT = 12, padB = 24;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    var maxCount = Math.max.apply(null, timeline.map(function(t) { return t.count; }).concat([1]));
    var step = plotW / timeline.length;
    var barW = Math.max(8, Math.min(34, step * 0.65));

    var gridSvg = [0, 0.5, 1].map(function(ratio) {
      var y = padT + plotH - ratio * plotH;
      var val = Math.round(maxCount * ratio);
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="var(--border)" stroke-dasharray="3 3" stroke-width="1"/>' +
        '<text x="' + (padL - 6) + '" y="' + (y + 3).toFixed(1) + '" text-anchor="end" fill="var(--text-muted)" font-size="10" font-family="Fira Code, monospace">' + val + '</text>';
    }).join('');

    var barsSvg = timeline.map(function(t, idx) {
      var h = Math.max(4, (t.count / maxCount) * plotH);
      var x = padL + idx * step + (step - barW) / 2;
      var y = padT + plotH - h;
      var labelEsc = escapeHtml(t.label);
      var labelFull = labelEsc + ': ' + t.count + (t.count === 1 ? ' click' : ' clicks');
      return '<g class="chart-bar-group" tabindex="0" role="listitem" aria-label="' + labelFull + '" data-chart-label="' + labelFull + '">' +
        '<rect class="chart-focus-ring" x="' + (x - 2).toFixed(1) + '" y="' + (y - 2).toFixed(1) + '" width="' + (barW + 4).toFixed(1) + '" height="' + (h + 4).toFixed(1) + '" rx="5"/>' +
        '<rect class="chart-bar-rect" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="4"/>' +
        '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle" fill="var(--text-muted)" font-size="10" font-family="Fira Code, monospace">' + labelEsc + '</text>' +
      '</g>';
    }).join('');

    return '<div class="svg-chart-wrap">' +
      '<svg class="svg-chart" viewBox="0 0 ' + W + ' ' + H + '" role="list" aria-label="Click timeline bar chart">' +
        gridSvg + barsSvg +
      '</svg>' +
    '</div>';
  }

  function buildWorldHeatmapHtml(countries) {
    var entries = Object.entries(countries || {}).sort(function(a, b) { return b[1] - a[1]; });
    var total = entries.reduce(function(acc, curr) { return acc + curr[1]; }, 0);
    if (!entries.length || total === 0) {
      return '<div style="padding:20px;text-align:center;color:var(--text-muted);font-size:0.84rem;background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius-sm);">No geographic visitor data recorded yet.</div>';
    }

    var maxClicks = entries[0][1];
    var regionsSvg =
      '<svg viewBox="0 0 540 140" width="100%" height="140" style="display:block;border-radius:var(--radius-sm);background:var(--surface-2);border:1px solid var(--border);" aria-label="World visitor distribution map">' +
        '<rect width="540" height="140" fill="transparent"/>' +
        '<path d="M40,30 Q60,15 110,25 Q130,40 100,70 Q70,75 50,55 Z" fill="color-mix(in srgb, var(--accent) 20%, var(--surface-3))" stroke="var(--border)" stroke-width="1"/>' +
        '<path d="M95,80 Q120,85 110,120 Q95,130 85,100 Z" fill="color-mix(in srgb, var(--accent) 18%, var(--surface-3))" stroke="var(--border)" stroke-width="1"/>' +
        '<path d="M190,25 Q240,20 250,50 Q220,60 185,45 Z" fill="color-mix(in srgb, var(--accent) 25%, var(--surface-3))" stroke="var(--border)" stroke-width="1"/>' +
        '<path d="M195,65 Q245,65 240,110 Q210,120 185,85 Z" fill="color-mix(in srgb, var(--accent) 18%, var(--surface-3))" stroke="var(--border)" stroke-width="1"/>' +
        '<path d="M260,25 Q370,15 390,65 Q330,85 270,55 Z" fill="color-mix(in srgb, var(--accent) 30%, var(--surface-3))" stroke="var(--border)" stroke-width="1"/>' +
        '<path d="M340,95 Q385,90 380,125 Q335,125 330,105 Z" fill="color-mix(in srgb, var(--accent) 22%, var(--surface-3))" stroke="var(--border)" stroke-width="1"/>' +
        entries.slice(0, 6).map(function(item, idx) {
          var code = item[0].toUpperCase();
          var cnt = item[1];
          var pct = Math.round((cnt / total) * 100);
          var x = 70 + (idx % 3) * 160 + (idx > 2 ? 30 : 0);
          var y = idx < 3 ? 45 : 95;
          var r = Math.min(22, Math.max(12, Math.round((cnt / maxClicks) * 20)));
          return '<g transform="translate(' + x + ',' + y + ')">' +
            '<circle r="' + r + '" fill="var(--accent)" opacity="0.3"/>' +
            '<circle r="' + Math.max(8, r - 4) + '" fill="var(--accent)" opacity="0.85"/>' +
            '<text text-anchor="middle" dy="4" fill="#052E16" font-size="10" font-weight="700" font-family="IBM Plex Sans, sans-serif">' + escapeHtml(code) + '</text>' +
            '<text text-anchor="middle" dy="24" fill="var(--text-muted)" font-size="9" font-family="Fira Code, monospace">' + cnt + ' (' + pct + '%)</text>' +
          '</g>';
        }).join('') +
      '</svg>';

    var pillsHtml =
      '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">' +
        entries.slice(0, 8).map(function(item) {
          var pct = Math.round((item[1] / total) * 100);
          return '<div style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;background:var(--surface-2);border:1px solid var(--border);border-radius:100px;font-size:0.78rem;">' +
            '<span style="font-weight:700;color:var(--text);">' + escapeHtml(item[0].toUpperCase()) + '</span>' +
            '<span style="color:var(--accent);font-family:Fira Code, monospace;">' + item[1] + '</span>' +
            '<span style="color:var(--text-muted);font-size:0.72rem;">(' + pct + '%)</span>' +
          '</div>';
        }).join('') +
      '</div>';

    return regionsSvg + pillsHtml;
  }

  function buildGoalsScorecardHtml(goals, totalClicks, slug) {
    var entries = Object.entries(goals || {});
    if (!entries.length) {
      return '<div style="padding:14px;background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius-sm);font-size:0.8rem;color:var(--text-muted);">' +
        '<span>No conversion goals recorded yet. Trigger post-click goals on your destination page with:</span>' +
        '<pre style="margin-top:8px;padding:8px 10px;background:var(--bg);border-radius:6px;overflow-x:auto;font-size:0.74rem;color:var(--link);font-family:Fira Code, monospace;">fetch("/api/goals/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug: "' + escapeHtml(slug) + '", goal: "signup" }) });</pre>' +
      '</div>';
    }

    return '<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(140px, 1fr));gap:10px;">' +
      entries.map(function(item) {
        var gName = item[0];
        var count = item[1];
        var convRate = totalClicks > 0 ? ((count / totalClicks) * 100).toFixed(1) + '%' : '0%';
        return '<div style="padding:10px 12px;background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius-sm);">' +
          '<div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;color:var(--text-muted);">' + escapeHtml(gName) + '</div>' +
          '<div style="display:flex;align-items:baseline;gap:6px;margin-top:4px;">' +
            '<span class="tabular" style="font-size:1.15rem;font-weight:700;color:var(--accent);">' + count + '</span>' +
            '<span style="font-size:0.74rem;color:var(--text-muted);">conversions</span>' +
          '</div>' +
          '<div style="font-size:0.74rem;margin-top:2px;color:var(--link);font-weight:600;">' + convRate + ' conv. rate</div>' +
        '</div>';
      }).join('') +
    '</div>';
  }

  // ── Accessible Modal Control ──
  function openModalElement() {
    modal.hidden = false;
    modal.classList.add('open');
    modalClose.focus();
  }

  function closeModalElement() {
    if (activeEventSource) {
      try { activeEventSource.close(); } catch (e) {}
      activeEventSource = null;
    }
    modal.classList.remove('open');
    modalDialog.classList.remove('wide');
    modal.hidden = true;
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
      lastTriggerEl = null;
    }
  }

  modalClose.addEventListener('click', closeModalElement);
  modal.addEventListener('click', function(e) {
    if (e.target === modal) closeModalElement();
  });
  document.addEventListener('keydown', function(e) {
    if (!modal.hidden && e.key === 'Escape') {
      e.preventDefault();
      closeModalElement();
    }
    if (!modal.hidden && e.key === 'Tab') {
      var focusables = modalDialog.querySelectorAll('button:not([disabled]):not([hidden]), a[href]:not([hidden]), input:not([disabled]):not([hidden]), select:not([disabled]):not([hidden]), [tabindex]:not([tabindex="-1"])');
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // ── Personal Shortcuts & Tools Modal ──
  function openShortcutsModal() {
    var origin = window.location.origin;
    var bmCode = "javascript:void(window.open('" + origin + "/?url='+encodeURIComponent(location.href),'_blank'))";
    var searchTemplate = origin + '/?url=%s';
    var psCmd = 'Invoke-RestMethod -Method Post -Uri "' + origin + '/api/shorten" -Headers @{"X-Auth-Token"="<YOUR_ADMIN_TOKEN>"} -ContentType "application/json" -Body (@{url="https://example.com"}|ConvertTo-Json)';

    modalLabel.textContent = 'Personal Shortcuts';
    modalSlug.textContent = window.location.host;
    modalSlug.hidden = false;

    modalBody.innerHTML =
      '<div class="tool-card">' +
        '<div class="tool-head">' +
          '<span class="tool-title">1. One-Click Browser Bookmarklet</span>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<a id="bookmarkletDragLink" class="btn btn-primary btn-sm" title="Drag this button to your bookmarks bar">Shorten with TinyLink</a>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="copyBookmarkletBtn">' + ICONS.copy + '<span>Copy Code</span></button>' +
          '</div>' +
        '</div>' +
        '<p class="tool-desc">Drag the green button onto your browser bookmarks bar (or copy the code below as a bookmark URL) to pre-fill any open webpage into TinyLink in one click.</p>' +
        '<div class="code-snippet" id="bmSnippet"></div>' +
      '</div>' +

      '<div class="tool-card">' +
        '<div class="tool-head">' +
          '<span class="tool-title">2. Chrome / Edge Address Bar Shortcut</span>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="copyOmniboxBtn">' + ICONS.copy + '<span>Copy URL</span></button>' +
        '</div>' +
        '<p class="tool-desc">In Chrome Settings → Search engine → Site search → Add shortcut <strong>tl</strong> with this URL pattern. Type <strong>tl</strong> + Tab and paste any URL in your address bar:</p>' +
        '<div class="code-snippet">' + escapeHtml(searchTemplate) + '</div>' +
      '</div>' +

      '<div class="tool-card">' +
        '<div class="tool-title">3. Android &amp; iOS Share Sheet (PWA)</div>' +
        '<p class="tool-desc">Open this page in Chrome on Android and tap <strong>Install app</strong> (or Add to Home screen). TinyLink registers as a system <strong>Share Target</strong> so you can shorten links straight from YouTube, Reddit, or mobile browsers. On iOS Safari, tap <strong>Share → Add to Home Screen</strong>.</p>' +
      '</div>' +

      '<div class="tool-card">' +
        '<div class="tool-head">' +
          '<span class="tool-title">4. Windows PowerShell Quick Shorten</span>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="copyPsBtn">' + ICONS.copy + '<span>Copy Command</span></button>' +
        '</div>' +
        '<div class="code-snippet">' + escapeHtml(psCmd) + '</div>' +
      '</div>';

    var bmDrag = document.getElementById('bookmarkletDragLink');
    bmDrag.setAttribute('href', bmCode);
    document.getElementById('bmSnippet').textContent = bmCode;

    bmDrag.addEventListener('click', function(ev) {
      ev.preventDefault();
      copyText(bmCode);
      showToast('Drag to bookmarks bar — code also copied!', 'success');
    });
    document.getElementById('copyBookmarkletBtn').addEventListener('click', async function() {
      await copyText(bmCode);
      showToast('Bookmarklet code copied', 'success');
    });
    document.getElementById('copyOmniboxBtn').addEventListener('click', async function() {
      await copyText(searchTemplate);
      showToast('Omnibox search URL copied', 'success');
    });
    document.getElementById('copyPsBtn').addEventListener('click', async function() {
      await copyText(psCmd);
      showToast('PowerShell command copied', 'success');
    });

    openModalElement();
  }

  shortcutsBtn.addEventListener('click', function() {
    closeToolsMenu();
    lastTriggerEl = toolsMenuBtn || shortcutsBtn;
    openShortcutsModal();
  });

  // ── Custom Domain Multi-Tenancy Manager & Guide Modal (US-014) ──
  async function openDomainsModal() {
    modalLabel.textContent = 'Custom Domains & Multi-Tenancy';
    modalSlug.textContent = 'Branded Domains & Custom 404s';
    modalSlug.hidden = false;

    modalBody.innerHTML =
      '<div style="text-align:center;padding:24px;color:var(--text-muted);">' +
        'Loading custom domains...' +
      '</div>';
    openModalElement();

    var domains = [];
    try {
      var res = await fetchWithAuth('/api/domains');
      if (res.ok) {
        var data = await res.json();
        domains = data.domains || [];
      }
    } catch {}

    var domainsListHtml = '';
    if (domains.length === 0) {
      domainsListHtml = '<div style="padding:16px;text-align:center;color:var(--text-muted);font-size:0.85rem;">No custom domains connected yet. Connect your personal brand or agency domain below.</div>';
    } else {
      domainsListHtml = '<div class="table-wrap" style="margin-top:10px;"><table class="links-table"><thead><tr>' +
        '<th>Domain</th><th>DNS Status</th><th>Root Redirect</th><th>Custom 404</th><th>Actions</th>' +
        '</tr></thead><tbody>' +
        domains.map(function(d) {
          var dnsBadge = d.dnsVerified
            ? '<span class="badge" style="background:rgba(34,197,94,0.15);color:var(--accent);font-size:0.75rem;">Verified (' + escapeHtml(d.dnsRecordType || 'DNS') + ')</span>' +
              (d.dnsTarget ? '<div class="mono" style="font-size:0.7rem;color:var(--text-muted);margin-top:3px;">&rarr; ' + escapeHtml(d.dnsTarget) + '</div>' : '')
            : '<span class="badge" style="background:rgba(245,158,11,0.15);color:var(--warning);font-size:0.75rem;">Unverified</span>';
          return '<tr>' +
            '<td class="mono" style="font-weight:600;color:var(--link);">' + escapeHtml(d.domain) + '</td>' +
            '<td>' + dnsBadge + '</td>' +
            '<td style="font-size:0.8rem;color:var(--text-muted);">' + (d.rootRedirect ? escapeHtml(d.rootRedirect) : '<span style="opacity:0.6;">Dashboard</span>') + '</td>' +
            '<td style="font-size:0.8rem;color:var(--text-muted);">' + (d.custom404Html ? '<span style="color:var(--accent);">Configured</span>' : '<span style="opacity:0.6;">Default</span>') + '</td>' +
            '<td style="display:flex;gap:6px;flex-wrap:wrap;">' +
              '<button type="button" class="btn btn-secondary btn-sm verify-domain-btn" data-domain="' + escapeHtml(d.domain) + '" style="font-size:0.75rem;padding:2px 8px;min-height:30px;">Verify DNS</button>' +
              '<button type="button" class="btn btn-ghost btn-sm delete-domain-btn" data-domain="' + escapeHtml(d.domain) + '" style="color:var(--danger);font-size:0.75rem;padding:2px 8px;min-height:30px;">Disconnect</button>' +
            '</td>' +
            '</tr>';
        }).join('') +
        '</tbody></table></div>';
    }

    modalBody.innerHTML =
      '<div class="tool-card">' +
        '<div class="tool-title">Connected Branded Domains</div>' +
        '<p class="tool-desc">Route multiple custom domains to this single TinyLink engine with isolated root redirects and custom 404 pages.</p>' +
        domainsListHtml +
      '</div>' +

      '<div class="tool-card">' +
        '<div class="tool-title">Connect New Custom Domain</div>' +
        '<form id="addDomainForm" style="display:flex;flex-direction:column;gap:10px;margin-top:8px;">' +
          '<div class="adv-field">' +
            '<label for="newDomainInput">Domain Name</label>' +
            '<input type="text" id="newDomainInput" class="input mono" placeholder="tinylink.devs.li or go.mybrand.com" required>' +
          '</div>' +
          '<div class="adv-field">' +
            '<label for="newDomainRedirect">Root Path Redirect URL (Optional)</label>' +
            '<input type="url" id="newDomainRedirect" class="input" placeholder="https://myportfolio.com (where / redirects)">' +
          '</div>' +
          '<div class="adv-field">' +
            '<label for="newDomain404">Custom 404 HTML (Optional)</label>' +
            '<textarea id="newDomain404" class="input mono" rows="2" placeholder="Custom branded 404 HTML error page"></textarea>' +
          '</div>' +
          '<button type="submit" class="btn btn-primary btn-sm" id="addDomainBtn" style="align-self:flex-start;margin-top:4px;">' +
            ICONS.plus + '<span>Connect Domain</span>' +
          '</button>' +
        '</form>' +
      '</div>' +

      '<div class="tool-card">' +
        '<div class="tool-title">DNS Setup Instructions</div>' +
        '<p class="tool-desc">1. In your DNS provider (e.g. Cloudflare, Namecheap, Route53), add a <strong>CNAME</strong> record pointing your subdomain (e.g. <code>tinylink</code>) to <code>pages.dev</code> or your Worker address.<br>' +
        '2. In Cloudflare Workers &amp; Pages, add the custom domain under <strong>Domains &amp; Routes</strong>.<br>' +
        '3. SSL is automatically provisioned with 100% social deliverability on Instagram, TikTok, and X.</p>' +
      '</div>';

    var addDomainForm = document.getElementById('addDomainForm');
    if (addDomainForm) {
      addDomainForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        var domainVal = document.getElementById('newDomainInput').value.trim();
        var redirectVal = document.getElementById('newDomainRedirect').value.trim();
        var c404Val = document.getElementById('newDomain404').value;
        if (!domainVal) return;

        try {
          var res = await fetchWithAuth('/api/domains', {
            method: 'POST',
            body: JSON.stringify({
              domain: domainVal,
              rootRedirect: redirectVal || null,
              custom404Html: c404Val || null
            })
          });
          if (res.ok) {
            showToast('Custom domain connected successfully', 'success');
            openDomainsModal();
          } else {
            var errData = await res.json();
            showToast(errData.error || 'Failed to connect domain', 'error');
          }
        } catch {
          showToast('Network error connecting domain', 'error');
        }
      });
    }

    var verifyBtns = modalBody.querySelectorAll('.verify-domain-btn');
    verifyBtns.forEach(function(btn) {
      btn.addEventListener('click', async function() {
        var domainToVerify = btn.getAttribute('data-domain');
        if (!domainToVerify) return;
        btn.disabled = true;
        btn.textContent = 'Checking...';
        try {
          var res = await fetchWithAuth('/api/domains/' + encodeURIComponent(domainToVerify) + '/verify', {
            method: 'POST'
          });
          if (res.ok) {
            var vData = await res.json();
            showToast(vData.verified ? 'DNS verified (' + (vData.domain.dnsRecordType || 'DNS') + ')' : 'No DNS record found yet', vData.verified ? 'success' : 'error');
            openDomainsModal();
          } else {
            showToast('DNS verification failed', 'error');
            btn.disabled = false;
            btn.textContent = 'Verify DNS';
          }
        } catch {
          showToast('Network error verifying DNS', 'error');
          btn.disabled = false;
          btn.textContent = 'Verify DNS';
        }
      });
    });

    var delBtns = modalBody.querySelectorAll('.delete-domain-btn');
    delBtns.forEach(function(btn) {
      btn.addEventListener('click', async function() {
        var domainToDel = btn.getAttribute('data-domain');
        if (!domainToDel) return;
        if (!confirm('Disconnect domain ' + domainToDel + '?')) return;

        try {
          var res = await fetchWithAuth('/api/domains/' + encodeURIComponent(domainToDel), {
            method: 'DELETE'
          });
          if (res.ok) {
            showToast('Domain disconnected', 'success');
            openDomainsModal();
          } else {
            showToast('Failed to disconnect domain', 'error');
          }
        } catch {
          showToast('Network error disconnecting domain', 'error');
        }
      });
    });
  }

  // ── Scoped API Keys Management Modal (US-013) ──
  async function openApiKeysModal() {
    modalLabel.textContent = 'Developer Platform & API Keys';
    modalSlug.textContent = 'Scoped Tokens & Rate Limiting';
    modalSlug.hidden = false;

    modalBody.innerHTML =
      '<div style="text-align:center;padding:24px;color:var(--text-muted);">' +
        'Loading API keys...' +
      '</div>';
    openModalElement();

    var keys = [];
    try {
      var res = await fetchWithAuth('/api/keys');
      if (res.ok) {
        var data = await res.json();
        keys = data.keys || [];
      }
    } catch {}

    var keysListHtml = '';
    if (keys.length === 0) {
      keysListHtml = '<div style="padding:16px;text-align:center;color:var(--text-muted);font-size:0.85rem;">No active API keys found. Generate a key below for programmatic integration.</div>';
    } else {
      keysListHtml = '<div class="table-wrap" style="margin-top:10px;"><table class="links-table"><thead><tr>' +
        '<th>Key Name</th><th>Key Prefix</th><th>Scopes</th><th>Rate Limit</th><th>Actions</th>' +
        '</tr></thead><tbody>' +
        keys.map(function(k) {
          var scopesBadges = (k.scopes || []).map(function(s) {
            return '<span class="scope-tag" style="font-size:0.7rem;padding:2px 5px;background:rgba(148,163,184,0.12);border-radius:4px;margin-right:4px;">' + escapeHtml(s) + '</span>';
          }).join('');
          return '<tr>' +
            '<td style="font-weight:600;color:var(--text);">' + escapeHtml(k.name) + '</td>' +
            '<td class="mono" style="font-size:0.82rem;color:var(--link);">' + escapeHtml(k.keyPrefix) + '</td>' +
            '<td>' + scopesBadges + '</td>' +
            '<td style="font-size:0.8rem;color:var(--text-muted);">' + (k.rateLimit || 100) + ' req/m</td>' +
            '<td><button type="button" class="btn btn-ghost btn-sm revoke-key-btn" data-key-id="' + escapeHtml(k.id) + '" style="color:var(--danger);font-size:0.75rem;padding:2px 8px;">Revoke</button></td>' +
            '</tr>';
        }).join('') +
        '</tbody></table></div>';
    }

    modalBody.innerHTML =
      '<div class="tool-card" id="newKeyAlertCard" hidden style="background:rgba(34,197,94,0.08);border:1px solid rgba(34,197,94,0.3);">' +
        '<div class="tool-title" style="color:var(--accent);">New API Key Generated</div>' +
        '<p class="tool-desc" style="color:var(--text);">Make sure to copy your API key now. You will not be able to view it again.</p>' +
        '<div style="display:flex;align-items:center;gap:10px;margin-top:8px;">' +
          '<input type="text" id="plainTokenInput" class="input mono" readonly style="flex:1;background:var(--bg);font-weight:600;color:var(--accent);">' +
          '<button type="button" class="btn btn-primary btn-sm" id="copyTokenBtn">Copy Token</button>' +
        '</div>' +
      '</div>' +

      '<div class="tool-card">' +
        '<div class="tool-title">Generate Scoped API Key</div>' +
        '<form id="createKeyForm" style="display:flex;flex-direction:column;gap:12px;margin-top:8px;">' +
          '<div class="adv-field">' +
            '<label for="newKeyName">Key Name</label>' +
            '<input type="text" id="newKeyName" class="input" placeholder="e.g. CI/CD Deployment, Zapier Integration" required>' +
          '</div>' +
          '<div class="adv-field">' +
            '<label>Permissions &amp; Scopes</label>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px;">' +
              '<label style="display:flex;align-items:center;gap:6px;font-size:0.82rem;cursor:pointer;"><input type="checkbox" id="scopeReadLinks" checked> <span>read:links (View links &amp; lists)</span></label>' +
              '<label style="display:flex;align-items:center;gap:6px;font-size:0.82rem;cursor:pointer;"><input type="checkbox" id="scopeWriteLinks" checked> <span>write:links (Create &amp; edit)</span></label>' +
              '<label style="display:flex;align-items:center;gap:6px;font-size:0.82rem;cursor:pointer;"><input type="checkbox" id="scopeDeleteLinks"> <span>delete:links (Revoke &amp; delete)</span></label>' +
              '<label style="display:flex;align-items:center;gap:6px;font-size:0.82rem;cursor:pointer;"><input type="checkbox" id="scopeReadAnalytics" checked> <span>read:analytics (Stats &amp; streams)</span></label>' +
            '</div>' +
          '</div>' +
          '<div class="adv-field">' +
            '<label for="newKeyRateLimit">Rate Limit (Requests / minute)</label>' +
            '<input type="number" id="newKeyRateLimit" class="input" value="100" min="1" max="10000" style="max-width:200px;">' +
          '</div>' +
          '<button type="submit" class="btn btn-primary btn-sm" id="generateKeyBtn" style="align-self:flex-start;">' +
            ICONS.plus + '<span>Generate Key</span>' +
          '</button>' +
        '</form>' +
      '</div>' +

      '<div class="tool-card">' +
        '<div class="tool-title">Active API Keys</div>' +
        keysListHtml +
      '</div>' +

      '<div class="tool-card">' +
        '<div class="tool-title">Interactive API Playground &amp; OpenAPI Spec</div>' +
        '<p class="tool-desc">Test all TinyLink API endpoints directly in your browser with OpenAPI 3.1 documentation and response inspection.</p>' +
        '<div style="margin-top:10px;">' +
          '<a href="/api/docs" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm" style="text-decoration:none;">' +
            ICONS.external + '<span>Open Interactive API Documentation</span>' +
          '</a>' +
        '</div>' +
      '</div>';

    var createKeyForm = document.getElementById('createKeyForm');
    if (createKeyForm) {
      createKeyForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        var nameVal = document.getElementById('newKeyName').value.trim();
        var rateLimitVal = parseInt(document.getElementById('newKeyRateLimit').value, 10) || 100;
        if (!nameVal) return;

        var scopes = [];
        if (document.getElementById('scopeReadLinks').checked) scopes.push('read:links');
        if (document.getElementById('scopeWriteLinks').checked) scopes.push('write:links');
        if (document.getElementById('scopeDeleteLinks').checked) scopes.push('delete:links');
        if (document.getElementById('scopeReadAnalytics').checked) scopes.push('read:analytics');

        try {
          var res = await fetchWithAuth('/api/keys', {
            method: 'POST',
            body: JSON.stringify({
              name: nameVal,
              scopes: scopes,
              rateLimit: rateLimitVal
            })
          });
          if (res.ok) {
            var data = await res.json();
            showToast('API key generated successfully', 'success');
            await openApiKeysModal();
            var alertCard = document.getElementById('newKeyAlertCard');
            var plainInput = document.getElementById('plainTokenInput');
            if (alertCard && plainInput) {
              alertCard.hidden = false;
              plainInput.value = data.token;
              document.getElementById('copyTokenBtn').addEventListener('click', async function() {
                await copyText(data.token);
                showToast('API key copied to clipboard', 'success');
              });
            }
          } else {
            var errData = await res.json();
            showToast(errData.error || 'Failed to generate API key', 'error');
          }
        } catch {
          showToast('Network error generating API key', 'error');
        }
      });
    }

    var revokeBtns = modalBody.querySelectorAll('.revoke-key-btn');
    revokeBtns.forEach(function(btn) {
      btn.addEventListener('click', async function() {
        var keyId = btn.getAttribute('data-key-id');
        if (!keyId) return;
        if (!confirm('Revoke this API key? Applications using this token will be immediately blocked.')) return;

        try {
          var res = await fetchWithAuth('/api/keys/' + encodeURIComponent(keyId), {
            method: 'DELETE'
          });
          if (res.ok) {
            showToast('API key revoked', 'success');
            openApiKeysModal();
          } else {
            showToast('Failed to revoke API key', 'error');
          }
        } catch {
          showToast('Network error revoking API key', 'error');
        }
      });
    });
  }

  if (domainHelpBtn) {
    domainHelpBtn.addEventListener('click', function() {
      lastTriggerEl = domainHelpBtn;
      openDomainsModal();
    });
  }

  if (apiKeysBtn) {
    apiKeysBtn.addEventListener('click', function() {
      closeToolsMenu();
      lastTriggerEl = toolsMenuBtn || apiKeysBtn;
      openApiKeysModal();
    });
  }

  if (auditLogBtn) {
    auditLogBtn.addEventListener('click', function() {
      closeToolsMenu();
      lastTriggerEl = toolsMenuBtn || auditLogBtn;
      openAuditModal();
    });
  }

  if (liveStreamBtn) {
    liveStreamBtn.addEventListener('click', function() {
      closeToolsMenu();
      lastTriggerEl = toolsMenuBtn || liveStreamBtn;
      openLiveStreamModal();
    });
  }

  if (bulkWorkspaceBtn) {
    bulkWorkspaceBtn.addEventListener('click', function() {
      if (!selectedSlugs.size) return;
      lastTriggerEl = bulkWorkspaceBtn;
      openBatchModal('workspace');
    });
  }

  if (bulkTagBtn) {
    bulkTagBtn.addEventListener('click', function() {
      if (!selectedSlugs.size) return;
      lastTriggerEl = bulkTagBtn;
      openBatchModal('tag');
    });
  }

  function openBatchModal(mode) {
    var count = selectedSlugs.size;
    var isWorkspace = mode === 'workspace';
    modalLabel.textContent = isWorkspace ? 'Move Selected Links to Workspace' : 'Add Tag to Selected Links';
    modalSlug.textContent = count + (count === 1 ? ' link selected' : ' links selected');
    modalSlug.hidden = false;
    modalDialog.classList.remove('wide');

    modalBody.innerHTML =
      '<form id="batchUpdateForm" class="edit-stack" novalidate>' +
        '<div class="alert-box" id="batchUpdateAlert" role="alert" hidden><span id="batchUpdateAlertText"></span></div>' +
        '<div class="adv-field">' +
          '<label for="batchValueInput" class="adv-label">' + (isWorkspace ? 'Target Workspace Name (leave blank to clear)' : 'Tag Name to Add') + '</label>' +
          '<input type="text" id="batchValueInput" class="input-field" placeholder="' + (isWorkspace ? 'e.g. Q4 Launch' : 'e.g. newsletter') + '" autocomplete="off">' +
        '</div>' +
        '<div style="display:flex;justify-content:flex-end;gap:10px;margin-top:8px;">' +
          '<button type="button" class="btn btn-secondary btn-sm" id="batchCancelBtn">Cancel</button>' +
          '<button type="submit" class="btn btn-primary btn-sm" id="batchSubmitBtn">' + (isWorkspace ? 'Apply Workspace' : 'Apply Tag') + '</button>' +
        '</div>' +
      '</form>';

    openModalElement();

    var form = document.getElementById('batchUpdateForm');
    var inputEl = document.getElementById('batchValueInput');
    var cancelBtn = document.getElementById('batchCancelBtn');
    var submitBtn = document.getElementById('batchSubmitBtn');
    var alertBox = document.getElementById('batchUpdateAlert');
    var alertText = document.getElementById('batchUpdateAlertText');

    if (inputEl) inputEl.focus();
    if (cancelBtn) cancelBtn.addEventListener('click', closeModalElement);

    if (form) {
      form.addEventListener('submit', async function(e) {
        e.preventDefault();
        var rawVal = (inputEl ? inputEl.value : '').trim();
        if (!isWorkspace && !rawVal) {
          if (alertText && alertBox) {
            alertText.textContent = 'Please enter a tag name.';
            alertBox.hidden = false;
          }
          return;
        }
        if (submitBtn) submitBtn.disabled = true;
        try {
          var slugsArr = Array.from(selectedSlugs).slice(0, 50);
          var payload = isWorkspace
            ? { slugs: slugsArr, workspace: rawVal || null }
            : { slugs: slugsArr, addTags: [rawVal] };
          var res = await api('/api/links/batch-update', {
            method: 'POST',
            body: JSON.stringify(payload)
          });
          var updatedMap = {};
          var updatedList = res.updated || [];
          for (var i = 0; i < updatedList.length; i++) {
            updatedMap[updatedList[i].slug] = updatedList[i];
          }
          for (var j = 0; j < urls.length; j++) {
            if (updatedMap[urls[j].slug]) {
              urls[j] = updatedMap[urls[j].slug];
            }
          }
          selectedSlugs.clear();
          renderWorkspaceFilterUI();
          renderLinksView();
          closeModalElement();
          showToast('Updated ' + (res.count || slugsArr.length) + ' links', 'success');
        } catch (err) {
          if (alertText && alertBox) {
            alertText.textContent = err.message || 'Batch update failed';
            alertBox.hidden = false;
          }
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    }
  }

  async function openAuditModal() {
    modalLabel.textContent = 'Control Plane Audit Trail';
    modalSlug.textContent = 'D1 & KV Activity Log';
    modalSlug.hidden = false;
    modalDialog.classList.add('wide');

    modalBody.innerHTML =
      '<div class="tool-card">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:12px;">' +
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
            '<label for="auditActionFilter" class="sr-only">Filter audit events by action</label>' +
            '<select id="auditActionFilter" class="sort-select">' +
              '<option value="">All Actions</option>' +
              '<option value="link.create">link.create</option>' +
              '<option value="link.update">link.update</option>' +
              '<option value="link.delete">link.delete</option>' +
              '<option value="link.bulk_delete">link.bulk_delete</option>' +
              '<option value="link.batch_update">link.batch_update</option>' +
              '<option value="apikey.create">apikey.create</option>' +
              '<option value="apikey.delete">apikey.delete</option>' +
              '<option value="domain.create">domain.create</option>' +
              '<option value="domain.verify">domain.verify</option>' +
              '<option value="domain.delete">domain.delete</option>' +
            '</select>' +
            '<label for="auditSearchInput" class="sr-only">Search audit logs</label>' +
            '<input type="search" id="auditSearchInput" class="input-field" placeholder="Search slug, actor, details..." style="width:200px;">' +
            '<button type="button" class="btn btn-secondary btn-sm" id="auditRefreshBtn">Refresh</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="auditExportCsvBtn">Export CSV</button>' +
          '</div>' +
          '<span id="auditBackendBadge" class="badge-pill" style="font-size:0.75rem;">Loading...</span>' +
        '</div>' +
        '<div id="auditTableWrap" style="max-height:380px;overflow-y:auto;border:1px solid var(--border);border-radius:var(--radius-sm);">' +
          '<div style="padding:20px;text-align:center;color:var(--text-muted);">Loading audit events...</div>' +
        '</div>' +
      '</div>';

    openModalElement();

    var filterEl = document.getElementById('auditActionFilter');
    var searchEl = document.getElementById('auditSearchInput');
    var refreshBtn = document.getElementById('auditRefreshBtn');
    var exportCsvBtn = document.getElementById('auditExportCsvBtn');
    var badgeEl = document.getElementById('auditBackendBadge');
    var wrapEl = document.getElementById('auditTableWrap');

    function buildAuditQs(extra) {
      var actionVal = filterEl ? filterEl.value : '';
      var qVal = searchEl ? searchEl.value.trim() : '';
      var qs = '/api/audit?limit=100' +
        (actionVal ? '&action=' + encodeURIComponent(actionVal) : '') +
        (qVal ? '&q=' + encodeURIComponent(qVal) : '');
      return extra ? qs + extra : qs;
    }

    async function fetchAndRenderAudit() {
      if (!wrapEl) return;
      var qs = buildAuditQs('');
      try {
        var res = await api(qs);
        if (badgeEl) badgeEl.textContent = 'Backend: ' + String(res.backend || 'kv').toUpperCase();
        var logs = res.logs || [];
        if (!logs.length) {
          wrapEl.innerHTML = '<div style="padding:24px;text-align:center;color:var(--text-muted);font-size:0.85rem;">No matching control-plane audit events recorded yet.</div>';
          return;
        }
        var rowsHtml = '';
        for (var i = 0; i < logs.length; i++) {
          var row = logs[i];
          rowsHtml +=
            '<tr style="border-bottom:1px solid var(--border-subtle);">' +
              '<td style="padding:8px 10px;font-family:var(--font-mono);color:var(--accent);">' + escapeHtml(row.action || '') + '</td>' +
              '<td style="padding:8px 10px;font-family:var(--font-mono);color:var(--text);">' + escapeHtml(row.target || '') + '</td>' +
              '<td style="padding:8px 10px;color:var(--text-muted);">' + escapeHtml(row.actor || 'admin') + '</td>' +
              '<td style="padding:8px 10px;color:var(--text-muted);max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + escapeHtml(row.details || '-') + '</td>' +
              '<td style="padding:8px 10px;color:var(--text-muted);white-space:nowrap;">' + escapeHtml(fmtDate(row.ts)) + '</td>' +
            '</tr>';
        }
        wrapEl.innerHTML =
          '<table style="width:100%;border-collapse:collapse;font-size:0.8rem;">' +
            '<thead>' +
              '<tr style="background:var(--surface-2);border-bottom:1px solid var(--border);text-align:left;color:var(--text-muted);">' +
                '<th style="padding:8px 10px;">Action</th>' +
                '<th style="padding:8px 10px;">Target</th>' +
                '<th style="padding:8px 10px;">Actor</th>' +
                '<th style="padding:8px 10px;">Details</th>' +
                '<th style="padding:8px 10px;">Timestamp</th>' +
              '</tr>' +
            '</thead>' +
            '<tbody>' + rowsHtml + '</tbody>' +
          '</table>';
      } catch (err) {
        wrapEl.innerHTML = '<div style="padding:20px;text-align:center;color:var(--danger);">Failed to load audit log: ' + escapeHtml(err.message) + '</div>';
      }
    }

    if (filterEl) filterEl.addEventListener('change', fetchAndRenderAudit);
    if (searchEl) searchEl.addEventListener('input', fetchAndRenderAudit);
    if (refreshBtn) refreshBtn.addEventListener('click', fetchAndRenderAudit);
    if (exportCsvBtn) {
      exportCsvBtn.addEventListener('click', async function() {
        try {
          var res = await fetch(buildAuditQs('&format=csv'), { credentials: 'same-origin' });
          if (!res.ok) throw new Error('Export failed (' + res.status + ')');
          var csvBlob = await res.blob();
          var blobUrl = URL.createObjectURL(csvBlob);
          var dl = document.createElement('a');
          dl.href = blobUrl;
          dl.download = 'tinylink-audit.csv';
          document.body.appendChild(dl);
          dl.click();
          dl.remove();
          URL.revokeObjectURL(blobUrl);
          showToast('Exported audit log CSV', 'success');
        } catch (err) {
          showToast('Audit export failed: ' + err.message, 'error');
        }
      });
    }
    await fetchAndRenderAudit();
  }

  function openLiveStreamModal() {
    modalLabel.textContent = 'Real-Time Edge Click Stream';
    modalSlug.textContent = 'Server-Sent Events (SSE)';
    modalSlug.hidden = false;
    modalDialog.classList.add('wide');

    modalBody.innerHTML =
      '<div class="tool-card">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:12px;">' +
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
            '<label for="liveStreamSlugFilter" class="sr-only">Filter stream by slug</label>' +
            '<input type="text" id="liveStreamSlugFilter" class="input-field mono" placeholder="Optional slug filter (e.g. launch)" style="max-width:240px;">' +
            '<button type="button" class="btn btn-secondary btn-sm" id="liveStreamReconnectBtn">Reconnect</button>' +
          '</div>' +
          '<span id="liveStreamStatusBadge" class="badge-pill" style="font-size:0.75rem;">Connecting...</span>' +
        '</div>' +
        '<div id="liveStreamFeed" style="max-height:380px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;border:1px solid var(--border);border-radius:var(--radius-sm);padding:12px;background:var(--surface-2);">' +
          '<div style="text-align:center;color:var(--text-muted);font-size:0.85rem;">Waiting for click events...</div>' +
        '</div>' +
      '</div>';

    openModalElement();

    var slugFilterInput = document.getElementById('liveStreamSlugFilter');
    var reconnectBtn = document.getElementById('liveStreamReconnectBtn');
    var statusBadge = document.getElementById('liveStreamStatusBadge');
    var feedEl = document.getElementById('liveStreamFeed');
    var streamItems = [];

    function renderStreamItems() {
      if (!feedEl) return;
      if (!streamItems.length) {
        feedEl.innerHTML = '<div style="text-align:center;color:var(--text-muted);font-size:0.85rem;">No click events in window yet. Open a short link in another tab to watch live delivery.</div>';
        return;
      }
      var html = '';
      for (var i = 0; i < streamItems.length; i++) {
        var c = streamItems[i];
        html +=
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 10px;background:var(--surface);border:1px solid var(--border-subtle);border-radius:var(--radius-sm);font-size:0.8rem;">' +
            '<div style="display:flex;align-items:center;gap:8px;min-width:0;">' +
              '<span style="font-family:var(--font-mono);color:var(--accent);font-weight:600;">/' + escapeHtml(c.slug || '') + '</span>' +
              '<span style="color:var(--text-muted);">' + escapeHtml((c.country || 'XX') + ' | ' + (c.device || 'desktop') + ' | ' + (c.referrer || 'Direct')) + '</span>' +
            '</div>' +
            '<span style="color:var(--text-muted);font-family:var(--font-mono);white-space:nowrap;">' + escapeHtml(fmtDate(c.timestamp)) + '</span>' +
          '</div>';
      }
      feedEl.innerHTML = html;
    }

    function connectSse() {
      if (activeEventSource) {
        try { activeEventSource.close(); } catch (e) {}
        activeEventSource = null;
      }
      var slugVal = slugFilterInput ? slugFilterInput.value.trim() : '';
      var url = '/api/stream/live' + (slugVal ? '?slug=' + encodeURIComponent(slugVal) : '');
      if (statusBadge) statusBadge.textContent = 'Connecting...';
      try {
        var es = new EventSource(url, { withCredentials: true });
        activeEventSource = es;
        es.addEventListener('open', function() {
          if (statusBadge) statusBadge.textContent = 'Connected (SSE)';
        });
        es.addEventListener('snapshot', function(ev) {
          if (statusBadge) statusBadge.textContent = 'Connected (SSE)';
          try {
            var data = JSON.parse(ev.data);
            streamItems = (data.clicks || []).slice(0, 40);
            renderStreamItems();
          } catch (e) {}
        });
        es.addEventListener('click', function(ev) {
          try {
            var item = JSON.parse(ev.data);
            streamItems.unshift(item);
            if (streamItems.length > 40) streamItems.length = 40;
            renderStreamItems();
          } catch (e) {}
        });
        es.addEventListener('error', function() {
          if (statusBadge) statusBadge.textContent = 'Paused (Click Reconnect)';
          try { es.close(); } catch (e) {}
        });
      } catch (e) {
        if (statusBadge) statusBadge.textContent = 'Stream Unavailable';
      }
    }

    if (reconnectBtn) reconnectBtn.addEventListener('click', connectSse);
    connectSse();
  }

  // ── Outgoing Webhooks Modal ──
  async function openWebhooksModal() {
    modalLabel.textContent = 'Outgoing Webhooks';
    modalSlug.textContent = 'Real-time Automation';
    modalSlug.hidden = false;

    modalBody.innerHTML =
      '<div class="tool-card">' +
        '<div class="tool-head">' +
          '<div class="tool-title">Outgoing Webhook Event Stream</div>' +
          '<div class="tool-desc">Dispatch real-time webhooks on link clicks, expiration, and click caps. Automatically formats for Discord embeds, Slack blocks, or standard JSON with HMAC-SHA256 signature.</div>' +
        '</div>' +
        '<div class="alert-box" id="webhookAlert" role="alert" hidden><span id="webhookAlertText"></span></div>' +
        '<form id="webhookForm" class="edit-stack" novalidate style="margin-top:14px;">' +
          '<label class="check-row" for="webhookEnabledCheck" style="margin-bottom:8px;">' +
            '<input type="checkbox" id="webhookEnabledCheck" checked>' +
            '<span style="font-weight:600;color:var(--text);">Enable outgoing webhook dispatch</span>' +
          '</label>' +
          '<div class="adv-field">' +
            '<label for="webhookUrlInput" class="adv-label">Webhook Destination URL</label>' +
            '<input type="url" id="webhookUrlInput" class="input-field mono" placeholder="https://discord.com/api/webhooks/... or https://hooks.slack.com/..." required>' +
          '</div>' +
          '<div class="adv-field">' +
            '<label for="webhookSecretInput" class="adv-label">HMAC Secret Key (optional, for X-TinyLink-Signature)</label>' +
            '<input type="password" id="webhookSecretInput" class="adv-input mono" placeholder="Optional signing secret" autocomplete="off">' +
            '<label id="webhookClearSecretWrap" style="display:none;align-items:center;gap:8px;margin-top:6px;font-size:12px;color:var(--text-secondary);cursor:pointer;">' +
              '<input type="checkbox" id="webhookClearSecretCheck"> Clear saved signing secret' +
            '</label>' +
          '</div>' +
          '<div class="adv-field">' +
            '<span class="adv-label">Subscribed Events</span>' +
            '<div style="display:flex;flex-direction:column;gap:8px;margin-top:6px;">' +
              '<label class="check-row" for="eventClickedCheck">' +
                '<input type="checkbox" id="eventClickedCheck" checked>' +
                '<span><strong>link.clicked</strong> — fired when a visitor follows any short link</span>' +
              '</label>' +
              '<label class="check-row" for="eventLimitCheck">' +
                '<input type="checkbox" id="eventLimitCheck" checked>' +
                '<span><strong>link.limit_reached</strong> — fired when click cap / burn-after-read is reached</span>' +
              '</label>' +
              '<label class="check-row" for="eventExpiredCheck">' +
                '<input type="checkbox" id="eventExpiredCheck" checked>' +
                '<span><strong>link.expired</strong> — fired when visit attempted on an expired link</span>' +
              '</label>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:14px;padding-top:14px;border-top:1px solid var(--border);flex-wrap:wrap;">' +
            '<button type="button" class="btn btn-secondary" id="testWebhookBtn">' +
              '<span>Send Test Ping</span>' +
            '</button>' +
            '<div style="display:flex;gap:8px;">' +
              '<button type="button" class="btn btn-ghost" id="cancelWebhookBtn">Cancel</button>' +
              '<button type="submit" class="btn btn-primary" id="saveWebhookBtn">Save Settings</button>' +
            '</div>' +
          '</div>' +
        '</form>' +
        '<div style="margin-top:18px;padding-top:14px;border-top:1px solid var(--border);">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">' +
            '<span class="adv-label" style="margin:0;">Recent Webhook Deliveries</span>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="refreshWebhookDeliveriesBtn">Refresh Log</button>' +
          '</div>' +
          '<div id="webhookDeliveriesWrap" style="max-height:190px;overflow-y:auto;border:1px solid var(--border);border-radius:var(--radius-sm);font-size:0.78rem;">' +
            '<div style="padding:12px;text-align:center;color:var(--text-muted);">Loading deliveries...</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    openModalElement();

    var webhookAlert = document.getElementById('webhookAlert');
    var webhookAlertText = document.getElementById('webhookAlertText');
    var webhookForm = document.getElementById('webhookForm');
    var webhookEnabledCheck = document.getElementById('webhookEnabledCheck');
    var webhookUrlInput = document.getElementById('webhookUrlInput');
    var webhookSecretInput = document.getElementById('webhookSecretInput');
    var eventClickedCheck = document.getElementById('eventClickedCheck');
    var eventLimitCheck = document.getElementById('eventLimitCheck');
    var eventExpiredCheck = document.getElementById('eventExpiredCheck');
    var testWebhookBtn = document.getElementById('testWebhookBtn');
    var cancelWebhookBtn = document.getElementById('cancelWebhookBtn');
    var saveWebhookBtn = document.getElementById('saveWebhookBtn');

    cancelWebhookBtn.addEventListener('click', closeModalElement);

    var webhookClearSecretWrap = document.getElementById('webhookClearSecretWrap');
    var webhookClearSecretCheck = document.getElementById('webhookClearSecretCheck');
    var webhookDeliveriesWrap = document.getElementById('webhookDeliveriesWrap');
    var refreshWebhookDeliveriesBtn = document.getElementById('refreshWebhookDeliveriesBtn');

    async function loadWebhookDeliveries() {
      if (!webhookDeliveriesWrap) return;
      try {
        var dRes = await api('/api/webhooks/deliveries?limit=20');
        var list = dRes.deliveries || [];
        if (!list.length) {
          webhookDeliveriesWrap.innerHTML = '<div style="padding:14px;text-align:center;color:var(--text-muted);">No webhook deliveries recorded yet.</div>';
          return;
        }
        var dHtml = '';
        for (var i = 0; i < list.length; i++) {
          var item = list[i];
          var attemptsBadge = item.attempts && item.attempts > 1
            ? ' <span style="font-size:0.72rem;color:var(--text-muted);">(' + escapeHtml(String(item.attempts)) + ' attempts)</span>'
            : '';
          var replayDisabled = item.hasPayload === false ? ' disabled title="No saved payload for this delivery"' : ' title="Replay this webhook delivery"';
          dHtml +=
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;border-bottom:1px solid var(--border-subtle);">' +
              '<div style="min-width:0;flex:1;">' +
                '<strong style="color:' + (item.ok ? 'var(--accent)' : 'var(--danger)') + ';">HTTP ' + escapeHtml(String(item.status)) + '</strong> ' +
                '<span style="font-family:var(--font-mono);color:var(--text);">' + escapeHtml(item.event || '') + '</span> ' +
                '<span style="color:var(--text-muted);">/' + escapeHtml(item.slug || '') + '</span>' +
                attemptsBadge +
              '</div>' +
              '<div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">' +
                '<span style="font-family:var(--font-mono);color:var(--text-muted);white-space:nowrap;">' + escapeHtml(String(item.latencyMs || 0)) + 'ms</span>' +
                '<button type="button" class="btn btn-secondary btn-sm webhook-replay-btn" data-delivery-id="' + escapeHtml(item.id || '') + '"' + replayDisabled + ' style="min-height:40px;padding:0 12px;">Retry</button>' +
              '</div>' +
            '</div>';
        }
        webhookDeliveriesWrap.innerHTML = dHtml;
        var replayBtns = webhookDeliveriesWrap.querySelectorAll('.webhook-replay-btn');
        for (var rbi = 0; rbi < replayBtns.length; rbi++) {
          replayBtns[rbi].addEventListener('click', async function() {
            var btn = this;
            var deliveryId = btn.getAttribute('data-delivery-id');
            if (!deliveryId) return;
            btn.disabled = true;
            btn.textContent = 'Retrying…';
            try {
              var replayRes = await api('/api/webhooks/deliveries/' + encodeURIComponent(deliveryId) + '/replay', { method: 'POST' });
              var dInfo = replayRes.delivery || replayRes || {};
              showToast('Webhook replay: HTTP ' + (dInfo.status || 0), dInfo.ok ? 'success' : 'warning');
              await loadWebhookDeliveries();
            } catch (rErr) {
              showToast('Webhook replay failed: ' + rErr.message, 'error');
              btn.disabled = false;
              btn.textContent = 'Retry';
            }
          });
        }
      } catch (e) {
        webhookDeliveriesWrap.innerHTML = '<div style="padding:12px;text-align:center;color:var(--text-muted);">Could not load delivery log.</div>';
      }
    }

    if (refreshWebhookDeliveriesBtn) {
      refreshWebhookDeliveriesBtn.addEventListener('click', loadWebhookDeliveries);
    }
    loadWebhookDeliveries();

    try {
      var res = await api('/api/settings/webhooks');
      if (res.config) {
        webhookEnabledCheck.checked = res.config.enabled !== false;
        webhookUrlInput.value = res.config.url || '';
        var hasSavedSecret = Boolean(res.config.hasSecret);
        webhookSecretInput.value = '';
        webhookSecretInput.placeholder = hasSavedSecret
          ? 'Signing secret configured (leave blank to keep)'
          : 'Optional signing secret';
        if (webhookClearSecretWrap) {
          webhookClearSecretWrap.style.display = hasSavedSecret ? 'flex' : 'none';
        }
        if (webhookClearSecretCheck) {
          webhookClearSecretCheck.checked = false;
        }
        eventClickedCheck.checked = res.config.events?.onClicked !== false;
        eventLimitCheck.checked = res.config.events?.onLimitReached !== false;
        eventExpiredCheck.checked = res.config.events?.onExpired !== false;
      }
    } catch (e) {}

    testWebhookBtn.addEventListener('click', async function() {
      webhookAlert.hidden = true;
      var url = webhookUrlInput.value.trim();
      var secret = webhookSecretInput.value.trim();
      testWebhookBtn.disabled = true;
      testWebhookBtn.textContent = 'Sending…';

      try {
        var testRes = await api('/api/settings/webhooks/test', {
          method: 'POST',
          body: JSON.stringify({ url: url || undefined, secret: secret || undefined })
        });
        if (testRes.ok) {
          webhookAlertText.textContent = 'Test ping delivered successfully! (HTTP ' + testRes.status + ')';
          webhookAlert.className = 'alert-box alert-success';
          webhookAlert.hidden = false;
        } else {
          webhookAlertText.textContent = 'Test ping failed: HTTP ' + testRes.status + (testRes.error ? ' — ' + testRes.error : '');
          webhookAlert.className = 'alert-box';
          webhookAlert.hidden = false;
        }
        loadWebhookDeliveries();
      } catch (err) {
        webhookAlertText.textContent = 'Test error: ' + err.message;
        webhookAlert.className = 'alert-box';
        webhookAlert.hidden = false;
      } finally {
        testWebhookBtn.disabled = false;
        testWebhookBtn.textContent = 'Send Test Ping';
      }
    });

    webhookForm.addEventListener('submit', async function(ev) {
      ev.preventDefault();
      webhookAlert.hidden = true;

      var url = webhookUrlInput.value.trim();
      var enabled = webhookEnabledCheck.checked;
      if (enabled && (!url || (!url.startsWith('http://') && !url.startsWith('https://')))) {
        webhookAlertText.textContent = 'Webhook URL must start with http:// or https://';
        webhookAlert.className = 'alert-box';
        webhookAlert.hidden = false;
        return;
      }

      saveWebhookBtn.disabled = true;
      saveWebhookBtn.textContent = 'Saving…';

      var newSecret = webhookSecretInput.value.trim();
      var clearSecret = Boolean(webhookClearSecretCheck && webhookClearSecretCheck.checked);
      var webhookPayload = {
        url: url,
        enabled: enabled,
        events: {
          onClicked: eventClickedCheck.checked,
          onLimitReached: eventLimitCheck.checked,
          onExpired: eventExpiredCheck.checked
        }
      };
      if (clearSecret) {
        webhookPayload.clearSecret = true;
      } else if (newSecret) {
        webhookPayload.secret = newSecret;
      }

      try {
        await api('/api/settings/webhooks', {
          method: 'POST',
          body: JSON.stringify(webhookPayload)
        });
        showToast('Webhook settings saved', 'success');
        closeModalElement();
      } catch (err) {
        webhookAlertText.textContent = 'Save error: ' + err.message;
        webhookAlert.className = 'alert-box';
        webhookAlert.hidden = false;
      } finally {
        saveWebhookBtn.disabled = false;
        saveWebhookBtn.textContent = 'Save Settings';
      }
    });
  }

  webhooksBtn.addEventListener('click', function() {
    closeToolsMenu();
    lastTriggerEl = toolsMenuBtn || webhooksBtn;
    openWebhooksModal();
  });

  // ── Open Link Inspector Modal ──
  function cloneLinkToStudio(data) {
    closeModalElement();
    if (typeof switchWorkspaceTab === 'function') switchWorkspaceTab('links');

    if (urlInput) urlInput.value = data.originalUrl || '';
    if (customSlugInput) customSlugInput.value = '';
    if (labelInput) labelInput.value = data.label ? (data.label + ' (Copy)') : '';
    if (tagsInput) tagsInput.value = Array.isArray(data.tags) ? data.tags.join(', ') : '';
    if (workspaceInput) workspaceInput.value = data.workspace || '';
    var campIn = document.getElementById('campaignInput');
    if (campIn) campIn.value = data.campaign || '';
    if (fallbackUrlInput) fallbackUrlInput.value = data.fallbackUrl || '';
    if (autoFailoverCheck) autoFailoverCheck.checked = !!data.autoFailover;
    if (deepLinkCheck) deepLinkCheck.checked = !!data.deepLink;
    if (publicStatsCheck) publicStatsCheck.checked = !!data.publicStats;
    if (ogTitleInput) ogTitleInput.value = data.ogTitle || '';
    if (ogDescInput) ogDescInput.value = data.ogDescription || '';
    if (routeIosInput) routeIosInput.value = (data.deviceRoutes && data.deviceRoutes.ios) || '';
    if (routeAndroidInput) routeAndroidInput.value = (data.deviceRoutes && data.deviceRoutes.android) || '';

    if (geoRoutesContainer) {
      geoRoutesContainer.innerHTML = '';
      var gObj = data.geoRoutes || {};
      var gKeys = Object.keys(gObj);
      for (var gi = 0; gi < gKeys.length; gi++) {
        addGeoRow(geoRoutesContainer, gKeys[gi], gObj[gKeys[gi]]);
      }
    }
    if (splitsContainer) {
      splitsContainer.innerHTML = '';
      var spList = Array.isArray(data.splits) ? data.splits : [];
      for (var si = 0; si < spList.length; si++) {
        addSplitRow(splitsContainer, spList[si].url || '', spList[si].weight || 50, spList[si].label || '');
      }
      updateSplitsTotal();
    }
    if (timeRoutesContainer) {
      timeRoutesContainer.innerHTML = '';
      var trList = Array.isArray(data.timeRoutes) ? data.timeRoutes : [];
      for (var ti = 0; ti < trList.length; ti++) {
        addTimeRouteRow(timeRoutesContainer, trList[ti]);
      }
    }

    var pix = data.pixels || {};
    if (pixelMetaInput) pixelMetaInput.value = pix.meta || '';
    if (pixelGa4Input) pixelGa4Input.value = pix.google || '';
    if (pixelTiktokInput) pixelTiktokInput.value = pix.tiktok || '';
    if (pixelLinkedinInput) pixelLinkedinInput.value = pix.linkedin || '';
    if (pixelTwitterInput) pixelTwitterInput.value = pix.twitter || '';
    if (pixelBridgeCheck) pixelBridgeCheck.checked = !!data.pixelBridge;

    var cta = data.ctaOverlay || null;
    if (ctaOverlayCheck) ctaOverlayCheck.checked = !!(cta && cta.enabled);
    if (ctaMessageInput) ctaMessageInput.value = (cta && (cta.bannerText || cta.message)) || '';
    if (ctaButtonTextInput) ctaButtonTextInput.value = (cta && cta.buttonText) || '';
    if (ctaButtonUrlInput) ctaButtonUrlInput.value = (cta && cta.buttonUrl) || '';
    if (ctaAvatarUrlInput) ctaAvatarUrlInput.value = (cta && cta.avatarUrl) || '';
    if (ctaColorInput && cta && cta.color) ctaColorInput.value = cta.color;

    var hasAdvanced = !!(
      (labelInput && labelInput.value) ||
      (tagsInput && tagsInput.value) ||
      (workspaceInput && workspaceInput.value) ||
      (campIn && campIn.value) ||
      (fallbackUrlInput && fallbackUrlInput.value) ||
      (data.deviceRoutes && (data.deviceRoutes.ios || data.deviceRoutes.android)) ||
      (data.geoRoutes && Object.keys(data.geoRoutes).length) ||
      (data.splits && data.splits.length) ||
      (data.timeRoutes && data.timeRoutes.length) ||
      (data.pixels && Object.keys(data.pixels).length) ||
      (cta && cta.enabled)
    );
    if (hasAdvanced && advancedPanel && advancedPanel.hidden) {
      advancedPanel.hidden = false;
      if (advancedToggleBtn) advancedToggleBtn.setAttribute('aria-expanded', 'true');
    }

    updateAdvCount();
    updateStudioPreview();
    checkDuplicateHint();
    if (shortenForm && shortenForm.scrollIntoView) {
      shortenForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (customSlugInput) customSlugInput.focus();
    else if (urlInput) urlInput.focus();
    showToast('Cloned link settings into Shorten Studio', 'success');
  }

  async function openInspectorModal(slug, mode) {
    modalLabel.textContent = 'Inspector';
    modalSlug.textContent = '/' + slug;
    modalSlug.hidden = false;
    modalBody.innerHTML = '<div class="skeleton-wrap" style="padding:0;"><div class="skeleton-row"></div><div class="skeleton-row" style="height:120px;"></div></div>';
    openModalElement();

    try {
      var data = await api('/api/analytics/' + encodeURIComponent(slug));
      var shortFull = window.location.origin + '/' + slug;
      var slugEsc = escapeHtml(slug);
      var origEsc = escapeHtml(data.originalUrl);

      var topReferrers = Object.entries(data.referrers || {}).sort(function(a, b) { return b[1] - a[1]; }).slice(0, 5);
      var maxRef = topReferrers.length ? topReferrers[0][1] : 1;

      var topCountries = Object.entries(data.countries || {}).sort(function(a, b) { return b[1] - a[1]; }).slice(0, 6);
      var maxCountry = topCountries.length ? topCountries[0][1] : 1;

      var topDevices = Object.entries(data.devices || {}).sort(function(a, b) { return b[1] - a[1]; });
      var totalDev = topDevices.reduce(function(s, pair) { return s + pair[1]; }, 0) || 1;
      var devColors = { desktop: '#38BDF8', mobile: '#22C55E', tablet: '#F59E0B' };

      var statusBadge = data.isPending
        ? '<span class="status-pill pending"><span class="status-dot"></span>Scheduled</span>'
        : (data.isExhausted
            ? '<span class="status-pill exhausted"><span class="status-dot"></span>Exhausted</span>'
            : (data.isExpired
                ? '<span class="status-pill expired"><span class="status-dot"></span>Expired</span>'
                : '<span class="status-pill active"><span class="status-dot"></span>' + (data.lastClicked ? 'Active' : 'Ready (0 clicks)') + '</span>'));

      var refSection = topReferrers.length
        ? '<div class="ref-list">' + topReferrers.map(function(item) {
            var pct = Math.round((item[1] / maxRef) * 100);
            return '<div><div class="ref-item"><span>' + escapeHtml(item[0]) + '</span><span class="mono tabular" style="font-weight:600;">' + item[1] + '</span></div>' +
              '<div class="ref-bar-bg"><div class="ref-bar-fill" style="width:' + pct + '%;"></div></div></div>';
          }).join('') + '</div>'
        : '<p style="font-size:0.83rem;color:var(--text-muted);">No referrer data yet.</p>';

      var countrySection = topCountries.length
        ? '<div class="ref-list">' + topCountries.map(function(item) {
            var pct = Math.round((item[1] / maxCountry) * 100);
            return '<div><div class="ref-item"><span style="display:inline-flex;align-items:center;gap:5px;">' + ICONS.globe + '<span>' + escapeHtml(item[0]) + '</span></span><span class="mono tabular" style="font-weight:600;">' + item[1] + '</span></div>' +
              '<div class="ref-bar-bg"><div class="ref-bar-fill" style="width:' + pct + '%;background:var(--accent);"></div></div></div>';
          }).join('') + '</div>'
        : '<p style="font-size:0.83rem;color:var(--text-muted);">No country data yet.</p>';

      var devSection = topDevices.length
        ? '<div class="device-stack-bar">' +
            topDevices.map(function(item) {
              var pct = ((item[1] / totalDev) * 100).toFixed(1);
              var col = devColors[item[0]] || '#94A3B8';
              return '<span style="width:' + pct + '%;background:' + col + ';"></span>';
            }).join('') +
          '</div>' +
          '<div class="legend-list">' +
            topDevices.map(function(item) {
              var pct = Math.round((item[1] / totalDev) * 100);
              var col = devColors[item[0]] || '#94A3B8';
              var icon = ICONS[item[0]] || ICONS.desktop;
              return '<div class="legend-item">' +
                '<span class="legend-left"><span class="legend-dot" style="background:' + col + ';"></span>' + icon + '<span>' + escapeHtml(item[0]) + '</span></span>' +
                '<span class="mono tabular" style="color:var(--text-muted);">' + item[1] + ' (' + pct + '%)</span>' +
              '</div>';
            }).join('') +
          '</div>'
        : '<p style="font-size:0.83rem;color:var(--text-muted);">No device data yet.</p>';

      var labelBlock = data.label
        ? '<div style="font-size:0.9rem;font-weight:600;color:var(--text);margin-bottom:6px;">' + escapeHtml(data.label) + '</div>'
        : '';
      var metaChipsHtml = buildMetaChips(data);
      var botNoteHtml = data.botClicks
        ? '<div style="font-size:0.72rem;color:var(--text-muted);margin-top:3px;">' + data.botClicks + ' bot ' + (data.botClicks === 1 ? 'preview' : 'previews') + ' filtered</div>'
        : '';
      var publicStatsUrl = window.location.origin + '/stats/' + encodeURIComponent(slug);
      var publicStatsRowHtml = data.publicStats
        ? '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:10px;padding:10px 12px;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-2);">' +
            '<div style="min-width:0;flex:1;">' +
              '<div style="font-size:0.71rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);">Shareable Public Stats</div>' +
              '<a href="' + escapeHtml(publicStatsUrl) + '" target="_blank" rel="noopener noreferrer" class="mono" style="font-size:0.8rem;color:var(--link);word-break:break-all;">' + escapeHtml(publicStatsUrl) + '</a>' +
            '</div>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="modalCopyPublicStatsBtn">' + ICONS.copy + '<span>Copy Stats URL</span></button>' +
          '</div>'
        : '';

      modalBody.innerHTML =
        '<div class="modal-tabs" role="tablist" aria-label="Inspector sections">' +
          '<button type="button" class="modal-tab-btn" role="tab" id="tabAnalyticsBtn" aria-selected="true" aria-controls="panelAnalytics">' + ICONS.chart + '<span>Analytics &amp; QR</span></button>' +
          '<button type="button" class="modal-tab-btn" role="tab" id="tabSettingsBtn" aria-selected="false" aria-controls="panelSettings" tabindex="-1">' + ICONS.pencil + '<span>Settings &amp; Danger Zone</span></button>' +
        '</div>' +

        '<div class="modal-tab-panel" role="tabpanel" id="panelAnalytics" aria-labelledby="tabAnalyticsBtn">' +
          '<div class="modal-quick-bar">' +
            '<a class="modal-quick-url" href="' + escapeHtml(shortFull) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(shortFull) + '</a>' +
            '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
              statusBadge +
              '<button type="button" class="btn btn-secondary btn-sm" id="modalQuickCopyBtn">' + ICONS.copy + '<span>Copy</span></button>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="modalCloneLinkBtn">' + ICONS.link + '<span>Clone Link</span></button>' +
            '</div>' +
          '</div>' +

          '<div>' +
            '<div class="section-head"><span>Destination URL</span></div>' +
            labelBlock +
            '<div class="modal-url-box">' + origEsc + '</div>' +
            metaChipsHtml +
            '<div class="health-card" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:10px 12px;margin-top:10px;background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius-sm);">' +
              '<div style="min-width:0;flex:1;">' +
                '<div style="font-size:0.71rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);">Destination Health Status</div>' +
                '<div id="modalHealthInfo" style="font-size:0.84rem;margin-top:2px;display:flex;align-items:center;gap:6px;">' +
                  renderHealthBadge(data.healthStatus) +
                '</div>' +
              '</div>' +
              '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
                '<button type="button" class="btn btn-secondary btn-sm" id="modalTraceHopsBtn">' + ICONS.activity + '<span>Trace Hops</span></button>' +
                '<button type="button" class="btn btn-secondary btn-sm" id="modalCheckHealthBtn">' + ICONS.refresh + '<span>Check Health</span></button>' +
              '</div>' +
            '</div>' +
            '<div id="modalTraceOutput" hidden style="margin-top:8px;padding:10px 12px;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-2);font-size:0.78rem;"></div>' +
            (data.splits && data.splits.length > 0
              ? '<div style="margin-top:12px;">' +
                  '<div class="section-head"><span>A/B Split Test Performance</span><span class="chart-readout">' + data.splits.length + ' variants</span></div>' +
                  '<div style="display:flex;flex-direction:column;gap:8px;">' +
                    data.splits.map(function(s, sIdx) {
                      var sClicks = (data.splitClicks && data.splitClicks[s.url]) || 0;
                      var sharePct = data.clicks > 0 ? Math.round((sClicks / data.clicks) * 100) : 0;
                      var vName = s.label || ('Variant ' + String.fromCharCode(65 + sIdx));
                      return '<div style="padding:10px 12px;background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius-sm);">' +
                        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:0.82rem;font-weight:600;">' +
                          '<span style="color:var(--link);word-break:break-all;">' + escapeHtml(vName) + ' &mdash; <span style="font-weight:400;color:var(--text-muted);">' + escapeHtml(s.url) + '</span></span>' +
                          '<span class="tabular" style="color:var(--accent);">' + sClicks + ' clicks (' + sharePct + '%)</span>' +
                        '</div>' +
                        '<div style="display:flex;align-items:center;gap:8px;margin-top:6px;font-size:0.74rem;color:var(--text-muted);">' +
                          '<span>Target: ' + s.weight + '%</span>' +
                          '<div style="flex:1;height:6px;background:var(--surface-3);border-radius:3px;overflow:hidden;">' +
                            '<div style="height:100%;background:var(--accent);width:' + Math.min(100, sharePct) + '%;"></div>' +
                          '</div>' +
                        '</div>' +
                      '</div>';
                    }).join('') +
                  '</div>' +
                '</div>'
              : '') +
          '</div>' +

          '<div class="modal-stats-grid">' +
            '<div class="modal-stat"><div class="modal-stat-label">Total Clicks</div><div class="modal-stat-val tabular" style="color:var(--accent);">' + (data.clicks || 0).toLocaleString() + (data.maxClicks ? '<span style="font-size:0.82rem;color:var(--text-muted);font-weight:500;"> / ' + data.maxClicks + '</span>' : '') + '</div>' + botNoteHtml + '</div>' +
            '<div class="modal-stat"><div class="modal-stat-label">Last Clicked</div><div class="modal-stat-val tabular" style="font-size:0.88rem;">' + (data.lastClicked ? fmtDate(data.lastClicked) : 'Never') + '</div></div>' +
            '<div class="modal-stat"><div class="modal-stat-label">Expires</div><div class="modal-stat-val tabular" style="font-size:0.88rem;color:' + (data.isExpired ? 'var(--danger)' : 'var(--text)') + ';">' + (data.expiresAt ? fmtDate(data.expiresAt) : 'Never') + '</div></div>' +
          '</div>' +

          '<div>' +
            '<div class="section-head"><span>Click Timeline</span><span class="chart-readout" id="chartReadout">Hover or focus a bar</span></div>' +
            buildSvgTimeline(data.clickTimeline) +
          '</div>' +

          '<div class="breakdown-grid-3">' +
            '<div><div class="section-head"><span>Devices</span></div>' + devSection + '</div>' +
            '<div><div class="section-head"><span>Top Referrers</span></div>' + refSection + '</div>' +
            '<div><div class="section-head"><span>Top Countries</span></div>' + countrySection + '</div>' +
          '</div>' +

          '<div style="margin-top:14px;">' +
            '<div class="section-head" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">' +
              '<span>Global Geo Heatmap &amp; Visitor Density</span>' +
              '<div style="display:flex;gap:6px;">' +
                '<button type="button" class="btn btn-secondary btn-sm" id="modalExportCsvBtn">' + ICONS.download + '<span>Export CSV</span></button>' +
                '<button type="button" class="btn btn-secondary btn-sm" id="modalExportJsonBtn">' + ICONS.download + '<span>Export JSON</span></button>' +
              '</div>' +
            '</div>' +
            buildWorldHeatmapHtml(data.countries || {}) +
          '</div>' +

          '<div style="margin-top:14px;">' +
            '<div class="section-head"><span>Goal Conversions &amp; Funnel Tracking</span></div>' +
            buildGoalsScorecardHtml(data.goals || {}, data.clicks || 0, data.slug) +
          '</div>' +

          '<div>' +
            '<div class="section-head"><span>QR Studio</span></div>' +
            '<div class="qr-studio">' +
              '<div class="qr-studio-box" id="modalQrBox"></div>' +
              '<div class="qr-studio-meta">' +
                '<a class="qr-studio-link" href="' + escapeHtml(shortFull) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(shortFull) + '</a>' +
                '<div class="qr-btn-row">' +
                  '<button type="button" class="btn btn-secondary btn-sm" id="modalCopyBtn">' + ICONS.copy + '<span>Copy Link</span></button>' +
                  '<button type="button" class="btn btn-secondary btn-sm" id="modalDlSvgBtn">' + ICONS.download + '<span>SVG</span></button>' +
                  '<button type="button" class="btn btn-secondary btn-sm" id="modalDlPngBtn">' + ICONS.download + '<span>PNG</span></button>' +
                  '<button type="button" class="btn btn-primary btn-sm" id="modalDesignQrBtn">' + ICONS.pencil + '<span>Design QR</span></button>' +
                '</div>' +
              '</div>' +
            '</div>' +
            publicStatsRowHtml +
            '<div class="social-tools-box" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:10px;padding:10px 12px;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-2);">' +
              '<div style="min-width:0;flex:1;">' +
                '<div style="font-size:0.71rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);">Social Media Unfurler &amp; Debugger</div>' +
                '<div style="font-size:0.78rem;color:var(--text-muted);margin-top:2px;">Validate Open Graph tags &amp; clear Meta/Instagram cache before sharing on Stories.</div>' +
              '</div>' +
              '<a href="https://developers.facebook.com/tools/debug/?q=' + encodeURIComponent(shortFull) + '" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm" style="text-decoration:none;">' + ICONS.external + '<span>Meta Debugger</span></a>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="modal-tab-panel" role="tabpanel" id="panelSettings" aria-labelledby="tabSettingsBtn" hidden>' +
          '<div>' +
            '<div class="section-head"><span>Update Link Settings</span></div>' +
            '<div class="alert-box" id="editError" role="alert" hidden><span id="editErrorText"></span></div>' +
            '<form id="editForm" class="edit-stack" novalidate>' +
            '<div class="adv-field">' +
              '<label for="editUrlInput" class="adv-label">Destination URL</label>' +
              '<input type="url" id="editUrlInput" class="input-field" value="' + origEsc + '" placeholder="https://new-destination.com" required>' +
            '</div>' +
            '<div class="adv-grid">' +
              '<div class="adv-field">' +
                '<label for="editLabelInput" class="adv-label">Label / Note</label>' +
                '<input type="text" id="editLabelInput" class="adv-input" maxlength="60" value="' + escapeHtml(data.label || '') + '" placeholder="Optional title or note">' +
              '</div>' +
              '<div class="adv-field">' +
                '<label for="editTagsInput" class="adv-label">Tags (comma-separated)</label>' +
                '<input type="text" id="editTagsInput" class="adv-input mono" value="' + escapeHtml((data.tags || []).join(', ')) + '" placeholder="work, docs, social">' +
              '</div>' +
              '<div class="adv-field">' +
                '<label for="editWorkspaceInput" class="adv-label">Workspace / Folder</label>' +
                '<input type="text" id="editWorkspaceInput" class="adv-input" maxlength="40" value="' + escapeHtml(data.workspace || '') + '" placeholder="Default workspace">' +
              '</div>' +
              '<div class="adv-field">' +
                '<label for="editExpirySelect" class="adv-label">Expiration</label>' +
                '<select id="editExpirySelect" class="sort-select" style="width:100%;min-height:38px;">' +
                  '<option value="keep">Keep current (' + (data.expiresAt ? fmtDate(data.expiresAt) : 'Never') + ')</option>' +
                  '<option value="never">Never expire</option>' +
                  '<option value="1">Expire in 1 day</option>' +
                  '<option value="7">Expire in 7 days</option>' +
                  '<option value="30">Expire in 30 days</option>' +
                  '<option value="90">Expire in 90 days</option>' +
                  '<option value="365">Expire in 1 year</option>' +
                '</select>' +
              '</div>' +
              '<div class="adv-field">' +
                '<label for="editMaxClicksInput" class="adv-label">Click Limit (blank = unlimited)</label>' +
                '<input type="number" id="editMaxClicksInput" class="adv-input mono" min="1" max="1000000" value="' + (data.maxClicks ? String(data.maxClicks) : '') + '" placeholder="Unlimited">' +
              '</div>' +
              '<div class="adv-field">' +
                '<label for="editPasswordMode" class="adv-label">Link Password</label>' +
                '<select id="editPasswordMode" class="sort-select" style="width:100%;min-height:38px;">' +
                  '<option value="keep">' + (data.hasPassword ? 'Keep existing password' : 'No password') + '</option>' +
                  '<option value="set">' + (data.hasPassword ? 'Replace password' : 'Set password') + '</option>' +
                  (data.hasPassword ? '<option value="clear">Remove password</option>' : '') +
                '</select>' +
              '</div>' +
              '<div class="adv-field" id="editPasswordWrap" hidden>' +
                '<label for="editPasswordInput" class="adv-label">New Link Password</label>' +
                '<input type="password" id="editPasswordInput" class="adv-input mono" maxlength="128" placeholder="Enter new password" autocomplete="new-password" hidden>' +
              '</div>' +
              '<div class="adv-field">' +
                '<label for="editOgTitleInput" class="adv-label">Social Title (og:title)</label>' +
                '<input type="text" id="editOgTitleInput" class="adv-input" maxlength="100" value="' + escapeHtml(data.ogTitle || '') + '" placeholder="Custom social card title">' +
              '</div>' +
              '<div class="adv-field">' +
                '<label for="editOgDescInput" class="adv-label">Social Description (og:description)</label>' +
                '<input type="text" id="editOgDescInput" class="adv-input" maxlength="220" value="' + escapeHtml(data.ogDescription || '') + '" placeholder="Custom social card description">' +
              '</div>' +
              '<div class="adv-field">' +
                '<label for="editExpiredActionSelect" class="adv-label">Expired Link Action</label>' +
                '<select id="editExpiredActionSelect" class="sort-select" style="width:100%;min-height:38px;">' +
                  '<option value="message"' + (data.expiredAction !== 'redirect' ? ' selected' : '') + '>Show 410 Notice</option>' +
                  '<option value="redirect"' + (data.expiredAction === 'redirect' ? ' selected' : '') + '>Redirect to URL</option>' +
                '</select>' +
              '</div>' +
              '<div class="adv-field" id="editExpiredUrlWrap"' + (data.expiredAction === 'redirect' ? '' : ' hidden') + '>' +
                '<label for="editExpiredUrlInput" class="adv-label">Expired Redirect URL</label>' +
                '<input type="url" id="editExpiredUrlInput" class="adv-input" value="' + escapeHtml(data.expiredUrl || '') + '" placeholder="https://example.com/waitlist">' +
              '</div>' +
            '</div>' +
            '<div class="adv-subhead" style="margin-top:10px;margin-bottom:6px;">' +
              '<span>Smart Routing &amp; Activation Scheduling</span>' +
            '</div>' +
            '<div class="adv-grid">' +
              '<div class="adv-field">' +
                '<label for="editStartsAtInput" class="adv-label">Activation Schedule (Starts At)</label>' +
                '<input type="datetime-local" id="editStartsAtInput" class="adv-input" value="' + (data.startsAt ? data.startsAt.slice(0, 16) : '') + '">' +
              '</div>' +
              '<div class="adv-field">' +
                '<label for="editFallbackUrlInput" class="adv-label">Fallback URL (when not active yet)</label>' +
                '<input type="url" id="editFallbackUrlInput" class="adv-input" value="' + escapeHtml(data.fallbackUrl || '') + '" placeholder="https://example.com/teaser">' +
              '</div>' +
              '<div class="adv-field">' +
                '<label for="editRouteIosInput" class="adv-label">iOS Destination Override</label>' +
                '<input type="url" id="editRouteIosInput" class="adv-input" value="' + escapeHtml(data.deviceRoutes?.ios || '') + '" placeholder="https://apps.apple.com/app/...">' +
              '</div>' +
              '<div class="adv-field">' +
                '<label for="editRouteAndroidInput" class="adv-label">Android Destination Override</label>' +
                '<input type="url" id="editRouteAndroidInput" class="adv-input" value="' + escapeHtml(data.deviceRoutes?.android || '') + '" placeholder="https://play.google.com/store/apps/...">' +
              '</div>' +
            '</div>' +
            '<label class="check-row" for="editAutoFailoverCheck" style="margin-top:6px;">' +
              '<input type="checkbox" id="editAutoFailoverCheck"' + (data.autoFailover ? ' checked' : '') + '>' +
              '<span>Auto-Failover to Fallback URL if destination is broken/unreachable</span>' +
            '</label>' +
            '<label class="check-row" for="editDeepLinkCheck" style="margin-top:6px;">' +
              '<input type="checkbox" id="editDeepLinkCheck"' + (data.deepLink ? ' checked' : '') + '>' +
              '<span>Enable Smart Deep Linking (open native mobile apps on iOS/Android)</span>' +
            '</label>' +
            '<div style="margin-top:8px;">' +
              '<div class="adv-subhead" style="margin-bottom:6px;">' +
                '<span>Country Geotargeting Rules</span>' +
                '<button type="button" class="btn btn-secondary btn-sm" id="editAddGeoRouteBtn" style="min-height:28px;font-size:0.74rem;">+ Add Country</button>' +
              '</div>' +
              '<div id="editGeoRoutesContainer" style="display:flex;flex-direction:column;gap:8px;"></div>' +
            '</div>' +
            '<div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--border-subtle);">' +
              '<div class="adv-subhead" style="margin-bottom:6px;display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
                '<span>Time-of-Day Schedule Routing</span>' +
                '<button type="button" class="btn btn-secondary btn-sm" id="editAddTimeRouteBtn" style="min-height:28px;font-size:0.74rem;">+ Add Time Route</button>' +
              '</div>' +
              '<div id="editTimeRoutesContainer" style="display:flex;flex-direction:column;gap:8px;"></div>' +
            '</div>' +
            '<div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--border-subtle);">' +
              '<div class="adv-subhead" style="margin-bottom:6px;">' +
                '<span>A/B Split Testing &amp; Traffic Weighting</span>' +
                '<span id="editSplitsTotalBadge" class="meta-chip mono" style="font-size:0.7rem;font-weight:700;" hidden>Total: 0%</span>' +
                '<button type="button" class="btn btn-secondary btn-sm" id="editAddSplitBtn" style="min-height:28px;font-size:0.74rem;">+ Add Variant</button>' +
              '</div>' +
              '<div id="editSplitsContainer" style="display:flex;flex-direction:column;gap:8px;"></div>' +
            '</div>' +
            '<div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--border-subtle);">' +
              '<div class="adv-subhead" style="margin-bottom:6px;">' +
                '<span>Retargeting Pixels &amp; Conversion Tracking</span>' +
              '</div>' +
              '<label class="check-row" for="editPixelBridgeCheck" style="margin-bottom:8px;">' +
                '<input type="checkbox" id="editPixelBridgeCheck"' + (data.pixelBridge ? ' checked' : '') + '>' +
                '<span>Enable Pixel Bridge Interstitial</span>' +
              '</label>' +
              '<div class="adv-grid">' +
                '<div class="adv-field">' +
                  '<label for="editPixelMeta" class="adv-label">Meta / Facebook Pixel ID</label>' +
                  '<input type="text" id="editPixelMeta" class="adv-input mono" value="' + escapeHtml((data.pixels && data.pixels.meta) || '') + '" placeholder="Pixel ID">' +
                '</div>' +
                '<div class="adv-field">' +
                  '<label for="editPixelGa4" class="adv-label">GA4 Measurement ID</label>' +
                  '<input type="text" id="editPixelGa4" class="adv-input mono" value="' + escapeHtml((data.pixels && data.pixels.google) || '') + '" placeholder="G-XXXXXXXXXX">' +
                '</div>' +
                '<div class="adv-field">' +
                  '<label for="editPixelTiktok" class="adv-label">TikTok Pixel ID</label>' +
                  '<input type="text" id="editPixelTiktok" class="adv-input mono" value="' + escapeHtml((data.pixels && data.pixels.tiktok) || '') + '" placeholder="Pixel ID">' +
                '</div>' +
                '<div class="adv-field">' +
                  '<label for="editPixelLinkedin" class="adv-label">LinkedIn Partner ID</label>' +
                  '<input type="text" id="editPixelLinkedin" class="adv-input mono" value="' + escapeHtml((data.pixels && data.pixels.linkedin) || '') + '" placeholder="Partner ID">' +
                '</div>' +
                '<div class="adv-field">' +
                  '<label for="editPixelTwitter" class="adv-label">Twitter / X Pixel ID</label>' +
                  '<input type="text" id="editPixelTwitter" class="adv-input mono" value="' + escapeHtml((data.pixels && data.pixels.twitter) || '') + '" placeholder="Pixel ID">' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--border-subtle);">' +
              '<div class="adv-subhead" style="margin-bottom:6px;">' +
                '<span>Interactive Call-to-Action (CTA) Overlay</span>' +
              '</div>' +
              '<label class="check-row" for="editCtaOverlayCheck" style="margin-bottom:8px;">' +
                '<input type="checkbox" id="editCtaOverlayCheck"' + (data.ctaOverlay && data.ctaOverlay.enabled ? ' checked' : '') + '>' +
                '<span>Enable CTA Overlay Banner</span>' +
              '</label>' +
              '<div class="adv-grid">' +
                '<div class="adv-field" style="grid-column: 1 / -1;">' +
                  '<label for="editCtaMessage" class="adv-label">Banner Message</label>' +
                  '<input type="text" id="editCtaMessage" class="adv-input" maxlength="140" value="' + escapeHtml((data.ctaOverlay && (data.ctaOverlay.bannerText || data.ctaOverlay.message)) || '') + '" placeholder="Banner text">' +
                '</div>' +
                '<div class="adv-field">' +
                  '<label for="editCtaButtonText" class="adv-label">Button Text</label>' +
                  '<input type="text" id="editCtaButtonText" class="adv-input" maxlength="40" value="' + escapeHtml((data.ctaOverlay && data.ctaOverlay.buttonText) || '') + '" placeholder="e.g. Learn More">' +
                '</div>' +
                '<div class="adv-field">' +
                  '<label for="editCtaButtonUrl" class="adv-label">Button Destination URL</label>' +
                  '<input type="url" id="editCtaButtonUrl" class="adv-input" value="' + escapeHtml((data.ctaOverlay && data.ctaOverlay.buttonUrl) || '') + '" placeholder="https://example.com/join">' +
                '</div>' +
                '<div class="adv-field">' +
                  '<label for="editCtaAvatarUrl" class="adv-label">Avatar / Logo URL (optional)</label>' +
                  '<input type="url" id="editCtaAvatarUrl" class="adv-input" value="' + escapeHtml((data.ctaOverlay && data.ctaOverlay.avatarUrl) || '') + '" placeholder="https://example.com/logo.png">' +
                '</div>' +
                '<div class="adv-field">' +
                  '<label for="editCtaColor" class="adv-label">Button Accent Color (hex)</label>' +
                  '<input type="text" id="editCtaColor" class="adv-input mono" maxlength="20" value="' + escapeHtml((data.ctaOverlay && data.ctaOverlay.color) || '') + '" placeholder="#6366f1">' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:10px;">' +
              '<label class="check-row" for="editPublicStatsCheck">' +
                '<input type="checkbox" id="editPublicStatsCheck"' + (data.publicStats ? ' checked' : '') + '>' +
                '<span>Shareable read-only stats page (<span class="mono" style="color:var(--link);">/stats/' + slugEsc + '</span>)</span>' +
              '</label>' +
              '<button type="submit" class="btn btn-primary" id="saveEditBtn">Save Changes</button>' +
            '</div>' +
          '</form>' +
        '</div>' +

        '<div class="danger-zone" id="dangerZone">' +
          '<span class="danger-zone-text" id="dangerText">Delete <strong>/' + slugEsc + '</strong> permanently?</span>' +
          '<div class="danger-zone-btns">' +
            '<button type="button" class="btn btn-danger btn-sm" id="initDeleteBtn">' + ICONS.trash + '<span>Delete Link</span></button>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="cancelDeleteBtn" hidden>Cancel</button>' +
            '<button type="button" class="btn btn-danger-solid btn-sm" id="confirmDeleteBtn" hidden>Confirm Delete</button>' +
          '</div>' +
        '</div>' +
        '</div>';

      var tabAnalyticsBtn = document.getElementById('tabAnalyticsBtn');
      var tabSettingsBtn = document.getElementById('tabSettingsBtn');
      var panelAnalytics = document.getElementById('panelAnalytics');
      var panelSettings = document.getElementById('panelSettings');

      function switchModalTab(tabName) {
        var isSettings = tabName === 'settings';
        tabAnalyticsBtn.setAttribute('aria-selected', isSettings ? 'false' : 'true');
        tabAnalyticsBtn.tabIndex = isSettings ? -1 : 0;
        tabSettingsBtn.setAttribute('aria-selected', isSettings ? 'true' : 'false');
        tabSettingsBtn.tabIndex = isSettings ? 0 : -1;
        panelAnalytics.hidden = isSettings;
        panelSettings.hidden = !isSettings;
      }

      tabAnalyticsBtn.addEventListener('click', function() { switchModalTab('analytics'); });
      tabSettingsBtn.addEventListener('click', function() { switchModalTab('settings'); });
      [tabAnalyticsBtn, tabSettingsBtn].forEach(function(tabEl, tIdx, arr) {
        tabEl.addEventListener('keydown', function(e) {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
          e.preventDefault();
          var nextBtn = arr[(tIdx + 1) % arr.length];
          switchModalTab(nextBtn === tabSettingsBtn ? 'settings' : 'analytics');
          nextBtn.focus();
        });
      });

      var modalQrBox = document.getElementById('modalQrBox');
      renderSafeSvg(modalQrBox, data.qrSvg || '');
      var safeModalQrSvg = modalQrBox ? modalQrBox.innerHTML : '';

      // Wire chart focus/hover readout
      var readout = document.getElementById('chartReadout');
      var bars = modalBody.querySelectorAll('.chart-bar-group');
      for (var i = 0; i < bars.length; i++) {
        (function(barEl) {
          var txt = barEl.getAttribute('data-chart-label');
          barEl.addEventListener('mouseenter', function() { if (readout) readout.textContent = txt; });
          barEl.addEventListener('focus', function() { if (readout) readout.textContent = txt; });
        })(bars[i]);
      }

      // Wire QR & Copy buttons
      var modalQuickCopyBtn = document.getElementById('modalQuickCopyBtn');
      if (modalQuickCopyBtn) {
        modalQuickCopyBtn.addEventListener('click', async function() {
          await copyText(shortFull);
          showToast('Copied ' + shortFull, 'success');
        });
      }
      var modalCloneLinkBtn = document.getElementById('modalCloneLinkBtn');
      if (modalCloneLinkBtn) {
        modalCloneLinkBtn.addEventListener('click', function() {
          cloneLinkToStudio(data);
        });
      }
      document.getElementById('modalCopyBtn').addEventListener('click', async function() {
        await copyText(shortFull);
        showToast('Copied ' + shortFull, 'success');
      });
      var copyPublicStatsBtn = document.getElementById('modalCopyPublicStatsBtn');
      if (copyPublicStatsBtn) {
        copyPublicStatsBtn.addEventListener('click', async function() {
          await copyText(publicStatsUrl);
          showToast('Copied ' + publicStatsUrl, 'success');
        });
      }
      document.getElementById('modalDlSvgBtn').addEventListener('click', function() {
        downloadSvg(safeModalQrSvg, slug + '-qr.svg');
      });
      document.getElementById('modalDlPngBtn').addEventListener('click', function() {
        downloadPngFromSvg(safeModalQrSvg, slug + '-qr.png');
      });
      var modalExportCsvBtn = document.getElementById('modalExportCsvBtn');
      if (modalExportCsvBtn) {
        modalExportCsvBtn.addEventListener('click', function() {
          window.open('/api/analytics/' + encodeURIComponent(data.slug) + '/export?format=csv', '_blank');
        });
      }
      var modalExportJsonBtn = document.getElementById('modalExportJsonBtn');
      if (modalExportJsonBtn) {
        modalExportJsonBtn.addEventListener('click', function() {
          window.open('/api/analytics/' + encodeURIComponent(data.slug) + '/export?format=json', '_blank');
        });
      }
      var designQrBtn = document.getElementById('modalDesignQrBtn');
      if (designQrBtn) {
        designQrBtn.addEventListener('click', function() {
          openBrandedQrModal(slug, shortFull);
        });
      }

      // Wire Health Check & Redirect Hop Tracer buttons
      var modalCheckHealthBtn = document.getElementById('modalCheckHealthBtn');
      var modalHealthInfo = document.getElementById('modalHealthInfo');
      if (modalCheckHealthBtn) {
        modalCheckHealthBtn.addEventListener('click', async function() {
          modalCheckHealthBtn.disabled = true;
          modalCheckHealthBtn.innerHTML = ICONS.refresh + '<span>Checking…</span>';
          try {
            var healthRes = await api('/api/links/' + encodeURIComponent(slug) + '/health', { method: 'POST' });
            data.healthStatus = healthRes.health;
            if (modalHealthInfo) {
              modalHealthInfo.innerHTML = renderHealthBadge(healthRes.health);
            }
            upsertLinkRecord({ slug: slug, healthStatus: healthRes.health });
            renderLinksView();
            showToast('Health check: ' + (healthRes.health.ok ? 'Reachable (' + healthRes.health.status + ')' : 'Failed (' + (healthRes.health.status || 'Down') + ')'), healthRes.health.ok ? 'success' : 'warning');
          } catch (hErr) {
            showToast('Health check failed: ' + hErr.message, 'error');
          } finally {
            modalCheckHealthBtn.disabled = false;
            modalCheckHealthBtn.innerHTML = ICONS.refresh + '<span>Check Health</span>';
          }
        });
      }
      var modalTraceHopsBtn = document.getElementById('modalTraceHopsBtn');
      var modalTraceOutput = document.getElementById('modalTraceOutput');
      if (modalTraceHopsBtn && modalTraceOutput) {
        modalTraceHopsBtn.addEventListener('click', async function() {
          modalTraceHopsBtn.disabled = true;
          modalTraceHopsBtn.innerHTML = ICONS.activity + '<span>Tracing…</span>';
          modalTraceOutput.hidden = false;
          modalTraceOutput.innerHTML = '<span style="color:var(--text-muted);">Tracing destination redirect chain…</span>';
          try {
            var probeRes = await api('/api/links/' + encodeURIComponent(slug) + '/probe', { method: 'POST' });
            var hops = probeRes.hops || [];
            var traceHtml = '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;flex-wrap:wrap;">' +
              '<span style="font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:var(--text-muted);">Redirect Chain (' + escapeHtml(String(hops.length)) + (hops.length === 1 ? ' hop' : ' hops') + ')</span>' +
              '<span class="mono" style="color:var(--text-muted);">' + escapeHtml(String(probeRes.totalLatencyMs || 0)) + 'ms total</span>' +
            '</div>';
            for (var hi = 0; hi < hops.length; hi++) {
              var hop = hops[hi];
              var stCol = hop.status >= 200 && hop.status < 300 ? 'var(--accent)' : (hop.status >= 300 && hop.status < 400 ? 'var(--link)' : 'var(--danger)');
              traceHtml += '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;padding:4px 0;border-top:1px solid var(--border-subtle);">' +
                '<div style="min-width:0;flex:1;word-break:break-all;">' +
                  '<strong style="color:' + stCol + ';">#' + escapeHtml(String(hop.hop)) + ' HTTP ' + escapeHtml(String(hop.status)) + '</strong> ' +
                  '<span class="mono" style="color:var(--text);">' + escapeHtml(hop.url || '') + '</span>' +
                  (hop.error ? ' <span style="color:var(--danger);">(' + escapeHtml(hop.error) + ')</span>' : '') +
                '</div>' +
                '<span class="mono" style="color:var(--text-muted);white-space:nowrap;">' + escapeHtml(String(hop.latencyMs || 0)) + 'ms</span>' +
              '</div>';
            }
            if (probeRes.frameBlocked) {
              traceHtml += '<div style="margin-top:6px;padding:6px 8px;border-radius:var(--radius-sm);background:var(--surface);color:var(--text-muted);">Notice: Target sends ' + escapeHtml(probeRes.xFrameOptions || 'frame restrictions') + ' — iframe CTA overlays may be blocked by browser security headers.</div>';
            }
            modalTraceOutput.innerHTML = traceHtml;
          } catch (tErr) {
            modalTraceOutput.innerHTML = '<span style="color:var(--danger);">Trace failed: ' + escapeHtml(tErr.message || 'Unknown error') + '</span>';
            showToast('Redirect trace failed: ' + tErr.message, 'error');
          } finally {
            modalTraceHopsBtn.disabled = false;
            modalTraceHopsBtn.innerHTML = ICONS.activity + '<span>Trace Hops</span>';
          }
        });
      }

      // Wire Edit form
      var editForm = document.getElementById('editForm');
      var editUrlInput = document.getElementById('editUrlInput');
      var editLabelInput = document.getElementById('editLabelInput');
      var editTagsInput = document.getElementById('editTagsInput');
      var editWorkspaceInput = document.getElementById('editWorkspaceInput');
      var editExpirySelect = document.getElementById('editExpirySelect');
      var editMaxClicksInput = document.getElementById('editMaxClicksInput');
      var editPasswordMode = document.getElementById('editPasswordMode');
      var editPasswordWrap = document.getElementById('editPasswordWrap');
      var editPasswordInput = document.getElementById('editPasswordInput');
      var editOgTitleInput = document.getElementById('editOgTitleInput');
      var editOgDescInput = document.getElementById('editOgDescInput');
      var editPublicStatsCheck = document.getElementById('editPublicStatsCheck');
      var editAutoFailoverCheck = document.getElementById('editAutoFailoverCheck');
      var editExpiredActionSelect = document.getElementById('editExpiredActionSelect');
      var editExpiredUrlWrap = document.getElementById('editExpiredUrlWrap');
      var editExpiredUrlInput = document.getElementById('editExpiredUrlInput');
      var editDeepLinkCheck = document.getElementById('editDeepLinkCheck');
      var editStartsAtInput = document.getElementById('editStartsAtInput');
      var editFallbackUrlInput = document.getElementById('editFallbackUrlInput');
      var editRouteIosInput = document.getElementById('editRouteIosInput');
      var editRouteAndroidInput = document.getElementById('editRouteAndroidInput');
      var editAddGeoRouteBtn = document.getElementById('editAddGeoRouteBtn');
      var editGeoRoutesContainer = document.getElementById('editGeoRoutesContainer');
      var editAddSplitBtn = document.getElementById('editAddSplitBtn');
      var editSplitsContainer = document.getElementById('editSplitsContainer');
      var editAddTimeRouteBtn = document.getElementById('editAddTimeRouteBtn');
      var editTimeRoutesContainer = document.getElementById('editTimeRoutesContainer');
      var editPixelBridgeCheck = document.getElementById('editPixelBridgeCheck');
      var editPixelMeta = document.getElementById('editPixelMeta');
      var editPixelGa4 = document.getElementById('editPixelGa4');
      var editPixelTiktok = document.getElementById('editPixelTiktok');
      var editPixelLinkedin = document.getElementById('editPixelLinkedin');
      var editPixelTwitter = document.getElementById('editPixelTwitter');
      var editCtaOverlayCheck = document.getElementById('editCtaOverlayCheck');
      var editCtaMessage = document.getElementById('editCtaMessage');
      var editCtaButtonText = document.getElementById('editCtaButtonText');
      var editCtaButtonUrl = document.getElementById('editCtaButtonUrl');
      var editCtaAvatarUrl = document.getElementById('editCtaAvatarUrl');
      var editCtaColor = document.getElementById('editCtaColor');
      var saveEditBtn = document.getElementById('saveEditBtn');
      var editError = document.getElementById('editError');
      var editErrorText = document.getElementById('editErrorText');

      if (data.geoRoutes) {
        Object.entries(data.geoRoutes).forEach(function(pair) {
          addGeoRow(editGeoRoutesContainer, pair[0], pair[1]);
        });
      }

      editAddGeoRouteBtn.addEventListener('click', function() {
        addGeoRow(editGeoRoutesContainer, '', '');
      });

      if (data.timeRoutes && data.timeRoutes.length > 0 && editTimeRoutesContainer) {
        data.timeRoutes.forEach(function(tr) {
          addTimeRouteRow(editTimeRoutesContainer, tr);
        });
      }

      if (editAddTimeRouteBtn && editTimeRoutesContainer) {
        editAddTimeRouteBtn.addEventListener('click', function() {
          addTimeRouteRow(editTimeRoutesContainer, null);
        });
      }

      if (data.splits && data.splits.length > 0 && editSplitsContainer) {
        data.splits.forEach(function(s) {
          addSplitRow(editSplitsContainer, s.url, s.weight, s.label);
        });
      }

      if (editAddSplitBtn && editSplitsContainer) {
        editAddSplitBtn.addEventListener('click', function() {
          addSplitRow(editSplitsContainer, '', 50, '');
        });
      }

      if (editExpiredActionSelect && editExpiredUrlWrap) {
        editExpiredActionSelect.addEventListener('change', function() {
          editExpiredUrlWrap.hidden = (editExpiredActionSelect.value !== 'redirect');
          if (!editExpiredUrlWrap.hidden && editExpiredUrlInput) editExpiredUrlInput.focus();
        });
      }

      editPasswordMode.addEventListener('change', function() {
        var isSet = editPasswordMode.value === 'set';
        editPasswordWrap.hidden = !isSet;
        editPasswordInput.hidden = !isSet;
        if (isSet) {
          editPasswordInput.focus();
        } else {
          editPasswordInput.value = '';
        }
      });

      editForm.addEventListener('submit', async function(ev) {
        ev.preventDefault();
        editError.hidden = true;
        var nextUrl = editUrlInput.value.trim();
        var nextExpiry = editExpirySelect.value;
        if (!nextUrl || (!nextUrl.startsWith('http://') && !nextUrl.startsWith('https://'))) {
          editErrorText.textContent = 'URL must start with http:// or https://';
          editError.hidden = false;
          return;
        }

        var nextMaxStr = editMaxClicksInput.value.trim();
        var nextMaxVal = null;
        if (nextMaxStr !== '') {
          if (!/^\\d+$/.test(nextMaxStr)) {
            editErrorText.textContent = 'Click limit must be a whole number between 1 and 1,000,000.';
            editError.hidden = false;
            return;
          }
          nextMaxVal = parseInt(nextMaxStr, 10);
          if (nextMaxVal < 1 || nextMaxVal > 1000000) {
            editErrorText.textContent = 'Click limit must be between 1 and 1,000,000.';
            editError.hidden = false;
            return;
          }
        }

        var updatePayload = {
          url: nextUrl,
          expiresIn: nextExpiry,
          label: editLabelInput.value.trim() || null,
          tags: editTagsInput.value.trim(),
          workspace: editWorkspaceInput ? (editWorkspaceInput.value.trim() || null) : null,
          maxClicks: nextMaxVal,
          ogTitle: editOgTitleInput.value.trim() || null,
          ogDescription: editOgDescInput.value.trim() || null,
          publicStats: editPublicStatsCheck.checked,
          deepLink: editDeepLinkCheck ? editDeepLinkCheck.checked : false,
          expiredAction: editExpiredActionSelect ? editExpiredActionSelect.value : 'message',
          expiredUrl: (editExpiredActionSelect && editExpiredActionSelect.value === 'redirect' && editExpiredUrlInput) ? (editExpiredUrlInput.value.trim() || null) : null
        };

        if (editStartsAtInput.value) {
          var dt = new Date(editStartsAtInput.value);
          if (!isNaN(dt.getTime())) updatePayload.startsAt = dt.toISOString();
        } else {
          updatePayload.startsAt = null;
        }

        if (editFallbackUrlInput.value.trim()) {
          updatePayload.fallbackUrl = editFallbackUrlInput.value.trim();
        } else {
          updatePayload.fallbackUrl = null;
        }

        updatePayload.autoFailover = editAutoFailoverCheck ? editAutoFailoverCheck.checked : false;

        var nextDevRoutes = {};
        if (editRouteIosInput.value.trim()) nextDevRoutes.ios = editRouteIosInput.value.trim();
        if (editRouteAndroidInput.value.trim()) nextDevRoutes.android = editRouteAndroidInput.value.trim();
        updatePayload.deviceRoutes = nextDevRoutes;

        var nextGeoRoutes = {};
        var editGeoRows = editGeoRoutesContainer.querySelectorAll('.geo-row');
        for (var egi = 0; egi < editGeoRows.length; egi++) {
          var eCode = editGeoRows[egi].querySelector('.geo-code-input');
          var eUrl = editGeoRows[egi].querySelector('.geo-url-input');
          if (eCode && eUrl) {
            var cVal = eCode.value.trim().toUpperCase();
            var uVal = eUrl.value.trim();
            if (cVal && uVal) nextGeoRoutes[cVal] = uVal;
          }
        }
        updatePayload.geoRoutes = nextGeoRoutes;

        updatePayload.timeRoutes = getTimeRoutesFromContainer(editTimeRoutesContainer);

        var editPix = {};
        if (editPixelMeta && editPixelMeta.value.trim()) editPix.meta = editPixelMeta.value.trim();
        if (editPixelGa4 && editPixelGa4.value.trim()) editPix.google = editPixelGa4.value.trim();
        if (editPixelTiktok && editPixelTiktok.value.trim()) editPix.tiktok = editPixelTiktok.value.trim();
        if (editPixelLinkedin && editPixelLinkedin.value.trim()) editPix.linkedin = editPixelLinkedin.value.trim();
        if (editPixelTwitter && editPixelTwitter.value.trim()) editPix.twitter = editPixelTwitter.value.trim();
        updatePayload.pixels = Object.keys(editPix).length > 0 ? editPix : null;
        updatePayload.pixelBridge = editPixelBridgeCheck ? editPixelBridgeCheck.checked : false;

        if (editCtaOverlayCheck && editCtaOverlayCheck.checked && editCtaMessage && editCtaButtonText && editCtaButtonUrl) {
          var cMsg = editCtaMessage.value.trim();
          var cBtn = editCtaButtonText.value.trim();
          var cUrl = editCtaButtonUrl.value.trim();
          if (cMsg && cBtn && cUrl) {
            updatePayload.ctaOverlay = {
              enabled: true,
              bannerText: cMsg,
              message: cMsg,
              buttonText: cBtn,
              buttonUrl: cUrl,
              avatarUrl: (editCtaAvatarUrl && editCtaAvatarUrl.value.trim()) || undefined,
              color: (editCtaColor && editCtaColor.value.trim()) || undefined
            };
          } else {
            updatePayload.ctaOverlay = null;
          }
        } else {
          updatePayload.ctaOverlay = null;
        }

        var nextSplits = getSplitsFromContainer(editSplitsContainer);
        if (nextSplits && nextSplits.length > 0) {
          if (nextSplits.length < 2) {
            editErrorText.textContent = 'A/B testing requires at least 2 variants or remove all variant rows.';
            editError.hidden = false;
            return;
          }
          var sumWeights = nextSplits.reduce(function(acc, item) { return acc + item.weight; }, 0);
          if (sumWeights !== 100) {
            editErrorText.textContent = 'A/B variant weights must sum to exactly 100% (currently ' + sumWeights + '%).';
            editError.hidden = false;
            return;
          }
          updatePayload.splits = nextSplits;
        } else {
          updatePayload.splits = [];
        }

        var pwdMode = editPasswordMode.value;
        if (pwdMode === 'set') {
          if (!editPasswordInput.value) {
            editErrorText.textContent = 'Enter a new password or switch the Link Password option.';
            editError.hidden = false;
            return;
          }
          updatePayload.password = editPasswordInput.value;
        } else if (pwdMode === 'clear') {
          updatePayload.clearPassword = true;
        }

        saveEditBtn.disabled = true;
        saveEditBtn.textContent = 'Saving…';
        try {
          var updated = await api('/api/urls/' + encodeURIComponent(slug), {
            method: 'PUT',
            body: JSON.stringify(updatePayload)
          });
          upsertLinkRecord({
            slug: slug,
            originalUrl: updated.originalUrl,
            expiresAt: updated.expiresAt,
            isExpired: updated.expiresAt ? new Date(updated.expiresAt) < new Date() : false,
            maxClicks: updated.maxClicks,
            isExhausted: !!(updated.maxClicks && (data.clicks || 0) >= updated.maxClicks),
            hasPassword: !!updated.hasPassword,
            label: updated.label,
            tags: updated.tags || [],
            ogTitle: updated.ogTitle,
            ogDescription: updated.ogDescription,
            publicStats: !!updated.publicStats,
            startsAt: updated.startsAt,
            fallbackUrl: updated.fallbackUrl,
            autoFailover: !!updated.autoFailover,
            isPending: !!updated.isPending,
            geoRoutes: updated.geoRoutes || {},
            timeRoutes: updated.timeRoutes || [],
            pixels: updated.pixels || null,
            pixelBridge: !!updated.pixelBridge,
            ctaOverlay: updated.ctaOverlay || null,
            deviceRoutes: updated.deviceRoutes || {},
            splits: updated.splits || [],
            healthStatus: updated.healthStatus || null,
            deepLink: !!updated.deepLink,
            campaign: updated.campaign || null,
            expiredAction: updated.expiredAction || 'message',
            expiredUrl: updated.expiredUrl || null
          });
          showToast('Link updated', 'success');
          closeModalElement();
          renderLinksView();
          checkDuplicateHint();
        } catch (err) {
          editErrorText.textContent = err.message;
          editError.hidden = false;
        } finally {
          saveEditBtn.disabled = false;
          saveEditBtn.textContent = 'Save Changes';
        }
      });

      // Wire Safe Two-Step Delete
      var initDeleteBtn = document.getElementById('initDeleteBtn');
      var cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
      var confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
      var dangerText = document.getElementById('dangerText');

      function enterDeleteConfirm() {
        dangerText.innerHTML = 'Confirm permanent deletion of <strong>/' + slugEsc + '</strong>?';
        initDeleteBtn.hidden = true;
        cancelDeleteBtn.hidden = false;
        confirmDeleteBtn.hidden = false;
        cancelDeleteBtn.focus();
      }
      function exitDeleteConfirm() {
        dangerText.innerHTML = 'Delete <strong>/' + slugEsc + '</strong> permanently?';
        initDeleteBtn.hidden = false;
        cancelDeleteBtn.hidden = true;
        confirmDeleteBtn.hidden = true;
      }

      initDeleteBtn.addEventListener('click', enterDeleteConfirm);
      cancelDeleteBtn.addEventListener('click', exitDeleteConfirm);
      confirmDeleteBtn.addEventListener('click', async function() {
        confirmDeleteBtn.disabled = true;
        confirmDeleteBtn.textContent = 'Deleting…';
        try {
          await api('/api/urls/' + encodeURIComponent(slug), { method: 'DELETE' });
          urls = urls.filter(function(u) { return u.slug !== slug; });
          selectedSlugs.delete(slug);
          showToast('Link deleted', 'success');
          closeModalElement();
          renderLinksView();
          checkDuplicateHint();
        } catch (err) {
          showToast('Failed to delete: ' + err.message, 'error');
          confirmDeleteBtn.disabled = false;
          confirmDeleteBtn.textContent = 'Confirm Delete';
        }
      });

      if (mode === 'edit') {
        switchModalTab('settings');
        editUrlInput.focus();
      } else if (mode === 'delete') {
        switchModalTab('settings');
        enterDeleteConfirm();
      } else {
        switchModalTab('analytics');
      }
    } catch (err) {
      if (err.status === 401) {
        closeModalElement();
        showVault('Your session expired. Please re-enter your admin token.');
      } else {
        modalBody.innerHTML = '<div class="alert-box" role="alert"><span>' + escapeHtml(err.message) + '</span></div>';
      }
    }
  }

  // ── Branded QR Code Design Studio ──
  async function openBrandedQrModal(slug, shortUrl) {
    modalLabel.textContent = 'Branded QR Code Studio';
    modalSlug.textContent = '/' + slug;
    modalDialog.classList.add('wide');

    var currentOpts = {
      slug: slug,
      url: shortUrl,
      errorCorrectionLevel: 'M',
      colorDark: '#0F172A',
      colorLight: '#FFFFFF',
      useGradient: false,
      gradientStart: '#6366F1',
      gradientEnd: '#06B6D4',
      cornerStyle: 'square',
      logo: 'none',
      customLogoUrl: ''
    };

    var currentSvg = '';

    modalBody.innerHTML =
      '<div class="qr-designer-grid">' +
        '<div>' +
          '<div class="qr-designer-preview-box" id="qrPreviewBox">' +
            '<div class="skeleton-wrap" style="width:100%;height:200px;"><div class="skeleton-row" style="height:100%;"></div></div>' +
          '</div>' +
          '<div style="margin-top:14px;display:flex;flex-direction:column;gap:8px;">' +
            '<div class="qr-control-label">Export High-Res Formats</div>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">' +
              '<button type="button" class="btn btn-secondary btn-sm" id="qrExportSvgBtn">' + ICONS.download + '<span>SVG Vector</span></button>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="qrExportPng512Btn">' + ICONS.download + '<span>PNG 512px</span></button>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="qrExportPng1024Btn">' + ICONS.download + '<span>PNG 1024px</span></button>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="qrExportPng2048Btn">' + ICONS.download + '<span>PNG 2048px (HD)</span></button>' +
            '</div>' +
            '<button type="button" class="btn btn-ghost btn-sm" id="qrBackToInspectorBtn" style="margin-top:4px;">Back to Inspector</button>' +
          '</div>' +
        '</div>' +

        '<div class="qr-designer-controls">' +
          '<div class="qr-control-section">' +
            '<div class="qr-control-label">Center Logo Presets</div>' +
            '<div class="qr-chip-group" id="qrLogoChips">' +
              ['none', 'globe', 'instagram', 'youtube', 'twitter', 'github', 'linkedin', 'custom'].map(function(lg) {
                var label = lg === 'none' ? 'None' : lg === 'twitter' ? 'Twitter / X' : lg.charAt(0).toUpperCase() + lg.slice(1);
                return '<button type="button" class="qr-chip' + (lg === 'none' ? ' is-active' : '') + '" data-logo="' + lg + '">' + label + '</button>';
              }).join('') +
            '</div>' +
            '<div id="qrCustomLogoWrap" style="display:none;margin-top:6px;">' +
              '<input type="url" id="qrCustomLogoInput" class="input" placeholder="https://example.com/logo.png" style="font-size:0.82rem;" />' +
            '</div>' +
          '</div>' +

          '<div class="qr-control-section">' +
            '<div class="qr-control-label">Corner &amp; Module Shapes</div>' +
            '<div class="qr-chip-group" id="qrCornerChips">' +
              [
                { id: 'square', label: 'Square Classic' },
                { id: 'rounded', label: 'Rounded Curves' },
                { id: 'dots', label: 'Extra-Rounded Dots' }
              ].map(function(st) {
                return '<button type="button" class="qr-chip' + (st.id === 'square' ? ' is-active' : '') + '" data-corner="' + st.id + '">' + st.label + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="qr-control-section">' +
            '<div class="qr-control-label">Color Mode &amp; Palette</div>' +
            '<div class="qr-color-row">' +
              '<label class="qr-color-input-wrap">' +
                '<input type="color" id="qrColorDark" value="#0F172A" />' +
                '<span>Foreground</span>' +
              '</label>' +
              '<label class="qr-color-input-wrap">' +
                '<input type="color" id="qrGradEnd" value="#06B6D4" disabled />' +
                '<span>Gradient End</span>' +
              '</label>' +
              '<label style="display:flex;align-items:center;gap:6px;font-size:0.8rem;cursor:pointer;color:var(--text);margin-left:4px;">' +
                '<input type="checkbox" id="qrGradCheck" style="accent-color:var(--accent);" />' +
                '<span>Dual Gradient</span>' +
              '</label>' +
            '</div>' +
          '</div>' +

          '<div class="qr-control-section">' +
            '<div class="qr-control-label">Background Color</div>' +
            '<div class="qr-chip-group" id="qrBgChips">' +
              [
                { label: 'White', val: '#FFFFFF' },
                { label: 'Dark (#0F172A)', val: '#0F172A' },
                { label: 'Slate (#1E293B)', val: '#1E293B' },
                { label: 'Transparent', val: 'transparent' }
              ].map(function(bg, idx) {
                return '<button type="button" class="qr-chip' + (idx === 0 ? ' is-active' : '') + '" data-bg="' + bg.val + '">' + bg.label + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="qr-control-section">' +
            '<div class="qr-control-label">Error Correction Level</div>' +
            '<div class="qr-chip-group" id="qrEcChips">' +
              [
                { label: 'L (7%)', val: 'L' },
                { label: 'M (15%)', val: 'M' },
                { label: 'Q (25%)', val: 'Q' },
                { label: 'H (30% - Best for Logos)', val: 'H' }
              ].map(function(ec) {
                return '<button type="button" class="qr-chip' + (ec.val === 'M' ? ' is-active' : '') + '" data-ec="' + ec.val + '">' + ec.label + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    openModalElement();

    var previewBox = document.getElementById('qrPreviewBox');
    var logoChips = document.getElementById('qrLogoChips');
    var cornerChips = document.getElementById('qrCornerChips');
    var bgChips = document.getElementById('qrBgChips');
    var ecChips = document.getElementById('qrEcChips');
    var colorDarkInput = document.getElementById('qrColorDark');
    var gradEndInput = document.getElementById('qrGradEnd');
    var gradCheck = document.getElementById('qrGradCheck');
    var customLogoWrap = document.getElementById('qrCustomLogoWrap');
    var customLogoInput = document.getElementById('qrCustomLogoInput');

    var refreshTimer = null;
    async function refreshQrPreview() {
      try {
        previewBox.style.opacity = '0.6';
        var payload = Object.assign({}, currentOpts);
        var res = await api('/api/qr', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        currentSvg = res.svg;
        previewBox.innerHTML = res.svg;
        previewBox.style.opacity = '1';
      } catch (err) {
        previewBox.innerHTML = '<div style="color:var(--danger);font-size:0.8rem;padding:20px;text-align:center;">Failed to generate QR preview</div>';
        previewBox.style.opacity = '1';
      }
    }

    function scheduleRefresh() {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(refreshQrPreview, 140);
    }

    logoChips.addEventListener('click', function(e) {
      var btn = e.target.closest('[data-logo]');
      if (!btn) return;
      logoChips.querySelectorAll('.qr-chip').forEach(function(c) { c.classList.remove('is-active'); });
      btn.classList.add('is-active');
      currentOpts.logo = btn.getAttribute('data-logo');
      customLogoWrap.style.display = currentOpts.logo === 'custom' ? 'block' : 'none';
      if (currentOpts.logo !== 'none' && (currentOpts.errorCorrectionLevel === 'L' || currentOpts.errorCorrectionLevel === 'M')) {
        currentOpts.errorCorrectionLevel = 'H';
        ecChips.querySelectorAll('.qr-chip').forEach(function(c) {
          c.classList.toggle('is-active', c.getAttribute('data-ec') === 'H');
        });
      }
      scheduleRefresh();
    });

    customLogoInput.addEventListener('input', function(e) {
      currentOpts.customLogoUrl = e.target.value.trim();
      scheduleRefresh();
    });

    cornerChips.addEventListener('click', function(e) {
      var btn = e.target.closest('[data-corner]');
      if (!btn) return;
      cornerChips.querySelectorAll('.qr-chip').forEach(function(c) { c.classList.remove('is-active'); });
      btn.classList.add('is-active');
      currentOpts.cornerStyle = btn.getAttribute('data-corner');
      scheduleRefresh();
    });

    colorDarkInput.addEventListener('input', function(e) {
      currentOpts.colorDark = e.target.value;
      if (currentOpts.useGradient) {
        currentOpts.gradientStart = e.target.value;
      }
      scheduleRefresh();
    });

    gradEndInput.addEventListener('input', function(e) {
      currentOpts.gradientEnd = e.target.value;
      scheduleRefresh();
    });

    gradCheck.addEventListener('change', function(e) {
      currentOpts.useGradient = e.target.checked;
      gradEndInput.disabled = !e.target.checked;
      if (e.target.checked) {
        currentOpts.gradientStart = colorDarkInput.value;
        currentOpts.gradientEnd = gradEndInput.value;
      }
      scheduleRefresh();
    });

    bgChips.addEventListener('click', function(e) {
      var btn = e.target.closest('[data-bg]');
      if (!btn) return;
      bgChips.querySelectorAll('.qr-chip').forEach(function(c) { c.classList.remove('is-active'); });
      btn.classList.add('is-active');
      currentOpts.colorLight = btn.getAttribute('data-bg');
      if (currentOpts.colorLight === '#0F172A' && currentOpts.colorDark === '#0F172A') {
        currentOpts.colorDark = '#38BDF8';
        colorDarkInput.value = '#38BDF8';
      }
      scheduleRefresh();
    });

    ecChips.addEventListener('click', function(e) {
      var btn = e.target.closest('[data-ec]');
      if (!btn) return;
      ecChips.querySelectorAll('.qr-chip').forEach(function(c) { c.classList.remove('is-active'); });
      btn.classList.add('is-active');
      currentOpts.errorCorrectionLevel = btn.getAttribute('data-ec');
      scheduleRefresh();
    });

    document.getElementById('qrExportSvgBtn').addEventListener('click', function() {
      downloadSvg(currentSvg, slug + '-branded.svg');
    });
    document.getElementById('qrExportPng512Btn').addEventListener('click', function() {
      downloadPngFromSvg(currentSvg, slug + '-512.png', 512);
    });
    document.getElementById('qrExportPng1024Btn').addEventListener('click', function() {
      downloadPngFromSvg(currentSvg, slug + '-1024.png', 1024);
    });
    document.getElementById('qrExportPng2048Btn').addEventListener('click', function() {
      downloadPngFromSvg(currentSvg, slug + '-2048.png', 2048);
    });
    document.getElementById('qrBackToInspectorBtn').addEventListener('click', function() {
      openInspectorModal(slug);
    });

    await refreshQrPreview();
  }

  // ── Multi-Channel Campaign Generator ──
  async function openCampaignModal() {
    modalLabel.textContent = 'Multi-Channel Campaign Generator';
    modalSlug.textContent = '';
    modalDialog.classList.remove('wide');
    modalBody.innerHTML =
      '<div style="display:flex;flex-direction:column;gap:16px;">' +
        '<p style="font-size:0.86rem;color:var(--text-muted);margin:0;">' +
          'Generate UTM-tagged short links across multiple social channels in one click. All generated links are grouped under a shared campaign tag for unified analytics.' +
        '</p>' +
        '<form id="campaignGenForm" style="display:flex;flex-direction:column;gap:14px;" novalidate>' +
          '<div class="adv-field">' +
            '<label for="campNameInput" class="adv-label">Campaign Name (slug/tag)</label>' +
            '<input type="text" id="campNameInput" class="adv-input mono" placeholder="e.g. black-friday-2026" required maxlength="50">' +
          '</div>' +
          '<div class="adv-field">' +
            '<label for="campUrlInput" class="adv-label">Destination URL</label>' +
            '<input type="url" id="campUrlInput" class="input-field" placeholder="https://example.com/product" required>' +
          '</div>' +
          '<div class="adv-field">' +
            '<label for="campExpirySelect" class="adv-label">Expiration (optional)</label>' +
            '<select id="campExpirySelect" class="sort-select" style="width:100%;min-height:38px;">' +
              '<option value="never">Never expire</option>' +
              '<option value="1">1 day</option>' +
              '<option value="7">7 days</option>' +
              '<option value="30">30 days</option>' +
              '<option value="90">90 days</option>' +
            '</select>' +
          '</div>' +
          '<div>' +
            '<label class="adv-label" style="margin-bottom:8px;display:block;">Select Channels</label>' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(130px, 1fr));gap:8px;">' +
              '<label class="check-row" style="font-size:0.82rem;"><input type="checkbox" name="campChannel" value="instagram" checked> <span>Instagram</span></label>' +
              '<label class="check-row" style="font-size:0.82rem;"><input type="checkbox" name="campChannel" value="youtube" checked> <span>YouTube</span></label>' +
              '<label class="check-row" style="font-size:0.82rem;"><input type="checkbox" name="campChannel" value="twitter" checked> <span>Twitter / X</span></label>' +
              '<label class="check-row" style="font-size:0.82rem;"><input type="checkbox" name="campChannel" value="linkedin" checked> <span>LinkedIn</span></label>' +
              '<label class="check-row" style="font-size:0.82rem;"><input type="checkbox" name="campChannel" value="tiktok" checked> <span>TikTok</span></label>' +
            '</div>' +
          '</div>' +
          '<div id="campErrorBox" class="alert-box" style="display:none;" role="alert"><span id="campErrorText"></span></div>' +
          '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">' +
            '<button type="button" class="btn btn-secondary" id="campCancelBtn">Cancel</button>' +
            '<button type="submit" class="btn btn-primary" id="campSubmitBtn">' + ICONS.plus + '<span>Generate Campaign Links</span></button>' +
          '</div>' +
        '</form>' +
        '<div id="campResultsContainer" style="display:none;flex-direction:column;gap:12px;margin-top:10px;padding-top:14px;border-top:1px solid var(--border);">' +
          '<div style="font-size:0.82rem;font-weight:700;color:var(--text);display:flex;align-items:center;justify-content:space-between;">' +
            '<span>Generated Campaign Links</span>' +
            '<span id="campResultBadge" class="meta-chip camp"></span>' +
          '</div>' +
          '<div id="campLinksList" style="display:flex;flex-direction:column;gap:8px;max-height:280px;overflow-y:auto;"></div>' +
        '</div>' +
      '</div>';

    openModalElement();

    var form = document.getElementById('campaignGenForm');
    var campNameInput = document.getElementById('campNameInput');
    var campUrlInput = document.getElementById('campUrlInput');
    var campExpirySelect = document.getElementById('campExpirySelect');
    var campErrorBox = document.getElementById('campErrorBox');
    var campErrorText = document.getElementById('campErrorText');
    var campSubmitBtn = document.getElementById('campSubmitBtn');
    var campCancelBtn = document.getElementById('campCancelBtn');
    var campResultsContainer = document.getElementById('campResultsContainer');
    var campResultBadge = document.getElementById('campResultBadge');
    var campLinksList = document.getElementById('campLinksList');

    campCancelBtn.addEventListener('click', closeModalElement);

    form.addEventListener('submit', async function(e) {
      e.preventDefault();
      campErrorBox.style.display = 'none';

      var name = campNameInput.value.trim();
      var url = campUrlInput.value.trim();
      if (!name) {
        campErrorText.textContent = 'Enter a campaign name.';
        campErrorBox.style.display = 'flex';
        campNameInput.focus();
        return;
      }
      if (!url || (!url.startsWith('http://') && !url.startsWith('https://'))) {
        campErrorText.textContent = 'Enter a valid URL starting with http:// or https://';
        campErrorBox.style.display = 'flex';
        campUrlInput.focus();
        return;
      }

      var selectedChannels = [];
      form.querySelectorAll('input[name="campChannel"]:checked').forEach(function(cb) {
        selectedChannels.push(cb.value);
      });
      if (!selectedChannels.length) {
        campErrorText.textContent = 'Select at least one social channel.';
        campErrorBox.style.display = 'flex';
        return;
      }

      campSubmitBtn.disabled = true;
      campSubmitBtn.querySelector('span').textContent = 'Generating…';

      try {
        var res = await api('/api/campaigns', {
          method: 'POST',
          body: JSON.stringify({
            name: name,
            url: url,
            channels: selectedChannels,
            expiresIn: campExpirySelect.value
          })
        });

        campResultBadge.textContent = res.campaign + ' (' + res.count + ')';
        var listHtml = (res.links || []).map(function(item) {
          return (
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius-sm);padding:8px 12px;">' +
              '<div style="min-width:0;flex:1;">' +
                '<div style="display:flex;align-items:center;gap:6px;">' +
                  '<span class="meta-chip camp" style="text-transform:capitalize;font-size:0.7rem;">' + escapeHtml(item.channel) + '</span>' +
                  '<a href="' + escapeHtml(item.shortUrl) + '" target="_blank" rel="noopener noreferrer" class="mono" style="font-size:0.8rem;color:var(--link);text-decoration:none;">' + escapeHtml(item.shortUrl) + '</a>' +
                '</div>' +
                '<div style="font-size:0.72rem;color:var(--text-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:2px;">' + escapeHtml(item.targetUrl) + '</div>' +
              '</div>' +
              '<button type="button" class="btn btn-secondary btn-sm" data-copy-camp="' + escapeHtml(item.shortUrl) + '" style="min-height:30px;padding:4px 10px;font-size:0.75rem;">' +
                'Copy' +
              '</button>' +
            '</div>'
          );
        }).join('');
        campLinksList.innerHTML = listHtml;
        campResultsContainer.style.display = 'flex';

        campLinksList.querySelectorAll('[data-copy-camp]').forEach(function(btn) {
          btn.addEventListener('click', function() {
            copyText(btn.getAttribute('data-copy-camp'));
            btn.textContent = 'Copied!';
            setTimeout(function() { btn.textContent = 'Copy'; }, 1500);
          });
        });

        currentCampaign = res.campaign;
        showToast('Created ' + res.count + ' campaign links', 'success');
        await loadLinks();
      } catch (err) {
        campErrorText.textContent = err.message;
        campErrorBox.style.display = 'flex';
      } finally {
        campSubmitBtn.disabled = false;
        campSubmitBtn.querySelector('span').textContent = 'Generate Campaign Links';
      }
    });
  }

  if (campaignFilterSelect) {
    campaignFilterSelect.addEventListener('change', function() {
      currentCampaign = campaignFilterSelect.value;
      renderLinksView();
    });
  }
  if (workspaceFilterSelect) {
    workspaceFilterSelect.addEventListener('change', function() {
      currentWorkspace = workspaceFilterSelect.value;
      renderLinksView();
    });
  }
  if (clearCampaignFilterBtn) {
    clearCampaignFilterBtn.addEventListener('click', function() {
      currentCampaign = '';
      if (campaignFilterSelect) campaignFilterSelect.value = '';
      renderLinksView();
    });
  }
  if (campaignModalBtn) {
    campaignModalBtn.addEventListener('click', function() {
      openCampaignModal();
    });
  }

  // ── Link-in-Bio & Profile Studio ──
  var BIO_THEMES = {
    midnight: { bg: '#090D16', card: '#111827', border: 'rgba(148, 163, 184, 0.16)', text: '#F8FAFC', muted: '#94A3B8', accent: '#38BDF8' },
    paper: { bg: '#F8FAFC', card: '#FFFFFF', border: '#E2E8F0', text: '#0F172A', muted: '#64748B', accent: '#2563EB' },
    emerald: { bg: '#030A06', card: '#091910', border: 'rgba(34, 197, 94, 0.28)', text: '#ECFDF5', muted: '#6EE7B7', accent: '#10B981' },
    sunset: { bg: '#0F0913', card: '#1A1022', border: 'rgba(244, 63, 94, 0.28)', text: '#FFF1F2', muted: '#FDA4AF', accent: '#F43F5E' },
    glass: { bg: '#060913', card: 'rgba(255, 255, 255, 0.05)', border: 'rgba(255, 255, 255, 0.12)', text: '#FFFFFF', muted: '#94A3B8', accent: '#818CF8' }
  };

  async function fetchBioPages() {
    try {
      var res = await api('/api/bio');
      bioPages = (res && res.profiles) || [];
      if (bioCountBadge) bioCountBadge.textContent = bioPages.length.toString();
      renderBioPagesView();
    } catch (err) {
      if (err.status === 401) {
        showVault('Your session expired. Please re-enter your admin token.');
      } else if (bioPagesContainer) {
        bioPagesContainer.innerHTML = '<div class="alert-box" role="alert"><span>Failed to load bio profiles: ' + escapeHtml(err.message) + '</span></div>';
      }
    }
  }

  function renderBioPagesView() {
    if (!bioPagesContainer) return;
    if (!bioPages.length) {
      bioPagesContainer.innerHTML =
        '<div style="text-align:center;padding:48px 24px;background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);max-width:540px;margin:24px auto;">' +
          '<div style="width:54px;height:54px;border-radius:50%;background:var(--accent-soft);color:var(--accent);display:inline-flex;align-items:center;justify-content:center;margin-bottom:14px;">' + ICONS.user + '</div>' +
          '<h3 style="font-size:1.1rem;font-weight:700;color:var(--text);margin-bottom:6px;">No Bio Profiles Yet</h3>' +
          '<p style="font-size:0.86rem;color:var(--text-muted);margin-bottom:18px;">Create a beautiful mobile landing page for your Instagram, TikTok, or Twitter bio with custom links and zero social media blocks.</p>' +
          '<button type="button" class="btn btn-primary btn-sm" id="emptyCreateBioBtn">' +
            ICONS.plus + '<span>Create First Bio Page</span>' +
          '</button>' +
        '</div>';
      var emptyBtn = document.getElementById('emptyCreateBioBtn');
      if (emptyBtn) {
        emptyBtn.addEventListener('click', function() {
          openBioEditorModal(null);
        });
      }
      return;
    }

    var origin = window.location.origin;
    var cardsHtml = bioPages.map(function(p) {
      var handle = escapeHtml(p.handle);
      var title = escapeHtml(p.title || p.handle);
      var publicUrl = origin + '/bio/' + handle;
      var linksCount = p.linksCount || 0;
      var totalClicks = p.totalClicks || 0;
      var theme = escapeHtml(p.theme || 'midnight');
      
      var avatarMarkup = '';
      if (p.avatarUrl) {
        avatarMarkup = '<img class="bio-card-avatar" src="' + escapeHtml(p.avatarUrl) + '" alt="' + title + '" /><div class="bio-card-avatar" style="display:none;">' + escapeHtml((p.title || p.handle).charAt(0).toUpperCase()) + '</div>';
      } else {
        avatarMarkup = '<div class="bio-card-avatar">' + escapeHtml((p.title || p.handle).charAt(0).toUpperCase()) + '</div>';
      }

      return (
        '<div class="bio-card" data-bio-handle="' + handle + '">' +
          '<div class="bio-card-head">' +
            avatarMarkup +
            '<div class="bio-card-info">' +
              '<div class="bio-card-title">' +
                '<span>' + title + '</span>' +
                (p.verified ? '<span style="color:var(--accent);display:inline-flex;" title="Verified Profile">' + ICONS.check + '</span>' : '') +
              '</div>' +
              '<div class="bio-card-handle">@' + handle + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="bio-card-stats">' +
            '<div class="bio-stat-item"><span class="bio-stat-label">Links</span><span class="bio-stat-val">' + linksCount + '</span></div>' +
            '<div class="bio-stat-item"><span class="bio-stat-label">Clicks</span><span class="bio-stat-val">' + totalClicks.toLocaleString() + '</span></div>' +
            '<div class="bio-stat-item"><span class="bio-stat-label">Leads</span><span class="bio-stat-val">' + (p.subscribersCount || 0) + '</span></div>' +
            '<div class="bio-stat-item"><span class="bio-stat-label">Theme</span><span class="bio-stat-val" style="font-size:0.85rem;text-transform:capitalize;">' + theme + '</span></div>' +
          '</div>' +
          '<div class="bio-card-actions">' +
            '<div style="display:flex;gap:6px;">' +
              '<button type="button" class="btn btn-secondary btn-sm" data-action="copy-bio" data-url="' + escapeHtml(publicUrl) + '" title="Copy public link">' +
                ICONS.copy + '<span>Copy Link</span>' +
              '</button>' +
              '<a href="/bio/' + handle + '" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm" title="Open public bio">' +
                ICONS.globe + '<span>View</span>' +
              '</a>' +
            '</div>' +
            '<div style="display:flex;gap:6px;">' +
              '<button type="button" class="btn btn-ghost btn-sm" data-action="leads-bio" data-handle="' + handle + '" title="View Subscribers & Leads">' +
                ICONS.user + '<span>Leads' + (p.subscribersCount ? ' (' + p.subscribersCount + ')' : '') + '</span>' +
              '</button>' +
              '<button type="button" class="btn btn-ghost btn-sm" data-action="edit-bio" data-handle="' + handle + '" title="Edit profile">' +
                ICONS.pencil + '<span>Edit</span>' +
              '</button>' +
              '<button type="button" class="btn btn-ghost btn-sm" data-action="delete-bio" data-handle="' + handle + '" style="color:var(--danger);" title="Delete profile">' +
                ICONS.trash +
              '</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    bioPagesContainer.innerHTML = '<div class="bio-grid">' + cardsHtml + '</div>';

    bioPagesContainer.querySelectorAll('img.bio-card-avatar').forEach(function(img) {
      img.addEventListener('error', function() {
        img.style.display = 'none';
        if (img.nextElementSibling) img.nextElementSibling.style.display = 'flex';
      });
    });

    var cards = bioPagesContainer.querySelectorAll('.bio-card');
    cards.forEach(function(card) {
      card.addEventListener('click', async function(e) {
        var copyBtn = e.target.closest('[data-action="copy-bio"]');
        if (copyBtn) {
          var urlToCopy = copyBtn.getAttribute('data-url');
          await copyText(urlToCopy);
          showToast('Bio link copied to clipboard', 'success');
          return;
        }
        var leadsBtn = e.target.closest('[data-action="leads-bio"]');
        if (leadsBtn) {
          var handleForLeads = leadsBtn.getAttribute('data-handle');
          openBioLeadsModal(handleForLeads);
          return;
        }
        var editBtn = e.target.closest('[data-action="edit-bio"]');
        if (editBtn) {
          var handleToEdit = editBtn.getAttribute('data-handle');
          openBioEditorModal(handleToEdit);
          return;
        }
        var deleteBtn = e.target.closest('[data-action="delete-bio"]');
        if (deleteBtn) {
          var handleToDel = deleteBtn.getAttribute('data-handle');
          if (deleteBtn.getAttribute('data-confirm') === 'true') {
            try {
              deleteBtn.disabled = true;
              await api('/api/bio/' + encodeURIComponent(handleToDel), { method: 'DELETE' });
              showToast('Bio profile @' + handleToDel + ' deleted', 'success');
              fetchBioPages();
            } catch (err) {
              showToast('Failed to delete: ' + err.message, 'error');
              deleteBtn.disabled = false;
            }
          } else {
            deleteBtn.setAttribute('data-confirm', 'true');
            deleteBtn.innerHTML = ICONS.trash + '<span style="font-size:0.75rem;margin-left:4px;">Confirm?</span>';
            setTimeout(function() {
              if (deleteBtn && deleteBtn.isConnected) {
                deleteBtn.removeAttribute('data-confirm');
                deleteBtn.innerHTML = ICONS.trash;
              }
            }, 3000);
          }
          return;
        }
      });
    });
  }

  async function openBioLeadsModal(handle) {
    modalLabel.textContent = 'Subscribers & Leads (@' + handle + ')';
    modalSlug.textContent = '';
    modalDialog.classList.remove('wide');
    modalBody.innerHTML =
      '<div class="skeleton-wrap" aria-busy="true">' +
        '<div class="skeleton-row"></div>' +
        '<div class="skeleton-row"></div>' +
      '</div>';
    openModalElement();

    try {
      var data = await api('/api/bio/' + encodeURIComponent(handle) + '/subscribers');
      var subscribers = data.subscribers || [];
      var csvUrl = '/api/bio/' + encodeURIComponent(handle) + '/subscribers?format=csv';

      var contentHtml =
        '<div style="display:flex;flex-direction:column;gap:14px;">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">' +
            '<div>' +
              '<div style="font-size:1.1rem;font-weight:700;color:var(--text);">' + subscribers.length.toLocaleString() + ' Total ' + (subscribers.length === 1 ? 'Subscriber' : 'Subscribers') + '</div>' +
              '<div style="font-size:0.78rem;color:var(--text-muted);">Email leads collected from public bio page newsletter block.</div>' +
            '</div>' +
            '<a href="' + escapeHtml(csvUrl) + '" download="' + escapeHtml(handle) + '-subscribers.csv" class="btn btn-secondary btn-sm" id="bioLeadsDownloadCsvBtn">' +
              ICONS.download + '<span>Export CSV</span>' +
            '</a>' +
          '</div>';

      if (!subscribers.length) {
        contentHtml +=
          '<div style="text-align:center;padding:32px 16px;background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius-sm);color:var(--text-muted);font-size:0.85rem;">' +
            'No leads captured yet. Make sure Lead Capture is enabled in this bio profile settings.' +
          '</div>';
      } else {
        contentHtml +=
          '<div style="max-height:360px;overflow-y:auto;border:1px solid var(--border);border-radius:var(--radius-sm);">' +
            '<table style="width:100%;border-collapse:collapse;font-size:0.82rem;">' +
              '<thead>' +
                '<tr style="background:var(--surface-2);border-bottom:1px solid var(--border);color:var(--text-muted);text-align:left;">' +
                  '<th style="padding:8px 12px;font-weight:600;">Email</th>' +
                  '<th style="padding:8px 12px;font-weight:600;width:140px;">Subscribed At</th>' +
                '</tr>' +
              '</thead>' +
              '<tbody>' +
                subscribers.map(function(s) {
                  return (
                    '<tr style="border-bottom:1px solid var(--border-subtle);">' +
                      '<td style="padding:8px 12px;font-family:var(--font-mono);color:var(--text);">' + escapeHtml(s.email) + '</td>' +
                      '<td style="padding:8px 12px;color:var(--text-muted);white-space:nowrap;">' + (s.subscribedAt ? fmtDate(s.subscribedAt) : 'Recent') + '</td>' +
                    '</tr>'
                  );
                }).join('') +
              '</tbody>' +
            '</table>' +
          '</div>';
      }

      contentHtml +=
          '<div style="display:flex;justify-content:flex-end;margin-top:6px;">' +
            '<button type="button" class="btn btn-secondary" id="bioLeadsCloseBtn">Close</button>' +
          '</div>' +
        '</div>';

      modalBody.innerHTML = contentHtml;
      var closeBtn = document.getElementById('bioLeadsCloseBtn');
      if (closeBtn) closeBtn.addEventListener('click', closeModalElement);
    } catch (err) {
      modalBody.innerHTML = '<div class="alert-box" role="alert"><span>Failed to load subscribers: ' + escapeHtml(err.message) + '</span></div>';
    }
  }

  async function openBioEditorModal(handleToEdit) {
    modalLabel.textContent = handleToEdit ? ('Edit Bio Profile (@' + handleToEdit + ')') : 'Create Bio Profile';
    modalDialog.classList.add('wide');
    modalBody.innerHTML =
      '<div class="skeleton-wrap" aria-busy="true">' +
        '<div class="skeleton-row"></div>' +
        '<div class="skeleton-row"></div>' +
        '<div class="skeleton-row"></div>' +
      '</div>';
    openModalElement();

    var profile = null;
    if (handleToEdit) {
      try {
        var res = await api('/api/bio/' + encodeURIComponent(handleToEdit));
        profile = res.profile;
      } catch (err) {
        modalBody.innerHTML = '<div class="alert-box" role="alert"><span>Failed to load profile: ' + escapeHtml(err.message) + '</span></div>';
        return;
      }
    } else {
      profile = {
        handle: '',
        title: '',
        bio: '',
        avatarUrl: '',
        verified: false,
        theme: 'midnight',
        socials: {},
        links: [
          { id: 'lnk_' + Math.random().toString(36).substring(2, 8), title: 'My Portfolio', url: 'https://example.com', icon: 'globe', highlight: true, clicks: 0 },
          { id: 'lnk_' + Math.random().toString(36).substring(2, 8), title: 'Latest Project', url: 'https://github.com', icon: 'github', highlight: false, clicks: 0 }
        ]
      };
    }

    var currentTheme = profile.theme || 'midnight';
    var editorLinks = (profile.links || []).map(function(l) {
      return {
        id: l.id || ('lnk_' + Math.random().toString(36).substring(2, 8)),
        title: l.title || '',
        url: l.url || '',
        icon: l.icon || 'globe',
        highlight: !!l.highlight,
        clicks: l.clicks || 0
      };
    });

    var themesList = ['midnight', 'paper', 'emerald', 'sunset', 'glass'];
    var themeSwatchesHtml = themesList.map(function(t) {
      return '<button type="button" class="bio-theme-swatch' + (currentTheme === t ? ' is-active' : '') + '" data-theme-val="' + t + '">' +
        t.charAt(0).toUpperCase() + t.slice(1) +
      '</button>';
    }).join('');

    var editorHtml =
      '<div class="bio-editor-grid">' +
        '<div class="bio-editor-form" style="display:flex;flex-direction:column;gap:16px;">' +
          '<div style="display:flex;flex-direction:column;gap:12px;">' +
            '<div>' +
              '<label for="bioHandleInput" style="font-size:0.8rem;font-weight:600;display:block;margin-bottom:4px;color:var(--text);">Handle (URL slug)</label>' +
              '<div style="display:flex;align-items:center;">' +
                '<span style="font-family:var(--font-mono);font-size:0.84rem;padding:9px 12px;background:var(--surface-3);border:1px solid var(--border);border-right:none;border-radius:var(--radius-sm) 0 0 var(--radius-sm);color:var(--text-muted);">' + escapeHtml(window.location.host) + '/bio/</span>' +
                '<input type="text" id="bioHandleInput" class="input" style="border-radius:0 var(--radius-sm) var(--radius-sm) 0;flex:1;" placeholder="username" value="' + escapeHtml(profile.handle || '') + '"' + (handleToEdit ? ' disabled' : '') + ' />' +
              '</div>' +
              '<span style="font-size:0.72rem;color:var(--text-muted);margin-top:2px;display:block;">2-30 letters, numbers, hyphens or underscores. Matches /bio/:handle and /p/:handle.</span>' +
            '</div>' +
            '<div class="bio-form-grid-2">' +
              '<div>' +
                '<label for="bioTitleInput" style="font-size:0.8rem;font-weight:600;display:block;margin-bottom:4px;color:var(--text);">Display Name / Title</label>' +
                '<input type="text" id="bioTitleInput" class="input" placeholder="e.g. Alex Morgan" value="' + escapeHtml(profile.title || '') + '" />' +
              '</div>' +
              '<div>' +
                '<label for="bioAvatarInput" style="font-size:0.8rem;font-weight:600;display:block;margin-bottom:4px;color:var(--text);">Avatar Image URL</label>' +
                '<input type="url" id="bioAvatarInput" class="input" placeholder="https://..." value="' + escapeHtml(profile.avatarUrl || '') + '" />' +
              '</div>' +
            '</div>' +
            '<div>' +
              '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">' +
                '<label for="bioBioInput" style="font-size:0.8rem;font-weight:600;color:var(--text);">Bio / Tagline</label>' +
                '<span id="bioCharCounter" style="font-size:0.72rem;color:var(--text-muted);font-family:var(--font-mono);">' + (profile.bio ? profile.bio.length : 0) + ' / 280</span>' +
              '</div>' +
              '<textarea id="bioBioInput" class="input" rows="2" maxlength="280" style="resize:vertical;font-size:0.84rem;" placeholder="Creator, developer, and builder...">' + escapeHtml(profile.bio || '') + '</textarea>' +
            '</div>' +
            '<div style="display:flex;align-items:center;gap:8px;">' +
              '<input type="checkbox" id="bioVerifiedCheck" ' + (profile.verified ? 'checked' : '') + ' style="width:16px;height:16px;accent-color:var(--accent);" />' +
              '<label for="bioVerifiedCheck" style="font-size:0.82rem;font-weight:600;cursor:pointer;color:var(--text);">Show Verified Badge on Page & Unfurler</label>' +
            '</div>' +
          '</div>' +

          '<div>' +
            '<label style="font-size:0.8rem;font-weight:600;display:block;margin-bottom:6px;color:var(--text);">Theme Preset</label>' +
            '<div class="bio-theme-picker" id="bioThemePicker">' + themeSwatchesHtml + '</div>' +
          '</div>' +

          '<div>' +
            '<label style="font-size:0.8rem;font-weight:600;display:block;margin-bottom:6px;color:var(--text);">Social Icons</label>' +
            '<div class="bio-form-grid-2">' +
              '<input type="text" id="bioSocialInsta" class="input" placeholder="Instagram username" value="' + escapeHtml((profile.socials && profile.socials.instagram) || '') + '" style="font-size:0.82rem;" />' +
              '<input type="text" id="bioSocialTwitter" class="input" placeholder="Twitter / X username" value="' + escapeHtml((profile.socials && profile.socials.twitter) || '') + '" style="font-size:0.82rem;" />' +
              '<input type="text" id="bioSocialYoutube" class="input" placeholder="YouTube channel / URL" value="' + escapeHtml((profile.socials && profile.socials.youtube) || '') + '" style="font-size:0.82rem;" />' +
              '<input type="text" id="bioSocialGithub" class="input" placeholder="GitHub username" value="' + escapeHtml((profile.socials && profile.socials.github) || '') + '" style="font-size:0.82rem;" />' +
              '<input type="text" id="bioSocialLinkedin" class="input" placeholder="LinkedIn URL" value="' + escapeHtml((profile.socials && profile.socials.linkedin) || '') + '" style="font-size:0.82rem;" />' +
              '<input type="text" id="bioSocialDiscord" class="input" placeholder="Discord invite URL" value="' + escapeHtml((profile.socials && profile.socials.discord) || '') + '" style="font-size:0.82rem;" />' +
              '<input type="text" id="bioSocialEmail" class="input" placeholder="Contact email" value="' + escapeHtml((profile.socials && profile.socials.email) || '') + '" style="font-size:0.82rem;" />' +
              '<input type="text" id="bioSocialWebsite" class="input" placeholder="Website URL" value="' + escapeHtml((profile.socials && profile.socials.website) || '') + '" style="font-size:0.82rem;" />' +
            '</div>' +
          '</div>' +

          '<div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
              '<label style="font-size:0.8rem;font-weight:600;color:var(--text);">Profile Button Links</label>' +
              '<button type="button" class="btn btn-secondary btn-sm" id="bioAddLinkBtn">' +
                ICONS.plus + '<span>Add Link</span>' +
              '</button>' +
            '</div>' +
            '<div class="bio-links-editor-list" id="bioLinksList"></div>' +
          '</div>' +

          '<div>' +
            '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">' +
              '<label style="font-size:0.8rem;font-weight:600;color:var(--text);">Newsletter &amp; Lead Capture</label>' +
              '<label class="check-row" style="margin:0;font-size:0.78rem;">' +
                '<input type="checkbox" id="bioLeadCaptureCheck"' + (profile.leadCapture && profile.leadCapture.enabled ? ' checked' : '') + ' style="accent-color:var(--accent);">' +
                '<span>Enable form</span>' +
              '</label>' +
            '</div>' +
            '<div id="bioLeadCaptureFields"' + (profile.leadCapture && profile.leadCapture.enabled ? '' : ' style="display:none;"') + ' class="bio-form-grid-2">' +
              '<input type="text" id="bioLeadTitle" class="input" placeholder="Title (e.g. Join my newsletter)" value="' + escapeHtml((profile.leadCapture && profile.leadCapture.title) || '') + '" style="font-size:0.82rem;" />' +
              '<input type="text" id="bioLeadButtonText" class="input" placeholder="Button text (e.g. Subscribe)" value="' + escapeHtml((profile.leadCapture && profile.leadCapture.buttonText) || '') + '" style="font-size:0.82rem;" />' +
              '<input type="text" id="bioLeadDesc" class="input" placeholder="Description (e.g. Get weekly tips directly in your inbox)" value="' + escapeHtml((profile.leadCapture && profile.leadCapture.description) || '') + '" style="grid-column:1 / -1;font-size:0.82rem;" />' +
            '</div>' +
          '</div>' +

          '<div>' +
            '<label style="font-size:0.8rem;font-weight:600;display:block;margin-bottom:6px;color:var(--text);">Retargeting Pixels &amp; Tracking</label>' +
            '<div class="bio-form-grid-2">' +
              '<input type="text" id="bioPixelMeta" class="input mono" placeholder="Meta Pixel ID" value="' + escapeHtml((profile.pixels && profile.pixels.meta) || '') + '" style="font-size:0.82rem;" />' +
              '<input type="text" id="bioPixelGa4" class="input mono" placeholder="GA4 ID (G-XXXXXXXXXX)" value="' + escapeHtml((profile.pixels && profile.pixels.google) || '') + '" style="font-size:0.82rem;" />' +
              '<input type="text" id="bioPixelTiktok" class="input mono" placeholder="TikTok Pixel ID" value="' + escapeHtml((profile.pixels && profile.pixels.tiktok) || '') + '" style="font-size:0.82rem;" />' +
              '<input type="text" id="bioPixelLinkedin" class="input mono" placeholder="LinkedIn Partner ID" value="' + escapeHtml((profile.pixels && profile.pixels.linkedin) || '') + '" style="font-size:0.82rem;" />' +
              '<input type="text" id="bioPixelTwitter" class="input mono" placeholder="Twitter / X Pixel ID" value="' + escapeHtml((profile.pixels && profile.pixels.twitter) || '') + '" style="grid-column:1 / -1;font-size:0.82rem;" />' +
            '</div>' +
          '</div>' +

          '<div id="bioModalError" class="alert-box" style="display:none;" role="alert">' +
            '<span id="bioModalErrorText"></span>' +
          '</div>' +

          '<div style="display:flex;justify-content:flex-end;gap:8px;padding-top:12px;border-top:1px solid var(--border);">' +
            '<button type="button" class="btn btn-secondary" id="bioCancelBtn">Cancel</button>' +
            '<button type="button" class="btn btn-primary" id="bioSaveBtn">' +
              ICONS.check + '<span>' + (handleToEdit ? 'Save Changes' : 'Create Bio Profile') + '</span>' +
            '</button>' +
          '</div>' +
        '</div>' +

        '<div class="bio-sim-wrap">' +
          '<div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:var(--text-muted);margin-bottom:4px;">' +
            'Live Mobile Preview' +
          '</div>' +
          '<div class="bio-sim-frame" id="bioSimFrame"></div>' +
        '</div>' +
      '</div>';

    modalBody.innerHTML = editorHtml;

    var handleInput = document.getElementById('bioHandleInput');
    var titleInput = document.getElementById('bioTitleInput');
    var avatarInput = document.getElementById('bioAvatarInput');
    var bioInput = document.getElementById('bioBioInput');
    var charCounter = document.getElementById('bioCharCounter');
    var verifiedCheck = document.getElementById('bioVerifiedCheck');
    var themePicker = document.getElementById('bioThemePicker');
    var linksListEl = document.getElementById('bioLinksList');
    var addLinkBtn = document.getElementById('bioAddLinkBtn');
    var simFrame = document.getElementById('bioSimFrame');
    var cancelBtn = document.getElementById('bioCancelBtn');
    var saveBtn = document.getElementById('bioSaveBtn');
    var errorBox = document.getElementById('bioModalError');
    var errorText = document.getElementById('bioModalErrorText');

    var socialInsta = document.getElementById('bioSocialInsta');
    var socialTwitter = document.getElementById('bioSocialTwitter');
    var socialYoutube = document.getElementById('bioSocialYoutube');
    var socialGithub = document.getElementById('bioSocialGithub');
    var socialLinkedin = document.getElementById('bioSocialLinkedin');
    var socialDiscord = document.getElementById('bioSocialDiscord');
    var socialEmail = document.getElementById('bioSocialEmail');
    var socialWebsite = document.getElementById('bioSocialWebsite');

    var bioPixelMeta = document.getElementById('bioPixelMeta');
    var bioPixelGa4 = document.getElementById('bioPixelGa4');
    var bioPixelTiktok = document.getElementById('bioPixelTiktok');
    var bioPixelLinkedin = document.getElementById('bioPixelLinkedin');
    var bioPixelTwitter = document.getElementById('bioPixelTwitter');

    var bioLeadCaptureCheck = document.getElementById('bioLeadCaptureCheck');
    var bioLeadCaptureFields = document.getElementById('bioLeadCaptureFields');
    var bioLeadTitle = document.getElementById('bioLeadTitle');
    var bioLeadButtonText = document.getElementById('bioLeadButtonText');
    var bioLeadDesc = document.getElementById('bioLeadDesc');

    if (bioLeadCaptureCheck && bioLeadCaptureFields) {
      bioLeadCaptureCheck.addEventListener('change', function() {
        bioLeadCaptureFields.style.display = bioLeadCaptureCheck.checked ? 'grid' : 'none';
        updateSimulator();
      });
    }
    [bioLeadTitle, bioLeadButtonText, bioLeadDesc].forEach(function(inp) {
      if (inp) inp.addEventListener('input', updateSimulator);
    });

    function syncLinksEditor() {
      linksListEl.innerHTML = '';
      if (!editorLinks.length) {
        linksListEl.innerHTML = '<div style="font-size:0.8rem;color:var(--text-muted);padding:12px;text-align:center;background:var(--surface-2);border-radius:var(--radius-sm);">No links added yet. Click &ldquo;Add Link&rdquo; above.</div>';
        return;
      }
      editorLinks.forEach(function(lnk, idx) {
        var row = document.createElement('div');
        row.className = 'bio-link-editor-item';
        row.innerHTML =
          '<div class="bio-link-editor-row">' +
            '<div class="bio-link-editor-actions">' +
              '<button type="button" class="btn btn-ghost btn-xs" data-move="up" title="Move up"' + (idx === 0 ? ' disabled' : '') + '>' + ICONS.arrowUp + '</button>' +
              '<button type="button" class="btn btn-ghost btn-xs" data-move="down" title="Move down"' + (idx === editorLinks.length - 1 ? ' disabled' : '') + '>' + ICONS.arrowDown + '</button>' +
            '</div>' +
            '<input type="text" class="input bio-link-title-in" placeholder="Button Title (e.g. My Shop)" value="' + escapeHtml(lnk.title) + '" style="flex:1;font-size:0.84rem;" />' +
            '<select class="sort-select bio-link-icon-sel" style="font-size:0.8rem;padding:6px 8px;">' +
              ['globe', 'link', 'instagram', 'twitter', 'youtube', 'github', 'linkedin', 'email', 'discord', 'music'].map(function(ic) {
                return '<option value="' + ic + '"' + (lnk.icon === ic ? ' selected' : '') + '>' + ic.charAt(0).toUpperCase() + ic.slice(1) + '</option>';
              }).join('') +
            '</select>' +
            '<button type="button" class="btn btn-ghost btn-xs" data-action="remove-link" style="color:var(--danger);" title="Remove link">' + ICONS.trash + '</button>' +
          '</div>' +
          '<div class="bio-link-editor-row">' +
            '<input type="url" class="input bio-link-url-in" placeholder="Destination URL (https://...)" value="' + escapeHtml(lnk.url) + '" style="flex:1;font-size:0.82rem;" />' +
            '<label style="display:flex;align-items:center;gap:4px;font-size:0.75rem;cursor:pointer;color:var(--text-muted);white-space:nowrap;">' +
              '<input type="checkbox" class="bio-link-highlight-ch" ' + (lnk.highlight ? 'checked' : '') + ' style="accent-color:var(--accent);" />' +
              '<span>Highlight</span>' +
            '</label>' +
          '</div>';

        row.querySelector('.bio-link-title-in').addEventListener('input', function(e) {
          lnk.title = e.target.value;
          updateSimulator();
        });
        row.querySelector('.bio-link-url-in').addEventListener('input', function(e) {
          lnk.url = e.target.value;
          updateSimulator();
        });
        row.querySelector('.bio-link-icon-sel').addEventListener('change', function(e) {
          lnk.icon = e.target.value;
          updateSimulator();
        });
        row.querySelector('.bio-link-highlight-ch').addEventListener('change', function(e) {
          lnk.highlight = e.target.checked;
          updateSimulator();
        });
        var moveUpBtn = row.querySelector('[data-move="up"]');
        if (moveUpBtn) {
          moveUpBtn.addEventListener('click', function() {
            if (idx > 0) {
              var temp = editorLinks[idx];
              editorLinks[idx] = editorLinks[idx - 1];
              editorLinks[idx - 1] = temp;
              syncLinksEditor();
              updateSimulator();
            }
          });
        }
        var moveDownBtn = row.querySelector('[data-move="down"]');
        if (moveDownBtn) {
          moveDownBtn.addEventListener('click', function() {
            if (idx < editorLinks.length - 1) {
              var temp2 = editorLinks[idx];
              editorLinks[idx] = editorLinks[idx + 1];
              editorLinks[idx + 1] = temp2;
              syncLinksEditor();
              updateSimulator();
            }
          });
        }
        row.querySelector('[data-action="remove-link"]').addEventListener('click', function() {
          editorLinks.splice(idx, 1);
          syncLinksEditor();
          updateSimulator();
        });

        linksListEl.appendChild(row);
      });
    }

    function updateSimulator() {
      if (!simFrame) return;
      var t = BIO_THEMES[currentTheme] || BIO_THEMES.midnight;
      simFrame.style.setProperty('--bio-bg', t.bg);
      simFrame.style.setProperty('--bio-card-bg', t.card);
      simFrame.style.setProperty('--bio-border', t.border);
      simFrame.style.setProperty('--bio-text', t.text);
      simFrame.style.setProperty('--bio-muted', t.muted);
      simFrame.style.setProperty('--bio-accent', t.accent);

      var title = (titleInput.value.trim() || handleInput.value.trim() || 'Your Name');
      var handle = (handleInput.value.trim() || 'username');
      var bio = bioInput.value.trim();
      var avatar = avatarInput.value.trim();
      var verified = verifiedCheck.checked;

      var avatarHtml = '';
      if (avatar) {
        avatarHtml = '<img class="bio-sim-avatar-img" src="' + escapeHtml(avatar) + '" alt="' + escapeHtml(title) + '" /><div class="bio-sim-avatar-fallback" style="display:none;">' + escapeHtml(title.charAt(0).toUpperCase()) + '</div>';
      } else {
        avatarHtml = '<div class="bio-sim-avatar-fallback">' + escapeHtml(title.charAt(0).toUpperCase()) + '</div>';
      }

      var socialsMap = {
        instagram: socialInsta.value.trim(),
        twitter: socialTwitter.value.trim(),
        youtube: socialYoutube.value.trim(),
        github: socialGithub.value.trim(),
        linkedin: socialLinkedin.value.trim(),
        discord: socialDiscord.value.trim(),
        email: socialEmail.value.trim(),
        website: socialWebsite.value.trim()
      };
      var socialPills = [];
      Object.keys(socialsMap).forEach(function(k) {
        if (socialsMap[k] && ICONS[k]) {
          socialPills.push('<div class="bio-sim-social-pill" title="' + k + '">' + ICONS[k] + '</div>');
        } else if (socialsMap[k] && k === 'website') {
          socialPills.push('<div class="bio-sim-social-pill" title="website">' + ICONS.globe + '</div>');
        }
      });

      var linkButtonsHtml = editorLinks.map(function(l) {
        var iconSvg = ICONS[l.icon] || ICONS.globe;
        var highlightClass = l.highlight ? ' highlight' : '';
        return (
          '<div class="bio-sim-btn' + highlightClass + '">' +
            '<span style="display:inline-flex;align-items:center;color:var(--bio-accent);">' + iconSvg + '</span>' +
            '<span style="flex:1;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0 8px;">' + escapeHtml(l.title || 'Untitled Link') + '</span>' +
            '<span style="width:16px;"></span>' +
          '</div>'
        );
      }).join('');

      var leadPreviewHtml = '';
      if (bioLeadCaptureCheck && bioLeadCaptureCheck.checked) {
        var lTitle = (bioLeadTitle && bioLeadTitle.value.trim()) || 'Join my newsletter';
        var lDesc = (bioLeadDesc && bioLeadDesc.value.trim()) || 'Get updates delivered directly to your inbox.';
        var lBtn = (bioLeadButtonText && bioLeadButtonText.value.trim()) || 'Subscribe';
        leadPreviewHtml =
          '<div style="margin-top:14px;padding:12px;background:var(--bio-card-bg);border:1px solid var(--bio-border);border-radius:12px;text-align:center;">' +
            '<div style="font-size:0.8rem;font-weight:700;color:var(--bio-text);">' + escapeHtml(lTitle) + '</div>' +
            '<div style="font-size:0.7rem;color:var(--bio-muted);margin:3px 0 8px;">' + escapeHtml(lDesc) + '</div>' +
            '<div style="display:flex;gap:4px;">' +
              '<input type="text" disabled placeholder="you@example.com" style="flex:1;font-size:0.7rem;padding:4px 8px;border-radius:6px;border:1px solid var(--bio-border);background:rgba(255,255,255,0.05);color:var(--bio-text);">' +
              '<button type="button" disabled style="font-size:0.7rem;padding:4px 8px;border-radius:6px;background:var(--bio-accent);color:#090D16;font-weight:700;border:none;">' + escapeHtml(lBtn) + '</button>' +
            '</div>' +
          '</div>';
      }

      simFrame.innerHTML =
        avatarHtml +
        '<div class="bio-sim-title">' +
          '<span>' + escapeHtml(title) + '</span>' +
          (verified ? '<span class="bio-sim-badge" title="Verified">' + ICONS.check + '</span>' : '') +
        '</div>' +
        '<div class="bio-sim-handle">@' + escapeHtml(handle) + '</div>' +
        (bio ? '<div class="bio-sim-bio">' + escapeHtml(bio) + '</div>' : '') +
        (socialPills.length ? '<div class="bio-sim-socials">' + socialPills.join('') + '</div>' : '') +
        '<div class="bio-sim-links">' + (linkButtonsHtml || '<div style="font-size:0.75rem;color:var(--bio-muted);text-align:center;padding:12px;">Add links to preview buttons</div>') + '</div>' +
        leadPreviewHtml;

      var simImg = simFrame.querySelector('img.bio-sim-avatar-img');
      if (simImg) {
        simImg.addEventListener('error', function() {
          simImg.style.display = 'none';
          if (simImg.nextElementSibling) simImg.nextElementSibling.style.display = 'flex';
        });
      }
    }

    handleInput.addEventListener('input', updateSimulator);
    titleInput.addEventListener('input', updateSimulator);
    avatarInput.addEventListener('input', updateSimulator);
    bioInput.addEventListener('input', function() {
      charCounter.textContent = bioInput.value.length + ' / 280';
      updateSimulator();
    });
    verifiedCheck.addEventListener('change', updateSimulator);

    [socialInsta, socialTwitter, socialYoutube, socialGithub, socialLinkedin, socialDiscord, socialEmail, socialWebsite].forEach(function(inp) {
      inp.addEventListener('input', updateSimulator);
    });

    themePicker.addEventListener('click', function(e) {
      var swatch = e.target.closest('[data-theme-val]');
      if (!swatch) return;
      currentTheme = swatch.getAttribute('data-theme-val');
      themePicker.querySelectorAll('.bio-theme-swatch').forEach(function(el) {
        el.classList.toggle('is-active', el === swatch);
      });
      updateSimulator();
    });

    addLinkBtn.addEventListener('click', function() {
      editorLinks.push({
        id: 'lnk_' + Math.random().toString(36).substring(2, 8),
        title: 'New Link',
        url: '',
        icon: 'globe',
        highlight: false,
        clicks: 0
      });
      syncLinksEditor();
      updateSimulator();
    });

    cancelBtn.addEventListener('click', closeModalElement);

    saveBtn.addEventListener('click', async function() {
      errorBox.style.display = 'none';
      var handleVal = handleInput.value.trim().toLowerCase();
      var titleVal = titleInput.value.trim();
      var bioVal = bioInput.value.trim();
      var avatarVal = avatarInput.value.trim();
      var verifiedVal = verifiedCheck.checked;

      if (!handleToEdit && !handleVal) {
        errorText.textContent = 'Please choose a handle for your bio profile.';
        errorBox.style.display = 'flex';
        handleInput.focus();
        return;
      }
      if (!titleVal) {
        errorText.textContent = 'Please enter a display name or title.';
        errorBox.style.display = 'flex';
        titleInput.focus();
        return;
      }

      var bioPix = {};
      if (bioPixelMeta && bioPixelMeta.value.trim()) bioPix.meta = bioPixelMeta.value.trim();
      if (bioPixelGa4 && bioPixelGa4.value.trim()) bioPix.google = bioPixelGa4.value.trim();
      if (bioPixelTiktok && bioPixelTiktok.value.trim()) bioPix.tiktok = bioPixelTiktok.value.trim();
      if (bioPixelLinkedin && bioPixelLinkedin.value.trim()) bioPix.linkedin = bioPixelLinkedin.value.trim();
      if (bioPixelTwitter && bioPixelTwitter.value.trim()) bioPix.twitter = bioPixelTwitter.value.trim();

      var payload = {
        handle: handleToEdit ? undefined : handleVal,
        title: titleVal,
        bio: bioVal,
        avatarUrl: avatarVal,
        verified: verifiedVal,
        theme: currentTheme,
        pixels: Object.keys(bioPix).length > 0 ? bioPix : null,
        socials: {
          instagram: socialInsta.value.trim() || null,
          twitter: socialTwitter.value.trim() || null,
          youtube: socialYoutube.value.trim() || null,
          github: socialGithub.value.trim() || null,
          linkedin: socialLinkedin.value.trim() || null,
          discord: socialDiscord.value.trim() || null,
          email: socialEmail.value.trim() || null,
          website: socialWebsite.value.trim() || null
        },
        links: editorLinks.filter(function(l) { return l.title && l.url; }),
        leadCapture: {
          enabled: !!(bioLeadCaptureCheck && bioLeadCaptureCheck.checked),
          title: (bioLeadTitle && bioLeadTitle.value.trim()) || undefined,
          description: (bioLeadDesc && bioLeadDesc.value.trim()) || undefined,
          buttonText: (bioLeadButtonText && bioLeadButtonText.value.trim()) || undefined
        }
      };

      saveBtn.disabled = true;
      saveBtn.querySelector('span').textContent = 'Saving...';

      try {
        if (handleToEdit) {
          await api('/api/bio/' + encodeURIComponent(handleToEdit), {
            method: 'PUT',
            body: JSON.stringify(payload)
          });
          showToast('Bio profile updated', 'success');
        } else {
          await api('/api/bio', {
            method: 'POST',
            body: JSON.stringify(payload)
          });
          showToast('Bio profile created', 'success');
        }
        closeModalElement();
        fetchBioPages();
      } catch (err) {
        errorText.textContent = err.message;
        errorBox.style.display = 'flex';
        saveBtn.disabled = false;
        saveBtn.querySelector('span').textContent = handleToEdit ? 'Save Changes' : 'Create Bio Profile';
      }
    });

    syncLinksEditor();
    updateSimulator();
  }

  // ── Bootstrap App ──
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').then(function(reg) {
      try { reg.update(); } catch (e) {}
    }).catch(function() {});
  }
  async function bootstrapAuth() {
    if (!AUTH_REQUIRED) {
      sessionActive = true;
      showWorkspace();
      loadLinks();
      return;
    }
    try {
      var res = await fetch('/api/auth/session', { credentials: 'same-origin' });
      var session = null;
      try { session = await res.json(); } catch (e) {}
      if (res.ok && session && (session.authenticated || !session.authRequired)) {
        sessionActive = true;
        showWorkspace();
        loadLinks();
        return;
      }
      if (session && session.configured === false && session.error) {
        sessionActive = false;
        showVault(session.error);
        return;
      }
    } catch (e) {}
    sessionActive = false;
    showVault();
  }
  bootstrapAuth();
})();`;

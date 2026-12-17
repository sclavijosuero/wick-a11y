
import {
    help,
    escapeHTML,
    getHumanReadableFormat,
    describeRunOnly
} from '../cypress/support/utils'


//*******************************************************************************
// DESIGN TOKENS (LIGHT AND DARK THEMES)
// All text/background pairs have been verified for WCAG 2.x AAA contrast (7:1).
//*******************************************************************************

const lightTokens = `
    color-scheme: light;
    --bg: #f4f6fb;
    --surface: #ffffff;
    --surface-2: #eef1f8;
    --surface-3: #e1e7f3;
    --border: #cfd6e4;
    --control-border: #5b6478;
    --text: #0f172a;
    --text-muted: #38425a;
    --link: #1b3a9e;
    --accent: #3b2fb8;
    --on-accent: #ffffff;
    --focus: #1d4ed8;
    --shadow: 0 1px 2px rgba(15, 23, 42, 0.06), 0 8px 24px rgba(15, 23, 42, 0.08);
    --hero-a: #e0e7ff;
    --hero-b: #fae8ff;
    --hero-c: #cffafe;
    --highlight: #c026d3;
    --critical: #b91c1c; --critical-bg: #fee2e2; --critical-fg: #7f1d1d;
    --serious: #c2410c; --serious-bg: #ffedd5; --serious-fg: #7c2d12;
    --moderate: #a16207; --moderate-bg: #fef3c7; --moderate-fg: #713f12;
    --minor: #1d4ed8; --minor-bg: #dbeafe; --minor-fg: #1e3a8a;
`

const darkTokens = `
    color-scheme: dark;
    --bg: #0a0f1e;
    --surface: #121a2f;
    --surface-2: #1a2440;
    --surface-3: #243053;
    --border: #2f3b5e;
    --control-border: #8a95b0;
    --text: #f1f5f9;
    --text-muted: #c0c9dc;
    --link: #a5c8ff;
    --accent: #a5b4fc;
    --on-accent: #0a0f1e;
    --focus: #93c5fd;
    --shadow: 0 1px 2px rgba(0, 0, 0, 0.4), 0 8px 24px rgba(0, 0, 0, 0.35);
    --hero-a: #1e1b4b;
    --hero-b: #3b0764;
    --hero-c: #083344;
    --highlight: #f0abfc;
    --critical: #f87171; --critical-bg: #3b1216; --critical-fg: #fecaca;
    --serious: #fb923c; --serious-bg: #3a1c0a; --serious-fg: #fed7aa;
    --moderate: #facc15; --moderate-bg: #33270a; --moderate-fg: #fde68a;
    --minor: #60a5fa; --minor-bg: #12234a; --minor-fg: #bfdbfe;
`

// Runs in the <head> before the first paint to avoid a flash of the wrong theme
const themeInitScript = `
    (function () {
        try {
            var theme = localStorage.getItem('wick-a11y-theme');
            if (theme === 'light' || theme === 'dark') {
                document.documentElement.setAttribute('data-theme', theme);
            }
        } catch (e) { /* Storage not available: follow the system preference */ }
    })();
`


//*******************************************************************************
// STYLES
//*******************************************************************************

const reportStyles = `
    :root {
        ${lightTokens}
        --font: -apple-system, BlinkMacSystemFont, "Segoe UI Variable", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
        --radius: 16px;
        --radius-sm: 10px;
        --touch: 44px;
        --nav-offset: 16px;
    }

    @media (prefers-color-scheme: dark) {
        :root:not([data-theme="light"]) {
            ${darkTokens}
        }
    }

    :root[data-theme="dark"] {
        ${darkTokens}
    }

    @media (min-width: 900px) and (min-height: 560px) {
        :root { --nav-offset: 88px; }
    }

    *, *::before, *::after { box-sizing: border-box; }

    html {
        scroll-behavior: smooth;
        scroll-padding-top: var(--nav-offset);
        -webkit-text-size-adjust: 100%;
    }

    body {
        margin: 0;
        font-family: var(--font);
        font-size: 1rem;
        line-height: 1.6;
        color: var(--text);
        background: var(--bg);
    }

    h1, h2, h3, h4, h5, p, ul, ol, dl, dd, figure { margin: 0; }
    ul, ol { padding: 0; list-style: none; }
    [id] { scroll-margin-top: var(--nav-offset); }

    a { color: var(--link); text-underline-offset: 3px; text-decoration-thickness: 1px; }
    a:hover { text-decoration-thickness: 2px; }

    code {
        font-family: var(--font-mono);
        font-size: 0.9em;
        overflow-wrap: anywhere;
    }

    .sr-only {
        position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0;
        overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
    }

    /* Focus (WCAG 2.4.7, 2.4.11, 2.4.13) */
    :focus { outline: none; }
    :focus-visible {
        outline: 3px solid var(--focus);
        outline-offset: 3px;
        border-radius: 6px;
    }
    h1:focus, h2:focus { outline: none; }

    .skip-link {
        position: absolute; left: 12px; top: -80px; z-index: 100;
        padding: 12px 18px; min-height: var(--touch);
        background: var(--accent); color: var(--on-accent);
        font-weight: 700; border-radius: var(--radius-sm); text-decoration: none;
    }
    .skip-link:focus { top: 12px; }

    .page { max-width: 1240px; margin: 0 auto; padding: 0 20px 48px; }

    /* ---------- Top navigation ---------- */
    .topbar {
        background: color-mix(in srgb, var(--surface) 92%, transparent);
        border-bottom: 1px solid var(--border);
        backdrop-filter: saturate(160%) blur(12px);
        -webkit-backdrop-filter: saturate(160%) blur(12px);
    }
    @media (min-width: 900px) and (min-height: 560px) {
        .topbar { position: sticky; top: 0; z-index: 50; }
    }
    .topbar__inner {
        max-width: 1240px; margin: 0 auto; padding: 10px 20px;
        display: flex; align-items: center; gap: 16px; flex-wrap: wrap;
    }
    .brand { display: inline-flex; align-items: center; gap: 10px; font-weight: 800; letter-spacing: -0.01em; }
    .brand__mark {
        width: 32px; height: 32px; border-radius: 10px;
        display: inline-grid; place-items: center;
        background: linear-gradient(135deg, var(--accent), var(--highlight));
        color: var(--on-accent);
    }
    .nav { flex: 1 1 0; min-width: 280px; }
    .nav__list { display: flex; flex-wrap: wrap; gap: 4px; }
    .nav__link {
        display: inline-flex; align-items: center; gap: 6px;
        min-height: var(--touch); padding: 0 10px; border-radius: 999px;
        color: var(--text); font-weight: 600; text-decoration: none;
        border: 1px solid transparent;
    }
    .nav__link:hover { background: var(--surface-2); }
    .nav__link[aria-current="location"] {
        background: var(--surface-3); border-color: var(--control-border);
    }
    .nav__count {
        min-width: 24px; padding: 0 8px; border-radius: 999px; text-align: center;
        font-size: 0.8125rem; font-weight: 700; line-height: 22px;
        background: var(--sev-bg); color: var(--sev-fg);
    }

    /* Theme switch */
    .theme { margin-left: auto; display: inline-flex; padding: 3px; gap: 2px; border-radius: 999px; background: var(--surface-2); border: 1px solid var(--control-border); }
    .theme__btn {
        display: inline-flex; align-items: center; gap: 6px; min-height: var(--touch); min-width: var(--touch);
        justify-content: center; padding: 0 12px; border: 0; border-radius: 999px;
        background: transparent; color: var(--text); font: inherit; font-weight: 600; cursor: pointer;
    }
    .theme__btn:hover { background: var(--surface-3); }
    .theme__btn[aria-pressed="true"] { background: var(--accent); color: var(--on-accent); }
    .theme__btn svg { width: 18px; height: 18px; flex: none; }
    @media (max-width: 479px) { .theme__btn { padding: 0 10px; } .theme__btn svg { display: none; } }

    /* ---------- Hero ---------- */
    .hero {
        position: relative; overflow: hidden; margin-top: 24px;
        padding: clamp(24px, 4vw, 48px);
        border-radius: calc(var(--radius) + 8px);
        border: 1px solid var(--border);
        background:
            radial-gradient(60% 90% at 0% 0%, var(--hero-a), transparent 70%),
            radial-gradient(50% 80% at 100% 0%, var(--hero-b), transparent 70%),
            radial-gradient(60% 80% at 60% 100%, var(--hero-c), transparent 70%),
            var(--surface);
        box-shadow: var(--shadow);
    }
    .hero__eyebrow { font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; font-size: 0.8125rem; color: var(--text-muted); }
    .hero__title { font-size: clamp(1.75rem, 4vw, 2.75rem); line-height: 1.15; letter-spacing: -0.02em; margin: 6px 0 20px; max-width: 24ch; }
    .meta { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(min(230px, 100%), 1fr)); }
    .meta__item {
        padding: 14px 16px; border-radius: var(--radius-sm);
        background: color-mix(in srgb, var(--surface) 80%, transparent);
        border: 1px solid var(--border);
    }
    .meta__label { display: block; font-size: 0.8125rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.06em; }
    .meta__value { display: block; font-weight: 600; overflow-wrap: anywhere; }

    /* ---------- Section scaffolding ---------- */
    .section { margin-top: 40px; }
    .section__head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
    .section__title { font-size: clamp(1.375rem, 2.5vw, 1.75rem); letter-spacing: -0.01em; line-height: 1.25; }
    .section__lead { color: var(--text-muted); max-width: 70ch; margin-top: 4px; }

    .btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 8px;
        min-height: var(--touch); padding: 0 18px; border-radius: 999px;
        border: 1px solid var(--control-border); background: var(--surface); color: var(--text);
        font: inherit; font-weight: 600; cursor: pointer; text-decoration: none;
        transition: background-color .15s ease, transform .15s ease;
    }
    .btn:hover { background: var(--surface-2); }
    .btn:active { transform: translateY(1px); }
    .btn--primary { background: var(--accent); border-color: var(--accent); color: var(--on-accent); }
    .btn--primary:hover { background: var(--accent); filter: brightness(1.08); }
    .btn svg { width: 18px; height: 18px; flex: none; }
    .toolbar { display: flex; flex-wrap: wrap; gap: 8px; }

    .card {
        background: var(--surface); border: 1px solid var(--border);
        border-radius: var(--radius); box-shadow: var(--shadow);
    }

    /* ---------- Summary (bento grid) ---------- */
    .bento { display: grid; gap: 16px; grid-template-columns: repeat(12, 1fr); }
    .bento__donut { grid-column: span 5; }
    .bento__stats { grid-column: span 7; }
    .bento__config { grid-column: span 12; }
    @media (max-width: 960px) {
        .bento__donut, .bento__stats, .bento__config { grid-column: span 12; }
    }

    .donut-card { padding: 24px; display: grid; gap: 20px; justify-items: center; align-content: center; }
    .donut { position: relative; width: 200px; height: 200px; }
    .donut svg { width: 100%; height: 100%; transform: rotate(-90deg); }
    .donut__track { fill: none; stroke: var(--surface-3); stroke-width: 5; }
    .donut__seg { fill: none; stroke-width: 5; }
    .donut__center { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; }
    .donut__total { font-size: 2.5rem; font-weight: 800; line-height: 1; }
    .donut__caption { font-size: 0.875rem; color: var(--text-muted); font-weight: 600; }
    .totals { display: flex; gap: 12px; flex-wrap: wrap; justify-content: center; }
    .totals__item { padding: 10px 16px; border-radius: var(--radius-sm); background: var(--surface-2); text-align: center; min-width: 120px; }
    .totals__value { display: block; font-size: 1.5rem; font-weight: 800; line-height: 1.2; }
    .totals__label { font-size: 0.875rem; color: var(--text-muted); font-weight: 600; }

    .stats { display: grid; gap: 16px; grid-template-columns: repeat(2, 1fr); }
    @media (max-width: 359px) { .stats { grid-template-columns: 1fr; } }
    @media (max-width: 560px) { .stat { padding: 16px; } .stat__value { font-size: 2.25rem; } }

    [data-impact="critical"] { --sev: var(--critical); --sev-bg: var(--critical-bg); --sev-fg: var(--critical-fg); }
    [data-impact="serious"]  { --sev: var(--serious);  --sev-bg: var(--serious-bg);  --sev-fg: var(--serious-fg); }
    [data-impact="moderate"] { --sev: var(--moderate); --sev-bg: var(--moderate-bg); --sev-fg: var(--moderate-fg); }
    [data-impact="minor"]    { --sev: var(--minor);    --sev-bg: var(--minor-bg);    --sev-fg: var(--minor-fg); }

    .stat {
        position: relative; display: flex; flex-direction: column; gap: 6px;
        padding: 20px; color: var(--text); text-decoration: none; overflow: hidden;
        background: linear-gradient(180deg, var(--sev-bg), var(--surface) 70%);
        border-top: 4px solid var(--sev);
        transition: transform .2s ease, box-shadow .2s ease;
    }
    a.stat:hover { transform: translateY(-3px); text-decoration: none; }
    .stat__label { display: flex; align-items: center; gap: 8px; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; font-size: 0.875rem; color: var(--sev-fg); }
    .stat__value { font-size: 2.75rem; font-weight: 800; line-height: 1.1; }
    .stat__hint { color: var(--text-muted); font-size: 0.9375rem; }
    .stat__meter { height: 8px; border-radius: 999px; background: var(--surface-3); overflow: hidden; margin-top: 4px; }
    .stat__meter > span { display: block; height: 100%; background: var(--sev); border-radius: inherit; }

    .config { padding: 24px; }
    .config__title { font-size: 1.125rem; margin-bottom: 12px; }
    .config__list { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr)); }
    .config__item { padding: 16px; border-radius: var(--radius-sm); background: var(--surface-2); }
    .config__term { font-weight: 800; }
    .config__help { color: var(--text-muted); font-size: 0.9375rem; margin: 2px 0 8px; max-width: 65ch; }
    .config__value { font-family: var(--font-mono); font-size: 0.9rem; overflow-wrap: anywhere; }

    /* ---------- Severity groups ---------- */
    .group { margin-top: 16px; overflow: hidden; border-left: 6px solid var(--sev); }
    .group > summary {
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        min-height: 64px; padding: 12px 20px; cursor: pointer; list-style: none;
        background: var(--sev-bg); color: var(--sev-fg);
    }
    .group > summary::-webkit-details-marker { display: none; }
    .group__title { font-size: 1.125rem; font-weight: 800; letter-spacing: 0.03em; display: flex; align-items: center; gap: 10px; }
    .group__body { padding: 20px; display: grid; gap: 16px; }
    .chevron { width: 20px; height: 20px; flex: none; transition: transform .2s ease; }
    details[open] > summary .chevron { transform: rotate(90deg); }
    .about { color: var(--text-muted); max-width: 75ch; }
    .about > summary { cursor: pointer; font-weight: 600; color: var(--link); min-height: var(--touch); display: flex; align-items: center; list-style: none; }
    .about > summary::-webkit-details-marker { display: none; }
    .about > summary::before { content: "+"; display: inline-block; width: 1.25em; font-weight: 800; }
    .about[open] > summary::before { content: "\\2212"; }
    .about p { margin-top: 4px; }
    .empty { display: flex; align-items: center; gap: 12px; padding: 8px 4px; color: var(--text-muted); font-weight: 600; }

    /* ---------- Violation cards ---------- */
    .vcard { padding: 20px; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); }
    .vcard__top { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; margin-bottom: 8px; }
    .badge {
        display: inline-flex; align-items: center; gap: 6px; padding: 2px 12px; border-radius: 999px;
        font-weight: 800; font-size: 0.8125rem; letter-spacing: 0.06em; text-transform: uppercase;
        background: var(--sev-bg); color: var(--sev-fg); border: 1px solid var(--sev);
    }
    .rule-id { font-family: var(--font-mono); font-size: 0.875rem; padding: 2px 10px; border-radius: 6px; background: var(--surface-2); color: var(--text); }
    .vcard__learn { margin-left: auto; }
    .vcard__title { font-size: 1.1875rem; line-height: 1.35; letter-spacing: -0.005em; max-width: 70ch; }
    .vcard__desc { color: var(--text-muted); margin-top: 4px; max-width: 75ch; }
    .tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; align-items: center; }
    .tags__label { font-weight: 700; font-size: 0.875rem; margin-right: 2px; }
    .tag { font-size: 0.8125rem; padding: 2px 10px; border-radius: 6px; border: 1px solid var(--border); background: var(--surface-2); font-family: var(--font-mono); }
    .tag--wcag { border-color: var(--accent); font-family: var(--font); font-weight: 700; }

    .elements__title { font-size: 0.9375rem; margin: 20px 0 8px; font-weight: 800; letter-spacing: 0.03em; text-transform: uppercase; color: var(--text-muted); }
    .elements { display: grid; gap: 8px; }
    .element { border: 1px solid var(--border); border-radius: var(--radius-sm); background: var(--surface-2); overflow: hidden; }
    .element > summary {
        display: flex; align-items: center; gap: 12px; min-height: var(--touch); padding: 8px 14px;
        cursor: pointer; list-style: none;
    }
    .element > summary::-webkit-details-marker { display: none; }
    .element > summary:hover { background: var(--surface-3); }
    .element__num { flex: none; font-weight: 700; font-size: 0.875rem; white-space: nowrap; }
    .element__selector { flex: 1 1 auto; min-width: 0; }
    .element__more { flex: none; display: inline-flex; align-items: center; gap: 6px; font-weight: 600; font-size: 0.875rem; color: var(--link); }
    .element__fix { padding: 4px 16px 16px 16px; border-top: 1px dashed var(--control-border); background: var(--surface); }
    .fix__heading { margin-top: 12px; font-weight: 800; }
    .fix__list { margin-top: 6px; display: grid; gap: 6px; }
    .fix__list li { position: relative; padding-left: 22px; max-width: 80ch; }
    .fix__list li::before { content: ""; position: absolute; left: 4px; top: 0.7em; width: 8px; height: 8px; border-radius: 50%; background: var(--sev); }
    @media (max-width: 560px) { .element__more-label { display: none; } .vcard__learn { margin-left: 0; } }

    /* ---------- Screenshot ---------- */
    .legend { display: flex; flex-wrap: wrap; gap: 8px 16px; padding: 0; margin: 12px 0 0; }
    .legend li { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; }
    .legend__count { color: var(--text-muted); font-weight: 500; }
    .shot { padding: 12px; }
    .shot__stage { position: relative; }
    .shot__frame { position: relative; display: block; width: 100%; overflow: hidden; border-radius: var(--radius-sm); border: 1px solid var(--control-border); background: #fff; }
    .shot__img { display: block; width: 100%; height: auto; }

    .marker {
        position: absolute; margin: 0; padding: 0; border: 0; background: transparent;
        cursor: pointer; border-radius: 6px; visibility: hidden;
        min-width: 3px; min-height: 3px; max-width: 100%; max-height: 100%;
        transition: background-color .12s ease, box-shadow .12s ease;
    }
    .marker.is-ready { visibility: visible; }
    .marker:hover, .marker[aria-expanded="true"] {
        background: color-mix(in srgb, var(--highlight) 30%, transparent);
        box-shadow: 0 0 0 2px var(--highlight);
    }
    .marker:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; box-shadow: 0 0 0 5px #fff; border-radius: 4px; }
    /* Stacking: most severe on top, page level (html) violations at the back */
    .marker[data-impact="critical"] { z-index: 40; }
    .marker[data-impact="serious"]  { z-index: 30; }
    .marker[data-impact="moderate"] { z-index: 20; }
    .marker[data-impact="minor"]    { z-index: 10; }
    .marker--send-back { z-index: 1 !important; }

    .popover {
        position: absolute; z-index: 200; width: min(460px, calc(100% - 16px));
        padding: 16px 18px 18px; border-radius: var(--radius); border: 1px solid var(--control-border);
        background: var(--surface); color: var(--text);
        box-shadow: 0 16px 48px rgba(0, 0, 0, 0.3); line-height: 1.5;
    }
    .popover[hidden] { display: none; }
    .popover::before {
        content: ""; position: absolute; left: var(--arrow-x, 50%); width: 14px; height: 14px;
        background: var(--surface); border: 1px solid var(--control-border); transform: translateX(-50%) rotate(45deg);
    }
    .popover[data-placement="below"]::before { top: -8px; border-right: 0; border-bottom: 0; }
    .popover[data-placement="above"]::before { bottom: -8px; border-left: 0; border-top: 0; }
    .popover__head { display: flex; align-items: flex-start; gap: 12px; justify-content: space-between; }
    .popover__close { flex: none; width: var(--touch); height: var(--touch); margin: -8px -10px 0 0; display: grid; place-items: center; border: 0; background: transparent; color: var(--text); border-radius: 50%; cursor: pointer; }
    .popover__close:hover { background: var(--surface-3); }
    .popover__close svg { width: 20px; height: 20px; }
    .popover__issue { font-weight: 800; margin-top: 8px; font-size: 1.0625rem; line-height: 1.35; }
    .popover__selector { display: block; margin-top: 8px; padding: 8px 10px; border-radius: 8px; background: var(--surface-2); }
    .popover__text { margin-top: 8px; color: var(--text-muted); }
    .popover__fix { margin-top: 12px; font-weight: 800; font-size: 0.875rem; letter-spacing: 0.04em; }
    .popover__list { margin-top: 4px; display: grid; gap: 4px; font-size: 0.9375rem; max-height: 220px; overflow: auto; }
    .popover__list li { padding-left: 16px; position: relative; }
    .popover__list li::before { content: "\\2022"; position: absolute; left: 2px; color: var(--sev); font-weight: 900; }
    .popover__raw { margin-top: 8px; white-space: pre-line; overflow-wrap: anywhere; }

    /* ---------- Footer ---------- */
    .footer { margin-top: 40px; padding: 24px; border-radius: var(--radius); background: var(--surface-2); color: var(--text-muted); display: grid; gap: 8px; }
    .footer p { max-width: 80ch; }
    .to-top { display: flex; justify-content: center; margin-top: 32px; }

    /* ---------- Accessibility preferences ---------- */
    @media (prefers-reduced-motion: reduce) {
        html { scroll-behavior: auto; }
        *, *::before, *::after { transition: none !important; animation: none !important; }
    }
    @media (forced-colors: active) {
        .card, .vcard, .element, .stat, .meta__item, .popover, .shot__frame { border: 1px solid CanvasText; }
        .badge, .btn, .theme, .theme__btn[aria-pressed="true"] { border: 1px solid ButtonText; }
        .theme__btn[aria-pressed="true"] { background: Highlight; color: HighlightText; }
        .marker:hover, .marker[aria-expanded="true"] { outline: 3px solid Highlight; background: transparent; }
        .stat__meter > span, .fix__list li::before { background: CanvasText; }
        .donut__seg { stroke: CanvasText; }
    }
    @media print {
        :root, :root[data-theme] { ${lightTokens} }
        body { background: #fff; }
        .topbar, .toolbar, .to-top, .theme, .skip-link, .vcard__learn { display: none !important; }
        .card, .vcard, .stat { box-shadow: none; break-inside: avoid; }
        .hero { background: #fff; }
    }
`


//*******************************************************************************
// SCRIPT (runs in the generated report)
//*******************************************************************************

// NOTE: String.raw is used so regular expressions and escape sequences are kept untouched.
// Do not use template literals or the "dollar curly" sequence inside this script.
const reportScript = String.raw`
    (function () {
        'use strict';

        var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var liveRegion = document.getElementById('live-region');

        // Status messages for assistive technologies (WCAG 4.1.3)
        function announce(message) {
            if (!liveRegion) return;
            liveRegion.textContent = '';
            setTimeout(function () { liveRegion.textContent = message; }, 50);
        }

        //-------------------------------------------------------------
        // Theme switch (light / dark / system)
        //-------------------------------------------------------------
        var themeButtons = document.querySelectorAll('[data-theme-choice]');

        function currentChoice() {
            var attr = document.documentElement.getAttribute('data-theme');
            return attr === 'light' || attr === 'dark' ? attr : 'system';
        }

        function paintThemeButtons() {
            var choice = currentChoice();
            themeButtons.forEach(function (button) {
                button.setAttribute('aria-pressed', String(button.getAttribute('data-theme-choice') === choice));
            });
        }

        themeButtons.forEach(function (button) {
            button.addEventListener('click', function () {
                var choice = button.getAttribute('data-theme-choice');
                if (choice === 'system') {
                    document.documentElement.removeAttribute('data-theme');
                } else {
                    document.documentElement.setAttribute('data-theme', choice);
                }
                try {
                    if (choice === 'system') { localStorage.removeItem('wick-a11y-theme'); }
                    else { localStorage.setItem('wick-a11y-theme', choice); }
                } catch (e) { /* Storage not available */ }
                paintThemeButtons();
                announce('Theme set to ' + choice);
            });
        });
        paintThemeButtons();

        //-------------------------------------------------------------
        // Expand / collapse all
        //-------------------------------------------------------------
        function setAllSections(open) {
            document.querySelectorAll('main details').forEach(function (details) { details.open = open; });
            announce(open ? 'All sections expanded' : 'All sections collapsed');
        }
        var expandButton = document.getElementById('expand-all');
        var collapseButton = document.getElementById('collapse-all');
        if (expandButton) expandButton.addEventListener('click', function () { setAllSections(true); });
        if (collapseButton) collapseButton.addEventListener('click', function () { setAllSections(false); });

        //-------------------------------------------------------------
        // In-page navigation: open target section, scroll and move focus
        //-------------------------------------------------------------
        function goTo(id) {
            var target = document.getElementById(id);
            if (!target) return;
            if (target.tagName === 'DETAILS') { target.open = true; }
            target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
            var focusTarget = target.tagName === 'DETAILS' ? target.querySelector('summary') : target;
            if (focusTarget) {
                if (!focusTarget.hasAttribute('tabindex') && !/^(A|BUTTON|SUMMARY|INPUT)$/.test(focusTarget.tagName)) {
                    focusTarget.setAttribute('tabindex', '-1');
                }
                focusTarget.focus({ preventScroll: true });
            }
        }

        document.addEventListener('click', function (event) {
            var link = event.target.closest('a[href^="#"]');
            if (!link || link.getAttribute('href').length < 2) return;
            event.preventDefault();
            goTo(link.getAttribute('href').slice(1));
        });

        var topButton = document.getElementById('scroll-top');
        if (topButton) topButton.addEventListener('click', function () { goTo('top'); });
        var shotButton = document.getElementById('view-screenshot');
        if (shotButton) shotButton.addEventListener('click', function () { goTo('screenshot'); });

        // Location indicator in the navigation (WCAG 2.4.8)
        var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__link'));
        if ('IntersectionObserver' in window && navLinks.length) {
            var visible = {};
            var observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) { visible[entry.target.id] = entry.isIntersecting; });
                var current = null;
                navLinks.forEach(function (link) {
                    var id = link.getAttribute('href').slice(1);
                    if (!current && visible[id]) current = link;
                });
                navLinks.forEach(function (link) {
                    if (link === current) { link.setAttribute('aria-current', 'location'); }
                    else { link.removeAttribute('aria-current'); }
                });
            }, { rootMargin: '-20% 0px -60% 0px' });
            navLinks.forEach(function (link) {
                var section = document.getElementById(link.getAttribute('href').slice(1));
                if (section) observer.observe(section);
            });
        }

        //-------------------------------------------------------------
        // Interactive screenshot: markers + info box
        //-------------------------------------------------------------
        var image = document.getElementById('shot-image');
        var frame = document.getElementById('shot-frame');
        var stage = document.getElementById('shot-stage');
        var popover = document.getElementById('shot-popover');
        if (!image || !frame || !stage || !popover) return;

        var markers = Array.prototype.slice.call(frame.querySelectorAll('.marker'));
        var activeMarker = null;

        function layoutMarkers() {
            var naturalWidth = image.naturalWidth;
            var naturalHeight = image.naturalHeight;
            var displayWidth = image.offsetWidth;
            var displayHeight = image.offsetHeight;
            if (!naturalWidth || !naturalHeight || !displayWidth || !displayHeight) return;

            // The image fills the frame, scale is uniform
            var scale = displayWidth / naturalWidth;
            var minSize = 3;

            markers.forEach(function (marker) {
                var width = parseFloat(marker.dataset.originalWidth) * scale;
                var height = parseFloat(marker.dataset.originalHeight) * scale;
                var top = parseFloat(marker.dataset.originalTop) * scale;
                var left = parseFloat(marker.dataset.originalLeft) * scale;
                if (isNaN(width) || isNaN(height) || isNaN(top) || isNaN(left)) return;

                // Very small elements are enlarged just enough to be visible
                if (width < minSize) { left -= (minSize - width) / 2; width = minSize; }
                if (height < minSize) { top -= (minSize - height) / 2; height = minSize; }

                // Keep the marker inside the image
                var clampedLeft = Math.max(0, Math.min(left, displayWidth - width));
                var clampedTop = Math.max(0, Math.min(top, displayHeight - height));
                var clampedWidth = Math.min(width, displayWidth - clampedLeft);
                var clampedHeight = Math.min(height, displayHeight - clampedTop);
                var inside = clampedWidth > 0 && clampedHeight > 0 && clampedLeft < displayWidth && clampedTop < displayHeight;

                marker.style.width = Math.max(0, clampedWidth) + 'px';
                marker.style.height = Math.max(0, clampedHeight) + 'px';
                marker.style.left = clampedLeft + 'px';
                marker.style.top = clampedTop + 'px';

                if (inside) {
                    marker.hidden = false;
                    marker.classList.add('is-ready');
                    marker.removeAttribute('tabindex');
                } else {
                    marker.hidden = true;
                }
            });
            if (activeMarker) { closePopover(false); }
        }

        // Parses the text of the violation ("SELECTOR: ...", "ISSUE: ...") into sections
        function parseTooltip(raw) {
            // The text was serialized as HTML by the browser: restore entities and drop stray closing tags
            var text = raw.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
                .replace(/ /g, ' ').replace(/(<\/[a-z0-9-]+>)+\s*$/i, '');
            var info = { selector: '', impact: '', issue: '', description: '', groups: [] };
            var group = null;
            var last = null;
            text.split('\n').forEach(function (line) {
                var trimmed = line.trim();
                if (!trimmed) return;
                var field = /^(SELECTOR|IMPACT|ISSUE|DESCRIPTION):\s*(.*)$/.exec(trimmed);
                var fix = /^FIX (ANY|ALL) OF THE FOLLOWING:?$/i.exec(trimmed);
                if (field) {
                    last = field[1].toLowerCase();
                    info[last] = field[2];
                } else if (fix) {
                    group = { title: 'Fix ' + fix[1].toLowerCase() + ' of the following', items: [] };
                    info.groups.push(group);
                    last = null;
                } else if (trimmed.charAt(0) === '•' && group) {
                    group.items.push(trimmed.replace(/^•\s*/, ''));
                } else if (last) {
                    info[last] += ' ' + trimmed;
                } else if (group && group.items.length) {
                    group.items[group.items.length - 1] += ' ' + trimmed;
                }
            });
            info.valid = !!(info.selector || info.issue);
            return info;
        }

        function element(tag, className, text) {
            var node = document.createElement(tag);
            if (className) node.className = className;
            if (text !== undefined) node.textContent = text;
            return node;
        }

        function buildPopover(marker) {
            var info = parseTooltip(marker.getAttribute('data-tooltip') || '');
            popover.textContent = '';
            popover.setAttribute('data-impact', marker.getAttribute('data-impact'));

            var head = element('div', 'popover__head');
            var badge = element('span', 'badge', (marker.getAttribute('data-impact') || '').toUpperCase());
            var close = element('button', 'popover__close');
            close.type = 'button';
            close.setAttribute('aria-label', 'Close violation details');
            close.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
            close.addEventListener('click', function () { closePopover(true); });
            head.appendChild(badge);
            head.appendChild(close);
            popover.appendChild(head);

            if (!info.valid) {
                popover.appendChild(element('p', 'popover__raw', marker.getAttribute('data-tooltip')));
                return;
            }
            var issue = element('h3', 'popover__issue', info.issue);
            issue.id = 'shot-popover-title';
            popover.setAttribute('aria-labelledby', 'shot-popover-title');
            popover.appendChild(issue);
            if (info.selector) popover.appendChild(element('code', 'popover__selector', info.selector));
            if (info.description) popover.appendChild(element('p', 'popover__text', info.description));
            info.groups.forEach(function (group) {
                popover.appendChild(element('p', 'popover__fix', group.title + ':'));
                var list = element('ul', 'popover__list');
                group.items.forEach(function (item) { list.appendChild(element('li', '', item)); });
                popover.appendChild(list);
            });
        }

        function placePopover(marker, point) {
            var stageRect = stage.getBoundingClientRect();
            var rect = marker.getBoundingClientRect();
            var gap = 14;

            // Anchor: the pointer, or the visible center of the marker (keyboard)
            var anchorX, anchorY, anchorTop, anchorBottom;
            if (point) {
                anchorX = point.x; anchorY = point.y; anchorTop = point.y; anchorBottom = point.y;
            } else {
                anchorTop = Math.max(rect.top, 0);
                anchorBottom = Math.min(rect.bottom, window.innerHeight);
                anchorX = rect.left + rect.width / 2;
                anchorY = (anchorTop + anchorBottom) / 2;
            }

            popover.hidden = false;
            popover.style.visibility = 'hidden';
            var popWidth = popover.offsetWidth;
            var popHeight = popover.offsetHeight;

            var spaceBelow = window.innerHeight - anchorBottom;
            var below = spaceBelow >= popHeight + gap || spaceBelow >= anchorTop;
            var top = below ? anchorBottom + gap : anchorTop - popHeight - gap;

            var left = anchorX - popWidth / 2;
            left = Math.max(stageRect.left + 8, Math.min(left, stageRect.right - popWidth - 8));
            var arrow = Math.max(20, Math.min(anchorX - left, popWidth - 20));

            popover.style.left = (left - stageRect.left) + 'px';
            popover.style.top = (top - stageRect.top) + 'px';
            popover.style.setProperty('--arrow-x', arrow + 'px');
            popover.setAttribute('data-placement', below ? 'below' : 'above');
            popover.style.visibility = '';
        }

        function openPopover(marker, point) {
            if (activeMarker && activeMarker !== marker) { activeMarker.setAttribute('aria-expanded', 'false'); }
            activeMarker = marker;
            marker.setAttribute('aria-expanded', 'true');
            buildPopover(marker);
            placePopover(marker, point);
            popover.focus({ preventScroll: true });
        }

        function closePopover(returnFocus) {
            if (!activeMarker) return;
            var marker = activeMarker;
            marker.setAttribute('aria-expanded', 'false');
            popover.hidden = true;
            activeMarker = null;
            if (returnFocus) marker.focus({ preventScroll: true });
        }

        markers.forEach(function (marker) {
            marker.addEventListener('click', function (event) {
                if (activeMarker === marker) { closePopover(false); return; }
                // Keyboard activation reports a click at (0, 0)
                var point = event.detail > 0 || event.clientX || event.clientY ? { x: event.clientX, y: event.clientY } : null;
                openPopover(marker, point);
            });
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && activeMarker) { closePopover(true); }
        });
        document.addEventListener('click', function (event) {
            if (activeMarker && !event.target.closest('.marker') && !event.target.closest('#shot-popover')) { closePopover(false); }
        });
        document.addEventListener('focusin', function (event) {
            if (activeMarker && !event.target.closest('.marker') && !event.target.closest('#shot-popover')) { closePopover(false); }
        });

        var timer;
        function scheduleLayout() {
            clearTimeout(timer);
            timer = setTimeout(layoutMarkers, 16);
        }
        if (window.ResizeObserver) { new ResizeObserver(scheduleLayout).observe(image); }
        else { window.addEventListener('resize', scheduleLayout); }
        window.addEventListener('orientationchange', function () { setTimeout(layoutMarkers, 300); });
        document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(layoutMarkers, 100); });

        if (image.complete && image.naturalWidth > 0) { layoutMarkers(); }
        image.addEventListener('load', layoutMarkers);
    })();
`


//*******************************************************************************
// ICONS
//*******************************************************************************

const icons = {
    chevron: '<svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    expand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 9l5 5 5-5M7 4l5 5 5-5" transform="translate(0 4)"/></svg>',
    collapse: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 15l5-5 5 5M7 20l5-5 5 5" transform="translate(0 -4)"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 9"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    system: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
    logo: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="2"/><path d="M5 9l7 1.5L19 9M12 10.5V15M9 21l3-6 3 6"/></svg>',
    check: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M8 12.5l3 3 5-6"/></svg>'
}


//*******************************************************************************
// REPORT BUILDER
//*******************************************************************************

/**
 * Builds the HTML report body for accessibility violations.
 *
 * @param {Object} reportInfo - The information to be used to create the report.
 * @param {Object} reportInfo.testResults - The test results object.
 * @param {Array} reportInfo.violations - The array of accessibility violations.
 * @param {Object} reportInfo.accessibilityContext - The context parameter of the accessibility analysis.
 * @param {Object} reportInfo.accessibilityOptions - The options for the accessibility analysis.
 * @param {Object} reportInfo.impactStyling - The impact styling object.
 * @param {Array} reportInfo.impactPriority - List of accessibility impact priorities supported
 * @param {Object} options - The options for building the report body.
 * @param {string} options.testSpec - The test spec (test file).
 * @param {string} options.testName - The name of the test with the accessibility analysis is performed
 * @param {string} options.url - The URL of the page being tested.
 * @param {string} options.reportGeneratedOn - The date and time when the report was generated.
 * @param {string} options.issuesScreenshotFilePath - The file path of the screenshot showing the accessibility violations.
 * @param {Array} options.overlayData - The overlay data for interactive violation highlights.
 * @returns {string} The HTML report body.
 */
const buildDetailedHtmlReportBody = (reportInfo, options) => {
    const { testResults, violations, accessibilityContext, accessibilityOptions, impactStyling, impactPriority } = reportInfo
    const runOnly = describeRunOnly(accessibilityOptions.runOnly)
    const { testSpec, testName, url, reportGeneratedOn, issuesScreenshotFilePath, overlayData = [] } = options

    // Impacts that were part of the analysis (the others are reported as 'n/a')
    const analyzedImpacts = impactPriority.filter((impact) => typeof testResults.testSummary[impact] === 'number')
    const countOf = (impact) => testResults.testSummary[impact]
    const totalViolations = analyzedImpacts.reduce((total, impact) => total + countOf(impact), 0)
    const totalElements = violations
        .filter((violation) => analyzedImpacts.includes(violation.impact))
        .reduce((total, violation) => total + violation.nodes.length, 0)
    const markersByImpact = (impact) => overlayData.filter((overlay) => overlay.impact === impact).length

    const fileBody = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="color-scheme" content="light dark">
    <title>Wick-A11y Detailed Accessibility Report - ${escapeHTML(testName)}</title>
    <script>${themeInitScript}</script>
    <style>${reportStyles}</style>
</head>
<body>
    <a href="#main-content" class="skip-link">Skip to main content</a>
    <div id="live-region" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></div>

    <header class="topbar" role="banner">
        <div class="topbar__inner">
            <span class="brand"><span class="brand__mark">${icons.logo}</span>Wick-A11y</span>
            <nav class="nav" aria-label="Report sections">
                <ul class="nav__list">
                    <li><a class="nav__link" href="#summary">Summary</a></li>
                    <li><a class="nav__link" href="#violations">Violations</a></li>
                    ${analyzedImpacts.map((impact) => `
                    <li><a class="nav__link" href="#section-${impact}" data-impact="${impact}">${escapeHTML(impact.charAt(0).toUpperCase() + impact.slice(1))} <span class="nav__count" aria-label="${countOf(impact)} violations">${countOf(impact)}</span></a></li>`).join('')}
                    <li><a class="nav__link" href="#screenshot">Screenshot</a></li>
                </ul>
            </nav>
            <div class="theme" role="group" aria-label="Color theme (Auto follows your system setting)" title="Auto follows your system setting">
                <button type="button" class="theme__btn" data-theme-choice="light" aria-pressed="false">${icons.sun}<span>Light</span></button>
                <button type="button" class="theme__btn" data-theme-choice="dark" aria-pressed="false">${icons.moon}<span>Dark</span></button>
                <button type="button" class="theme__btn" data-theme-choice="system" aria-pressed="true">${icons.system}<span>Auto</span></button>
            </div>
        </div>
    </header>

    <div class="page" id="top">
        <section class="hero" aria-labelledby="report-title">
            <p class="hero__eyebrow">Automated accessibility analysis</p>
            <h1 class="hero__title" id="report-title" tabindex="-1">Wick-A11y Detailed Accessibility Report</h1>
            <dl class="meta">
                <div class="meta__item"><dt class="meta__label">Spec</dt><dd class="meta__value">${escapeHTML(testSpec)}</dd></div>
                <div class="meta__item"><dt class="meta__label">Test</dt><dd class="meta__value">${escapeHTML(testName)}</dd></div>
                <div class="meta__item"><dt class="meta__label">Page URL</dt><dd class="meta__value"><a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(url)}<span class="sr-only"> (opens in a new tab)</span></a></dd></div>
                <div class="meta__item"><dt class="meta__label">Generated</dt><dd class="meta__value">${escapeHTML(reportGeneratedOn)}</dd></div>
            </dl>
        </section>

        <main id="main-content" tabindex="-1">
            <!-- SUMMARY -->
            <section class="section" id="summary" aria-labelledby="summary-heading">
                <div class="section__head">
                    <div>
                        <h2 class="section__title" id="summary-heading">Report Summary</h2>
                        <p class="section__lead">Violations found by severity and the configuration used for this analysis.</p>
                    </div>
                </div>
                <div class="bento">
                    <div class="card donut-card bento__donut">
                        <div class="donut">
                            ${getDonutHtml(analyzedImpacts, countOf, totalViolations)}
                            <div class="donut__center">
                                <span class="donut__total">${totalViolations}</span>
                                <span class="donut__caption">${totalViolations === 1 ? 'violation' : 'violations'}</span>
                            </div>
                        </div>
                        <div class="totals">
                            <div class="totals__item"><span class="totals__value">${totalViolations}</span><span class="totals__label">Rules violated</span></div>
                            <div class="totals__item"><span class="totals__value">${totalElements}</span><span class="totals__label">Affected elements</span></div>
                        </div>
                    </div>

                    <div class="stats bento__stats">
                        ${impactPriority.map((impact) => {
                            const isAnalyzed = analyzedImpacts.includes(impact)
                            const count = isAnalyzed ? countOf(impact) : 'n/a'
                            const share = isAnalyzed && totalViolations > 0 ? Math.round((countOf(impact) / totalViolations) * 100) : 0
                            const inner = `
                                <span class="stat__label"><span aria-hidden="true">${impactStyling[impact].icon}</span>${escapeHTML(impact)}</span>
                                <span class="stat__value">${count}</span>
                                <span class="stat__hint">${isAnalyzed ? `${share}% of all violations` : 'Not included in this analysis'}</span>
                                <span class="stat__meter" aria-hidden="true"><span style="width: ${share}%"></span></span>`
                            return isAnalyzed
                                ? `<a class="card stat" data-impact="${impact}" href="#section-${impact}" aria-label="${escapeHTML(impact)}: ${count} violations. Go to ${escapeHTML(impact)} violations section">${inner}</a>`
                                : `<div class="card stat" data-impact="${impact}">${inner}</div>`
                        }).join('')}
                    </div>

                    <div class="card config bento__config">
                        <h3 class="config__title">Analysis Configuration</h3>
                        <dl class="config__list">
                            <div class="config__item">
                                <dt class="config__term">Context</dt>
                                <dd class="config__help">${help.context}</dd>
                                <dd class="config__value">${getHumanReadableFormat(accessibilityContext)}</dd>
                            </div>
                            <div class="config__item">
                                <dt class="config__term">${runOnly.label}</dt>
                                <dd class="config__help">${runOnly.isRules ? help.runOnlyRules : help.runOnly}</dd>
                                <dd class="config__value">${escapeHTML(runOnly.value)}</dd>
                            </div>
                            ${accessibilityOptions.rules ? `
                            <div class="config__item">
                                <dt class="config__term">Rules</dt>
                                <dd class="config__help">${help.rules}</dd>
                                <dd class="config__value">${getHumanReadableFormat(accessibilityOptions.rules)}</dd>
                            </div>` : ''}
                        </dl>
                    </div>
                </div>
            </section>

            <!-- VIOLATIONS DETAILS BY SEVERITY -->
            <section class="section" id="violations" aria-labelledby="violations-heading">
                <div class="section__head">
                    <div>
                        <h2 class="section__title" id="violations-heading" tabindex="-1">Accessibility Violations Details</h2>
                        <p class="section__lead">Each violation lists the affected elements and how to fix them.</p>
                    </div>
                    <div class="toolbar" role="group" aria-label="Section controls">
                        <button type="button" class="btn" id="expand-all">${icons.expand}Expand All</button>
                        <button type="button" class="btn" id="collapse-all">${icons.collapse}Collapse All</button>
                        <button type="button" class="btn btn--primary" id="view-screenshot">${icons.image}View Screenshot</button>
                    </div>
                </div>

                ${analyzedImpacts.map((impact) => {
                    const violationsForImpact = violations.filter((violation) => violation.impact === impact)
                    const violationCount = violationsForImpact.length

                    return `
                <details class="card group" data-impact="${impact}" open id="section-${impact}">
                    <summary>
                        <h3 class="group__title"><span aria-hidden="true">${impactStyling[impact].icon}</span>${impact.toUpperCase()} VIOLATIONS (${violationCount})</h3>
                        ${icons.chevron}
                    </summary>
                    <div class="group__body">
                        <details class="about">
                            <summary>What does ${escapeHTML(impact)} mean?</summary>
                            <p>${help.impactSeverityDescription[impact]}</p>
                        </details>
                        ${violationCount === 0 ? `
                        <p class="empty"><span aria-hidden="true">${icons.check}</span>No ${impact} violations found.</p>` : `
                        <ul class="violations-list" style="display: grid; gap: 16px;">
                            ${violationsForImpact.map((violation, violationIndex) => `
                            <li class="vcard" data-impact="${violation.impact}">
                                <div class="vcard__top">
                                    <span class="badge"><span aria-hidden="true">${impactStyling[violation.impact].icon}</span>${escapeHTML(violation.impact)}</span>
                                    <span class="rule-id">Rule: ${escapeHTML(violation.id)}</span>
                                    <a class="btn vcard__learn" href="${escapeHTML(violation.helpUrl)}" target="_blank" rel="noopener noreferrer">Learn More<span class="sr-only"> about ${escapeHTML(violation.help)} rule (opens in a new tab)</span></a>
                                </div>
                                <h4 class="vcard__title" id="violation-${impact}-${violationIndex}">${escapeHTML(violation.help)}</h4>
                                ${violation.description ? `<p class="vcard__desc">${escapeHTML(violation.description)}</p>` : ''}
                                <div class="tags">
                                    <span class="tags__label">Tags:</span>
                                    ${violation.tags.map((tag) => `<span class="tag${getWcagLabel(tag) ? ' tag--wcag' : ''}">${escapeHTML(tag)}</span>`).join('')}
                                </div>

                                <h5 class="elements__title">Affected Elements (${violation.nodes.length})</h5>
                                <ul class="elements">
                                    ${violation.nodes.map((node, nodeIndex) => `
                                    <li>
                                        <details class="element">
                                            <summary>
                                                <span class="element__num"><span aria-hidden="true">${impactStyling.fixme.icon}</span> Element ${nodeIndex + 1}</span>
                                                <code class="element__selector">${escapeHTML(node.target.join(', '))}</code>
                                                <span class="element__more"><span class="element__more-label">Details</span>${icons.chevron}</span>
                                            </summary>
                                            <div class="element__fix">
                                                ${getFailureSummaryExpandableHtml(node.failureSummary)}
                                            </div>
                                        </details>
                                    </li>`).join('')}
                                </ul>
                            </li>`).join('')}
                        </ul>`}
                    </div>
                </details>`
                }).join('')}
            </section>

            <!-- SCREENSHOT -->
            <section class="section" id="screenshot" aria-labelledby="screenshot-heading">
                <div class="section__head">
                    <div>
                        <h2 class="section__title" id="screenshot-heading" tabindex="-1">Accessibility Violations Screenshot</h2>
                        <p class="section__lead">Hover over an element to highlight it, then click it (or press Enter or Space when focused) to see its violation details. Press Escape to close the details.</p>
                        <ul class="legend" aria-label="Screenshot legend">
                            ${analyzedImpacts.map((impact) => `
                            <li><span aria-hidden="true">${impactStyling[impact].icon}</span>${escapeHTML(impact.charAt(0).toUpperCase() + impact.slice(1))} <span class="legend__count">(${markersByImpact(impact)} marked)</span></li>`).join('')}
                        </ul>
                    </div>
                    <div class="toolbar">
                        <a class="btn" href="#after-screenshot">Skip screenshot markers</a>
                        <a class="btn" href="${escapeHTML(issuesScreenshotFilePath)}" target="_blank" rel="noopener noreferrer">Open image<span class="sr-only"> in a new tab</span></a>
                    </div>
                </div>
                <figure class="card shot">
                    <div class="shot__stage" id="shot-stage">
                        <div class="shot__frame screenshot-overlay-container" id="shot-frame">
                            <img id="shot-image" class="shot__img screenshot-image"
                                 src="${escapeHTML(issuesScreenshotFilePath)}"
                                 alt="Screenshot of the tested page with the elements that have accessibility violations outlined by severity level. The violations are listed in text in the sections above.">
                            ${overlayData.map((overlay, index) => `
                            <button type="button"
                                    class="marker screenshot-overlay screenshot-overlay--${overlay.impact}${overlay.isHtmlTarget ? ' marker--send-back screenshot-overlay--send-back' : ''}"
                                    style="width: ${overlay.width}px; height: ${overlay.height}px; top: ${overlay.top}px; left: ${overlay.left}px;"
                                    data-overlay-index="${index}"
                                    data-impact="${overlay.impact}"
                                    data-original-width="${overlay.width}"
                                    data-original-height="${overlay.height}"
                                    data-original-top="${overlay.top}"
                                    data-original-left="${overlay.left}"
                                    data-tooltip="${overlay.tooltip.replace(/"/g, '&quot;').replace(/\n/g, '&#10;')}"
                                    aria-haspopup="dialog"
                                    aria-expanded="false"
                                    aria-label="${escapeHTML(overlay.impact)} violation ${index + 1} of ${overlayData.length}${getOverlayIssue(overlay.tooltip) ? ': ' + getOverlayIssue(overlay.tooltip) : ''}"></button>`).join('')}
                        </div>
                        <div class="popover" id="shot-popover" role="dialog" aria-modal="false" aria-label="Violation details" tabindex="-1" hidden></div>
                    </div>
                </figure>
                <div id="after-screenshot" tabindex="-1"></div>
            </section>
        </main>

        <div class="to-top">
            <button type="button" class="btn" id="scroll-top">${icons.up}Back to Top</button>
        </div>

        <footer class="footer" role="contentinfo">
            <p>
                <span aria-hidden="true">🎓</span> <strong>Note:</strong> As per the axe-core® library, automated testing can find on average 57% of WCAG issues automatically.
            </p>
            <p>
                It only analyzes DOM elements that are visible in the browser viewport.
            </p>
            <p>
                Axe-core® (<a href="https://github.com/dequelabs/axe-core" target="_blank" rel="noopener noreferrer">https://github.com/dequelabs/axe-core</a>)
                is a trademark of Deque Systems, Inc (<a href="https://www.deque.com/" target="_blank" rel="noopener noreferrer">https://www.deque.com/</a>)
                in the US and other countries.
            </p>
        </footer>
    </div>

    <script>${reportScript}</script>
</body>
</html>
`
    return fileBody
}


//*******************************************************************************
// PRIVATE FUNCTIONS
//*******************************************************************************

/**
 * Returns the SVG of the donut chart with the distribution of violations by severity.
 *
 * @param {Array} impacts - The severity levels included in the analysis, in priority order.
 * @param {Function} countOf - Returns the number of violations for a severity.
 * @param {number} total - Total number of violations.
 * @returns {string} The SVG markup (decorative, the same data is available as text).
 */
const getDonutHtml = (impacts, countOf, total) => {
    // Circle with circumference 100 so the dash lengths are percentages
    const radius = 15.9155
    let offset = 0
    const segments = total === 0 ? '' : impacts.filter((impact) => countOf(impact) > 0).map((impact) => {
        const percent = (countOf(impact) / total) * 100
        const segment = `<circle class="donut__seg" data-impact="${impact}" cx="21" cy="21" r="${radius}" style="stroke: var(--sev)" stroke-dasharray="${Math.max(percent - 0.6, 0.1).toFixed(2)} ${(100 - percent + 0.6).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}"></circle>`
        offset += percent
        return segment
    }).join('')

    return `<svg viewBox="0 0 42 42" aria-hidden="true" focusable="false"><circle class="donut__track" cx="21" cy="21" r="${radius}"></circle>${segments}</svg>`
}

/**
 * Returns a readable label for the WCAG tags of axe-core (e.g. 'wcag22aa' => 'WCAG 2.2 AA').
 *
 * @param {string} tag - The tag of the violation.
 * @returns {string} The label or an empty string if the tag is not a WCAG version/level tag.
 */
const getWcagLabel = (tag) => {
    const match = /^wcag(2|21|22)(a{1,3})$/.exec(tag)
    if (!match) {
        return ''
    }
    return `WCAG ${match[1].split('').join('.')} ${match[2].toUpperCase()}`
}

/**
 * Obtains the name of the issue from the tooltip text of a violation marker (used as accessible name).
 *
 * @param {string} tooltip - The tooltip text of the violation.
 * @returns {string} The issue, escaped for HTML, or an empty string.
 */
const getOverlayIssue = (tooltip = '') => {
    // The tooltip was serialized as HTML, so the entities need to be restored first
    const text = tooltip
        .replace(/&nbsp;/g, ' ')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, '&')
    const match = /ISSUE:[\s ]*(.*)/.exec(text)
    return match ? escapeHTML(match[1].trim()) : ''
}

/**
 * Returns a formatted expandable content for the failure summary on the Report.
 *
 * @param {string} summary - The summary string to format.
 * @returns {string} The formatted expandable content string.
 */
const getFailureSummaryExpandableHtml = (summary) => {
    const lines = summary.split('\n').filter(line => line.trim() !== '');

    let html = ''
    let listOpen = false
    lines.forEach((line) => {
        if (/^Fix/.test(line)) {
            html += `${listOpen ? '</ul>' : ''}<p class="fix__heading">${escapeHTML(line)}</p><ul class="fix__list">`
            listOpen = true
        } else {
            html += `${listOpen ? '' : '<ul class="fix__list">'}<li>${escapeHTML(line)}</li>`
            listOpen = true
        }
    })
    return html + (listOpen ? '</ul>' : '')
}

export default buildDetailedHtmlReportBody

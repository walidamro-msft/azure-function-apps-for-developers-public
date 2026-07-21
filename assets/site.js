/*
  =====================================================================================
  Azure Functions Workshop — Shared Site Script (ES module)
  -------------------------------------------------------------------------------------
  Responsibilities (centralised so every page stays consistent):
    1. Inject the shared top navigation bar (brand, links, dropdowns, theme toggle).
    2. Inject the shared footer.
    3. Wire the light/dark theme toggle and persist the choice (shared across pages).
    4. Initialise Mermaid with the training colour semantics.

  Each page only needs to:
    - set  <body data-root="."|".."  data-active="<key>">
    - run the early-theme inline <script> in <head> (prevents flash before paint)
    - link  assets/site.css  and  load  assets/site.js  (type="module")
  =====================================================================================
*/

import mermaid from "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs";

const STORAGE_KEY = "af-runtime-theme";
const COPYRIGHT_TEXT = "Created by Walid Amro (CSA at Microsoft).";

/* ---------------------------------------------------------------------------------
   Navigation model. hrefs are relative to the site root; site.js prefixes them with
   the page's data-root so links resolve from any folder depth.
   --------------------------------------------------------------------------------- */
const TOPICS = [
  { key: "fundamentals",      label: "Fundamentals",          href: "topics/fundamentals.html",      dot: "dot-blue" },
  { key: "function-structure", label: "Function App Structure", href: "topics/function-structure.html", dot: "dot-green" },
  { key: "runtime-lifecycle", label: "Runtime Lifecycle",     href: "topics/runtime-lifecycle.html", dot: "dot-red" },
  { key: "hosting-plans",     label: "Hosting Plans",         href: "topics/hosting-plans.html",     dot: "dot-green",
    children: [
      { key: "flex-consumption-plans", label: "Flex Consumption Plan", href: "topics/flex-consumption-plans.html", dot: "dot-green" },
      { key: "elastic-premium-plans",  label: "Elastic Premium Plans", href: "topics/elastic-premium-plans.html",  dot: "dot-orange" },
      { key: "app-service-plans",      label: "App Service Plans",     href: "topics/app-service-plans.html",      dot: "dot-blue" },
      { key: "azure-container-apps",   label: "Azure Container Apps",  href: "topics/azure-container-apps.html",   dot: "dot-purple" }
    ]
  },
  { key: "architecture",      label: "Architecture",          href: "topics/architecture.html",      dot: "dot-blue" },
  { key: "security",          label: "Security",              href: "topics/security.html",          dot: "dot-red" },
  { key: "monitoring",        label: "Monitoring",            href: "topics/monitoring.html",        dot: "dot-orange" },
  { key: "deployment",        label: "Deployment",            href: "topics/deployment.html",        dot: "dot-green" },
  { key: "services-integration", label: "Services Integration", href: "topics/services-integration.html", dot: "dot-purple",
    children: [
      { key: "event-grid-integration", label: "Azure Event Grid", href: "topics/services-integration-event-grid.html", dot: "dot-blue" }
    ]
  },
  { key: "development-tools", label: "Development Tools",     href: "topics/development-tools.html", dot: "dot-blue" },
  { key: "best-practices",    label: "Best Practices",        href: "topics/best-practices.html",    dot: "dot-blue" },
  { key: "advanced-topics",   label: "Advanced Topics",       href: "topics/advanced-topics.html",   dot: "dot-purple",
    children: [
      { key: "apim",              label: "APIM",                               href: "topics/advanced-topics.html#apim",              dot: "dot-blue" },
      { key: "logic-apps",        label: "Logic Apps",                         href: "topics/advanced-topics.html#logic-apps",        dot: "dot-green" },
      { key: "azure-load-testing",label: "Azure Load Testing",                 href: "topics/advanced-topics.html#azure-load-testing",dot: "dot-orange" },
      { key: "hadr",              label: "HADR",                               href: "topics/advanced-topics.html#hadr",              dot: "dot-red" },
      { key: "scalability",       label: "Scalability",                        href: "topics/advanced-topics.html#scalability",       dot: "dot-green" },
      { key: "version-management",label: "Version Management",                 href: "topics/advanced-topics.html#version-management",dot: "dot-blue" },
      { key: "remote-debugging",  label: "Remote Debugging",                   href: "topics/advanced-topics.html#remote-debugging",  dot: "dot-orange" },
      { key: "custom-containers", label: "Custom Containers (Docker and Podman)", href: "topics/advanced-topics.html#custom-containers", dot: "dot-purple" }
    ]
  }
];

/* Flatten a topic list (parents + their children) for active-state detection. */
function flattenTopics(items) {
  return items.flatMap((it) => (it.children ? [it, ...it.children] : [it]));
}

const LANGUAGES = [
  { key: "dotnet",     label: ".NET",       href: "languages/dotnet.html",     dot: "dot-purple" },
  { key: "java",       label: "Java",       href: "languages/java.html",       dot: "dot-orange" },
  { key: "python",     label: "Python",     href: "languages/python.html",     dot: "dot-blue" },
  { key: "javascript", label: "JavaScript", href: "languages/javascript.html", dot: "dot-orange" },
  { key: "typescript", label: "TypeScript", href: "languages/typescript.html", dot: "dot-blue" },
  { key: "powershell", label: "PowerShell", href: "languages/powershell.html", dot: "dot-blue" },
  { key: "go",         label: "Go",         href: "languages/go.html",         dot: "dot-green" }
];

const MOON_SUN = `
  <span class="theme-icon theme-icon-moon" aria-hidden="true">
    <svg viewBox="0 0 24 24" role="img"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 1 0 10.5 10.5z"></path><path d="M16.5 5.2v2.1"></path><path d="M15.45 6.25h2.1"></path></svg>
  </span>
  <span class="theme-icon theme-icon-sun" aria-hidden="true">
    <svg viewBox="0 0 24 24" role="img"><circle cx="12" cy="12" r="4"></circle><path d="M12 2.8v2.1"></path><path d="M12 19.1v2.1"></path><path d="M2.8 12h2.1"></path><path d="M19.1 12h2.1"></path><path d="M5.5 5.5l1.5 1.5"></path><path d="M17 17l1.5 1.5"></path><path d="M17 7l1.5-1.5"></path><path d="M5.5 18.5L7 17"></path></svg>
  </span>`;

function rootPrefix() {
  const root = document.body.getAttribute("data-root") || ".";
  return root.replace(/\/+$/, "");
}

function url(href) {
  return `${rootPrefix()}/${href}`;
}

function menuMarkup(items, active, options = {}) {
  const includeChildren = options.includeChildren !== false;
  const includeChildrenKeys = options.includeChildrenKeys || null;
  return items
    .map((it) => {
      const parentActive = it.children && it.children.some((c) => c.key === active);
      const cls = (it.key === active || parentActive) ? "is-active" : "";
      let html = `<a class="${cls}" href="${url(it.href)}"><span class="nav-dot ${it.dot}"></span>${it.label}</a>`;
      const showChildren = includeChildren && it.children && it.children.length
        && (!includeChildrenKeys || includeChildrenKeys.includes(it.key));
      if (showChildren) {
        const subActive = it.children.some((c) => c.key === active);
        const childHtml = it.children
          .map((c) => {
            const ccls = "nav-subitem" + (c.key === active ? " is-active" : "");
            return `<a class="${ccls}" href="${url(c.href)}"><span class="nav-dot ${c.dot}"></span>${c.label}</a>`;
          })
          .join("");
        html += `<div class="nav-submenu${subActive ? " is-active" : ""}">${childHtml}</div>`;
      }
      return html;
    })
    .join("");
}

function buildNav() {
  const active = document.body.getAttribute("data-active") || "";
  const topicsActive = flattenTopics(TOPICS).some((t) => t.key === active);
  const langActive = LANGUAGES.some((l) => l.key === active);

  const nav = document.createElement("header");
  nav.className = "site-nav";
  nav.innerHTML = `
    <a class="brand" href="${url("index.html")}">
      <span class="brand-mark" aria-hidden="true">
        <img src="${url("images/azure/10029-icon-service-Function-Apps.svg")}" alt="" loading="eager" decoding="async" />
      </span>
      <span class="brand-text"><strong>Azure Function Apps</strong><small>Developer Workshop</small></span>
    </a>
    <nav class="nav-links" aria-label="Primary">
      <a href="${url("index.html")}" class="${active === "home" ? "is-active" : ""}">Home</a>
      <details class="nav-dropdown ${topicsActive ? "is-active" : ""}">
        <summary>Topics</summary>
        <div class="nav-menu">${menuMarkup(TOPICS, active, { includeChildren: true, includeChildrenKeys: ["hosting-plans", "services-integration"] })}</div>
      </details>
      <details class="nav-dropdown ${langActive ? "is-active" : ""}">
        <summary>Languages</summary>
        <div class="nav-menu">${menuMarkup(LANGUAGES, active)}</div>
      </details>
      <button id="theme-toggle" class="nav-toggle" type="button" aria-pressed="false" aria-label="Switch theme" title="Switch theme">
        ${MOON_SUN}
        <span id="theme-toggle-text" class="sr-only">Switch theme</span>
      </button>
    </nav>`;
  document.body.insertBefore(nav, document.body.firstChild);

  // Close any open dropdown when clicking elsewhere or pressing Escape.
  document.addEventListener("click", (e) => {
    nav.querySelectorAll("details.nav-dropdown[open]").forEach((d) => {
      if (!d.contains(e.target)) d.removeAttribute("open");
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") nav.querySelectorAll("details.nav-dropdown[open]").forEach((d) => d.removeAttribute("open"));
  });
}

function buildFooter() {
  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `
    <div class="footer-inner">
      <span>&copy; <span id="footer-year"></span> ${COPYRIGHT_TEXT}</span>
      <span class="footer-links">
        <a href="${url("index.html")}">Home</a>
        <a href="${url("topics/fundamentals.html")}">Fundamentals</a>
        <a href="${url("topics/hosting-plans.html")}">Hosting Plans</a>
        <a href="${url("license.html")}">License</a>
        <a href="https://learn.microsoft.com/azure/azure-functions/" target="_blank" rel="noopener">Microsoft Learn &#8599;</a>
      </span>
    </div>`;
  document.body.appendChild(footer);
  const yr = footer.querySelector("#footer-year");
  if (yr) yr.textContent = String(new Date().getFullYear());
}

/* ---------------------------------------------------------------------------------
   Theme toggle
   --------------------------------------------------------------------------------- */
function getPreferredTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme, persist) {
  const isDark = theme === "dark";
  document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
  if (persist) localStorage.setItem(STORAGE_KEY, isDark ? "dark" : "light");

  const toggle = document.getElementById("theme-toggle");
  const toggleText = document.getElementById("theme-toggle-text");
  const next = isDark ? "Switch to light mode" : "Switch to dark mode";
  if (toggle) {
    toggle.setAttribute("aria-pressed", String(isDark));
    toggle.setAttribute("aria-label", next);
    toggle.setAttribute("title", next);
  }
  if (toggleText) toggleText.textContent = next;
}

function wireToggle() {
  const toggle = document.getElementById("theme-toggle");
  if (!toggle) return;
  applyTheme(getPreferredTheme(), false);
  toggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    applyTheme(current === "dark" ? "light" : "dark", true);
  });
  // Follow OS changes only when the user hasn't picked an explicit theme.
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
    if (!localStorage.getItem(STORAGE_KEY)) applyTheme(e.matches ? "dark" : "light", false);
  });
}

/* ---------------------------------------------------------------------------------
   Enhance TOC with Page Title
   This ensures users always see which page they're on when scrolling
   --------------------------------------------------------------------------------- */
function enhanceTocWithPageTitle() {
  const toc = document.querySelector(".toc");
  const pageTitle = document.querySelector("h1");
  
  if (!toc || !pageTitle) return;
  
  // Create a page title element at the top of the TOC
  const pageIndicator = document.createElement("div");
  pageIndicator.className = "toc-page-title";
  pageIndicator.innerHTML = `<p class="toc-page-label"><strong>${pageTitle.textContent.trim()}</strong></p>`;
  
  // Insert before the h3 "On This Page" heading
  const tocHeading = toc.querySelector("h3");
  if (tocHeading) {
    toc.insertBefore(pageIndicator, tocHeading);
  } else {
    toc.insertBefore(pageIndicator, toc.firstChild);
  }
}

/* ---------------------------------------------------------------------------------
   Code block copy buttons
   --------------------------------------------------------------------------------- */
function enhanceCodeBlocks() {
  const blocks = document.querySelectorAll("pre.code");
  blocks.forEach((pre) => {
    if (pre.closest(".code-block")) return;

    const wrapper = document.createElement("div");
    wrapper.className = "code-block";
    pre.parentNode.insertBefore(wrapper, pre);
    wrapper.appendChild(pre);

    const button = document.createElement("button");
    button.className = "code-copy-btn";
    button.type = "button";
    button.setAttribute("aria-label", "Copy code to clipboard");
    button.textContent = "Copy";

    button.addEventListener("click", async () => {
      const code = pre.innerText;
      try {
        await navigator.clipboard.writeText(code);
        button.textContent = "Copied";
        button.classList.add("copied");
      } catch {
        button.textContent = "Copy failed";
      }

      window.setTimeout(() => {
        button.textContent = "Copy";
        button.classList.remove("copied");
      }, 1500);
    });

    wrapper.appendChild(button);
  });
}

/* ---------------------------------------------------------------------------------
   Mermaid
   --------------------------------------------------------------------------------- */
function initMermaid() {
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "loose",
    theme: "base",
    themeVariables: {
      primaryColor: "#e6f2fb",
      primaryTextColor: "#0f1722",
      primaryBorderColor: "#0078d4",
      lineColor: "#0078d4",
      secondaryColor: "#fff3e3",
      tertiaryColor: "#e7f5e7",
      actorBorder: "#0078d4",
      actorBkg: "#e6f2fb",
      actorTextColor: "#0f1722",
      signalColor: "#0078d4",
      signalTextColor: "#0f1722",
      noteBkgColor: "#fff3e3",
      noteTextColor: "#4a2a0a",
      noteBorderColor: "#ff8c00"
    },
    flowchart: {
      curve: "basis",
      fontSize: 12,
      htmlLabels: true
    }
  });
  const nodes = document.querySelectorAll("pre.mermaid, .mermaid");
  if (nodes.length) mermaid.run({ nodes });
}

/* ---------------------------------------------------------------------------------
   Prism syntax highlighting (opt-in via pre.code[data-lang])
   --------------------------------------------------------------------------------- */
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded === "true") {
        resolve();
      } else {
        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener("error", () => reject(new Error(`Failed to load ${src}`)), { once: true });
      }
      return;
    }

    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.addEventListener("load", () => {
      script.dataset.loaded = "true";
      resolve();
    }, { once: true });
    script.addEventListener("error", () => reject(new Error(`Failed to load ${src}`)), { once: true });
    document.head.appendChild(script);
  });
}

function loadStyle(href) {
  if (document.querySelector(`link[href="${href}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  document.head.appendChild(link);
}

function normalizeCodeIndent(raw) {
  const lines = raw.replace(/\r\n?/g, "\n").split("\n");
  if (lines.length < 2) return raw;

  // Common case in HTML: first line starts at column 0 and following lines inherit page indentation.
  const firstIndent = (lines[0].match(/^[\t ]*/) || [""])[0].length;
  const candidateLines = lines.slice(1).filter((line) => line.trim().length > 0);
  if (!candidateLines.length) return raw;

  const minIndent = Math.min(
    ...candidateLines.map((line) => (line.match(/^[\t ]*/) || [""])[0].length)
  );

  if (firstIndent === 0 && minIndent > 0) {
    const normalized = [lines[0], ...lines.slice(1).map((line) => line.slice(Math.min(minIndent, line.length)))];
    return normalized.join("\n");
  }

  return raw;
}

async function initPrismHighlighting() {
  const blocks = Array.from(document.querySelectorAll("pre.code[data-lang]"));
  if (!blocks.length) return;

  const codes = [];
  blocks.forEach((pre) => {
    const lang = (pre.getAttribute("data-lang") || "").trim().toLowerCase();
    if (!lang) return;

    let code = pre.querySelector("code");
    if (!code) {
      code = document.createElement("code");
      code.textContent = normalizeCodeIndent(pre.textContent);
      pre.textContent = "";
      pre.appendChild(code);
    } else {
      code.textContent = normalizeCodeIndent(code.textContent);
    }

    pre.classList.add(`language-${lang}`);
    code.classList.add(`language-${lang}`);
    codes.push(code);
  });

  if (!codes.length) return;

  window.Prism = window.Prism || {};
  window.Prism.manual = true;

  loadStyle("https://cdn.jsdelivr.net/npm/prismjs@1/themes/prism-tomorrow.min.css");

  try {
    await loadScript("https://cdn.jsdelivr.net/npm/prismjs@1/components/prism-core.min.js");
    await loadScript("https://cdn.jsdelivr.net/npm/prismjs@1/components/prism-clike.min.js");
    await Promise.all([
      loadScript("https://cdn.jsdelivr.net/npm/prismjs@1/components/prism-csharp.min.js"),
      loadScript("https://cdn.jsdelivr.net/npm/prismjs@1/components/prism-bash.min.js"),
      loadScript("https://cdn.jsdelivr.net/npm/prismjs@1/components/prism-json.min.js")
    ]);

    if (window.Prism && typeof window.Prism.highlightElement === "function") {
      codes.forEach((code) => window.Prism.highlightElement(code));
    }
  } catch {
    // Keep plain code blocks if syntax-highlighting assets fail to load.
  }
}

/* ---------------------------------------------------------------------------------
   Boot
   --------------------------------------------------------------------------------- */
function boot() {
  buildNav();
  buildFooter();
  wireToggle();
  enhanceTocWithPageTitle();
  enhanceCodeBlocks();
  initPrismHighlighting();
  initMermaid();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}

import { SITE_URL, TRUST_LINKS_HTML } from "./constants.ts";

export function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function markdownToHtml(md: string): string {
  if (!md) return "";
  const blocks = md.split(/\n\n+/);
  const htmlBlocks: string[] = [];

  for (const block of blocks) {
    const trimmed = block.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith("### ")) {
      htmlBlocks.push(`<h3>${inlineFormat(trimmed.slice(4).trim())}</h3>`);
      continue;
    }
    if (trimmed.startsWith("## ")) {
      htmlBlocks.push(`<h2>${inlineFormat(trimmed.slice(3).trim())}</h2>`);
      continue;
    }
    if (trimmed.startsWith("# ")) {
      htmlBlocks.push(`<h2>${inlineFormat(trimmed.slice(2).trim())}</h2>`);
      continue;
    }

    const lines = trimmed.split("\n");
    if (lines.every((line) => /^\s*[-*]\s/.test(line))) {
      const items = lines
        .map((line) => `<li>${inlineFormat(line.replace(/^\s*[-*]\s+/, ""))}</li>`)
        .join("\n");
      htmlBlocks.push(`<ul>${items}</ul>`);
      continue;
    }

    htmlBlocks.push(`<p>${lines.map((line) => inlineFormat(line)).join("<br>\n")}</p>`);
  }

  return htmlBlocks.join("\n");
}

function inlineFormat(text: string): string {
  return escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
}

export function wrapPrerender(body: string): string {
  return `<div data-agent-prerender="true">${body}\n${TRUST_LINKS_HTML}</div>`;
}

export function injectIntoSpaShell(
  shell: string,
  options: {
    title: string;
    description: string;
    canonical: string;
    image?: string;
    body: string;
    jsonLd?: object | object[];
    robots?: string;
  },
): string {
  let html = shell;
  const prerender = wrapPrerender(options.body);

  if (/<div id="root">[\s\S]*<\/div>\s*<!-- Unregister/.test(html)) {
    html = html.replace(
      /<div id="root">[\s\S]*<\/div>(\s*<!-- Unregister)/,
      `<div id="root">${prerender}</div>$1`,
    );
  } else if (/<div id="root"><\/div>/.test(html)) {
    html = html.replace('<div id="root"></div>', `<div id="root">${prerender}</div>`);
  }

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(options.title)}</title>`);
  html = upsertMeta(html, "name", "description", options.description);
  html = upsertLink(html, "canonical", options.canonical);
  html = upsertMeta(html, "property", "og:title", options.title);
  html = upsertMeta(html, "property", "og:description", options.description);
  html = upsertMeta(html, "property", "og:url", options.canonical);
  html = upsertMeta(html, "property", "og:type", "website");
  if (options.image) {
    html = upsertMeta(html, "property", "og:image", options.image);
  }
  if (options.robots) {
    html = upsertMeta(html, "name", "robots", options.robots);
  }

  html = html.replace(/<link rel="canonical"[^>]*>\s*/gi, "");
  html = html.replace(
    "</head>",
    `    <link rel="canonical" href="${escapeHtml(options.canonical)}" />\n  </head>`,
  );

  if (options.jsonLd) {
    const nodes = Array.isArray(options.jsonLd) ? options.jsonLd : [options.jsonLd];
    const scripts = nodes
      .map((node) => `<script type="application/ld+json">${JSON.stringify(node)}</script>`)
      .join("\n    ");
    html = html.replace("</head>", `    ${scripts}\n  </head>`);
  }

  return html;
}

function upsertMeta(html: string, attr: "name" | "property", key: string, value: string): string {
  const pattern = new RegExp(`<meta[^>]*${attr}=["']${key}["'][^>]*>`, "i");
  const tag = `<meta ${attr}="${key}" content="${escapeHtml(value)}" />`;
  if (pattern.test(html)) return html.replace(pattern, tag);
  return html.replace("</head>", `    ${tag}\n  </head>`);
}

function upsertLink(html: string, rel: string, href: string): string {
  const pattern = new RegExp(`<link[^>]*rel=["']${rel}["'][^>]*>`, "i");
  const tag = `<link rel="${rel}" href="${escapeHtml(href)}" />`;
  if (pattern.test(html)) return html.replace(pattern, tag);
  return html.replace("</head>", `    ${tag}\n  </head>`);
}

export function absoluteUrl(href: string, canonical: string): string {
  if (!href) return canonical;
  if (href.startsWith("http://") || href.startsWith("https://") || href.startsWith("mailto:")) {
    return href;
  }
  if (href.startsWith("/")) return `${SITE_URL}${href}`;
  return href;
}

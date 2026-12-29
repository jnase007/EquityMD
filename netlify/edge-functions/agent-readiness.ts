import type { Config, Context } from "https://edge.netlify.com";
import { appendAcceptVary, wantsMarkdown } from "../../src/lib/agent-render/accept.ts";
import { NOT_FOUND_HTML, NOT_FOUND_MARKDOWN, SITE_URL } from "../../src/lib/agent-render/constants.ts";
import { renderPublicPage, type DataClient, type QueryResult } from "../../src/lib/agent-render/dynamic.ts";
import { injectIntoSpaShell } from "../../src/lib/agent-render/html.ts";
import { htmlToMarkdown } from "../../src/lib/agent-render/markdown.ts";
import { classifyPath, isPublicContentKind, normalizePath } from "../../src/lib/agent-render/routes.ts";

function envGet(name: string): string {
  try {
    const value = Netlify.env.get(name);
    if (value) return value;
  } catch {
    // Local `netlify dev` may not expose Netlify.env the same way as production.
  }
  try {
    return Deno.env.get(name) || "";
  } catch {
    return "";
  }
}

const SUPABASE_URL =
  envGet("VITE_SUPABASE_URL") || envGet("SUPABASE_URL") || "https://frtxsynlvwhpnzzgfgbt.supabase.co";
const SUPABASE_ANON_KEY = envGet("VITE_SUPABASE_ANON_KEY") || envGet("SUPABASE_ANON_KEY");

async function fetchSupabase<T>(path: string): Promise<QueryResult<T>> {
  if (!SUPABASE_ANON_KEY) return { ok: false, error: "Missing public Supabase key" };
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1${path}`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
    });
    if (!res.ok) return { ok: false, error: `Supabase ${res.status}` };
    return { ok: true, data: (await res.json()) as T };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Supabase request failed" };
  }
}

const client: DataClient = {
  query: (path) => fetchSupabase(path),
  async queryAll(path) {
    const pageSize = 1000;
    const rows: Record<string, unknown>[] = [];
    let offset = 0;
    while (true) {
      const separator = path.includes("?") ? "&" : "?";
      const page = await fetchSupabase<Record<string, unknown>[]>(`${path}${separator}limit=${pageSize}&offset=${offset}`);
      if (!page.ok) return page;
      if (!page.data.length) break;
      rows.push(...page.data);
      if (page.data.length < pageSize) break;
      offset += pageSize;
    }
    return { ok: true, data: rows };
  },
};

function withAgentHeaders(response: Response, extra: Record<string, string> = {}): Response {
  const headers = new Headers(response.headers);
  headers.set("Vary", appendAcceptVary(headers.get("Vary")));
  for (const [key, value] of Object.entries(extra)) headers.set(key, value);
  return new Response(response.body, { status: response.status, headers });
}

function markdownResponse(body: string, status: number): Response {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Vary: "Accept, Accept-Encoding",
      "Cache-Control": "no-cache, no-store, must-revalidate",
    },
  });
}

export default async function handler(request: Request, context: Context) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return;
  }

  const url = new URL(request.url);
  const pathname = normalizePath(url.pathname);
  const classified = classifyPath(pathname);

  if (classified.kind === "asset" || classified.kind === "redirect") {
    return;
  }

  let origin = await context.next();
  // Pretty URLs may 301 /directory to /directory/. Follow that internally so
  // /directory stays a 200 HTML page, matching current production URLs.
  if (origin.status >= 300 && origin.status < 400) {
    const location = origin.headers.get("location") || "";
    const nextUrl = new URL(location, request.url);
    if (normalizePath(nextUrl.pathname) === pathname && nextUrl.pathname.endsWith("/")) {
      origin = await context.next(new Request(nextUrl.toString(), request));
    } else {
      return origin;
    }
  }
  const markdown = wantsMarkdown(request.headers.get("accept"));

  if (classified.kind === "app") {
    return withAgentHeaders(origin);
  }

  const shell = await origin.text();
  const wantsMd = markdown;

  if (classified.kind === "unknown") {
    const html = injectIntoSpaShell(shell, {
      title: "Page Not Found | EquityMD",
      description: "The requested page does not exist on EquityMD.",
      canonical: `${SITE_URL}${pathname === "/" ? "/" : pathname}`,
      body: NOT_FOUND_HTML,
      robots: "noindex,nofollow",
    });
    if (wantsMd) return markdownResponse(NOT_FOUND_MARKDOWN, 404);
    const response = new Response(request.method === "HEAD" ? null : html, {
      status: 404,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        Vary: "Accept, Accept-Encoding",
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    });
    return response;
  }

  if (!isPublicContentKind(classified.kind) && classified.kind !== "public") {
    return withAgentHeaders(new Response(shell, origin));
  }

  const prerenderedCanonical = shell.match(/rel="canonical" href="([^"]+)"/)?.[1];
  const expectedCanonical = pathname === "/" ? `${SITE_URL}/` : `${SITE_URL}${pathname}`;
  if (
    shell.includes("data-agent-prerender") &&
    prerenderedCanonical &&
    (prerenderedCanonical === expectedCanonical || prerenderedCanonical === expectedCanonical.replace(/\/$/, ""))
  ) {
    if (wantsMd) {
      return markdownResponse(htmlToMarkdown(shell, prerenderedCanonical), 200);
    }
    return new Response(request.method === "HEAD" ? null : shell, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        Vary: "Accept, Accept-Encoding",
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    });
  }

  const rendered = await renderPublicPage(pathname, SUPABASE_ANON_KEY ? client : null);

  if (rendered.status === 503) {
    return new Response(request.method === "HEAD" ? null : shell, {
      status: 503,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        Vary: "Accept, Accept-Encoding",
        "Cache-Control": "no-store",
      },
    });
  }

  if (rendered.status === 404 || !rendered.page) {
    const html = injectIntoSpaShell(shell, {
      title: "Page Not Found | EquityMD",
      description: "The requested page does not exist on EquityMD.",
      canonical: `${SITE_URL}${pathname}`,
      body: NOT_FOUND_HTML,
      robots: "noindex,nofollow",
    });
    if (wantsMd) return markdownResponse(NOT_FOUND_MARKDOWN, 404);
    return new Response(request.method === "HEAD" ? null : html, {
      status: 404,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        Vary: "Accept, Accept-Encoding",
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    });
  }

  const html = injectIntoSpaShell(shell, {
    title: rendered.page.title,
    description: rendered.page.description,
    canonical: rendered.page.canonical,
    image: rendered.page.image,
    body: rendered.page.body,
    jsonLd: rendered.page.jsonLd,
  });

  if (wantsMd) {
    return markdownResponse(htmlToMarkdown(html, rendered.page.canonical), 200);
  }

  return new Response(request.method === "HEAD" ? null : html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      Vary: "Accept, Accept-Encoding",
      "Cache-Control": "no-cache, no-store, must-revalidate",
    },
  });
}

export const config: Config = {
  path: "/*",
  excludedPath: [
    "/assets/*",
    "/.netlify/*",
    "/*.js",
    "/*.css",
    "/*.map",
    "/*.png",
    "/*.jpg",
    "/*.jpeg",
    "/*.gif",
    "/*.svg",
    "/*.webp",
    "/*.ico",
    "/*.txt",
    "/*.xml",
    "/*.json",
    "/*.woff",
    "/*.woff2",
    "/*.pdf",
  ],
};

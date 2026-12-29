/**
 * Inject public page HTML into the built SPA shell so agents and no-JS clients
 * receive real content. React still mounts with createRoot and replaces #root.
 */
import * as fs from "fs";
import * as path from "path";
import * as dotenv from "dotenv";
import { renderPublicPage, type DataClient, type QueryResult } from "../src/lib/agent-render/dynamic.ts";
import { injectIntoSpaShell } from "../src/lib/agent-render/html.ts";
import { STATIC_PAGES, EDUCATION_GUIDES, RANKING_PAGES } from "../src/lib/agent-render/pages.ts";

dotenv.config();

const DIST = path.resolve("dist");
const SHELL_PATH = path.join(DIST, "index.html");

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

async function fetchSupabase<T>(query: string): Promise<QueryResult<T>> {
  if (!supabaseUrl || !supabaseKey) return { ok: false, error: "Missing public Supabase credentials" };
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1${query}`, {
      headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` },
    });
    if (!res.ok) return { ok: false, error: `Supabase ${res.status}` };
    return { ok: true, data: (await res.json()) as T };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "fetch failed" };
  }
}

const client: DataClient | null =
  supabaseUrl && supabaseKey
    ? {
        query: (query) => fetchSupabase(query),
        async queryAll(query) {
          const pageSize = 1000;
          const rows: Record<string, unknown>[] = [];
          let offset = 0;
          while (true) {
            const separator = query.includes("?") ? "&" : "?";
            const page = await fetchSupabase<Record<string, unknown>[]>(`${query}${separator}limit=${pageSize}&offset=${offset}`);
            if (!page.ok) return page;
            if (!page.data.length) break;
            rows.push(...page.data);
            if (page.data.length < pageSize) break;
            offset += pageSize;
          }
          return { ok: true, data: rows };
        },
      }
    : null;

function writeRoute(route: string, html: string) {
  if (route === "/") {
    fs.writeFileSync(SHELL_PATH, html);
    return;
  }
  // Write about.html rather than about/index.html so Netlify Pretty URLs does not
  // 301 /about to /about/. The SPA and existing links use the extensionless path.
  const file = path.join(DIST, `${route.replace(/^\//, "")}.html`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

async function prerenderRoute(shell: string, route: string) {
  const rendered = await renderPublicPage(route, client);
  if (rendered.status !== 200 || !rendered.page) {
    console.warn(`Skipping prerender for ${route}: status ${rendered.status}`);
    return shell;
  }
  const html = injectIntoSpaShell(shell, {
    title: rendered.page.title,
    description: rendered.page.description,
    canonical: rendered.page.canonical,
    image: rendered.page.image,
    body: rendered.page.body,
    jsonLd: rendered.page.jsonLd,
  });
  writeRoute(route, html);
  return shell;
}

async function main() {
  if (!fs.existsSync(SHELL_PATH)) {
    console.warn("dist/index.html missing — skip prerender");
    return;
  }

  const shell = fs.readFileSync(SHELL_PATH, "utf8");
  const routes = [
    ...Object.keys(STATIC_PAGES),
    ...Object.keys(EDUCATION_GUIDES).map((slug) => `/resources/education/${slug}`),
    ...Object.keys(RANKING_PAGES).map((slug) => `/rankings/${slug}`),
  ];

  for (const route of routes) {
    await prerenderRoute(shell, route);
  }

  if (client) {
    const posts = await client.queryAll<{ slug: string }>(
      "/blog_posts?is_published=eq.true&select=slug",
    );
    if (posts.ok) {
      for (const post of posts.data) {
        if (post.slug) await prerenderRoute(shell, `/blog/${post.slug}`);
      }
      console.log(`Prerendered ${posts.data.length} blog posts`);
    } else {
      console.warn("Blog prerender skipped:", posts.error);
    }
  } else {
    console.warn("No public Supabase credentials — static pages prerendered without live listings");
  }

  console.log(`Prerendered ${routes.length} public routes`);
}

main().catch((error) => {
  console.error("Prerender failed:", error);
  process.exitCode = 0;
});

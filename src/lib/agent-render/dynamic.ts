import { blogCanonicalUrl } from "../blog-canonicals.ts";
import { DEFAULT_IMAGE, LOGO_URL, SITE_URL } from "./constants.ts";
import { escapeHtml, markdownToHtml } from "./html.ts";
import type { PageContent } from "./pages.ts";
import { EDUCATION_GUIDES, RANKING_PAGES, STATIC_PAGES, listHtml } from "./pages.ts";

export type QueryResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export interface DataClient {
  query: <T = unknown>(path: string) => Promise<QueryResult<T>>;
  queryAll: <T = Record<string, unknown>>(path: string) => Promise<QueryResult<T[]>>;
}

function formatLocation(city?: string | null, state?: string | null): string {
  const cleanCity = (city || "").trim();
  const cleanState = (state || "").trim();
  if (cleanCity && cleanState) return `${cleanCity}, ${cleanState}`;
  return cleanCity || cleanState;
}

export async function renderPublicPage(
  pathname: string,
  client: DataClient | null,
): Promise<{ status: number; page?: PageContent; error?: string }> {
  if (STATIC_PAGES[pathname]) {
    const page = { ...STATIC_PAGES[pathname] };
    if (client && (pathname === "/directory" || pathname === "/find" || pathname === "/blog" || pathname === "/rankings")) {
      const enriched = await enrichListingPage(pathname, page, client);
      if (!enriched.ok) return { status: 200, page };
      return { status: 200, page: enriched.data };
    }
    return { status: 200, page };
  }

  if (pathname.startsWith("/resources/education/")) {
    const slug = pathname.replace("/resources/education/", "");
    const page = EDUCATION_GUIDES[slug];
    return page ? { status: 200, page } : { status: 404 };
  }

  if (pathname.startsWith("/rankings/")) {
    const slug = pathname.replace("/rankings/", "");
    const page = RANKING_PAGES[slug];
    if (!page) return { status: 404 };
    if (!client) return { status: 200, page };
    const syndicators = await client.queryAll(
      "/syndicators?select=company_name,slug,city,state&order=company_name.asc",
    );
    if (!syndicators.ok) return { status: 200, page };
    return {
      status: 200,
      page: {
        ...page,
        body: `${page.body}<h2>Listed syndicators</h2>${listHtml(
          syndicators.data.slice(0, 40).map((row) => ({
            href: row.slug ? `${SITE_URL}/syndicators/${row.slug}` : `${SITE_URL}/directory`,
            label: `${row.company_name || "Syndicator"}${formatLocation(row.city, row.state) ? ` — ${formatLocation(row.city, row.state)}` : ""}`,
          })),
        )}`,
      },
    };
  }

  if (!client) return { status: 503, error: "Public data is unavailable" };

  if (pathname.startsWith("/blog/")) {
    return renderBlogPost(pathname.replace("/blog/", ""), client);
  }
  if (pathname.startsWith("/deals/") && pathname !== "/deals/new" && !pathname.endsWith("/edit")) {
    return renderDeal(pathname.replace("/deals/", ""), client);
  }
  if (pathname.startsWith("/syndicators/")) {
    return renderSyndicator(pathname.replace("/syndicators/", ""), client);
  }
  if (pathname.startsWith("/cities/")) {
    return renderCity(pathname.replace("/cities/", ""), client);
  }
  if (pathname.startsWith("/compare/")) {
    const [a, b] = pathname.replace("/compare/", "").split("/");
    return renderCompare(a, b, client);
  }
  if (pathname.startsWith("/resources/market-reports/")) {
    const state = pathname.replace("/resources/market-reports/", "");
    const titleState = state.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
    return {
      status: 200,
      page: {
        title: `${titleState} Real Estate Market Report | EquityMD`,
        description: `Market report for ${titleState} commercial real estate research on EquityMD.`,
        canonical: `${SITE_URL}/resources/market-reports/${state}`,
        body: `<h1>${escapeHtml(titleState)} Real Estate Market Report</h1><p>Research market fundamentals for ${escapeHtml(titleState)} before evaluating a syndication. This report is informational and not investment advice.</p><p><a href="${SITE_URL}/resources/market-reports">All market reports</a></p>`,
      },
    };
  }

  return { status: 404 };
}

async function enrichListingPage(
  pathname: string,
  page: PageContent,
  client: DataClient,
): Promise<QueryResult<PageContent>> {
  if (pathname === "/directory" || pathname === "/rankings") {
    const syndicators = await client.queryAll(
      "/syndicators?select=company_name,slug,city,state&order=company_name.asc",
    );
    if (!syndicators.ok) return syndicators;
    return {
      ok: true,
      data: {
        ...page,
        body: `${page.body}<h2>Listed syndicators</h2>${listHtml(
          syndicators.data.map((row) => ({
            href: row.slug ? `${SITE_URL}/syndicators/${row.slug}` : `${SITE_URL}/directory`,
            label: `${row.company_name || "Syndicator"}${formatLocation(row.city, row.state) ? ` — ${formatLocation(row.city, row.state)}` : ""}`,
          })),
        )}`,
      },
    };
  }

  if (pathname === "/find") {
    const deals = await client.queryAll(
      "/deals?status=eq.active&select=title,slug,property_type,location&order=created_at.desc",
    );
    if (!deals.ok) return deals;
    return {
      ok: true,
      data: {
        ...page,
        body: `${page.body}<h2>Active deals</h2>${listHtml(
          deals.data.map((row) => ({
            href: row.slug ? `${SITE_URL}/deals/${row.slug}` : `${SITE_URL}/find`,
            label: `${row.title || "Deal"}${row.property_type ? ` — ${row.property_type}` : ""}${row.location ? ` (${row.location})` : ""}`,
          })),
        )}`,
      },
    };
  }

  const posts = await client.queryAll(
    "/blog_posts?is_published=eq.true&order=published_at.desc&select=slug,title,excerpt,published_at,author",
  );
  if (!posts.ok) return posts;
  const articles = posts.data
    .map((post) => {
      const date = post.published_at
        ? new Date(post.published_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
        : "";
      return `<article><h2><a href="${SITE_URL}/blog/${escapeHtml(post.slug || "")}">${escapeHtml(post.title || "")}</a></h2><p>${escapeHtml(date)}${post.author ? ` · ${escapeHtml(post.author)}` : ""}</p><p>${escapeHtml(post.excerpt || "")}</p></article>`;
    })
    .join("\n");
  return { ok: true, data: { ...page, body: `${page.body}${articles}` } };
}

async function renderBlogPost(slug: string, client: DataClient) {
  const posts = await client.query<Record<string, unknown>[]>(
    `/blog_posts?slug=eq.${encodeURIComponent(slug)}&is_published=eq.true&select=title,excerpt,content,image_url,published_at,author,category,meta_description`,
  );
  if (!posts.ok) return { status: 503, error: posts.error };
  if (!posts.data.length) return { status: 404 };
  const post = posts.data[0];
  const canonical = blogCanonicalUrl(slug);
  const date = post.published_at
    ? new Date(post.published_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
    : "";
  return {
    status: 200,
    page: {
      title: `${post.title} | EquityMD Blog`,
      description: (post.meta_description || post.excerpt || "Read this article on EquityMD").substring(0, 160),
      canonical,
      image: post.image_url || DEFAULT_IMAGE,
      body: `
<h1>${escapeHtml(post.title || "")}</h1>
<p>By ${escapeHtml(post.author || "EquityMD")} ${date ? `· ${escapeHtml(date)}` : ""}</p>
${markdownToHtml(post.content || post.excerpt || "")}
<p><a href="${SITE_URL}/blog">Back to all articles</a></p>`,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: post.title,
        description: post.meta_description || post.excerpt,
        image: post.image_url || DEFAULT_IMAGE,
        datePublished: post.published_at,
        author: { "@type": "Person", name: post.author || "EquityMD" },
        publisher: {
          "@type": "Organization",
          name: "EquityMD",
          logo: { "@type": "ImageObject", url: LOGO_URL },
        },
        mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
      },
    },
  };
}

async function renderDeal(slug: string, client: DataClient) {
  const deals = await client.query<Record<string, unknown>[]>(
    `/deals?slug=eq.${encodeURIComponent(slug)}&select=title,description,property_type,location,cover_image_url,status,slug`,
  );
  if (!deals.ok) return { status: 503, error: deals.error };
  if (!deals.data.length) return { status: 404 };
  const deal = deals.data[0];
  const desc = (deal.description || `${deal.property_type || "Commercial real estate"} opportunity${deal.location ? ` in ${deal.location}` : ""}`).substring(0, 300);
  return {
    status: 200,
    page: {
      title: `${deal.title} | EquityMD`,
      description: desc.substring(0, 160),
      canonical: `${SITE_URL}/deals/${slug}`,
      image: deal.cover_image_url || DEFAULT_IMAGE,
      body: `
<h1>${escapeHtml(deal.title || "Deal")}</h1>
<p>${escapeHtml(desc)}</p>
<p>${escapeHtml(deal.property_type || "")}${deal.location ? ` · ${escapeHtml(deal.location)}` : ""}${deal.status ? ` · Status: ${escapeHtml(deal.status)}` : ""}</p>
<p>This listing is informational and not a promise of returns.</p>
<p><a href="${SITE_URL}/find">Browse more deals</a></p>`,
    },
  };
}

async function renderSyndicator(slug: string, client: DataClient) {
  const rows = await client.query<Record<string, unknown>[]>(
    `/syndicators?slug=eq.${encodeURIComponent(slug)}&select=company_name,company_description,company_logo_url,city,state,years_in_business,specialties,min_investment,website_url`,
  );
  if (!rows.ok) return { status: 503, error: rows.error };
  if (!rows.data.length) return { status: 404 };
  const row = rows.data[0];
  const location = formatLocation(row.city, row.state);
  const desc = (row.company_description || `${row.company_name} is listed on EquityMD.`).substring(0, 500);
  return {
    status: 200,
    page: {
      title: `${row.company_name} | EquityMD`,
      description: desc.substring(0, 160),
      canonical: `${SITE_URL}/syndicators/${slug}`,
      image: row.company_logo_url || DEFAULT_IMAGE,
      body: `
<h1>${escapeHtml(row.company_name || "Syndicator")}</h1>
<p>${escapeHtml(desc)}</p>
<p>${location ? escapeHtml(location) : ""}${row.years_in_business ? ` · ${escapeHtml(String(row.years_in_business))} years in business` : ""}</p>
${row.min_investment ? `<p>Listed minimum investment: $${escapeHtml(String(row.min_investment))}</p>` : ""}
${row.website_url ? `<p>Website: <a href="${escapeHtml(row.website_url)}">${escapeHtml(row.website_url)}</a></p>` : ""}
<p><a href="${SITE_URL}/directory">Back to the syndicator directory</a></p>`,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: row.company_name,
        description: desc,
        url: `${SITE_URL}/syndicators/${slug}`,
        image: row.company_logo_url || DEFAULT_IMAGE,
      },
    },
  };
}

async function renderCity(slug: string, client: DataClient) {
  const rows = await client.query<Record<string, unknown>[]>(
    `/cities?slug=eq.${encodeURIComponent(slug)}&select=name,state,median_price,sales_change,market_trends`,
  );
  if (!rows.ok) return { status: 503, error: rows.error };
  if (!rows.data.length) return { status: 404 };
  const city = rows.data[0];
  const desc = city.market_trends || `Market data for ${city.name}, ${city.state}.`;
  return {
    status: 200,
    page: {
      title: `${city.name} Real Estate Market | EquityMD`,
      description: String(desc).substring(0, 160),
      canonical: `${SITE_URL}/cities/${slug}`,
      body: `
<h1>${escapeHtml(city.name)} Real Estate Market</h1>
<p>${escapeHtml(String(desc))}</p>
${city.median_price ? `<p>Median price: ${escapeHtml(String(city.median_price))}</p>` : ""}
<p><a href="${SITE_URL}/find">Browse deals</a></p>`,
    },
  };
}

async function renderCompare(slug1: string, slug2: string, client: DataClient) {
  const [a, b] = await Promise.all([renderSyndicator(slug1, client), renderSyndicator(slug2, client)]);
  if (a.status === 503 || b.status === 503) return { status: 503, error: a.error || b.error };
  if (a.status === 404 || b.status === 404 || !a.page || !b.page) return { status: 404 };
  return {
    status: 200,
    page: {
      title: `Compare ${a.page.title.replace(" | EquityMD", "")} and ${b.page.title.replace(" | EquityMD", "")} | EquityMD`,
      description: "Side-by-side syndicator comparison using stored EquityMD profile details.",
      canonical: `${SITE_URL}/compare/${slug1}/${slug2}`,
      body: `<h1>Compare syndicators</h1>${a.page.body}${b.page.body}`,
    },
  };
}

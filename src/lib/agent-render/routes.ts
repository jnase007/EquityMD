const EXACT_PUBLIC = new Set([
  "/",
  "/how-it-works",
  "/how-it-works-improved",
  "/branding",
  "/leaderboard",
  "/contact",
  "/about",
  "/blog",
  "/pricing",
  "/justin",
  "/new-pricing",
  "/strategy",
  "/legal/privacy",
  "/legal/terms",
  "/legal/disclaimer",
  "/legal/accreditation",
  "/legal/compliance",
  "/resources/glossary",
  "/resources/due-diligence",
  "/resources/calculator",
  "/resources/market-reports",
  "/resources/education",
  "/find",
  "/directory",
  "/rankings",
  "/success-stories",
  "/market-map",
  "/compare",
]);

const EXACT_APP = new Set([
  "/profile",
  "/welcome",
  "/dashboard",
  "/dashboard/investor",
  "/dashboard/syndicator",
  "/dashboard/investor-feed",
  "/deals/new",
  "/syndicator-setup",
  "/inbox",
  "/favorites",
  "/portfolio",
  "/discover",
  "/calendar",
  "/goals",
  "/admin",
  "/dashboard-review",
  "/test-messaging",
  "/test-auth",
  "/tooltip-demo",
  "/onboarding-demo",
  "/logout",
  "/reset-password",
  "/email-preview",
  "/email-test",
  "/loader-demo",
]);

const RANKING_CATEGORIES = new Set([
  "best-multifamily-syndicators",
  "best-syndicators-for-beginners",
  "highest-rated-syndicators",
  "most-experienced-syndicators",
  "top-syndicators-texas",
  "top-syndicators-california",
  "top-syndicators-florida",
]);

const EDUCATION_GUIDES = new Set([
  "apartment-syndication-guide",
  "what-is-real-estate-syndication",
  "what-is-irr",
  "what-is-preferred-equity",
  "real-estate-crowdfunding-vs-syndication",
]);

const REDIRECT_EXACT = new Set([
  "/browse",
  "/signup",
  "/login",
  "/terms",
  "/privacy",
  "/faq",
  "/gtm",
  "/deals/testdeal2",
  "/deals/testdeal4",
  "/deals/the-evergreen-at-bellevue",
  "/deals/evergreen-commons",
  "/deals/denver-medical-center",
  "/deals/metro-city-center",
  "/deals/innovation-square",
  "/deals/innovation-medical-plaza",
  "/deals/horizon-logistics-center",
  "/deals/innovation-medical-campus",
  "/deals/silicon-valley-office-plaza",
  "/deals/premium-office-complex",
  "/deals/the-metropolitan-downtown",
  "/deals/the-marina-residences",
  "/deals/multi-family-development",
  "/syndicators/react",
  "/syndicators/kjh",
  "/syndicators/vdevd",
  "/syndicators/prologis",
  "/syndicators/dlp-capital",
  "/syndicators/cardone-capital",
]);

const REDIRECT_PREFIXES = ["/browse/", "/signup/"];

const CITY_REDIRECTS = new Set([
  "atlanta-georgia", "austin-texas", "aventura-florida", "charlotte-north-carolina",
  "chicago-illinois", "dallas-texas", "denver-colorado", "houston-texas",
  "indianapolis-indiana", "irvine-california", "jacksonville-florida", "kansas-city-missouri",
  "knoxville-tennessee", "las-vegas-nevada", "los-angeles-california", "miami-florida",
  "modesto-california", "nashville-tennessee", "new-york-new-york", "newark-new-jersey",
  "orange-county-california", "phoenix-arizona", "raleigh-north-carolina", "richmond-virginia",
  "roseville-california", "salt-lake-city-utah", "san-antonio-texas", "san-diego-california",
  "san-francisco-california", "san-luis-obispo-california", "seattle-washington",
  "st-augustine-florida", "tampa-florida", "atlanta-ga", "austin-tx", "boise-id",
  "charlotte-nc", "chattanooga-tn", "columbus-oh", "dallas-tx", "denver-co", "houston-tx",
  "huntsville-al", "indianapolis-in", "jacksonville-fl", "knoxville-tn", "las-vegas-nv",
  "miami-fl", "nashville-tn", "orlando-fl", "phoenix-az", "raleigh-nc", "salt-lake-city-ut",
  "san-antonio-tx", "scottsdale-az", "tampa-fl", "tucson-az",
]);

const STATIC_FILE = /\.(?:js|css|map|png|jpe?g|gif|svg|webp|ico|txt|xml|json|woff2?|ttf|eot|pdf|webmanifest)$/i;

export type RouteKind =
  | "asset"
  | "redirect"
  | "public"
  | "app"
  | "dynamic-blog"
  | "dynamic-deal"
  | "dynamic-syndicator"
  | "dynamic-city"
  | "dynamic-compare"
  | "dynamic-ranking"
  | "dynamic-education"
  | "dynamic-market-report"
  | "unknown";

export function normalizePath(pathname: string): string {
  if (!pathname) return "/";
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed || "/";
}

export function classifyPath(pathname: string): { kind: RouteKind; slug?: string; extra?: string } {
  const path = normalizePath(pathname);

  if (path.startsWith("/assets/") || path.startsWith("/.netlify/") || STATIC_FILE.test(path)) {
    return { kind: "asset" };
  }

  if (REDIRECT_EXACT.has(path) || REDIRECT_PREFIXES.some((prefix) => path.startsWith(prefix))) {
    return { kind: "redirect" };
  }

  if (path.startsWith("/cities/")) {
    const slug = path.slice("/cities/".length);
    if (CITY_REDIRECTS.has(slug)) return { kind: "redirect" };
    if (slug) return { kind: "dynamic-city", slug };
  }

  if (EXACT_PUBLIC.has(path)) return { kind: "public" };
  if (EXACT_APP.has(path)) return { kind: "app" };

  if (path.startsWith("/blog/")) {
    const slug = path.slice("/blog/".length);
    if (slug && !slug.includes("/")) return { kind: "dynamic-blog", slug };
  }

  if (path.startsWith("/deals/") && path.endsWith("/edit")) {
    return { kind: "app" };
  }

  if (path.startsWith("/deals/")) {
    const slug = path.slice("/deals/".length);
    if (slug && !slug.includes("/")) return { kind: "dynamic-deal", slug };
  }

  if (path.startsWith("/syndicators/")) {
    const slug = path.slice("/syndicators/".length);
    if (slug && !slug.includes("/")) return { kind: "dynamic-syndicator", slug };
  }

  if (path.startsWith("/compare/")) {
    const parts = path.slice("/compare/".length).split("/");
    if (parts.length === 2 && parts[0] && parts[1]) {
      return { kind: "dynamic-compare", slug: parts[0], extra: parts[1] };
    }
  }

  if (path.startsWith("/rankings/")) {
    const slug = path.slice("/rankings/".length);
    if (RANKING_CATEGORIES.has(slug)) return { kind: "dynamic-ranking", slug };
  }

  if (path.startsWith("/resources/education/")) {
    const slug = path.slice("/resources/education/".length);
    if (EDUCATION_GUIDES.has(slug)) return { kind: "dynamic-education", slug };
    if (slug) return { kind: "unknown" };
  }

  if (path.startsWith("/resources/market-reports/")) {
    const slug = path.slice("/resources/market-reports/".length);
    if (slug && !slug.includes("/")) return { kind: "dynamic-market-report", slug };
  }

  if (path.startsWith("/admin/")) return { kind: "app" };

  return { kind: "unknown" };
}

export function isPublicContentKind(kind: RouteKind): boolean {
  return kind === "public" || kind.startsWith("dynamic-");
}

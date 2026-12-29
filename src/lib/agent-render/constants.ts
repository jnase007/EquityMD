export const SITE_URL = "https://equitymd.com";
export const DEFAULT_IMAGE =
  "https://auth.equitymd.com/storage/v1/object/public/images/shutterstock_2568276509.jpg";
export const LOGO_URL = `${SITE_URL}/logo-black.png`;
export const CONTACT_EMAIL = "hello@equitymd.com";
export const OFFICE_ADDRESS = {
  streetAddress: "3525 Hyland Ave Suite 235",
  addressLocality: "Costa Mesa",
  addressRegion: "CA",
  postalCode: "92626",
  addressCountry: "US",
} as const;

export const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: "EquityMD",
  alternateName: "Equity MD",
  url: `${SITE_URL}/`,
  logo: LOGO_URL,
  email: CONTACT_EMAIL,
  address: {
    "@type": "PostalAddress",
    ...OFFICE_ADDRESS,
  },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    email: CONTACT_EMAIL,
    url: `${SITE_URL}/contact`,
  },
  sameAs: [
    "https://www.linkedin.com/company/106684116/",
    "https://www.facebook.com/profile.php?id=61573998452520",
  ],
};

export const WEBSITE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: "EquityMD",
  url: `${SITE_URL}/`,
  description:
    "Commercial real estate syndication marketplace for accredited investors and syndicators.",
  publisher: { "@id": `${SITE_URL}/#organization` },
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${SITE_URL}/find?q={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
};

export const TRUST_LINKS_HTML = `
<nav aria-label="Trust and company pages">
  <h2>Company and legal</h2>
  <ul>
    <li><a href="${SITE_URL}/about">About EquityMD</a></li>
    <li><a href="${SITE_URL}/contact">Contact</a></li>
    <li><a href="${SITE_URL}/legal/privacy">Privacy Policy</a></li>
    <li><a href="${SITE_URL}/legal/terms">Terms of Service</a></li>
    <li><a href="${SITE_URL}/sitemap.xml">Sitemap</a></li>
    <li><a href="${SITE_URL}/llms.txt">llms.txt</a></li>
  </ul>
</nav>`;

export const NOT_FOUND_HTML = `
<main>
  <h1>Page not found</h1>
  <p>The requested page does not exist on EquityMD.</p>
  <ul>
    <li><a href="${SITE_URL}/">Home</a></li>
    <li><a href="${SITE_URL}/about">About</a></li>
    <li><a href="${SITE_URL}/contact">Contact</a></li>
    <li><a href="${SITE_URL}/find">Find deals</a></li>
    <li><a href="${SITE_URL}/directory">Syndicator directory</a></li>
    <li><a href="${SITE_URL}/sitemap.xml">Sitemap</a></li>
    <li><a href="${SITE_URL}/llms.txt">llms.txt</a></li>
  </ul>
</main>`;

export const NOT_FOUND_MARKDOWN = `# Page not found

The requested page does not exist on EquityMD.

- [Home](${SITE_URL}/)
- [Sitemap](${SITE_URL}/sitemap.xml)
- [llms.txt](${SITE_URL}/llms.txt)
`;

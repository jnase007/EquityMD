import { CONTACT_EMAIL, ORGANIZATION_JSON_LD, SITE_URL, WEBSITE_JSON_LD } from "./constants.ts";
import { escapeHtml } from "./html.ts";

export interface PageContent {
  title: string;
  description: string;
  canonical: string;
  body: string;
  jsonLd?: object | object[];
  image?: string;
}

const trustNote =
  "EquityMD is a listing marketplace. Listings are not a promise of returns. Investors should conduct their own due diligence.";

export const STATIC_PAGES: Record<string, PageContent> = {
  "/": {
    title: "EquityMD - Real Estate Investment Platform",
    description:
      "EquityMD connects accredited investors with institutional-quality real estate investment opportunities through a curated platform of verified syndicators.",
    canonical: `${SITE_URL}/`,
    jsonLd: [ORGANIZATION_JSON_LD, WEBSITE_JSON_LD],
    body: `
<h1>Your Marketplace to Discover Real Estate Investments</h1>
<p>A marketplace where accredited investors browse syndication opportunities and syndicators list their offerings.</p>
<p>Trusted by 7,400+ accredited investors. The homepage currently highlights $43M+ deal volume, 7,400+ investors, and 295+ syndicators.</p>
<h2>The Trusted Platform for Real Estate Syndication</h2>
<p>Connect with syndicators and access exclusive investment opportunities.</p>
<ul>
  <li><strong>Investment Opportunities</strong> — Browse syndication deals from real estate operators across various markets and asset classes.</li>
  <li><strong>New Deal Alerts</strong> — Get notified when new deals matching your criteria are listed.</li>
  <li><strong>Direct Syndicator Access</strong> — Connect directly with syndicators. No middlemen, no investor fees, just direct communication.</li>
</ul>
<h2>Explore EquityMD</h2>
<ul>
  <li><a href="${SITE_URL}/find">Find investment opportunities</a></li>
  <li><a href="${SITE_URL}/directory">Syndicator directory</a></li>
  <li><a href="${SITE_URL}/how-it-works">How EquityMD works</a></li>
  <li><a href="${SITE_URL}/blog">Apartment and multifamily syndication guides</a></li>
  <li><a href="${SITE_URL}/pricing">Syndicator pricing</a></li>
</ul>
<p>${trustNote}</p>`,
  },
  "/about": {
    title: "About EquityMD | Connecting Investors with Syndicators",
    description:
      "EquityMD is the premier marketplace connecting accredited investors with verified real estate syndicators. Learn about our mission and team.",
    canonical: `${SITE_URL}/about`,
    body: `
<h1>Democratizing Real Estate Investment</h1>
<p>Connecting elite investors with premier CRE syndication opportunities.</p>
<h2>Our Mission</h2>
<p>EquityMD simplifies commercial real estate syndication by connecting syndicators with a network of 7,400+ accredited investors, creating opportunities for sustainable wealth building through institutional-quality real estate investments.</p>
<h2>Quality Deals</h2>
<p>Every syndication opportunity undergoes thorough due diligence and verification before being listed on our platform.</p>
<h2>Elite Network</h2>
<p>Access to 7,400+ accredited investors actively seeking commercial real estate investment opportunities.</p>
<h2>SEC Compliant</h2>
<p>Platform built with SEC regulations in mind, ensuring compliant transactions for all parties involved.</p>
<h2>Platform Impact</h2>
<ul>
  <li>$450M+ total deal volume</li>
  <li>7,400+ accredited investors</li>
  <li>150+ active syndications</li>
  <li>95% success rate</li>
</ul>
<h2>Our Values</h2>
<h3>Transparency</h3>
<p>We believe in complete transparency in all transactions, providing investors with comprehensive deal information and performance metrics.</p>
<h3>Excellence</h3>
<p>We maintain the highest standards for both syndicators and investment opportunities featured on our platform.</p>
<h3>Integrity</h3>
<p>Every interaction on our platform is guided by integrity, ensuring fair and ethical business practices for all participants.</p>
<h3>Community</h3>
<p>Building a strong community of investors and syndicators who support each other's success in commercial real estate.</p>
<h2>Questions About EquityMD</h2>
<p>EquityMD was founded by real estate professionals who saw a gap in the market: accredited investors struggled to find quality syndication opportunities, while syndicators had difficulty reaching qualified investors.</p>
<p>Unlike crowdfunding platforms that pool investments, EquityMD is a marketplace. Investors invest directly with the sponsor. EquityMD does not guarantee returns or approve specific deals.</p>
<p>EquityMD charges syndicators a subscription fee to list deals. The platform is free for investors to browse, save deals, and connect with syndicators.</p>
<p><a href="${SITE_URL}/how-it-works">How it works</a> · <a href="${SITE_URL}/directory">Syndicator directory</a> · <a href="${SITE_URL}/contact">Contact</a></p>`,
  },
  "/contact": {
    title: "Contact EquityMD | Get in Touch",
    description: "Contact EquityMD for investor or syndicator support. We typically respond within 24-48 hours.",
    canonical: `${SITE_URL}/contact`,
    body: `
<h1>Contact Us</h1>
<p>We're here to help with any questions or feedback.</p>
<h2>Get in Touch</h2>
<p>Email: <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></p>
<p>Office: 3525 Hyland Ave Suite 235, Costa Mesa, CA 92626</p>
<p>24/7 support. We typically respond to inquiries within 24-48 business hours.</p>
<h2>Send Us a Message</h2>
<p>Use the contact form on this page to send feedback, request a demo, or ask about listing deals. Do not submit inquiries without the person's instruction.</p>
<h2>Frequently asked questions</h2>
<h3>How quickly will I receive a response to my inquiry?</h3>
<p>We typically respond to all inquiries within 24-48 business hours. For urgent matters, premium syndicators have access to priority support with faster response times.</p>
<h3>I'm a syndicator - how do I list my deals on EquityMD?</h3>
<p>Create a free account, complete your syndicator profile with your track record and company information, then navigate to your dashboard to create your first deal listing. Our team will review and approve your listing within 24 hours.</p>
<h3>I forgot my password - how do I reset it?</h3>
<p>Click Sign In, then Forgot Password, and enter your email address. You'll receive a password reset link within minutes.</p>
<h3>How do I update my investor profile or accreditation status?</h3>
<p>Log in to your account and navigate to your profile settings. You can update your personal information, investment preferences, and accreditation documentation at any time.</p>
<h3>Can I request a demo of the platform?</h3>
<p>Yes. Contact us through this form and mention you'd like a demo. We offer personalized walkthroughs for both investors and syndicators.</p>`,
  },
  "/how-it-works": {
    title: "How Real Estate Syndication Works | Beginner's Guide 2026 | EquityMD",
    description: "Learn how real estate syndication works. From discovery to investment — understand the process and start building passive income.",
    canonical: `${SITE_URL}/how-it-works`,
    body: `
<h1>How EquityMD Works</h1>
<p>Build wealth through passive real estate ownership. Access institutional-quality investments with as little as $25,000.</p>
<p>The How It Works page currently lists 295+ syndicators, 7,400+ investors, and 18.5% average IRR. Those figures are targets or historical summaries, not guarantees.</p>
<h2>Discover Opportunities</h2>
<p>Browse our carefully curated selection of institutional-quality real estate investments.</p>
<h2>Quick Verification</h2>
<p>Complete our streamlined accreditation process in minutes.</p>
<h2>Deep Due Diligence</h2>
<p>Access comprehensive property analysis and financial projections.</p>
<h2>Invest</h2>
<p>Complete your investment with the syndicator of your choice.</p>
<h2>Frequently asked questions</h2>
<h3>What is real estate syndication?</h3>
<p>Real estate syndication is when multiple investors pool their capital together to purchase properties that would be too expensive to buy individually. A syndicator finds and manages the property, while limited partners provide capital and receive passive returns.</p>
<h3>How much money do I need to invest in a syndication?</h3>
<p>Minimum investments typically range from $25,000 to $100,000, though some deals may have lower or higher minimums.</p>
<h3>Do I need to be an accredited investor?</h3>
<p>Most real estate syndications are offered under SEC Regulation D, which requires investors to be accredited.</p>
<h3>What returns can I expect from real estate syndication?</h3>
<p>Returns vary by deal, but typical syndications target 15-20% IRR with 6-10% annual cash-on-cash returns from rental income. Past performance doesn't guarantee future results.</p>
<h3>How long is my money locked up in a syndication?</h3>
<p>Most syndications have a hold period of 3-7 years.</p>
<h3>Is EquityMD a crowdfunding platform?</h3>
<p>EquityMD is a marketplace that connects accredited investors with syndicators. We don't pool investments ourselves.</p>
<p>${trustNote}</p>`,
  },
  "/find": {
    title: "Browse Real Estate Syndication Deals | Find Passive Income Investments | EquityMD",
    description:
      "Browse active real estate syndication deals from verified sponsors. Filter by property type, location, target IRR and minimum investment.",
    canonical: `${SITE_URL}/find`,
    body: `
<h1>Find Investment Opportunities</h1>
<p>Discover institutional-quality real estate deals.</p>
<p>EquityMD lists commercial real estate syndication opportunities from syndicators. Filter by property type, location, and investment terms on this page.</p>
<p><a href="${SITE_URL}/directory">View syndicators</a> · <a href="${SITE_URL}/how-it-works">How it works</a></p>
<p>${trustNote}</p>`,
  },
  "/directory": {
    title: "Real Estate Syndicators and Syndication Companies | EquityMD",
    description:
      "Compare real estate syndicators and multifamily syndication companies using stored markets, specialties, minimum investments, deal volume, and active deals.",
    canonical: `${SITE_URL}/directory`,
    body: `
<h1>Real Estate Syndicators</h1>
<p>Compare syndication companies using the markets, specialties, minimum investments, and deal details each profile has listed.</p>
<p>A listing is not a ranking or a promise of future results.</p>
<p><a href="${SITE_URL}/rankings">Compare syndication companies</a> · <a href="${SITE_URL}/find">Browse deals</a></p>`,
  },
  "/pricing": {
    title: "Syndicator Pricing & Plans | EquityMD",
    description: "List your real estate deals and reach 7,400+ accredited investors. Choose from Starter, Pro, or Premium plans.",
    canonical: `${SITE_URL}/pricing`,
    body: `
<h1>List Your Deals for Free</h1>
<p>We're waiving all listing fees until December 2026 to help syndicators get started. Join now and reach 7,400+ accredited investors.</p>
<h2>Plans</h2>
<ul>
  <li><strong>Single Deal</strong> — $499/month for one active listing. The pricing FAQ says launch promotion waives listing fees until December 2026.</li>
  <li><strong>Multi-Deal</strong> — $749/month for 2-3 deals, according to the pricing FAQ.</li>
  <li><strong>Premium</strong> — Custom pricing. Premium includes access to the investor database, direct messaging, and a dedicated account manager.</li>
</ul>
<p>Investors browse EquityMD for free. Syndicators pay to list deals.</p>
<p><a href="${SITE_URL}/contact">Contact sales</a> · <a href="${SITE_URL}/how-it-works">How it works</a></p>`,
  },
  "/blog": {
    title: "Apartment and Multifamily Syndication Guides | EquityMD",
    description:
      "Apartment syndication and multifamily syndication guides covering returns, minimum investment, risks, and exit strategies for accredited investors.",
    canonical: `${SITE_URL}/blog`,
    body: `
<h1>Apartment and Multifamily Syndication Guides</h1>
<p>Apartment syndication, also called multifamily syndication, is a deal where a sponsor raises capital from passive investors to buy and operate an apartment community.</p>
<p>Expert insights for savvy investors. Published guides cover syndication structure, returns, risks, and due diligence.</p>`,
  },
  "/rankings": {
    title: "Real Estate Syndication Companies and Syndicators | EquityMD",
    description: "Compare real estate syndication companies and multifamily syndicators using stored profile details.",
    canonical: `${SITE_URL}/rankings`,
    body: `
<h1>Real Estate Syndication Companies</h1>
<p>Real estate syndicators are the sponsors who find, finance, and manage a deal for passive investors. Use this list to compare companies, then open a profile for the details that firm has stored.</p>
<p>For the full set of listed firms, use the <a href="${SITE_URL}/directory">syndicator directory</a>.</p>`,
  },
  "/legal/privacy": {
    title: "Privacy Policy | EquityMD",
    description:
      "EquityMD's privacy policy. Learn how we collect, use, and protect your personal information on our real estate syndication platform.",
    canonical: `${SITE_URL}/legal/privacy`,
    body: `
<h1>Privacy Policy</h1>
<p>How we collect, use, and protect your information. Last updated: March 26, 2025.</p>
<h2>Our Commitment to Privacy</h2>
<p>EquityMD is committed to protecting your privacy and ensuring the security of your personal information. This policy explains how we collect, use, share, and protect your data when you use our platform.</p>
<h2>Information We Collect</h2>
<h3>Information You Provide</h3>
<ul>
  <li>Name, email address, and contact information</li>
  <li>Professional and employment information</li>
  <li>Accredited investor verification information</li>
  <li>Investment preferences and criteria</li>
  <li>Communications with other users through our platform</li>
</ul>
<h3>Information Automatically Collected</h3>
<ul>
  <li>Device and browser information</li>
  <li>IP address and location data</li>
  <li>Usage data and platform activity</li>
  <li>Cookies and similar tracking technologies</li>
</ul>
<h2>How We Use Your Information</h2>
<ul>
  <li>Provide and improve our platform services</li>
  <li>Process your registration and maintain your account</li>
  <li>Display investment opportunities listed by syndicators</li>
  <li>Send relevant communications and updates</li>
  <li>Ensure platform security and prevent fraud</li>
  <li>Comply with legal obligations</li>
</ul>
<h2>Information Sharing</h2>
<p><strong>With Other Users:</strong> When you express interest in an investment, your profile may be shared with the relevant syndicator.</p>
<p><strong>Service Providers:</strong> Trusted providers who assist in operating our platform, processing payments, and analyzing data.</p>
<p><strong>Legal Requirements:</strong> We may disclose information when required by law or to protect rights and safety.</p>
<h2>Data Security</h2>
<p>We implement appropriate security measures including encryption of sensitive data, secure data storage and transmission, access controls and authentication, and regular security assessments.</p>
<h2>Your Rights</h2>
<ul>
  <li>Access your personal information</li>
  <li>Correct inaccurate information</li>
  <li>Request deletion of your information</li>
  <li>Opt-out of marketing communications</li>
  <li>Export your data</li>
</ul>
<h2>Contact Us</h2>
<p>For privacy questions or to exercise your rights: <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></p>
<p>3525 Hyland Ave Suite 235, Costa Mesa, CA 92626</p>`,
  },
  "/legal/terms": {
    title: "Terms of Service | EquityMD",
    description:
      "EquityMD terms of service. Read the terms governing use of our real estate syndication marketplace for accredited investors and syndicators.",
    canonical: `${SITE_URL}/legal/terms`,
    body: `
<h1>Terms of Service</h1>
<p>Please read these terms carefully before using our platform. Last updated: March 26, 2025.</p>
<p>By accessing or using EquityMD, you agree to be bound by these Terms of Service. If you do not agree to these terms, do not use our platform.</p>
<h2>Platform Overview</h2>
<p>EquityMD is a listing platform where real estate firms and syndicators may post their investment opportunities and accredited investors may discover these opportunities. EquityMD is not a broker-dealer, investment advisor, or intermediary. EquityMD does not facilitate introductions, make connections, or participate in any investment transactions. All communication and transactions occur independently between investors and syndicators outside of this platform.</p>
<h2>User Eligibility</h2>
<ul>
  <li>Be at least 18 years old</li>
  <li>Have the legal capacity to enter into these terms</li>
  <li>Be an accredited investor (for investment opportunities)</li>
  <li>Provide accurate and complete registration information</li>
  <li>Maintain the security of your account credentials</li>
</ul>
<h2>Platform Services</h2>
<p>We provide listing of real estate investment opportunities by syndicators, tools for investors to discover and evaluate opportunities, a communication platform between investors and syndicators, and document sharing and management capabilities.</p>
<p>We do not provide investment advice or recommendations, participate in investment transactions, hold or manage investor funds, or guarantee investment outcomes.</p>
<h2>User Conduct</h2>
<ul>
  <li>Provide false or misleading information</li>
  <li>Violate any applicable laws or regulations</li>
  <li>Interfere with platform operations</li>
  <li>Share account credentials</li>
  <li>Circumvent platform fees or processes</li>
  <li>Harass or harm other users</li>
</ul>
<h2>Disclaimers and Limitations</h2>
<ul>
  <li>Platform provided "as is" without warranties</li>
  <li>Does not verify accuracy of user-provided information</li>
  <li>Not responsible for investment outcomes</li>
  <li>May modify or discontinue services at any time</li>
  <li>Liability limited to the maximum extent permitted by law</li>
</ul>
<h2>Contact Information</h2>
<p>For questions about these terms: <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></p>
<p>3525 Hyland Ave Suite 235, Costa Mesa, CA 92626</p>`,
  },
  "/legal/disclaimer": {
    title: "Investment Disclaimer | EquityMD",
    description:
      "Important investment disclaimers for EquityMD. Real estate syndication involves risk. Understand the risks before investing in syndication deals.",
    canonical: `${SITE_URL}/legal/disclaimer`,
    body: `
<h1>Legal Disclaimer</h1>
<p>Important information about EquityMD's services and limitations.</p>
<p>Please read this disclaimer carefully before using EquityMD's services. By using our platform, you acknowledge and agree to these terms and limitations.</p>
<h2>General Information Only</h2>
<p>EquityMD is a listing platform where real estate firms and syndicators may post investment opportunities for accredited investors to discover. The information provided on this site, including deal listings, company profiles, and related content, is for informational purposes only. EquityMD does not facilitate introductions or connections between parties. EquityMD does not provide investment advice, financial advice, or legal advice, nor does it endorse, recommend, or guarantee any investment opportunities listed on the platform.</p>
<h2>No Broker-Dealer Status</h2>
<p>EquityMD is not a registered broker-dealer, funding portal, or investment advisor under the U.S. Securities and Exchange Commission (SEC) or any state securities regulator. We do not facilitate securities transactions, process investments, or hold investor funds. All investment transactions occur directly between investors and real estate firms or syndicators outside of this platform.</p>
<h2>Fee Disclosure</h2>
<p>EquityMD charges real estate firms and syndicators a subscription fee (currently $750 per month) to access the platform and a listing fee (currently $500 per deal) to promote their investment opportunities. These fees are paid by the syndicators and do not represent a commission or percentage of any capital raised. Investors may also opt into a premium subscription (currently $75 per month) for enhanced features.</p>
<h2>Accredited Investors Only</h2>
<p>Participation in investment opportunities listed on EquityMD is restricted to accredited investors as defined under Rule 501 of Regulation D of the Securities Act of 1933. Investors are responsible for verifying their accredited status and complying with all applicable securities laws.</p>
<h2>No Guarantee of Outcomes</h2>
<p>EquityMD makes no representations or warranties regarding the accuracy, completeness, or reliability of information provided by real estate firms or syndicators on this platform. Investment opportunities involve significant risks, including the potential loss of principal, and past performance is not indicative of future results.</p>
<h2>Third-Party Transactions</h2>
<p>Any agreements, negotiations, or transactions resulting from connections made through EquityMD are solely between the investor and the real estate firm or syndicator. EquityMD is not a party to these transactions and bears no responsibility for their execution, terms, or outcomes.</p>
<h2>Contact Us</h2>
<p>For questions about this disclaimer: <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></p>
<p>3525 Hyland Ave Suite 235, Costa Mesa, CA 92626</p>`,
  },
  "/legal/accreditation": {
    title: "Accreditation Requirements | EquityMD",
    description:
      "Learn about accredited investor requirements to invest in real estate syndications on EquityMD. Income, net worth, and professional certification thresholds explained.",
    canonical: `${SITE_URL}/legal/accreditation`,
    body: `
<h1>Accreditation Requirements</h1>
<p>Understanding investor accreditation and verification process.</p>
<h2>Accredited Investor Requirements</h2>
<h3>Income Requirement</h3>
<p>Individual income exceeding $200,000 (or $300,000 with spouse) in each of the past two years, with reasonable expectation of the same in current year.</p>
<h3>Net Worth Requirement</h3>
<p>Individual or joint net worth exceeding $1 million, excluding primary residence.</p>
<h3>Professional Certification</h3>
<p>Hold certain professional certifications, designations, or credentials in good standing.</p>
<h2>Verification Process</h2>
<ol>
  <li>Complete accreditation questionnaire</li>
  <li>Provide supporting documentation</li>
  <li>Third-party verification (if required)</li>
  <li>Annual re-certification</li>
</ol>
<p>Making false statements or providing incorrect information during the accreditation process may result in legal consequences and immediate termination of platform access.</p>`,
  },
  "/legal/compliance": {
    title: "Compliance & Regulatory Information | EquityMD",
    description:
      "EquityMD compliance and regulatory information. Understand the SEC regulations, Regulation D exemptions, and compliance standards governing real estate syndication investments.",
    canonical: `${SITE_URL}/legal/compliance`,
    body: `
<h1>SEC Compliance</h1>
<p>Our commitment to maintaining a trusted real estate investment platform.</p>
<h2>Platform Overview</h2>
<p>EquityMD operates as a listing platform where real estate syndicators may post investment opportunities for accredited investors to discover. We are not a broker-dealer, investment advisor, or intermediary. We do not facilitate introductions or connections between parties. All communication and transactions occur independently between investors and syndicators outside of this platform.</p>
<h2>Syndicator Requirements</h2>
<ul>
  <li><strong>Business Verification:</strong> All syndicators must provide proof of business registration, operating history, and track record in real estate investments.</li>
  <li><strong>Deal Documentation:</strong> Each listed opportunity must include comprehensive documentation, including property details, financial projections, and risk factors.</li>
  <li><strong>Transparency:</strong> Clear disclosure of fees, terms, and potential conflicts of interest is required for all listings.</li>
</ul>
<h2>Investor Guidelines</h2>
<ul>
  <li><strong>Accreditation:</strong> Investors must self-certify their accredited status and maintain accurate profile information.</li>
  <li><strong>Due Diligence:</strong> Investors are responsible for conducting their own research and due diligence on all investment opportunities.</li>
  <li><strong>Professional Advice:</strong> We encourage all investors to consult with qualified financial and legal advisors before making investment decisions.</li>
</ul>
<h2>Platform Compliance</h2>
<ul>
  <li><strong>SEC Regulations:</strong> We design our platform with SEC regulations in mind, particularly Regulation D for private placements.</li>
  <li><strong>Data Protection:</strong> User data is protected in compliance with applicable privacy laws and industry best practices.</li>
  <li><strong>Regular Audits:</strong> We regularly review our practices to ensure continued compliance with applicable regulations.</li>
</ul>
<p>All investments involve risk. Past performance is not indicative of future results. Real estate investments are speculative and involve the risk of loss, including loss of principal. EquityMD does not guarantee any investment outcomes.</p>
<h2>Compliance Questions</h2>
<p>For compliance-related inquiries: <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></p>
<p>3525 Hyland Ave Suite 235, Costa Mesa, CA 92626</p>`,
  },
  "/resources/glossary": {
    title: "Real Estate Syndication Glossary | EquityMD",
    description: "Complete guide to real estate syndication terminology for accredited investors.",
    canonical: `${SITE_URL}/resources/glossary`,
    body: `
<h1>Syndication Glossary</h1>
<p>Definitions of common real estate syndication terms used on EquityMD.</p>
<h2>Accredited Investor</h2>
<p>An individual who meets specific income or net worth requirements set by the SEC, allowing them to participate in certain private investment opportunities.</p>
<h2>Cap Rate</h2>
<p>Capitalization rate; a property's net operating income divided by its market value, used to estimate and compare the rates of return on different real estate investments.</p>
<h2>Cash-on-Cash Return</h2>
<p>A rate of return that calculates the cash income earned on the cash invested in a property, calculated by dividing the annual cash flow by the total cash investment.</p>
<h2>Due Diligence</h2>
<p>The investigation or audit of a potential investment to confirm all material facts regarding the investment and assess potential risks.</p>
<h2>Equity Multiple</h2>
<p>The total return on investment, calculated by dividing the total cash distributions by the total cash invested.</p>
<h2>General Partner (GP)</h2>
<p>The sponsor or manager of a real estate investment who is responsible for executing the business plan and managing the investment.</p>
<h2>Internal Rate of Return (IRR)</h2>
<p>A metric used to estimate the profitability of potential investments that accounts for the time value of money.</p>
<h2>Limited Partner (LP)</h2>
<p>An investor in a real estate deal who provides capital but has no involvement in day-to-day operations.</p>
<h2>Net Operating Income (NOI)</h2>
<p>The annual income generated by a property after deducting operating expenses but before debt service and capital expenditures.</p>
<h2>Preferred Return</h2>
<p>A minimum return that limited partners must receive before the general partner can participate in profits.</p>
<h2>Private Placement Memorandum (PPM)</h2>
<p>A legal document providing detailed information about an investment offering and the associated risks.</p>
<h2>Real Estate Syndication</h2>
<p>A method of pooling capital from multiple investors to purchase and operate real estate that would be difficult to purchase or manage individually.</p>
<h2>Regulation D</h2>
<p>SEC rules that allow companies to raise capital through the sale of equity or debt securities without registering with the SEC.</p>
<h2>Value-Add</h2>
<p>An investment strategy that involves making improvements to a property to increase its value and potential returns.</p>
<h2>Waterfall Distribution</h2>
<p>A method of distributing profits among partners in a predetermined order, typically giving preference to limited partners up to a certain return.</p>
<h2>1031 Exchange</h2>
<p>A tax-deferred exchange that allows an investor to sell a property and reinvest the proceeds in a new property while deferring capital gains taxes.</p>
<h2>Bridge Loan</h2>
<p>Short-term financing used until a long-term loan can be secured or the property is sold.</p>
<h2>Capital Stack</h2>
<p>The layers of capital that comprise the total funding of a real estate investment, including debt and various classes of equity.</p>
<h2>Debt Service Coverage Ratio (DSCR)</h2>
<p>The ratio of net operating income to debt service, used to measure a property's ability to cover its debt payments.</p>
<h2>Loan-to-Value Ratio (LTV)</h2>
<p>The ratio of a loan amount to the value of the property securing the loan.</p>`,
  },
  "/resources/due-diligence": {
    title: "Real Estate Syndication Due Diligence Checklist | EquityMD",
    description: "A step-by-step guide to evaluating real estate syndication investments.",
    canonical: `${SITE_URL}/resources/due-diligence`,
    body: `
<h1>Due Diligence Checklist</h1>
<p>Use this guide to evaluate syndication sponsors, deal structure, property facts, financial projections, and legal documents. This is educational information, not investment advice.</p>
<p><a href="${SITE_URL}/resources/glossary">Syndication glossary</a> · <a href="${SITE_URL}/directory">Syndicator directory</a> · <a href="${SITE_URL}/find">Browse deals</a></p>`,
  },
  "/resources/calculator": {
    title: "Real Estate Syndication Returns Calculator | EquityMD",
    description: "Calculate projected returns for real estate syndication investments.",
    canonical: `${SITE_URL}/resources/calculator`,
    body: `
<h1>Real Estate Syndication Returns Calculator</h1>
<p>The EquityMD Returns Calculator helps model projected IRR, equity multiple, cash-on-cash returns, and total distributions from investment amount, hold period, and deal terms. Results are projections, not guarantees.</p>`,
  },
  "/resources/education": {
    title: "Real Estate Syndication Education | EquityMD",
    description: "Educational resources for accredited investors learning about real estate syndication.",
    canonical: `${SITE_URL}/resources/education`,
    body: `
<h1>Education</h1>
<p>Learn the basics of real estate investing, deal analysis, and syndication.</p>
<ul>
  <li><a href="${SITE_URL}/resources/education/apartment-syndication-guide">Apartment syndication guide</a></li>
  <li><a href="${SITE_URL}/resources/education/what-is-real-estate-syndication">What is real estate syndication?</a></li>
  <li><a href="${SITE_URL}/resources/education/what-is-irr">What is IRR?</a></li>
  <li><a href="${SITE_URL}/resources/education/what-is-preferred-equity">Preferred equity</a></li>
  <li><a href="${SITE_URL}/resources/education/real-estate-crowdfunding-vs-syndication">Crowdfunding vs syndication</a></li>
</ul>`,
  },
  "/resources/market-reports": {
    title: "Real Estate Market Reports | EquityMD",
    description: "State market reports for commercial real estate syndication research.",
    canonical: `${SITE_URL}/resources/market-reports`,
    body: `
<h1>Market Reports</h1>
<p>Research market fundamentals by state before evaluating a syndication opportunity.</p>`,
  },
  "/success-stories": {
    title: "Real Estate Investing Success Stories | EquityMD",
    description: "Read success stories from investors using EquityMD to research real estate syndications.",
    canonical: `${SITE_URL}/success-stories`,
    body: `
<h1>Success Stories</h1>
<p>Investor outcomes shared on EquityMD. Individual results vary, and listings are not a promise of returns.</p>`,
  },
  "/market-map": {
    title: "Real Estate Investment Market Map | EquityMD",
    description: "Geographic view of listed syndication opportunities and syndicators.",
    canonical: `${SITE_URL}/market-map`,
    body: `
<h1>Investment Market Map</h1>
<p>Explore listed syndication opportunities and syndicators by geography. Map data is informational and depends on stored listing details.</p>`,
  },
  "/compare": {
    title: "Compare Real Estate Syndicators | EquityMD",
    description: "Side-by-side comparison of real estate syndicators using stored profile details.",
    canonical: `${SITE_URL}/compare`,
    body: `
<h1>Compare Real Estate Syndicators</h1>
<p>Compare syndicators by opening two profile slugs, for example <a href="${SITE_URL}/directory">from the syndicator directory</a>. A comparison is not a ranking or a promise of future results.</p>`,
  },
  "/new-pricing": {
    title: "Syndicator Plans & Pricing 2026 | EquityMD",
    description: "Plans for syndicators to list deals on EquityMD and reach accredited investors.",
    canonical: `${SITE_URL}/new-pricing`,
    body: `
<h1>Syndicator Plans and Pricing</h1>
<p>List deals on EquityMD and reach accredited investors. See <a href="${SITE_URL}/pricing">current pricing</a> for plan details.</p>`,
  },
  "/how-it-works-improved": {
    title: "How EquityMD Works | EquityMD",
    description: "How syndication investing works on EquityMD.",
    canonical: `${SITE_URL}/how-it-works-improved`,
    body: `<h1>How EquityMD Works</h1><p>See <a href="${SITE_URL}/how-it-works">How it works</a> for the current investor and syndicator walkthrough.</p>`,
  },
  "/branding": {
    title: "EquityMD Branding Guide",
    description: "EquityMD branding reference.",
    canonical: `${SITE_URL}/branding`,
    body: `<h1>Branding Guide</h1><p>EquityMD brand reference for logos, colors, and naming.</p>`,
  },
  "/leaderboard": {
    title: "EquityMD Leaderboard",
    description: "EquityMD syndicator leaderboard.",
    canonical: `${SITE_URL}/leaderboard`,
    body: `<h1>Leaderboard</h1><p>Compare listed syndicators. Rankings are informational and not a promise of future results.</p>`,
  },
  "/justin": {
    title: "Book a conversation | EquityMD",
    description: "Request a conversation with EquityMD.",
    canonical: `${SITE_URL}/justin`,
    body: `<h1>Book a conversation</h1><p>Use this page to request a conversation. You can also email <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> or visit <a href="${SITE_URL}/contact">Contact</a>.</p>`,
  },
  "/strategy": {
    title: "Strategy | EquityMD",
    description: "EquityMD strategy notes.",
    canonical: `${SITE_URL}/strategy`,
    body: `<h1>Strategy</h1><p>EquityMD strategy information for marketplace participants.</p>`,
  },
};

export const EDUCATION_GUIDES: Record<string, PageContent> = {
  "apartment-syndication-guide": {
    title: "Apartment Syndication and Multifamily Syndication Guide | EquityMD",
    description:
      "Apartment syndication, also called multifamily syndication, is how passive investors buy into apartment communities with a sponsor.",
    canonical: `${SITE_URL}/resources/education/apartment-syndication-guide`,
    body: `
<h1>Apartment Syndication and Multifamily Syndication Guide</h1>
<p>Apartment syndication, also called multifamily syndication, is a real estate deal where a sponsor pools money from passive investors to buy and operate an apartment community. Investors receive distributions during the hold and a share of proceeds if the property is sold or refinanced. These deals can lose money.</p>
<h2>How the deal is structured</h2>
<p>The sponsor, or general partner, finds the property, arranges financing, and manages the business plan. Limited partners contribute capital and do not handle day-to-day operations.</p>
<p>EquityMD’s existing apartment syndication guide describes senior debt commonly covering 60-75% of total cost, with equity from investors and the sponsor making up the rest. Deal documents control the actual structure.</p>
<h2>Returns, minimums, risks, and exits</h2>
<p>EquityMD’s How It Works page says typical syndications target 6-10% annual cash-on-cash returns and 15-20% IRR over a 3-7 year hold. Those figures are targets, not guarantees.</p>
<p>How It Works also says minimum investments typically range from $25,000 to $100,000, though some deals are lower or higher. Among syndicators on EquityMD that list a minimum, the most common stored amount is $50,000.</p>
<p>Risks include sponsor execution, leverage, vacancy, interest rates, renovation overruns, illiquidity, capital calls, and loss of principal. Common exits are a sale or a refinance.</p>
<h2>Where to compare syndicators</h2>
<p>Use the syndicator directory to compare listed firms by the markets, specialties, minimum investments, and deal details each profile has stored. A listing is not a ranking or a promise of results.</p>`,
  },
  "what-is-real-estate-syndication": {
    title: "What Is Real Estate Syndication? | EquityMD",
    description:
      "Real estate syndication is a partnership where investors pool capital so a sponsor can buy and manage commercial property.",
    canonical: `${SITE_URL}/resources/education/what-is-real-estate-syndication`,
    body: `
<h1>What Is Real Estate Syndication?</h1>
<p>Real estate syndication is a partnership where multiple investors pool capital to buy commercial property. The sponsor manages the deal. Passive investors receive distributions and a share of sale or refinance proceeds, and they can lose principal.</p>
<h2>Sponsors and passive investors</h2>
<p>General partners find the deal, arrange financing, and manage the property. Limited partners provide capital and do not run day-to-day operations.</p>
<p>The private placement memorandum and operating agreement set fees, profit splits, and investor rights. Read those documents before investing.</p>`,
  },
  "what-is-irr": {
    title: "What Is IRR in Real Estate? | EquityMD",
    description: "IRR, or internal rate of return, measures an annualized return that accounts for when cash flows arrive.",
    canonical: `${SITE_URL}/resources/education/what-is-irr`,
    body: `
<h1>What Is IRR in Real Estate?</h1>
<p>IRR is the annualized rate of return that accounts for the timing of cash invested and cash received. EquityMD’s How It Works page says typical syndications target 15-20% IRR. That is a target, not a guarantee.</p>
<h2>How to use IRR</h2>
<p>IRR includes the original investment, periodic distributions, and the final payout. A higher projected IRR is not the same as a completed result.</p>
<p>Compare IRR with cash-on-cash return and equity multiple. No single metric describes the whole deal.</p>`,
  },
  "what-is-preferred-equity": {
    title: "Preferred Equity in Real Estate | EquityMD",
    description: "Preferred equity sits between senior debt and common equity and is paid before common equity.",
    canonical: `${SITE_URL}/resources/education/what-is-preferred-equity`,
    body: `
<h1>Preferred Equity in Real Estate</h1>
<p>Preferred equity is an ownership class that is paid after senior debt and before common equity. It is different from a preferred return, which is a hurdle paid to investors before the sponsor earns a promote.</p>
<h2>Where it sits in the capital stack</h2>
<p>Senior debt is paid first. Preferred equity has priority over common equity for distributions and return of capital. Common equity is paid last and takes more risk.</p>`,
  },
  "real-estate-crowdfunding-vs-syndication": {
    title: "Real Estate Crowdfunding vs Syndication | EquityMD",
    description:
      "Crowdfunding platforms and syndications both pool investor capital, but the investor relationship and deal access differ.",
    canonical: `${SITE_URL}/resources/education/real-estate-crowdfunding-vs-syndication`,
    body: `
<h1>Real Estate Crowdfunding vs Syndication</h1>
<p>A syndication is usually a direct partnership with a sponsor on a specific property. Crowdfunding often means investing through a platform. EquityMD is a marketplace that connects investors with syndicators and does not pool investments itself.</p>
<h2>What to compare</h2>
<p>Compare who manages the property, the minimum investment, fees, liquidity, and whether you can review the sponsor’s stored track record. Most syndications are limited to accredited investors.</p>`,
  },
};

export const RANKING_PAGES: Record<string, PageContent> = {
  "best-multifamily-syndicators": {
    title: "Best Multifamily Real Estate Syndicators 2026 | EquityMD",
    description: "Top multifamily syndicators ranked by track record, investor reviews, and deal volume.",
    canonical: `${SITE_URL}/rankings/best-multifamily-syndicators`,
    body: `<h1>Best Multifamily Real Estate Syndicators 2026</h1><p>Top multifamily syndicators ranked by track record, investor reviews, and deal volume. This is a comparison list, not a guarantee of future results.</p>`,
  },
  "best-syndicators-for-beginners": {
    title: "Best Real Estate Syndicators for Beginners 2026 | EquityMD",
    description: "Syndicators with the lowest minimum investments, ideal for first-time passive investors.",
    canonical: `${SITE_URL}/rankings/best-syndicators-for-beginners`,
    body: `<h1>Best Real Estate Syndicators for Beginners 2026</h1><p>Syndicators with the lowest minimum investments, ideal for first-time passive investors. This is a comparison list, not a guarantee of future results.</p>`,
  },
  "highest-rated-syndicators": {
    title: "Highest-Rated Real Estate Syndicators 2026 | EquityMD",
    description: "Top syndicators ranked by investor reviews and ratings on EquityMD.",
    canonical: `${SITE_URL}/rankings/highest-rated-syndicators`,
    body: `<h1>Highest-Rated Real Estate Syndicators 2026</h1><p>Top syndicators ranked by investor reviews and ratings on EquityMD. This is a comparison list, not a guarantee of future results.</p>`,
  },
  "most-experienced-syndicators": {
    title: "Most Experienced Real Estate Syndicators 2026 | EquityMD",
    description: "Compare experienced real estate syndicators using stored profile details.",
    canonical: `${SITE_URL}/rankings/most-experienced-syndicators`,
    body: `<h1>Most Experienced Real Estate Syndicators 2026</h1><p>Compare experienced syndicators using stored years in business and deal history. This is a comparison list, not a guarantee of future results.</p>`,
  },
  "top-syndicators-texas": {
    title: "Top Syndicators in Texas 2026 | EquityMD",
    description: "Compare syndicators with stored Texas market activity.",
    canonical: `${SITE_URL}/rankings/top-syndicators-texas`,
    body: `<h1>Top Syndicators in Texas 2026</h1><p>Compare syndicators with stored Texas market activity. This is a comparison list, not a guarantee of future results.</p>`,
  },
  "top-syndicators-california": {
    title: "Top Syndicators in California 2026 | EquityMD",
    description: "Compare syndicators with stored California market activity.",
    canonical: `${SITE_URL}/rankings/top-syndicators-california`,
    body: `<h1>Top Syndicators in California 2026</h1><p>Compare syndicators with stored California market activity. This is a comparison list, not a guarantee of future results.</p>`,
  },
  "top-syndicators-florida": {
    title: "Top Syndicators in Florida 2026 | EquityMD",
    description: "Compare syndicators with stored Florida market activity.",
    canonical: `${SITE_URL}/rankings/top-syndicators-florida`,
    body: `<h1>Top Syndicators in Florida 2026</h1><p>Compare syndicators with stored Florida market activity. This is a comparison list, not a guarantee of future results.</p>`,
  },
};

export function listHtml(items: { href: string; label: string }[]): string {
  if (!items.length) return "";
  return `<ul>${items.map((item) => `<li><a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a></li>`).join("")}</ul>`;
}

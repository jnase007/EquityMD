import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { Navbar } from '../../components/Navbar';
import { Footer } from '../../components/Footer';
import { SEO } from '../../components/SEO';
import { NotFound } from '../NotFound';

type Guide = {
  title: string;
  description: string;
  answer: string;
  sections: { heading: string; body: string[] }[];
};

const GUIDES: Record<string, Guide> = {
  'apartment-syndication-guide': {
    title: 'Apartment Syndication and Multifamily Syndication Guide',
    description: 'Apartment syndication, also called multifamily syndication, is how passive investors buy into apartment communities with a sponsor.',
    answer: 'Apartment syndication, also called multifamily syndication, is a real estate deal where a sponsor pools money from passive investors to buy and operate an apartment community. Investors receive distributions during the hold and a share of proceeds if the property is sold or refinanced. These deals can lose money.',
    sections: [
      {
        heading: 'How the deal is structured',
        body: [
          'The sponsor, or general partner, finds the property, arranges financing, and manages the business plan. Limited partners contribute capital and do not handle day-to-day operations.',
          'EquityMD’s existing apartment syndication guide describes senior debt commonly covering 60-75% of total cost, with equity from investors and the sponsor making up the rest. Deal documents control the actual structure.',
        ],
      },
      {
        heading: 'Returns, minimums, risks, and exits',
        body: [
          'EquityMD’s How It Works page says typical syndications target 6-10% annual cash-on-cash returns and 15-20% IRR over a 3-7 year hold. Those figures are targets, not guarantees.',
          'How It Works also says minimum investments typically range from $25,000 to $100,000, though some deals are lower or higher. Among syndicators on EquityMD that list a minimum, the most common stored amount is $50,000.',
          'Risks include sponsor execution, leverage, vacancy, interest rates, renovation overruns, illiquidity, capital calls, and loss of principal. Common exits are a sale or a refinance.',
        ],
      },
      {
        heading: 'Where to compare syndicators',
        body: [
          'Use the syndicator directory to compare listed firms by the markets, specialties, minimum investments, and deal details each profile has stored. A listing is not a ranking or a promise of results.',
        ],
      },
    ],
  },
  'what-is-real-estate-syndication': {
    title: 'What Is Real Estate Syndication?',
    description: 'Real estate syndication is a partnership where investors pool capital so a sponsor can buy and manage commercial property.',
    answer: 'Real estate syndication is a partnership where multiple investors pool capital to buy commercial property. The sponsor manages the deal. Passive investors receive distributions and a share of sale or refinance proceeds, and they can lose principal.',
    sections: [
      {
        heading: 'Sponsors and passive investors',
        body: [
          'General partners find the deal, arrange financing, and manage the property. Limited partners provide capital and do not run day-to-day operations.',
          'The private placement memorandum and operating agreement set fees, profit splits, and investor rights. Read those documents before investing.',
        ],
      },
    ],
  },
  'what-is-irr': {
    title: 'What Is IRR in Real Estate?',
    description: 'IRR, or internal rate of return, measures an annualized return that accounts for when cash flows arrive.',
    answer: 'IRR is the annualized rate of return that accounts for the timing of cash invested and cash received. EquityMD’s How It Works page says typical syndications target 15-20% IRR. That is a target, not a guarantee.',
    sections: [
      {
        heading: 'How to use IRR',
        body: [
          'IRR includes the original investment, periodic distributions, and the final payout. A higher projected IRR is not the same as a completed result.',
          'Compare IRR with cash-on-cash return and equity multiple. No single metric describes the whole deal.',
        ],
      },
    ],
  },
  'what-is-preferred-equity': {
    title: 'Preferred Equity in Real Estate',
    description: 'Preferred equity sits between senior debt and common equity and is paid before common equity.',
    answer: 'Preferred equity is an ownership class that is paid after senior debt and before common equity. It is different from a preferred return, which is a hurdle paid to investors before the sponsor earns a promote.',
    sections: [
      {
        heading: 'Where it sits in the capital stack',
        body: [
          'Senior debt is paid first. Preferred equity has priority over common equity for distributions and return of capital. Common equity is paid last and takes more risk.',
        ],
      },
    ],
  },
  'real-estate-crowdfunding-vs-syndication': {
    title: 'Real Estate Crowdfunding vs Syndication',
    description: 'Crowdfunding platforms and syndications both pool investor capital, but the investor relationship and deal access differ.',
    answer: 'A syndication is usually a direct partnership with a sponsor on a specific property. Crowdfunding often means investing through a platform. EquityMD is a marketplace that connects investors with syndicators and does not pool investments itself.',
    sections: [
      {
        heading: 'What to compare',
        body: [
          'Compare who manages the property, the minimum investment, fees, liquidity, and whether you can review the sponsor’s stored track record. Most syndications are limited to accredited investors.',
        ],
      },
    ],
  },
};

export function EducationGuide() {
  const { guide } = useParams<{ guide: string }>();
  const article = guide ? GUIDES[guide] : undefined;
  if (!article || !guide) return <NotFound />;

  return (
    <div className="min-h-screen bg-slate-50">
      <SEO
        title={`${article.title} | EquityMD`}
        description={article.description}
        canonical={`https://equitymd.com/resources/education/${guide}`}
      />
      <Navbar />
      <article className="mx-auto max-w-3xl px-4 py-12">
        <p className="text-sm text-slate-500">
          <Link to="/blog" className="text-blue-700 underline">Syndication guides</Link>
        </p>
        <h1 className="mt-4 text-3xl font-bold text-slate-900">{article.title}</h1>
        <p className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-4 text-slate-800">{article.answer}</p>
        {article.sections.map((section) => (
          <section key={section.heading} className="mt-8">
            <h2 className="text-xl font-semibold text-slate-900">{section.heading}</h2>
            {section.body.map((paragraph) => (
              <p key={paragraph} className="mt-3 leading-relaxed text-slate-700">{paragraph}</p>
            ))}
          </section>
        ))}
        <p className="mt-10 text-slate-700">
          <Link to="/directory" className="text-blue-700 underline">Syndicator directory</Link>
          {' · '}
          <Link to="/blog" className="text-blue-700 underline">Syndication guides</Link>
          {' · '}
          <Link to="/how-it-works" className="text-blue-700 underline">How it works</Link>
        </p>
      </article>
      <Footer />
    </div>
  );
}

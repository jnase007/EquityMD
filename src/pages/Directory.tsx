import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Star, MapPin, Search, Filter, TrendingUp, LayoutGrid, List, ChevronRight, Users, Award, ArrowRight, Briefcase } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { SEO, ItemListSchema } from '../components/SEO';
import { FAQSection } from '../components/FAQSection';
import { AuthModal } from '../components/AuthModal';
import { getSyndicatorLogo, getSyndicatorLocation } from '../lib/syndicator-logos';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../lib/store';
import {
  duplicateKey,
  formatDealVolume,
  formatLocation,
  formatMinInvestment,
  hasListedRating,
  isDirectoryEligible,
  listingCompleteness,
  listedDescription,
  statesMatch,
  uniqueLabels,
} from '../lib/directory-format';

const syndicatorFaqs = [
  {
    question: "What is a real estate syndicator?",
    answer: "A syndicator (also called sponsor or general partner) is an experienced real estate professional who finds, acquires, and manages investment properties on behalf of passive investors. They handle all operations while investors provide capital and receive returns."
  },
  {
    question: "How do I choose a good syndicator to invest with?",
    answer: "Look for syndicators with a proven track record, transparent communication, relevant experience in the asset class, and aligned interests (they invest their own money). Check their past deal performance, years in business, and total assets under management."
  },
  {
    question: "What fees do syndicators typically charge?",
    answer: "Common fees include acquisition fees (1-3% of purchase price), asset management fees (1-2% annually), and a profit split (typically 20-30% of profits after preferred return). Fee structures vary, so always review the PPM carefully."
  },
  {
    question: "How do syndicators make money?",
    answer: "Syndicators earn through fees (acquisition, asset management, refinancing, disposition) and a share of profits after investors receive their preferred return. This profit split (called 'promote' or 'carried interest') incentivizes syndicators to maximize returns."
  },
  {
    question: "What questions should I ask a syndicator before investing?",
    answer: "Ask about their track record (full-cycle deals), worst-performing deal, how they handle problems, their investment thesis, team experience, communication frequency, and how interests are aligned through co-investment."
  },
  {
    question: "Are syndicators regulated by the SEC?",
    answer: "Yes, most syndications are securities offerings regulated by the SEC under Regulation D (506b or 506c). Syndicators must follow securities laws, though most offerings are exempt from registration. This doesn't mean they're SEC-approved."
  },
  {
    question: "What is the difference between a syndicator and a REIT?",
    answer: "A syndicator raises capital for specific properties you choose to invest in, giving you direct ownership and larger tax benefits through depreciation. REITs are publicly traded funds that own portfolios of properties — they're more liquid but offer less control and fewer tax advantages. Syndications typically target higher returns (15-20% IRR) compared to REITs (8-12%)."
  },
  {
    question: "How do I verify a syndicator's track record?",
    answer: "Ask for a complete deal history including full-cycle deals (purchased and sold), not just current holdings. Request audited financials, actual vs. projected returns, and references from past investors. Look for consistent performance across multiple market cycles and conduct your own due diligence on any operator you're considering."
  },
  {
    question: "Can I invest with multiple syndicators at once?",
    answer: "Yes, and diversification across syndicators is encouraged. Investing with 3-5 different syndicators across different markets and property types reduces your risk. Each investment is a separate legal entity (typically an LLC), so your liability is limited to each individual investment."
  }
];

interface Syndicator {
  id: string;
  company_name: string;
  company_logo_url: string | null;
  company_description: string | null;
  state: string | null;
  city: string | null;
  years_in_business: number | null;
  total_deal_volume: number | null;
  website_url: string | null;
  average_rating: number | null;
  total_reviews: number | null;
  active_deals: number;
  slug: string;
  specialties: string[];
  team_size: number | null;
  feat?: boolean;
  notable_projects: string[];
  investment_focus: string[];
  min_investment: number | null;
  target_markets: string[];
  certifications: string[];
  verification_status: string | null;
  claimed_by: string | null;
  google_rating: number | null;
  google_review_count: number | null;
  trustpilot_rating: number | null;
  trustpilot_review_count: number | null;
  bbb_rating: string | null;
}

const states = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut',
  'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa',
  'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan',
  'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire',
  'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio',
  'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota',
  'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington', 'West Virginia',
  'Wisconsin', 'Wyoming'
];

const yearsInBusinessRanges = [
  { label: 'All Experience', value: '0' },
  { label: '0-5 years', value: '5' },
  { label: '5-10 years', value: '10' },
  { label: '10-20 years', value: '20' },
  { label: '20+ years', value: '21' }
];

const dealVolumeRanges = [
  { label: 'All Volumes', value: '0' },
  { label: 'Under $100M', value: '100000000' },
  { label: '$100M - $500M', value: '500000000' },
  { label: '$500M - $1B', value: '1000000000' },
  { label: 'Over $1B', value: '1000000001' }
];

function profilePath(syndicator: Syndicator) {
  return `/syndicators/${syndicator.slug || syndicator.company_name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

function collapseDuplicates(records: Syndicator[]): Syndicator[] {
  const bestByKey = new Map<string, Syndicator>();
  for (const record of records) {
    const key = duplicateKey(record);
    const current = bestByKey.get(key);
    if (!current) {
      bestByKey.set(key, record);
      continue;
    }
    const winner = listingCompleteness(record) > listingCompleteness(current) ? record : current;
    const loser = winner === record ? current : record;
    bestByKey.set(key, {
      ...winner,
      active_deals: Math.max(winner.active_deals || 0, loser.active_deals || 0),
    });
  }
  return Array.from(bestByKey.values());
}

function resolvedLocation(syndicator: Syndicator) {
  const location = getSyndicatorLocation(syndicator.company_name, syndicator.city || '', syndicator.state || '');
  return formatLocation(location.city, location.state);
}

function LocationLine({ syndicator, compact = false }: { syndicator: Syndicator; compact?: boolean }) {
  const location = resolvedLocation(syndicator);
  return (
    <div className={`flex items-center text-gray-500 ${compact ? 'text-sm' : 'text-sm'}`}>
      <MapPin className={`${compact ? 'w-3 h-3' : 'w-4 h-4'} mr-1 flex-shrink-0`} />
      <span className="truncate">{location || 'Location not listed'}</span>
    </div>
  );
}

function RatingLine({ syndicator }: { syndicator: Syndicator }) {
  if (hasListedRating(syndicator.average_rating, syndicator.total_reviews)) {
    return (
      <div className="flex items-center">
        <Star className="w-4 h-4 text-amber-400 mr-1" fill="currentColor" />
        <span className="font-medium">{syndicator.average_rating}</span>
        <span className="text-gray-500 text-sm ml-1">
          EquityMD rating from {syndicator.total_reviews} review{syndicator.total_reviews === 1 ? '' : 's'}
        </span>
      </div>
    );
  }
  if (syndicator.google_rating && syndicator.google_rating > 0) {
    return (
      <div className="flex items-center gap-1 text-sm text-gray-700">
        <Star className="w-4 h-4 text-amber-400" fill="currentColor" />
        <span className="font-medium">Google rating {Number(syndicator.google_rating).toFixed(1)}</span>
        {syndicator.google_review_count ? (
          <span className="text-gray-500">from {syndicator.google_review_count.toLocaleString()} Google reviews</span>
        ) : (
          <span className="text-gray-500">Google review count not listed</span>
        )}
      </div>
    );
  }
  if (syndicator.trustpilot_rating && syndicator.trustpilot_rating > 0) {
    return (
      <div className="text-sm text-gray-600">
        Trustpilot rating {Number(syndicator.trustpilot_rating).toFixed(1)}
        {syndicator.trustpilot_review_count ? ` from ${syndicator.trustpilot_review_count.toLocaleString()} Trustpilot reviews` : ' · Trustpilot review count not listed'}
      </div>
    );
  }
  if (syndicator.bbb_rating) {
    return <div className="text-sm text-gray-600">BBB rating {syndicator.bbb_rating}</div>;
  }
  return <div className="text-sm text-gray-500">No investor reviews yet</div>;
}

function MetricPills({ syndicator }: { syndicator: Syndicator }) {
  const volume = formatDealVolume(syndicator.total_deal_volume);
  const minInvestment = formatMinInvestment(syndicator.min_investment);
  return (
    <div className="grid grid-cols-2 gap-3 mb-4">
      <div className="bg-gray-50 rounded-xl p-2 text-center">
        <div className="text-xs text-gray-500">Active deals</div>
        <div className="font-semibold">{syndicator.active_deals}</div>
      </div>
      <div className="bg-gray-50 rounded-xl p-2 text-center">
        <div className="text-xs text-gray-500">Deal volume</div>
        <div className="font-semibold text-sm">{volume || 'Not listed'}</div>
      </div>
      {syndicator.years_in_business ? (
        <div className="bg-gray-50 rounded-xl p-2 text-center">
          <div className="text-xs text-gray-500">Years in business</div>
          <div className="font-semibold">{syndicator.years_in_business}</div>
        </div>
      ) : null}
      {minInvestment ? (
        <div className="bg-gray-50 rounded-xl p-2 text-center">
          <div className="text-xs text-gray-500">Minimum investment</div>
          <div className="font-semibold text-sm">{minInvestment}</div>
        </div>
      ) : null}
    </div>
  );
}

export function Directory() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [syndicators, setSyndicators] = useState<Syndicator[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [yearsInBusiness, setYearsInBusiness] = useState('0');
  const [dealVolume, setDealVolume] = useState('0');
  const [sortBy, setSortBy] = useState<'deals' | 'volume' | 'name' | 'rating'>('deals');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [totalActiveDeals, setTotalActiveDeals] = useState(0);

  const handleJoinDirectoryClick = () => {
    if (user) {
      navigate('/syndicator-setup');
    } else {
      setShowAuthModal(true);
    }
  };

  useEffect(() => {
    fetchSyndicators();
    fetchTotalActiveDeals();
  }, []);

  async function fetchTotalActiveDeals() {
    try {
      const { count, error } = await supabase
        .from('deals')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'active');

      if (!error && count !== null) {
        setTotalActiveDeals(count);
      }
    } catch (error) {
      console.error('Error fetching total active deals:', error);
    }
  }

  async function fetchSyndicators() {
    try {
      const [{ data: syndicatorData, error: syndicatorError }, { data: activeDeals }] = await Promise.all([
        supabase
          .from('syndicators')
          .select('id, slug, company_name, company_description, company_logo_url, city, state, average_rating, total_reviews, total_deal_volume, active_deals, years_in_business, team_size, min_investment, specialties, investment_focus, target_markets, certifications, notable_projects, feat, verification_status, website_url, claimed_by, google_rating, google_review_count, trustpilot_rating, trustpilot_review_count, bbb_rating'),
        supabase
          .from('deals')
          .select('syndicator_id')
          .eq('status', 'active'),
      ]);

      if (syndicatorError) {
        console.error('Error fetching syndicators:', syndicatorError);
        setSyndicators([]);
        setLoading(false);
        return;
      }

      const liveDealCounts = new Map<string, number>();
      for (const deal of activeDeals || []) {
        if (!deal.syndicator_id) continue;
        liveDealCounts.set(deal.syndicator_id, (liveDealCounts.get(deal.syndicator_id) || 0) + 1);
      }

      const prepared = (syndicatorData || [])
        .map((s) => ({
          ...s,
          average_rating: s.average_rating || 0,
          total_reviews: s.total_reviews || 0,
          active_deals: liveDealCounts.get(s.id) ?? 0,
          specialties: s.specialties || [],
          notable_projects: s.notable_projects || [],
          investment_focus: s.investment_focus || [],
          target_markets: s.target_markets || [],
          certifications: s.certifications || [],
        }))
        .filter((s) => isDirectoryEligible(s, s.active_deals));

      setSyndicators(collapseDuplicates(prepared));
    } catch (error) {
      console.error('Error fetching syndicators:', error);
      setSyndicators([]);
    } finally {
      setLoading(false);
    }
  }

  const specialtyOptions = uniqueLabels(
    syndicators.flatMap((syndicator) => [...(syndicator.specialties || []), ...(syndicator.investment_focus || [])]),
    400
  ).sort((a, b) => a.localeCompare(b));

  const filteredSyndicators = syndicators
    .filter(syndicator => {
      const searchFields = [
        syndicator.company_name,
        syndicator.company_description,
        resolvedLocation(syndicator),
        syndicator.city,
        syndicator.state,
        ...(syndicator.specialties || []),
        ...(syndicator.investment_focus || []),
        ...(syndicator.target_markets || [])
      ].map(field => field?.toLowerCase() || '');

      const matchesSearch = searchTerm === '' || searchFields.some(field => field.includes(searchTerm.toLowerCase()));
      const matchesState = !selectedState || statesMatch(getSyndicatorLocation(syndicator.company_name, syndicator.city || '', syndicator.state || '').state, selectedState);
      const matchesSpecialty = !selectedSpecialty || [...(syndicator.specialties || []), ...(syndicator.investment_focus || [])]
        .some((value) => value?.trim().toLowerCase() === selectedSpecialty.toLowerCase());
      const years = syndicator.years_in_business;
      const matchesYears = yearsInBusiness === '0' || (
        years != null && years > 0 && (
          yearsInBusiness === '21' ? years >= 20 :
          yearsInBusiness === '5' ? years <= 5 :
          yearsInBusiness === '10' ? years > 5 && years <= 10 :
          years > 10 && years <= 20
        )
      );
      const volume = syndicator.total_deal_volume;
      const matchesDealVolume = dealVolume === '0' || (
        volume != null && volume > 0 && (
          dealVolume === '1000000001' ? volume >= 1000000000 :
          dealVolume === '1000000000' ? volume > 500000000 && volume <= 1000000000 :
          dealVolume === '500000000' ? volume > 100000000 && volume <= 500000000 :
          volume <= 100000000
        )
      );

      return matchesSearch && matchesState && matchesSpecialty && matchesYears && matchesDealVolume;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return (b.average_rating || 0) - (a.average_rating || 0) || a.company_name.localeCompare(b.company_name);
        case 'deals':
          return (b.active_deals || 0) - (a.active_deals || 0) || (b.total_deal_volume || 0) - (a.total_deal_volume || 0) || a.company_name.localeCompare(b.company_name);
        case 'volume':
          return (b.total_deal_volume || 0) - (a.total_deal_volume || 0) || a.company_name.localeCompare(b.company_name);
        case 'name':
          return a.company_name.localeCompare(b.company_name);
        default:
          return 0;
      }
    });

  const featuredSyndicators = syndicators.filter(s => s.feat);
  const listedSyndicators = filteredSyndicators.filter(s => !s.feat || searchTerm || selectedState || selectedSpecialty || yearsInBusiness !== '0' || dealVolume !== '0');

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50">
        <SEO
          title="Real Estate Syndicator Directory | Verified CRE Sponsors | EquityMD"
          description="Browse real estate syndicators. Compare stored track records, markets, minimum investments, and specialties."
          canonical="https://equitymd.com/directory"
        />
        <Navbar />
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700">
          <div className="max-w-7xl mx-auto px-4 py-12">
            <div className="h-10 w-64 bg-white/20 rounded-lg animate-pulse mb-4"></div>
            <div className="h-6 w-96 bg-white/20 rounded-lg animate-pulse"></div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 py-8">
          <LoadingSkeleton type="syndicator" count={6} />
        </div>
        <Footer />
      </div>
    );
  }

  const itemListItems = filteredSyndicators.slice(0, 50).map(s => ({
    name: s.company_name,
    url: `https://equitymd.com/syndicators/${s.slug || s.company_name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 animate-fade-in pb-36 sm:pb-28">
      <SEO
        title="Best Real Estate Syndicators 2026 | Sponsors Directory | EquityMD"
        description="Browse real estate syndicators. Compare stored deal volume, active deals, markets, specialties, and minimum investments."
        keywords="best real estate syndicators, top syndication sponsors 2026, syndicators, multifamily sponsors, commercial real estate syndicators directory"
        canonical="https://equitymd.com/directory"
        breadcrumbs={[
          { name: 'Home', url: 'https://equitymd.com' },
          { name: 'Syndicator Directory', url: 'https://equitymd.com/directory' }
        ]}
      />
      <ItemListSchema
        name="Top Real Estate Syndicators"
        numberOfItems={filteredSyndicators.length}
        items={itemListItems}
      />
      <Navbar />

      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0aDR2MmgtNHYtMnptMC00aDR2MmgtNHYtMnptMC00aDR2MmgtNHYtMnptMC00aDR2MmgtNHYtMnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-50"></div>
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(5)].map((_, i) => (
            <Briefcase
              key={i}
              className="absolute text-white/5"
              style={{
                left: `${10 + i * 20}%`,
                top: `${15 + (i % 2) * 40}%`,
                width: `${40 + i * 10}px`,
                height: `${40 + i * 10}px`,
                transform: `rotate(${-10 + i * 5}deg)`,
              }}
            />
          ))}
        </div>

        <div className="max-w-7xl mx-auto px-4 py-4 sm:py-6 relative">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 bg-white/20 backdrop-blur rounded-xl">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-white">Syndicator Directory</h1>
              <p className="text-white/80 text-sm hidden sm:block">Compare real estate investment firms using the details each profile has listed</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 mt-3 mb-3 sm:mt-4 sm:mb-5">
            <div className="bg-white/20 backdrop-blur rounded-xl px-4 py-2">
              <span className="text-white/70 text-sm">Listed syndicators</span>
              <p className="text-white font-bold text-xl">{syndicators.length}</p>
            </div>
            <div className="bg-white/20 backdrop-blur rounded-xl px-4 py-2">
              <span className="text-white/70 text-sm">Featured partners</span>
              <p className="text-white font-bold text-xl">{featuredSyndicators.length}</p>
            </div>
            <div className="bg-white/20 backdrop-blur rounded-xl px-4 py-2">
              <span className="text-white/70 text-sm">Active deals on EquityMD</span>
              <p className="text-white font-bold text-xl">{totalActiveDeals}</p>
            </div>
          </div>

          <div className="max-w-2xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/60 h-5 w-5" />
              <input
                type="text"
                placeholder="Search by company name, location, strategy, or market..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 sm:py-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl focus:ring-2 focus:ring-white/50 focus:border-transparent text-white placeholder-white/60 text-base sm:text-lg"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {featuredSyndicators.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-amber-100 rounded-xl">
                <Award className="h-5 w-5 text-amber-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Featured Syndicators</h2>
              <div className="flex-1 h-px bg-gradient-to-r from-amber-200 to-transparent"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredSyndicators.slice(0, 3).map((syndicator) => {
                const description = listedDescription(syndicator.company_description);
                const tags = uniqueLabels([...(syndicator.specialties || []), ...(syndicator.investment_focus || [])], 3);
                const markets = uniqueLabels(syndicator.target_markets, 2);
                const volume = formatDealVolume(syndicator.total_deal_volume);
                return (
                  <Link
                    key={syndicator.id}
                    to={profilePath(syndicator)}
                    className="group relative"
                  >
                    <div className="absolute -inset-1 bg-gradient-to-r from-amber-400 to-orange-400 rounded-2xl opacity-20 group-hover:opacity-30 transition blur"></div>
                    <div className="relative bg-white rounded-2xl shadow-lg p-4 sm:p-6 border border-amber-100 hover:shadow-2xl group-hover:-translate-y-1 transition-all duration-300">
                      <div className="mb-3 flex justify-end">
                        <div className="bg-gradient-to-r from-amber-400 to-orange-400 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                          <Star className="h-3 w-3" fill="currentColor" />
                          FEATURED
                        </div>
                      </div>

                      <div className="flex items-center gap-4 mb-4">
                        {getSyndicatorLogo(syndicator.company_name, syndicator.company_logo_url) ? (
                          <img
                            src={getSyndicatorLogo(syndicator.company_name, syndicator.company_logo_url)!}
                            alt={syndicator.company_name}
                            loading="lazy"
                            decoding="async"
                            className="w-16 h-16 object-contain rounded-xl border bg-white p-1"
                          />
                        ) : (
                          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center">
                            <span className="text-white font-bold text-lg">
                              {syndicator.company_name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                            </span>
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-gray-900 text-lg leading-snug">{syndicator.company_name}</h3>
                          <LocationLine syndicator={syndicator} />
                        </div>
                      </div>

                      <div className="mb-4">
                        <RatingLine syndicator={syndicator} />
                        <div className="text-sm text-gray-500 mt-1">
                          {syndicator.active_deals} active deal{syndicator.active_deals !== 1 ? 's' : ''} on EquityMD
                        </div>
                      </div>

                      <p className="text-sm text-gray-600 mb-3 sm:mb-4 line-clamp-2 sm:line-clamp-3">
                        {description || 'Description not listed'}
                      </p>

                      {tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-3">
                          {tags.map((specialty, index) => (
                            <span
                              key={`${syndicator.id}-specialty-${index}`}
                              className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full font-medium"
                            >
                              {specialty}
                            </span>
                          ))}
                        </div>
                      )}
                      {markets.length > 0 && (
                        <p className="text-xs text-gray-500 mb-4">Target markets: {markets.join(', ')}</p>
                      )}

                      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <div className="flex items-center text-gray-600 text-sm">
                          <TrendingUp className="w-4 h-4 mr-1" />
                          {volume ? `${volume} deal volume` : 'Deal volume not listed'}
                        </div>
                        <span className="flex items-center text-emerald-600 text-sm font-medium group-hover:text-emerald-700">
                          View Profile
                          <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-gray-900 font-semibold text-lg">
                {filteredSyndicators.length} syndicator{filteredSyndicators.length !== 1 ? 's' : ''} shown
              </span>
              {searchTerm && (
                <span className="text-gray-500 text-sm">
                  matching "{searchTerm}"
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm cursor-pointer"
              >
                <option value="">All States</option>
                {states.map(state => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>

              <select
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm cursor-pointer max-w-[180px]"
              >
                <option value="">All Strategies</option>
                {specialtyOptions.map(specialty => (
                  <option key={specialty} value={specialty}>{specialty}</option>
                ))}
              </select>

              <select
                value={yearsInBusiness}
                onChange={(e) => setYearsInBusiness(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm cursor-pointer"
              >
                {yearsInBusinessRanges.map(range => (
                  <option key={range.value} value={range.value}>{range.label}</option>
                ))}
              </select>

              <select
                value={dealVolume}
                onChange={(e) => setDealVolume(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm cursor-pointer"
              >
                {dealVolumeRanges.map(range => (
                  <option key={range.value} value={range.value}>{range.label}</option>
                ))}
              </select>

              <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'deals' | 'volume' | 'name' | 'rating')}
                  className="bg-transparent border-none focus:ring-0 text-sm cursor-pointer font-medium"
                >
                  <option value="deals">By Active Deals</option>
                  <option value="volume">By Volume</option>
                  <option value="name">By Name</option>
                  <option value="rating">By EquityMD Rating</option>
                </select>
              </div>

              <div className="flex items-center bg-gray-100 rounded-xl p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition ${
                    viewMode === 'grid'
                      ? 'bg-white text-emerald-600 shadow-sm'
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                  aria-label="Grid view"
                >
                  <LayoutGrid className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition ${
                    viewMode === 'list'
                      ? 'bg-white text-emerald-600 shadow-sm'
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                  aria-label="List view"
                >
                  <List className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-emerald-100 rounded-xl">
              <Building2 className="h-5 w-5 text-emerald-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">All Syndicators</h2>
            <div className="flex-1 h-px bg-gradient-to-r from-emerald-200 to-transparent"></div>
          </div>
        </div>

        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listedSyndicators.map((syndicator) => {
              const description = listedDescription(syndicator.company_description);
              const tags = uniqueLabels([...(syndicator.specialties || []), ...(syndicator.investment_focus || [])], 3);
              const markets = uniqueLabels(syndicator.target_markets, 2);
              return (
                <Link
                  key={syndicator.id}
                  to={profilePath(syndicator)}
                  className="bg-white rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-blue-200 transition-all duration-300 p-6 border border-gray-100 group"
                >
                  <div className="flex items-center gap-4 mb-4">
                    {getSyndicatorLogo(syndicator.company_name, syndicator.company_logo_url) ? (
                      <img
                        src={getSyndicatorLogo(syndicator.company_name, syndicator.company_logo_url)!}
                        alt={syndicator.company_name}
                        loading="lazy"
                        decoding="async"
                        className="w-14 h-14 object-contain rounded-xl"
                      />
                    ) : (
                      <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center">
                        <span className="text-white font-bold text-lg">
                          {syndicator.company_name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                        </span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-900 truncate group-hover:text-emerald-600 transition">{syndicator.company_name}</h3>
                      <LocationLine syndicator={syndicator} compact />
                    </div>
                  </div>

                  <div className="mb-3">
                    <RatingLine syndicator={syndicator} />
                  </div>
                  <MetricPills syndicator={syndicator} />

                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {description || 'Description not listed'}
                  </p>

                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {tags.map((specialty, index) => (
                        <span
                          key={`${syndicator.id}-specialty-${index}`}
                          className="text-xs bg-emerald-50 text-emerald-700 px-2 py-1 rounded-full"
                        >
                          {specialty}
                        </span>
                      ))}
                    </div>
                  )}
                  {markets.length > 0 && (
                    <p className="text-xs text-gray-500 mb-4">Markets: {markets.join(', ')}</p>
                  )}

                  <div className="flex items-center justify-end pt-3 border-t border-gray-100">
                    <span className="flex items-center text-emerald-600 text-sm font-medium">
                      View profile
                      <ChevronRight className="w-4 h-4 ml-0.5 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            {listedSyndicators.map((syndicator) => {
              const description = listedDescription(syndicator.company_description);
              const tags = uniqueLabels([...(syndicator.specialties || []), ...(syndicator.investment_focus || []), ...(syndicator.target_markets || [])], 6);
              const volume = formatDealVolume(syndicator.total_deal_volume);
              const minInvestment = formatMinInvestment(syndicator.min_investment);
              return (
                <Link
                  key={syndicator.id}
                  to={profilePath(syndicator)}
                  className="block bg-white rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-blue-200 transition-all duration-300 p-6 border border-gray-100 group"
                >
                  <div className="flex gap-6">
                    {getSyndicatorLogo(syndicator.company_name, syndicator.company_logo_url) ? (
                      <img
                        src={getSyndicatorLogo(syndicator.company_name, syndicator.company_logo_url)!}
                        alt={syndicator.company_name}
                        loading="lazy"
                        decoding="async"
                        className="w-24 h-24 object-contain rounded-xl flex-shrink-0"
                      />
                    ) : (
                      <div className="w-24 h-24 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-bold text-lg">
                          {syndicator.company_name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                        </span>
                      </div>
                    )}

                    <div className="flex-grow min-w-0">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 group-hover:text-emerald-600 transition">{syndicator.company_name}</h3>
                          <div className="mt-1">
                            <LocationLine syndicator={syndicator} />
                          </div>
                        </div>
                        <RatingLine syndicator={syndicator} />
                      </div>

                      <p className="text-gray-600 mt-3 line-clamp-2">{description || 'Description not listed'}</p>

                      {tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {tags.map((specialty, index) => (
                            <span
                              key={`${syndicator.id}-specialty-${index}`}
                              className="text-xs bg-emerald-50 text-emerald-700 px-2 py-1 rounded-full"
                            >
                              {specialty}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                        <div>
                          <div className="text-sm text-gray-500">Years in business</div>
                          <div className="font-semibold">{syndicator.years_in_business || 'Not listed'}</div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500">Active deals</div>
                          <div className="font-semibold">{syndicator.active_deals}</div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500">Deal volume</div>
                          <div className="font-semibold">{volume || 'Not listed'}</div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500">Minimum investment</div>
                          <div className="font-semibold">{minInvestment || 'Not listed'}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {listedSyndicators.length === 0 && filteredSyndicators.length === 0 && (
          <div className="text-center py-16">
            <div className="relative inline-block mb-8">
              <div className="w-32 h-32 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-full flex items-center justify-center mx-auto">
                <Users className="w-16 h-16 text-emerald-300" />
              </div>
              <div className="absolute -top-2 -right-2 w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center animate-bounce">
                <Search className="w-5 h-5 text-white" />
              </div>
            </div>

            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              No Syndicators Found
            </h3>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Try adjusting your filters or search criteria.
            </p>

            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedState('');
                setSelectedSpecialty('');
                setYearsInBusiness('0');
                setDealVolume('0');
              }}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all shadow-lg hover:shadow-xl"
            >
              Clear Filters
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        <div className="mt-16">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Popular Comparisons</h2>
          <div className="flex flex-wrap gap-3">
            {[
              { s1: 'ashcroft-capital', s2: 'bam-capital', label: 'Ashcroft Capital vs BAM Capital' },
              { s1: 'cardone-capital', s2: 'dlp-capital', label: 'Cardone Capital vs DLP Capital' },
              { s1: 'sutera-properties', s2: 'back-bay-capital', label: 'Sutera Properties vs Back Bay Capital' },
              { s1: '37th-parallel-properties', s2: 'summit-capital-partners', label: '37th Parallel vs Summit Capital' },
              { s1: 'horizon-investment-group', s2: 'crow-holdings', label: 'Horizon vs Crow Holdings' },
            ].map(({ s1, s2, label }) => (
              <Link
                key={`${s1}-${s2}`}
                to={`/compare/${s1}/${s2}`}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl hover:border-emerald-300 hover:bg-emerald-50/50 transition text-gray-700 text-sm font-medium"
              >
                {label}
                <ChevronRight className="h-4 w-4 text-gray-400" />
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-16 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-3xl p-8 lg:p-12 relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRoNHYyaC00di0yem0wLTRoNHYyaC00di0yem0wLTRoNHYyaC00di0yeiIvPjwvZz48L2c+PC9zdmc+')] opacity-30"></div>
          <div className="relative flex flex-col lg:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-2xl lg:text-3xl font-bold text-white mb-2">
                List Your Company
              </h3>
              <p className="text-white/80 text-lg">
                Get your firm in front of thousands of accredited investors.
              </p>
            </div>
            <button
              onClick={handleJoinDirectoryClick}
              className="inline-flex items-center gap-2 px-8 py-4 bg-white text-emerald-600 font-bold rounded-2xl hover:bg-gray-50 transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              Join Directory
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="py-20 bg-gradient-to-br from-slate-50 via-white to-blue-50">
        <div className="max-w-3xl mx-auto px-4">
          <FAQSection
            title="Questions About Real Estate Syndicators"
            faqs={syndicatorFaqs}
          />
        </div>
      </div>

      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          defaultView="sign_up"
          redirectPath="/syndicator-setup"
        />
      )}

      <Footer />
    </div>
  );
}

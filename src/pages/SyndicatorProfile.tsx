import React, { useState, useEffect } from "react";
import { useParams, Navigate, Link } from "react-router-dom";
import {
  Building2,
  Star,
  Calendar,
  TrendingUp,
  DollarSign,
  Users,
  MapPin,
  ExternalLink,
  Globe,
  Briefcase,
  Mail,
  Phone,
  Award,
  CheckCircle,
  BarChart,
  Target,
  Clock,
  Percent,
  Shield,
  Building,
  ChevronRight,
  MessageCircle,
  User,
  Play,
  AlertCircle,
  Lock,
} from "lucide-react";
import { Navbar } from "../components/Navbar";
import { DealCard } from "../components/Cards";
import { SEO, SyndicatorSchema, Breadcrumbs } from "../components/SEO";
import { MessageModal } from "../components/MessageModal";
import { VideoEmbed } from "../components/VideoEmbed";
import { AuthModal } from "../components/AuthModal";
import { ClaimSyndicatorModal } from "../components/ClaimSyndicatorModal";
import { LoadingSpinner, PageLoader } from "../components/LoadingSpinner";
import { useAuthStore } from "../lib/store";
import { supabase } from "../lib/supabase";
import { Footer } from "../components/Footer";
import { RelatedLinks } from "../components/RelatedLinks";
import {
  getSyndicatorDescription,
  getSyndicatorLocation,
} from "../lib/syndicator-logos";
import { SyndicatorMark } from "../components/SyndicatorMark";
import {
  formatDealVolume,
  formatLocation,
  formatMinInvestment,
  uniqueLabels,
} from "../lib/directory-format";

interface Review {
  id: string;
  rating: number;
  review_text: string;
  created_at: string;
  reviewer: {
    full_name: string;
    avatar_url: string | null;
  };
}

interface ProjectStats {
  totalDeals: number;
  activeDeals: number;
  averageReturn: number;
  totalInvestors: number;
}

// Past projects will be loaded from database

export function SyndicatorProfile() {
  const { slug } = useParams();
  const { user, profile } = useAuthStore();
  const [syndicator, setSyndicator] = useState<any>(null);
  const [activeDeals, setActiveDeals] = useState<any[]>([]);
  const [pastDeals, setPastDeals] = useState<any[]>([]);
  const [pastProjects, setPastProjects] = useState<any[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [userReview, setUserReview] = useState({ rating: 0, review_text: "" });
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [syndicatorHasEmail, setSyndicatorHasEmail] = useState<boolean | null>(null);
  const [projectStats, setProjectStats] = useState<ProjectStats>({
    totalDeals: 0,
    activeDeals: 0,
    averageReturn: 0,
    totalInvestors: 0,
  });
  const [similarSyndicators, setSimilarSyndicators] = useState<any[]>([]);

  useEffect(() => {
    if (slug) {
      fetchSyndicatorData();
    }
  }, [slug]);

  // Scroll to top when component mounts or slug changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  // Check if syndicator has an email address
  async function checkSyndicatorEmail(syndicatorData: any) {
    if (!syndicatorData) {
      setSyndicatorHasEmail(false);
      return;
    }

    // If syndicator has contact_email, they have an email
    if (syndicatorData.contact_email) {
      setSyndicatorHasEmail(true);
      return;
    }

    // If claimed, check profiles table for email
    if (syndicatorData.claimed_by) {
      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('email')
          .eq('id', syndicatorData.claimed_by)
          .maybeSingle();
        
        setSyndicatorHasEmail(!!profile?.email);
      } catch (error) {
        console.error('Error checking syndicator email:', error);
        setSyndicatorHasEmail(false);
      }
    } else {
      // Not claimed and no contact_email
      setSyndicatorHasEmail(false);
    }
  }

  async function fetchSyndicatorData() {
    try {
      // Include unverified syndicators so directory listings work.
      // NOTE: use a LIST query (not .single()) because duplicate slugs can exist
      // (e.g. an admin-created profile + the real owner's profile sharing a name).
      // .single() throws on multiple rows -> 404. Instead, prefer the CLAIMED
      // (owner-backed) row, then the newest, so the profile always resolves.
      let { data: matches, error: slugError } = await supabase
        .from("syndicators")
        .select()
        .eq("slug", slug);

      if (slugError) {
        console.error("Error fetching syndicator by slug:", slugError);
        return;
      }
      // Prefer the claimed row, then the more complete duplicate, so a blank
      // copy of the same firm does not hide stored location or description.
      const rankedMatches = [...(matches || [])].sort((a: any, b: any) => {
        const score = (row: any) =>
          (row.claimed_by ? 8 : 0) +
          (row.city ? 4 : 0) +
          (row.state ? 4 : 0) +
          (row.company_description ? 3 : 0) +
          (row.website_url ? 2 : 0) +
          (row.verification_status === "verified" || row.verification_status === "premier" ? 2 : 0);
        return score(b) - score(a);
      });
      const syndicatorData = rankedMatches[0] || null;
      if (!syndicatorData) {
        return;
      }
      setSyndicator(syndicatorData);

      // Check if syndicator has email
      checkSyndicatorEmail(syndicatorData);

      const { data: dealsData, error: dealsError } = await supabase
        .from("deals")
        .select("*")
        .eq("syndicator_id", syndicatorData.id);

      if (dealsError) {
        console.error("Error fetching deals:", dealsError);
        return;
      }

      const activeDealsData =
        dealsData?.filter((d) => d.status === "active") || [];
      const pastDealsData =
        dealsData?.filter(
          (d) => d.status === "closed" || d.status === "archived"
        ) || [];

      setActiveDeals(activeDealsData);
      setPastDeals(pastDealsData);

      const { data: reviewsData } = await supabase
        .from("syndicator_reviews")
        .select(
          "*, reviewer:profiles!syndicator_reviews_reviewer_id_fkey(full_name, avatar_url)"
        )
        .eq("syndicator_id", syndicatorData.id)
        .order("created_at", { ascending: false });

      setReviews(reviewsData || []);

      if (reviewsData?.length) {
        const avg =
          reviewsData.reduce((acc, review) => acc + review.rating, 0) /
          reviewsData.length;
        setAverageRating(Math.round(avg * 10) / 10);
      }

      // Fetch past projects
      const { data: pastProjectsData, error: pastProjectsError } =
        await supabase
          .from("past_projects")
          .select("*")
          .eq("syndicator_id", syndicatorData.id)
          .order("exit_year", { ascending: false });

      if (pastProjectsError) {
        console.error("Error fetching past projects:", pastProjectsError);
      } else {
        setPastProjects(pastProjectsData || []);
      }
      console.log("Past projects:", pastProjectsData);
      console.log("Syndicator data:", syndicatorData);
      setProjectStats({
        totalDeals: dealsData?.length || 0,
        activeDeals: activeDealsData.length,
        averageReturn: syndicatorData.average_return,
        totalInvestors: syndicatorData.total_investors,
      });

      // Fetch similar syndicators (same state or any verified)
      let similarQuery = supabase
        .from("syndicators")
        .select("id, company_name, company_logo_url, slug, state, average_rating, active_deals")
        .in("verification_status", ["verified", "premier"])
        .neq("id", syndicatorData.id);
      if (syndicatorData.state) {
        similarQuery = similarQuery.eq("state", syndicatorData.state);
      }
      const { data: similarData } = await similarQuery.order("average_rating", { ascending: false }).limit(6);
      setSimilarSyndicators(similarData || []);
    } catch (error) {
      console.error("Error fetching syndicator data:", error);
    } finally {
      setLoading(false);
    }
  }

  const handleReviewClick = () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    if (profile?.user_type !== "investor") {
      alert("Only investors can leave reviews");
      return;
    }

    setShowReviewForm(true);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !syndicator) return;

    try {
      const { error } = await supabase.from("syndicator_reviews").upsert({
        syndicator_id: syndicator.id,
        reviewer_id: user.id,
        rating: userReview.rating,
        review_text: userReview.review_text,
      });

      if (error) throw error;

      // Reset form
      setUserReview({ rating: 0, review_text: "" });
      setShowReviewForm(false);

      // Show success message
      alert("Thank you for your review! It has been submitted successfully.");

      // Refresh data to show the new review
      fetchSyndicatorData();
    } catch (error) {
      console.error("Error submitting review:", error);
      alert("Error submitting review. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">
          Loading syndicator profile...
        </div>
      </div>
    );
  }

  if (!syndicator) {
    console.warn("Syndicator not found redirect");
    return <Navigate to="/404" replace />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 overflow-x-hidden">
      <SEO
        title={`${syndicator.company_name} Reviews & Ratings 2026 | EquityMD`}
        description={`Review ${syndicator.company_name} on EquityMD.${syndicator.years_in_business ? ` ${syndicator.years_in_business} years in business.` : ''}${formatDealVolume(syndicator.total_deal_volume) ? ` ${formatDealVolume(syndicator.total_deal_volume)} listed deal volume.` : ''} Compare stored track record, markets, and minimum investment.`}
        canonical={`https://equitymd.com/syndicators/${slug}`}
        image={syndicator.company_logo_url || undefined}
        breadcrumbs={[
          { name: 'Home', url: 'https://equitymd.com' },
          { name: 'Syndicators', url: 'https://equitymd.com/directory' },
          { name: syndicator.company_name, url: `https://equitymd.com/syndicators/${slug}` }
        ]}
      />
      <SyndicatorSchema
        name={syndicator.company_name}
        description={syndicator.company_description || syndicator.bio || `${syndicator.company_name} syndicator profile on EquityMD.`}
        image={syndicator.company_logo_url || 'https://equitymd.com/og-image.png'}
        url={`https://equitymd.com/syndicators/${slug}`}
        location={syndicator.location}
        city={syndicator.city}
        state={syndicator.state}
        yearsInBusiness={syndicator.years_in_business}
        totalDeals={syndicator.total_deals}
        aum={syndicator.total_deal_volume}
        rating={reviews.length > 0 ? averageRating : undefined}
        reviewCount={reviews.length > 0 ? reviews.length : undefined}
        bbbRating={syndicator.bbb_rating}
        bbbAccredited={syndicator.bbb_accredited}
        trustpilotRating={syndicator.trustpilot_rating}
        trustpilotReviewCount={syndicator.trustpilot_review_count}
        googleRating={syndicator.google_rating}
        googleReviewCount={syndicator.google_review_count}
        specialties={syndicator.specialties}
        website={syndicator.website_url}
        foundingYear={syndicator.years_in_business ? new Date().getFullYear() - syndicator.years_in_business : undefined}
        targetMarkets={syndicator.target_markets}
      />
      <Navbar />

      {/* Modern Header */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0aDR2MmgtNHYtMnptMC00aDR2MmgtNHYtMnptMC00aDR2MmgtNHYtMnptMC00aDR2MmgtNHYtMnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-50"></div>
        <div className="max-w-7xl mx-auto px-4 py-12 relative">
          <div className="flex flex-col md:flex-row items-start gap-8">
            <div className="flex-shrink-0">
              <SyndicatorMark
                companyName={syndicator.company_name}
                logoUrl={syndicator.company_logo_url}
                className="w-28 h-28 rounded-2xl p-3 shadow-xl"
              />
            </div>

            <div className="flex-grow">
              <h1 className="text-3xl lg:text-4xl font-bold text-white mb-3">
                {syndicator.company_name}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-white/80 mb-6">
                <div className="flex items-center">
                  <MapPin className="h-5 w-5 mr-1" />
                  <span>
                    {formatLocation(
                      getSyndicatorLocation(syndicator.company_name, syndicator.city || "", syndicator.state || "").city,
                      getSyndicatorLocation(syndicator.company_name, syndicator.city || "", syndicator.state || "").state
                    ) || "Location not listed"}
                  </span>
                </div>
                <div className="flex items-center">
                  <Star
                    className="h-5 w-5 mr-1 text-yellow-400"
                    fill="currentColor"
                  />
                  <span className="text-white">
                    {reviews.length > 0
                      ? `${averageRating} EquityMD rating from ${reviews.length} review${reviews.length === 1 ? "" : "s"}`
                      : syndicator.google_rating
                        ? `Google rating ${Number(syndicator.google_rating).toFixed(1)}${syndicator.google_review_count ? ` from ${Number(syndicator.google_review_count).toLocaleString()} Google reviews` : ""}`
                        : "No investor reviews yet"}
                  </span>
                </div>
                {syndicator.years_in_business ? (
                  <div className="flex items-center">
                    <Briefcase className="h-5 w-5 mr-1" />
                    <span>{syndicator.years_in_business} years in business</span>
                  </div>
                ) : null}
                {(syndicator.verification_status === "verified" || syndicator.verification_status === "premier") && (
                  <div className="flex items-center bg-white/20 px-3 py-1 rounded-full">
                    <Shield className="h-4 w-4 mr-1" />
                    <span className="text-sm font-medium">Verified</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => {
                    if (!user) {
                      setShowAuthModal(true);
                    } else if (syndicator.claimed_by && syndicatorHasEmail !== false) {
                      setShowMessageModal(true);
                    }
                  }}
                  disabled={(user && !syndicator.claimed_by) || syndicatorHasEmail === false}
                  className="flex items-center px-5 py-2.5 bg-white text-blue-700 font-semibold rounded-xl hover:bg-blue-50 transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  title={
                    user && !syndicator.claimed_by 
                      ? "This syndicator profile hasn't been claimed yet" 
                      : syndicatorHasEmail === false
                      ? "This syndicator has not provided a contact email"
                      : ""
                  }
                >
                  {!user ? (
                    <>
                      <Lock className="h-5 w-5 mr-2" />
                      Login to Contact
                    </>
                  ) : (
                    <>
                      <MessageCircle className="h-5 w-5 mr-2" />
                      Contact Syndicator
                    </>
                  )}
                </button>

                {syndicator.website_url && (
                  <a
                    href={syndicator.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center px-5 py-2.5 bg-white/20 backdrop-blur text-white font-medium rounded-xl hover:bg-white/30 transition"
                  >
                    <Globe className="h-5 w-5 mr-2" />
                    Website
                    <ExternalLink className="h-4 w-4 ml-1 opacity-70" />
                  </a>
                )}

                {syndicator.linkedin_url && (
                  <a
                    href={syndicator.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center px-5 py-2.5 bg-white/20 backdrop-blur text-white font-medium rounded-xl hover:bg-white/30 transition"
                  >
                    <svg
                      className="h-5 w-5 mr-2"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                    </svg>
                    LinkedIn
                  </a>
                )}

                {!syndicator.profile && (
                  <button
                    onClick={() => setShowClaimModal(true)}
                    className="flex items-center px-5 py-2.5 bg-emerald-500 text-white font-semibold rounded-xl hover:bg-emerald-600 transition shadow-lg"
                  >
                    <CheckCircle className="h-5 w-5 mr-2" />
                    Claim Profile
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-6 sm:py-10 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          <div className="lg:col-span-2 space-y-6 lg:space-y-8">
            <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 lg:p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                About {syndicator.company_name}
              </h2>
              <p className="text-gray-600 whitespace-pre-line mb-6">
                {syndicator.company_description
                  ? getSyndicatorDescription(
                      syndicator.company_name,
                      syndicator.company_description
                    )
                  : "Description not listed"}
              </p>
              {(uniqueLabels(syndicator.specialties, 8).length > 0 ||
                uniqueLabels(syndicator.investment_focus, 8).length > 0 ||
                uniqueLabels(syndicator.target_markets, 8).length > 0 ||
                uniqueLabels(syndicator.certifications, 8).length > 0 ||
                uniqueLabels(syndicator.notable_projects, 6).length > 0 ||
                formatMinInvestment(syndicator.min_investment) ||
                syndicator.website_url ||
                syndicator.team_size > 0) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-2">
                  {uniqueLabels(syndicator.investment_focus, 8).length > 0 && (
                    <div>
                      <div className="text-sm text-gray-500 mb-1">Investment focus</div>
                      <div className="flex flex-wrap gap-2">
                        {uniqueLabels(syndicator.investment_focus, 8).map((item) => (
                          <span key={item} className="text-xs bg-emerald-50 text-emerald-700 px-2 py-1 rounded-full">
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {uniqueLabels(syndicator.specialties, 8).length > 0 && (
                    <div>
                      <div className="text-sm text-gray-500 mb-1">Specialties</div>
                      <div className="flex flex-wrap gap-2">
                        {uniqueLabels(syndicator.specialties, 8).map((item) => (
                          <span key={item} className="text-xs bg-emerald-50 text-emerald-700 px-2 py-1 rounded-full">
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {uniqueLabels(syndicator.target_markets, 8).length > 0 && (
                    <div>
                      <div className="text-sm text-gray-500 mb-1">Target markets</div>
                      <p className="text-gray-700">{uniqueLabels(syndicator.target_markets, 8).join(", ")}</p>
                    </div>
                  )}
                  {formatMinInvestment(syndicator.min_investment) && (
                    <div>
                      <div className="text-sm text-gray-500 mb-1">Minimum investment</div>
                      <p className="font-semibold text-gray-900">{formatMinInvestment(syndicator.min_investment)}</p>
                    </div>
                  )}
                  {syndicator.team_size > 0 && (
                    <div>
                      <div className="text-sm text-gray-500 mb-1">Team size</div>
                      <p className="font-semibold text-gray-900">{syndicator.team_size} people listed</p>
                    </div>
                  )}
                  {uniqueLabels(syndicator.certifications, 8).length > 0 && (
                    <div>
                      <div className="text-sm text-gray-500 mb-1">Certifications</div>
                      <p className="text-gray-700">{uniqueLabels(syndicator.certifications, 8).join(", ")}</p>
                    </div>
                  )}
                  {uniqueLabels(syndicator.notable_projects, 6).length > 0 && (
                    <div>
                      <div className="text-sm text-gray-500 mb-1">Notable projects listed</div>
                      <p className="text-gray-700">{uniqueLabels(syndicator.notable_projects, 6).join(", ")}</p>
                    </div>
                  )}
                  {syndicator.website_url && (
                    <div>
                      <div className="text-sm text-gray-500 mb-1">Website</div>
                      <a href={syndicator.website_url} target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">
                        {syndicator.website_url.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                      </a>
                    </div>
                  )}
                </div>
              )}

              {syndicator.company_name === "Sutera Properties" && (
                <div className="mt-8">
                  <h3 className="text-xl font-bold mb-4">Company Overview</h3>
                  <VideoEmbed
                    url="https://www.youtube.com/watch?v=GM7zriIRpbg"
                    title="Sutera Properties Overview"
                    className="mb-4"
                  />
                  <p className="text-sm text-gray-500">
                    Learn more about our approach to real estate investment and
                    development.
                  </p>
                </div>
              )}

              {syndicator.company_name === "Back Bay Capital" && (
                <div className="mt-8">
                  <h3 className="text-xl font-bold mb-4">Company Overview</h3>
                  <VideoEmbed
                    url="https://www.youtube.com/watch?v=WgGIIgNZy8U"
                    title="Back Bay Capital Overview"
                    className="mb-4"
                  />
                  <p className="text-sm text-gray-500">
                    Discover our investment philosophy and approach to real
                    estate development.
                  </p>
                </div>
              )}
            </div>

            <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
              <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">
                Active Investment Opportunities
              </h2>
              <div className="grid gap-6">
                {activeDeals.map((deal: any) => (
                  <DealCard
                    key={deal.id}
                    slug={deal.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
                    image={
                      deal.cover_image_url ||
                      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80"
                    }
                    title={deal.title}
                    location={deal.location}
                    metrics={{
                      target: `${deal.target_irr}% IRR`,
                      minimum: `$${deal.minimum_investment.toLocaleString()}`,
                      term: `${deal.investment_term} years`,
                    }}
                    detailed
                  />
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
              <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Past Projects</h2>
              {pastProjects.length > 0 ? (
                <div className="grid gap-6">
                  {pastProjects.map((project) => (
                    <div
                      key={project.id}
                      className="flex flex-col sm:flex-row gap-4 sm:gap-6 border-b pb-6 last:border-0 last:pb-0"
                    >
                      <img
                        src={project.image_url}
                        alt={project.name}
                        className="w-full sm:w-32 md:w-48 h-40 sm:h-32 object-cover rounded-lg flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg sm:text-xl font-bold mb-2 truncate">
                          {project.name}
                        </h3>
                        <div className="flex items-center text-gray-600 mb-2 text-sm">
                          <MapPin className="h-4 w-4 mr-1 flex-shrink-0" />
                          <span className="truncate">{project.location}</span>
                        </div>
                        {project.description && (
                          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                            {project.description}
                          </p>
                        )}
                        <div className="grid grid-cols-3 gap-2 sm:gap-4">
                          <div>
                            <div className="text-xs sm:text-sm text-gray-500">IRR</div>
                            <div className="font-semibold text-green-600 text-sm sm:text-base">
                              {project.irr}
                            </div>
                          </div>
                          <div>
                            <div className="text-xs sm:text-sm text-gray-500">
                              Total Value
                            </div>
                            <div className="font-semibold text-sm sm:text-base truncate">
                              {project.total_value}
                            </div>
                          </div>
                          <div>
                            <div className="text-xs sm:text-sm text-gray-500">
                              Exit Year
                            </div>
                            <div className="font-semibold text-sm sm:text-base">
                              {project.exit_year}
                            </div>
                          </div>
                        </div>
                        {project.units && (
                          <div className="mt-2">
                            <div className="text-sm text-gray-500">Units</div>
                            <div className="font-semibold">{project.units}</div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-gray-500 text-lg mb-2">
                    No past projects available
                  </div>
                  <div className="text-gray-400 text-sm">
                    Past projects will be displayed here when available
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold">Reviews</h2>
                  <div className="flex items-center mt-2">
                    <Star
                      className="h-5 w-5 text-yellow-400"
                      fill="currentColor"
                    />
                    <span className="ml-2 font-medium">
                      {reviews.length > 0 ? averageRating.toFixed(1) : "No reviews yet"}
                    </span>
                    {reviews.length > 0 && (
                      <span className="ml-1 text-gray-500">
                        ({reviews.length} EquityMD review{reviews.length === 1 ? "" : "s"})
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={handleReviewClick}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center"
                >
                  <Star className="h-5 w-5 mr-2" />
                  Write a Review
                </button>
              </div>

              {showReviewForm && (
                <form
                  onSubmit={handleSubmitReview}
                  className="mb-8 bg-gray-50 p-6 rounded-lg"
                >
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-3">
                      Write a Review for {syndicator.company_name}
                    </h3>
                    <div className="bg-blue-50 p-4 rounded-lg mb-4">
                      <h4 className="font-medium text-blue-900 mb-2">
                        Review Guidelines:
                      </h4>
                      <ul className="text-sm text-blue-800 space-y-1">
                        <li>
                          • Share your experience working with this syndicator
                        </li>
                        <li>
                          • Comment on communication, transparency, and
                          professionalism
                        </li>
                        <li>
                          • Mention deal performance if you've invested with
                          them
                        </li>
                        <li>• Be honest and constructive in your feedback</li>
                        <li>• Avoid personal attacks or unverified claims</li>
                      </ul>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Overall Rating *
                    </label>
                    <div className="flex gap-2 mb-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() =>
                            setUserReview((prev) => ({ ...prev, rating: star }))
                          }
                          className="focus:outline-none hover:scale-110 transition-transform"
                        >
                          <Star
                            className={`h-8 w-8 ${
                              star <= userReview.rating
                                ? "text-yellow-400"
                                : "text-gray-300"
                            }`}
                            fill={
                              star <= userReview.rating
                                ? "currentColor"
                                : "none"
                            }
                          />
                        </button>
                      ))}
                    </div>
                    <div className="text-sm text-gray-600">
                      {userReview.rating === 0 && "Click to rate"}
                      {userReview.rating === 1 && "Poor - Significant issues"}
                      {userReview.rating === 2 && "Fair - Below expectations"}
                      {userReview.rating === 3 && "Good - Meets expectations"}
                      {userReview.rating === 4 &&
                        "Very Good - Exceeds expectations"}
                      {userReview.rating === 5 &&
                        "Excellent - Outstanding experience"}
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Your Review *
                    </label>
                    <textarea
                      value={userReview.review_text}
                      onChange={(e) =>
                        setUserReview((prev) => ({
                          ...prev,
                          review_text: e.target.value,
                        }))
                      }
                      rows={5}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Share your experience working with this syndicator. What went well? What could be improved? How was their communication and professionalism?"
                      required
                      minLength={50}
                      maxLength={1000}
                    />
                    <div className="flex justify-between text-sm text-gray-500 mt-1">
                      <span>Minimum 50 characters</span>
                      <span>{userReview.review_text.length}/1000</span>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button
                      type="submit"
                      disabled={
                        userReview.rating === 0 ||
                        userReview.review_text.length < 50
                      }
                      className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      Submit Review
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowReviewForm(false)}
                      className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {!user && (
                <div className="bg-blue-50 p-4 rounded-lg mb-6 flex items-start">
                  <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 mr-2" />
                  <p className="text-blue-800">
                    Please sign in as an investor to leave a review. Click the
                    "Write a Review" button to get started.
                  </p>
                </div>
              )}

              {user && profile?.user_type !== "investor" && (
                <div className="bg-yellow-50 p-4 rounded-lg mb-6 flex items-start">
                  <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5 mr-2" />
                  <p className="text-yellow-800">
                    Only investors can leave reviews. Please sign in with an
                    investor account to review this syndicator.
                  </p>
                </div>
              )}

              <div className="space-y-6">
                {reviews.map((review) => (
                  <div
                    key={review.id}
                    className="border-b last:border-0 pb-6 last:pb-0"
                  >
                    <div className="flex items-center mb-4">
                      {review.reviewer?.avatar_url ? (
                        <img
                          src={review.reviewer.avatar_url}
                          alt={review.reviewer.full_name}
                          className="w-10 h-10 rounded-full"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="h-6 w-6 text-blue-600" />
                        </div>
                      )}
                      <div className="ml-4">
                        <div className="font-medium">
                          {review.reviewer?.full_name}
                        </div>
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < review.rating
                                  ? "text-yellow-400"
                                  : "text-gray-300"
                              }`}
                              fill="currentColor"
                            />
                          ))}
                          <span className="ml-2 text-sm text-gray-500">
                            {new Date(review.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-gray-600">{review.review_text}</p>
                  </div>
                ))}

                {reviews.length === 0 && (
                  <div className="text-center py-12">
                    <Star className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No reviews yet
                    </h3>
                    <p className="text-gray-500 mb-4">
                      Be the first to share your experience with{" "}
                      {syndicator?.company_name}.
                    </p>
                    {user && profile?.user_type === "investor" && (
                      <button
                        onClick={handleReviewClick}
                        className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition inline-flex items-center"
                      >
                        <Star className="h-5 w-5 mr-2" />
                        Write the First Review
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {(syndicator.bbb_rating || syndicator.trustpilot_rating || syndicator.google_rating) && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <BarChart className="h-5 w-5 text-blue-600" />
                  External Ratings
                </h2>
                <div className="space-y-3">
                  {syndicator.bbb_rating && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">BBB</span>
                      <span className={`font-semibold px-2 py-0.5 rounded ${
                        syndicator.bbb_rating?.startsWith('A') ? 'bg-green-100 text-green-800' :
                        syndicator.bbb_rating?.startsWith('B') ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {syndicator.bbb_rating}
                        {syndicator.bbb_accredited && (
                          <span className="ml-1 text-xs">Accredited</span>
                        )}
                      </span>
                    </div>
                  )}
                  {syndicator.trustpilot_rating != null && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Trustpilot</span>
                      <span className="flex items-center gap-1 font-medium" style={{ color: '#00B67A' }}>
                        <Star className="h-4 w-4" fill="currentColor" />
                        {Number(syndicator.trustpilot_rating).toFixed(1)}
                        {syndicator.trustpilot_review_count != null && (
                          <span className="text-gray-500 text-sm">
                            ({syndicator.trustpilot_review_count.toLocaleString()})
                          </span>
                        )}
                      </span>
                    </div>
                  )}
                  {syndicator.google_rating != null && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Google rating</span>
                      <span className="flex items-center gap-1 font-medium text-blue-600">
                        <Star className="h-4 w-4" fill="currentColor" />
                        {Number(syndicator.google_rating).toFixed(1)}
                        {syndicator.google_review_count != null && (
                          <span className="text-gray-500 text-sm">
                            from {syndicator.google_review_count.toLocaleString()} Google reviews
                          </span>
                        )}
                      </span>
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-400 mt-4">Ratings sourced from public data</p>
              </div>
            )}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-bold mb-6">Track Record</h2>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-500">Total Deal Volume</div>
                  <div className="text-2xl font-bold">
                    {formatDealVolume(syndicator.total_deal_volume) || "Not listed"}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Active Deals</div>
                  <div className="text-2xl font-bold">
                    {projectStats.activeDeals}
                  </div>
                </div>
                {projectStats.averageReturn ? (
                  <div>
                    <div className="text-sm text-gray-500">Average Return</div>
                    <div className="text-2xl font-bold text-green-600">
                      {projectStats.averageReturn}%
                    </div>
                  </div>
                ) : null}
                {projectStats.totalInvestors ? (
                  <div>
                    <div className="text-sm text-gray-500">Total Investors</div>
                    <div className="text-2xl font-bold">
                      {projectStats.totalInvestors}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            {syndicator.profile?.full_name && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-bold mb-6">Leadership</h2>
              <div className="space-y-4">
                <div className="flex items-center">
                  {syndicator.profile?.avatar_url ? (
                    <img
                      src={syndicator.profile.avatar_url}
                      alt={syndicator.profile.full_name}
                      className="w-12 h-12 rounded-full"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <User className="h-6 w-6 text-blue-600" />
                    </div>
                  )}
                  <div className="ml-4">
                    <div className="font-medium">
                      {syndicator.profile?.full_name}
                    </div>
                    {syndicator.company_name === "Sutera Properties" && (
                      <div className="text-sm text-gray-500">
                        Owner + Founder
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            )}
          </div>
        </div>
      </div>

      {similarSyndicators.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Similar Syndicators</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {similarSyndicators.slice(0, 4).map((s) => (
              <Link
                key={s.id}
                to={`/syndicators/${s.slug || s.company_name?.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                className="bg-white rounded-xl shadow-md p-4 hover:shadow-lg transition flex items-center gap-4"
              >
                <SyndicatorMark
                  companyName={s.company_name}
                  logoUrl={s.company_logo_url}
                  className="w-12 h-12 rounded-lg"
                />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-gray-900 truncate">{s.company_name}</div>
                  <div className="text-sm text-gray-500 flex items-center gap-1">
                    {s.average_rating > 0 && (
                      <span className="flex items-center">
                        <Star className="h-3 w-3 text-amber-400" fill="currentColor" />
                        {s.average_rating?.toFixed(1)}
                      </span>
                    )}
                    {s.state && <span>• {s.state}</span>}
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-gray-400 flex-shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {showMessageModal && syndicator?.claimed_by && (
        <MessageModal
          dealId=""
          dealTitle=""
          receiverId={syndicator.claimed_by}
          syndicatorName={syndicator.company_name}
          onClose={() => setShowMessageModal(false)}
        />
      )}

      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          defaultType="investor"
        />
      )}

      {showClaimModal && (
        <ClaimSyndicatorModal
          syndicatorId={syndicator.id}
          syndicatorName={syndicator.company_name}
          onClose={() => setShowClaimModal(false)}
        />
      )}

      <RelatedLinks
        title="Explore More"
        subtitle="Discover more investment opportunities and resources"
        links={[
          { to: '/find', title: 'Browse Active Deals', description: 'Discover investment opportunities from verified syndicators' },
          { to: '/directory', title: 'Syndicator Directory', description: 'Compare track records and find the right sponsor' },
          { to: '/resources/due-diligence', title: 'Due Diligence Guide', description: 'Learn how to evaluate syndicators before investing' },
          { to: '/how-it-works', title: 'How Syndication Works', description: 'New to syndication? Start here' },
          { to: '/blog', title: 'Investing Blog', description: 'Expert insights on real estate syndication' },
          { to: '/resources/calculator', title: 'Returns Calculator', description: 'Estimate your potential investment returns' },
          ...(syndicator.state ? [{ to: `/resources/market-reports/${syndicator.state.toLowerCase()}`, title: `View ${syndicator.state} Market Report`, description: `Real estate market data and trends for ${syndicator.state}` }] : []),
        ]}
        columns={3}
      />

      <Footer />
    </div>
  );
}

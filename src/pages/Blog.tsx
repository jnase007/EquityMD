import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { SEO } from '../components/SEO';
import { FAQSection } from '../components/FAQSection';
import { CTABanner } from '../components/InternalLinks';
import {
  Calendar, User, ArrowRight, Loader2, TrendingUp,
  BookOpen, Clock, Sparkles, Search, Tag, ChevronRight,
  BarChart3, FileText, DollarSign, Building2
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useTheme } from '../contexts/ThemeContext';
import { getOptimizedImageUrl } from '../utils/imageOptimization';

// FAQ data for Blog page - learning and education questions
const blogFaqs = [
  {
    question: "How do I learn about real estate syndication investing?",
    answer: "Start with our beginner's guide articles, then progress to topics like evaluating deals, understanding returns, and due diligence. Our blog covers everything from basic concepts to advanced strategies for passive real estate investing."
  },
  {
    question: "What topics does the EquityMD blog cover?",
    answer: "We cover real estate syndication fundamentals, deal analysis techniques, market trends, tax strategies, syndicator evaluation, risk management, and investor education. New articles are published weekly to keep you informed."
  },
  {
    question: "How often is the blog updated?",
    answer: "We publish new educational content weekly. Subscribe to our newsletter to receive the latest articles, market insights, and investment opportunities directly in your inbox."
  },
  {
    question: "Can I contribute articles to the EquityMD blog?",
    answer: "Yes! We welcome guest contributions from experienced investors and syndicators. Contact us with your article idea and credentials to be considered for publication."
  },
  {
    question: "Where can I find articles about specific topics like IRR or 1031 exchanges?",
    answer: "Use the category filters or search function to find articles on specific topics. We have in-depth guides on IRR calculations, 1031 exchanges, preferred returns, waterfall structures, and many other syndication concepts."
  }
];

interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  category: string;
  image: string;
  slug: string;
  reading_time?: number;
}

// Fallback posts when database is empty
const samplePosts: BlogPost[] = [
  {
    id: '1',
    title: 'The Complete Beginner\'s Guide to Real Estate Syndication in 2026',
    excerpt: 'Learn everything you need to know about real estate syndication, from how it works to finding your first deal. This comprehensive guide covers the basics for new investors.',
    author: 'Dr. Sarah Chen',
    date: new Date().toISOString(),
    category: 'Education',
    image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=1200&h=600',
    slug: 'beginners-guide-real-estate-syndication-2026',
    reading_time: 12
  },
  {
    id: '2',
    title: '2026 Multifamily Market Outlook: Where to Invest This Year',
    excerpt: 'Discover the top markets for multifamily investment in 2026. Our analysis covers rent growth, cap rates, and emerging opportunities across the Sun Belt and beyond.',
    author: 'Marcus Johnson, CFA',
    date: new Date(Date.now() - 86400000 * 3).toISOString(),
    category: 'Market Analysis',
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=1200&h=600',
    slug: 'multifamily-market-outlook-2026',
    reading_time: 10
  },
  {
    id: '3',
    title: 'How to Evaluate a Real Estate Syndication Deal: Due Diligence Checklist',
    excerpt: 'Before investing in any syndication, thorough due diligence is essential. Use this comprehensive checklist to evaluate sponsors, properties, and deal structures.',
    author: 'Jennifer Walsh, JD',
    date: new Date(Date.now() - 86400000 * 7).toISOString(),
    category: 'Due Diligence',
    image: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&q=80&w=1200&h=600',
    slug: 'evaluate-syndication-deal-due-diligence',
    reading_time: 15
  },
  {
    id: '4',
    title: 'Tax Benefits of Real Estate Syndication: What Investors Need to Know',
    excerpt: 'Real estate syndication offers powerful tax advantages. Learn about depreciation, cost segregation, 1031 exchanges, and how to maximize your after-tax returns.',
    author: 'Robert Kim, CPA',
    date: new Date(Date.now() - 86400000 * 10).toISOString(),
    category: 'Tax Strategy',
    image: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=1200&h=600',
    slug: 'tax-benefits-real-estate-syndication',
    reading_time: 11
  },
  {
    id: '5',
    title: 'Multifamily vs. Industrial vs. Self-Storage: Comparing CRE Asset Classes',
    excerpt: 'Which commercial real estate asset class is right for you? Compare multifamily, industrial, and self-storage investments across risk, returns, and market dynamics.',
    author: 'Amanda Torres',
    date: new Date(Date.now() - 86400000 * 14).toISOString(),
    category: 'Investment Strategy',
    image: 'https://images.unsplash.com/photo-1582407947304-fd86f028f716?auto=format&fit=crop&q=80&w=1200&h=600',
    slug: 'multifamily-industrial-self-storage-comparison',
    reading_time: 9
  },
  {
    id: '6',
    title: 'How to Build $10,000/Month in Passive Income Through Real Estate Syndication',
    excerpt: 'A step-by-step guide to building a $10,000 monthly passive income stream through strategic real estate syndication investments.',
    author: 'EquityMD Team',
    date: new Date(Date.now() - 86400000 * 1).toISOString(),
    category: 'Passive Income',
    image: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&q=80&w=1200&h=600',
    slug: 'build-passive-income-real-estate-syndication',
    reading_time: 13
  }
];

const categoryIcons: Record<string, React.ElementType> = {
  'Education': BookOpen,
  'Market Analysis': BarChart3,
  'Due Diligence': FileText,
  'Tax Strategy': DollarSign,
  'Investment Strategy': TrendingUp,
  'Passive Income': Sparkles,
};

const categoryColors: Record<string, { bg: string; text: string; border: string }> = {
  'Education': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  'Market Analysis': { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  'Due Diligence': { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  'Tax Strategy': { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  'Investment Strategy': { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' },
  'Passive Income': { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' },
};

export function Blog() {
  const [selectedCategory, setSelectedCategory] = useState("All Posts");
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<string[]>(["All Posts"]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const { theme } = useTheme();
  const isDarkTheme = theme === 'dim' || theme === 'dark';

  useEffect(() => {
    async function fetchBlogPosts() {
      try {
        const { data, error } = await supabase
          .from('blog_posts')
          .select('id, title, excerpt, author, published_at, category, image_url, slug, reading_time')
          .eq('is_published', true)
          .order('published_at', { ascending: false });
        
        if (error) {
          console.warn('Could not fetch blog posts from database:', error.message);
          // Use sample posts as fallback on database error
          setBlogPosts(samplePosts);
          const allCategories = new Set(['All Posts']);
          samplePosts.forEach(post => allCategories.add(post.category));
          setCategories(Array.from(allCategories));
          return;
        }
        
        if (data && data.length > 0) {
          const dbPosts: BlogPost[] = data.map(post => ({
            id: post.id,
            title: post.title,
            excerpt: post.excerpt,
            author: post.author,
            date: post.published_at || new Date().toISOString(),
            category: post.category,
            image: post.image_url || 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=800&h=400',
            slug: post.slug,
            reading_time: post.reading_time || 5
          }));
          
          setBlogPosts(dbPosts);
          
          const allCategories = new Set(['All Posts']);
          dbPosts.forEach(post => allCategories.add(post.category));
          setCategories(Array.from(allCategories));
        } else {
          // Use sample posts as fallback
          setBlogPosts(samplePosts);
          const allCategories = new Set(['All Posts']);
          samplePosts.forEach(post => allCategories.add(post.category));
          setCategories(Array.from(allCategories));
        }
      } catch (err) {
        console.warn('Error fetching blog posts:', err);
        // Use sample posts on error too
        setBlogPosts(samplePosts);
        const allCategories = new Set(['All Posts']);
        samplePosts.forEach(post => allCategories.add(post.category));
        setCategories(Array.from(allCategories));
      } finally {
        setLoading(false);
      }
    }
    
    fetchBlogPosts();
  }, []);

  const filteredPosts = blogPosts.filter(post => {
    const matchesCategory = selectedCategory === "All Posts" || post.category === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getCategoryStyle = (category: string) => {
    return categoryColors[category] || { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200' };
  };

  const getCategoryIcon = (category: string) => {
    return categoryIcons[category] || Tag;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
      <SEO
        title="Apartment and Multifamily Syndication Guides | EquityMD"
        description="Apartment syndication and multifamily syndication guides covering returns, minimum investment, risks, and exit strategies for accredited investors."
        keywords="apartment syndication, multifamily syndication, multifamily syndication returns, multifamily syndication minimum investment, multifamily syndication risks, multifamily exit strategies"
        canonical="https://equitymd.com/blog"
        breadcrumbs={[
          { name: 'Home', url: 'https://equitymd.com' },
          { name: 'Blog', url: 'https://equitymd.com/blog' }
        ]}
      />
      <Navbar />

      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 text-white overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>
        
        <div className="relative max-w-6xl mx-auto px-4 py-20 lg:py-28">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium mb-6 border border-white/20">
              <Sparkles className="h-4 w-4 text-yellow-400" />
              Expert Insights for Savvy Investors
            </div>
            
            <h1 className="text-4xl lg:text-5xl font-bold mb-6 leading-tight">
              Apartment and Multifamily
              <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent"> Syndication Guides</span>
            </h1>
            
            <p className="text-xl text-blue-100 mb-10 leading-relaxed">
              Apartment syndication, also called multifamily syndication, is a deal where a sponsor raises capital from passive investors to buy and operate an apartment community.
            </p>

            {/* Search Bar */}
            <div className="max-w-xl mx-auto relative">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles..."
                className="w-full pl-12 pr-4 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-white placeholder:text-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white/20 transition-all"
              />
            </div>
          </div>
        </div>

        {/* Wave Divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 50L48 45.7C96 41.3 192 32.7 288 30.2C384 27.7 480 31.3 576 38.5C672 45.7 768 56.3 864 58.8C960 61.3 1056 55.7 1152 50C1248 44.3 1344 38.7 1392 35.8L1440 33V100H1392C1344 100 1248 100 1152 100C1056 100 960 100 864 100C768 100 672 100 576 100C480 100 384 100 288 100C192 100 96 100 48 100H0V50Z" fill={isDarkTheme ? (theme === 'dark' ? '#000000' : '#15202b') : 'rgb(248 250 252)'}/>
          </svg>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12 lg:py-16">
        <section className="mb-12 grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">What is apartment syndication?</h2>
            <p className="mt-2 text-slate-600">A sponsor finds, finances, and manages the property. Passive investors contribute capital and receive distributions without day-to-day management. Read the <Link className="text-blue-700 underline" to="/resources/education/apartment-syndication-guide">apartment syndication guide</Link> or the <Link className="text-blue-700 underline" to="/blog/how-apartment-syndication-works-a-step-by-step-guide-ms9y">step-by-step apartment syndication guide</Link>.</p>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">What returns do syndications target?</h2>
            <p className="mt-2 text-slate-600">EquityMD’s How It Works page says typical syndications target 6-10% annual cash-on-cash returns and 15-20% IRR over a 3-7 year hold. Those are targets, not guarantees. See <Link className="text-blue-700 underline" to="/blog/understanding-irr-in-real-estate-syndications-a-guide-bnrj">how syndication returns are measured</Link>.</p>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">What is the minimum investment?</h2>
            <p className="mt-2 text-slate-600">How It Works says minimums typically range from $25,000 to $100,000, and some deals are lower or higher. Among syndicators on EquityMD that list a minimum, the most common stored amount is $50,000. See the <Link className="text-blue-700 underline" to="/blog/how-much-is-the-syndication-minimum-investment-for-beginners">minimum investment guide</Link>.</p>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">What are the risks and exit strategies?</h2>
            <p className="mt-2 text-slate-600">Risks include sponsor execution, leverage, vacancy, interest rates, illiquidity, capital calls, and loss of principal. Common exits are a sale or a refinance. Read <Link className="text-blue-700 underline" to="/blog/top-syndication-red-flags-to-avoid-in-real-estate-deals-dfnh">syndication risks and red flags</Link> and <Link className="text-blue-700 underline" to="/blog/common-exit-strategies-in-apartment-syndications-explained-bot4">multifamily exit strategies</Link>.</p>
          </article>
        </section>
        {/* Category Filter */}
        <div className="mb-12">
          <div className="flex flex-wrap gap-2 justify-center">
            {categories.map((category) => {
              const isActive = selectedCategory === category;
              const Icon = getCategoryIcon(category);
              const colors = getCategoryStyle(category);
              
              return (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                      : `${colors.bg} ${colors.text} hover:shadow-md border ${colors.border}`
                  }`}
                >
                  {category !== 'All Posts' && <Icon className="h-4 w-4" />}
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col justify-center items-center py-20">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-blue-200 rounded-full animate-spin border-t-blue-600" />
              <BookOpen className="absolute inset-0 m-auto h-6 w-6 text-blue-600" />
            </div>
            <p className="text-gray-500 mt-4">Loading articles...</p>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="h-10 w-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No articles found</h3>
            <p className="text-gray-500 mb-6">
              {searchQuery ? `No results for "${searchQuery}"` : 'Check back soon for new content!'}
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Featured Post */}
            {filteredPosts.length > 0 && (
              <div className="mb-16">
                <Link 
                  to={`/blog/${filteredPosts[0].slug}`}
                  className="group block bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden"
                >
                  <div className="lg:flex">
                    <div className="lg:w-1/2 relative overflow-hidden">
                      <img
                        src={getOptimizedImageUrl(filteredPosts[0].image, { width: 1000, quality: 70 })}
                        alt={filteredPosts[0].title}
                        decoding="async"
                        className="w-full h-64 lg:h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=800&h=400';
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent lg:hidden" />
                    </div>
                    <div className="lg:w-1/2 p-8 lg:p-10 flex flex-col justify-center">
                      <div className="flex items-center gap-3 mb-4">
                        <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                          <Sparkles className="h-3.5 w-3.5" />
                          Featured
                        </span>
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${getCategoryStyle(filteredPosts[0].category).bg} ${getCategoryStyle(filteredPosts[0].category).text}`}>
                          {React.createElement(getCategoryIcon(filteredPosts[0].category), { className: "h-3.5 w-3.5" })}
                          {filteredPosts[0].category}
                        </span>
                      </div>
                      
                      <h2 className="text-2xl lg:text-3xl font-bold mb-4 text-gray-900 group-hover:text-blue-600 transition-colors leading-tight">
                        {filteredPosts[0].title}
                      </h2>
                      
                      <p className="text-gray-600 mb-6 text-lg leading-relaxed line-clamp-3">
                        {filteredPosts[0].excerpt}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <div className="flex items-center gap-1.5">
                            <User className="h-4 w-4" />
                            {filteredPosts[0].author}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Calendar className="h-4 w-4" />
                            {new Date(filteredPosts[0].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </div>
                          {filteredPosts[0].reading_time && (
                            <div className="flex items-center gap-1.5">
                              <Clock className="h-4 w-4" />
                              {filteredPosts[0].reading_time} min read
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-blue-600 font-semibold group-hover:gap-3 transition-all">
                          Read Article
                          <ArrowRight className="h-5 w-5" />
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            )}

            {/* Blog Posts Grid */}
            {filteredPosts.length > 1 && (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredPosts.slice(1).map((post) => {
                  const CategoryIcon = getCategoryIcon(post.category);
                  const colors = getCategoryStyle(post.category);
                  
                  return (
                    <article 
                      key={post.id} 
                      className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col"
                    >
                      <Link to={`/blog/${post.slug}`} className="block relative overflow-hidden">
                        <img
                          src={getOptimizedImageUrl(post.image, { width: 600, quality: 70 })}
                          alt={post.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-500"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=800&h=400';
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      </Link>
                      
                      <div className="p-6 flex-1 flex flex-col">
                        <div className="flex items-center gap-2 mb-3">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${colors.bg} ${colors.text}`}>
                            <CategoryIcon className="h-3 w-3" />
                            {post.category}
                          </span>
                          {post.reading_time && (
                            <span className="flex items-center gap-1 text-xs text-gray-400">
                              <Clock className="h-3 w-3" />
                              {post.reading_time} min
                            </span>
                          )}
                        </div>
                        
                        <Link to={`/blog/${post.slug}`}>
                          <h3 className="text-lg font-bold mb-3 text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors leading-snug">
                            {post.title}
                          </h3>
                        </Link>
                        
                        <p className="text-gray-600 mb-4 line-clamp-2 text-sm flex-1">
                          {post.excerpt}
                        </p>
                        
                        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-xs font-semibold">
                              {post.author.split(' ').map(n => n[0]).join('').slice(0, 2)}
                            </div>
                            <div className="text-xs">
                              <div className="font-medium text-gray-900">{post.author}</div>
                              <div className="text-gray-500">
                                {new Date(post.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                              </div>
                            </div>
                          </div>
                          <Link
                            to={`/blog/${post.slug}`}
                            className="flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium text-sm group-hover:gap-2 transition-all"
                          >
                            Read
                            <ChevronRight className="h-4 w-4" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Newsletter Signup */}
        <div className="mt-20 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-3xl" />
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='1' fill-rule='evenodd'%3E%3Ccircle cx='20' cy='20' r='3'/%3E%3C/g%3E%3C/svg%3E")`,
            }} />
          </div>
          
          <div className="relative p-10 lg:p-14 text-center text-white">
            <div className="inline-flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Sparkles className="h-4 w-4" />
              Join 7,400+ Investors
            </div>
            
            <h3 className="text-3xl lg:text-4xl font-bold mb-4">
              Stay Ahead with CRE Insights
            </h3>
            
            <p className="text-blue-100 mb-8 text-lg max-w-2xl mx-auto">
              Get the latest syndication tips, market analysis, and investment strategies delivered to your inbox. No spam, just valuable content.
            </p>
            
            <div className="max-w-md mx-auto flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-5 py-4 rounded-xl text-gray-900 bg-white shadow-lg focus:outline-none focus:ring-4 focus:ring-white/30"
              />
              <button className="bg-white text-blue-600 hover:bg-blue-50 px-8 py-4 rounded-xl font-bold transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2">
                Subscribe
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
            
            <p className="text-blue-200 text-sm mt-4">
              Free forever. Unsubscribe anytime.
            </p>
          </div>
        </div>
      </div>

      {/* FAQ Section with Schema.org markup for SEO */}
      <div className={`py-20 ${isDarkTheme ? 'bg-[var(--bg-secondary)]' : 'bg-gradient-to-br from-slate-50 via-white to-blue-50'}`}>
        <div className="max-w-3xl mx-auto px-4">
          <FAQSection 
            title="Learning About Real Estate Investing"
            faqs={blogFaqs}
          />
        </div>
      </div>

      {/* CTA Banner for internal linking */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        <CTABanner variant="investor" />
      </div>

      <Footer />
    </div>
  );
}

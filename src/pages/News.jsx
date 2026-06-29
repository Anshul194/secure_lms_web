import React, { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchNews } from '../redux/slices/newsSlice'

const NewsCard = ({ article, variant = 'standard' }) => {
  const cardRef = useRef(null)

  if (variant === 'featured-main') {
    return (
      <Link 
        to={`/news/${article.id || 'featured'}`}
        ref={cardRef}
        className="news-reveal col-span-1 lg:col-span-8 group cursor-pointer block relative h-[400px] md:h-[600px] overflow-hidden"
      >
        <div className="absolute inset-0 z-0">
          <img 
            src={article.image} 
            alt={article.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105 opacity-40 group-hover:opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-dark via-dark/20 to-transparent" />
        </div>
        
        <div className="relative z-10 h-full p-6 md:p-16 flex flex-col justify-end">
          <span className="font-montserrat text-[14px] font-bold text-accent tracking-[0.4em] uppercase mb-6 inline-block">
            {article.category}
          </span>
          <h2 className="font-newsreader text-[clamp(2rem,6vw,4rem)] leading-[0.9] font-extralight transition-colors group-hover:text-accent mb-6 md:mb-10 max-w-[90%]">
            {article.title}
          </h2>
          <p className="font-jetbrains text-xs leading-relaxed text-description tracking-wide max-w-xl opacity-60 group-hover:opacity-100 transition-opacity">
            {article.description}
          </p>
          <div className="flex items-center gap-10 pt-10 border-t border-white/5 mt-10">
             <span className="font-jetbrains text-[9px] text-description/80 font-medium uppercase tracking-[0.2em]">{article.date}</span>
             <span className="font-jetbrains text-[9px] text-description/80 font-medium uppercase tracking-[0.2em]">12.4K VIEWS</span>
             <span className="font-jetbrains text-[9px] text-description/80 font-medium uppercase tracking-[0.2em]">842 LIKES</span>
          </div>
        </div>
      </Link>
    )
  }

  if (variant === 'featured-side') {
    return (
      <Link 
        to={`/news/${article.id || 'featured-side'}`}
        ref={cardRef}
        className="news-reveal col-span-1 lg:col-span-4 group cursor-pointer flex flex-col h-auto md:h-[600px] bg-white/[0.02] border border-white/5 p-6 md:p-10 block"
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-dark/40 mb-10">
          <img 
            src={article.image} 
            alt={article.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105 opacity-60 group-hover:opacity-100"
          />
        </div>
        <div className="flex flex-col gap-6 mt-auto">
          <span className="font-montserrat text-[14px] font-bold text-accent tracking-[0.3em] uppercase">
            {article.category}
          </span>
          <h2 className="font-newsreader text-2xl md:text-4xl leading-[1.1] text-normal transition-colors group-hover:text-accent">
            {article.title}
          </h2>
          <div className="flex items-center gap-6 pt-6 border-t border-white/5">
            <span className="font-jetbrains text-[9px] text-description/80 font-medium uppercase tracking-[0.2em]">{article.date}</span>
            <span className="font-jetbrains text-[9px] text-description/80 font-medium uppercase tracking-[0.2em]">5.1K VIEWS</span>
          </div>
        </div>
      </Link>
    )
  }

  return (
      <Link 
        to={`/news/${article.id}`}
        ref={cardRef}
        className="news-reveal col-span-1 md:col-span-6 lg:col-span-4 group cursor-pointer block"
      >
        <div className="relative aspect-video overflow-hidden mb-8">
          <img 
            src={article.image} 
            alt={article.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 opacity-70 group-hover:opacity-100"
          />
        </div>
        <div className="flex flex-col gap-4">
          <span className="font-montserrat text-[14px] font-bold text-accent tracking-[0.3em] uppercase">
            {article.category}
          </span>
          <h3 className="font-newsreader text-[22px] leading-tight text-normal transition-colors group-hover:text-accent">
            {article.title}
          </h3>
          <p className="font-jetbrains text-[11px] leading-relaxed text-description tracking-wide opacity-60">
            {article.description}
          </p>
          <div className="flex items-center gap-6 pt-10 border-t border-white/5 mt-6">
            <span className="font-jetbrains text-[9px] text-description/80 font-medium uppercase tracking-[0.2em]">{article.date}</span>
            <div className="ml-auto flex gap-6">
               <span className="font-jetbrains text-[8px] text-description/80  tracking-wider uppercase flex items-center gap-2">
                 <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="opacity-40"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                 {article.views}
               </span>
               <span className="font-jetbrains text-[8px] text-description/80  tracking-wider uppercase flex items-center gap-2">
                 <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="opacity-40"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78v0z"/></svg>
                 {article.likes}
               </span>
            </div>
          </div>
        </div>
      </Link>
  )
}

const News = () => {
  const containerRef = useRef(null)
  const [search, setSearch] = useState('')
  const dispatch = useDispatch()
  const { newsList, loading, total, currentPage, totalPages } = useSelector((state) => state.news)

  useEffect(() => {
    dispatch(fetchNews({ page: 1, limit: 12, status: 'active' }))
  }, [dispatch])

  // Map API data to our existing structure
  const formattedArticles = newsList.map(n => ({
    id: n.slug || n._id,
    category: n.categories?.[0]?.toUpperCase() || 'GENERAL',
    title: n.title,
    description: n.summary?.replace(/<[^>]*>?/gm, '')?.replace('[&hellip;]', '...'), // Clean HTML from summary
    date: new Date(n.publishedAt || n.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase(),
    views: n.stats?.views >= 1000 ? (n.stats.views / 1000).toFixed(1) + 'K' : n.stats?.views || '0',
    likes: n.stats?.likes || '0',
    image: (() => {
        const url = n.imageUrl || n.coverImage || n.image;
        if (!url) return '/news_placeholder.png';
        const rawBase = import.meta.env.VITE_BASE_URL || import.meta.env.VITE_API_BASE || 'https://api.edrilla.com';
        const baseUrl = rawBase.replace(/\/api\/v1\/?$/, '');
        const finalUrl = url.startsWith('http') ? url : `${baseUrl}/uploads/news/${url}`;
        return encodeURI(finalUrl);
    })()
  }))

  const featuredMain = formattedArticles[0]
  const featuredSide = formattedArticles[1]
  const gridArticles = formattedArticles.slice(2)

  // Infinite Scroll Logic
  const observerTarget = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && !loading && currentPage < totalPages) {
          dispatch(fetchNews({ page: currentPage + 1, limit: 12, status: 'active' }))
        }
      },
      { threshold: 0.1 }
    )

    if (observerTarget.current) {
      observer.observe(observerTarget.current)
    }

    return () => observer.disconnect()
  }, [dispatch, currentPage, totalPages, loading])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <div ref={containerRef} className="min-h-screen bg-dark pt-28 md:pt-36 pb-24 px-4 md:px-12 lg:px-20 overflow-x-hidden">
      <div className="max-w-7xl mx-auto">
        
        {/* News Header - Restored Interlocking Editorial Style */}
        <div className="mb-20">
            <span className="font-montserrat text-[14px] font-bold text-accent tracking-[0.6em] uppercase mb-10 block text-center md:text-left">
              ARCHIVE 2024
            </span>
            
            <div className="relative">
              <h1 className="font-newsreader text-[clamp(2.8rem,10vw,9rem)] leading-[0.75] font-extralight select-none">
                <span className="block">Latest</span>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 md:gap-0 mt-2 md:-mt-2">
                  <div className="relative">
                    <span className="whitespace-nowrap block">Dispatches</span>
                    {/* <div className="absolute -bottom-4 md:bottom-2 left-0 w-full h-[1px] bg-accent/20 news-item-reveal opacity-0" /> */}
                  </div>
                  
                  {/* Search: Repositioned to bottom-right baseline */}
                  <div className="w-full md:w-[480px] group relative md:mb-6">
                    <input 
                      type="text" 
                      placeholder="Search news by topic..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full bg-transparent border-b border-white/10 py-3 font-newsreader italic text-xl text-normal focus:outline-none focus:border-accent transition-all duration-500 placeholder:text-description"
                    />
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="absolute right-0 top-1/2 -translate-y-1/2 opacity-30 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
                      <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
                    </svg>
                  </div>
                </div>
              </h1>
            </div>
        </div>

        {/* Featured Section */}
        {featuredMain && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-24 mb-32 mt-12">
              <NewsCard article={featuredMain} variant="featured-main" />
              {featuredSide && <NewsCard article={featuredSide} variant="featured-side" />}
          </div>
        )}

        {loading && newsList.length === 0 && (
          <div className="py-20 flex justify-center">
             <div className="w-1 px-10 h-[1px] bg-white/5" />
          </div>
        )}

        {/* Supporting Grid */}
        <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-8 lg:gap-x-20 lg:gap-y-32 mb-20">
            {gridArticles.map((article) => (
              <NewsCard key={article.id} article={article} />
            ))}
        </div>

        {/* Scroll Sentinel */}
        <div ref={observerTarget} className="py-20 flex flex-col items-center justify-center gap-4 border-t border-white/5">
            {loading ? (
                <div className="flex flex-col items-center gap-4">
                    <div className="w-6 h-6 border border-accent/20 border-t-accent rounded-full animate-spin" />
                </div>
            ) : currentPage < totalPages ? (
                <span className="font-jetbrains text-[9px] text-description/80 tracking-[0.4em] uppercase">SCROLL TO UNLOCK ARCHIVE</span>
            ) : (
                <span className="font-jetbrains text-[9px] text-description/20 tracking-[0.4em] uppercase">END OF INTELLIGENCE DOSSIER</span>
            )}
        </div>

        {/* Pagination / Footer */}
        <div className="news-header-reveal flex flex-col md:flex-row items-center justify-between pt-16 border-t border-white/10 gap-10">
            <button className="flex items-center gap-4 group">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="group-hover:-translate-x-2 transition-transform duration-500">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              <span className="font-jetbrains text-[9px] font-bold tracking-[0.4em] uppercase text-description/80 group-hover:text-normal transition-colors">PREVIOUS DISPATCH</span>
            </button>

            <div className="flex items-center gap-8 font-jetbrains text-[9px] font-bold tracking-[0.3em] text-description/30">
               {[...Array(totalPages)].map((_, i) => (
                 <button 
                  key={i} 
                  onClick={() => dispatch(fetchNews({ page: i + 1 }))}
                  className={`transition-colors ${currentPage === i + 1 ? 'text-accent' : 'hover:text-normal'}`}
                 >
                   {(i + 1).toString().padStart(2, '0')}
                 </button>
               ))}
            </div>

            <button className="flex items-center gap-4 group text-right">
              <span className="font-jetbrains text-[9px] font-bold tracking-[0.4em] uppercase text-description/80 group-hover:text-normal transition-colors">NEXT DISPATCH</span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="group-hover:translate-x-2 transition-transform duration-500">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
        </div>

      </div>
    </div>
  )
}

export default News

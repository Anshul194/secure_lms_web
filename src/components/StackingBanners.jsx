import React, { useRef, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTransform, motion, useScroll } from 'framer-motion'
import RollingText from './RollingText'
import authorizedFetch from '../utils/apiClient'

let featuredFetched = false

// ─── Single Card ────────────────────────────────────────────────────────────
const BannerCard = ({ banner, i, total, progress, onNavigate }) => {
  const cardRef = useRef(null)

  // Scale each card down as later cards scroll in
  // The last card never shrinks; earlier cards shrink progressively
  const targetScale = 1 - (total - i) * 0.04
  const scale = useTransform(progress, [i / total, 1], [1, targetScale])

  // Image parallax: zoom out as card scrolls into view
  const { scrollYProgress: cardProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'start start'],
  })
  const imageScale = useTransform(cardProgress, [0, 1], [1.15, 1])

  return (
    // Wrapper: compact height on mobile, aligned to top to remove gaps; full viewport centering on desktop
    <div
      ref={cardRef}
      className="h-[68vh] md:h-screen flex items-start justify-center md:items-center sticky top-0 pt-6 md:pt-0"
    >
      <motion.div
        style={{
          scale,
          // ✅ KEY: card positions itself offset from center using i * 25px
          // This is what creates the visible "stack" peek of previous cards
          top: `calc(5vh + ${i * 25}px)`,
        }}
        className="relative w-[100%] md:w-[700px] h-[60vh] md:h-[65vh] mx-auto rounded-[2.5rem] overflow-hidden border border-white/10 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.8)] bg-dark origin-top"
      >
        {/* Image with parallax zoom */}
        <div className="relative w-full h-full overflow-hidden">
          <motion.div className="w-full h-full" style={{ scale: imageScale }}>
            <img
              src={banner.image}
              alt={banner.title}
              className="w-full h-full object-cover object-center block"
            />
          </motion.div>
          {/* Bottom fade */}
          <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-dark to-transparent pointer-events-none" />
        </div>

        {/* CTA Button */}
        <div className="absolute bottom-5 left-5 pointer-events-auto">
          <button
            className="px-8 py-5 rounded-none font-montserrat text-[14px] font-bold tracking-[0.2em] relative group/btn overflow-hidden transition-all hover:scale-105 active:scale-95 bg-accent text-dark w-fit"
            onClick={() => onNavigate(banner.id)}
          >
            <RollingText text="START THE MODULE" className="relative z-10" />
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover/btn:translate-y-0 transition-transform duration-500" />
          </button>
        </div>
      </motion.div>
    </div>
  )
}

// ─── Main Section ────────────────────────────────────────────────────────────
const StackingBanners = () => {
  const containerRef = useRef(null)
  const [featured, setFeatured] = useState([])
  const navigate = useNavigate()

  // Track scroll progress across the entire stacking section
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  })

  const getImageUrl = (thumb) => {
    if (!thumb) return null
    try {
      if (/^https?:\/\//i.test(thumb)) return thumb
      return `https://api.edrilla.com/${thumb}`
    } catch {
      return null
    }
  }

  const stripHTML = (str) =>
    typeof str === 'string' ? str.replace(/<[^>]*>?/gm, '') : ''

  useEffect(() => {
    if (featuredFetched) return
    featuredFetched = true
    const load = async () => {
      try {
        const res = await authorizedFetch('/courses?isFeatured=true&page=1&limit=10')
        if (!res.ok) return
        const data = await res.json()
        const raw = data?.data?.data || data?.data || data?.results || data || []
        setFeatured(raw)
      } catch (e) {
        console.error('Failed to load featured courses', e)
      }
    }
    load()
  }, [])

  const items = featured.slice(0, 3).map((c) => ({
    id: c._id || c.id,
    title: c.title,
    description: stripHTML(c.shortDescription || c.description || ''),
    image: getImageUrl(c.thumbnail),
  }))

  return (
    <section
      ref={containerRef}
      className="relative max-w-7xl py-20 mx-auto w-full bg-dark"
    >
      <div className="flex flex-col md:flex-row gap-16 md:gap-24 px-4 md:px-20">

        {/* ── Left: Sticky heading ── */}
        <div className="md:w-[45%] md:sticky md:top-24 md:h-fit z-30 pt-10 pb-6 md:py-20">
          {/* Ghost Text Background */}
          {/* <div className="absolute -top-10 -left-10 pointer-events-none select-none opacity-[0.08] font-newsreader italic text-[15rem] leading-none text-normal">
            01
          </div> */}

          <div className="flex flex-col gap-14 relative z-10">
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                 <div className="w-8 h-[1px] bg-accent/40" />
                 <span className="font-jetbrains text-[10px] text-accent tracking-[0.5em] uppercase opacity-80">Selected for You</span>
              </div>
              <h2 className="font-newsreader text-6xl md:text-8xl italic text-normal leading-[0.8] tracking-tighter">
                The <br />
                <span className="text-accent ml-8">Selection</span>
              </h2>
            </div>

            <div className="relative pl-8">
              {/* Terminal Style Line Accent */}
              <div className="absolute left-0 top-0 bottom-0 w-[1px] bg-gradient-to-b from-accent/60 via-accent/10 to-transparent" />
              <div className="absolute left-[-3px] top-0 w-[7px] h-[7px] rounded-full bg-accent animate-pulse shadow-[0_0_15px_rgba(177,189,74,0.6)]" />
              
              <p className="font-jetbrains text-[11px] text-white/80 tracking-[0.2em] leading-[2.2] uppercase max-w-sm">
                A hand-picked collection of lessons built to help you grow faster. 
                Learn the best strategies from our most popular courses.
              </p>
            </div>

            <div className="pt-6 flex items-center gap-8 group/all">
              <button
                onClick={() => navigate('/courses')}
                className="px-12 py-6 rounded-none font-montserrat text-[12px] font-bold tracking-[0.3em] relative group/btn overflow-hidden transition-all hover:scale-105 active:scale-95 bg-accent text-dark w-fit shadow-[0_10px_40px_rgba(177,189,74,0.15)]"
              >
                <RollingText text="EXPLORE ALL" className="relative z-10" />
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover/btn:translate-y-0 transition-transform duration-500" />
              </button>
              
              <div className="flex flex-col gap-1.5 opacity-30 group-hover/all:opacity-100 transition-opacity duration-700">
                 <div className="w-12 h-[1px] bg-accent group-hover/all:w-20 transition-all duration-700 ease-in-out" />
                 <div className="w-8 h-[1px] bg-accent group-hover/all:w-14 transition-all duration-700 delay-100 ease-in-out" />
              </div>
            </div>
          </div>
        </div>

        {/* ── Right: Stacking cards ── */}
        {/* 
          Each card wrapper is `h-screen sticky top-0`.
          The motion.div INSIDE offsets itself with `top: calc(-5vh + i*25px)`.
          This means:
            Card 0 → top: -5vh + 0px   (highest)
            Card 1 → top: -5vh + 25px  (25px lower — card 0 peeks above)
            Card 2 → top: -5vh + 50px  (50px lower — card 1 peeks above)
          As you scroll, previous cards scale down via scrollYProgress.
        */}
        <div className="md:w-[65%]">
          {items.map((banner, i) => (
            <BannerCard
              key={banner.id}
              banner={banner}
              i={i}
              total={items.length}
              progress={scrollYProgress}
              onNavigate={(id) => navigate(`/course-detail/${id}`)}
            />
          ))}
        </div>

      </div>
    </section>
  )
}

export default StackingBanners
import React, { useEffect, useRef, useState, useLayoutEffect } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCourses } from '../redux/slices/courseSlice'
import RollingText from '../components/RollingText'
import CourseCard from '../components/CourseCard'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import EventHero from '../components/EventHero'
import { eventData } from '../constants/events'

const courseData = [
  {
    id: 1,
    category: 'EDITORIAL DESIGN',
    title: 'The Architecture of the Page',
    description: 'Mastering grid systems and visual tension in high-end publishing.',
    price: '$249.00',
    image: '/courses/architecture.png',
    isNew: true,
  },
  {
    id: 2,
    category: 'TYPOGRAPHY',
    title: 'The Romantic Serif',
    description: 'History and application of intricate display typefaces in digital systems.',
    price: '$189.00',
    image: '/courses/typography.png',
  },
  {
    id: 3,
    category: 'CURATION',
    title: 'The Digital Curator',
    description: 'Transitioning from content manager to high-end content architect.',
    price: '$322.00',
    image: '/courses/curator.png',
  },
  {
    id: 4,
    category: 'ART DIRECTION',
    title: 'Visual Narrative & Identity',
    description: 'Building cohesive brand worlds through cinematic storytelling.',
    price: '$599.00',
    image: '/courses/narrative.png',
  },
  {
    id: 5,
    category: 'DIGITAL ART',
    title: 'Motion & Tonal Stacking',
    description: 'Creating depth and atmosphere without traditional drop shadows.',
    price: '$420.00',
    image: '/courses/motion.png',
  },
  {
    id: 6,
    category: 'PROFESSIONAL PRACTICE',
    title: 'Pricing the Premium',
    description: 'The economics of high-end design services and luxury positioning.',
    price: '$144.00',
    image: '/courses/pricing.png',
  }
]


const DashboardCourses = () => {
  const dispatch = useDispatch()
  const { courses, loading, error } = useSelector((state) => state.courses)
  const containerRef = useRef(null)
  const [activeFilter, setActiveFilter] = useState('ALL COURSES')
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [selectedDifficulty, setSelectedDifficulty] = useState('All')
  const [selectedDuration, setSelectedDuration] = useState('All hours')

  useLayoutEffect(() => {
    dispatch(fetchCourses({ list: true }))
    window.scrollTo(0, 0)
    
    const ctx = gsap.context(() => {
      // 1. Hero Entrance
      gsap.fromTo('.courses-hero > *', 
        { y: 60, autoAlpha: 0, filter: 'blur(15px)' },
        { y: 0, autoAlpha: 1, filter: 'blur(0px)', stagger: 0.15, duration: 1.5, ease: 'expo.out' }
      )

      // 2. Filter Row Entrance
      gsap.fromTo('.course-filter-reveal', 
        { y: 30, autoAlpha: 0, filter: 'blur(10px)' },
        { y: 0, autoAlpha: 1, filter: 'blur(0px)', duration: 1, ease: 'power3.out', stagger: 0.08, delay: 0.2 }
      )
      
      // 3. Grid Entrance
      gsap.fromTo('.course-grid > *', 
        { y: 40, autoAlpha: 0, filter: 'blur(10px)' },
        { 
          scrollTrigger: { trigger: '.course-grid', start: 'top 85%' },
          y: 0, autoAlpha: 1, filter: 'blur(0px)', stagger: 0.1, duration: 1.2, ease: 'power3.out' 
        }
      )
    }, containerRef)

    return () => ctx.revert()
  }, [])

  return (
    <div ref={containerRef} className="min-h-screen bg-dark selection:bg-accent/40 selection:text-white">
      <DashboardHeader />
      
      {/* Dynamic Event Hero Banner */}
      <EventHero events={eventData} />

      <main className="pt-12 pb-4 px-4">
        {/* 1. Page Header */}
        <div className="courses-hero max-w-[1600px] mx-auto mb-16 flex flex-col md:flex-row md:items-end justify-between items-start gap-8">
          <div className="space-y-4">
             <p className="font-jetbrains text-[8px] text-accent uppercase tracking-[0.6em] font-black italic">Curated Catalog</p>
             <h1 className="font-newsreader italic text-7xl md:text-8xl text-normal font-extralight tracking-tighter leading-[0.9] uppercase">
                Our Courses
             </h1>
          </div>
          
          <div className="flex gap-16 items-center self-end md:self-auto pb-4">
             <div className="text-right group relative">
                <p className="font-jetbrains text-[8px] text-accent/60 uppercase tracking-[0.4em] mb-2">Available</p>
                <p className="font-newsreader italic text-5xl text-normal leading-none font-thin tracking-tighter">18</p>
                <div className="absolute -bottom-2 right-0 w-12 h-[1px] bg-white/10 group-hover:w-full group-hover:bg-accent/40 transition-all duration-700" />
             </div>
             <div className="text-right group relative">
                <p className="font-jetbrains text-[8px] text-accent/60 uppercase tracking-[0.4em] mb-2">New Today</p>
                <p className="font-newsreader italic text-5xl text-normal leading-none font-thin tracking-tighter">02</p>
                <div className="absolute -bottom-2 right-0 w-12 h-[1px] bg-white/10 group-hover:w-full group-hover:bg-accent/40 transition-all duration-700" />
             </div>
          </div>
        </div>

        {/* 2. Tactical Filter Bar */}
        <div className="course-filter-reveal max-w-[1600px] mx-auto flex flex-col md:flex-row justify-between items-center py-8 border-y border-white/[0.08] gap-8 mb-20 opacity-0 invisible">
           <div className="flex items-center gap-4 bg-white/[0.03] p-1.5 rounded-full border border-white/5 overflow-x-auto scrollbar-hide">
              {['ALL COURSES', 'BUSINESS', 'DIGITAL MARKETING'].map((tab) => (
                 <button 
                   key={tab}
                   onClick={() => setActiveFilter(tab)}
                   className={`font-jetbrains text-[9px] font-black uppercase tracking-[0.3em] transition-all relative px-6 py-2.5 rounded-full whitespace-nowrap
                     ${activeFilter === tab ? 'text-dark bg-accent shadow-[0_0_20px_rgba(177,227,70,0.3)]' : 'text-description/80 hover:text-normal hover:bg-white/5'}`}
                 >
                    {tab}
                 </button>
              ))}
           </div>
           
           <div className="flex items-center gap-10">
              <span className="font-jetbrains text-[9px] text-description/80 uppercase tracking-[0.3em]">
                 Showing {courses?.length || 0} Courses
              </span>
              <button 
                onClick={() => setShowAdvanced(!showAdvanced)}
                className={`flex items-center gap-3 font-montserrat text-[11px] text-description font-bold tracking-[0.2em] transition-colors group/filters ${showAdvanced ? 'text-accent' : 'hover:text-accent'}`}
              >
                <svg width="18" height="12" viewBox="0 0 24 16" fill="none" className={`transition-transform duration-500 ${showAdvanced ? 'rotate-180 scale-110' : 'group-hover/filters:scale-110'}`}>
                  <path d="M4 4H20M7 8H17M10 12H14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
                </svg>
                <RollingText text={showAdvanced ? "HIDE OPTIONS" : "ADVANCED FILTERS"} />
              </button>
           </div>
        </div>

        {/* 2.1 Collapsible Advanced Filters Drawer (Replicated from Website) */}
        <div 
          className={`overflow-hidden transition-all duration-700 ease-memo ${showAdvanced ? 'max-h-[600px] opacity-100 mb-20' : 'max-h-0 opacity-0'}`}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 py-12 border-b border-white/5 mx-auto max-w-[1600px]">
             {/* Difficulty Section */}
             <div className="flex flex-col gap-8">
                <div className="flex items-center gap-4">
                   <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-accent">
                      <path d="M13 18L13 6M13 6L11 9M13 6L15 9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M5 18L5 12M5 12L3 15M5 12L7 15" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M21 18L21 2M21 2L19 5M21 2L23 5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                   </svg>
                   <h3 className="font-newsreader text-2xl italic text-normal font-extralight tracking-tight">Difficulty</h3>
                </div>
                
                <div className="flex flex-wrap gap-3">
                   {['All', 'Beginner', 'Intermediate', 'Advanced'].map((level) => (
                     <button
                       key={level}
                       onClick={() => setSelectedDifficulty(level)}
                       className={`px-8 py-4 font-montserrat text-[11px] font-bold tracking-[0.2em] border transition-all duration-500 uppercase rounded-[2px] ${
                         selectedDifficulty === level 
                         ? 'bg-accent text-dark border-accent' 
                         : 'text-description border-white/10 hover:border-white/20 hover:text-normal'
                       }`}
                     >
                       {level}
                     </button>
                   ))}
                </div>
             </div>

             {/* Duration Section */}
             <div className="flex flex-col gap-8">
                <div className="flex items-center gap-4">
                   <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-accent">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5"/>
                      <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                   </svg>
                   <h3 className="font-newsreader text-2xl italic text-normal font-extralight tracking-tight">Duration</h3>
                </div>
                
                <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                   {['All hours', '0-2 hours', '2-5 hours', '5-10 hours', '10-20 hours', '20+ hours'].map((range) => (
                     <div 
                       key={range}
                       onClick={() => setSelectedDuration(range)}
                       className="flex items-center gap-4 cursor-pointer group/dur"
                     >
                        <div className={`w-4 h-4 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                          selectedDuration === range ? 'border-accent bg-accent/10' : 'border-white/10 group-hover/dur:border-white/30'
                        }`}>
                           <div className={`w-1.5 h-1.5 rounded-full bg-accent transition-transform duration-300 ${
                             selectedDuration === range ? 'scale-100' : 'scale-0'
                           }`} />
                        </div>
                        <span className={`font-montserrat text-[11px] tracking-[0.1em] transition-colors ${
                          selectedDuration === range ? 'text-normal font-bold' : 'text-description group-hover/dur:text-normal'
                        }`}>
                          {range}
                        </span>
                     </div>
                   ))}
                </div>
             </div>
          </div>
        </div>

        {/* 3. Asymmetrical Masonry Grid */}
        <div className="course-grid max-w-[1600px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-32">
          {loading ? (
            <div className="col-span-full text-center py-20 text-accent font-montserrat">LOADING COURSES...</div>
          ) : error ? (
            <div className="col-span-full text-center py-20 text-red-500 font-montserrat">FAILED TO LOAD COURSES</div>
          ) : courses && courses.length > 0 ? (
            courses.map((item) => (
              <CourseCard 
                key={item._id || item.id} 
                item={{
                  id: item._id || item.id,
                  title: item.title,
                  category: item.category?.name || item.category || 'COURSE',
                  description: item.shortDescription || item.description,
                  price: item.salePrice ? `₹${item.salePrice}` : item.price ? `₹${item.price}` : 'FREE',
                  image: (() => {
                      const thumb = item.thumbnail;
                      if (!thumb) return '/herocard.png';
                      if (thumb.startsWith('http')) return thumb;
                      const rawBase = import.meta.env.VITE_BASE_URL || import.meta.env.VITE_API_BASE || 'https://api.edrilla.com';
                      const baseUrl = rawBase.replace(/\/api\/v1\/?$/, '');
                      return `${baseUrl}${thumb.startsWith('/') ? '' : '/'}${thumb}`;
                  })(),
                  isNew: true,
                }} 
              />
            ))
          ) : (
            <div className="col-span-full text-center py-20 text-description font-montserrat">NO COURSES AVAILABLE</div>
          )}
        </div>
      </main>
    </div>
  )
}

export default DashboardCourses

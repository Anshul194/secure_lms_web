import React, { useEffect, useState, useLayoutEffect, useMemo } from 'react'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import { useNavigate } from 'react-router-dom'
import { gsap } from 'gsap'
import { useDispatch, useSelector } from 'react-redux'
import { fetchMyEnrollments } from '../redux/slices/enrollmentSlice'

import DashboardLoading from '../components/dashboard/DashboardLoading'

const MyCourses = () => {
  const dispatch = useDispatch()
  const { enrollments, loading, error } = useSelector((state) => state.enrollment)
  const [activeFilter, setActiveFilter] = useState('ALL COURSES')
  const navigate = useNavigate()

  useEffect(() => {
    dispatch(fetchMyEnrollments())
  }, [dispatch])

  // Filter Logic
  const filteredEnrollments = useMemo(() => {
    return enrollments.filter(item => {
      if (!item.course) return false // Hide legacy/deleted courses from curriculum view
      if (activeFilter === 'ALL COURSES') return true
      if (activeFilter === 'IN PROGRESS') return item.progressPercentage < 100
      if (activeFilter === 'COMPLETED') return item.iscompleted || item.progressPercentage === 100
      return true
    })
  }, [enrollments, activeFilter])

  // Statistics
  const activeCount = useMemo(() => enrollments.filter(item => item.status === 'active' && item.course).length, [enrollments])
  const avgProgress = useMemo(() => {
    return enrollments.length > 0 
      ? Math.round(enrollments.reduce((acc, item) => acc + (item.progressPercentage || 0), 0) / enrollments.length) 
      : 0
  }, [enrollments])

  useLayoutEffect(() => {
    if (loading) return

    // Archival Reveal Sequence
    let ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out', duration: 1.2 } })
      
      tl.fromTo('.curriculum-header', { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1 }, 0.2)
      tl.fromTo('.filter-bar', { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1 }, '-=0.8')
      tl.fromTo('.course-card', { y: 40, autoAlpha: 0, rotateX: -4 }, { y: 0, autoAlpha: 1, rotateX: 0, stagger: 0.1 }, '-=0.6')
      tl.fromTo('.studio-cta', { y: 50, autoAlpha: 0 }, { y: 0, autoAlpha: 1 }, '-=0.4')
    })

    return () => ctx.revert()
  }, [loading, activeFilter])

  return (
    <div className="min-h-screen bg-dark selection:bg-accent/40 selection:text-white relative">
      <DashboardHeader />
      
      <main className="pt-24 pb-4 px-4">
        <div className="max-w-[1600px] mx-auto space-y-12">
          
          {/* CURRICULUM DOSSIER HEADER */}
          <div className="flex flex-col md:flex-row md:items-end justify-between items-start gap-8 curriculum-header opacity-0 invisible">
            <div className="space-y-4">
               <p className="font-jetbrains text-[8px] text-accent uppercase tracking-[0.6em] font-black italic">Continuing Education</p>
               <h1 className="font-newsreader italic text-3xl md:text-6xl text-normal font-extralight tracking-tight leading-none uppercase">
                   My Curriculum
               </h1>
            </div>
            
            <div className="flex gap-8 md:gap-16 items-center self-end md:self-auto">
               <div className="text-right group relative">
                  <p className="font-jetbrains text-[8px] text-accent/60 uppercase tracking-[0.4em] mb-2 group-hover:text-accent transition-colors">Active Courses</p>
                  <p className="font-newsreader italic text-3xl md:text-5xl text-normal leading-none font-thin tracking-tighter">
                     {activeCount < 10 ? `0${activeCount}` : activeCount}
                  </p>
                  <div className="absolute -bottom-2 right-0 w-12 h-[1px] bg-white/10 group-hover:w-full group-hover:bg-accent/40 transition-all duration-700" />
               </div>
               <div className="text-right group relative">
                  <p className="font-jetbrains text-[8px] text-accent/60 uppercase tracking-[0.4em] mb-2 group-hover:text-accent transition-colors">Completion Rate</p>
                  <p className="font-newsreader italic text-3xl md:text-5xl text-normal leading-none font-thin tracking-tighter">{avgProgress}<span className="text-accent">%</span></p>
                  <div className="absolute -bottom-2 right-0 w-12 h-[1px] bg-white/10 group-hover:w-full group-hover:bg-accent/40 transition-all duration-700" />
               </div>
            </div>
          </div>

          {/* TACTICAL FILTER BAR */}
          <div className="filter-bar flex flex-col md:flex-row justify-between items-center py-6 border-y border-white/[0.08] gap-6 opacity-0 invisible">
             <div className="relative group w-full md:w-auto flex items-center">
                <div className="relative flex-1 md:w-80 group">
                  <input 
                    type="text" 
                    placeholder="SEARCH ARCHIVE" 
                    className="bg-white/[0.03] border border-white/10 focus:border-accent/40 outline-none font-montserrat text-[11px] text-normal placeholder:text-normal/40 pl-10 pr-4 py-3.5 w-full tracking-[0.2em] uppercase transition-all duration-300"
                  />
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="absolute left-4 top-1/2 -translate-y-1/2 text-accent/40 group-focus-within:text-accent transition-colors"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                </div>
                <button className="bg-white/[0.05] border border-white/10 border-l-0 px-6 py-3.5 font-jetbrains text-[9px] font-black text-accent uppercase tracking-widest hover:bg-accent hover:text-dark transition-all duration-300">
                  Search
                </button>
             </div>
             
             <div className="w-full md:w-auto overflow-x-auto no-scrollbar scrollbar-hide">
                <div className="flex items-center gap-4 bg-white/[0.03] p-1.5  border border-white/5 min-w-max md:min-w-0 pr-6 md:pr-1.5">
                   {['ALL COURSES', 'IN PROGRESS', 'COMPLETED', 'WISHLIST'].map((tab) => (
                      <button 
                        key={tab}
                        onClick={() => setActiveFilter(tab)}
                        className={`font-jetbrains text-[9px] font-black uppercase tracking-[0.3em] transition-all relative px-6 py-2.5  whitespace-nowrap
                          ${activeFilter === tab ? 'text-dark bg-accent shadow-[0_0_20px_rgba(177,227,70,0.3)]' : 'text-description/80 hover:text-normal hover:bg-white/5'}`}
                      >
                         {tab}
                      </button>
                   ))}
                </div>
             </div>
          </div>
          {/* ARCHIVAL GRID FLOW */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 min-h-[400px] relative">
             {loading && (
                <div className="col-span-full">
                   <DashboardLoading />
                </div>
             )}

             {!loading && filteredEnrollments.length === 0 && (
                <div className="col-span-full flex flex-col items-center justify-center py-32 space-y-6">
                   <div className="w-16 h-16 border border-white/10 flex items-center justify-center opacity-20">
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M12 2v20M17 5H9.5a4.5 4.5 0 000 9h5a4.5 4.5 0 010 9H6" /></svg>
                   </div>
                   <p className="font-jetbrains text-[9px] text-description/80 uppercase tracking-[0.4em]">No Active Modules Found in Archive</p>
                </div>
             )}

             {filteredEnrollments.map((item, i) => (
                <div key={item._id || i} className="course-card group bg-[#0d0d0d] border border-white/[0.05] transition-all duration-700 relative overflow-hidden opacity-0 invisible hover:border-accent/20 rounded-[2px] flex flex-col min-h-[580px]">
                   {/* Background Gradient on Hover */}
                   <div className="absolute inset-0 bg-gradient-to-br from-accent/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000 pointer-events-none" />
                   
                   {/* 1. Image Section */}
                   <div className="w-full aspect-[16/10] relative overflow-hidden border-b border-white/5 shrink-0">
                      <img 
                        src={(() => {
                            const thumb = item.course?.thumbnail;
                            if (!thumb) return '/news_placeholder.png';
                            if (thumb.startsWith('http')) return thumb;
                            const rawBase = import.meta.env.VITE_BASE_URL || import.meta.env.VITE_API_BASE || 'https://api.edrilla.com';
                            const baseUrl = rawBase.replace(/\/api\/v1\/?$/, '');
                            return `${baseUrl}${thumb.startsWith('/') ? '' : '/'}${thumb}`;
                        })()} 
                        alt={item.course?.title} 
                        className="w-full h-full object-cover opacity-100 group-hover:scale-105 transition-all duration-1000" 
                      />
                      <div className="absolute inset-0 bg-dark/20 mix-blend-overlay" />
                   </div>
 
                   {/* 2. Text Content */}
                   <div className="p-8 flex flex-col flex-grow space-y-8 z-10 relative">
                      <div className="space-y-6">
                         {/* Status Badge */}
                         <div className="inline-flex items-center gap-2 bg-[#b1e346] px-4 py-1.5 shadow-[0_0_20px_rgba(177,227,70,0.1)]">
                            <span className="font-jetbrains text-[9px] text-[#0d0d0d] font-black uppercase tracking-widest leading-none">
                               {item.iscompleted ? 'Completed' : 'In Progress'}
                            </span>
                         </div>
  
                         <h2 className="font-newsreader italic text-3xl text-normal group-hover:text-accent transition-all duration-500 leading-tight font-extralight tracking-tighter overflow-hidden">
                            {item.course?.title}
                         </h2>
  
                         {/* Metadata Grid */}
                         <div className="grid grid-cols-1 gap-y-4 pt-2">
                            <div className="flex flex-wrap gap-x-8 gap-y-3">
                               <div className="flex items-center gap-3 text-description/80">
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent/60 opacity-60"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                                  <span className="font-montserrat text-[10px] font-bold tracking-widest uppercase">
                                     ENROLLED: {item.enrolledAt ? new Date(item.enrolledAt).toLocaleDateString() : 'N/A'}
                                  </span>
                               </div>
                               <div className="flex items-center gap-3 text-description/80">
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent/60 opacity-60"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
                                  <span className="font-montserrat text-[10px] font-bold tracking-widest uppercase">{item.course?.difficulty || 'Medium'}</span>
                               </div>
                               {/* <div className="flex items-center gap-3 text-description/80">
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent/60 opacity-60"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                                  <span className="font-montserrat text-[10px] font-bold tracking-widest uppercase">{item.course?.duration || 0} MINS</span>
                               </div> */}
                            </div>
 
                            <div className="flex flex-wrap gap-x-8 gap-y-3 pt-1">
                               <div className="flex items-center gap-3 text-[#ff5f5f]">
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="opacity-80"><path d="M19 4H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2z"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/></svg>
                                  <span className="font-montserrat text-[10px] font-bold tracking-widest uppercase truncate max-w-[150px]">
                                     EXPIRES: {item.accessExpiry ? new Date(item.accessExpiry).toLocaleDateString() : 'LIFETIME'}
                                  </span>
                               </div>
                               {/* <div className="flex items-center gap-3 text-description/80">
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent/60 opacity-60"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3L15.5 7.5z"/></svg>
                                  <span className="font-montserrat text-[10px] font-bold tracking-widest uppercase italic">ACC: {item.accessType?.toUpperCase()}</span>
                               </div> */}
                            </div>
 
                            <div className="flex items-center gap-3 text-normal/90 pt-1">
                               <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent/80"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                               <span className="font-montserrat text-[10px] font-bold tracking-widest uppercase">STATUS: {item.status}</span>
                            </div>
                         </div>
                      </div>
  
                      {/* Progress Area */}
                      <div className="space-y-3 pt-4 mt-auto">
                         <div className="flex justify-between items-center font-jetbrains text-[10px] font-bold tracking-widest uppercase">
                            <span className="text-description/80">Calibration</span>
                            <span className="text-normal font-black">{Math.round(item.progressPercentage || 0)}%</span>
                         </div>
                         <div className="h-1 bg-white/[0.05] relative overflow-hidden">
                            <div 
                               className="absolute top-0 left-0 h-full bg-[#b1e346] transition-all duration-[1.5s] ease-out shadow-[0_0_10px_rgba(177,227,70,0.4)]" 
                               style={{ width: `${item.progressPercentage || 0}%` }} 
                            />
                         </div>
                      </div>
  
                      {/* Action Link */}
                      <div className="pt-4">
                         <button 
                            onClick={() => navigate(`/dashboard/course/${item.courseId}`)}
                            className="group/btn relative bg-[#b1e346] text-[#0d0d0d] px-8 py-4 font-jetbrains text-[10px] font-black uppercase tracking-[0.4em] hover:scale-[1.02] active:scale-95 transition-all duration-500 w-full text-center shadow-[0_10px_30px_rgba(177,227,70,0.1)] rounded-[1px]"
                         >
                            Continue Learning
                         </button>
                      </div>
                   </div>
                </div>
             ))}
          </div>

          {/* STUDIO EXPANSION CTA */}
          {/* <div className="studio-cta pt-32 pb-20 border-t border-white/5 grid grid-cols-1 lg:grid-cols-2 items-center gap-20 opacity-0 invisible">
             <div className="space-y-8">
                <h2 className="font-newsreader italic text-7xl md:text-8xl text-normal font-extralight tracking-tighter leading-[0.9]">
                   Expand your <br /> <span className="text-accent">creative horizon.</span>
                </h2>
                <p className="font-jetbrains text-[11px] text-description/80  leading-[2] uppercase tracking-widest max-w-md">
                   New modules are curated weekly. Discover the intersection of technology, design, and classical theory in our latest Archive additions.
                </p>
                <div className="pt-6">
                   <button className="px-12 py-5 border border-white/10 font-montserrat text-[14px] font-bold tracking-[0.4em] uppercase text-description/80 hover:text-normal hover:bg-white/5 transition-all duration-500 rounded-[2px]">
                      Explore Studio
                   </button>
                </div>
             </div>
             
             <div className="relative group overflow-hidden border border-white/5 aspect-square lg:aspect-auto h-full min-h-[400px]">
                <img 
                  src="https://images.unsplash.com/photo-1502673530728-f79b4cab31b1?auto=format&fit=crop&q=80&w=1200" 
                  alt="Abstract Studio Expansion" 
                  className="w-full h-full object-cover opacity-100 group-hover:opacity-100 group-hover:scale-105 transition-all duration-[2s]"
                />
                <div className="absolute inset-0 bg-dark/40 mix-blend-multiply" />
                <div className="absolute inset-0 bg-gradient-to-tr from-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
             </div>
          </div> */}

        </div>
      </main>
    </div>
  )
}

export default MyCourses

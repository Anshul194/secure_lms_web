import React, { useState, useEffect } from 'react'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import DashboardLoading from '../components/dashboard/DashboardLoading'
import { gsap } from 'gsap'
import { useDispatch, useSelector } from 'react-redux'
import { fetchMyEnrollments } from '../redux/slices/enrollmentSlice'

const Purchases = () => {
  const dispatch = useDispatch()
  const { enrollments, loading, error } = useSelector((state) => state.enrollment)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5

  useEffect(() => {
    dispatch(fetchMyEnrollments())
  }, [dispatch])
  
  // Pagination Calculations
  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentItems = enrollments.slice(indexOfFirstItem, indexOfLastItem)
  const totalPages = Math.ceil(enrollments.length / itemsPerPage)

  useEffect(() => {
    if (loading) return

    // Initial Archival Reveal
    const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 1 } })
    tl.fromTo('.purchases-header', { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1 }, 0.2)
    tl.fromTo('.bento-ledger', { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1 }, '-=0.6')
    tl.fromTo('.bento-sidebar', { scale: 0.98, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, stagger: 0.1 }, '-=0.4')
  }, [loading])

  useEffect(() => {
    // Page Change Animation
    if (currentItems.length > 0) {
      gsap.fromTo('.ledger-row', 
        { x: -10, opacity: 0 }, 
        { x: 0, opacity: 1, stagger: 0.05, ease: 'power2.out', duration: 0.6 }
      )
    }
  }, [currentPage, currentItems])

  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-dark selection:bg-accent/40 selection:text-white relative">
      <DashboardHeader />
      
      <main className="pt-24 pb-3  px-4">
        <div className="mx-auto space-y-12">
          
          {/* HEADER SECTION */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 purchases-header">
            <div className="space-y-3">
               <p className="font-jetbrains text-[11px] text-accent uppercase tracking-[0.6em] font-black italic">Archive & Ledger</p>
               <h1 className="font-newsreader italic text-6xl text-normal font-extralight tracking-tight leading-none uppercase">
                  My Purchases
               </h1>
            </div>
            <p className="max-w-md font-jetbrains text-[9px] text-description/80 leading-relaxed uppercase tracking-[0.2em] text-left lg:text-right">
               Persistent record of intellectual acquisitions and institutional investments across the Edrilla network.
            </p>
          </div>

          {/* 12-COLUMN DASHBOARD */}
          <div className="grid grid-cols-12 gap-8 items-start">
            
            {/* [PANEL A]: THE LEDGER NEXUS (Full Width Archive) */}
            <div className="col-span-12 space-y-4 bento-ledger">
               
               {/* Ledger Header */}
               <div className="grid grid-cols-12 px-8 py-4 border-b border-white/[0.08] bg-[#0a0a0a] z-20">
                  <div className="col-span-2 font-jetbrains text-[12px] text-description/80 uppercase tracking-widest font-black">ID</div>
                  <div className="col-span-5 font-jetbrains text-[12px] text-description/80 uppercase tracking-widest font-black">Module Archive</div>
                  <div className="col-span-2 font-jetbrains text-[12px] text-description/80 uppercase tracking-widest font-black text-center">Acquisition</div>
                  <div className="col-span-1 font-jetbrains text-[12px] text-description/80 uppercase tracking-widest font-black text-right">Amount</div>
                  <div className="col-span-2 font-jetbrains text-[12px] text-description/80 uppercase tracking-widest font-black text-right">Actions</div>
               </div>

                {/* Row Archive */}
                <div className="space-y-[1px] bg-white/[0.03] border border-white/[0.03] rounded-[2px] overflow-hidden min-h-[400px] relative">
                   {loading && (
                      <div className="absolute inset-0 flex items-center justify-center bg-dark/50 backdrop-blur-sm z-10">
                         <DashboardLoading />
                      </div>
                   )}

                   {error && (
                      <div className="absolute inset-0 flex items-center justify-center bg-dark/50 z-10">
                         <div className="font-jetbrains text-[10px] text-red-500 uppercase tracking-[0.5em]">Sync Error: {error}</div>
                      </div>
                   )}

                   {!loading && currentItems.length === 0 && (
                      <div className="flex flex-col items-center justify-center py-32 space-y-6">
                         <div className="w-12 h-12 border border-white/10 flex items-center justify-center opacity-20">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M12 2v20M17 5H9.5a4.5 4.5 0 000 9h5a4.5 4.5 0 010 9H6" /></svg>
                         </div>
                         <p className="font-jetbrains text-[9px] text-description/80 uppercase tracking-[0.4em]">No Intellectual Acquisitions Found</p>
                      </div>
                   )}

                   {currentItems.map((item, i) => (
                      <div key={item._id || i} className="ledger-row grid grid-cols-12 items-center px-8 py-8 bg-[#111] hover:bg-white/[0.03] transition-colors group cursor-crosshair border-b border-white/[0.02] last:border-0 relative">
                         {/* Enrollment ID */}
                         <div className="col-span-2 font-jetbrains text-[9px] text-normal/40 group-hover:text-accent transition-colors font-black uppercase tracking-tighter">
                            {item._id?.slice(-8).toUpperCase() || 'P-0000'}
                         </div>

                         {/* Course Info */}
                         <div className="col-span-5 space-y-1">
                            <h3 className="font-newsreader italic text-xl text-normal/70 group-hover:text-normal transition-all leading-tight">
                               {item.course?.title || (item.error ? 'Legacy Module (Deleted)' : 'Protocol Error')}
                            </h3>
                            <div className="flex items-center gap-4">
                               <span className={`text-[6px] font-jetbrains px-2 py-0.5 border ${
                                 item.status === 'active' || item.status === 'COMPLETED'
                                   ? 'border-accent/40 bg-accent/5 text-accent/80' 
                                   : 'border-white/10 bg-white/5 text-description/80'
                               }`}>{item.status?.toUpperCase() || 'PENDING'}</span>
                               
                               {item.iscompleted && (
                                 <span className="text-[5px] font-jetbrains text-accent/40 uppercase tracking-widest font-black flex items-center gap-1">
                                    <div className="w-1 h-1 bg-accent rounded-full animate-pulse" />
                                    Certification Issued
                                 </span>
                               )}
                            </div>
                         </div>

                         {/* Acquisition Date */}
                         <div className="col-span-2 font-jetbrains text-[11px] text-description/80 uppercase tracking-widest text-center">
                            {item.enrolledAt ? new Date(item.enrolledAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase() : 'N/A'}
                         </div>

                         {/* Amount Paid */}
                         <div className="col-span-1 font-jetbrains text-[11px] text-normal font-black text-right tracking-tighter">
                            {item.pricePaid !== undefined ? `₹${item.pricePaid.toLocaleString()}` : 'FREE'}
                         </div>

                         {/* Actions */}
                         <div className="col-span-2 flex justify-end gap-4 transition-all duration-500">
                            {item.certificate ? (
                               <a 
                                 href={`https://api.edrilla.com/${item.certificate.certificate_url}`} 
                                 target="_blank" 
                                 rel="noreferrer"
                                 className="font-jetbrains text-[12px] text-accent/60 hover:text-accent uppercase tracking-widest transition-colors"
                               >
                                 Certificate
                               </a>
                            ) : (
                               <button className="font-jetbrains text-[12px] text-accent/60 hover:text-accent uppercase tracking-widest transition-colors">Receipt</button>
                            )}
                            <button className="font-jetbrains text-[12px] text-normal/40 hover:text-red-500 uppercase tracking-widest transition-colors">Refund</button>
                         </div>
                      </div>
                   ))}
                </div>

                {/* TACTICAL PAGINATION CONTROLLER */}
                <div className="flex justify-between items-center pt-8 border-t border-white/5">
                   <p className="font-jetbrains text-[11px] text-description/80 uppercase tracking-[0.6em]">
                     Showing {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, enrollments.length)} of {enrollments.length} Acquisitions
                   </p>
                  
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => currentPage > 1 && paginate(currentPage - 1)}
                      className={`font-jetbrains text-[11px] uppercase tracking-widest transition-colors ${currentPage === 1 ? 'text-white/10 cursor-not-allowed' : 'text-accent/60 hover:text-accent'}`}
                    >
                      Prev
                    </button>
                    
                    <div className="flex items-center gap-2">
                       {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                          <button
                            key={num}
                            onClick={() => paginate(num)}
                            className={`w-8 h-8 font-jetbrains text-[9px] border transition-all ${
                              currentPage === num 
                                ? 'bg-accent/10 border-accent text-accent' 
                                : 'bg-transparent border-white/5 text-description/80 hover:border-white/20'
                            }`}
                          >
                             [{num < 10 ? `0${num}` : num}]
                          </button>
                       ))}
                    </div>

                    <button 
                      onClick={() => currentPage < totalPages && paginate(currentPage + 1)}
                      className={`font-jetbrains text-[11px] uppercase tracking-widest transition-colors ${currentPage === totalPages ? 'text-white/10 cursor-not-allowed' : 'text-accent/60 hover:text-accent'}`}
                    >
                      Next
                    </button>
                  </div>
               </div>
            </div>

            {/* [PANEL B]: SIDEBAR CONTEXT - COMMENTED OUT COMPLETELY
            <div className="col-span-12 lg:col-span-4 space-y-8 sticky top-[72px] h-fit">
               <div className="bento-sidebar bg-[#111] border border-white/5 p-10 relative overflow-hidden rounded-[2px]">
                  <div className="absolute top-0 right-0 p-4 opacity-20">
                     <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M12 2v20M17 5H9.5a4.5 4.5 0 000 9h5a4.5 4.5 0 010 9H6" /></svg>
                  </div>
                  <div className="space-y-10">
                     <p className="font-jetbrains text-[12px] text-accent uppercase tracking-[0.5em] font-black italic">Institutional Investment</p>
                     <div className="space-y-2 text-center md:text-left">
                        <h2 className="font-jetbrains text-5xl text-accent font-light tracking-tighter leading-none">$12,450.00</h2>
                        <p className="font-jetbrains text-[11px] text-description/80 uppercase tracking-[0.3em]">Across 16 Validated Modules</p>
                     </div>
                     <div className="w-full h-[1px] bg-white/10" />
                     <div className="space-y-4">
                        <div className="flex justify-between items-center text-[12px] font-jetbrains uppercase tracking-[0.2em] opacity-40">
                           <span>Module Acquisition Limit</span>
                           <span>64% CAP</span>
                        </div>
                        <div className="w-full h-1 bg-white/10 relative overflow-hidden">
                           <div className="absolute top-0 left-0 h-full bg-accent/60 w-[64%]" />
                        </div>
                     </div>
                  </div>
               </div>

               <div className="bento-sidebar bg-[#111] border border-white/5 p-10 space-y-10 rounded-[2px] relative">
                  <p className="font-jetbrains text-[12px] text-description/80 uppercase tracking-[0.5em] font-black italic">Loyalty Status</p>
                  <div className="space-y-4 text-center md:text-left">
                     <h3 className="font-newsreader italic text-4xl text-normal font-thin tracking-tight uppercase">Platinum</h3>
                     <p className="font-jetbrains text-[11px] text-description/80 uppercase tracking-[0.2em]">Next Protocol Upgrade at $15k</p>
                  </div>
                  <div className="flex items-center gap-2">
                     {[1,2,3,4,5].map((dot) => (
                        <div key={dot} className={`w-1.5 h-1.5 rounded-full ${dot <= 4 ? 'bg-accent shadow-[0_0_8px_rgba(177,227,70,0.4)]' : 'bg-white/10'}`} />
                     ))}
                  </div>
               </div>
            </div>
            */}

          </div>

        </div>
      </main>
    </div>
  )
}

export default Purchases

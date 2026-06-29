import React, { useEffect, useState, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { gsap } from 'gsap'
import { fetchMyJobs } from '../redux/slices/jobSlice'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import DashboardLoading from '../components/dashboard/DashboardLoading'
import JobPostCard from '../components/dashboard/JobPostCard'
import CreateJobModal from '../components/dashboard/CreateJobModal'

const DashboardJobPosts = () => {
  const containerRef = useRef(null)
  const dispatch = useDispatch()
  const { myJobs, loading, total } = useSelector((state) => state.jobs)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
    dispatch(fetchMyJobs())
  }, [dispatch])

  useEffect(() => {
    if (loading) return

    const ctx = gsap.context(() => {
      gsap.fromTo('.job-dash-reveal',
        { y: 20, autoAlpha: 0 },
        { 
          y: 0, 
          autoAlpha: 1, 
          duration: 0.6, 
          ease: 'power2.out', 
          stagger: 0.1,
          delay: 0.2,
          overwrite: 'auto'
        }
      )
    }, containerRef)
    return () => ctx.revert()
  }, [loading, myJobs.length])


  return (
    <div ref={containerRef} className="min-h-screen bg-dark relative selection:bg-accent/30 overflow-x-clip">
      <DashboardHeader />
      
      <main className="pt-24 pb-4 px-4 ">
        {/* Page Header Area */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16 job-dash-reveal opacity-0">
          <div className="flex flex-col gap-2">
            <h1 className="font-newsreader italic text-5xl text-normal tracking-tight">Job Postings</h1>
            <p className="font-jetbrains text-[12px] font-bold text-description uppercase tracking-[0.4em]">Manage and track your published job opportunities</p>
          </div>
          
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-accent text-dark px-10 py-5 font-montserrat text-[14px] font-black uppercase tracking-[0.2em] flex items-center gap-3 hover:scale-[1.05] active:scale-95 transition-all shadow-[0_10px_40px_rgba(177,227,70,0.2)]"

          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M12 5v14M5 12h14"/></svg>
            Create New Post
          </button>
        </div>

        {/* Stats Protocol */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16 job-dash-reveal opacity-0">
          <div className="bg-white/[0.02] border border-white/5 p-8 flex flex-col gap-2 group hover:border-accent/20 transition-all">

             <span className="font-jetbrains text-[9px] text-normal font-bold uppercase tracking-[0.4em]">Total Posts</span>
             <span className="font-newsreader italic text-4xl text-normal tracking-tighter">{total}</span>
          </div>
          <div className="bg-white/[0.02] border border-white/5 p-8 flex flex-col gap-2 group hover:border-accent/20 transition-all">

             <span className="font-jetbrains text-[9px] text-normal font-bold uppercase tracking-[0.4em]">Active Leads</span>
             <span className="font-newsreader italic text-4xl text-normal tracking-tighter">0</span>
          </div>
          <div className="bg-white/[0.02] border border-white/5 p-8 flex flex-col gap-2 group hover:border-accent/20 transition-all">

             <span className="font-jetbrains text-[9px] text-normal font-bold uppercase tracking-[0.4em]">Total Proposals</span>
             <span className="font-newsreader italic text-4xl text-normal tracking-tighter">0</span>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 gap-8">
          <div className="flex items-center gap-4 mb-4 job-dash-reveal opacity-0">
            <h2 className="font-montserrat text-sm font-black text-accent tracking-[0.3em] uppercase underline underline-offset-8 decoration-accent/20">My Publications</h2>
            <div className="h-[1px] flex-1 bg-white/5" />
          </div>

          {loading && myJobs.length === 0 ? (
            <DashboardLoading />
          ) : myJobs.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {myJobs.map((job) => (
                <div key={job._id} className="job-dash-reveal opacity-0">
                  <JobPostCard job={job} />
                </div>
              ))}
            </div>
          ) : (
            <div className="py-32 flex flex-col items-center justify-center gap-6 border border-dashed border-white/5 job-dash-reveal opacity-0">

              <div className="w-16 h-16 bg-white/5 flex items-center justify-center text-description/20">

                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              </div>
              <div className="flex flex-col items-center gap-2">
                <h3 className="font-newsreader italic text-2xl text-normal/40">No publications found</h3>
                <p className="font-jetbrains text-[10px] text-description/30 uppercase tracking-widest">You haven't posted any jobs yet</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="mt-4 font-jetbrains text-[10px] text-accent font-black uppercase tracking-[0.4em] border border-accent/20 px-8 py-3 hover:bg-accent hover:text-dark transition-all"

              >
                Create your first post
              </button>
            </div>
          )}
        </div>
      </main>

      <CreateJobModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  )
}

export default DashboardJobPosts

import React, { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useDispatch, useSelector } from 'react-redux'
import { fetchMyThreads } from '../redux/slices/forumSlice'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import { Link } from 'react-router-dom'

import DashboardLoading from '../components/dashboard/DashboardLoading'

const MyForum = () => {
  const containerRef = useRef(null)
  const dispatch = useDispatch()
  const { myThreads, myLoading, myTotal } = useSelector((state) => state.forum)

  useEffect(() => {
    window.scrollTo(0, 0)
    dispatch(fetchMyThreads())
  }, [dispatch])

  useEffect(() => {
    if (myLoading) return

    const ctx = gsap.context(() => {
        gsap.fromTo('.forum-reveal',
          { y: 20, autoAlpha: 0 },
          { 
            y: 0, 
            autoAlpha: 1, 
            duration: 0.6, 
            ease: 'power2.out', 
            stagger: 0.1,
            delay: 0.2
          }
        )
      }, containerRef)
      return () => ctx.revert()
  }, [myLoading, myThreads.length])

  const timeAgo = (dateString) => {
    if (!dateString) return 'Just now';
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.round((now - date) / 1000);
    const minutes = Math.round(seconds / 60);
    const hours = Math.round(minutes / 60);
    const days = Math.round(hours / 24);

    if (seconds < 60) return `${seconds}s ago`;
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  return (
    <div ref={containerRef} className="min-h-screen bg-dark relative selection:bg-accent/30 overflow-x-clip">
      <DashboardHeader />
      
      <main className="pt-24 pb-20 px-4">
        {/* Page Header */}
        <div className="flex flex-col gap-4 mb-16 forum-reveal opacity-0">
          <div className="flex items-center gap-4">
            <h1 className="font-newsreader italic text-5xl text-normal tracking-tight">My Discourse</h1>
            <div className="h-[1px] flex-1 bg-white/5" />
          </div>
          <p className="font-jetbrains text-[10px] text-normal uppercase tracking-[0.4em]">Archive of your community contributions and topics</p>
        </div>

        {/* Stats Protocol */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16 forum-reveal opacity-0">
          <div className="bg-white/[0.02] border border-white/5 p-8 flex flex-col gap-2 group hover:border-accent/20 transition-all">
             <span className="font-jetbrains text-[9px] text-normal/40 font-bold uppercase tracking-[0.4em]">Total Threads</span>
             <span className="font-newsreader italic text-4xl text-normal tracking-tighter">{myTotal}</span>
          </div>
          <div className="bg-white/[0.02] border border-white/5 p-8 flex flex-col gap-2 group hover:border-accent/20 transition-all">
             <span className="font-jetbrains text-[9px] text-normal/40 font-bold uppercase tracking-[0.4em]">Engagement</span>
             <span className="font-newsreader italic text-4xl text-normal tracking-tighter">
                {myThreads.reduce((acc, thread) => acc + (thread.likes?.length || 0), 0)} <span className="text-[14px] font-jetbrains not-italic text-accent/60 ml-2">LIKES</span>
             </span>
          </div>
          <div className="bg-white/[0.02] border border-white/5 p-8 flex flex-col gap-2 group hover:border-accent/20 transition-all">
             <span className="font-jetbrains text-[9px] text-normal/40 font-bold uppercase tracking-[0.4em]">Calibrations</span>
             <span className="font-newsreader italic text-4xl text-normal tracking-tighter">
                {myThreads.reduce((acc, thread) => acc + (thread.replies?.length || 0), 0)} <span className="text-[14px] font-jetbrains not-italic text-accent/60 ml-2">REPLIES</span>
             </span>
          </div>
        </div>

        {/* Content Area */}
        <div className="space-y-6">
          {myLoading && myThreads.length === 0 ? (
            <DashboardLoading />
          ) : myThreads.length > 0 ? (
            <div className="grid grid-cols-1 gap-6">
              {myThreads.map((thread) => (
                <div key={thread._id} className="forum-reveal opacity-0 bg-white/[0.01] border border-white/5 hover:border-accent/30 p-8 md:p-10 transition-all group relative overflow-hidden">
                   {/* Background Glow */}
                   <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 blur-[80px] -translate-y-1/2 translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity" />
                   
                   <div className="flex flex-col gap-6 relative z-10">
                      <div className="flex items-center justify-between">
                         <div className="flex items-center gap-4">
                            <span className="font-jetbrains text-[8px] text-accent font-black tracking-[0.3em] px-3 py-1 border border-accent/20 bg-accent/5">
                               {thread.tags?.[0]?.toUpperCase() || '#GENERAL'}
                            </span>
                            <span className="font-jetbrains text-[8px] text-description uppercase tracking-widest">{timeAgo(thread.createdAt)}</span>
                         </div>
                         {thread.isPinned && (
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" className="text-accent"><path d="M21 10h-8V2l-7 12h5v8l7-12h-3z"/></svg>
                         )}
                      </div>

                      <div className="space-y-4">
                         <h2 className="font-newsreader italic text-2xl md:text-3xl text-normal leading-tight group-hover:text-accent transition-colors">
                            {thread.title}
                         </h2>
                         <p className="font-jetbrains text-[12px] text-normal/80 leading-relaxed max-w-4xl line-clamp-2">
                            {thread.content}
                         </p>
                      </div>

                      <div className="flex items-center gap-8 pt-6 border-t border-white/5">
                         <div className="flex items-center gap-2">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-description/40"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>
                            <span className="font-jetbrains text-[10px] text-normal font-bold">{thread.likes?.length || 0}</span>
                         </div>
                         <div className="flex items-center gap-2">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-description/40"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                            <span className="font-jetbrains text-[10px] text-normal font-bold">{thread.replies?.length || 0}</span>
                         </div>
                         <Link to={`/dashboard/forum`} className="ml-auto font-jetbrains text-[9px] text-accent font-black uppercase tracking-[0.3em] hover:underline underline-offset-4 decoration-accent/30">
                            View Discourse
                         </Link>
                      </div>
                   </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-32 flex flex-col items-center justify-center gap-6 border border-dashed border-white/5 forum-reveal opacity-0">
              <div className="w-16 h-16 bg-white/5 flex items-center justify-center text-description/20">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              </div>
              <div className="flex flex-col items-center gap-2">
                <h3 className="font-newsreader italic text-2xl text-normal/40">No contributions found</h3>
                <p className="font-jetbrains text-[10px] text-description/30 uppercase tracking-widest">You haven't started any forum threads yet</p>
              </div>
              <Link 
                to="/dashboard/forum"
                className="mt-4 font-jetbrains text-[10px] text-accent font-black uppercase tracking-[0.4em] border border-accent/20 px-8 py-3 hover:bg-accent hover:text-dark transition-all"
              >
                Join the conversation
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default MyForum

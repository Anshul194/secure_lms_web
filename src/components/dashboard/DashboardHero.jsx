import React from 'react'
import { useSelector } from 'react-redux'

const DashboardHero = () => {
  const { user } = useSelector(state => state.auth)
  const { data: dashData } = useSelector(state => state.dashboard)
  
  // Dynamic data from API
  const displayName = dashData?.profile?.fullName?.split(' ')[0] || user?.fullName?.split(' ')[0] || 'Student'
  
  // Calculate average completion rate from active courses
  const activeCourses = dashData?.activeCourses || []
  const completionRate = activeCourses.length > 0 
    ? Math.round(activeCourses.reduce((acc, curr) => acc + (curr.progress || 0), 0) / activeCourses.length)
    : 0

  const currentXP = dashData?.profile?.stats?.xp || 0
  const currentLevel = dashData?.profile?.stats?.level || 'Beginner'

  return (
    <div className="relative p-12 lg:p-20 border border-white/5 bg-white/[0.02] overflow-hidden group mb-12">
      {/* Background Accent Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 blur-[120px] -z-10 group-hover:bg-accent/20 transition-all duration-1000" />
      
      {/* Structural Brackets */}
      <div className="absolute top-4 right-4 w-4 h-px bg-white/20" />
      <div className="absolute top-4 right-4 h-4 w-px bg-white/20" />
      <div className="absolute top-4 left-4 w-4 h-px bg-white/20" />
      <div className="absolute top-4 left-4 h-4 w-px bg-white/20" />

      <div className="max-w-3xl space-y-10 relative">
         <div className="flex items-center gap-4 group/label">
            <div className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse" />
            <span className="font-jetbrains text-[9px] text-accent tracking-[0.5em] uppercase font-black">Student Overview</span>
            <div className="h-[1px] w-12 bg-white/10 group-hover/label:w-24 transition-all duration-700" />
         </div>

         <div className="space-y-4">
            <h1 className="font-newsreader italic text-7xl md:text-8xl text-normal font-extralight tracking-tighter leading-none">
              Welcome back, <span className="text-accent underline decoration-accent/20">{displayName}</span>
            </h1>
            <p className="font-newsreader text-lg md:text-xl text-description/80 max-w-xl leading-relaxed">
               You've completed <span className="text-normal font-bold">{completionRate}%</span> of your weekly targets. Your performance is tracked in real-time across the cohort.
            </p>
         </div>

         <div className="flex gap-12 pt-6">
            <div className="space-y-1">
               <p className="font-jetbrains text-[7px] text-description/30 uppercase tracking-[0.4em]">Current XP</p>
               <p className="font-jetbrains text-xs text-normal font-black uppercase">{currentXP} <span className="text-[7px] opacity-40">Protocol XP</span></p>
            </div>
            <div className="space-y-1">
               <p className="font-jetbrains text-[7px] text-description/30 uppercase tracking-[0.4em]">Level</p>
               <p className="font-jetbrains text-xs text-normal font-black uppercase">{currentLevel} <span className="text-[7px] opacity-40">CARRIER STATUS</span></p>
            </div>
         </div>
      </div>
    </div>
  )
}

export default DashboardHero

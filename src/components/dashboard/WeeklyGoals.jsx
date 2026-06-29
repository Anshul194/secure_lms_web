import React from 'react'
import { useSelector } from 'react-redux'

const WeeklyGoals = () => {
  const { user } = useSelector(state => state.auth)
  const { data: dashData } = useSelector(state => state.dashboard)
  
  const activeCourses = dashData?.activeCourses || []
  const percentage = activeCourses.length > 0 
    ? Math.round(activeCourses.reduce((acc, curr) => acc + (curr.progress || 0), 0) / activeCourses.length)
    : 0

  const enrolledCourses = dashData?.profile?.stats?.enrolledCourses || 0
  const completedCourses = dashData?.profile?.stats?.completedCourses || 0
  const certificatesEarned = dashData?.profile?.stats?.certificatesEarned || 0

  const radius = 60
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (percentage / 100) * circumference

  return (
    <div className="p-10 border border-white/5 bg-white/[0.02] flex flex-col items-center justify-center space-y-10 group overflow-hidden relative">
      <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 blur-[60px] -z-10" />
      
      <div className="text-center space-y-2">
         <h3 className="font-newsreader italic text-3xl text-normal font-extralight uppercase tracking-tighter">Weekly Goals</h3>
         <p className="font-jetbrains text-[7px] text-description/30 uppercase tracking-[0.4em]">Focusing on Consistency</p>
      </div>

      <div className="relative w-48 h-48 flex items-center justify-center">
         <svg className="w-full h-full -rotate-90">
            {/* Background Circle */}
            <circle 
              cx="96" cy="96" r={radius} 
              stroke="currentColor" strokeWidth="2" fill="none"
              className="text-white/5"
            />
            {/* Progress Circle */}
            <circle 
              cx="96" cy="96" r={radius} 
              stroke="currentColor" strokeWidth="2" fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              className="text-accent drop-shadow-[0_0_10px_rgba(163,230,53,0.5)] transition-all duration-1000"
            />
         </svg>
         <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-newsreader italic text-5xl text-normal font-extralight tracking-tighter leading-none">{percentage}%</span>
            <span className="font-jetbrains text-[8px] text-accent/40 uppercase tracking-widest font-black mt-1">Complete</span>
         </div>
      </div>

      <div className="w-full space-y-6 pt-4 border-t border-white/5">
         <div className="flex justify-between items-center group/stat">
            <span className="font-jetbrains text-[9px] text-description/80 uppercase tracking-widest group-hover/stat:text-normal transition-colors">Enrolled Courses</span>
            <span className="font-jetbrains text-xs text-normal font-black">{enrolledCourses}</span>
         </div>
         <div className="flex justify-between items-center group/stat">
            <span className="font-jetbrains text-[9px] text-description/80 uppercase tracking-widest group-hover/stat:text-normal transition-colors">Completed</span>
            <span className="font-jetbrains text-xs text-normal font-black">{completedCourses}</span>
         </div>
      </div>
      
      <button className="font-jetbrains text-[8px] text-accent font-black uppercase tracking-[0.4em] hover:text-white transition-colors pt-4">Edit Goals</button>
    </div>
  )
}

export default WeeklyGoals

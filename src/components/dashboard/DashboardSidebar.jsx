import React from 'react'
import { useSelector } from 'react-redux'

const TopLearners = ({ learners = [] }) => {
  const { user } = useSelector(state => state.auth)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
         <h4 className="font-newsreader italic text-2xl text-normal font-extralight uppercase tracking-tighter">Top Learners</h4>
         <div className="h-[1px] w-12 bg-white/10" />
      </div>

      <div className="space-y-3">
         {learners.slice(0, 5).map((learner, index) => {
            const learnerData = learner.userId || {}
            const isMe = learnerData._id === user?._id || learnerData._id === user?.id
            return (
               <div 
                 key={learnerData._id || index}
                 className={`p-6 border flex items-center justify-between group cursor-default transition-all duration-500
                   ${isMe ? 'border-accent/40 bg-accent/5 shadow-[0_0_20px_rgba(163,230,53,0.1)]' : 'border-white/5 bg-white/[0.01] hover:border-white/20'}`}
               >
                  <div className="flex items-center gap-6">
                     <span className={`font-montserrat text-[14px] uppercase tracking-widest font-black transition-colors duration-500
                       ${isMe ? 'text-accent' : 'text-normal/20 group-hover:text-normal/40'}`}>
                       {(index + 1).toString().padStart(2, '0')}
                     </span>
                     
                     <div className="flex items-center gap-4">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-montserrat text-[14px] font-black transition-all duration-500
                          ${isMe ? 'bg-accent text-dark' : 'bg-white/10 text-normal/40 group-hover:bg-white/20 group-hover:text-normal'}`}>
                           {learnerData.fullName?.[0] || 'U'}
                        </div>
                        <span className={`font-newsreader italic text-lg transition-colors duration-500
                          ${isMe ? 'text-normal' : 'text-normal/40 group-hover:text-normal'}`}>
                           {learnerData.fullName} {isMe ? '(You)' : ''}
                        </span>
                     </div>
                  </div>

                  <span className={`font-jetbrains text-[9px] font-black tracking-widest uppercase transition-colors duration-500
                    ${isMe ? 'text-accent' : 'text-description/80 group-hover:text-description/80'}`}>
                    {learner.xp.toLocaleString()} XP
                  </span>
               </div>
            )
         })}
      </div>
    </div>
  )
}

const UpcomingDeadlines = ({ assignments = [] }) => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
         <h4 className="font-newsreader italic text-2xl text-normal font-extralight uppercase tracking-tighter">Upcoming Deadlines</h4>
         <div className="h-[1px] w-12 bg-white/10" />
      </div>

      <div className="space-y-4">
         {assignments.length === 0 ? (
            <p className="font-jetbrains text-[8px] text-description/40 uppercase tracking-[0.2em] text-center py-4">No pending assignments</p>
         ) : (
            assignments.slice(0, 3).map((assignment) => (
               <div key={assignment.id} className="p-8 border border-white/5 bg-white/[0.02] space-y-4 relative overflow-hidden group">
                  <div className="flex items-center justify-between">
                     <div className="flex items-center gap-3">
                        <span className="font-jetbrains text-[8px] text-accent font-black uppercase tracking-[0.2em]">PENDING</span>
                        <div className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse" />
                     </div>
                     <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent opacity-40">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="16" />
                        <line x1="8" y1="12" x2="16" y2="12" />
                     </svg>
                  </div>
                  <h5 className="font-newsreader italic text-xl text-normal group-hover:text-accent transition-colors">{assignment.title}</h5>
                  <p className="font-jetbrains text-[8px] text-description/80 uppercase tracking-[0.4em]">Submission Required</p>
               </div>
            ))
         )}
      </div>
    </div>
  )
}

const DashboardSidebar = () => {
  const { data: dashData } = useSelector(state => state.dashboard)

  return (
    <div className="space-y-16">
      
      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
         <div className="p-8 border border-white/5 bg-white/[0.02] text-center space-y-2 group hover:border-accent/40 transition-all">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="mx-auto mb-4 text-accent/40 group-hover:text-accent transition-colors">
               <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" stroke="currentColor" strokeWidth="2" />
               <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" stroke="currentColor" strokeWidth="2" />
            </svg>
            <p className="font-newsreader italic text-4xl text-normal font-extralight uppercase leading-none">
              {dashData?.profile?.stats?.enrolledCourses || '0'}
            </p>
            <p className="font-jetbrains text-[8px] text-description/80 uppercase tracking-widest font-black">Active Courses</p>
         </div>
         <div className="p-8 border border-white/5 bg-white/[0.02] text-center space-y-2 group hover:border-accent/40 transition-all">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="mx-auto mb-4 text-accent/40 group-hover:text-accent transition-colors">
               <circle cx="12" cy="8" r="7" stroke="currentColor" strokeWidth="2" />
               <path d="M8.21 13.89L7 23l5-3 5 3-1.21-9.12" stroke="currentColor" strokeWidth="2" />
            </svg>
            <p className="font-newsreader italic text-4xl text-normal font-extralight uppercase leading-none">
               {dashData?.profile?.stats?.certificatesEarned || '0'}
            </p>
            <p className="font-jetbrains text-[8px] text-description/80 uppercase tracking-widest font-black">Certificates</p>
         </div>
      </div>

      <TopLearners learners={dashData?.topLearners || []} />
      <UpcomingDeadlines assignments={dashData?.upcomingAssignments || []} />
    </div>
  )
}

export default DashboardSidebar

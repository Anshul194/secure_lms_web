import React from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import bannerImg from '../../assets/images/banner.png'

const ContinueLearning = () => {
  const navigate = useNavigate()
  const { data: dashData } = useSelector(state => state.dashboard)
  const lastSession = dashData?.continueLearning?.[0]

  if (!lastSession) return null;

  // Find thumbnail from activeCourses
  const activeCourse = dashData?.activeCourses?.find(c => c.courseId === lastSession.courseId)
  const thumbnail = activeCourse?.thumbnail 
    ? `${import.meta.env.VITE_IMAGE_URL || 'https://api.edrilla.com'}/${activeCourse.thumbnail}` 
    : bannerImg

  const percentage = Math.round(lastSession.completionPercentage || 0)

  return (
    <div className="space-y-8 mb-16">
      <div className="flex justify-between items-end">
         <h2 className="font-newsreader italic text-4xl text-normal font-extralight tracking-tighter uppercase">Continue Learning</h2>
         <button className="font-jetbrains text-[9px] text-accent font-black uppercase tracking-[0.4em] hover:text-white transition-colors pb-1 border-b border-accent/20">View All Courses</button>
      </div>

      <div className="group relative p-1 lg:p-2 border border-white/5 bg-white/[0.02] flex flex-col md:flex-row gap-10 items-center overflow-hidden h-fit md:h-[320px]">
         {/* Course Artwork (Left - 40%) */}
         <div className="w-full md:w-[40%] h-[240px] md:h-full relative overflow-hidden transition-all duration-700">
            <img src={thumbnail} alt="Course Artwork" className="w-full h-full object-cover scale-110 group-hover:scale-100 transition-transform duration-1000" />
            <div className="absolute inset-0 bg-dark/40 group-hover:bg-transparent transition-all duration-700" />
            
            {/* Play/Resume Icon */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
               <div className="w-16 h-16 rounded-full border border-white/20 flex items-center justify-center bg-dark/60 backdrop-blur-md scale-0 group-hover:scale-100 transition-transform duration-500">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-accent fill-accent">
                     <path d="M5 3L19 12L5 21V3Z" />
                  </svg>
               </div>
            </div>
         </div>

         {/* Course Details (Right - 60%) */}
         <div className="flex-1 p-8 md:p-0 pr-10 space-y-8">
            <div className="space-y-4">
               <div className="flex items-center gap-4">
                  <span className="bg-accent/10 border border-accent/20 px-3 py-1 font-jetbrains text-[8px] text-accent font-black uppercase">
                    {activeCourse?.title || 'Course'}
                  </span>
                  <span className="font-jetbrains text-[8px] text-description/80 uppercase tracking-widest leading-none">
                    LAST WATCHED: {new Date(lastSession.lastWatchedAt).toLocaleDateString()}
                  </span>
               </div>
               <h3 className="font-newsreader italic text-4xl md:text-5xl text-normal leading-tight font-extralight tracking-tight group-hover:text-accent transition-colors">
                  {lastSession.videoTitle} {lastSession.lessonTitle ? `- ${lastSession.lessonTitle}` : ''}
               </h3>
               
               <div className="space-y-2 pt-4">
                  <div className="flex justify-between items-center pr-4">
                     <span className="font-jetbrains text-[8px] text-description/30 uppercase tracking-[0.4em]">Module Progress</span>
                     <span className="font-jetbrains text-[8px] text-description/30 uppercase font-black tracking-widest">{percentage}%</span>
                  </div>
                  <div className="w-full h-[1px] bg-white/10 relative">
                     <div 
                        className="absolute top-0 left-0 h-full bg-accent shadow-[0_0_10px_rgba(163,230,53,0.5)] transition-all duration-1000" 
                        style={{ width: `${percentage}%` }}
                     />
                  </div>
               </div>
            </div>

            <button 
               onClick={() => navigate(`/dashboard/course/${lastSession.courseId}`)}
               className="relative group/btn bg-accent px-10 py-5 flex items-center gap-6 overflow-hidden cursor-pointer"
            >
               <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700 skew-x-12" />
               <span className="relative z-10 font-jetbrains text-dark text-[10px] font-black tracking-[0.4em] uppercase">Resume Lecture</span>
               <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="relative z-10 text-dark stroke-dark group-hover/btn:translate-x-2 transition-transform duration-500">
                  <path d="M5 12h14M12 5l7 7-7 7" strokeWidth="3"/>
               </svg>
            </button>
         </div>

         {/* Background ID */}
         <div className="absolute top-8 right-8 opacity-5 pointer-events-none font-newsreader italic text-[8rem] leading-none uppercase select-none tracking-tighter">
            {lastSession.videoTitle?.split(' ')[0]}
         </div>
      </div>
    </div>
  )
}

export default ContinueLearning








import React from 'react'
import { useSelector } from 'react-redux'

const RecentActivity = () => {
  const { data: dashData } = useSelector(state => state.dashboard)
  
  // Map API data to activity format
  const submissions = (dashData?.recentSubmissions || []).map(s => ({
    id: `sub-${s.id}`,
    type: 'quiz',
    title: `Submitted: ${s.assignmentTitle}`,
    meta: s.status.toUpperCase(),
    displayTime: new Date(s.submittedAt).toLocaleDateString(),
    rawTime: new Date(s.submittedAt).getTime()
  }))

  const news = (dashData?.recentNews || []).map(n => ({
    id: `news-${n._id}`,
    type: 'resource',
    title: `News: ${n.title}`,
    meta: 'READ UPDATES',
    displayTime: new Date(n.publishedAt).toLocaleDateString(),
    rawTime: new Date(n.publishedAt).getTime()
  }))

  const activityData = [...submissions, ...news].sort((a, b) => b.rawTime - a.rawTime).slice(0, 5)

  if (activityData.length === 0) return null

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
         <h2 className="font-newsreader italic text-4xl text-normal font-extralight tracking-tighter uppercase">Recent Activity</h2>
         <div className="h-[1px] flex-1 bg-white/5 mx-8 mb-4 hidden md:block" />
         <button className="font-jetbrains text-[9px] text-accent font-black uppercase tracking-[0.4em] hover:text-white transition-colors pb-1 border-b border-accent/20">Audit Trail v2.4</button>
      </div>

      <div className="space-y-[1px] bg-white/5 overflow-hidden border border-white/5 shadow-2xl">
         {activityData.map((item) => (
            <div key={item.id} className="relative bg-dark p-10 flex flex-col md:flex-row gap-10 items-center justify-between group hover:bg-white/[0.02] transition-all duration-500">
               <div className="flex items-center gap-10 w-full md:w-auto">
                  {/* Icon Identifier */}
                  <div className={`w-14 h-14 rounded-full border flex items-center justify-center transition-all duration-500
                    ${item.type === 'quiz' ? 'border-accent/40 bg-accent/5 text-accent group-hover:bg-accent group-hover:text-dark' : 
                      item.type === 'reply' ? 'border-white/10 bg-white/5 text-normal/40 group-hover:border-white group-hover:bg-white group-hover:text-dark' : 
                      'border-white/10 bg-white/5 text-normal/40 group-hover:border-white group-hover:bg-white group-hover:text-dark'}`}>
                     
                     {item.type === 'quiz' && (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                           <path d="M20 6L9 17L4 12" />
                        </svg>
                     )}
                     {item.type === 'reply' && (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                           <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                        </svg>
                     )}
                     {item.type === 'resource' && (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                           <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                           <polyline points="7 10 12 15 17 10" />
                           <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                     )}
                  </div>

                  <div className="space-y-1">
                     <h4 className={`font-newsreader italic text-xl md:text-2xl text-normal transition-colors duration-500`}>
                        {item.title.split(':').map((part, i) => (
                           i === 1 ? <span key={i} className="text-accent ml-2">{part}</span> : <span key={i}>{part}</span>
                        ))}
                     </h4>
                     <p className="font-jetbrains text-[8px] text-description/80 uppercase tracking-widest font-black group-hover:text-description transition-colors">
                        {item.meta}
                     </p>
                  </div>
               </div>

               <div className="flex items-center gap-6 opacity-40 group-hover:opacity-100 transition-opacity">
                  <span className="font-jetbrains text-[8px] text-description uppercase tracking-[0.2em]">{item.displayTime}</span>
                  <div className="w-1.5 h-1.5 bg-accent/40 rounded-full" />
               </div>
               
               {/* Selection Highlight */}
               <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-accent scale-y-0 group-hover:scale-y-100 transition-transform duration-500 origin-top" />
            </div>
         ))}
      </div>
    </div>
  )
}

export default RecentActivity

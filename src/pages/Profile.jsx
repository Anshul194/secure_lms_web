import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { gsap } from 'gsap'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import ProfileSidebar from '../components/profile/ProfileSidebar'
import ProfileForm from '../components/profile/ProfileForm'
import ProfileSkills from '../components/profile/ProfileSkills'
import SecuritySettings from '../components/profile/SecuritySettings'
import ProfileTabs from '../components/profile/ProfileTabs'
import AcademicInfo from '../components/profile/AcademicInfo'
import { fetchUserProfile } from '../redux/slices/profileSlice'

const Profile = () => {
  const [activeTab, setActiveTab] = useState('profile')
  const dispatch = useDispatch()
  const { user, loading, error } = useSelector((state) => state.profile)

   // Map MBTI codes to readable archetype names and descriptions
   const archetypes = {
      INTJ: { name: 'Architect', desc: 'Imaginative and strategic thinkers, with a plan for everything.' },
      INTP: { name: 'Logician', desc: 'Innovative inventors with an unquenchable thirst for knowledge.' },
      ENTJ: { name: 'Commander', desc: 'Bold, imaginative and strong-willed leaders, always finding a way – or making one.' },
      ENTP: { name: 'Debater', desc: 'Smart and curious thinkers who cannot resist an intellectual challenge.' },
      INFJ: { name: 'Advocate', desc: 'Quiet and mystical, yet very inspiring and tireless idealists.' },
      INFP: { name: 'Mediator', desc: 'Poetic, kind and altruistic people, always eager to help a good cause.' },
      ENFJ: { name: 'Protagonist', desc: 'Charismatic and inspiring leaders, able to mesmerize their listeners.' },
      ENFP: { name: 'Campaigner', desc: 'Enthusiastic, creative and sociable free spirits, who can always find a reason to smile.' },
      ISTJ: { name: 'Logistician', desc: 'Practical and fact-minded individuals, whose reliability cannot be doubted.' },
      ISFJ: { name: 'Defender', desc: 'Very dedicated and warm protectors, always ready to defend their loved ones.' },
      ESTJ: { name: 'Executive', desc: 'Excellent administrators, unsurpassed at managing things – or people.' },
      ESFJ: { name: 'Consul', desc: 'Extraordinarily caring, social and popular people, always eager to help.' },
      ISTP: { name: 'Virtuoso', desc: 'Bold and practical experimenters, masters of all kinds of tools.' },
      ISFP: { name: 'Adventurer', desc: 'Flexible and charming artists, always ready to explore and experience something new.' },
      ESTP: { name: 'Entrepreneur', desc: 'Smart, energetic and very perceptive people, who truly enjoy living on the edge.' },
      ESFP: { name: 'Entertainer', desc: 'Spontaneous, energetic and enthusiastic people – life is never boring around them.' },
   }

   const archeCode = user?.personality?.resultType || user?.archetype || 'ENFP'
   const arche = archetypes[archeCode] || { name: archeCode, desc: 'Unique personality profile with distinct traits and perspectives.' }

  useEffect(() => {
    dispatch(fetchUserProfile())
  }, [dispatch])

  useEffect(() => {
    window.scrollTo(0, 0)
    
    gsap.fromTo('.bento-panel', 
      { scale: 0.98, opacity: 0, y: 10 },
      { 
        scale: 1, 
        opacity: 1, 
        y: 0,
        duration: 1.2, 
        stagger: 0.05, 
        ease: 'expo.out', 
        delay: 0.1 
      }
    )
  }, [activeTab])

  return (
    <div className="min-h-screen bg-dark selection:bg-accent/40 selection:text-white relative">
      <DashboardHeader />
      
      <main className="pt-20 px-4 pb-4">
         <div className="mx-auto w-full">
            {loading ? (
               <div className="h-[60vh] flex items-center justify-center">
                  <div className="flex flex-col items-center gap-4">
                     <div className="w-12 h-12 border-2 border-accent/20 border-t-accent rounded-full animate-spin" />
                     <p className="font-jetbrains text-[8px] text-accent uppercase tracking-[0.4em] animate-pulse">Loading Profile...</p>
                  </div>
               </div>
            ) : error ? (
               <div className="h-[60vh] flex items-center justify-center">
                  <div className="bg-red-500/10 border border-red-500/20 p-8 text-center space-y-4 max-w-md">
                     <p className="font-jetbrains text-[10px] text-red-500 uppercase tracking-[0.4em] font-black">Connection Error</p>
                     <p className="font-newsreader italic text-xl text-red-500/80">{error}</p>
                     <button 
                        onClick={() => dispatch(fetchUserProfile())}
                        className="px-8 py-3 bg-red-500/20 text-red-500 font-jetbrains text-[8px] uppercase tracking-widest hover:bg-red-500/30 transition-all"
                     >
                        Retry
                     </button>
                  </div>
               </div>
            ) : (
               /* -------------------- GRID SYSTEM -------------------- */
               <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start relative">
                  
                  {/* [PANEL A]: LEADERBOARD & IDENTITY (Col 1-3) */}
                  <div className="md:col-span-3 space-y-6 sticky top-20 h-fit">
                     <div className="bento-panel bg-[#111] border border-white/5 p-8 relative overflow-hidden group rounded-[2px]">
                        <div className="absolute top-0 right-0 w-8 h-8 border-t border-r border-accent/20 group-hover:border-accent transition-colors duration-700" />
                        <ProfileSidebar compact={true} />
                     </div>
                     
                     {/* Leaderboard Section */}
                     {user?.leaderboard && (
                        <div className="bento-panel bg-[#111] border border-accent/10 p-8 space-y-8 rounded-[2px] relative overflow-hidden">
                           <div className="absolute top-0 right-0 p-3 opacity-10">
                              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M12 15l-2 5l2 2l2-2l-2-5z M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z"/></svg>
                           </div>
                           <p className="font-jetbrains text-[10px] text-accent uppercase tracking-[0.4em] font-black italic">Leaderboard Status</p>
                           <div className="space-y-6">
                              <div className="flex justify-between items-end">
                                 <div>
                                    <p className="font-jetbrains text-[9px] text-description/60 uppercase tracking-widest">Global Rank</p>
                                    <p className="font-newsreader italic text-5xl text-normal">#{user.leaderboard.rank || 'N/A'}</p>
                                 </div>
                                 <div className="text-right">
                                    <p className="font-jetbrains text-[9px] text-description/60 uppercase tracking-widest">Experience</p>
                                    <p className="font-newsreader italic text-3xl text-normal">{user.leaderboard.xp?.toLocaleString() || '0'} XP</p>
                                 </div>
                              </div>
                              <div className="pt-6 border-t border-white/5 flex justify-between items-center">
                                 <span className="font-jetbrains text-[11px] text-normal uppercase tracking-widest font-black">Level</span>
                                 <span className="px-4 py-1.5 bg-accent/10 border border-accent/20 text-accent font-jetbrains text-[10px] uppercase tracking-widest rounded-full font-black">{user.leaderboard.level || 'Novice'}</span>
                              </div>
                           </div>
                        </div>
                     )}

                     {/* Account Details */}
                     <div className="bento-panel bg-[#111] border border-white/5 p-6 space-y-4 rounded-[2px]">
                        <p className="font-jetbrains text-[9px] text-normal uppercase tracking-[0.4em] font-black italic">Account Info</p>
                        <div className="flex justify-between items-center text-[11px] font-jetbrains">
                           <span className="text-description/80 uppercase">User ID</span>
                           <span className="text-normal font-black tracking-widest">#{user?._id?.slice(-8).toUpperCase() || 'N/A'}</span>
                        </div>
                     </div>
                  </div>

                  {/* [PANEL B]: MAIN CONTENT (Col 4-9) */}
                  <div className="md:col-span-6 space-y-6">
                     <div className="bento-panel bg-[#111] border border-white/10 p-2 rounded-[2px] relative z-10">
                        <ProfileTabs activeTab={activeTab} setActiveTab={setActiveTab} compact={true} />
                     </div>

                     <div className="bento-panel bg-[#111] border border-white/5 p-3 md:p-14 relative rounded-[2px] overflow-hidden">
                        {activeTab === 'profile' && <ProfileForm />}
                        {activeTab === 'security' && <SecuritySettings />}
                        {activeTab === 'academic' && <AcademicInfo />}
                     </div>
                  </div>

                  {/* [PANEL C]: PERSONALITY & SUMMARY (Col 10-12) */}
                  <div className="md:col-span-3 space-y-6 sticky top-20 h-fit">
                     
                     {/* Personality Section */}
                     {user?.personality && (
                        <div className="bento-panel bg-[#111] border border-white/5 p-10 relative overflow-hidden rounded-[2px]">
                           <div className="absolute top-0 right-0 p-4 opacity-5">
                              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zM12 6v6l4 2"/></svg>
                           </div>
                           <div className="space-y-10">
                              <div className="space-y-4">
                                 <p className="font-jetbrains text-[10px] text-accent/60 uppercase tracking-[0.4em] font-black italic">Personality Archetype</p>
                                 <div className="space-y-1">
                                    <h3 className="font-newsreader italic text-3xl text-normal font-extralight tracking-tight uppercase leading-none">{arche.name}</h3>
                                 </div>
                              </div>
                              
                              {/* Personality Description */}
                              <div className="space-y-6 pt-6 border-t border-white/5">
                                 <p className="font-jetbrains text-[9px] text-normal uppercase tracking-widest">Core Description</p>
                                 <p className="font-newsreader italic text-xl text-description leading-relaxed">
                                    {arche.desc}
                                 </p>
                              </div>
                           </div>
                        </div>
                     )}

                     {/* Bio Summary */}
                     <div className="bento-panel bg-[#111] border border-white/5 p-10 relative overflow-hidden rounded-[2px] h-fit">
                        <div className="space-y-8">
                           <p className="font-jetbrains text-[10px] text-normal uppercase tracking-[0.4em] font-black italic">Bio Summary</p>
                           <p className="font-newsreader italic text-xl text-normal/50 leading-relaxed">
                              {user?.bio || 'No bio recorded in the registry.'}
                           </p>
                           <div className="pt-6 space-y-6 border-t border-white/5">
                              <p className="font-jetbrains text-[9px] text-normal uppercase tracking-[0.4em] font-black italic">Badges</p>
                              <div className="flex flex-wrap gap-2">
                                 {['Early Adopter', 'Verified User'].map((badge, i) => (
                                    <div key={i} className="px-4 py-1.5 bg-white/[0.02] border border-white/5 text-[9px] font-jetbrains text-normal uppercase tracking-widest font-black">
                                       {badge}
                                    </div>
                                 ))}
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>

               </div>
            )}
         </div>
      </main>

      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-[-1] overflow-hidden">
         <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_20%_20%,_var(--accent)_0%,_transparent_50%)]" />
      </div>

    </div>
  )
}

export default Profile

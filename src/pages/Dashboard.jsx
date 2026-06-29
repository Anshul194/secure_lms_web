import React, { useEffect } from 'react'
import { gsap } from 'gsap'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import DashboardHero from '../components/dashboard/DashboardHero'
import WeeklyGoals from '../components/dashboard/WeeklyGoals'
import ContinueLearning from '../components/dashboard/ContinueLearning'
import RecentActivity from '../components/dashboard/RecentActivity'
import DashboardSidebar from '../components/dashboard/DashboardSidebar'
import { useDispatch, useSelector } from 'react-redux'
import { fetchUserProfile } from '../redux/slices/profileSlice'
import { fetchDashboardData } from '../redux/slices/dashboardSlice'
import DashboardLoading from '../components/dashboard/DashboardLoading'

const Dashboard = () => {
  const dispatch = useDispatch()
  const { loading } = useSelector(state => state.dashboard)

  useEffect(() => {
    dispatch(fetchUserProfile())
    dispatch(fetchDashboardData())
    window.scrollTo(0, 0)
    
    // Staggered reveal for dashboard modules
    gsap.from('.dash-reveal', {
      y: 20,
      duration: 1,
      stagger: 0.08,
      ease: 'power3.out',
      delay: 0.1
    })
  }, [])
  if (loading) return <DashboardLoading />

  return (
    <div className="min-h-screen bg-dark selection:bg-accent/40 selection:text-white">
      <DashboardHeader />
      
      <main className="pt-16 pb-16 px-2 px-4">
         <div className=" mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* -------------------- MAIN CONTENT (L: 75%) -------------------- */}
            <div className="lg:col-span-9 space-y-16">
               <div className="dash-reveal">
                  <DashboardHero />
               </div>
               
               <div className="dash-reveal">
                  <ContinueLearning />
               </div>

               <div className="dash-reveal">
                  <RecentActivity />
               </div>
            </div>

            {/* -------------------- SIDEBAR (R: 25%) -------------------- */}
            <div className="lg:col-span-3 space-y-12">
               <div className="dash-reveal">
                  <WeeklyGoals />
               </div>
               
               <div className="dash-reveal">
                  <DashboardSidebar />
               </div>
            </div>

         </div>
      </main>

      {/* Floating Messenger (System Overlay) */}
      <div className="fixed bottom-10 right-10 z-[100]">
         <button className="w-16 h-16 bg-accent rounded-full flex items-center justify-center shadow-[0_10px_30px_rgba(163,230,53,0.3)] hover:scale-110 active:scale-95 transition-all group">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-dark">
               <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <div className="absolute top-0 right-0 w-4 h-4 bg-red-500 rounded-full border-2 border-dark" />
         </button>
      </div>

    </div>
  )
}

export default Dashboard

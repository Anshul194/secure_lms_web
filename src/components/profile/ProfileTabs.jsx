import React from 'react'

const ProfileTabs = ({ activeTab, setActiveTab, compact = true }) => {
  const tabs = [
    { id: 'profile', name: 'Profile', icon: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z' },
    { id: 'security', name: 'Security', icon: 'M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-5-4.5-5-4.5s-3 2.9-5 4.5s-3 3.5-3 5.5a7 7 0 0 0 7 7z' },
    { id: 'academic', name: 'Academic', icon: 'M12 2L2 7l10 5l10-5l-10-5z M2 17l10 5l10-5 M2 12l10 5l10-5' },
  ]

  return (
    <div className="flex w-full gap-3 overflow-x-auto no-scrollbar p-1">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={`flex-1 min-w-[120px] flex items-center justify-center gap-3 py-4 px-8 transition-all duration-500 relative overflow-hidden rounded-[2px]
            ${activeTab === tab.id 
              ? 'bg-accent text-dark shadow-[0_4px_20px_rgba(180,255,20,0.2)] scale-[1.02]' 
              : 'bg-white/[0.04] text-normal/30 hover:bg-white/[0.08] hover:text-normal hover:scale-[1.01]'}`}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="relative z-10 transition-transform duration-500 group-hover:scale-110">
            <path d={tab.icon} />
          </svg>
          <span className="relative z-10 font-jetbrains text-[10px] font-black uppercase tracking-[0.4em] whitespace-nowrap transition-all duration-500">
            {tab.name}
          </span>
          
          {activeTab === tab.id && (
            <div className="absolute inset-0 bg-white/10 animate-pulse pointer-events-none" />
          )}
        </button>
      ))}
    </div>
  )
}

export default ProfileTabs

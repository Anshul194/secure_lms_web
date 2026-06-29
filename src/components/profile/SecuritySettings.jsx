import React from 'react'

const SecuritySettings = () => {
  return (
    <div className="space-y-12">
      
      {/* -------------------- SECURITY HEADER -------------------- */}
      <div className="flex justify-between items-end border-b border-white/5 pb-4">
         <h2 className="font-newsreader italic text-3xl text-normal font-extralight tracking-tight lowercase flex items-center gap-2">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            Security <span className="opacity-40 italic">Settings</span>
         </h2>
      </div>

      {/* -------------------- CREDENTIAL ROTATION -------------------- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 bg-white/[0.01] border border-white/5 p-3 md:p-10 relative overflow-hidden group">
         <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 blur-[80px] rounded-full pointer-events-none" />
         
         <div className="space-y-4">
            <label className="font-jetbrains text-[10px] text-normal uppercase tracking-[0.4em] font-black italic flex items-center gap-2">
               Current Password
            </label>
            <input 
              type="password" placeholder="••••••••"
              className="w-full bg-dark border border-white/10 p-5 font-jetbrains text-[12px] text-normal focus:border-accent transition-all outline-none rounded-none shadow-[inset_0_-1px_0_rgba(255,255,255,0.05)]"
            />
         </div>

         <div className="space-y-4">
            <label className="font-jetbrains text-[10px] text-normal uppercase tracking-[0.4em] font-black italic flex items-center gap-2">
               New Password
            </label>
            <input 
              type="password" placeholder="••••••••"
              className="w-full bg-dark border border-white/10 p-5 font-jetbrains text-[12px] text-normal focus:border-accent transition-all outline-none rounded-none shadow-[inset_0_-1px_0_rgba(255,255,255,0.05)]"
            />
         </div>

         <div className="col-span-1 md:col-span-2 space-y-4">
            <label className="font-jetbrains text-[10px] text-normal uppercase tracking-[0.4em] font-black italic flex items-center gap-2">
               Confirm Password
            </label>
            <input 
              type="password" placeholder="••••••••"
              className="w-full bg-dark border border-white/10 p-5 font-jetbrains text-[12px] text-normal focus:border-accent transition-all outline-none rounded-none shadow-[inset_0_-1px_0_rgba(255,255,255,0.05)]"
            />
         </div>

         <div className="col-span-1 md:col-span-2 flex flex-col sm:flex-row gap-4 pt-6">
            <button className="flex-1 px-8 py-5 bg-accent text-dark font-jetbrains text-[11px] font-black uppercase tracking-[0.4em] hover:bg-white hover:text-dark transition-all rounded-[2px] shadow-accent-soft">Update Password</button>
            <button className="flex-1 px-8 py-5 border border-white/5 text-normal/20 hover:bg-white/5 hover:text-normal font-jetbrains text-[11px] font-black uppercase tracking-[0.4em] transition-all rounded-[2px]">Cancel</button>
         </div>

      </div>

    </div>
  )
}

export default SecuritySettings

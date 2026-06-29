import React, { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { updateUserProfile } from '../../redux/slices/profileSlice'

const ProfileForm = () => {
  const dispatch = useDispatch()
  const { user, updateLoading, updateError } = useSelector((state) => state.profile)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    location: '',
    bio: '',
    companyName: '',
    gstNumber: ''
  })

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || '',
        phone: user.phone || '',
        location: user.location || '',
        bio: user.bio || '',
        companyName: user.company?.name || '',
        gstNumber: user.company?.gstNumber || ''
      })
    }
  }, [user])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaveSuccess(false)
    const payload = {
      fullName: formData.fullName,
      phone: formData.phone,
      location: formData.location,
      bio: formData.bio,
      company: {
        name: formData.companyName,
        gstNumber: formData.gstNumber
      }
    }
    const result = await dispatch(updateUserProfile(payload))
    if (updateUserProfile.fulfilled.match(result)) {
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 3000)
    }
  }

  return (
    <div className="space-y-12 h-full flex flex-col justify-between">
      
      {/* -------------------- PROFILE SECTION -------------------- */}
      <div className="space-y-12">
         <div className="flex justify-between items-end border-b border-white/10 pb-6">
            <h2 className="font-newsreader italic text-4xl text-normal font-extralight tracking-tight lowercase">Profile <span className="opacity-40 italic">Details</span></h2>
            <div className="flex gap-4">
               {saveSuccess && (
                  <span className="font-jetbrains text-[8px] text-accent uppercase tracking-widest flex items-center gap-2">
                     <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                     Changes Saved
                  </span>
               )}
               {updateError && (
                  <span className="font-jetbrains text-[8px] text-red-500 uppercase tracking-widest flex items-center gap-2">
                     Error: {updateError}
                  </span>
               )}
            </div>
         </div>

         <form className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10" onSubmit={handleSave}>
            
            <div className="space-y-3">
               <label className="font-jetbrains text-[9px] text-normal uppercase tracking-[0.4em] font-black italic">Full Name</label>
               <input 
                  type="text" 
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  className="w-full bg-white/[0.02] border-b border-white/20 p-4 font-jetbrains text-[11px] text-normal focus:border-accent transition-all outline-none pl-0 rounded-none shadow-[inset_0_-1px_0_rgba(255,255,255,0.05)]"
               />
            </div>

            <div className="space-y-3">
               <label className="font-jetbrains text-[9px] text-normal uppercase tracking-[0.4em] font-black italic">Email Address <span className="text-accent/60 font-normal lowercase">(Locked)</span></label>
               <div className="w-full border-b border-white/10 p-4 font-jetbrains text-[11px] text-normal/40 pl-0">
                  {user?.email || 'N/A'}
               </div>
            </div>

            <div className="space-y-3">
               <label className="font-jetbrains text-[9px] text-normal uppercase tracking-[0.4em] font-black italic">Phone Number</label>
               <input 
                  type="tel" 
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full bg-white/[0.02] border-b border-white/20 p-4 font-jetbrains text-[11px] text-normal focus:border-accent transition-all outline-none pl-0 rounded-none shadow-[inset_0_-1px_0_rgba(255,255,255,0.05)]"
               />
            </div>

            <div className="space-y-3">
               <label className="font-jetbrains text-[9px] text-normal uppercase tracking-[0.4em] font-black italic">Location</label>
               <input 
                  type="text" 
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  className="w-full bg-white/[0.02] border-b border-white/20 p-4 font-jetbrains text-[11px] text-normal focus:border-accent transition-all outline-none pl-0 rounded-none shadow-[inset_0_-1px_0_rgba(255,255,255,0.05)]"
               />
            </div>

            <div className="col-span-1 md:col-span-2 space-y-3">
               <label className="font-jetbrains text-[9px] text-normal uppercase tracking-[0.4em] font-black italic">About Me / Bio</label>
               <textarea 
                  rows="4"
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  className="w-full bg-white/[0.02] border-b border-white/20 p-4 font-jetbrains text-[11px] text-normal focus:border-accent transition-all outline-none pl-0 resize-none leading-relaxed rounded-none shadow-[inset_0_-1px_0_rgba(255,255,255,0.05)]"
               />
            </div>

         </form>
      </div>

      {/* -------------------- COMPANY SECTION -------------------- */}
      <div className="pt-12 border-t border-white/10">
         <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            
            <div className="flex items-center gap-6 group">
               <div className="w-14 h-14 bg-white/[0.03] border border-white/10 flex items-center justify-center group-hover:border-accent/60 transition-colors shadow-2xl">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-white/20 group-hover:text-accent transition-colors"><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><path d="M3 21h18"/></svg>
               </div>
               <div className="space-y-1">
                  <p className="font-jetbrains text-[8px] text-normal uppercase tracking-[0.4em] font-black italic">Company Name</p>
                  <input 
                    type="text" 
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleInputChange}
                    className="w-full bg-transparent border-b border-white/10 pb-1 font-jetbrains text-[11px] text-normal font-medium tracking-wide outline-none focus:border-accent transition-all"
                  />
               </div>
            </div>

            <div className="flex items-center gap-6 group">
               <div className="w-14 h-14 bg-white/[0.03] border border-white/10 flex items-center justify-center group-hover:border-accent/60 transition-colors shadow-2xl">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-white/20 group-hover:text-accent transition-colors"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M16 4v16"/><path d="M12 4v16"/><path d="M8 4v16"/><path d="M3 10h18"/><path d="M3 14h18"/></svg>
               </div>
               <div className="space-y-1">
                  <p className="font-jetbrains text-[8px] text-normal uppercase tracking-[0.4em] font-black italic">GST Number</p>
                  <input 
                    type="text" 
                    name="gstNumber"
                    value={formData.gstNumber}
                    onChange={handleInputChange}
                    className="w-full bg-transparent border-b border-white/10 pb-1 font-jetbrains text-[11px] text-normal font-medium tracking-wide outline-none focus:border-accent transition-all"
                  />
               </div>
            </div>

         </div>
      </div>

      {/* -------------------- ACTION HUB -------------------- */}
      <div className="flex justify-end pt-12">
         <button 
            onClick={handleSave}
            disabled={updateLoading}
            className="px-20 py-5 bg-accent text-dark font-montserrat text-[14px] font-black uppercase tracking-[0.4em] hover:scale-[1.02] active:scale-[0.98] transition-all rounded-[2px] shadow-accent-soft disabled:opacity-50 disabled:cursor-not-allowed"
         >
            {updateLoading ? 'Saving...' : 'Save Changes'}
         </button>
      </div>

    </div>
  )
}

export default ProfileForm

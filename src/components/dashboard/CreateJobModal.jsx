import React, { useState, useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useDispatch, useSelector } from 'react-redux'
import { createPortal } from 'react-dom'
import { createJob, updateJob } from '../../redux/slices/jobSlice'

const CustomSelect = ({ label, value, options, onChange, name, placeholder = "Select Option" }) => {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const selectedOption = options.find(opt => opt.value === value)

  return (
    <div className="space-y-2 relative" ref={dropdownRef}>
      <label className="font-jetbrains text-[9px] font-black text-description/80 uppercase">{label}</label>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-white/[0.02] border border-white/10 px-6 py-4 font-jetbrains text-sm text-normal flex items-center justify-between hover:bg-white/[0.04] transition-all outline-none focus:border-accent/40"
      >
        <span className={!selectedOption ? '' : 'text-normal'}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <svg 
          width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" 
          className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 w-full z-[100] mt-1 bg-[#0d0d0d] border border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.5)] max-h-60 overflow-y-auto no-scrollbar animate-in fade-in slide-in-from-top-1 duration-200">
          {options.map((option) => (
            <div
              key={option.value}
              onClick={() => {
                onChange({ target: { name, value: option.value } })
                setIsOpen(false)
              }}
              className={`px-6 py-4 font-jetbrains text-sm cursor-pointer transition-all
                ${value === option.value ? 'bg-accent text-dark font-bold' : 'text-normal/60 hover:bg-white/5 hover:text-normal'}`}
            >
              {option.label}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const CreateJobModal = ({ isOpen, onClose, editData = null }) => {

  const modalRef = useRef(null)
  const overlayRef = useRef(null)
  const contentRef = useRef(null)
  const dispatch = useDispatch()
  const { loading } = useSelector((state) => state.jobs)
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    experienceLevel: 'beginner',
    mode: 'full-time',
    locationType: 'remote',
    currency: 'USD',
    minBudget: 0,
    maxBudget: 0,
    durationValue: 1,
    durationUnit: 'months',
    skillsRequired: [],
    thumbnail: null
  })

  useEffect(() => {
    if (editData) {
      setFormData({
        title: editData.title || '',
        description: editData.description || '',
        category: editData.category || '',
        experienceLevel: editData.experienceLevel || 'beginner',
        mode: editData.mode || 'full-time',
        locationType: editData.location?.type || 'remote',
        currency: editData.budget?.currency || 'USD',
        minBudget: editData.budget?.min || 0,
        maxBudget: editData.budget?.max || 0,
        durationValue: editData.estimatedDuration?.value || 1,
        durationUnit: editData.estimatedDuration?.unit || 'months',
        skillsRequired: editData.skillsRequired || [],
        thumbnail: null
      })
    } else {
      setFormData({
        title: '',
        description: '',
        category: '',
        experienceLevel: 'beginner',
        mode: 'full-time',
        locationType: 'remote',
        currency: 'USD',
        minBudget: 0,
        maxBudget: 0,
        durationValue: 1,
        durationUnit: 'months',
        skillsRequired: [],
        thumbnail: null
      })
    }
  }, [editData, isOpen])

  const [currentSkill, setCurrentSkill] = useState('')

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      gsap.to(overlayRef.current, { opacity: 1, duration: 0.4, ease: 'power2.out' })
      gsap.fromTo(contentRef.current, 
        { scale: 0.95, y: 20, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.2)' }
      )
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  const handleClose = () => {
    gsap.to(contentRef.current, { scale: 0.95, y: 20, opacity: 0, duration: 0.3, ease: 'power2.in' })
    gsap.to(overlayRef.current, { autoAlpha: 0, duration: 0.4, ease: 'power2.in', onComplete: () => {
      onClose()
      document.body.style.overflow = 'unset'
    }})
  }


  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const addSkill = () => {
    if (currentSkill.trim() && !formData.skillsRequired.includes(currentSkill.trim())) {
      setFormData(prev => ({
        ...prev,
        skillsRequired: [...prev.skillsRequired, currentSkill.trim()]
      }))
      setCurrentSkill('')
    }
  }

  const removeSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      skillsRequired: prev.skillsRequired.filter(s => s !== skillToRemove)
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const jobPayload = {
      title: formData.title,
      description: formData.description,
      category: formData.category,
      experienceLevel: formData.experienceLevel,
      mode: formData.mode,
      location: {
        type: formData.locationType,
        address: {}
      },
      budget: {
        min: formData.currency === 'INR' ? 0 : Number(formData.minBudget),
        max: Number(formData.maxBudget),
        currency: formData.currency
      },
      estimatedDuration: {
        value: Number(formData.durationValue),
        unit: formData.durationUnit
      },
      skillsRequired: formData.skillsRequired
    }

    let resultAction;
    if (editData) {
      resultAction = await dispatch(updateJob({ id: editData._id, jobData: jobPayload }))
    } else {
      resultAction = await dispatch(createJob(jobPayload))
    }

    if (createJob.fulfilled.match(resultAction) || updateJob.fulfilled.match(resultAction)) {
      handleClose()
      if (!editData) {
        setFormData({
          title: '',
          description: '',
          category: '',
          experienceLevel: 'beginner',
          mode: 'full-time',
          locationType: 'remote',
          currency: 'USD',
          minBudget: 0,
          maxBudget: 0,
          durationValue: 1,
          durationUnit: 'months',
          skillsRequired: [],
          thumbnail: null
        })
      }
    }

  }

  if (!isOpen) return null

  return (
    <div ref={modalRef} className="fixed inset-0 z-[9999] flex items-center justify-center p-4 md:p-8">
      <div 
        ref={overlayRef}
        onClick={handleClose}
        className="absolute inset-0 bg-dark/90 backdrop-blur-xl opacity-0 pointer-events-none"
      />
      
      <div 
        ref={contentRef}
        className="relative w-full max-w-4xl bg-[#0d0d0d] border border-white/[0.08] overflow-hidden shadow-[0_30px_100px_rgba(0,0,0,0.8)] opacity-0 flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 md:p-8 border-b border-white/[0.05] shrink-0">
           <div className="flex flex-col">
              <h2 className="font-newsreader italic text-2xl text-accent">{editData ? 'Edit Job Post' : 'Create Job Post'}</h2>
              <p className="font-jetbrains text-[9px] text-description/80 uppercase tracking-widest mt-1">
                {editData ? 'Update the details of your job' : 'Fill out the details to post your job'}
              </p>
           </div>
            <button 
              onClick={handleClose}
              className="w-10 h-10 border border-white/10 flex items-center justify-center text-description/80 hover:text-accent hover:border-accent transition-all duration-300"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
           </button>
        </div>

        {/* Form Area */}
        <form 
          onSubmit={handleSubmit} 
          className="p-6 md:p-10 space-y-10 overflow-y-auto no-scrollbar flex-1 min-h-0"
          data-lenis-prevent
        >
           
           {/* Basic Info */}
           <div className="space-y-6">
              <div className="space-y-2">
                 <label className="font-jetbrains text-[10px] font-black text-accent tracking-[0.2em] uppercase">Job Title *</label>
                 <input 
                   name="title"
                   required
                   value={formData.title}
                   onChange={handleChange}
                   placeholder="Enter job title"
                   className="w-full bg-white/[0.02] border border-white/10 px-6 py-4 font-jetbrains text-sm text-normal focus:border-accent/40 outline-none transition-all"
                 />
              </div>

              <div className="space-y-2">
                 <label className="font-jetbrains text-[10px] font-black text-accent tracking-[0.2em] uppercase">Job Description *</label>
                 <textarea 
                   name="description"
                   required
                   value={formData.description}
                   onChange={handleChange}
                   placeholder="Describe the job requirements, responsibilities, and qualifications..."
                   className="w-full bg-white/[0.02] border border-white/10 px-6 py-4 font-jetbrains text-sm text-normal focus:border-accent/40 outline-none transition-all min-h-[120px] resize-none"
                 />
              </div>
           </div>

           {/* Job Details Grid */}
           <div className="space-y-6">
              <h3 className="font-montserrat text-[14px] font-black text-normal tracking-[0.2em] uppercase border-b border-white/5 pb-2">Job Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <CustomSelect 
                   label="Category *"
                   name="category"
                   value={formData.category}
                   onChange={handleChange}
                   placeholder="Select Category"
                   options={[
                     { value: 'design-branding', label: 'Design & Branding' },
                     { value: 'content-copywriting', label: 'Content & Copywriting' },
                     { value: 'video-audio', label: 'Video & Audio' },
                     { value: 'marketing-growth', label: 'Marketing & Growth' },
                     { value: 'tech-website', label: 'Tech & Website' },
                     { value: 'sales-client-work', label: 'Sales & Client Work' },
                   ]}
                 />

                 <CustomSelect 
                   label="Experience Level *"
                   name="experienceLevel"
                   value={formData.experienceLevel}
                   onChange={handleChange}
                   options={[
                     { value: 'beginner', label: 'Beginner' },
                     { value: 'intermediate', label: 'Intermediate' },
                     { value: 'expert', label: 'Expert' },
                   ]}
                 />

                 <CustomSelect 
                   label="Job Mode *"
                   name="mode"
                   value={formData.mode}
                   onChange={handleChange}
                   options={[
                     { value: 'full-time', label: 'Full-time' },
                     { value: 'part-time', label: 'Part-time' },
                     { value: 'contract', label: 'Contract' },
                   ]}
                 />

                 <CustomSelect 
                   label="Location Type *"
                   name="locationType"
                   value={formData.locationType}
                   onChange={handleChange}
                   options={[
                     { value: 'remote', label: 'Remote' },
                     { value: 'on-site', label: 'On-site' },
                     { value: 'hybrid', label: 'Hybrid' },
                   ]}
                 />

                 <div className="md:col-span-2">
                   <CustomSelect 
                     label="Currency *"
                     name="currency"
                     value={formData.currency}
                     onChange={handleChange}
                     options={[
                       { value: 'USD', label: 'USD' },
                       { value: 'INR', label: 'INR' },
                       { value: 'EUR', label: 'EUR' },
                       { value: 'LPA', label: 'LPA' },
                     ]}
                   />
                 </div>
              </div>
           </div>


           {/* Budget Range */}
           <div className="space-y-6">
              <h3 className="font-montserrat text-[14px] font-black text-normal tracking-[0.2em] uppercase border-b border-white/5 pb-2">
                {formData.currency === 'INR' ? 'Budget Details' : 'Budget Range'}
              </h3>

              {formData.currency === 'INR' && (
                <div className="flex gap-4 animate-in fade-in slide-in-from-left-4 duration-500">
                  <div className="w-8 h-8 bg-accent/20 flex items-center justify-center shrink-0">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-accent"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
                  </div>
                  <p className="font-jetbrains text-[11px] text-accent/90 leading-relaxed uppercase tracking-wider">
                    For <span className="text-accent font-black">{formData.mode?.replace('-', ' ')}</span> roles with INR, please enter the Min and Max budget in LPA (Lakhs Per Annum). E.g. 12 LPA.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {formData.currency === 'INR' ? (
                   <div className="space-y-4 md:col-span-2">
                     <div className="space-y-2">
                       <label className="font-jetbrains text-[9px] font-black text-accent uppercase tracking-widest flex items-center gap-2">
                         <div className="w-5 h-5 border border-accent flex items-center justify-center text-[10px] font-black italic">$</div>
                         Budget in LPA (Lakhs Per Annum)
                       </label>
                       <input 
                         type="number"
                         name="maxBudget"
                         value={formData.maxBudget}
                         onChange={handleChange}
                         placeholder="e.g. 12"
                         className="w-full bg-white/[0.02] border border-white/10 px-6 py-4 font-jetbrains text-sm text-normal focus:border-accent/40 outline-none placeholder:text-description/20"
                       />
                     </div>
                   </div>
                 ) : (
                   <>
                     <div className="space-y-2">
                        <label className="font-jetbrains text-[9px] font-black text-description/80 uppercase">Minimum Budget *</label>
                        <input 
                          type="number"
                          name="minBudget"
                          value={formData.minBudget}
                          onChange={handleChange}
                          className="w-full bg-white/[0.02] border border-white/10 px-6 py-4 font-jetbrains text-sm text-normal focus:border-accent/40 outline-none"
                        />
                     </div>
                     <div className="space-y-2">
                        <label className="font-jetbrains text-[9px] font-black text-description/80 uppercase">Maximum Budget *</label>
                        <input 
                          type="number"
                          name="maxBudget"
                          value={formData.maxBudget}
                          onChange={handleChange}
                          className="w-full bg-white/[0.02] border border-white/10 px-6 py-4 font-jetbrains text-sm text-normal focus:border-accent/40 outline-none"
                        />
                     </div>
                   </>
                 )}
               </div>
            </div>

            {/* Duration */}
            <div className="space-y-6">
               <h3 className="font-montserrat text-[14px] font-black text-normal tracking-[0.2em] uppercase border-b border-white/5 pb-2">Duration</h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                     <label className="font-jetbrains text-[9px] font-black text-description/80 uppercase">Duration Value *</label>
                     <input 
                       type="number"
                       name="durationValue"
                       value={formData.durationValue}
                       onChange={handleChange}
                       placeholder="e.g. 1"
                       className="w-full bg-white/[0.02] border border-white/10 px-6 py-4 font-jetbrains text-sm text-normal focus:border-accent/40 outline-none"
                     />
                  </div>
                  <CustomSelect 
                    label="Duration Unit *"
                    name="durationUnit"
                    value={formData.durationUnit}
                    onChange={handleChange}
                    options={[
                      { value: 'hours', label: 'Hours' },
                      { value: 'days', label: 'Days' },
                      { value: 'weeks', label: 'Weeks' },
                      { value: 'months', label: 'Months' },
                    ]}
                  />
               </div>
            </div>

           {/* Skills */}
           <div className="space-y-6">
              <h3 className="font-montserrat text-[14px] font-black text-normal tracking-[0.2em] uppercase border-b border-white/5 pb-2">Required Skills</h3>
              <div className="flex gap-4">
                 <input 
                   value={currentSkill}
                   onChange={(e) => setCurrentSkill(e.target.value)}
                   placeholder="Add a skill"
                   className="flex-1 bg-white/[0.02] border border-white/10 px-6 py-4 font-jetbrains text-sm text-normal focus:border-accent/40 outline-none"
                   onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                 />
                 <button 
                   type="button"
                   onClick={addSkill}
                   className="bg-accent text-dark px-8 py-4 font-jetbrains text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all"
                 >
                    Add Skill
                 </button>
              </div>
              <div className="flex flex-wrap gap-3">
                 {formData.skillsRequired.map(skill => (
                   <div key={skill} className="bg-white/5 border border-white/10 px-4 py-2 flex items-center gap-3">
                      <span className="font-jetbrains text-[10px] text-accent uppercase tracking-widest">{skill}</span>
                      <button onClick={() => removeSkill(skill)} className="text-description/80 hover:text-red-500 transition-colors">
                         <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M18 6L6 18M6 6l12 12"/></svg>
                      </button>
                   </div>
                 ))}
              </div>
           </div>

           {/* Thumbnail */}
           <div className="space-y-6 pb-10">
              <h3 className="font-montserrat text-[14px] font-black text-normal tracking-[0.2em] uppercase border-b border-white/5 pb-2">Job Image</h3>
              <div className="space-y-2">
                 <label className="font-jetbrains text-[9px] font-black text-description/80 uppercase">Thumbnail Image</label>
                 <div className="flex flex-col gap-4">
                    <input 
                      type="file"
                      accept="image/*"
                      className="hidden"
                      id="job-thumbnail"
                      onChange={(e) => setFormData(prev => ({ ...prev, thumbnail: e.target.files[0] }))}
                    />
                    <label 
                      htmlFor="job-thumbnail"
                      className="w-fit bg-white/5 border border-white/10 px-6 py-3 cursor-pointer hover:bg-white/10 transition-all flex items-center gap-3"
                    >
                       <span className="font-jetbrains text-[10px] text-normal uppercase tracking-widest">Choose File</span>
                       <span className="font-jetbrains text-[10px] text-description/80">
                          {formData.thumbnail ? formData.thumbnail.name : 'No file chosen'}
                       </span>
                    </label>
                    <p className="font-jetbrains text-[8px] text-description/80 italic">No image selected. Upload a thumbnail image for the job.</p>
                 </div>
              </div>
           </div>
        </form>

        {/* Footer Actions */}
        <div className="p-6 md:p-2 border-t border-white/[0.05] flex items-center justify-end gap-6 shrink-0 bg-[#0d0d0d]">
            <button 
              type="button"
              onClick={handleClose}
              className="font-jetbrains text-[11px] font-black text-description/80 hover:text-normal uppercase tracking-[0.4em] transition-colors py-4 px-6 border border-white/10"
            >
               Cancel
            </button>
           <button 
             onClick={handleSubmit}
             disabled={loading}
             className="bg-accent text-dark px-10 py-4 font-montserrat text-[14px] font-black uppercase tracking-[0.2em] flex items-center gap-3 hover:scale-[1.05] active:scale-95 transition-all shadow-[0_10px_40px_rgba(177,227,70,0.2)] disabled:opacity-50 disabled:grayscale"
           >
              {loading ? (
                <div className="w-4 h-4 border-2 border-dark/20 border-t-dark animate-spin" />
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M12 5v14M5 12h14"/></svg>
              )}
              {loading ? (editData ? 'Updating...' : 'Creating...') : (editData ? 'Update Job' : 'Create Job')}
           </button>
        </div>
      </div>
    </div>
  )
}

export default CreateJobModal

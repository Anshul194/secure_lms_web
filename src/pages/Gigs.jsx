import React, { useState, useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import gsap from 'gsap'
import { fetchExploreJobs } from '../redux/slices/jobSlice'

const GigCard = ({ gig }) => {
  const cardRef = useRef(null)

  // Use a fallback image if none exists
  const displayImage = gig.image || gig.thumbnail || '/gig_motion.png';
  const displayIcon = gig.icon || (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
      <path d="M3.27 6.96L12 12.01l8.73-5.05" /><path d="M12 22.08V12" />
    </svg>
  );

  // Helper to strictly ensure we return a string, never an object
  const safeRender = (val) => {
    if (val === null || val === undefined) return '';
    if (typeof val === 'string') return val;
    if (typeof val === 'number') return String(val);
    if (Array.isArray(val)) return val.map(safeRender).join(', ');
    if (typeof val === 'object') {
      // If it's an object, try to find a string-like property recursively
      const preferred = val.address || val.type || val.name || val.label || val.title || val.value;
      if (preferred && typeof preferred !== 'object') return String(preferred);
      if (preferred && typeof preferred === 'object') return safeRender(preferred);
      // Last resort: stringify but catch circulars
      try { return JSON.stringify(val); } catch (e) { return '[Data]'; }
    }
    return String(val);
  };

  return (
    <div
      ref={cardRef}
      className="gig-reveal flex flex-col group cursor-pointer bg-white/[0.01] border border-white/5 hover:bg-white/[0.02] sm:p-6 lg:p-8 transition-all duration-500"
    >
      {/* Image Container */}
      <div className="relative aspect-[4/5] w-full mb-8 overflow-hidden bg-white/[0.02]">
        <img
          src={displayImage}
          alt={gig.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-80 group-hover:opacity-100"
        />
        {/* Badge Icon */}
        <div className="absolute top-6 left-6 w-11 h-11 bg-black/60 backdrop-blur-xl border border-white/10 flex items-center justify-center text-accent">
          {displayIcon}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h3 className="font-newsreader italic text-[clamp(1rem,2vw,1.5rem)] leading-none text-normal transition-colors group-hover:text-accent">
            {safeRender(gig.title)}
          </h3>

          {/* Structured Specifics Grid */}
          <div className="mt-4 grid grid-cols-1 gap-y-2">
            {[
              { label: 'Role', value: safeRender(gig.role || gig.position || 'Specialist') },
              { label: 'Location', value: safeRender(gig.location || gig.locationDetails || 'Remote') },
              { label: 'Report to', value: safeRender(gig.reportTo || 'Manager') },
              { label: 'Working days', value: safeRender(gig.workingDays || 'Mon to Fri') },
              { label: 'Timings', value: safeRender(gig.timings || 'Flexible') }
            ].map((item, i) => (
              <div key={i} className="flex gap-2 items-baseline">
                <span className="font-jetbrains text-[9px] text-description uppercase tracking-[0.2em] shrink-0">{item.label}:</span>
                <span className="font-jetbrains text-[11px] text-normal/80 tracking-wide">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="font-montserrat text-[14px] leading-relaxed text-description tracking-wide max-w-[95%] text-balance line-clamp-3">
          <span className="text-white/40 uppercase text-[9px] tracking-widest block mb-2 font-bold">Position Overview</span>
          {safeRender(gig.description)}
        </p>

        {/* Metadata Icon Row */}
        <div className="flex flex-col gap-4 pt-6 border-t border-white/5">
          <div className="flex items-center gap-3 text-description">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
            <span className="font-jetbrains text-[11px] uppercase tracking-widest">{safeRender(gig.type || 'Full Time')}</span>
          </div>
          <div className="flex items-center gap-3 text-description">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            <span className="font-jetbrains text-[11px] uppercase tracking-widest">{safeRender(gig.shift || 'Day')}</span>
          </div>
          <div className="flex items-center gap-3 text-description">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            <span className="font-jetbrains text-[11px] uppercase tracking-widest">{safeRender(gig.workMode || 'Remote')}</span>
          </div>
        </div>

        {/* Proposals & Date Row */}
        <div className="flex items-center justify-between gap-4 text-description pt-2">
          {/* <div className="flex items-center gap-3">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                <span className="font-jetbrains text-[11px] tracking-wide">{safeRender(gig.proposals || 0)} proposals</span>
            </div> */}
          <div className="flex items-center gap-3">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            <span className="font-jetbrains text-[11px] tracking-wide">Posted {gig.createdAt ? new Date(gig.createdAt).toLocaleDateString() : 'Recently'}</span>
          </div>
        </div>

        {/* Badges Row */}
        <div className="flex gap-2">
          {(gig.badges || [safeRender(gig.type) || 'Gig']).map((badge, bi) => (
            <span key={bi} className="px-5 py-2 bg-accent/10 border border-accent/20 rounded-full font-jetbrains text-[9px] font-bold text-accent tracking-[0.2em] uppercase">
              {safeRender(badge)}
            </span>
          ))}
        </div>

        {/* Skill Tags Cloud */}
        <div className="flex flex-wrap gap-2">
          {(gig.skills || gig.tags || []).slice(0, 3).map((skill, si) => (
            <span key={si} className="px-3 py-1.5 border border-white/10 font-jetbrains text-[9px] text-description uppercase tracking-widest hover:border-white/30 transition-colors">
              {safeRender(skill)}
            </span>
          ))}
          {((gig.skills?.length || gig.tags?.length || 0) > 3) && (
            <span className="px-3 py-1.5 bg-white/5 border border-white/10 font-jetbrains text-[9px] text-description uppercase tracking-widest">
              +{((gig.skills?.length || gig.tags?.length || 0) - 3)}
            </span>
          )}
        </div>

        {/* Footer Button */}
        <button className="w-full mt-2 py-5 bg-accent text-dark font-jetbrains text-[11px] font-bold tracking-[0.4em] uppercase hover:bg-[#cbf76c] active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-3 group/btn">
          APPLY NOW
          <span className="text-lg translate-y-[-1px] group-hover/btn:translate-x-1 transition-transform">›</span>
        </button>
      </div>
    </div>
  )
}

const Gigs = () => {
  const dispatch = useDispatch()
  const { exploreJobs, loading, submitting } = useSelector(state => state.jobs)
  const [activeFilter, setActiveFilter] = useState('All Categories')
  const [selectedJob, setSelectedJob] = useState(null)
  const containerRef = useRef(null)

  const filters = [
    'All Categories', 'Design & Branding', 'Content & Copywriting', 'Video & Audio', 'Marketing & Growth', 'Tech & Website', 'Sales & Clientwork'
  ]

  useEffect(() => {
    dispatch(fetchExploreJobs({ page: 1, limit: 20, isAdminApproved: true }))
  }, [dispatch])



  const jobsList = Array.isArray(exploreJobs) ? exploreJobs : [];
  const filteredJobs = activeFilter === 'All Categories'
    ? jobsList
    : jobsList.filter(g => g.category === activeFilter || g.title?.includes(activeFilter))

  if (selectedJob) {
    return <JobDetail job={selectedJob} onBack={() => setSelectedJob(null)} submitting={submitting} dispatch={dispatch} />;
  }

  return (
    <div ref={containerRef} className="min-h-screen bg-dark pt-36 pb-32 px-4 md:px-12 lg:px-20 overflow-x-clip">
      <div className="max-w-7xl mx-auto">
        <div className="mb-0">
          <div className="flex items-baseline gap-6 gig-header-reveal flex-wrap">
            <h1 className="font-newsreader text-[clamp(4rem,10vw,8rem)] leading-tight font-extralight">
              Gigs
            </h1>
          </div>
        </div>

        <div className="mb-12">
          <div className="mt-6 md:mt-12 flex items-center w-full relative">
            <div className="sticky left-0 md:relative z-20 bg-dark md:bg-transparent pr-4 md:pr-8 flex-shrink-0">
              <span className="inline-flex items-center justify-center h-[38px] font-jetbrains text-[9px] bg-accent px-5 md:px-6 font-bold text-dark tracking-[0.2em] uppercase whitespace-nowrap border border-accent">
                FILTER BY
              </span>
              <div className="absolute top-0 right-[-32px] bottom-0 w-12 bg-gradient-to-r from-dark to-transparent z-10 md:hidden pointer-events-none" />
            </div>

            <div className="flex flex-nowrap overflow-x-auto scrollbar-hide gap-3 w-full pl-4 md:pl-0 pb-4 -mb-4 touch-pan-x">
              {filters.map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`inline-flex items-center justify-center h-[38px] whitespace-nowrap px-6 font-jetbrains text-[9px] font-bold tracking-[0.3em] uppercase transition-all duration-500 border ${activeFilter === filter
                      ? 'bg-accent border-accent text-dark'
                      : 'text-description border-white/10 hover:border-accent/40 hover:text-accent'
                    }`}
                >
                  {filter}
                </button>
              ))}
              <div className="flex-shrink-0 w-8 md:hidden" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-24">
          {filteredJobs.length > 0 ? (
            filteredJobs.map((gig) => (
              <div key={gig._id || gig.id} onClick={() => setSelectedJob(gig)}>
                <GigCard gig={gig} />
              </div>
            ))
          ) : (
            <div className="col-span-full py-20 flex justify-center items-center">
              {loading ? (
                <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
              ) : (
                <span className="opacity-30 font-jetbrains uppercase tracking-[0.4em] text-xs">No gigs found in this category</span>
              )}
            </div>
          )}
        </div>

        <style>{`
          .scrollbar-hide::-webkit-scrollbar,
          [class*='overflow-x']::-webkit-scrollbar {
            display: none !important;
            width: 0 !important;
            height: 0 !important;
          }
          .scrollbar-hide,
          [class*='overflow-x'] {
            -ms-overflow-style: none !important;
            scrollbar-width: none !important;
          }
        `}</style>
      </div>
    </div>
  )
}

const JobDetail = ({ job, onBack, submitting, dispatch }) => {
  const [formData, setFormData] = useState({
    coverLetter: '',
    proposedAmount: '',
    additionalInfo: ''
  })
  const [cvFile, setCvFile] = useState(null)

  const safeRender = (val) => {
    if (val === null || val === undefined) return '';
    if (typeof val === 'string') return val;
    if (typeof val === 'number') return String(val);
    if (Array.isArray(val)) return val.map(v => (typeof v === 'object' ? (v.name || v.label || JSON.stringify(v)) : String(v))).join(', ');
    if (typeof val === 'object') {
      const preferred = val.address || val.type || val.name || val.label || val.title || val.value;
      if (preferred && typeof preferred !== 'object') return String(preferred);
      try { return JSON.stringify(val); } catch (e) { return '[Data]'; }
    }
    return String(val);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!cvFile) {
      alert('Please upload your CV');
      return;
    }
    
    const body = new FormData();
    body.append('coverLetter', formData.coverLetter);
    body.append('proposedAmount', formData.proposedAmount);
    body.append('cv', cvFile);
    body.append('additionalInfo', formData.additionalInfo);

    import('../redux/slices/jobSlice').then(m => dispatch(m.submitProposal({ jobId: job._id || job.id, formData: body })))
      .then(res => {
        if (!res.error) {
          alert('Proposal submitted successfully!');
          onBack();
        }
      });
  };

  return (
    <div className="min-h-screen bg-dark pt-36 pb-32 px-4 md:px-12 lg:px-20 animate-in fade-in duration-700">
      <div className="max-w-7xl mx-auto">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-accent font-jetbrains text-[10px] uppercase tracking-[0.2em] mb-12 hover:gap-4 transition-all"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
          Back to Job Postings
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-[1.5fr,1fr] gap-16">
          <div className="flex flex-col gap-12">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h1 className="font-newsreader text-[clamp(3rem,6vw,5rem)] leading-none italic">{safeRender(job.title)}</h1>
              </div>
              <p className="font-jetbrains text-[10px] text-description uppercase tracking-[0.3em]">
                Posted by Client • {job.createdAt ? new Date(job.createdAt).toLocaleDateString() : 'Recently'}
              </p>
            </div>

            <div className="relative aspect-video w-full rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl">
              <img src={job.image || job.thumbnail || '/gig_motion.png'} className="w-full h-full object-cover opacity-60" alt="" />
              <div className="absolute inset-0 bg-gradient-to-t from-dark via-transparent to-transparent" />
              <div className="absolute bottom-12 left-12 right-12">
                <p className="font-montserrat text-sm md:text-lg text-description leading-relaxed max-w-2xl">{safeRender(job.description)}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>, label: 'Job Type', value: job.type || 'Full Time' },
                { icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>, label: 'Location', value: job.location || 'Remote' },
                { icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>, label: 'Work Mode', value: job.workMode || 'Remote' },
                { icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>, label: 'Budget', value: job.budget || '$1k - $5k' },
                { icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>, label: 'Experience Level', value: job.experienceLevel || 'Expert' },
                { icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>, label: 'Posted', value: job.createdAt ? new Date(job.createdAt).toLocaleDateString() : 'Recently' }
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-6 p-8 bg-white/[0.02] border border-white/5 group hover:bg-white/[0.04] transition-all">
                  <div className="w-12 h-12 flex items-center justify-center bg-accent text-dark">{item.icon}</div>
                  <div>
                    <p className="font-jetbrains text-[9px] uppercase tracking-widest text-description mb-1">{item.label}</p>
                    <p className="font-montserrat font-bold text-sm text-normal">{safeRender(item.value)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-6">
              <h4 className="font-newsreader text-2xl italic">Skills Required</h4>
              <div className="flex flex-wrap gap-3">
                {(job.skills || job.tags || ['Design', 'Growth', 'Strategy']).map((skill, i) => (
                  <span key={i} className="px-6 py-3 border border-white/10 font-jetbrains text-[10px] uppercase tracking-widest bg-white/5 hover:border-accent/40 transition-colors cursor-default">
                    {safeRender(skill)}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-8 sticky top-36 h-fit animate-in slide-in-from-right duration-700 delay-300">
            <div className="p-10 md:p-12 bg-white/[0.02] border border-white/10 rounded-[2.5rem] relative overflow-hidden group shadow-2xl">
              <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 blur-[80px]" />
              
              <div className="relative z-10 flex flex-col gap-10">
                <div className="flex flex-col items-center text-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-accent/20 flex items-center justify-center text-accent ring-8 ring-accent/5">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                  </div>
                  <div>
                    <h3 className="font-newsreader text-3xl italic mb-2">Submit Your Proposal</h3>
                    <p className="font-jetbrains text-[10px] text-description uppercase tracking-widest">Stand out with a compelling proposal.</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-8">
                  <div className="flex flex-col gap-4">
                    <label className="font-jetbrains text-[10px] text-normal uppercase tracking-widest">Why do you think you're a good fit?</label>
                    <textarea 
                      required
                      value={formData.coverLetter}
                      onChange={(e) => setFormData({ ...formData, coverLetter: e.target.value })}
                      placeholder="Share your expertise..."
                      className="w-full bg-dark/50 border border-white/10 p-6 min-h-[160px] font-montserrat text-sm text-normal focus:border-accent outline-none transition-all placeholder:opacity-30"
                    />
                  </div>

                  <div className="flex flex-col gap-4">
                    <label className="font-jetbrains text-[10px] text-normal uppercase tracking-widest">Proposed Amount</label>
                    <div className="relative group">
                      <span className="absolute left-6 top-1/2 -translate-y-1/2 text-accent font-bold">₹</span>
                      <input 
                        type="number"
                        required
                        value={formData.proposedAmount}
                        onChange={(e) => setFormData({ ...formData, proposedAmount: e.target.value })}
                        placeholder="0.00"
                        className="w-full bg-dark/50 border border-white/10 py-5 pl-12 pr-6 font-jetbrains text-sm text-normal focus:border-accent outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    <label className="font-jetbrains text-[10px] text-normal uppercase tracking-widest">Upload your cv (pdf/docx)</label>
                    <div className="relative h-20 group">
                      <input 
                        type="file" 
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => setCvFile(e.target.files[0])}
                        className="absolute inset-0 opacity-0 cursor-pointer z-10" 
                      />
                      <div className="absolute inset-0 border border-dashed border-white/20 flex items-center justify-between px-6 group-hover:border-accent/40 transition-colors">
                        <span className="font-jetbrains text-[10px] text-description uppercase tracking-widest">
                          {cvFile ? cvFile.name : 'Choose File'}
                        </span>
                        <div className="w-8 h-8 rounded bg-accent/10 flex items-center justify-center text-accent"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="12" y1="18" x2="12" y2="12"></line><line x1="9" y1="15" x2="15" y2="15"></line></svg></div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    <label className="font-jetbrains text-[10px] text-normal uppercase tracking-widest">Additional Information (optional)</label>
                    <textarea 
                      value={formData.additionalInfo}
                      onChange={(e) => setFormData({ ...formData, additionalInfo: e.target.value })}
                      placeholder="Any links or references..."
                      className="w-full bg-dark/50 border border-white/10 p-6 min-h-[100px] font-montserrat text-sm text-normal focus:border-accent outline-none transition-all placeholder:opacity-30"
                    />
                  </div>

                  <button 
                    disabled={submitting}
                    type="submit"
                    className="w-full py-6 bg-accent text-dark font-jetbrains text-[11px] font-bold tracking-[0.4em] uppercase hover:bg-[#cbf76c] active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? 'SUBMITTING...' : 'SUBMIT PROPOSAL'}
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                  </button>
                </form>

                <div className="p-6 bg-accent/5 border border-accent/10 rounded-2xl">
                  <p className="font-montserrat text-[11px] text-description text-center italic">
                    <strong className="text-accent not-italic">Pro Tip:</strong> Personalize your cover letter to highlight relevant experience for a 2x better response rate!
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Gigs

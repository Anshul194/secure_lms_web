import React, { useRef, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { updateUserProfile, deleteDocument, deleteEducation } from '../../redux/slices/profileSlice'
import ConfirmModal from './ConfirmModal'

const AcademicInfo = () => {
  const fileInputRef = useRef(null)
  const dispatch = useDispatch()
  const { user, updateLoading } = useSelector((state) => state.profile)
  const education = user?.education || []
  const documentation = user?.documentation || []

  // Modal State
  const [modal, setModal] = useState({
    isOpen: false,
    type: null, // 'doc' or 'edu'
    id: null,
    title: '',
    message: ''
  })

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (file) {
      const formData = new FormData()
      formData.append('documentation', file)
      
      try {
        await dispatch(updateUserProfile(formData)).unwrap()
      } catch (err) {
        alert(`Upload failed: ${err}`)
      }
    }
  }

  const openDeleteModal = (type, id, name) => {
    setModal({
      isOpen: true,
      type,
      id,
      title: `Remove ${type === 'doc' ? 'Document' : 'Education'}?`,
      message: `Are you certain you wish to purge "${name}" from your permanent record? This action cannot be undone.`
    })
  }

  const handleConfirmDelete = async () => {
    const { type, id } = modal
    try {
      if (type === 'doc') {
        await dispatch(deleteDocument(id)).unwrap()
      } else {
        await dispatch(deleteEducation(id)).unwrap()
      }
      setModal({ ...modal, isOpen: false })
    } catch (err) {
      alert(`Deletion failed: ${err}`)
    }
  }

  return (
    <div className="space-y-12">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        onChange={handleFileChange}
        accept=".pdf,.jpg,.jpeg,.png"
      />

      <ConfirmModal 
        isOpen={modal.isOpen}
        onClose={() => setModal({ ...modal, isOpen: false })}
        onConfirm={handleConfirmDelete}
        title={modal.title}
        message={modal.message}
        confirmText="Confirm Deletion"
        loading={updateLoading}
      />
      
      {/* -------------------- EDUCATION HISTORY -------------------- */}
      <div className="space-y-8">
         <div className="flex justify-between items-end border-b border-white/5 pb-4">
            <h2 className="font-newsreader italic text-3xl text-normal font-extralight tracking-tight lowercase flex items-center gap-2">
               <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 2L2 7l10 5l10-5l-10-5z M2 17l10 5l10-5 M2 12l10 5l10-5" /></svg>
               Education <span className="opacity-40 italic">History</span>
            </h2>
            <button className="px-6 py-2 border border-white/5 font-jetbrains text-[10px] text-normal/40 uppercase tracking-[0.2em] hover:bg-white/5 transition-all">View All</button>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {education.length > 0 ? (
               education.map((edu, index) => (
                  <div key={edu._id || index} className="p-8 border border-white/5 bg-white/[0.01] flex flex-col items-start space-y-4 group relative overflow-hidden">
                     <div className="absolute top-0 right-0 w-16 h-16 bg-accent/[0.02] -rotate-45 translate-x-8 -translate-y-8 border-b border-white/10" />
                     
                     <div className="space-y-1 relative z-10 w-full">
                        <div className="flex justify-between items-start">
                           <p className="font-jetbrains text-[10px] text-accent font-black uppercase tracking-[0.4em]">{edu.degree || 'Degree'}</p>
                           <p className="font-jetbrains text-[9px] text-description/40 uppercase tracking-widest">
                              {edu.startDate ? new Date(edu.startDate).getFullYear() : 'N/A'} — {edu.endDate ? new Date(edu.endDate).getFullYear() : 'Present'}
                           </p>
                        </div>
                        <h4 className="font-newsreader italic text-3xl text-normal font-extralight tracking-tight">{edu.institution || 'Institution Name'}</h4>
                        <p className="font-jetbrains text-[11px] text-description/80 uppercase tracking-widest pt-2 border-t border-white/5 mt-4">Field of Study: {edu.fieldOfStudy || 'General'}</p>
                     </div>
                     
                     <button 
                        onClick={() => openDeleteModal('edu', edu._id, edu.institution)}
                        className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-all p-2 hover:text-red-500 text-normal/20"
                     >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                     </button>
                  </div>
               ))
            ) : (
               <div className="p-8 border border-white/5 bg-white/[0.01] flex flex-col items-center justify-center text-center space-y-4 group">
                  <div className="w-12 h-12 rounded-full border border-dashed border-white/10 flex items-center justify-center opacity-20 group-hover:opacity-100 transition-all">
                     <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-5-4.5-5-4.5s-3 2.9-5 4.5s-3 3.5-3 5.5a7 7 0 0 0 7 7z" /></svg>
                  </div>
                  <div className="space-y-1">
                     <p className="font-newsreader italic text-xl text-normal/30 capitalize">No history recorded</p>
                     <p className="font-jetbrains text-[9px] text-description/80 uppercase tracking-widest">Add your education details</p>
                  </div>
               </div>
            )}
            
            <div className="p-8 border border-dashed border-white/10 hover:border-accent/40 bg-white/[0.02] flex flex-col items-center justify-center text-center space-y-4 cursor-pointer transition-all min-h-[160px]">
               <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-accent/40"><path d="M12 5v14M5 12h14" /></svg>
               <p className="font-jetbrains text-[10px] text-accent font-black uppercase tracking-[0.4em]">Add Education</p>
            </div>
         </div>
      </div>

      {/* -------------------- DOCUMENT VAULT -------------------- */}
      <div className="pt-12 border-t border-white/5">
         <div className="flex justify-between items-end border-b border-white/5 pb-4">
            <h2 className="font-newsreader italic text-3xl text-normal font-extralight tracking-tight lowercase flex items-center gap-2">
               <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
               My <span className="opacity-40 italic">Documents</span>
            </h2>
            <button 
               onClick={handleUploadClick}
               disabled={updateLoading}
               className="px-10 py-4 bg-accent text-dark font-jetbrains text-[10px] font-black uppercase tracking-[0.4em] hover:bg-white hover:text-dark transition-all rounded-[2px] shadow-accent-soft disabled:opacity-50"
            >
               {updateLoading ? 'Uploading...' : 'Upload File'}
            </button>
         </div>

         {/* Document List */}
         <div className="mt-8 space-y-4">
            {documentation.length > 0 ? (
               <div className="grid grid-cols-1 gap-2">
                  {documentation.map((doc, index) => (
                     <div key={doc._id || index} className="p-4 bg-white/[0.02] border border-white/5 flex justify-between items-center group hover:border-accent/20 transition-all">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 bg-white/[0.03] border border-white/10 flex items-center justify-center">
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-accent/60">
                                 <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                 <polyline points="14 2 14 8 20 8" />
                              </svg>
                           </div>
                           <div>
                              <p className="font-jetbrains text-[12px] text-normal uppercase tracking-wider truncate max-w-[200px]">{doc.name || 'Untitled Document'}</p>
                              <p className="font-jetbrains text-[9px] text-description/40 uppercase tracking-widest mt-0.5">Verified Asset</p>
                           </div>
                        </div>
                        <div className="flex gap-2">
                           {doc.Doc && (
                              <a 
                                 href={`https://api.edrilla.com/uploads/${doc.Doc}`} 
                                 target="_blank" 
                                 rel="noreferrer"
                                 className="p-2 bg-accent/10 border border-accent/20 text-accent hover:bg-accent hover:text-dark transition-all rounded-[2px]"
                                 title="View Document"
                              >
                                 <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                              </a>
                           )}
                           <button 
                              onClick={() => openDeleteModal('doc', doc._id, doc.name)}
                              className="p-2 bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white transition-all rounded-[2px]"
                              title="Remove Asset"
                           >
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                           </button>
                        </div>
                     </div>
                  ))}
               </div>
            ) : (
               <div 
                  onClick={handleUploadClick}
                  className={`p-16 border border-dashed border-white/10 bg-white/[0.01] hover:bg-accent/[0.02] flex flex-col items-center justify-center text-center space-y-6 group transition-all duration-700 cursor-pointer ${updateLoading ? 'opacity-50 pointer-events-none' : ''}`}
               >
                  <div className="w-16 h-16 bg-white/[0.02] border border-white/5 flex items-center justify-center opacity-20 group-hover:opacity-100 group-hover:scale-105 transition-all">
                     <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M12 3v12M12 3l-4 4M12 3l4 4M5 20h14"/></svg>
                  </div>
                  <p className="font-jetbrains text-[10px] text-description/80 uppercase tracking-[0.2em] max-w-xs mx-auto">Your document vault is empty. Upload certificates for carrier verification.</p>
               </div>
            )}
         </div>
      </div>

    </div>
  )
}

export default AcademicInfo

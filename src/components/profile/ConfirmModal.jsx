import React from 'react';
import { createPortal } from 'react-dom';

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, confirmText = "Confirm", cancelText = "Cancel", loading = false }) => {
  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[20000] flex items-center justify-center p-4">
      {/* Backdrop - Deep blur with slower fade */}
      <div 
         className="absolute inset-0 backdrop-blur-md bg-black/80 animate-in fade-in duration-500" 
         onClick={onClose}
      />
      
      {/* Modal Content - Compact, High-Density Card */}
      <div className="w-full max-w-[420px] bg-[#0c0c0c] border border-white/10 p-10 relative overflow-hidden rounded-[2px] shadow-[0_30px_60px_rgba(0,0,0,0.8)] animate-in zoom-in-95 duration-300 flex flex-col gap-8">
        
        {/* Top Decorative Line */}
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
        
        {/* Content Section */}
        <div className="flex flex-col items-center text-center gap-6 relative z-10">
           <div className="w-14 h-14 rounded-full border border-accent/10 flex items-center justify-center bg-accent/[0.03]">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-accent">
                 <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
           </div>
           
           <div className="space-y-2">
              <h3 className="font-newsreader italic text-4xl text-normal font-extralight tracking-tighter lowercase leading-tight">
                 {title}
              </h3>
              <p className="font-jetbrains text-[10px] text-description/60 uppercase tracking-[0.2em] leading-relaxed max-w-[280px] mx-auto">
                 {message}
              </p>
           </div>
        </div>

        {/* Action Protocol Cluster */}
        <div className="flex flex-col gap-3 relative z-10">
           <button 
              onClick={onConfirm}
              disabled={loading}
              className="w-full py-4.5 bg-accent text-dark font-jetbrains text-[10px] font-black uppercase tracking-[0.4em] hover:bg-white hover:text-dark transition-all rounded-[1px] shadow-accent-soft disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
           >
              <span className="relative z-10">{loading ? 'Processing...' : confirmText}</span>
           </button>
           
           <button 
              onClick={onClose}
              disabled={loading}
              className="w-full py-4.5 border border-white/5 text-normal/20 font-jetbrains text-[10px] font-black uppercase tracking-[0.4em] hover:bg-white/5 hover:text-normal transition-all rounded-[1px]"
           >
              {cancelText}
           </button>
        </div>

        {/* Minimalist Meta Footer */}
        <div className="pt-2 opacity-10 flex justify-center border-t border-white/5">
           <p className="font-jetbrains text-[7px] tracking-[0.6em] text-white uppercase italic">Security Protocol Required</p>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ConfirmModal;

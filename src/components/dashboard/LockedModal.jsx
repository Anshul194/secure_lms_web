import React from 'react';

const LockedModal = ({ isOpen, onClose, title = 'Locked Lesson', message = '' }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/60" onClick={onClose} />
            <div className="relative bg-[#0b0b0b] border border-white/5 rounded-md max-w-lg w-full p-6 z-10">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="font-newsreader text-2xl italic">{title}</h3>
                        <p className="mt-2 text-description/80 text-sm">{message}</p>
                    </div>
                    <button onClick={onClose} className="text-description/60">✕</button>
                </div>
                <div className="mt-6 flex justify-end">
                    <button onClick={onClose} className="px-6 py-2 bg-accent text-dark font-black uppercase tracking-widest">Close</button>
                </div>
            </div>
        </div>
    );
};

export default LockedModal;

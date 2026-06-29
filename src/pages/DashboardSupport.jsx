import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import { useDispatch, useSelector } from 'react-redux';
import { createSupportTicket, fetchMyTickets, resetSupportState } from '../redux/slices/supportSlice';

const DashboardSupport = () => {
    const dispatch = useDispatch();
    const { tickets, loading, submitting, error, success } = useSelector((state) => state.support);
    const { user } = useSelector((state) => state.auth);

    const [activeTab, setActiveTab] = useState('raise');
    const [queryType, setQueryType] = useState('general');
    const [charCount, setCharCount] = useState(0);
    const [showEmojis, setShowEmojis] = useState(false);
    const containerRef = useRef(null);
    const fileInputRef = useRef(null);

    const quickEmojis = ['🆘', '⚠️', '🐞', '💳', '📧', '📎', '💬', '⚡'];

    // Form State
    const [formData, setFormData] = useState({
        userName: user?.name || '',
        userEmail: user?.email || '',
        userPhone: '',
        subject: '',
        description: '',
        priority: 'medium',
        attachment: null
    });

    useEffect(() => {
        if (activeTab === 'my') {
            dispatch(fetchMyTickets());
        }
    }, [dispatch, activeTab]);

    useEffect(() => {
        if (success) {
            alert('TICKET ESTABLISHED. PROTOCOL INITIATED.');
            setFormData({
                userName: user?.name || '',
                userEmail: user?.email || '',
                userPhone: '',
                subject: '',
                description: '',
                priority: 'medium',
                attachment: null
            });
            setCharCount(0);
            dispatch(resetSupportState());
        }
    }, [success, dispatch, user]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (name === 'description') setCharCount(value.length);
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file && file.size > 10 * 1024 * 1024) {
            alert('ASSET EXCEEDS PARAMETERS: Max 10MB allowed.');
            return;
        }
        setFormData(prev => ({ ...prev, attachment: file }));
    };

    const addEmoji = (emoji) => {
        setFormData(prev => ({ ...prev, description: prev.description + emoji }));
        setCharCount(prev => prev + emoji.length);
        setShowEmojis(false);
    };

    const handleSubmit = () => {
        if (!formData.subject || !formData.description || !formData.userEmail) {
            alert('CRITICAL FIELDS MISSING: Subject, Description, and Email are required.');
            return;
        }

        const data = new FormData();
        data.append('subject', `${formData.subject}`);
        data.append('category', queryType);
        data.append('description', formData.description);
        data.append('priority', formData.priority);
        data.append('userName', formData.userName);
        data.append('userEmail', formData.userEmail);
        data.append('userPhone', formData.userPhone);
        if (formData.attachment) {
            data.append('attachment', formData.attachment);
        }

        dispatch(createSupportTicket(data));
    };

    useEffect(() => {
        window.scrollTo(0, 0);
        const ctx = gsap.context(() => {
            gsap.fromTo('.support-reveal',
                { y: 20, opacity: 0 },
                { 
                    y: 0, 
                    opacity: 1, 
                    duration: 0.8, 
                    stagger: 0.1, 
                    ease: 'power3.out' 
                }
            );
        }, containerRef);
        return () => ctx.revert();
    }, [activeTab]);

    const queryTypes = [
        { id: 'general', title: 'General Inquiry', desc: 'General requests', icon: 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 0 1-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z' },
        { id: 'technical', title: 'Technical Support', desc: 'Issues & troubleshooting', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 0 0-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 0 0-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 0 0-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 0 0-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 0 0 1.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z' },
        { id: 'bug', title: 'Bug Report', desc: 'Unexpected behavior', icon: 'M9.172 19.172a4 4 0 0 1 5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M9.172 19.172a4 4 0 0 1 5.656 0' },
        { id: 'billing', title: 'Billing & Payments', desc: 'Payments & subs', icon: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3z' }
    ];

    return (
        <div ref={containerRef} className="min-h-screen bg-dark text-white selection:bg-accent/40 relative overflow-x-hidden">
            <DashboardHeader />
            
            <main className="pt-24 pb-4 px-4">
                <div className="max-w-[1600px] mx-auto space-y-12">
                    {/* Header Section (Archival Match with My Curriculum) */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between items-start gap-8 support-reveal opacity-0">
                        <div className="space-y-4">
                           <p className="font-jetbrains text-[8px] text-accent uppercase tracking-[0.6em] font-black italic underline decoration-accent/20 underline-offset-4">Support Protocol v2.1</p>
                           <h1 className="font-newsreader italic text-3xl md:text-6xl text-normal font-extralight tracking-tight leading-none uppercase">
                              Support Center
                           </h1>
                        </div>
                        
                        <div className="text-right group relative hidden md:block">
                           <p className="font-jetbrains text-[8px] text-accent/60 uppercase tracking-[0.4em] mb-2 group-hover:text-accent transition-colors">Active Dispatches</p>
                           <p className="font-newsreader italic text-3xl md:text-5xl text-normal leading-none font-thin tracking-tighter">04</p>
                           <div className="absolute -bottom-2 right-0 w-12 h-[1px] bg-white/10 group-hover:w-full group-hover:bg-accent/40 transition-all duration-700" />
                        </div>
                    </div>

                    {/* Tab Switcher (Tactical Filter Bar Style) */}
                    <div className="flex flex-col md:flex-row justify-between items-center py-6 border-y border-white/[0.08] gap-6 support-reveal opacity-0">
                        <div className="flex items-center gap-4 bg-white/[0.03] p-1.5 border border-white/5 w-full md:w-auto">
                            <button 
                                onClick={() => setActiveTab('raise')}
                                className={`font-jetbrains text-[9px] font-black uppercase tracking-[0.3em] transition-all relative px-10 py-2.5  
                                  ${activeTab === 'raise' ? 'text-dark bg-accent shadow-[0_0_20px_rgba(177,227,70,0.3)]' : 'text-description/80 hover:text-normal hover:bg-white/5'}`}
                            >
                                Raise a Ticket
                            </button>
                            <button 
                                onClick={() => setActiveTab('my')}
                                className={`font-jetbrains text-[9px] font-black uppercase tracking-[0.3em] transition-all relative px-10 py-2.5 
                                  ${activeTab === 'my' ? 'text-dark bg-accent shadow-[0_0_20px_rgba(177,227,70,0.3)]' : 'text-description/80 hover:text-normal hover:bg-white/5'}`}
                            >
                                My Tickets
                            </button>
                        </div>
                    </div>

                    {activeTab === 'raise' ? (
                        <div className="space-y-16">
                            {/* Layout Grid (Restoring Informational Balance) */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
                                {/* Contact Info */}
                                <div className="space-y-10 support-reveal opacity-0">
                                    <div className="space-y-2">
                                       <p className="font-jetbrains text-[8px] text-accent uppercase tracking-[0.6em] font-black italic underline decoration-accent/20 underline-offset-4">Information Architecture</p>
                                       <h3 className="font-newsreader italic text-3xl text-normal font-extralight tracking-tight uppercase leading-none">Contact Information</h3>
                                    </div>
                                    
                                    <div className="space-y-6">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                            <div className="space-y-3">
                                                <label className="font-montserrat text-[14px] md:text-[12px] font-bold tracking-[0.2em] uppercase text-description/80">Full Name *</label>
                                                <div className="relative group">
                                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 text-accent/40 group-focus-within:text-accent transition-colors">
                                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m8-11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/></svg>
                                                    </div>
                                                    <input 
                                                        type="text" 
                                                        name="userName"
                                                        value={formData.userName}
                                                        onChange={handleInputChange}
                                                        placeholder="ENTER FULL IDENTITY" 
                                                        className="w-full bg-transparent border-b border-white/10 rounded-none py-4 pl-10 pr-4 outline-none focus:border-accent/40 transition-all font-jetbrains text-[11px] tracking-widest uppercase placeholder:text-description/20"
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-3">
                                                <label className="font-montserrat text-[14px] md:text-[12px] font-bold tracking-[0.2em] uppercase text-description/80">Email *</label>
                                                <div className="relative group">
                                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 text-accent/40 group-focus-within:text-accent transition-colors">
                                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><path d="m22 6-10 7L2 6"/></svg>
                                                    </div>
                                                    <input 
                                                        type="email" 
                                                        name="userEmail"
                                                        value={formData.userEmail}
                                                        onChange={handleInputChange}
                                                        placeholder="EMAIL COORDINATES" 
                                                        className="w-full bg-transparent border-b border-white/10 rounded-none py-4 pl-10 pr-4 outline-none focus:border-accent/40 transition-all font-jetbrains text-[11px] tracking-widest uppercase placeholder:text-description/20"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                            <div className="space-y-3">
                                                <label className="font-montserrat text-[14px] md:text-[12px] font-bold tracking-[0.2em] uppercase text-description/80">Phone (Optional)</label>
                                                <div className="relative group">
                                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 text-accent/40 group-focus-within:text-accent transition-colors">
                                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l2.27-2.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                                                    </div>
                                                    <input 
                                                        type="tel" 
                                                        name="userPhone"
                                                        value={formData.userPhone}
                                                        onChange={handleInputChange}
                                                        placeholder="COMMUNICATION LINE" 
                                                        className="w-full bg-transparent border-b border-white/10 rounded-none py-4 pl-10 pr-4 outline-none focus:border-accent/40 transition-all font-jetbrains text-[11px] tracking-widest uppercase placeholder:text-description/20"
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-3">
                                                <label className="font-montserrat text-[14px] md:text-[12px] font-bold tracking-[0.2em] uppercase text-description/80">Subject *</label>
                                                <div className="relative group">
                                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 text-accent/40 group-focus-within:text-accent transition-colors">
                                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                                                    </div>
                                                    <input 
                                                        type="text" 
                                                        name="subject"
                                                        value={formData.subject}
                                                        onChange={handleInputChange}
                                                        placeholder="BRIEFING SUBJECT" 
                                                        className="w-full bg-transparent border-b border-white/10 rounded-none py-4 pl-10 pr-4 outline-none focus:border-accent/40 transition-all font-jetbrains text-[11px] tracking-widest uppercase placeholder:text-description/20"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Select Query */}
                                <div className="space-y-10 support-reveal opacity-0">
                                    <div className="space-y-2">
                                       <p className="font-jetbrains text-[8px] text-accent uppercase tracking-[0.6em] font-black italic underline decoration-accent/20 underline-offset-4">Strategic Classification</p>
                                       <h3 className="font-newsreader italic text-3xl text-normal font-extralight tracking-tight uppercase leading-none">Support Category</h3>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                        {queryTypes.map((type) => (
                                            <div 
                                                key={type.id}
                                                onClick={() => setQueryType(type.id)}
                                                className={`p-8 border transition-all duration-500 cursor-pointer group flex flex-col justify-between min-h-[160px]
                                                  ${queryType === type.id ? 'bg-accent/5 border-accent shadow-[0_0_30px_rgba(177,227,70,0.1)]' : 'bg-white/[0.01] border-white/5 hover:border-white/10'}`}
                                            >
                                                <div className={`w-12 h-12 flex items-center justify-center transition-colors
                                                  ${queryType === type.id ? 'bg-accent text-dark' : 'bg-white/5 text-description'}`}>
                                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d={type.icon}/></svg>
                                                </div>
                                                <div className="space-y-2">
                                                    <h4 className={`font-jetbrains text-[11px] font-black uppercase tracking-[0.4em] ${queryType === type.id ? 'text-accent' : 'text-normal'}`}>{type.title}</h4>
                                                    <p className="font-jetbrains text-[9px] text-description/80 uppercase tracking-widest leading-relaxed">{type.desc}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Description & Attachments */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-20 support-reveal opacity-0">
                                <div className="lg:col-span-8 space-y-10">
                                    <div className="space-y-2">
                                       <p className="font-jetbrains text-[8px] text-accent uppercase tracking-[0.6em] font-black italic underline decoration-accent/20 underline-offset-4">Detailed Dossier</p>
                                       <h3 className="font-newsreader italic text-3xl text-normal font-extralight tracking-tight uppercase leading-none">Intelligence Briefing</h3>
                                    </div>
                                    <div className="relative">
                                        <textarea 
                                            name="description"
                                            value={formData.description}
                                            onChange={handleInputChange}
                                            placeholder="DESCRIBE YOUR SITUATION IN DETAIL..."
                                            className="w-full bg-white/[0.02] border border-white/5 p-8 h-64 outline-none focus:border-accent/40 focus:bg-accent/[0.02] transition-all font-jetbrains text-[11px] tracking-widest uppercase resize-none placeholder:text-description/20"
                                        />
                                        
                                        {/* Emoji Trigger */}
                                        <div className="absolute top-4 right-4 flex items-center gap-2">
                                            <button 
                                                onClick={() => setShowEmojis(!showEmojis)}
                                                className={`p-2 transition-colors ${showEmojis ? 'text-accent' : 'text-description/80 hover:text-accent'}`}
                                                title="Neural Symbols"
                                            >
                                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>
                                            </button>
                                            
                                            {showEmojis && (
                                                <div className="absolute top-12 right-0 bg-dark border border-white/10 p-3 flex gap-2 z-50 shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-top-2">
                                                    {quickEmojis.map(emoji => (
                                                        <button 
                                                            key={emoji}
                                                            onClick={() => addEmoji(emoji)}
                                                            className="hover:scale-125 transition-transform p-1"
                                                        >
                                                            {emoji}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        <div className="absolute bottom-6 right-8 font-jetbrains text-[9px] text-accent font-black tracking-widest opacity-20 uppercase">
                                            {charCount} / 1000
                                        </div>
                                    </div>
                                </div>

                                <div className="lg:col-span-4 space-y-10">
                                    <div className="space-y-2">
                                       <p className="font-jetbrains text-[8px] text-accent uppercase tracking-[0.6em] font-black italic underline decoration-accent/20 underline-offset-4">Supporting Assets</p>
                                       <h3 className="font-newsreader italic text-3xl text-normal font-extralight tracking-tight uppercase leading-none">Attachments</h3>
                                    </div>
                                    <input 
                                        type="file" 
                                        ref={fileInputRef}
                                        onChange={handleFileChange}
                                        className="hidden" 
                                        accept="image/*,.pdf"
                                    />
                                    <div 
                                        onClick={() => fileInputRef.current?.click()}
                                        className={`border border-dashed p-12 h-64 flex flex-col items-center justify-center gap-6 hover:bg-accent/[0.02] transition-all cursor-pointer group
                                          ${formData.attachment ? 'border-accent bg-accent/5' : 'border-white/10 hover:border-accent/40'}`}
                                    >
                                        <div className={`w-16 h-16 flex items-center justify-center transition-all
                                          ${formData.attachment ? 'bg-accent text-dark' : 'bg-white/5 group-hover:bg-accent group-hover:text-dark'}`}>
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                {formData.attachment ? <path d="M20 6L9 17l-5-5"/> : <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4m4-5 5-5 5 5m-5-5v12"/>}
                                            </svg>
                                        </div>
                                        <div className="text-center space-y-2">
                                            <p className="font-montserrat text-[14px] font-black uppercase tracking-[0.4em] text-normal">
                                                {formData.attachment ? formData.attachment.name : 'SUBMIT ASSETS'}
                                            </p>
                                            <p className="font-jetbrains text-[8px] text-description/20 uppercase tracking-widest">JPG, PNG, PDF (MAX 10MB)</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Submit Section (Strategic Action) */}
                            <div className="pt-24 pb-20 border-t border-white/5 grid grid-cols-1 lg:grid-cols-2 items-center gap-20 support-reveal opacity-0">
                                <div className="space-y-8">
                                    <h2 className="font-newsreader italic text-6xl md:text-8xl text-normal font-extralight tracking-tighter leading-[0.9]">
                                       Establish <br /> <span className="text-accent">Communication.</span>
                                    </h2>
                                    <p className="font-jetbrains text-[11px] text-description/80 leading-[2] uppercase tracking-widest max-w-md">
                                       Our operatives typically respond within a 24-hour window. Discovery of the intersection of technology, design, and classical theory remains our primary protocol.
                                    </p>
                                    <div className="pt-6">
                                        <button 
                                            onClick={handleSubmit}
                                            disabled={submitting}
                                            className="relative bg-[#b1e346] text-[#0d0d0d] px-12 py-7 font-jetbrains text-[11px] font-black uppercase tracking-[0.5em] hover:scale-[1.05] active:scale-95 transition-all duration-500 shadow-[0_10px_40px_rgba(177,227,70,0.15)] disabled:opacity-50 disabled:hover:scale-100 overflow-hidden group/btn"
                                        >
                                            <div className="absolute inset-0 bg-white/20 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000 ease-in-out skew-x-12" />
                                            {submitting ? 'PROTOCOL INITIATED...' : 'Submit Dispatch'}
                                        </button>
                                        {error && <p className="font-jetbrains text-[9px] text-red-500 uppercase tracking-widest mt-4 italic">{error}</p>}
                                    </div>
                                </div>
                                
                                <div className="relative group overflow-hidden border border-white/5 aspect-video md:aspect-square lg:aspect-auto h-full min-h-[300px]">
                                    <img 
                                      src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=1200" 
                                      alt="Support Protocol Visual" 
                                      className="w-full h-full object-cover opacity-100 group-hover:opacity-100 group-hover:scale-105 transition-all duration-[2s]"
                                    />
                                    <div className="absolute inset-0 bg-dark/40 mix-blend-multiply" />
                                    <div className="absolute inset-0 bg-gradient-to-tr from-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="support-reveal opacity-0 space-y-8">
                            <div className="space-y-2">
                                <p className="font-jetbrains text-[8px] text-accent uppercase tracking-[0.6em] font-black italic">Intelligence Log</p>
                                <h3 className="font-newsreader italic text-3xl text-normal font-extralight tracking-tight uppercase">Raised Tickets</h3>
                            </div>
                            
                            <div className="overflow-hidden border border-white/5 bg-[#0d0d0d]">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-white/[0.03] border-b border-white/5 font-montserrat text-[14px] text-accent uppercase tracking-[0.5em] font-black italic">
                                            <th className="p-8 border-r border-white/5">Protocol ID</th>
                                            <th className="p-8 border-r border-white/5">Briefing Subject</th>
                                            <th className="p-8 border-r border-white/5">Classification</th>
                                            <th className="p-8 border-r border-white/5">Current State</th>
                                            <th className="p-8 text-right">Timestamp</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {loading ? (
                                            <tr>
                                                <td colSpan="5" className="p-20 text-center font-jetbrains text-[10px] text-accent tracking-[0.5em] animate-pulse uppercase">Retrieving Dispatches...</td>
                                            </tr>
                                        ) : tickets.length > 0 ? (
                                            tickets.map((ticket) => (
                                                <tr key={ticket._id} className="hover:bg-white/[0.03] transition-all cursor-pointer group">
                                                    <td className="p-8 font-jetbrains text-[11px] text-accent font-black tracking-widest">#{ticket._id?.slice(-6).toUpperCase()}</td>
                                                    <td className="p-8 font-newsreader italic text-xl text-normal group-hover:text-accent transition-colors">{ticket.subject}</td>
                                                    <td className="p-8">
                                                        <span className="font-jetbrains text-[9px] border border-white/10 px-4 py-2 text-description/80 uppercase tracking-widest">{ticket.category}</span>
                                                    </td>
                                                    <td className="p-8">
                                                        <div className="flex items-center gap-3">
                                                            <div className={`w-2 h-2 rounded-full shadow-[0_0_10px_currentColor] ${ticket.status === 'resolved' ? 'bg-green-500 text-green-500' : ticket.status === 'open' ? 'bg-orange-500 text-orange-500' : 'bg-blue-500 text-blue-500'}`} />
                                                            <span className="font-montserrat text-[14px] text-normal font-black uppercase tracking-widest">{ticket.status}</span>
                                                        </div>
                                                    </td>
                                                    <td className="p-8 text-right font-montserrat text-[14px] text-description/80 uppercase tracking-widest">
                                                        {new Date(ticket.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="5" className="p-20 text-center font-jetbrains text-[9px] text-description/20 uppercase tracking-widest italic">No active dispatches found in archive.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default DashboardSupport;

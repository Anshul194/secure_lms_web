import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { gsap } from 'gsap';
import { createSupportTicket, resetSupportState } from '../redux/slices/supportSlice';

const Contact = () => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { submitting, error, success } = useSelector((state) => state.support);

    const containerRef = useRef(null);
    const scanLineRef = useRef(null);

    // Form State
    const [formData, setFormData] = useState({
        userName: user?.name || user?.fullName || '',
        userEmail: user?.email || '',
        subject: 'General Inquiry',
        description: ''
    });

    const [showSuccessOverlay, setShowSuccessOverlay] = useState(false);

    useEffect(() => {
        dispatch(resetSupportState());
        window.scrollTo(0, 0);

        // GSAP Animations
        const ctx = gsap.context(() => {
            gsap.fromTo('.contact-reveal',
                { y: 40, opacity: 0, filter: 'blur(8px)' },
                {
                    y: 0,
                    opacity: 1,
                    filter: 'blur(0px)',
                    duration: 1,
                    stagger: 0.12,
                    ease: 'power3.out',
                    delay: 0.1
                }
            );

            // Subtle scrolling scanline effect on details card
            if (scanLineRef.current) {
                gsap.to(scanLineRef.current, {
                    top: '100%',
                    duration: 5,
                    repeat: -1,
                    ease: 'none'
                });
            }
        }, containerRef);

        return () => ctx.revert();
    }, [dispatch]);

    // Prefill user data if auth state changes
    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                userName: prev.userName || user.name || user.fullName || '',
                userEmail: prev.userEmail || user.email || ''
            }));
        }
    }, [user]);

    // Handle ticket submission status changes
    useEffect(() => {
        if (success) {
            setShowSuccessOverlay(true);
            // Reset form
            setFormData({
                userName: user?.name || user?.fullName || '',
                userEmail: user?.email || '',
                subject: 'General Inquiry',
                description: ''
            });
            dispatch(resetSupportState());
        }
    }, [success, dispatch, user]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.userName || !formData.userEmail || !formData.subject || !formData.description) {
            alert('Please fill out all required fields.');
            return;
        }

        const data = new FormData();
        data.append('userName', formData.userName);
        data.append('userEmail', formData.userEmail);
        data.append('subject', formData.subject);
        data.append('description', formData.description);
        data.append('priority', 'medium');
        
        // Map subject to corresponding category for database integrity
        let category = 'general';
        if (formData.subject === 'Technical Support') {
            category = 'technical';
        } else if (formData.subject === 'Feedback') {
            category = 'general';
        }
        data.append('category', category);

        dispatch(createSupportTicket(data));
    };

    const subjectOptions = [
        'General Inquiry',
        'Course Question',
        'Technical Support',
        'Feedback',
        'Partnership'
    ];

    return (
        <div ref={containerRef} className="min-h-screen bg-dark text-white selection:bg-accent/40 relative overflow-x-hidden pt-28 md:pt-36 pb-24 px-4 md:px-12 lg:px-20">
            {/* Ambient Background Glows */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.02] z-0">
                <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-accent blur-[150px] rounded-full animate-float-slow" />
                <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-accent blur-[120px] rounded-full" />
            </div>

            <div className="max-w-7xl mx-auto relative z-10">
                {/* Contact Header */}
                <div className="mb-20 contact-reveal">
                    <span className="font-jetbrains text-[10px] font-bold text-accent tracking-[0.5em] uppercase mb-4 block">
                        Get In Touch
                    </span>
                    <h1 className="font-newsreader text-[clamp(3rem,8vw,7rem)] leading-[0.9] font-extralight uppercase select-none tracking-tighter">
                        Contact Us.
                    </h1>
                    <p className="font-montserrat text-description text-sm max-w-xl mt-6 leading-relaxed">
                        We're here to help! Whether you have questions about our courses, need technical support, or just want to share feedback, the <strong className="text-accent font-medium">Edrilla Support Team</strong> is always ready to assist you.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24 items-start">
                    {/* Left Column: Form */}
                    <div className="lg:col-span-7 space-y-10 contact-reveal">
                        <div className="space-y-2">
                            <h2 className="font-newsreader italic text-3xl text-normal font-extralight tracking-tight uppercase">
                                Send a Message
                            </h2>
                            <div className="h-[1px] w-12 bg-accent mt-4" />
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="font-jetbrains text-[9px] text-normal/40 uppercase tracking-[0.3em] font-black">Your Name *</label>
                                    <input
                                        type="text"
                                        name="userName"
                                        value={formData.userName}
                                        onChange={handleInputChange}
                                        placeholder="Enter your name"
                                        required
                                        className="w-full bg-white/[0.02] border border-white/10 p-5 font-jetbrains text-xs text-normal focus:border-accent outline-none transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="font-jetbrains text-[9px] text-normal/40 uppercase tracking-[0.3em] font-black">Email Address *</label>
                                    <input
                                        type="email"
                                        name="userEmail"
                                        value={formData.userEmail}
                                        onChange={handleInputChange}
                                        placeholder="Enter your email"
                                        required
                                        className="w-full bg-white/[0.02] border border-white/10 p-5 font-jetbrains text-xs text-normal focus:border-accent outline-none transition-all"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="font-jetbrains text-[9px] text-normal/40 uppercase tracking-[0.3em] font-black block">Subject *</label>
                                <select
                                    name="subject"
                                    value={formData.subject}
                                    onChange={handleInputChange}
                                    className="w-full bg-[#0d0d0d] border border-white/10 p-5 font-jetbrains text-xs text-normal focus:border-accent outline-none transition-all appearance-none"
                                >
                                    {subjectOptions.map(opt => (
                                        <option key={opt} value={opt} className="bg-dark text-normal">{opt}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="font-jetbrains text-[9px] text-normal/40 uppercase tracking-[0.3em] font-black">Message *</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    placeholder="Tell us how we can help you..."
                                    required
                                    rows="5"
                                    className="w-full bg-white/[0.02] border border-white/10 p-5 outline-none focus:border-accent transition-all font-jetbrains text-xs resize-vertical placeholder:text-description/30"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full relative bg-accent py-5 flex items-center justify-center gap-3 hover:scale-[1.01] active:scale-[0.98] transition-all duration-500 overflow-hidden shadow-[0_0_35px_rgba(177,227,70,0.15)] group"
                            >
                                <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 skew-x-12" />
                                <span className="relative z-10 font-jetbrains text-dark text-xs font-black tracking-[0.4em] uppercase">
                                    {submitting ? 'sending...' : 'send message'}
                                </span>
                            </button>

                            {error && <p className="font-jetbrains text-[10px] text-red-500 uppercase tracking-widest text-center italic">{error}</p>}
                        </form>
                    </div>

                    {/* Right Column: Office Coordinates / Support Info */}
                    <div className="lg:col-span-5 space-y-8 contact-reveal lg:sticky lg:top-28">
                        <div className="bg-[#0c0c0c] border border-white/5 p-8 md:p-10 relative overflow-hidden flex flex-col justify-between min-h-[460px]">
                            {/* Scanning Effect */}
                            <div ref={scanLineRef} className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-accent to-transparent z-10 opacity-30 shadow-[0_0_15px_rgba(163,230,53,0.5)]" />

                            <div className="space-y-8">
                                {/* Header bracket */}
                                <div className="flex justify-between items-center opacity-30">
                                    <span className="font-jetbrains text-[8px] tracking-[0.4em] uppercase">Coordinates</span>
                                    <div className="h-[1px] w-16 bg-white/20" />
                                    <span className="font-jetbrains text-[8px] tracking-[0.1em] uppercase">Edrilla HQ</span>
                                </div>

                                <div className="space-y-6">
                                    {/* Email Section */}
                                    <div className="space-y-2">
                                        <h3 className="font-newsreader text-xl italic text-accent font-light">Email Support</h3>
                                        <p className="font-montserrat text-xs text-description leading-relaxed">
                                            For general inquiries, course-related questions, or technical assistance:
                                        </p>
                                        <div className="pt-2">
                                            <a 
                                                href="mailto:support@edrilla.com" 
                                                className="font-montserrat text-lg font-semibold text-normal hover:text-accent transition-colors"
                                            >
                                                support@edrilla.com
                                            </a>
                                        </div>
                                        <p className="font-jetbrains text-[9px] text-description uppercase tracking-wider">
                                            Response timeframe: <span className="text-accent">24–48 hours</span>
                                        </p>
                                    </div>

                                    {/* Address Section */}
                                    <div className="space-y-2 pt-4 border-t border-white/5">
                                        <h3 className="font-newsreader text-xl italic text-accent font-light">Office Address</h3>
                                        <div className="font-montserrat text-sm text-normal leading-relaxed">
                                            <p className="font-bold text-accent">Lapaas Digital Private Limited</p>
                                            <p className="text-description">Sec 11, Rohini</p>
                                            <p className="text-description">New Delhi, India</p>
                                        </div>
                                    </div>

                                    {/* Feedback Info Section */}
                                    <div className="space-y-1.5 pt-4 border-t border-white/5">
                                        <h3 className="font-newsreader text-xl italic text-accent font-light">Feedback & Suggestions</h3>
                                        <p className="font-montserrat text-xs text-description leading-relaxed">
                                            Your feedback helps us improve. If you have ideas, suggestions, or feature requests, email us with the subject: <span className="text-accent">"Feedback – [Your Name]"</span>.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Social Grid */}
                            <div className="pt-8 mt-8 border-t border-white/5">
                                <h3 className="font-newsreader text-xl italic text-accent font-light mb-3">Social Media</h3>
                                <div className="flex flex-col gap-2">
                                    <div className="font-montserrat text-xs text-description">
                                        YouTube – <a href="https://www.youtube.com/@IntellectualIndies" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline transition-all">Intellectual Indies</a>
                                    </div>
                                    <div className="font-montserrat text-xs text-description">
                                        Instagram – <a href="https://www.instagram.com/sahilkhannaofficial" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline transition-all">@sahilkhannaofficial</a>
                                    </div>
                                    <div className="font-montserrat text-xs text-description">
                                        LinkedIn – <a href="https://www.linkedin.com/in/sahil-khanna-lapaas" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline transition-all">Sahil Khanna</a>
                                    </div>
                                </div>
                            </div>

                            {/* Corner Brackets */}
                            <div className="absolute top-4 left-4 w-4 h-4 border-l border-t border-white/10" />
                            <div className="absolute top-4 right-4 w-4 h-4 border-r border-t border-white/10" />
                            <div className="absolute bottom-4 left-4 w-4 h-4 border-l border-b border-white/10" />
                            <div className="absolute bottom-4 right-4 w-4 h-4 border-r border-b border-white/10" />
                        </div>
                    </div>
                </div>
            </div>

            {/* SUCCESS OVERLAY */}
            {showSuccessOverlay && (
                <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/85 backdrop-blur-md px-4">
                    <div className="bg-[#0a0a0a] border border-accent/20 p-8 md:p-12 max-w-lg w-full relative overflow-hidden shadow-[0_0_50px_rgba(177,227,70,0.15)]">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full blur-3xl" />
                        <div className="absolute bottom-0 left-0 w-24 h-24 bg-accent/5 rounded-full blur-2xl" />

                        <div className="relative z-10 flex flex-col items-center text-center space-y-6">
                            <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center border border-accent/30">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-accent stroke-accent">
                                    <path d="M20 6L9 17l-5-5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>

                            <div className="space-y-2">
                                <span className="font-jetbrains text-[9px] text-accent uppercase tracking-[0.4em] font-black">Message Sent</span>
                                <h3 className="font-newsreader italic text-3xl text-normal tracking-tight">Thank You.</h3>
                                <p className="font-jetbrains text-[10px] text-normal/60 uppercase tracking-widest mt-2">
                                    We have received your message. Our team aims to respond within 24–48 hours.
                                </p>
                            </div>

                            <button
                                onClick={() => setShowSuccessOverlay(false)}
                                className="mt-4 w-full bg-accent text-dark py-4 font-jetbrains text-xs font-black uppercase tracking-[0.3em] hover:scale-[1.02] transition-transform duration-300"
                            >
                                CLOSE
                            </button>
                        </div>

                        {/* Aesthetic borders */}
                        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-accent to-transparent opacity-50" />
                        <div className="absolute bottom-0 left-0 w-full h-[1px] bg-accent/20" />
                    </div>
                </div>
            )}
        </div>
    );
};

export default Contact;

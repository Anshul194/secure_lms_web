import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import sanitizeDisplay from '../utils/textSanitize'
import LessonTrackItem from '../components/dashboard/LessonTrackItem';
import MobileExclusiveModal from '../components/dashboard/MobileExclusiveModal';
import LockedModal from '../components/dashboard/LockedModal';
import authorizedFetch from '../utils/apiClient';

const courseCurriculum = [
    {
        _id: 'm1',
        title: 'Architectural Foundations',
        lessons: [
            { _id: 'l1', title: 'Spatial Geometry & Theory', type: 'video', progress: 100 },
            { _id: 'l2', title: 'Material Resistance Protocol', type: 'video', progress: 45 },
            { _id: 'l3', title: 'Structure Validation Quiz', type: 'quiz', progress: 0 },
        ]
    },
    {
        _id: 'm2',
        title: 'Advanced System Integration',
        lessons: [
            { _id: 'l4', title: 'Dynamic Loading States', type: 'video', progress: 0 },
            { _id: 'l5', title: 'Security Perimeter Setup', type: 'video', progress: 0 },
        ]
    }
];

import { useDispatch, useSelector } from 'react-redux';
import { fetchCourseDetail } from '../redux/slices/courseSlice';
import { fetchLessonsStatus } from '../redux/slices/dripSlice';

const DashboardCoursePlayer = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { currentCourse, detailLoading, error } = useSelector((state) => state.courses);
    const { user } = useSelector((state) => state.auth);
    const dripStatuses = useSelector((state) => state.drip?.statuses || {});
    const dripLoading = useSelector((state) => state.drip?.loading);
    const dripError = useSelector((state) => state.drip?.error);
    const [activeAccordion, setActiveAccordion] = useState(null);
    const [selectedLesson, setSelectedLesson] = useState(null);
    const [isMobileModalOpen, setIsMobileModalOpen] = useState(false);
    const [lockedModalOpen, setLockedModalOpen] = useState(false);
    const [lockedModalMessage, setLockedModalMessage] = useState('');
    const [isObscured, setIsObscured] = useState(false);
    const [securityWarning, setSecurityWarning] = useState('');
    const containerRef = useRef(null);

    console.log('Current Course Data:', currentCourse);
    console.log('Selected Lesson:', selectedLesson);

    useEffect(() => {
        window.scrollTo(0, 0);
        if (id) {
            dispatch(fetchCourseDetail(id));
        }
    }, [id, dispatch]);

    const reportIncidentRef = useRef(null);
    // Updated on every render so the latest selectedLesson and currentCourse are always available
    reportIncidentRef.current = async (incidentType, extraDetails = {}) => {
        if (!currentCourse || !user) return;
        try {
            const videoId = selectedLesson?.videoLessons?.[0]?._id || selectedLesson?.videoLessons?.[0]?.id || selectedLesson?.videoLessonId || selectedLesson?.videoId || null;
            const body = JSON.stringify({
                type: incidentType,
                courseId: currentCourse._id || id,
                videoId: videoId || "unknown_video",
                lessonId: selectedLesson?._id || "unknown_lesson",
                details: {
                    userAgent: navigator.userAgent,
                    timestamp: new Date().toISOString(),
                    videoType: selectedLesson?.videoLessons?.[0]?.sourcePlatform || "unknown",
                    sessionId: "sess_" + Math.random().toString(36).substr(2, 9),
                    ...extraDetails
                }
            });
            await authorizedFetch('/security/incidents', { method: 'POST', body });
        } catch (e) {
            console.warn("Failed to report security incident:", e);
        }
    };

    // Anti-Piracy / Security Logic
    useEffect(() => {
        const preventDevTools = (e) => {
            if (
                e.key === 'F12' ||
                (e.ctrlKey && e.shiftKey && ['I', 'i', 'J', 'j', 'C', 'c'].includes(e.key)) ||
                (e.ctrlKey && ['U', 'u'].includes(e.key)) ||
                (e.metaKey && e.altKey && ['I', 'i', 'J', 'j', 'C', 'c'].includes(e.key)) // Mac specific
            ) {
                e.preventDefault();
                setSecurityWarning('Unauthorized action detected. Continued violations will result in account suspension.');
                if (reportIncidentRef.current) reportIncidentRef.current('DEV_TOOLS_OPEN_ATTEMPT', { key: e.key });
                return false;
            }
        };

        const preventRightClick = (e) => {
            e.preventDefault();
            setSecurityWarning('Unauthorized action detected. Inspecting or copying content is strictly prohibited.');
            if (reportIncidentRef.current) reportIncidentRef.current('RIGHT_CLICK_ATTEMPT');
            return false;
        };
        
        const preventCopyPaste = (e) => {
            e.preventDefault();
            setSecurityWarning('Unauthorized action detected. Copying course content is strictly prohibited.');
            return false;
        };

        const handleVisibilityChange = () => {
            if (document.hidden) {
                setIsObscured(true);
                if (reportIncidentRef.current) reportIncidentRef.current('SCREEN_OBSCURED', { reason: 'visibility_hidden' });
            } else {
                setIsObscured(false);
            }
        };

        const handleBlur = () => {
            setTimeout(() => {
                if (document.activeElement?.tagName === 'IFRAME') {
                    // User clicked inside the video player iframe; do not obscure
                    return;
                }
                setIsObscured(true);
                if (reportIncidentRef.current) reportIncidentRef.current('SCREEN_OBSCURED', { reason: 'window_blur' });
            }, 50);
        };
        const handleFocus = () => setIsObscured(false);

        // Add event listeners
        window.addEventListener('keydown', preventDevTools);
        document.addEventListener('contextmenu', preventRightClick);
        document.addEventListener('copy', preventCopyPaste);
        document.addEventListener('cut', preventCopyPaste);
        document.addEventListener('paste', preventCopyPaste);
        document.addEventListener('dragstart', preventCopyPaste);
        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('blur', handleBlur);
        window.addEventListener('focus', handleFocus);

        return () => {
            // Cleanup
            window.removeEventListener('keydown', preventDevTools);
            document.removeEventListener('contextmenu', preventRightClick);
            document.removeEventListener('copy', preventCopyPaste);
            document.removeEventListener('cut', preventCopyPaste);
            document.removeEventListener('paste', preventCopyPaste);
            document.removeEventListener('dragstart', preventCopyPaste);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('blur', handleBlur);
            window.removeEventListener('focus', handleFocus);
        };
    }, []);

    useEffect(() => {
        if (currentCourse && !detailLoading) {
            const ctx = gsap.context(() => {
                gsap.fromTo('.player-reveal',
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
        }
    }, [currentCourse, detailLoading]);

    // Automatically select first lesson if none selected
    useEffect(() => {
        if (currentCourse && !selectedLesson && !detailLoading) {
            const firstModule = currentCourse.modules?.[0];
            const firstLesson = firstModule?.lessons?.[0];
            if (firstLesson) {
                setSelectedLesson(firstLesson);
                setActiveAccordion(firstModule._id || 0);
            }
        }
    }, [currentCourse, detailLoading]);

    // Fetch unlock/progress statuses for lessons in currentCourse with bounded concurrency
    useEffect(() => {
        if (!currentCourse || !user) return;

        const lessons = [];
        (currentCourse.modules || []).forEach((m) => {
            (m.lessons || []).forEach((l) => {
                lessons.push({ ...(l || {}), courseId: currentCourse._id || id });
            });
        });

        if (lessons.length > 0) {
            dispatch(fetchLessonsStatus({ userId: user._id || user.id || user?.userId, lessons }));
        }
    }, [currentCourse, user, id, dispatch]);


    const refreshStatuses = () => {
        if (!currentCourse || !user) return;
        const lessons = [];
        (currentCourse.modules || []).forEach((m) => {
            (m.lessons || []).forEach((l) => lessons.push({ ...(l || {}), courseId: currentCourse._id || id }));
        });
        if (lessons.length > 0) dispatch(fetchLessonsStatus({ userId: user._id || user.id || user?.userId, lessons }));
    };

    const handleLessonPlay = async (lesson) => {
        // If lesson is a quiz, navigate to the quiz flow instead of video player
        const lid = lesson._id || lesson.id;
        const lessonStatus = dripStatuses[lid];
        if (lessonStatus && lessonStatus.unlocked === false) {
            setLockedModalMessage('This lesson is currently locked. Complete prerequisites to unlock it.');
            setLockedModalOpen(true);
            return;
        }
        // Check if OTP needs refresh (TTL is usually 300s / 5m)
        const video = lesson.videoLessons?.[0];
        const isVdoCipher = video?.sourcePlatform === 'videocypher';
        
        if (isVdoCipher && video.vdoCipherPlayback) {
            const fetchedAt = new Date(video.vdoCipherPlayback.fetchedAt).getTime();
            const now = new Date().getTime();
            const ageInSeconds = (now - fetchedAt) / 1000;
            
            // If OTP is older than 4 minutes (240s), refresh the whole course detail to get new tokens
            if (ageInSeconds > 240) {
                await dispatch(fetchCourseDetail(id));
                // After refresh, the lesson object in 'currentCourse' will have new tokens
                // We need to find the updated lesson object
                return; // The useEffect or a subsequent click will handle it, or we can find it now
            }
        }

        if (lesson.ismobileOnly) {
            setIsMobileModalOpen(true);
        } else {
            // notify server about last played video (include tokens)
            try {
                const videoId = lesson.videoLessons?.[0]?._id || lesson.videoLessons?.[0]?.id || lesson.videoLessonId || lesson.videoId || null;
                if (videoId) {
                    const body = JSON.stringify({ courseId: currentCourse._id || id, videoLessonId: videoId });
                    const r = await authorizedFetch('/course-completion/update-last-video', { method: 'POST', body });
                    if (r.status === 401) {
                        console.warn('update-last-video returned 401');
                    }
                } else {
                    console.warn('update-last-video skipped: no video id available for lesson', lesson._id || lesson.id);
                }
            } catch (e) {
                console.warn('update-last-video error', e);
            }

            if (lesson?.type === 'assignment') {
            navigate(`/dashboard/assignment/${id}/${lesson._id || lesson.id}`);
            return;
        }

        if (lesson?.type === 'text') {
            navigate(`/dashboard/reading/${id}/${lesson._id || lesson.id}`);
            return;
        }

        if (lesson?.type === 'quiz') {
            navigate(`/dashboard/quiz/${id}/${lesson._id || lesson.id}`);
            return;
        }

        setSelectedLesson(lesson);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const getVideoSrc = (lesson) => {
        if (!lesson) return '';
        
        // Handle case where videoLessons is an array
        if (Array.isArray(lesson.videoLessons) && lesson.videoLessons.length > 0) {
            const video = lesson.videoLessons[0];
            if (video.sourcePlatform === 'videocypher' && video.vdoCipherPlayback) {
                return `https://player.vdocipher.com/v2/?otp=${video.vdoCipherPlayback.otp}&playbackInfo=${video.vdoCipherPlayback.playbackInfo}`;
            }
            if (video.videoUrl) return video.videoUrl;
            if (video.secureUrl) return video.secureUrl;
        }
        
        // Handle legacy schema
        if (lesson.video && lesson.video.url) {
            return lesson.video.url;
        }
        
        return '';
    };

    const videoSrc = getVideoSrc(selectedLesson);

    if (detailLoading) {
        return (
            <div className="min-h-screen bg-dark flex flex-col items-center justify-center space-y-4">
                <div className="w-12 h-12 border-2 border-accent/20 border-t-accent rounded-full animate-spin" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-dark flex flex-col items-center justify-center p-8 space-y-6">
                <div className="bg-red-500/10 border border-red-500/20 p-12 text-center space-y-4 max-w-xl">
                    <p className="font-jetbrains text-[10px] text-red-500 uppercase tracking-[0.4em] font-black italic">Decryption Error</p>
                    <p className="font-newsreader italic text-2xl text-red-500/80">{error}</p>
                    <button 
                        onClick={() => dispatch(fetchCourseDetail(id))}
                        className="px-12 py-4 bg-red-500/20 text-red-500 font-jetbrains text-[10px] uppercase tracking-widest hover:bg-red-500/30 transition-all"
                    >
                        Re-establish Protocol
                    </button>
                </div>
            </div>
        );
    }

    if (!currentCourse) return null;

    return (
        <div ref={containerRef} className="min-h-screen bg-dark text-white selection:bg-accent/40 relative overflow-x-hidden">
            <DashboardHeader />
            
            <main className="pt-20 pb-4 px-4">
                <div className="space-y-12">
                    {/* Header Section */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between items-start gap-8 player-reveal opacity-0">
                        <div className="space-y-4">
                           <Link to="/dashboard/my-courses" className="font-jetbrains text-[8px] text-accent/40 uppercase tracking-[0.4em] hover:text-accent transition-colors flex items-center gap-2">
                               <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="m15 18-6-6 6-6"/></svg>
                               Return to Curriculum
                           </Link>
                           <h1 className="font-newsreader italic text-3xl md:text-6xl text-normal font-extralight tracking-tight leading-none uppercase">
                               {sanitizeDisplay(currentCourse.title)}
                           </h1>
                           <div className="flex items-center gap-6 pt-2">
                               <div className="flex items-center gap-2">
                                   <div className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse shadow-[0_0_10px_rgba(177,227,70,0.5)]" />
                                   <span className="font-jetbrains text-[9px] text-accent font-black uppercase tracking-widest leading-none">
                                       {selectedLesson ? `Viewing: ${selectedLesson.title}` : 'Session Protocol Active'}
                                   </span>
                                </div>
                               <span className="font-jetbrains text-[8px] text-description/20 uppercase tracking-[0.4em] leading-none">
                                   {currentCourse.modules?.length || 0} Modules Curated
                               </span>
                           </div>
                        </div>
                    </div>

                    {/* Dashboard Video Area */}
                    <div className="player-reveal opacity-0 w-full aspect-video bg-[#0d0d0d] border border-white/5 relative overflow-hidden flex items-center justify-center group shadow-2xl">
                        {selectedLesson ? (
                            <div className="w-full h-full bg-black relative flex items-center justify-center overflow-hidden">
                                {selectedLesson.type === 'video' || (selectedLesson.videoLessons?.length > 0) ? (
                                    videoSrc ? (
                                        <iframe 
                                            src={videoSrc} 
                                            className={`w-full h-full border-0 absolute inset-0 z-0 transition-all duration-300 ${isObscured ? 'opacity-0 pointer-events-none filter blur-xl' : 'opacity-100'}`}
                                            allowFullScreen
                                            allow="autoplay; encrypted-media"
                                            title={selectedLesson.title}
                                            onError={() => {
                                                if (reportIncidentRef.current) {
                                                    reportIncidentRef.current('VDOCIPHER_PLAYER_ERROR', { error: 'Failed to initialize VdoPlayer' });
                                                }
                                            }}
                                        />
                                    ) : (
                                        <div className="text-center space-y-4 z-10 relative">
                                            <div className="w-16 h-16 bg-red-500/10 text-red-500 border border-red-500/20 rounded-full flex items-center justify-center mx-auto">
                                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                                            </div>
                                            <p className="font-jetbrains text-[10px] text-red-500/80 uppercase tracking-widest">Media Source Not Found</p>
                                        </div>
                                    )
                                ) : (
                                    <div className="text-center space-y-4 z-10 relative">
                                        <div className="w-16 h-16 bg-accent/10 text-accent border border-accent/20 rounded-full flex items-center justify-center mx-auto">
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zM12 6v6l4 2"/></svg>
                                        </div>
                                        <p className="font-jetbrains text-[10px] text-accent/80 uppercase tracking-widest">Protocol Type Unrecognized</p>
                                    </div>
                                )}
                                
                                {/* Obscured Overlay for Screen Sharing Prevention */}
                                {isObscured && (
                                    <div className="absolute inset-0 bg-black z-[100] flex flex-col items-center justify-center pointer-events-none">
                                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-white/20 mb-4">
                                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M8 11h8"/><path d="M12 15V7"/>
                                        </svg>
                                        <p className="font-jetbrains text-[10px] text-white/50 uppercase tracking-[0.4em]">Content Protected</p>
                                    </div>
                                )}

                                {/* Security Watermark */}
                                {user?.email && (
                                    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-50">
                                        <div className="absolute animate-float-slow opacity-[0.03] md:opacity-[0.05] whitespace-nowrap">
                                            <p className="font-jetbrains text-[10px] md:text-[14px] text-white tracking-[0.2em] font-black uppercase">
                                                {user.email} • {user.email} • {user.email}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <>
                                <img 
                                    src={(() => {
                                        const thumb = currentCourse.thumbnail;
                                        if (!thumb) return '/news_placeholder.png';
                                        if (thumb.startsWith('http')) return thumb;
                                        const rawBase = import.meta.env.VITE_BASE_URL || import.meta.env.VITE_API_BASE || 'https://api.edrilla.com';
                                        const baseUrl = rawBase.replace(/\/api\/v1\/?$/, '');
                                        return `${baseUrl}${thumb.startsWith('/') ? '' : '/'}${thumb}`;
                                    })()} 
                                    alt={sanitizeDisplay(currentCourse.title)}
                                    className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-40 transition-opacity duration-1000"
                                />
                                <div 
                                    className={`text-center space-y-6 z-10 ${!currentCourse.demoVideo ? 'cursor-pointer absolute inset-0 flex flex-col items-center justify-center' : ''}`}
                                    onClick={() => {
                                        if (currentCourse.modules?.[0]?.lessons?.[0]) {
                                            handleLessonPlay(currentCourse.modules[0].lessons[0]);
                                        }
                                    }}
                                >
                                    {currentCourse.demoVideo && (
                                        <>
                                            <div className="w-20 h-20 bg-accent text-dark rounded-full flex items-center justify-center mx-auto hover:scale-105 transition-all shadow-[0_0_30px_rgba(177,227,70,0.2)] cursor-pointer group/start">
                                                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M5 3l14 9-14 9V3z"/></svg>
                                            </div>
                                            <p className="font-montserrat text-[14px] text-accent/80 uppercase tracking-[0.6em] font-bold">Initialize Session: {sanitizeDisplay(currentCourse.title)}</p>
                                        </>
                                    )}
                                </div>
                            </>
                        )}
                    </div>

                    {/* DRM Troubleshooting Note */}
                    {selectedLesson?.videoLessons?.[0]?.sourcePlatform === 'videocypher' && (
                        <div className="player-reveal opacity-0 py-2 border-l-2 border-accent/20 pl-4">
                            <p className="font-jetbrains text-[8px] text-description/80 uppercase tracking-[0.4em] leading-relaxed">
                                Security Protocol: If feed decryption fails, ensure <span className="text-accent/60 font-black">Incognito Mode</span> is disabled and <span className="text-accent/60 font-black">Protected Content</span> is allowed in system settings.
                            </p>
                        </div>
                    )}

                    {/* Curated Curriculum Accordion */}
                    <div className="player-reveal opacity-0 space-y-4">
                        <div className="flex items-center gap-4 mb-2">
                           <p className="font-jetbrains text-[8px] text-accent uppercase tracking-[0.6em] font-black italic underline decoration-accent/20 underline-offset-4">Dossier Index</p>
                           <div className="h-[1px] bg-white/5 flex-1" />
                        </div>

                        <div className="flex items-center gap-3 mb-4">
                            <div className="text-[12px] text-description/80">Status:</div>
                            {dripLoading ? (
                                <div className="text-[12px] text-accent">Fetching lesson statuses...</div>
                            ) : dripError ? (
                                <div className="text-[12px] text-red-400">Error fetching statuses</div>
                            ) : (
                                <div className="text-[12px] text-green-400">Statuses loaded</div>
                            )}
                            <button onClick={refreshStatuses} className="ml-4 px-3 py-1 bg-white/5 border border-white/5 text-[12px]">Refresh</button>
                        </div>

                        <div className="flex flex-col gap-4">
                            {currentCourse.modules?.map((module, i) => (
                                <div 
                                    key={module._id || i}
                                    className={`group border transition-all duration-700 bg-white/[0.01] overflow-hidden backdrop-blur-sm
                                        ${activeAccordion === (module._id || i) ? 'border-accent/40 bg-white/[0.03]' : 'border-white/5 hover:border-white/20'}`}
                                >
                                    <button 
                                        onClick={() => setActiveAccordion(activeAccordion === (module._id || i) ? null : (module._id || i))}
                                        className="w-full flex items-center justify-between p-8 md:p-10 text-left"
                                    >
                                        <div className="flex items-center gap-6">
                                            <div className={`w-10 h-10 border flex items-center justify-center font-jetbrains text-[10px] transition-all duration-700
                                                ${activeAccordion === (module._id || i) ? 'border-accent bg-accent text-dark font-black' : 'border-white/10 text-white/40'}`}>
                                                {String(i + 1).padStart(2, '0')}
                                            </div>
                                            <div className="space-y-1">
                                                <h3 className="font-newsreader italic text-xl md:text-2xl text-normal/90 lowercase tracking-tight group-hover:text-white transition-colors">
                                                    {sanitizeDisplay(module.title)}
                                                </h3>
                                                <p className="font-jetbrains text-[8px] text-description/40 uppercase tracking-widest">
                                                    {module.lessons?.length || 0} Lessons Integrated
                                                </p>
                                            </div>
                                        </div>
                                        <div className={`transition-transform duration-700 ${activeAccordion === (module._id || i) ? 'rotate-180 text-accent' : 'text-white/20'}`}>
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m18 15-6-6-6 6"/></svg>
                                        </div>
                                    </button>
                                    
                                    <div className={`transition-all duration-700 ease-in-out ${activeAccordion === (module._id || i) ? 'max-h-[1200px] opacity-100' : 'max-h-0 opacity-0 overflow-hidden'}`}>
                                        <div className="border-t border-white/5 divide-y divide-white/5">
                                            {module.lessons?.map((lesson, li) => {
                                                const lid = lesson._id || lesson.id || li;
                                                const status = dripStatuses[lid] || {};
                                                const progress = status.progress ?? lesson.progress ?? 0;
                                                const unlocked = typeof status.unlocked === 'boolean' ? status.unlocked : true;
                                                return (
                                                    <LessonTrackItem 
                                                        key={lesson._id || li}
                                                        title={lesson.title}
                                                                type={lesson.type}
                                                        progress={progress}
                                                        unlocked={unlocked}
                                                        isActive={selectedLesson?._id === lesson._id}
                                                        onPlay={() => handleLessonPlay(lesson)}
                                                    />
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>

            {/* Modals */}
            <MobileExclusiveModal 
                isOpen={isMobileModalOpen} 
                onClose={() => setIsMobileModalOpen(false)} 
            />
            <LockedModal isOpen={lockedModalOpen} onClose={() => setLockedModalOpen(false)} message={lockedModalMessage} />

            {/* SECURITY WARNING MODAL */}
            {securityWarning && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 backdrop-blur-md px-4">
                    <div className="bg-dark border border-red-500/30 p-8 md:p-12 max-w-lg w-full relative overflow-hidden shadow-[0_0_50px_rgba(239,68,68,0.2)] group">
                        {/* Decorative background */}
                        <div className="absolute top-0 left-0 w-32 h-32 bg-red-500/10 rounded-full blur-3xl -translate-y-1/2 -translate-x-1/2" />
                        
                        <div className="relative z-10 flex flex-col items-center text-center space-y-6">
                            <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center border border-red-500/30 relative">
                                <div className="absolute inset-0 rounded-full border border-red-500 animate-ping opacity-20" />
                                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" className="text-red-500 stroke-red-500">
                                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                                    <line x1="12" y1="9" x2="12" y2="13" strokeWidth="2.5" strokeLinecap="round" />
                                    <line x1="12" y1="17" x2="12.01" y2="17" strokeWidth="2.5" strokeLinecap="round" />
                                </svg>
                            </div>

                            <div className="space-y-2">
                                <p className="font-jetbrains text-[10px] text-red-500 uppercase tracking-[0.4em] font-black">Security Violation</p>
                                <h3 className="font-newsreader italic text-3xl md:text-4xl text-normal tracking-tight">Warning Issued.</h3>
                                <p className="font-jetbrains text-[11px] text-normal/70 uppercase tracking-widest mt-4 leading-relaxed">
                                    {securityWarning}
                                </p>
                            </div>

                            <button 
                                onClick={() => setSecurityWarning('')}
                                className="mt-4 w-full bg-red-500/20 text-red-500 py-5 font-jetbrains text-xs font-black uppercase tracking-[0.4em] hover:bg-red-500/30 transition-all duration-300 border border-red-500/30"
                            >
                                Acknowledge
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashboardCoursePlayer;

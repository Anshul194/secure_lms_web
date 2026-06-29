import React, { useState, useEffect, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { fetchCourseDetail } from '../redux/slices/courseSlice'
import sanitizeDisplay from '../utils/textSanitize'
import authorizedFetch from '../utils/apiClient'
import DashboardHeader from '../components/dashboard/DashboardHeader'

const DashboardQuiz = () => {
    const params = useParams()
    const courseId = params.courseId || null
    const id = params.id || params.courseId // If only one ID, it's the lesson ID
    
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const { currentCourse, detailLoading, courses: allCourses } = useSelector((state) => state.courses)

    // Quiz State
    const [isStarted, setIsStarted] = useState(false)
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
    const [selections, setSelections] = useState({}) // { questionId: optionLabel }
    const [flagged, setFlagged] = useState({}) // { questionId: boolean }
    const [visited, setVisited] = useState({}) // { questionId: boolean }
    const [timeLeft, setTimeLeft] = useState(null)
    const [isFinished, setIsFinished] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [submitResult, setSubmitResult] = useState(null)
    const [submitError, setSubmitError] = useState(null)

    // Fetch data if missing
    useEffect(() => {
        if (courseId) {
            if (!currentCourse || String(currentCourse._id) !== String(courseId)) {
                dispatch(fetchCourseDetail(courseId))
            }
        } else if (id && !currentCourse) {
            // If only lesson ID is provided, try to find the course it belongs to
            const foundCourse = allCourses?.find(c => 
                c.modules?.some(m => m.lessons?.some(l => (l._id || l.id) === id))
            )
            if (foundCourse) {
                dispatch(fetchCourseDetail(foundCourse._id))
            }
        }
    }, [courseId, id, dispatch, currentCourse, allCourses])

    // Find the quiz in the course data
    let quiz = null
    if (currentCourse) {
        for (const m of currentCourse.modules || []) {
            for (const l of m.lessons || []) {
                const lid = l._id || l.id
                if (String(lid) === String(id) && l.quiz) {
                    quiz = l.quiz
                    break
                }
            }
            if (quiz) break
        }
    }

    // Flatten questions for easier navigation
    const allQuestions = React.useMemo(() => {
        if (!quiz) return []
        const flat = []
        quiz.sections?.forEach((section, sIndex) => {
            section.questions?.forEach((q, qIndex) => {
                flat.push({
                    ...q,
                    sectionTitle: section.sectionTitle,
                    sectionIndex: sIndex,
                    originalIndex: qIndex,
                    id: `${sIndex}-${qIndex}` // Unique ID for state tracking
                })
            })
        })
        return flat
    }, [quiz])

    // Timer Logic
    useEffect(() => {
        if (isStarted && timeLeft > 0 && !isFinished) {
            const timer = setInterval(() => {
                setTimeLeft(prev => prev - 1)
            }, 1000)
            return () => clearInterval(timer)
        } else if (timeLeft === 0 && !isFinished) {
            handleAutoSubmit()
        }
    }, [isStarted, timeLeft, isFinished])

    const startQuiz = () => {
        if (quiz?.timeLimit) {
            setTimeLeft(quiz.timeLimit * 60)
        }
        setIsStarted(true)
        setVisited({ '0-0': true })
    }

    const formatTime = (seconds) => {
        const h = Math.floor(seconds / 3600)
        const m = Math.floor((seconds % 3600) / 60)
        const s = seconds % 60
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    }

    const handleOptionSelect = (qId, label) => {
        setSelections(prev => ({ ...prev, [qId]: label }))
    }

    const toggleFlag = (qId) => {
        setFlagged(prev => ({ ...prev, [qId]: !prev[qId] }))
    }

    const navigateQuestion = (index) => {
        if (index >= 0 && index < allQuestions.length) {
            setCurrentQuestionIndex(index)
            setVisited(prev => ({ ...prev, [allQuestions[index].id]: true }))
        }
    }

    const handleAutoSubmit = () => {
        handleSubmit()
    }

    const handleSubmit = async () => {
        if (!quiz) return
        
        const answers = allQuestions.map(q => ({
            question: q.question,
            selectedOption: selections[q.id] || null
        }))

        setSubmitting(true)
        setSubmitError(null)
        try {
            const res = await authorizedFetch(`/quiz/${quiz._id}/submit`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ answers })
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data?.message || 'Submission failed')
            setSubmitResult(data)
            setIsFinished(true)
        } catch (e) {
            setSubmitError(e.message || String(e))
        } finally {
            setSubmitting(false)
        }
    }

    if (detailLoading) {
        return (
            <div className="min-h-screen bg-dark flex flex-col items-center justify-center space-y-4">
                <div className="w-12 h-12 border-2 border-accent/20 border-t-accent rounded-full animate-spin" />
            </div>
        )
    }

    if (!quiz) {
        return (
            <div className="min-h-screen bg-dark text-white flex items-center justify-center p-8">
                <div className="max-w-2xl text-center space-y-6">
                    <div className="w-20 h-20 bg-accent/10 border border-accent/20 rounded-full flex items-center justify-center mx-auto text-accent">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>
                    </div>
                    <h2 className="font-newsreader text-4xl italic">Protocol Not Found</h2>
                    <p className="text-normal font-jetbrains uppercase tracking-widest text-[10px]">Security Clearance Failure or Invalid Mission ID</p>
                    <Link to="/dashboard/my-courses" className="inline-block px-12 py-4 bg-accent text-dark font-jetbrains font-black uppercase tracking-widest text-[11px] hover:scale-105 transition-all">Back to Command</Link>
                </div>
            </div>
        )
    }

    // --- RENDER: Results Screen ---
    if (isFinished) {
        return (
            <div className="min-h-screen bg-dark text-white">
                <DashboardHeader />
                <main className="pt-10 pb-4 px-6">
                    <div className="text-center space-y-6">
                        <div className="space-y-4">
                            <p className="font-jetbrains text-[10px] text-accent uppercase tracking-[0.4em] font-black">Protocol Complete</p>
                            <h1 className="font-newsreader italic text-6xl md:text-9xl text-normal font-extralight tracking-tight leading-none uppercase">Evaluation Success</h1>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="p-8 bg-white/[0.02] border border-white/5 space-y-1">
                                <p className="font-jetbrains text-[8px] text-normal/40 uppercase tracking-widest">Score Achieved</p>
                                <p className="font-newsreader text-4xl text-accent italic">{submitResult?.data?.score || 0}%</p>
                            </div>
                            <div className="p-8 bg-white/[0.02] border border-white/5 space-y-1">
                                <p className="font-jetbrains text-[8px] text-normal/40 uppercase tracking-widest">Status</p>
                                <p className="font-newsreader text-4xl text-normal italic">{submitResult?.data?.score >= quiz.passMark ? 'PASSED' : 'FAILED'}</p>
                            </div>
                            <div className="p-8 bg-white/[0.02] border border-white/5 space-y-1">
                                <p className="font-jetbrains text-[8px] text-normal/40 uppercase tracking-widest">Required</p>
                                <p className="font-newsreader text-4xl text-normal/40 italic">{quiz.passMark}%</p>
                            </div>
                        </div>

                        <div className="pt-8">
                            <Link to={`/dashboard/course/${courseId}`} className="inline-block px-12 py-5 bg-accent text-dark font-jetbrains font-black uppercase tracking-[0.2em] text-[11px] hover:scale-105 transition-all">Return to Mission Briefing</Link>
                        </div>
                    </div>
                </main>
            </div>
        )
    }

    // --- RENDER: Start / Intro Screen ---
    if (!isStarted) {
        return (
            <div className="min-h-screen bg-dark text-white selection:bg-accent/40 relative">
                <DashboardHeader />
                <main className="pt-10 pb-4 px-6">
                    <div className="space-y-6">
                        {/* Header */}
                        <div className="space-y-8">
                            <Link to={`/dashboard/course/${courseId}`} className="font-jetbrains text-[8px] text-accent/40 uppercase tracking-[0.4em] hover:text-accent transition-colors flex items-center gap-2">
                                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="m15 18-6-6 6-6"/></svg>
                                Return to Session
                            </Link>
                            
                            <div className="space-y-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
                                    </div>
                                    <h1 className="font-newsreader italic text-4xl md:text-7xl text-normal font-extralight tracking-tight leading-[0.9] uppercase">{sanitizeDisplay(quiz.quizTitle)}</h1>
                                </div>
                                <p className="font-newsreader italic text-lg md:text-xl text-normal leading-relaxed max-w-2xl">{sanitizeDisplay(quiz.quizDescription)}</p>
                            </div>
                        </div>

                        {/* Stats Cards */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {[
                                { label: 'Questions', value: allQuestions.length, icon: 'target' },
                                { label: 'Time Limit (min)', value: quiz.timeLimit, icon: 'clock' },
                                { label: 'Total Marks', value: quiz.totalMarks, icon: 'award' },
                                { label: 'Pass Marks', value: quiz.passMark, icon: 'check-circle' }
                            ].map((stat, i) => (
                                <div key={i} className="bg-white/[0.02] border border-white/5 p-6 space-y-3 group hover:border-accent/30 transition-all text-center">
                                    <div className="flex justify-center text-accent/40 group-hover:text-accent transition-colors">
                                        {stat.icon === 'target' && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>}
                                        {stat.icon === 'clock' && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>}
                                        {stat.icon === 'award' && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 15l-2 5L9 9l11 4-5 2zm0 0l2 5 3-11-11 4 5 2z"/><circle cx="12" cy="12" r="10"/></svg>}
                                        {stat.icon === 'check-circle' && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>}
                                    </div>
                                    <div className="space-y-1">
                                        <p className="font-newsreader text-3xl text-normal font-extralight italic">{stat.value}</p>
                                        <p className="font-jetbrains text-[8px] text-normal uppercase tracking-widest">{stat.label}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Instructions */}
                        <div className="bg-white/[0.02] border border-white/5 p-6 space-y-6">
                            <div className="flex items-center gap-3">
                                <svg className="text-accent" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                                <h3 className="font-jetbrains text-[10px] text-accent uppercase tracking-widest font-black">Tactical Instructions</h3>
                            </div>
                            <ul className="space-y-2 font-newsreader italic text-md text-normal list-disc pl-5 leading-relaxed">
                                <li>Read each question carefully before selecting your answer</li>
                                <li>You can navigate between questions using the question palette</li>
                                <li>Use the flag feature to mark questions for review</li>
                                <li>Make sure to submit your quiz before the time runs out</li>
                                <li>You have {quiz.timeLimit} minutes to complete this quiz</li>
                                <li>Once submitted, you cannot change your answers</li>
                            </ul>
                        </div>

                        {/* Quiz Sections List */}
                        <div className="space-y-6">
                            <h3 className="font-jetbrains text-lg text-accent uppercase tracking-widest font-black">Quiz Sections</h3>
                            <div className="space-y-3">
                                {quiz.sections?.map((section, si) => (
                                    <div key={si} className="p-6 bg-white/[0.02] border border-white/5 flex justify-between items-center group hover:bg-white/[0.04] transition-all">
                                        <div className="space-y-1">
                                            <h4 className="font-jetbrains text-[12px] text-normal uppercase tracking-widest font-black">{sanitizeDisplay(section.sectionTitle)}</h4>
                                            <p className="font-newsreader italic text-[13px] text-normal/80">{sanitizeDisplay(section.sectionDescription)}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-newsreader text-xl text-accent italic">{section.questions?.length || 0}</p>
                                            <p className="font-jetbrains text-[8px] text-normal uppercase tracking-widest">Questions</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Footer Action */}
                        <div className="flex justify-center pt-8">
                            <button 
                                onClick={startQuiz}
                                className="px-16 py-5 bg-accent text-dark font-jetbrains font-black uppercase tracking-[0.4em] text-[11px] hover:scale-105 active:scale-95 transition-all shadow-[0_0_50px_rgba(177,227,70,0.2)]"
                            >
                                Start Quiz
                            </button>
                        </div>
                    </div>
                </main>
            </div>
        )
    }

    // --- RENDER: Active Quiz Screen ---
    const currentQ = allQuestions[currentQuestionIndex]

    return (
        <div className="min-h-screen bg-dark text-white selection:bg-accent/40 flex flex-col">
            <DashboardHeader />
            
            <div className="flex flex-1 pt-8">
                {/* Sidebar: Question Palette */}
                <aside className="w-64 border-r border-white/5 bg-white/[0.01] flex flex-col p-4 overflow-y-auto hidden lg:flex">
                    <div className="space-y-6">
                        {/* Timer Card */}
                        <div className="p-4 bg-white/5 border border-white/10 text-center space-y-1 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-2 text-accent/20 group-hover:text-accent/40 transition-colors">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                            </div>
                            <p className="font-jetbrains text-[8px] text-accent/60 uppercase tracking-[0.3em] font-black">Time Remaining</p>
                            <p className="font-newsreader text-3xl text-normal font-extralight tracking-tight leading-none italic">{formatTime(timeLeft)}</p>
                        </div>

                        {/* Legend */}
                        <div className="space-y-2">
                            <p className="font-jetbrains text-[8px] text-accent uppercase tracking-[0.4em] font-black">Status Legend</p>
                            <div className="flex flex-col gap-1.5">
                                {[
                                    { label: 'Current', color: 'bg-accent border-accent text-dark' },
                                    { label: 'Answered', color: 'bg-white text-dark border-white' },
                                    { label: 'Answered & Flagged', color: 'bg-white relative after:content-[""] after:absolute after:top-0 after:right-0 after:w-2 after:after:h-2 after:bg-purple-500 text-dark border-white' },
                                    { label: 'Flagged', color: 'bg-purple-600 border-purple-600 text-white' },
                                    { label: 'Not Answered', color: 'bg-white/5 border-white/10 text-normal' },
                                    { label: 'Not Visited', color: 'bg-black/40 border-white/5 text-description/40' }
                                ].map((item, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                        <div className={`w-4 h-4 border ${item.color}`} />
                                        <span className="font-jetbrains text-[8px] text-normal uppercase tracking-widest">{item.label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Palette Grid */}
                        <div className="space-y-4">
                            {quiz.sections?.map((section, si) => (
                                <div key={si} className="space-y-2">
                                    <p className="font-jetbrains text-[8px] text-normal uppercase tracking-widest font-bold truncate">{section.sectionTitle}</p>
                                    <div className="grid grid-cols-6 gap-1">
                                        {allQuestions.filter(q => q.sectionIndex === si).map((q) => {
                                            const idx = allQuestions.findIndex(fq => fq.id === q.id)
                                            const isCurrent = idx === currentQuestionIndex
                                            const isAnswered = selections[q.id]
                                            const isFlagged = flagged[q.id]
                                            const isVisited = visited[q.id]

                                            let statusClass = "bg-black/40 border-white/5 text-description/40" // Not Visited
                                            if (isVisited) statusClass = "bg-white/5 border-white/10 text-normal" // Not Answered
                                            if (isAnswered) statusClass = "bg-white border-white text-dark font-black" // Answered
                                            if (isFlagged) statusClass = "bg-purple-600 border-purple-600 text-white" // Flagged
                                            if (isAnswered && isFlagged) statusClass = "bg-white border-white text-dark font-black relative after:content-[''] after:absolute after:top-0 after:right-0 after:w-1.5 after:h-1.5 after:bg-purple-500"
                                            if (isCurrent) statusClass = "bg-accent border-accent text-dark font-black scale-110 z-10" // Current

                                            return (
                                                <button 
                                                    key={q.id}
                                                    onClick={() => navigateQuestion(idx)}
                                                    className={`w-8 h-8 flex items-center justify-center font-jetbrains text-[9px] border transition-all hover:scale-105 ${statusClass}`}
                                                >
                                                    {idx + 1}
                                                </button>
                                            )
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </aside>

                {/* Main Content: Active Question */}
                <main className="flex-1 overflow-y-auto bg-black/20 p-4 md:p-6">
                    <div className="max-w-4xl mx-auto space-y-4">
                        {/* Question Header */}
                        <div className="flex justify-between items-center border-b border-white/5 pb-2 bg-white/[0.02] p-4">
                            <div className="space-y-0.5">
                                <h2 className="font-jetbrains text-[13px] md:text-[15px] text-normal font-black uppercase tracking-widest">{sanitizeDisplay(quiz.quizTitle)}</h2>
                                <p className="font-jetbrains text-[8px] text-normal/60 uppercase tracking-widest">Question {currentQuestionIndex + 1} of {allQuestions.length} • <span className="text-accent/60">{sanitizeDisplay(currentQ.sectionTitle)}</span></p>
                            </div>
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => toggleFlag(currentQ.id)}
                                    className={`w-8 h-8 flex items-center justify-center border transition-all ${flagged[currentQ.id] ? 'bg-purple-600 border-purple-600 text-white' : 'bg-white/5 border-white/10 text-normal/40 hover:text-white'}`}
                                >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>
                                </button>
                                <button className="w-8 h-8 flex items-center justify-center border bg-white/5 border-white/10 text-normal/40 hover:text-white">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                                </button>
                            </div>
                        </div>

                        {/* Question Text */}
                        <div className="space-y-4">
                            <h3 className="font-newsreader text-xl md:text-2xl text-normal font-light leading-tight italic">{sanitizeDisplay(currentQ.question)}</h3>
                            
                            <div className="grid grid-cols-1 gap-2">
                                {currentQ.options?.map((opt, i) => (
                                    <button 
                                        key={i}
                                        onClick={() => handleOptionSelect(currentQ.id, opt.label)}
                                        className={`flex items-center gap-3 p-3 md:p-4 border transition-all text-left group ${selections[currentQ.id] === opt.label ? 'bg-accent/10 border-accent text-accent' : 'bg-white/[0.02] border-white/5 hover:border-white/20'}`}
                                    >
                                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${selections[currentQ.id] === opt.label ? 'border-accent bg-accent' : 'border-white/20 group-hover:border-white/40'}`}>
                                            {selections[currentQ.id] === opt.label && <div className="w-1 h-1 bg-dark rounded-full" />}
                                        </div>
                                        <span className="font-jetbrains text-[10px] md:text-[12px] text-normal uppercase tracking-widest flex-1">
                                            <span className="opacity-40 mr-2">{opt.label}.</span> {sanitizeDisplay(opt.text)}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Question Footer Actions */}
                        <div className="pt-4 flex flex-col md:flex-row justify-between items-center gap-4 border-t border-white/5 mt-4">
                            <button 
                                onClick={() => navigateQuestion(currentQuestionIndex - 1)}
                                disabled={currentQuestionIndex === 0}
                                className="font-jetbrains text-[9px] uppercase tracking-[0.4em] text-normal/40 hover:text-accent disabled:opacity-0 transition-colors"
                            >
                                <div className="flex items-center gap-2">
                                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="m15 18-6-6 6-6"/></svg>
                                    Previous Directive
                                </div>
                            </button>

                            {currentQuestionIndex === allQuestions.length - 1 ? (
                                <button 
                                    onClick={handleSubmit}
                                    disabled={submitting}
                                    className="px-12 py-4 bg-accent text-dark font-jetbrains font-black uppercase tracking-[0.4em] text-[10px] hover:scale-105 active:scale-95 transition-all shadow-[0_0_50px_rgba(177,227,70,0.2)] disabled:opacity-50"
                                >
                                    {submitting ? 'Transmitting...' : 'Finalize Protocol'}
                                </button>
                            ) : (
                                <button 
                                    onClick={() => navigateQuestion(currentQuestionIndex + 1)}
                                    className="px-12 py-4 border border-accent text-accent font-jetbrains font-black uppercase tracking-[0.4em] text-[10px] hover:bg-accent hover:text-dark transition-all"
                                >
                                    Next Directive
                                </button>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    )
}

export default DashboardQuiz;

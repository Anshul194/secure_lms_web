import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { gsap } from 'gsap'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCourses } from '../redux/slices/courseSlice'
import RollingText from './RollingText'
import sanitizeDisplay from '../utils/textSanitize'

let coursesFetched = false

const CourseSlider = () => {
  const containerRef = useRef(null)
  const trackRef = useRef(null)
  const [index, setIndex] = useState(0)
  const navigate = useNavigate()

  const dispatch = useDispatch()
  const { courses: apiCourses, loading } = useSelector((state) => state.courses)

  const courses = apiCourses && apiCourses.length > 0 ? apiCourses : [
    { id: 1, title: 'The Digital Curator', tag: 'CURATION' },
    { id: 2, title: 'Network Strategy', tag: 'STRATEGY' },
    { id: 3, title: 'Architectural Design', tag: 'DESIGN' },
    { id: 4, title: 'Motion Mastery', tag: 'ANIMATION' },
    { id: 5, title: 'Brand Identity', tag: 'BRANDING' },
    { id: 6, title: 'Network Strategy', tag: 'STRATEGY' },
  ]

  useEffect(() => {
    if ((!apiCourses || apiCourses.length === 0) && !coursesFetched) {
      coursesFetched = true
      dispatch(fetchCourses({ slider: true }))
    }
  }, [dispatch, apiCourses])

  useEffect(() => {
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray('.slider-card')
      const track = trackRef.current
      const cardWidth = 192
      const totalCards = courses.length

      // Infinite Carousel Logic
      let currentIndex = totalCards

      const updateSlider = (nextIndex) => {
        currentIndex = nextIndex

        const currentGap = window.innerWidth >= 1024 ? 48 : (window.innerWidth >= 768 ? 40 : 32)
        const screenCenter = window.innerWidth / 2
        const cardCenter = cardWidth / 2
        const trackOffset = currentIndex * (cardWidth + currentGap)
        const targetX = screenCenter - cardCenter - trackOffset

        gsap.to(track, {
          x: targetX,
          duration: 1.2,
          ease: 'expo.inOut',
          onUpdate: () => {
            cards.forEach((card) => {
              const rect = card.getBoundingClientRect()
              const cCenter = rect.left + rect.width / 2
              const sCenter = window.innerWidth / 2
              const dist = Math.abs(sCenter - cCenter)

              const scale = gsap.utils.mapRange(0, 400, 1.15, 0.85, Math.min(dist, 400))
              const opacity = gsap.utils.mapRange(0, 400, 1, 0.35, Math.min(dist, 400))
              const bOpacity = gsap.utils.mapRange(0, 100, 1, 0, Math.min(dist, 100))

              gsap.set(card, { scale, opacity })
              const border = card.querySelector('.card-border')
              if (border) gsap.set(border, { opacity: bOpacity })
            })
          },
          onComplete: () => {
            const currentGap = window.innerWidth >= 1024 ? 48 : (window.innerWidth >= 768 ? 40 : 32)

            if (currentIndex >= totalCards * 2) {
              currentIndex = totalCards
              gsap.set(track, { x: window.innerWidth / 2 - cardWidth / 2 - (currentIndex * (cardWidth + currentGap)) })
            } else if (currentIndex < totalCards) {
              currentIndex = totalCards * 2 - 1
              gsap.set(track, { x: window.innerWidth / 2 - cardWidth / 2 - (currentIndex * (cardWidth + currentGap)) })
            }

            gsap.delayedCall(2.2, () => updateSlider(currentIndex + 1))
          }
        })
      }

      updateSlider(currentIndex)

    }, containerRef)

    return () => ctx.revert()
  }, [])

  const tripleCourses = [...courses, ...courses, ...courses]

  return (
    <section
      ref={containerRef}
      className="relative w-full py-5 md:py-15 pb-20 overflow-hidden select-none"
    >
      <div className="absolute top-0 left-0 z-20 w-[15vw] h-full bg-gradient-to-r from-dark to-transparent pointer-events-none" />
      <div className="absolute top-0 right-0 z-20 w-[15vw] h-full bg-gradient-to-l from-dark to-transparent pointer-events-none" />

      <div
        ref={trackRef}
        className="flex items-center gap-8 md:gap-10 lg:gap-12 will-change-transform"
      >
        {tripleCourses.map((course, i) => (
          <div
            key={i}
            className="slider-card relative flex-shrink-0 w-[192px] cursor-pointer group"
            onClick={() => navigate(`/course-detail/${course._id || course.id}`)}
          >
            <div className="card-border absolute -inset-[1.5px] rounded-sm border border-accent shadow-accent-large opacity-0 pointer-events-none" />

            <div className="relative border border-white/5 p-2 flex flex-col gap-1 overflow-hidden transition-colors duration-500 group-hover:border-white/10">
              <div className="relative aspect-[4/5] overflow-hidden bg-black">
                <img
                  src={(() => {
                    const imgPath = course.verticalCarouselImage;
                    if (!imgPath) return "/herocard.png";
                    const rawBase = import.meta.env.VITE_IMAGE_URL || import.meta.env.VITE_BASE_URL || import.meta.env.VITE_API_BASE || 'https://api.edrilla.com';
                    const baseUrl = rawBase.replace(/\/api\/v1\/?$/, '');
                    return `${baseUrl}${imgPath.startsWith('/') ? '' : '/'}${imgPath}`;
                  })()}
                  alt={sanitizeDisplay(course.title)}
                  className="w-full h-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105"
                />
              </div>

              <div className="flex flex-col gap-1.5 px-1 pb-2">
                <div className="flex items-center gap-2 text-accent justify-between border-b border-description/40">
                  <RollingText
                    text={course.category?.name || course.category || course.tag || 'COURSE'}
                    className="font-montserrat text-[7px] tracking-[0.25em] font-light uppercase leading-none h-3 truncate max-w-[120px]"
                  />
                  <div className="pointer-events-none">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M7 17L17 7M17 7H7M17 7V17" stroke="#B1E346" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </div>
                <h3 className="font-newsreader text-sm md:text-sm text-normal font-extralight tracking-tight leading-[1.1]">
                  {sanitizeDisplay(course.title)}
                </h3>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default CourseSlider

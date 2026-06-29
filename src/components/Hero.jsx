import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'
import RollingText from './RollingText'

const Hero = ({ isLoaded }) => {
  const containerRef = useRef(null)
  const taglineRef = useRef(null)
  const heading1Ref = useRef(null)
  const heading2Ref = useRef(null)
  const statsRef = useRef(null)
  const buttonsRef = useRef(null)
  const imageRef = useRef(null)

  useEffect(() => {
    if (!isLoaded) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ 
        defaults: { ease: 'expo.out', duration: 1.5 }
      })

      // Initial state Reset
      gsap.to(containerRef.current, { opacity: 1, pointerEvents: 'auto', duration: 0.1 })
      gsap.set('.reveal-up', { y: 60, opacity: 0 })
      gsap.set(imageRef.current, { scale: 1.2, opacity: 0, filter: 'blur(20px)' })

      // Entrance sequence
      tl.to(imageRef.current, { scale: 1, opacity: 0.6, filter: 'blur(0px)', duration: 2.5 })
        .to(taglineRef.current, { y: 0, opacity: 1, filter: 'blur(0px)' }, '-=2.0')
        .to(heading1Ref.current, { y: 0, opacity: 1, filter: 'blur(0px)' }, '-=1.8')
        .to(heading2Ref.current, { y: 0, opacity: 1, filter: 'blur(0px)' }, '-=1.6')
        .to(statsRef.current, { y: 0, opacity: 1, filter: 'blur(0px)' }, '-=1.4')
        .to(buttonsRef.current, { y: 0, opacity: 1, filter: 'blur(0px)' }, '-=1.2')
    }, containerRef)

    return () => ctx.revert()
  }, [isLoaded])

  return (
    <section ref={containerRef} className="relative h-[75vh] md:h-[80vh] md:max-h-[600px] bg-dark flex flex-col items-center justify-end pb-12 md:pb-5 opacity-0 pointer-events-none transition-opacity duration-300">
      
      {/* Background Portrait Image */}
      <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none overflow-hidden">
        <img 
          ref={imageRef}
          src="/sahil_khanna.png" 
          alt="Sahil Khanna" 
          className="h-[80%] md:h-[100%] w-auto max-w-none object-contain opacity-60 mix-blend-luminosity brightness-75 translate-y-10 md:translate-y-20"
          style={{
            maskImage: 'linear-gradient(to bottom, black 60%, transparent 95%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 60%, transparent 95%)'
          }}
        />
        {/* Deep vignette to ground the subject */}
        <div className="absolute inset-0 bg-gradient-to-t from-dark via-transparent to-dark/50 opacity-90" />
      </div>

      {/* Main Content Overlay */}
      <div className="relative z-10 w-full max-w-7xl px-4 md:px-8 flex flex-col items-center focus:outline-none">
        
        <div className="w-fit flex flex-col items-start space-y-6 md:space-y-8">
          {/* Top Tagline */}
          <div ref={taglineRef} className="reveal-up flex items-center justify-start gap-4">
            <span className="font-jetbrains text-[9px] md:text-xs text-accent uppercase tracking-[0.4em] font-bold">
              -- WHERE AMBITION MEETS EXECUTION
            </span>
          </div>

          {/* Main Heading */}
          <div className="flex flex-col items-center md:items-start text-center md:text-start w-full px-2">
            <h1 ref={heading1Ref} className="reveal-up text-[clamp(1.75rem,10.5vw,63px)] font-newsreader md:text-[clamp(1.5rem,5.2vw,7rem)] text-normal leading-[1.1] tracking-tighter md:leading-[0.84] font-extralight break-words md:whitespace-nowrap">
              Learn things that
            </h1>
            <h1 ref={heading2Ref} className="reveal-up font-newsreader text-[clamp(1.75rem,10.5vw,63px)] md:text-[clamp(1.5rem,5.2vw,7rem)] text-normal leading-[1.1] tracking-tighter md:leading-[0.8] font-extralight italic break-words md:whitespace-nowrap">
              <span className="italic text-accent font-light">actually</span> change your life
            </h1>
          </div>
        </div>

      </div>

      {/* Decorative gradient for premium feel */}
      <div className="absolute top-0 left-0 w-full h-[50vh] bg-gradient-to-b from-accent/5 to-transparent pointer-events-none" />

      
    </section>
  )
}

export default Hero

import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'

const RollingText = ({ text, className = "", stagger = 0.02 }) => {
  const containerRef = useRef(null)
  
  // Use unique refs for each layer to avoid conflict
  const primaryRef = useRef(null)
  const secondaryRef = useRef(null)

  useEffect(() => {
    const primaryChars = primaryRef.current.querySelectorAll('.shutter-char')
    const secondaryChars = secondaryRef.current.querySelectorAll('.shutter-char')
    
    const tl = gsap.timeline({ paused: true })
    
    tl.to(primaryChars, { 
      y: '-100%', 
      duration: 0.4, 
      ease: 'power3.inOut', 
      stagger: stagger 
    })
    tl.to(secondaryChars, { 
      y: '-100%', 
      duration: 0.4, 
      ease: 'power3.inOut', 
      stagger: stagger 
    }, 0)

    const handleMouseEnter = () => tl.play()
    const handleMouseLeave = () => tl.reverse()

    // Attach to the closest parent interactive element if possible, or itself
    const target = containerRef.current.closest('button, a, .rolling-target') || containerRef.current
    
    target.addEventListener('mouseenter', handleMouseEnter)
    target.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      target.removeEventListener('mouseenter', handleMouseEnter)
      target.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [text, stagger])

  const chars = text.split('')

  return (
    <div ref={containerRef} className={`shutter-row relative overflow-hidden ${className}`}>
      <div ref={primaryRef} className="shutter-layer shutter-primary flex">
        {chars.map((char, i) => (
          <span key={i} className="shutter-char inline-block">{char === ' ' ? '\u00A0' : char}</span>
        ))}
      </div>
      <div ref={secondaryRef} className="shutter-layer shutter-secondary flex absolute top-full left-0">
        {chars.map((char, i) => (
          <span key={i} className="shutter-char inline-block">{char === ' ' ? '\u00A0' : char}</span>
        ))}
      </div>
    </div>
  )
}

export default RollingText

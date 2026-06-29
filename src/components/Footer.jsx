import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Link } from 'react-router-dom'

gsap.registerPlugin(ScrollTrigger)

const Footer = () => {
  const footerRef = useRef(null)

  useEffect(() => {
    console.debug('[Footer] mounted')
    const ctx = gsap.context(() => {
      // Entrance Animation
      gsap.from('.footer-reveal', {
        scrollTrigger: {
          trigger: footerRef.current,
          start: 'top 90%',
        },
        y: 40,
        opacity: 0,
        filter: 'blur(10px)',
        stagger: 0.1,
        duration: 1.2,
        ease: 'power3.out'
      })
    }, footerRef)

    // Make sure ScrollTrigger measures elements after mount
    requestAnimationFrame(() => {
      try { ScrollTrigger.refresh() } catch (e) { /* ignore */ }
      try { console.debug('[Footer] requested ScrollTrigger.refresh') } catch (e) {}
    })

    return () => ctx.revert()
  }, [])

  const socialLinks = [
    { name: 'Facebook', icon: 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z', url: '#' },
    { name: 'X', icon: 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154H7.594l5.243 6.932 6.064-6.933zm-1.292 19.49h2.039L6.486 3.24H4.298L17.61 20.644z', url: '#' },
    { name: 'Instagram', icon: 'M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z M17.5 6.5h.01', url: 'M2 9.136C2 5.067 5.067 2 9.136 2h5.728C18.933 2 22 5.067 22 9.136v5.728c0 4.069-3.067 7.136-7.136 7.136H9.136C5.067 22 2 18.933 2 14.864V9.136z', isInsta: true },
    { name: 'YouTube', icon: 'M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z M10 15V9l6 3z', url: '#' }
  ]

  return (
    <footer 
      ref={footerRef} 
      className="relative w-full bg-[#B1E346] pt-12 pb-4 px-4 md:px-12 lg:px-20 overflow-hidden flex flex-col min-h-[400px]"
    >
      {/* Brand Section - Centered with spacer below */}
      <div className="flex-1 flex flex-col items-center justify-center text-black border-t border-black/5 pt-8">
        {/* Brand Logo */}
        <div className="footer-reveal mb-6">
          <img 
            src="/logo.svg" 
            alt="Edrilla" 
            className="w-14 h-14 md:w-16 md:h-16 object-contain"
            style={{ filter: 'brightness(0)' }}
          />
        </div>

        {/* Centered Slogan */}
        <div className="footer-reveal text-center space-y-0.5 md:space-y-1 mb-12">
          <h2 className="font-montserrat text-3xl md:text-5xl lg:text-6xl leading-[1] tracking-tight">
            We don't do <span className="font-bold uppercase tracking-tighter">BLACK MAGIC</span>
          </h2>
          <h2 className="font-montserrat text-3xl md:text-5xl lg:text-6xl leading-[1] tracking-tight">
            No overnight results <span className="font-bold uppercase tracking-tighter">GUARANTEE</span>
          </h2>
        </div>

        {/* Social Icons */}
        <div className="footer-reveal flex items-center justify-center gap-6 md:gap-8">
          {socialLinks.map((social) => (
            <a 
              key={social.name} 
              href={social.url} 
              className="group relative"
              aria-label={social.name}
            >
              <div className="absolute -inset-2 bg-black/5 rounded-full scale-0 group-hover:scale-100 transition-transform duration-300 ease-out" />
              <svg 
                width="18" 
                height="18" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                className="text-black transition-all duration-300 group-hover:scale-110"
              >
                {social.isInsta ? (
                  <>
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d={social.icon} />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </>
                ) : (
                  <path d={social.icon} />
                )}
              </svg>
            </a>
          ))}
        </div>
      </div>

      {/* 3. Bottom Links & Tagline - Stuck to the bottom */}
      <div className="footer-reveal flex flex-col items-center gap-4 mt-12">
        <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 font-jetbrains text-[10px] uppercase tracking-[0.2em] text-black">
          <Link to="/privacy-policy" className="hover:opacity-60 transition-opacity">Privacy Policy</Link>
          <Link to="/courses" className="hover:opacity-60 transition-opacity">Services</Link>
          <Link to="/news" className="hover:opacity-60 transition-opacity">Blog</Link>
          <Link to="/gig" className="hover:opacity-60 transition-opacity">Work</Link>
          <Link to="/contact" className="hover:opacity-60 transition-opacity">Contact</Link>
        </div>
        <div className="opacity-30">
          <p className="font-jetbrains text-[8px] md:text-[9px] uppercase tracking-[0.4em]">Where Ambition Meets Execution</p>
        </div>
      </div>

      {/* Subtle Visual Accent */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-black blur-[120px] rounded-full" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-black blur-[120px] rounded-full" />
      </div>
    </footer>
  )
}

export default Footer

import React from 'react'
import sanitizeDisplay from '../utils/textSanitize'
import { Link } from 'react-router-dom'

const CourseCard = ({ item, className = '', variant = 'course' }) => {
  const CardContent = (
    <div className={`catalog-card flex flex-col h-full group ${className}`}>
      {/* Image Wrapper */}
      <div className={`relative overflow-hidden mb-8 aspect-[16/10] bg-white/5`}>
        <img 
          src={item.image} 
          alt={sanitizeDisplay(item.title)}
          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
        />
        {item.isNew && (
          <div className="absolute top-4 right-4 bg-accent/90 text-dark px-2 py-0.5 font-jetbrains text-[8px] font-bold tracking-tighter z-30">
            NEW
          </div>
        )}
      </div>

      {/* Content Metadata */}
      <div className="flex flex-col flex-grow gap-2.5 px-1">
        <span className="font-jetbrains text-[8px] md:text-[9px] text-accent tracking-[0.25em] font-bold uppercase" style={{ pointerEvents: 'none' }}>
          {item.category}
        </span>
        
        <h3 className="font-newsreader text-2xl md:text-[28px] text-normal font-extralight tracking-tight leading-tight" style={{ pointerEvents: 'none' }}>
          {sanitizeDisplay(item.title)}
        </h3>
        
        <p className="font-montserrat text-[13px] text-description leading-relaxed max-w-[90%] mb-4 flex-grow line-clamp-2" style={{ pointerEvents: 'none' }}>
          {item.description}
        </p>

        {/* Card Footer */}
        <div className="flex items-center justify-between pt-6 border-t border-white/5 mt-auto">
          {variant === 'course' ? (
            <>
              <span className="font-montserrat text-[13px] text-normal tracking-widest font-bold">
                {item.price}
              </span>
              <div className="w-5 h-5 flex items-center justify-center border border-accent/30 rounded-full group-hover:bg-accent group-hover:border-accent transition-all duration-500 overflow-hidden">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="transition-all duration-500 group-hover:stroke-dark" stroke="#B1E346">
                  <path d="M7 17L17 7M17 7H7M17 7V17" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </>
          ) : (
            <button className="w-full py-4 border border-white/10 hover:border-accent font-jetbrains text-[9px] font-bold tracking-[0.25em] uppercase text-description hover:text-dark hover:bg-accent transition-all duration-500">
              {item.buttonText || 'Register Now'}
            </button>
          )}
        </div>
      </div>
    </div>
  )

  if (variant === 'course') {
    return (
      <Link to={`/course-detail/${item.id}`} className="block h-full">
        {CardContent}
      </Link>
    )
  }

  return CardContent
}

export default CourseCard

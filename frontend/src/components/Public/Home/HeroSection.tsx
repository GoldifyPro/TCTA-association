import { COLORS, FONTS } from '../../../constants/theme'
import { Button } from '../../shared/Button'
import { HERO_DATA } from '../../../data/samplePublicData'

export function HeroSection() {
  const [currentImageIndex, setCurrentImageIndex] = React.useState(0)

  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % HERO_DATA.backgroundImages.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div
      className="relative min-h-screen flex items-center justify-center pt-16"
      style={{
        backgroundImage: `url(${HERO_DATA.backgroundImages[currentImageIndex]})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        transition: 'background-image 0.5s ease-in-out',
      }}
    >
      {/* Dark overlay */}
      <div
        className="absolute inset-0"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.4)' }}
      />

      {/* Content */}
      <div
        className="relative max-w-4xl mx-auto px-6 lg:px-8 text-center"
      >
        <h1
          className="text-5xl md:text-6xl font-bold text-white mb-4 leading-tight"
          style={{ fontFamily: FONTS.serif, letterSpacing: '-0.025em' }}
        >
          {HERO_DATA.title}
        </h1>

        <p
          className="text-lg md:text-xl text-white mb-8 leading-relaxed opacity-95"
        >
          {HERO_DATA.subtitle}
        </p>

        <Button
          variant="gold"
          size="lg"
          onClick={() => window.location.href = HERO_DATA.ctaLink}
        >
          {HERO_DATA.callToAction}
        </Button>

        {/* Image indicators */}
        <div className="mt-12 flex justify-center gap-2">
          {HERO_DATA.backgroundImages.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentImageIndex(i)}
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                backgroundColor: i === currentImageIndex ? COLORS.gold : 'rgba(255, 255, 255, 0.5)',
                border: 'none',
                cursor: 'pointer',
                transition: 'background-color 0.3s',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

import React from 'react'

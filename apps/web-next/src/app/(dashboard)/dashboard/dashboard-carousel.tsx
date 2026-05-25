'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'
import styles from './dashboard.module.css'

const carouselImages = [
  { src: '/interview-carousel-v2.png', alt: 'Latihan Interview', fit: 'fill' },
  { src: '/cvanalyze-carousel.png', alt: 'Cek Skor CV', fit: 'fill' },
  { src: '/cvbuilder-carousel.png', alt: 'CV Builder', fit: 'fill' },
  { src: '/assessment-carousel.png', alt: 'Assessment Test', fit: 'fill' },
  { src: '/jobfinder-carousel.png', alt: 'Job Finder', fit: 'fill' },
  { src: '/jobtracker-carousel.png', alt: 'Job Tracker', fit: 'fill' },
]

export function DashboardCarousel() {
  const [activeSlide, setActiveSlide] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % carouselImages.length)
    }, 4500)

    return () => window.clearInterval(timer)
  }, [])

  return (
    <section className={styles.promoBanner} aria-label="Preview fitur GasKarir">
      <div
        className={styles.carouselTrack}
        style={{ transform: `translateX(-${activeSlide * 100}%)` }}
      >
        {carouselImages.map((image, index) => (
          <div className={styles.carouselSlide} key={image.alt}>
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="(max-width: 760px) calc(100vw - 36px), 920px"
              priority={index === 0}
              className={image.fit === 'fill' ? styles.carouselImageFill : undefined}
            />
          </div>
        ))}
      </div>
      <div className={styles.carouselDots} aria-label="Pilih slide carousel">
        {carouselImages.map((image, index) => (
          <button
            type="button"
            key={`${image.alt}-dot`}
            className={activeSlide === index ? styles.carouselDotActive : styles.carouselDot}
            aria-label={`Tampilkan slide ${index + 1}`}
            aria-current={activeSlide === index ? 'true' : undefined}
            onClick={() => setActiveSlide(index)}
          />
        ))}
      </div>
    </section>
  )
}

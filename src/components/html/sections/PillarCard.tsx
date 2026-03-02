// PillarCard — single pillar section panel with scroll-triggered reveal animation
// and hover micro-interaction.
//
// Reveal mechanism: IntersectionObserver at threshold 0.25 fires a GSAP timeline
// that staggers opacity + translateY from pre-hidden state to visible.
// IntersectionObserver is used (not GSAP ScrollTrigger) to keep the trigger
// viewport-relative and independent of the smooth-scroll library's virtual scroll position.

import { useEffect, useRef } from 'react'
import gsap from 'gsap'

export interface PillarCardProps {
  id: string
  label: string
  title: string            // May contain '\n' — rendered as <br />
  body: string
  accentClass?: string     // Optional per-section CSS modifier class
}

export function PillarCard({ id, label, title, body, accentClass }: PillarCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const hasRevealed = useRef(false)

  useEffect(() => {
    const el = cardRef.current
    if (!el) return

    // Respect prefers-reduced-motion — CSS already makes elements fully visible
    // in the reduced-motion media query, so skip the GSAP timeline entirely.
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const targets = el.querySelectorAll(
      '.pillar-card__rule, .pillar-card__label, .pillar-card__title, .pillar-card__body'
    )

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasRevealed.current) {
          hasRevealed.current = true
          observer.disconnect()

          // Staggered reveal: rule → label → title → body
          // Cinematic cadence: slow fade + upward drift, not instant pop
          gsap.to(targets, {
            opacity: 1,
            y: 0,
            duration: 1.1,
            ease: 'power3.out',
            stagger: 0.18,
          })
        }
      },
      { threshold: 0.25 }
    )

    observer.observe(el)

    return () => observer.disconnect()
  }, [])

  // Render title lines — split on literal '\n' to produce <br /> separators
  const titleLines = title.split('\n')

  return (
    <section
      id={`section-${id}`}
      className={`section-panel section-panel--pillar${accentClass ? ` ${accentClass}` : ''}`}
    >
      <div ref={cardRef} className="pillar-card">
        <span className="pillar-card__rule" />
        <span className="pillar-card__label">{label}</span>
        <h2 className="pillar-card__title">
          {titleLines.map((line, i) => (
            <span key={i}>{line}{i < titleLines.length - 1 && <br />}</span>
          ))}
        </h2>
        <p className="pillar-card__body">{body}</p>
      </div>
    </section>
  )
}

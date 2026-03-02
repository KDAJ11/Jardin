// SectionOverlay — renders all five section HTML panels in scroll order,
// followed by the waitlist form section.
// Each panel occupies min-height: 100vh in the normal document flow,
// sitting above the fixed 3D canvas on z-index: 1 (inherited from App.tsx wrapper).
//
// Section copy: aspirational, quiet confidence — matching the tone established
// in MobileCssScene.tsx (Phase 2) and the broader Jardin brand voice.

import { HeroOverlay } from './HeroOverlay'
import { PillarCard } from './PillarCard'
import { WaitlistForm } from '../WaitlistForm'

const PILLAR_SECTIONS = [
  {
    id: 'restaurant',
    label: 'Restaurant',
    title: 'The Garden\nTable',
    body: 'A dining room open to the canopy. Seasonal menus shaped by land and sea — prepared with the care of a private kitchen.',
  },
  {
    id: 'spa',
    label: 'Spa & Wellness',
    title: 'Still',
    body: 'A sanctuary without noise. Treatments drawn from ancient ritual, delivered with modern precision. Time, here, moves differently.',
  },
  {
    id: 'events',
    label: 'Event Centre',
    title: 'Gather\nin Style',
    body: 'Intimate dinners. Private launches. Milestone moments. A space that holds the weight of any occasion without showing the effort.',
    accentClass: 'section-panel--events-gold',
  },
  {
    id: 'rooftop',
    label: 'Rooftop',
    title: 'Above\nthe City',
    body: 'Lagos from elevation. The bar opens at dusk. The view has always been there — Jardin simply named the address.',
  },
] as const

export function SectionOverlay() {
  return (
    <>
      <HeroOverlay />
      {PILLAR_SECTIONS.map((section) => (
        <PillarCard key={section.id} {...section} />
      ))}
      {/* Waitlist section — id is the scroll target for FloatingCTA */}
      <section id="section-waitlist">
        <WaitlistForm />
      </section>
    </>
  )
}

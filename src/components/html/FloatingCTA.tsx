// FloatingCTA — persistent "Join the List" button visible at all scroll positions.
//
// Position: fixed, bottom-right, z-index: 50.
// z-index architecture:
//   canvas:       z-index 0   (behind everything)
//   HTML overlay: z-index 1   (normal content)
//   FloatingCTA:  z-index 50  (above both)
//   CustomCursor: z-index 9999
//   Preloader:    z-index 10000
//
// On click: smooth-scrolls to #section-waitlist.
// If the element is not yet in the DOM (pre-wiring), gracefully does nothing.
//
// Entrance: fades in after 3s (CSS animation in floating.css) — after preloader exits.

export function FloatingCTA() {
  function handleClick() {
    const target = document.getElementById('section-waitlist')
    if (target) {
      // Lenis intercepts scrollIntoView natively — no manual Lenis API call needed.
      // See: https://github.com/darkroomengineering/lenis#scrollintoview
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="floating-cta" aria-label="Join the waitlist">
      <button
        className="floating-cta__btn"
        onClick={handleClick}
        type="button"
      >
        Join the List
      </button>
    </div>
  )
}

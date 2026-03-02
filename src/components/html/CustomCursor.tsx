import { useEffect, useRef } from 'react'

// CustomCursor — desktop-only branded cursor replacement.
// Hidden on touch/coarse-pointer devices — OS cursor appears normally there.
// Uses refs for DOM manipulation; zero React state updates on mousemove (no re-renders).
//
// CSS classes (defined in src/styles/globals.css, pointer: fine media query):
//   .cursor-ring          — 16px ivory ring at 60% opacity, mix-blend-mode: difference
//   .cursor-ring.is-hovering — expands to 40px, gold border, 100% opacity
//   .cursor-ring.is-clicking — compresses to 10px for 100ms
//   .cursor-dot           — 4px gold filled dot
//
// Hover detection: tagName check + closest() covers all interactive elements.
// data-cursor-hover attribute allows any element to trigger the hover expand state.
export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // No-op on touch devices — OS cursor remains visible and functional
    if (window.matchMedia('(pointer: coarse)').matches) return

    const ring = ringRef.current
    const dot = dotRef.current
    if (!ring || !dot) return

    // Track mouse position — update refs directly, NOT React state.
    // Offset centers the 40px hover-state ring on the cursor.
    // At default 16px, the center offset is 20px (2px visual displacement — imperceptible).
    const onMouseMove = (e: MouseEvent) => {
      ring.style.transform = `translate(${e.clientX - 20}px, ${e.clientY - 20}px)`
      dot.style.transform = `translate(${e.clientX - 2}px, ${e.clientY - 2}px)`
    }

    // Hover expand — interactive elements trigger ring to 40px gold border state
    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (
        target.tagName === 'A' ||
        target.tagName === 'BUTTON' ||
        target.closest('a') ||
        target.closest('button') ||
        target.dataset.cursorHover !== undefined
      ) {
        ring.classList.add('is-hovering')
        dot.style.opacity = '0'
      }
    }

    const onMouseOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (
        target.tagName === 'A' ||
        target.tagName === 'BUTTON' ||
        target.closest('a') ||
        target.closest('button') ||
        target.dataset.cursorHover !== undefined
      ) {
        ring.classList.remove('is-hovering')
        dot.style.opacity = '1'
      }
    }

    // Click compress — ring shrinks to 10px for 100ms, returns to current state
    const onMouseDown = () => {
      ring.classList.add('is-clicking')
    }
    const onMouseUp = () => {
      setTimeout(() => ring.classList.remove('is-clicking'), 100)
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true })
    document.addEventListener('mouseover', onMouseOver, { passive: true })
    document.addEventListener('mouseout', onMouseOut, { passive: true })
    window.addEventListener('mousedown', onMouseDown, { passive: true })
    window.addEventListener('mouseup', onMouseUp, { passive: true })

    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseover', onMouseOver)
      document.removeEventListener('mouseout', onMouseOut)
      window.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mouseup', onMouseUp)
    }
  }, [])

  return (
    <>
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  )
}

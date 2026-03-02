import { create } from 'zustand'

interface ScrollState {
  scrollProgress: number  // 0.0 to 1.0
  scrollY: number         // raw pixels
  isScrolling: boolean
  setScroll: (y: number, progress: number) => void
}

// Write via getState() in useFrame — never subscribe in useFrame (causes re-renders)
export const useScrollStore = create<ScrollState>()((set) => ({
  scrollProgress: 0,
  scrollY: 0,
  isScrolling: false,
  setScroll: (y, progress) => set({ scrollY: y, scrollProgress: progress }),
}))

import { create } from 'zustand'

export type ExperienceTier = 'full' | 'reduced' | 'static'

interface ExperienceState {
  tier: ExperienceTier
  setTier: (tier: ExperienceTier) => void
}

// Zustand v5: must use curried create<T>()() — NOT create<T>()
export const useExperienceStore = create<ExperienceState>()((set) => ({
  tier: 'static', // conservative default — overwritten before first render in main.tsx
  setTier: (tier) => set({ tier }),
}))

// Convenience hook for components
export function useExperienceTier(): ExperienceTier {
  return useExperienceStore((s) => s.tier)
}

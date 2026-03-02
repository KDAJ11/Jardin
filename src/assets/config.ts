export const ASSETS = {
  hero:       { placeholder: '/placeholders/hero.jpg',       aspectRatio: '16/9' },
  restaurant: { placeholder: '/placeholders/restaurant.jpg', aspectRatio: '4/3'  },
  spa:        { placeholder: '/placeholders/spa.jpg',        aspectRatio: '4/3'  },
  events:     { placeholder: '/placeholders/events.jpg',     aspectRatio: '4/3'  },
  rooftop:    { placeholder: '/placeholders/rooftop.jpg',    aspectRatio: '16/9' },
} as const

export type AssetKey = keyof typeof ASSETS

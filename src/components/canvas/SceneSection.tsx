// SceneSection — configuration data for the 5 named scene sections.
//
// SECTION_CONFIGS is the single source of truth for:
//   - Z positions (imported by CameraRig tuning reference)
//   - Light colors (imported by SceneLighting)
//   - Scroll progress ranges (imported by SceneLighting)
//
// The wireframe SceneSections component was removed in Phase 3 —
// SectionMoments (SectionMoments.tsx) provides the real 3D content.

export interface SectionConfig {
  id: 'hero' | 'restaurant' | 'spa' | 'events' | 'rooftop'
  label: string
  z: number        // center Z position of the section volume
  lightColor: string   // hex — ambient light color for this section
  accentColor: string  // hex — directional light color for this section
  scrollStart: number  // scrollProgress at which this section begins (0.0–1.0)
  scrollEnd: number    // scrollProgress at which this section ends (0.0–1.0)
}

// Z positions align with CameraRig control point depths (slightly behind the waypoints —
// the camera approaches each section from in front before the section centre is reached):
//   scrollProgress 0.0  → camera Z ≈ +18  → Hero section centre at Z 15
//   scrollProgress 0.25 → camera Z ≈  +9  → Restaurant section centre at Z 6
//   scrollProgress 0.5  → camera Z ≈   0  → Spa section centre at Z -3
//   scrollProgress 0.75 → camera Z ≈  -9  → Events section centre at Z -10
//   scrollProgress 1.0  → camera Z ≈ -18  → Rooftop section centre at Z -16
export const SECTION_CONFIGS: SectionConfig[] = [
  {
    id: 'hero',
    label: 'Hero',
    z: 15,
    lightColor: '#0a0d0a',    // --color-void: near-black with green undertone
    accentColor: '#1c2e1e',   // --color-forest: rich forest green
    scrollStart: 0.0,
    scrollEnd: 0.2,
  },
  {
    id: 'restaurant',
    label: 'Restaurant',
    z: 6,
    lightColor: '#111811',    // --color-deep: dark surface
    accentColor: '#3d5c41',   // --color-sage: mid-tone green
    scrollStart: 0.2,
    scrollEnd: 0.45,
  },
  {
    id: 'spa',
    label: 'Spa',
    z: -3,
    lightColor: '#1c2e1e',    // --color-forest: rich green (warmer ambient)
    accentColor: '#f2ede4',   // --color-ivory: warm cream fill
    scrollStart: 0.45,
    scrollEnd: 0.65,
  },
  {
    id: 'events',
    label: 'Event Centre',
    z: -10,
    lightColor: '#111811',    // --color-deep: dark surface
    accentColor: '#c9a96e',   // --color-gold: warm muted gold accent
    scrollStart: 0.65,
    scrollEnd: 0.82,
  },
  {
    id: 'rooftop',
    label: 'Rooftop',
    z: -16,
    lightColor: '#0a0d0a',    // --color-void: near-black
    accentColor: '#9e9b94',   // --color-stone: warm grey
    scrollStart: 0.82,
    scrollEnd: 1.0,
  },
]


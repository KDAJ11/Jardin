// SectionMoments — four distinct procedural 3D compositions for the pillar sections.
//
// Replaces the Phase 2 wireframe box placeholders (SceneSections) with art-directed
// compositions that give each venue its own visual identity:
//   - Restaurant (z=6):  stacked sage/amber slabs — intimate dining architecture
//   - Spa (z=-3):        ivory sphere + torus rings — serene organic stillness
//   - Events (z=-10):    dark column + gold rotating crown — ceremony and grandeur
//   - Rooftop (z=-16):   stone deck + angular fins — elevation and open sky
//
// NOT mounted in SceneRoot yet — that happens in Plan 05 alongside removal of SceneSections.
// This file can be created safely in parallel with Plans 02 and 03 (Wave 2).

import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  BoxGeometry,
  TorusGeometry,
  SphereGeometry,
  EdgesGeometry,
  LineBasicMaterial,
  MeshStandardMaterial,
  Group,
} from 'three'
import { useScrollStore } from '../../store/scroll'
import { useReducedMotion } from '../../hooks/useReducedMotion'

// sectionPresence — returns 0.0 (section not in view) to 1.0 (fully centred in view).
// Peaks at the midpoint of the section's scroll range and falls off symmetrically.
function sectionPresence(progress: number, scrollStart: number, scrollEnd: number): number {
  const mid = (scrollStart + scrollEnd) / 2
  const half = (scrollEnd - scrollStart) / 2
  return Math.max(0, 1 - Math.abs(progress - mid) / half)
}

// ---------------------------------------------------------------------------
// RestaurantMoment — z=6, sage/amber, intimate architectural layering
//
// Three stacked rectangular slabs of decreasing width — cross-sections of a
// layered dining terrace. Warm sage base rising to a gold top surface.
// Slow continuous Y rotation reveals depth and shadow play.
// ---------------------------------------------------------------------------
function RestaurantMoment() {
  const reducedMotion = useReducedMotion()
  const geoA = useMemo(() => new BoxGeometry(3.2, 0.15, 2.0), [])
  const geoB = useMemo(() => new BoxGeometry(2.4, 0.15, 1.6), [])
  const geoC = useMemo(() => new BoxGeometry(1.6, 0.15, 1.2), [])
  useEffect(() => () => { geoA.dispose(); geoB.dispose(); geoC.dispose() }, [geoA, geoB, geoC])

  const matBase = useMemo(() => new MeshStandardMaterial({ color: '#3d5c41', roughness: 0.7, metalness: 0.1 }), [])
  const matMid  = useMemo(() => new MeshStandardMaterial({ color: '#4a6e4e', roughness: 0.6, metalness: 0.15 }), [])
  const matTop  = useMemo(() => new MeshStandardMaterial({ color: '#c9a96e', roughness: 0.5, metalness: 0.2 }), [])
  useEffect(() => () => { matBase.dispose(); matMid.dispose(); matTop.dispose() }, [matBase, matMid, matTop])

  const groupRef = useRef<Group>(null)

  useFrame(({ clock }) => {
    if (reducedMotion) return  // freeze all animation for accessibility
    const t = clock.getElapsedTime()
    const progress = useScrollStore.getState().scrollProgress
    const presence = sectionPresence(progress, 0.2, 0.45)
    if (!groupRef.current) return
    groupRef.current.rotation.y = t * 0.06
    groupRef.current.scale.setScalar(0.6 + 0.4 * presence)
  })

  return (
    <group ref={groupRef} position={[0, 0, 6]}>
      <mesh geometry={geoA} material={matBase} position={[0, -0.3, 0]} />
      <mesh geometry={geoB} material={matMid}  position={[0,  0.0, 0]} />
      <mesh geometry={geoC} material={matTop}  position={[0,  0.3, 0]} />
    </group>
  )
}

// ---------------------------------------------------------------------------
// SpaMoment — z=-3, ivory/pale green, organic serene forms
//
// A central sphere (contemplative, whole) encircled by 3 gossamer torus rings
// at varied tilt angles — like ripples in still water or floating meditation
// rings. Ivory dominant. Extremely slow rotation — almost imperceptible drift.
// ---------------------------------------------------------------------------
function SpaMoment() {
  const reducedMotion = useReducedMotion()
  const geoSphere = useMemo(() => new SphereGeometry(0.55, 24, 16), [])
  const geoRingA  = useMemo(() => new TorusGeometry(1.0, 0.025, 8, 48), [])
  const geoRingB  = useMemo(() => new TorusGeometry(1.3, 0.018, 8, 48), [])
  const geoRingC  = useMemo(() => new TorusGeometry(1.7, 0.012, 8, 48), [])
  useEffect(() => () => {
    geoSphere.dispose(); geoRingA.dispose(); geoRingB.dispose(); geoRingC.dispose()
  }, [geoSphere, geoRingA, geoRingB, geoRingC])

  const matSphere = useMemo(() => new MeshStandardMaterial({ color: '#f2ede4', roughness: 0.4, metalness: 0.05 }), [])
  const matRing   = useMemo(() => new MeshStandardMaterial({ color: '#c8deca', roughness: 0.6, metalness: 0.0, transparent: true, opacity: 0.65 }), [])
  useEffect(() => () => { matSphere.dispose(); matRing.dispose() }, [matSphere, matRing])

  const groupRef = useRef<Group>(null)

  useFrame(({ clock }) => {
    if (reducedMotion) return  // freeze all animation for accessibility
    const t = clock.getElapsedTime()
    const progress = useScrollStore.getState().scrollProgress
    const presence = sectionPresence(progress, 0.45, 0.65)
    if (!groupRef.current) return
    groupRef.current.rotation.y = t * 0.025        // very slow — almost imperceptible
    groupRef.current.rotation.x = Math.sin(t * 0.04) * 0.06
    groupRef.current.scale.setScalar(0.5 + 0.5 * presence)
  })

  return (
    <group ref={groupRef} position={[0, 0, -3]}>
      <mesh geometry={geoSphere} material={matSphere} />
      <mesh geometry={geoRingA} material={matRing} rotation={[Math.PI * 0.2,  0,              0]} />
      <mesh geometry={geoRingB} material={matRing} rotation={[Math.PI * 0.35, Math.PI * 0.1,  0]} />
      <mesh geometry={geoRingC} material={matRing} rotation={[Math.PI * 0.1,  Math.PI * 0.25, 0]} />
    </group>
  )
}

// ---------------------------------------------------------------------------
// EventsMoment — z=-10, gold accent, angular ceremony architecture
//
// A tall dark column (vertical authority) topped by a faceted gold crown
// (the signature centrepiece of a grand event). SphereGeometry at 4×2
// subdivision reads as an octahedron — a jewel on display. EdgesGeometry
// wraps it in a sharp gold wire overlay. The crown rotates independently
// on two axes — a slowly turning showpiece.
// ---------------------------------------------------------------------------
function EventsMoment() {
  const reducedMotion = useReducedMotion()
  const geoColumn = useMemo(() => new BoxGeometry(0.18, 2.4, 0.18), [])
  // SphereGeometry at 4 widthSegments × 2 heightSegments = octahedron-like facets
  const geoCrown  = useMemo(() => new SphereGeometry(0.45, 4, 2), [])
  // EdgesGeometry derived from geoCrown — must be disposed separately
  const geoEdges  = useMemo(() => new EdgesGeometry(geoCrown), [geoCrown])
  useEffect(() => () => {
    geoColumn.dispose(); geoCrown.dispose(); geoEdges.dispose()
  }, [geoColumn, geoCrown, geoEdges])

  const matColumn = useMemo(() => new MeshStandardMaterial({ color: '#4a3820', roughness: 0.7, metalness: 0.1 }), [])
  const matCrown  = useMemo(() => new MeshStandardMaterial({ color: '#c9a96e', roughness: 0.3, metalness: 0.4 }), [])
  const matEdges  = useMemo(() => new LineBasicMaterial({ color: '#e8c88e', transparent: true, opacity: 0.6 }), [])
  useEffect(() => () => { matColumn.dispose(); matCrown.dispose(); matEdges.dispose() }, [matColumn, matCrown, matEdges])

  const crownRef = useRef<Group>(null)
  const groupRef = useRef<Group>(null)

  useFrame(({ clock }) => {
    if (reducedMotion) return  // freeze all animation for accessibility
    const t = clock.getElapsedTime()
    const progress = useScrollStore.getState().scrollProgress
    const presence = sectionPresence(progress, 0.65, 0.82)
    if (!groupRef.current || !crownRef.current) return
    crownRef.current.rotation.y = t * 0.12   // crown rotates independently
    crownRef.current.rotation.z = t * 0.04
    groupRef.current.scale.setScalar(0.5 + 0.5 * presence)
  })

  return (
    <group ref={groupRef} position={[0, -0.3, -10]}>
      <mesh geometry={geoColumn} material={matColumn} position={[0, 0, 0]} />
      <group ref={crownRef} position={[0, 1.6, 0]}>
        <mesh geometry={geoCrown} material={matCrown} />
        <lineSegments geometry={geoEdges}>
          <primitive object={matEdges} attach="material" />
        </lineSegments>
      </group>
    </group>
  )
}

// ---------------------------------------------------------------------------
// RooftopMoment — z=-16, stone grey, open minimal composition
//
// A single wide, thin horizontal slab (the roof deck — city below, open sky
// above) with two slim vertical fins rising at slight angles. The fewest
// polygons of all four sections — deliberate restraint that communicates
// elevation and openness. Stone grey with warm undertone.
// ---------------------------------------------------------------------------
function RooftopMoment() {
  const reducedMotion = useReducedMotion()
  const geoDeck = useMemo(() => new BoxGeometry(4.0, 0.08, 2.5), [])
  const geoFinA = useMemo(() => new BoxGeometry(0.06, 1.4, 0.8), [])
  const geoFinB = useMemo(() => new BoxGeometry(0.06, 0.9, 0.6), [])
  useEffect(() => () => { geoDeck.dispose(); geoFinA.dispose(); geoFinB.dispose() }, [geoDeck, geoFinA, geoFinB])

  const matDeck = useMemo(() => new MeshStandardMaterial({ color: '#9e9b94', roughness: 0.85, metalness: 0.05 }), [])
  const matFin  = useMemo(() => new MeshStandardMaterial({ color: '#7a7873', roughness: 0.9,  metalness: 0.0  }), [])
  useEffect(() => () => { matDeck.dispose(); matFin.dispose() }, [matDeck, matFin])

  const groupRef = useRef<Group>(null)

  useFrame(({ clock }) => {
    if (reducedMotion) return  // freeze all animation for accessibility
    const t = clock.getElapsedTime()
    const progress = useScrollStore.getState().scrollProgress
    const presence = sectionPresence(progress, 0.82, 1.0)
    if (!groupRef.current) return
    // Very slow Y rotation — the city panorama turning beneath the rooftop
    groupRef.current.rotation.y = t * 0.03
    groupRef.current.scale.setScalar(0.55 + 0.45 * presence)
  })

  return (
    <group ref={groupRef} position={[0, 0, -16]}>
      <mesh geometry={geoDeck} material={matDeck} position={[0, 0, 0]} />
      <mesh geometry={geoFinA} material={matFin} position={[-1.2, 0.75, 0]} rotation={[0, 0,  0.15]} />
      <mesh geometry={geoFinB} material={matFin} position={[ 1.0, 0.5,  0]} rotation={[0, 0, -0.1]}  />
    </group>
  )
}

// ---------------------------------------------------------------------------
// SectionMoments — aggregate export
//
// Mounts all four pillar section compositions. Not yet connected to SceneRoot —
// that integration (and removal of SceneSections wireframes) happens in Plan 05.
// ---------------------------------------------------------------------------
export function SectionMoments() {
  return (
    <>
      <RestaurantMoment />
      <SpaMoment />
      <EventsMoment />
      <RooftopMoment />
    </>
  )
}

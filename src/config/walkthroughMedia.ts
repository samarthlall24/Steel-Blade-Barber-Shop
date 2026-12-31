import { type LegalModalId } from '../data/barbershop';

/**
 * OPTIONAL VIDEO OVERRIDE HOOK:
 * To swap the entire keyframe sequence for a single one-take MP4/WebM drone walkthrough video,
 * place your video file inside /public/assets/ and set this path (e.g. '/assets/walkthrough.mp4').
 * Leave `null` to run the silky high-resolution HTML5 Canvas keyframe sequence.
 */
export const OPTIONAL_WALKTHROUGH_VIDEO_URL: string | null = null;

export type WalkthroughStopId =
  | 'exterior'
  | 'barber-floor'
  | 'waiting'
  | 'walkway'
  | 'wash-area'
  | 'chair-pov';

export interface WalkthroughStop {
  id: WalkthroughStopId;
  index: string;
  label: string;
  title: string;
  subtitle: string;
  jumpProgress: number;
  range: [number, number];
}

export interface WalkthroughKeyframe {
  id: string;
  /** Primary high-res upscaled WebP image URL (desktop/tablet 1920px wide) */
  src: string;
  /** Lightweight high-res WebP image URL (phones 1440px wide) */
  mobileSrc?: string;
  /** Optional matching bright-daylight frame for live time-of-day blending */
  daySrc?: string;
  /** Optional lightweight bright-daylight frame for phones */
  mobileDaySrc?: string;
  /** Safe fallback image pointing directly to original attached asset */
  fallbackSrc?: string;
  alt: string;
  /** Normalized scroll span [start, end] where this scene owns primary focus */
  range: [number, number];
  /** Smooth FPV drone camera motion (scale & pan offsets in fraction of frame dimensions) */
  scaleFrom: number;
  scaleTo: number;
  panXFrom: number;
  panXTo: number;
  panYFrom: number;
  panYTo: number;
  /** Focal anchor (0..1) keeping key subjects centered across aspect ratios */
  anchorX: number;
  anchorY: number;
  /** Crossfade half-width around cut points for silky transitions (never hard cuts) */
  fadeOverlap: number;
}

/**
 * Kept in sync with the 6 continuous FPV scenes (no 3D floor plan cutaway,
 * no visible nav labels rendered in the UI).
 */
export const WALKTHROUGH_STOPS: WalkthroughStop[] = [
  {
    id: 'exterior',
    index: '01',
    label: 'Exterior',
    title: 'Unit 167 B',
    subtitle: 'Step through our right-side glass door into our Downtown Livermore studio.',
    jumpProgress: 0.0,
    range: [0.0, 0.18],
  },
  {
    id: 'barber-floor',
    index: '02',
    label: 'Floor',
    title: 'Main Cutting Floor',
    subtitle: 'Our main cutting floor — six LED-mirror stations where we take our time on every fade, cut, and beard.',
    jumpProgress: 0.27,
    range: [0.18, 0.36],
  },
  {
    id: 'waiting',
    index: '03',
    label: 'Lounge',
    title: 'Waiting Area',
    subtitle: 'Our comfortable waiting area — kick back on the leather couch or bench while we get your chair ready.',
    jumpProgress: 0.45,
    range: [0.36, 0.54],
  },
  {
    id: 'walkway',
    index: '04',
    label: 'Walkway',
    title: 'Open Walkway',
    subtitle: 'Walk straight down our open aisle past the TV wall as we head back toward the wash suite.',
    jumpProgress: 0.62,
    range: [0.54, 0.69],
  },
  {
    id: 'wash-area',
    index: '05',
    label: 'Wash',
    title: 'Wash Area',
    subtitle: 'Our wash station — twin shampoo chairs for a warm rinse and relaxing finish beside our Livermore mural.',
    jumpProgress: 0.77,
    range: [0.69, 0.85],
  },
  {
    id: 'chair-pov',
    index: '06',
    label: 'Chair',
    title: 'Barber Chair POV',
    subtitle: 'Your view from the chair — where we talk through your style, dial in every detail, and finish you off sharp.',
    jumpProgress: 1.0,
    range: [0.85, 1.01],
  },
];

/**
 * 6 continuous high-resolution photorealistic FPV keyframes strictly matching
 * the real Steel Blade Barbershop (Unit 167 B) photographs — NO 3D cutaway / floor plan.
 * Sequence: Exterior → Main Barber Floor → Waiting Lounge → TV Wall Walkway → Wash Area → Chair POV.
 */
export const WALKTHROUGH_KEYFRAMES: WalkthroughKeyframe[] = [
  {
    id: 'kf-exterior',
    src: '/assets/opt/cover-twilight.webp',
    mobileSrc: '/assets/opt/cover-twilight-m.webp',
    daySrc: '/assets/opt/cover-day.webp',
    mobileDaySrc: '/assets/opt/cover-day-m.webp',
    fallbackSrc: '/assets/opt/cover-twilight-m.webp',
    alt: 'Steel Blade Barbershop Unit 167 B storefront pushing toward the right-side glass entrance door',
    range: [0.0, 0.18],
    scaleFrom: 1.0,
    scaleTo: 1.42,
    panXFrom: 0.0,
    panXTo: -0.095,
    panYFrom: 0.0,
    panYTo: 0.036,
    anchorX: 0.5,
    anchorY: 0.14,
    fadeOverlap: 0.065,
  },
  {
    id: 'kf-floor',
    src: '/assets/opt/floor.webp',
    mobileSrc: '/assets/opt/floor-m.webp',
    fallbackSrc: '/assets/opt/floor-m.webp',
    alt: 'Inside Steel Blade Barbershop looking front-to-back across 6 LED-mirror stations, clean flush rectangular LED ceiling panel lights, Steel Blade glitch logo TV with matching mirror reflections, and open left walkway',
    range: [0.18, 0.36],
    scaleFrom: 1.02,
    scaleTo: 1.24,
    panXFrom: 0.0,
    panXTo: 0.015,
    panYFrom: 0.01,
    panYTo: -0.01,
    anchorX: 0.5,
    anchorY: 0.52,
    fadeOverlap: 0.065,
  },
  {
    id: 'kf-waiting',
    src: '/assets/opt/waiting.webp',
    mobileSrc: '/assets/opt/waiting-m.webp',
    fallbackSrc: '/assets/aistudio/image_b01d5acc.png',
    alt: 'Front-left waiting lounge with brown leather sofa, black cushioned bench, and live-edge wood coffee tables',
    range: [0.36, 0.54],
    scaleFrom: 1.04,
    scaleTo: 1.19,
    panXFrom: -0.024,
    panXTo: 0.02,
    panYFrom: 0.01,
    panYTo: -0.012,
    anchorX: 0.5,
    anchorY: 0.56,
    fadeOverlap: 0.065,
  },
  {
    id: 'kf-walkway',
    src: '/assets/opt/walkway.webp',
    mobileSrc: '/assets/opt/walkway-m.webp',
    fallbackSrc: '/assets/opt/walkway-m.webp',
    alt: 'Open left-side walkway gliding straight past the half-width TV wall displaying the Steel Blade glitch logo into the dark walnut wash area',
    range: [0.54, 0.69],
    scaleFrom: 1.02,
    scaleTo: 1.22,
    panXFrom: -0.014,
    panXTo: 0.026,
    panYFrom: 0.008,
    panYTo: -0.01,
    anchorX: 0.44,
    anchorY: 0.52,
    fadeOverlap: 0.065,
  },
  {
    id: 'kf-wash',
    src: '/assets/opt/wash.webp',
    mobileSrc: '/assets/opt/wash-m.webp',
    fallbackSrc: '/assets/aistudio/image_89ec4d1e.png',
    alt: 'Dark walnut-floor back wash area with black-and-white mural wall, twin shampoo chairs, and white restroom door',
    range: [0.69, 0.85],
    scaleFrom: 1.02,
    scaleTo: 1.16,
    panXFrom: 0.012,
    panXTo: -0.012,
    panYFrom: 0.012,
    panYTo: -0.01,
    anchorX: 0.5,
    anchorY: 0.52,
    fadeOverlap: 0.065,
  },
  {
    id: 'kf-chair-pov',
    src: '/assets/opt/chair-pov.webp',
    mobileSrc: '/assets/opt/chair-pov-m.webp',
    fallbackSrc: '/assets/opt/chair-pov-m.webp',
    alt: 'Seated barber chair POV looking straight at the matte-black rolling tool-chest workstation and glowing white LED mirror',
    range: [0.85, 1.0],
    scaleFrom: 1.07,
    scaleTo: 1.01,
    panXFrom: -0.008,
    panXTo: 0.0,
    panYFrom: 0.012,
    panYTo: 0.0,
    anchorX: 0.5,
    anchorY: 0.54,
    fadeOverlap: 0.065,
  },
];

export type DrawerSectionId = 'meet' | 'services' | 'gift-cards' | 'info' | null;
export type { LegalModalId };

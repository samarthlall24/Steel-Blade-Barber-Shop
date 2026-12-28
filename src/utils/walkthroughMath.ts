import {
  WALKTHROUGH_STOPS,
  type WalkthroughKeyframe,
} from '../config/walkthroughMedia';

export interface FrameBlendState {
  id: string;
  opacity: number;
  scale: number;
  panX: number;
  panY: number;
  /** Subtle warm/cool vignette tint strength 0..1 */
  localProgress: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1));
  return t * t * (3 - 2 * t);
}

/**
 * Computes silky C1-continuous crossfade opacity, Ken Burns scale, and pan offsets
 * for every photorealistic keyframe at normalized scroll progress [0, 1].
 */
export function computeFrameBlendStates(
  rawProgress: number,
  keyframes: WalkthroughKeyframe[]
): FrameBlendState[] {
  const p = clamp01(rawProgress);
  const lastIdx = keyframes.length - 1;

  return keyframes.map((kf, idx) => {
    const [start, end] = kf.range;
    const pad = kf.fadeOverlap;

    let opacity = 0;
    if (idx === 0) {
      opacity = p <= end - pad ? 1 : 1 - smoothstep(end - pad, end + pad, p);
    } else if (idx === lastIdx) {
      opacity = p >= start + pad ? 1 : smoothstep(start - pad, start + pad, p);
    } else {
      const fadeIn = smoothstep(start - pad, start + pad, p);
      const fadeOut = 1 - smoothstep(end - pad, end + pad, p);
      opacity = Math.min(fadeIn, fadeOut);
    }

    const motionStart = Math.max(0, start - pad);
    const motionEnd = Math.min(1, end + pad);
    const localProgress = clamp01((p - motionStart) / (motionEnd - motionStart || 1));
    const eased = localProgress * 0.65 + smoothstep(0, 1, localProgress) * 0.35;

    return {
      id: kf.id,
      opacity: clamp01(opacity),
      scale: kf.scaleFrom + (kf.scaleTo - kf.scaleFrom) * eased,
      panX: kf.panXFrom + (kf.panXTo - kf.panXFrom) * eased,
      panY: kf.panYFrom + (kf.panYTo - kf.panYFrom) * eased,
      localProgress,
    };
  });
}

export function getActiveWalkthroughStopIndex(rawProgress: number): number {
  const p = clamp01(rawProgress);
  for (let i = 0; i < WALKTHROUGH_STOPS.length; i++) {
    const [start, end] = WALKTHROUGH_STOPS[i].range;
    if (p >= start && p < end) return i;
  }
  return WALKTHROUGH_STOPS.length - 1;
}

export function getOpeningHeroOpacity(rawProgress: number): number {
  return 1 - smoothstep(0.025, 0.11, clamp01(rawProgress));
}

export function getChairBookingOpacity(rawProgress: number): number {
  return smoothstep(0.875, 0.945, clamp01(rawProgress));
}

/**
 * When scroll settles inside a crossfade overlap between two walkthrough slides,
 * returns the clean anchor progress to seamlessly glide/bounce forward or backward
 * so the user never gets stuck half-faded between two scenes.
 * Returns `null` when already cleanly resting on a single slide (zero overlap).
 */
export function computeSettleTargetProgress(
  rawProgress: number,
  direction: -1 | 0 | 1,
  keyframes: WalkthroughKeyframe[],
  anchors: number[] = WALKTHROUGH_STOPS.map((s) => s.jumpProgress)
): number | null {
  const p = clamp01(rawProgress);
  if (keyframes.length < 2 || anchors.length < 2) return null;

  const states = computeFrameBlendStates(p, keyframes);
  const sorted = [...states].sort((a, b) => b.opacity - a.opacity);
  const dominant = sorted[0];
  const secondary = sorted[1];

  // Already resting cleanly on a single full-opacity slide — no bounce needed.
  if (dominant.opacity >= 0.965 && (!secondary || secondary.opacity <= 0.035)) {
    return null;
  }

  // Find bracketing settle anchors [prev, next] around current progress p.
  let prev = anchors[0];
  let next = anchors[anchors.length - 1];
  for (let i = 0; i < anchors.length - 1; i++) {
    const a = anchors[i];
    const b = anchors[i + 1];
    if (p >= a && p <= b) {
      prev = a;
      next = b;
      break;
    }
  }

  const span = next - prev;
  if (span <= 0.0001) return null;
  const t = clamp01((p - prev) / span);

  // Subtle directional hysteresis: scrolling slightly forward finishes forward;
  // pulling back returns cleanly to the previous slide; neutral picks closer anchor.
  const threshold = direction > 0 ? 0.32 : direction < 0 ? 0.68 : 0.5;
  const target = t >= threshold ? next : prev;

  return Math.abs(target - p) < 0.004 ? null : target;
}

/**
 * Computes cover-fit draw rect on an HTML5 canvas with anchor biasing, zoom, and pan.
 */
export function computeCoverDrawRect(
  canvasW: number,
  canvasH: number,
  imgW: number,
  imgH: number,
  scale: number,
  panX: number,
  panY: number,
  anchorX: number,
  anchorY: number
): { dx: number; dy: number; dw: number; dh: number } {
  const canvasRatio = canvasW / Math.max(1, canvasH);
  const imgRatio = imgW / Math.max(1, imgH);

  let baseW: number;
  let baseH: number;
  if (canvasRatio > imgRatio) {
    baseW = canvasW;
    baseH = canvasW / imgRatio;
  } else {
    baseH = canvasH;
    baseW = canvasH * imgRatio;
  }

  const dw = baseW * scale;
  const dh = baseH * scale;
  const dx = (canvasW - dw) * anchorX + panX * canvasW;
  const dy = (canvasH - dh) * anchorY + panY * canvasH;
  return { dx, dy, dw, dh };
}

/**
 * Computes a crisp full-width (contain-fit) draw rect centered at `verticalCenterRatio`
 * so wide landscape interior shots show every key subject on portrait phones
 * (all 6 chairs, full TV wall, couch + bench, mural + twin wash chairs) without cropping.
 */
export function computeContainFrameRect(
  canvasW: number,
  canvasH: number,
  imgW: number,
  imgH: number,
  scale: number = 1,
  horizontalPadPx: number = 0,
  verticalCenterRatio: number = 0.46
): { dx: number; dy: number; dw: number; dh: number } {
  const availW = Math.max(1, canvasW - horizontalPadPx * 2);
  const availH = Math.max(1, canvasH * 0.72);
  const imgRatio = imgW / Math.max(1, imgH);

  let baseW = availW;
  let baseH = baseW / imgRatio;
  if (baseH > availH) {
    baseH = availH;
    baseW = baseH * imgRatio;
  }

  const dw = baseW * scale;
  const dh = baseH * scale;
  const dx = (canvasW - dw) * 0.5;
  const dy = canvasH * verticalCenterRatio - dh * 0.5;
  return { dx, dy, dw, dh };
}


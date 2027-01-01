import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ChevronDown } from 'lucide-react';
import { ASSETS } from '../data/barbershop';
import {
  OPTIONAL_WALKTHROUGH_VIDEO_URL,
  WALKTHROUGH_KEYFRAMES,
  WALKTHROUGH_STOPS,
} from '../config/walkthroughMedia';
import {
  computeCoverDrawRect,
  computeFrameBlendStates,
  computeSettleTargetProgress,
  getChairBookingOpacity,
  getOpeningHeroOpacity,
} from '../utils/walkthroughMath';
import {
  fetchLivermoreWeather,
  getFallbackLivermoreWeather,
  type LivermoreWeatherState,
} from '../utils/livermoreWeather';

gsap.registerPlugin(ScrollTrigger);

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  width: number;
  alpha: number;
}

function createRainDrops(count: number): RainDrop[] {
  const drops: RainDrop[] = [];
  for (let i = 0; i < count; i++) {
    const depth = (i * 0.61803398875) % 1;
    drops.push({
      x: ((i * 73.13) % 100) / 100,
      y: ((i * 37.91) % 100) / 100,
      len: 16 + depth * 32,
      speed: 0.78 + depth * 0.98,
      width: 1.0 + depth * 0.95,
      alpha: 0.28 + depth * 0.38,
    });
  }
  return drops;
}

interface PhotorealisticWalkthroughProps {
  onScrollToBarbers: () => void;
  onSettleScrollTo?: (top: number) => void;
}

/**
 * Pure, chrome-free continuous FPV drone-style scroll walkthrough.
 * Zero nav bar, zero zone/section labels, zero 3D floor plan cutaway.
 * Smoothly blends 6 high-resolution real-shop scenes:
 * Exterior (with live Livermore weather & time of day) -> Main Floor ->
 * Waiting Lounge -> TV Wall Walkway -> Wash Area -> Chair POV.
 */
export function PhotorealisticWalkthrough({
  onScrollToBarbers,
  onSettleScrollTo,
}: PhotorealisticWalkthroughProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const imagesRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const dayImagesRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const weatherRef = useRef<LivermoreWeatherState>(getFallbackLivermoreWeather());
  const rainDropsRef = useRef<RainDrop[]>(createRainDrops(132));
  const weatherClockRef = useRef(0);
  const lastFrameTimeRef = useRef(0);

  const progressRef = useRef(0);
  const lastProgressRef = useRef(0);
  const scrollDirRef = useRef<-1 | 0 | 1>(0);
  const settleTimerRef = useRef<number | null>(null);
  const settleCooldownRef = useRef<number | null>(null);
  const isAutoSettlingRef = useRef(false);
  const settleCallbackRef = useRef(onSettleScrollTo);
  settleCallbackRef.current = onSettleScrollTo;
  const targetParallaxRef = useRef({ x: 0, y: 0 });
  const currentParallaxRef = useRef({ x: 0, y: 0 });
  const rafDrawRef = useRef<number | null>(null);
  const isReducedMotionRef = useRef(false);

  const [progress, setProgress] = useState(0);
  const [loadedCount, setLoadedCount] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  const useVideo = Boolean(OPTIONAL_WALKTHROUGH_VIDEO_URL) && !videoFailed;
  const heroOpacity = getOpeningHeroOpacity(progress);
  const chairOpacity = getChairBookingOpacity(progress);
  const frameBlends = computeFrameBlendStates(progress, WALKTHROUGH_KEYFRAMES);

  const renderCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = canvas.clientWidth || window.innerWidth;
    const ch = canvas.clientHeight || window.innerHeight;
    const targetW = Math.round(cw * dpr);
    const targetH = Math.round(ch * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#0E1014';
    ctx.fillRect(0, 0, cw, ch);

    const p = progressRef.current;
    const isPortrait = cw / Math.max(1, ch) < 0.92;
    const blendStates = computeFrameBlendStates(p, WALKTHROUGH_KEYFRAMES);
    const chairFactor = getChairBookingOpacity(p);
    const weather = weatherRef.current;
    const wTime = weatherClockRef.current;

    // Subtle continuous mouse-move depth parallax across the POV stage
    const parMult = isReducedMotionRef.current ? 0 : 0.008 + 0.014 * chairFactor;
    const px = currentParallaxRef.current.x * parMult;
    const py = currentParallaxRef.current.y * (parMult * 0.72);

    let drewAny = false;

    for (let i = 0; i < WALKTHROUGH_KEYFRAMES.length; i++) {
      const kf = WALKTHROUGH_KEYFRAMES[i];
      const state = blendStates[i];
      if (state.opacity <= 0.004) continue;

      const img = imagesRef.current.get(kf.id);
      if (!img || !img.complete || img.naturalWidth === 0) continue;

      // Full-bleed cover render using native 9:16 images on portrait phones and 16:9 on desktop
      const isNarrowPhone = isPortrait && cw < 640;
      const mobileGentleScale = isPortrait
        ? kf.id === 'kf-exterior'
          ? isNarrowPhone
            ? Math.min(1.21 + Math.max(0, state.scale - 1.3) * 0.32, 1.31)
            : Math.min(1.26 + Math.max(0, state.scale - 1.3) * 0.32, 1.36)
          : Math.min(state.scale, kf.id === 'kf-walkway' ? 1.04 : 1.09)
        : state.scale;
      const safeScale =
        kf.id === 'kf-exterior'
          ? Math.max(mobileGentleScale, isPortrait ? (isNarrowPhone ? 1.21 : 1.26) : 1.3)
          : Math.max(mobileGentleScale, 1.025);
      const effAnchorX =
        isPortrait && kf.id === 'kf-walkway'
          ? 0.42
          : isPortrait && kf.id === 'kf-exterior'
            ? 0.5
            : kf.anchorX;
      const effAnchorY =
        isPortrait && kf.id === 'kf-exterior'
          ? 0.48
          : kf.anchorY;
      const effPanX = isPortrait ? state.panX * 0.25 + px : state.panX + px;
      const effPanY = isPortrait ? state.panY * 0.35 + py : state.panY + py;

      const rect = computeCoverDrawRect(
        cw,
        ch,
        img.naturalWidth,
        img.naturalHeight,
        safeScale,
        effPanX,
        effPanY,
        effAnchorX,
        effAnchorY
      );

      // Base frame (twilight/night for exterior, real interior photo for inner stops)
      ctx.globalAlpha = state.opacity;
      ctx.drawImage(img, rect.dx, rect.dy, rect.dw, rect.dh);
      drewAny = true;

      // Live Livermore time-of-day & weather atmosphere applied exclusively to the exterior scene
      if (kf.id === 'kf-exterior') {
        const extAlpha = state.opacity;
        const dayImg = dayImagesRef.current.get(kf.id);
        if (dayImg && dayImg.complete && dayImg.naturalWidth > 0 && weather.dayMix > 0.01) {
          ctx.globalAlpha = extAlpha * weather.dayMix;
          ctx.drawImage(dayImg, rect.dx, rect.dy, rect.dw, rect.dh);
        }

        // Rich night contrast while keeping warm interior window & glowing sign vivid
        if (weather.nightDarken > 0.01) {
          ctx.globalAlpha = extAlpha;
          const nightSky = ctx.createLinearGradient(0, 0, 0, ch * 0.34);
          nightSky.addColorStop(0, `rgba(6, 10, 22, ${weather.nightDarken * 0.52})`);
          nightSky.addColorStop(1, 'rgba(6, 10, 22, 0)');
          ctx.fillStyle = nightSky;
          ctx.fillRect(0, 0, cw, ch * 0.34);

          ctx.fillStyle = `rgba(6, 10, 22, ${weather.nightDarken * 0.1})`;
          ctx.fillRect(0, 0, cw, ch);
        }

        // Bright, airy sky cloud wash + soft drifting wisps (never muddy or dim)
        if (weather.cloudIntensity > 0.05 || weather.stormDarken > 0.01) {
          ctx.globalAlpha = extAlpha;
          const dayCloud = weather.dayMix;
          const skyR = Math.round(92 + dayCloud * 116);
          const skyG = Math.round(108 + dayCloud * 114);
          const skyB = Math.round(132 + dayCloud * 102);
          const overcastAlpha =
            weather.cloudIntensity * (0.1 + 0.08 * dayCloud) + weather.stormDarken * 0.22;

          const skyWash = ctx.createLinearGradient(0, 0, 0, ch * 0.36);
          skyWash.addColorStop(0, `rgba(${skyR}, ${skyG}, ${skyB}, ${Math.min(0.32, overcastAlpha)})`);
          skyWash.addColorStop(0.6, `rgba(${skyR}, ${skyG}, ${skyB}, ${Math.min(0.14, overcastAlpha * 0.42)})`);
          skyWash.addColorStop(1, `rgba(${skyR}, ${skyG}, ${skyB}, 0)`);
          ctx.fillStyle = skyWash;
          ctx.fillRect(0, 0, cw, ch * 0.36);

          // Soft drifting cloud wisps across the upper sky band
          for (let c = 0; c < 4; c++) {
            const drift = ((wTime * (0.012 + c * 0.004) + c * 0.27) % 1.4) - 0.2;
            const cx = drift * cw;
            const cy = ch * (0.03 + (c % 2) * 0.055);
            const rx = cw * (0.2 + (c % 3) * 0.06);
            const ry = ch * 0.08;
            const cloudGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx);
            const cAlpha = weather.cloudIntensity * (0.1 + dayCloud * 0.12);
            const cr = Math.round(190 + dayCloud * 56);
            const cg = Math.round(200 + dayCloud * 48);
            const cb = Math.round(215 + dayCloud * 36);
            cloudGrad.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, ${cAlpha})`);
            cloudGrad.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, 0)`);
            ctx.save();
            ctx.translate(cx, cy);
            ctx.scale(1, ry / rx);
            ctx.translate(-cx, -cy);
            ctx.fillStyle = cloudGrad;
            ctx.fillRect(cx - rx, cy - rx, rx * 2, rx * 2);
            ctx.restore();
          }
        }

        // Light, clean mist haze for fog conditions
        if (weather.fogIntensity > 0.05) {
          ctx.globalAlpha = extAlpha;
          const mistGrad = ctx.createLinearGradient(0, 0, 0, ch);
          const fAlpha = weather.fogIntensity * 0.16;
          mistGrad.addColorStop(0, `rgba(215, 224, 236, ${fAlpha * 0.9})`);
          mistGrad.addColorStop(0.5, `rgba(205, 214, 226, ${fAlpha * 0.45})`);
          mistGrad.addColorStop(1, `rgba(190, 200, 214, ${fAlpha * 0.25})`);
          ctx.fillStyle = mistGrad;
          ctx.fillRect(0, 0, cw, ch);
        }

        // Warm glowing sidewalk reflection + crisp, vivid falling rain streaks that pop
        if (weather.rainIntensity > 0.05) {
          ctx.globalAlpha = extAlpha;
          const wetShade = ctx.createLinearGradient(0, ch * 0.82, 0, ch);
          wetShade.addColorStop(0, 'rgba(10, 14, 22, 0)');
          wetShade.addColorStop(1, `rgba(10, 14, 22, ${0.1 * weather.rainIntensity})`);
          ctx.fillStyle = wetShade;
          ctx.fillRect(0, ch * 0.82, cw, ch * 0.18);

          const warmPool = ctx.createRadialGradient(
            cw * 0.52,
            ch * 0.88,
            10,
            cw * 0.52,
            ch * 0.88,
            cw * 0.28
          );
          warmPool.addColorStop(0, `rgba(255, 214, 138, ${0.28 * weather.rainIntensity})`);
          warmPool.addColorStop(1, 'rgba(255, 214, 138, 0)');
          ctx.fillStyle = warmPool;
          ctx.fillRect(cw * 0.22, ch * 0.72, cw * 0.6, ch * 0.28);

          // Crisp luminous falling diagonal rain streaks
          const activeDrops = Math.round(rainDropsRef.current.length * Math.min(1, weather.rainIntensity));
          ctx.strokeStyle = weather.dayMix > 0.45
            ? 'rgba(255, 255, 255, 0.78)'
            : 'rgba(222, 238, 255, 0.72)';
          ctx.lineCap = 'round';

          const slantX = -0.17;
          for (let d = 0; d < activeDrops; d++) {
            const drop = rainDropsRef.current[d];
            const travel = (wTime * drop.speed + drop.y) % 1.15;
            const x = ((drop.x + wTime * drop.speed * slantX) % 1 + 1) % 1 * cw;
            const y = (travel - 0.08) * ch;
            ctx.globalAlpha = extAlpha * drop.alpha * weather.rainIntensity;
            ctx.lineWidth = drop.width;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + drop.len * slantX, y + drop.len);
            ctx.stroke();
          }
        }
      }
    }

    ctx.globalAlpha = 1;

    if (drewAny) {
      // Very gentle edge vignette so rooms & storefront stay bright, open, and vibrant
      const vignette = ctx.createRadialGradient(
        cw * 0.5,
        ch * 0.48,
        Math.min(cw, ch) * 0.36,
        cw * 0.5,
        ch * 0.5,
        Math.max(cw, ch) * 0.8
      );
      vignette.addColorStop(0, 'rgba(9, 10, 13, 0)');
      vignette.addColorStop(1, 'rgba(7, 8, 10, 0.14)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, cw, ch);

      // Clean compact lower scrim strictly behind white caption text (extra clarity on bright hero sidewalk)
      const captionScrim = ctx.createLinearGradient(0, ch * 0.68, 0, ch);
      captionScrim.addColorStop(0, 'rgba(7, 8, 10, 0)');
      captionScrim.addColorStop(
        1,
        `rgba(7, 8, 10, ${0.44 + 0.24 * getOpeningHeroOpacity(p)})`
      );
      ctx.fillStyle = captionScrim;
      ctx.fillRect(0, ch * 0.68, cw, ch * 0.32);

      // Seamless blend into the matte-black barber comparison section as you reach the bottom
      const tailFade = Math.max(0, (p - 0.965) / 0.035);
      if (tailFade > 0.001) {
        const bottomBlend = ctx.createLinearGradient(0, ch * 0.74, 0, ch);
        bottomBlend.addColorStop(0, 'rgba(10, 11, 13, 0)');
        bottomBlend.addColorStop(1, `rgba(10, 11, 13, ${0.88 * tailFade})`);
        ctx.fillStyle = bottomBlend;
        ctx.fillRect(0, ch * 0.74, cw, ch * 0.26);
      }
    }
  };

  // Fetch live current weather & time-of-day for Livermore, CA on every page visit
  useEffect(() => {
    const controller = new AbortController();
    weatherRef.current = getFallbackLivermoreWeather();
    renderCanvas();

    fetchLivermoreWeather(controller.signal).then((state) => {
      if (controller.signal.aborted) return;
      weatherRef.current = state;
      renderCanvas();
    });

    return () => {
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Preload all 6 high-resolution compressed WebP keyframes (native 9:16 mobile / 16:9 desktop)
  useEffect(() => {
    let active = true;
    const isPhonePortrait = () =>
      window.innerWidth <= 768 && window.innerWidth / Math.max(1, window.innerHeight) < 0.92;
    let loadedTier: 'mobile' | 'desktop' = isPhonePortrait() ? 'mobile' : 'desktop';

    const loadTier = (tier: 'mobile' | 'desktop') => {
      const useMob = tier === 'mobile';
      WALKTHROUGH_KEYFRAMES.forEach((kf) => {
        const chosenSrc = useMob && kf.mobileSrc ? kf.mobileSrc : kf.src;
        const img = new Image();
        img.decoding = 'async';

        const handleLoad = () => {
          if (!active) return;
          imagesRef.current.set(kf.id, img);
          setLoadedCount((n) => n + 1);
          renderCanvas();
        };

        let triedFallback = false;
        img.onerror = () => {
          if (!active) return;
          if (!triedFallback && kf.fallbackSrc && kf.fallbackSrc !== chosenSrc) {
            triedFallback = true;
            img.src = kf.fallbackSrc;
          }
        };

        img.onload = handleLoad;
        img.src = chosenSrc;

        const chosenDaySrc = useMob && kf.mobileDaySrc ? kf.mobileDaySrc : kf.daySrc;
        if (chosenDaySrc) {
          const dayImg = new Image();
          dayImg.decoding = 'async';
          dayImg.onload = () => {
            if (!active) return;
            dayImagesRef.current.set(kf.id, dayImg);
            setLoadedCount((n) => n + 1);
            renderCanvas();
          };
          dayImg.src = chosenDaySrc;
        }
      });
    };

    loadTier(loadedTier);

    const onResize = () => {
      const desiredTier: 'mobile' | 'desktop' = isPhonePortrait() ? 'mobile' : 'desktop';
      if (desiredTier !== loadedTier) {
        loadedTier = desiredTier;
        loadTier(desiredTier);
      }
      renderCanvas();
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      active = false;
      window.removeEventListener('resize', onResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (loadedCount > 0) renderCanvas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadedCount]);

  // GSAP ScrollTrigger drives continuous POV camera progress + gentle weather animation loop
  useEffect(() => {
    isReducedMotionRef.current = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const track = trackRef.current;
    if (!track) return;

    const clearSettleTimers = () => {
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }
      if (settleCooldownRef.current !== null) {
        window.clearTimeout(settleCooldownRef.current);
        settleCooldownRef.current = null;
      }
    };

    const handleUserInput = () => {
      isAutoSettlingRef.current = false;
      clearSettleTimers();
    };

    const scheduleSettleBounce = (currentP: number) => {
      if (isReducedMotionRef.current || isAutoSettlingRef.current) return;
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
      if (currentP <= 0.004 || currentP >= 0.996) return;

      settleTimerRef.current = window.setTimeout(() => {
        settleTimerRef.current = null;
        if (isAutoSettlingRef.current) return;

        const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
        const trackTop = track.getBoundingClientRect().top + window.scrollY;
        const relScroll = window.scrollY - trackTop;
        // Only settle while actively viewing inside the walkthrough section.
        if (relScroll < 4 || relScroll > maxScroll - 4) return;

        const liveP = Math.max(0, Math.min(1, relScroll / maxScroll));
        const targetP = computeSettleTargetProgress(
          liveP,
          scrollDirRef.current,
          WALKTHROUGH_KEYFRAMES
        );
        if (targetP === null) return;

        const targetTop = Math.round(trackTop + targetP * maxScroll);
        isAutoSettlingRef.current = true;
        if (settleCallbackRef.current) {
          settleCallbackRef.current(targetTop);
        } else {
          window.scrollTo({ top: targetTop, behavior: 'smooth' });
        }

        if (settleCooldownRef.current !== null) {
          window.clearTimeout(settleCooldownRef.current);
        }
        settleCooldownRef.current = window.setTimeout(() => {
          isAutoSettlingRef.current = false;
          settleCooldownRef.current = null;
        }, 760);
      }, 240);
    };

    window.addEventListener('wheel', handleUserInput, { passive: true });
    window.addEventListener('touchstart', handleUserInput, { passive: true });
    window.addEventListener('pointerdown', handleUserInput, { passive: true });
    window.addEventListener('keydown', handleUserInput, { passive: true });

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        const nextP = Math.max(0, Math.min(1, self.progress));
        const delta = nextP - lastProgressRef.current;
        if (Math.abs(delta) > 0.0005 && !isAutoSettlingRef.current) {
          scrollDirRef.current = delta > 0 ? 1 : -1;
        }
        lastProgressRef.current = nextP;
        progressRef.current = nextP;
        setProgress(nextP);

        if (
          videoRef.current &&
          videoReady &&
          Number.isFinite(videoRef.current.duration)
        ) {
          const desired = nextP * Math.max(0, videoRef.current.duration - 0.04);
          if (Math.abs(videoRef.current.currentTime - desired) > 0.03) {
            videoRef.current.currentTime = desired;
          }
        }
        renderCanvas();
        if (!isAutoSettlingRef.current && Math.abs(delta) > 0.0004) {
          scheduleSettleBounce(nextP);
        }
      },
    });

    // Subtle pointer parallax damping + animated rain/cloud drift while exterior is in view
    lastFrameTimeRef.current = performance.now();
    const tickFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastFrameTimeRef.current) / 1000));
      lastFrameTimeRef.current = now;

      let needsDraw = false;
      const cur = currentParallaxRef.current;
      const tgt = targetParallaxRef.current;
      const dx = tgt.x - cur.x;
      const dy = tgt.y - cur.y;
      if (Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001) {
        cur.x += dx * 0.08;
        cur.y += dy * 0.08;
        needsDraw = true;
      }

      const w = weatherRef.current;
      const exteriorVisible = progressRef.current < 0.27;
      if (
        !isReducedMotionRef.current &&
        exteriorVisible &&
        (w.rainIntensity > 0.05 || w.cloudIntensity > 0.25)
      ) {
        weatherClockRef.current += dt;
        needsDraw = true;
      }

      if (needsDraw) {
        renderCanvas();
      }
      rafDrawRef.current = window.requestAnimationFrame(tickFrame);
    };
    rafDrawRef.current = window.requestAnimationFrame(tickFrame);

    // Sync initial frame cleanly
    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    const initialP = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    lastProgressRef.current = initialP;
    progressRef.current = initialP;
    setProgress(initialP);
    renderCanvas();

    return () => {
      clearSettleTimers();
      window.removeEventListener('wheel', handleUserInput);
      window.removeEventListener('touchstart', handleUserInput);
      window.removeEventListener('pointerdown', handleUserInput);
      window.removeEventListener('keydown', handleUserInput);
      if (rafDrawRef.current !== null) {
        window.cancelAnimationFrame(rafDrawRef.current);
      }
      trigger.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoReady]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isReducedMotionRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    targetParallaxRef.current = { x: -nx, y: -ny };
  };

  const handlePointerLeave = () => {
    targetParallaxRef.current = { x: 0, y: 0 };
  };

  return (
    <section
      id="walkthrough"
      ref={trackRef}
      aria-label="Steel Blade Barbershop virtual walkthrough"
      className="relative w-full h-[640vh] bg-[#090A0D]"
    >
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="sticky top-0 h-screen w-full overflow-hidden select-none bg-[#090A0D]"
      >
        <canvas
          ref={canvasRef}
          className={`absolute inset-0 h-full w-full block brightness-[1.06] contrast-[1.04] saturate-[1.06] transition-opacity duration-500 ${
            useVideo && videoReady
              ? 'opacity-0 pointer-events-none'
              : 'opacity-100'
          }`}
        />

        {useVideo && OPTIONAL_WALKTHROUGH_VIDEO_URL && (
          <video
            ref={videoRef}
            src={OPTIONAL_WALKTHROUGH_VIDEO_URL}
            muted
            playsInline
            preload="auto"
            onLoadedMetadata={() => setVideoReady(true)}
            onError={() => setVideoFailed(true)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        {/* Opening front page: minimal brand crest, clean 1-line intro, and subtle animated scroll cue */}
        <div
          aria-hidden={heroOpacity <= 0.04}
          style={{
            opacity: heroOpacity,
            transform: `translate3d(0, ${(1 - heroOpacity) * -22}px, 0)`,
            pointerEvents: 'none',
          }}
          className="absolute inset-x-0 bottom-8 sm:bottom-11 z-20 flex flex-col items-center text-center px-6"
        >
          <img
            src={ASSETS.logo}
            alt="Steel Blade Barbershop"
            className="h-14 sm:h-16 w-auto object-contain mix-blend-screen drop-shadow-[0_4px_18px_rgba(0,0,0,0.9)]"
          />
          <h1 className="sr-only">Steel Blade Barbershop — 167 South P Street Suite B, Downtown Livermore</h1>
          <p className="mt-3 text-xs sm:text-sm font-medium text-[#F5F4F0] tracking-[0.02em] leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] max-w-2xl">
            IMPORTANT ANNOUNCEMENT: Steel Blade Barbershop has moved locations!
            <span className="block mt-1 font-normal text-[#EAE7DF]">
              New address: 167 South P Street Suite B
            </span>
          </p>

          {/* Animated scroll-down hint */}
          <div className="mt-5 flex flex-col items-center gap-1.5">
            <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#EAE7DF]/80 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
              Scroll to explore
            </span>
            <div className="relative h-9 w-[1px] overflow-hidden bg-[#FFFFFF]/20">
              <span className="scroll-hint-line block h-full w-full bg-[#F5F4F0]" />
            </div>
            <ChevronDown
              aria-hidden="true"
              className="scroll-hint-chevron w-4 h-4 text-[#F5F4F0] -mt-1.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]"
            />
          </div>
        </div>

        {/* Clean cross-fading editorial description on every transition slide (synced to canvas blend) */}
        <div
          aria-live="polite"
          className="pointer-events-none absolute inset-x-0 bottom-8 sm:bottom-10 z-20 flex justify-center px-6"
        >
          <div className="relative h-12 sm:h-11 w-full max-w-xl flex items-end justify-center">
            {WALKTHROUGH_STOPS.slice(1).map((stop, sliceIdx) => {
              const blend = frameBlends[sliceIdx + 1];
              const op = blend ? Math.max(0, Math.min(1, blend.opacity)) : 0;
              if (op <= 0.01) return null;
              return (
                <p
                  key={stop.id}
                  style={{
                    opacity: op,
                    transform: `translate3d(0, ${(1 - op) * 8}px, 0)`,
                  }}
                  className="absolute inset-x-0 bottom-0 text-center font-sans text-[13px] sm:text-[15px] font-medium sm:font-normal leading-snug tracking-[0.015em] text-[#FFFFFF] drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]"
                >
                  {stop.subtitle}
                </p>
              );
            })}
          </div>
        </div>

        {/* Final seated barber chair POV: single crisp CTA centered inside the glowing white LED mirror */}
        <div
          aria-hidden={chairOpacity <= 0.04}
          style={{
            opacity: chairOpacity,
            transform: `translate3d(-50%, -50%, 0) scale(${0.95 + chairOpacity * 0.05})`,
            pointerEvents: chairOpacity > 0.35 ? 'auto' : 'none',
          }}
          className="absolute left-1/2 top-[44%] sm:top-[28%] z-30 flex flex-col items-center text-center px-6 w-[min(86vw,290px)]"
        >
          <img
            src={ASSETS.logo}
            alt=""
            aria-hidden="true"
            className="h-14 sm:h-16 w-auto object-contain mix-blend-screen mb-5 drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]"
          />
          <button
            type="button"
            onClick={onScrollToBarbers}
            className="spring-press inline-flex items-center justify-center gap-2 px-4 sm:px-7 py-3 sm:py-3.5 rounded-[2px] bg-[#F3F1EC] text-[#0A0B0D] font-display font-bold uppercase tracking-[0.06em] sm:tracking-[0.08em] text-[15px] sm:text-lg hover:bg-[#FFFFFF] cursor-pointer shadow-[0_14px_38px_rgba(0,0,0,0.65)] whitespace-nowrap"
          >
            <span>Book Your Chair</span>
            <ArrowDown className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

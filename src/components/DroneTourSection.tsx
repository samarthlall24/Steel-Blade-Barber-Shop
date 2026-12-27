import React, { useEffect, useRef, useState } from 'react';
import {
  ASSETS,
  DRONE_TOUR_STOPS,
  SHOP_INFO,
  SHOP_LINKS,
} from '../data/barbershop';
import { getDroneStopLocalProgress, getDroneTourStopIndex } from '../utils/services';
import { MagneticBookButton } from './InteractivePrimitives';

const RANGES = DRONE_TOUR_STOPS.map((s) => s.range);

/**
 * Full-bleed scroll-scrubbed cinematic drone fly-through inspired by luxury
 * architectural reels: starts outside 167 S P Street, enters the cutting floor,
 * performs a 180° swivel toward the couch and waiting bench, drifts through
 * the resting/lounging corner, and finishes in the back shampoo suite.
 *
 * Uses direct DOM transforms inside rAF for silky 60fps scrubbing without 60Hz
 * React re-renders.
 */
export function DroneTourSection() {
  const wrapperRef = useRef<HTMLElement | null>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mediaRefs = useRef<(HTMLImageElement | null)[]>([]);
  const heroOverlayRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const chapterNumRef = useRef<HTMLSpanElement | null>(null);
  const [activeStopIdx, setActiveStopIdx] = useState(0);
  const activeIdxRef = useRef(0);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let running = true;
    let targetProgress = 0;
    let currentProgress = 0;

    const readScroll = () => {
      const wrap = wrapperRef.current;
      if (!wrap) return;
      const rect = wrap.getBoundingClientRect();
      const totalScrollable = Math.max(1, wrap.offsetHeight - window.innerHeight);
      const raw = -rect.top / totalScrollable;
      targetProgress = Math.max(0, Math.min(1, raw));
    };

    const applyFrame = (p: number) => {
      const stopIdx = getDroneTourStopIndex(p, RANGES);
      if (stopIdx !== activeIdxRef.current) {
        activeIdxRef.current = stopIdx;
        setActiveStopIdx(stopIdx);
      }

      if (chapterNumRef.current) {
        chapterNumRef.current.textContent = DRONE_TOUR_STOPS[stopIdx].index;
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      // Opening hero copy stays crystal clear at top, gracefully lifts away as the drone moves inside
      if (heroOverlayRef.current) {
        const heroFade = Math.max(0, 1 - p / 0.14);
        const heroShift = (1 - heroFade) * -38;
        heroOverlayRef.current.style.opacity = heroFade.toFixed(3);
        heroOverlayRef.current.style.transform = `translate3d(0, ${heroShift.toFixed(1)}px, 0)`;
        heroOverlayRef.current.style.pointerEvents = heroFade > 0.25 ? 'auto' : 'none';
      }

      // Apply continuous camera pan/zoom/crossfade & 180° swivel choreography
      DRONE_TOUR_STOPS.forEach((stop, i) => {
        const layer = layerRefs.current[i];
        const img = mediaRefs.current[i];
        if (!layer || !img) return;

        const [start, end] = stop.range;
        const fadePad = 0.055;
        let opacity = 0;

        if (i === 0) {
          opacity = p <= end - fadePad ? 1 : Math.max(0, 1 - (p - (end - fadePad)) / (fadePad * 2));
        } else if (i === DRONE_TOUR_STOPS.length - 1) {
          opacity = p >= start + fadePad ? 1 : Math.max(0, (p - (start - fadePad)) / (fadePad * 2));
        } else {
          const fadeIn = Math.max(0, Math.min(1, (p - (start - fadePad)) / (fadePad * 2)));
          const fadeOut = Math.max(0, Math.min(1, 1 - (p - (end - fadePad)) / (fadePad * 2)));
          opacity = Math.min(fadeIn, fadeOut);
        }

        const local = getDroneStopLocalProgress(p, [Math.max(0, start - fadePad), Math.min(1, end + fadePad)]);
        const scale = stop.scaleRange[0] + (stop.scaleRange[1] - stop.scaleRange[0]) * local;
        const panX = stop.panX[0] + (stop.panX[1] - stop.panX[0]) * local;
        const panY = stop.panY[0] + (stop.panY[1] - stop.panY[0]) * local;

        // 180-degree cinematic swivel rotation on stop 03 ("Turning Around to the Lounge")
        let swivelCss = '';
        if (stop.isTurn180) {
          const rotY = (1 - Math.min(1, local * 1.45)) * 18 - (Math.max(0, local - 0.65) * 8);
          swivelCss = ` perspective(1600px) rotateY(${rotY.toFixed(2)}deg)`;
        }

        layer.style.opacity = opacity.toFixed(3);
        layer.style.visibility = opacity > 0.01 ? 'visible' : 'hidden';
        layer.style.zIndex = i === stopIdx ? '12' : `${10 + i}`;

        img.style.transformOrigin = stop.origin;
        img.style.transform = `translate3d(${panX.toFixed(2)}%, ${panY.toFixed(2)}%, 0) scale(${scale.toFixed(3)})${swivelCss}`;
      });
    };

    readScroll();
    applyFrame(targetProgress);

    window.addEventListener('scroll', readScroll, { passive: true });
    window.addEventListener('resize', readScroll, { passive: true });

    if (reduced) {
      const syncInstant = () => {
        readScroll();
        applyFrame(targetProgress);
      };
      window.addEventListener('scroll', syncInstant, { passive: true });
      return () => {
        window.removeEventListener('scroll', readScroll);
        window.removeEventListener('resize', readScroll);
        window.removeEventListener('scroll', syncInstant);
      };
    }

    const tick = () => {
      if (!running) return;
      currentProgress += (targetProgress - currentProgress) * 0.1;
      if (Math.abs(targetProgress - currentProgress) < 0.0005) {
        currentProgress = targetProgress;
      }
      applyFrame(currentProgress);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', readScroll);
      window.removeEventListener('resize', readScroll);
    };
  }, []);

  const jumpToStop = (index: number) => {
    const wrap = wrapperRef.current;
    if (!wrap) return;
    const stop = DRONE_TOUR_STOPS[index];
    const targetP = (stop.range[0] + stop.range[1]) * 0.45;
    const clampedP = index === 0 ? 0 : index === DRONE_TOUR_STOPS.length - 1 ? 0.96 : targetP;
    const totalScrollable = Math.max(1, wrap.offsetHeight - window.innerHeight);
    const wrapTop = wrap.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: wrapTop + clampedP * totalScrollable,
      behavior: 'smooth',
    });
  };

  const activeStop = DRONE_TOUR_STOPS[activeStopIdx];

  return (
    <section
      id="home"
      ref={wrapperRef}
      aria-label="Virtual drone tour of Steel Blade Barbershop"
      className="relative w-full h-[380vh] sm:h-[430vh] bg-[#0F1012]"
    >
      {/* Sticky full-viewport cinematic camera stage */}
      <div
        id="tour"
        className="sticky top-[82px] sm:top-[92px] h-[calc(100vh-82px)] sm:h-[calc(100vh-92px)] w-full overflow-hidden bg-[#0F1012] border-b border-[#2A2D34]"
      >
        {/* 5 layered drone-tour photographs */}
        {DRONE_TOUR_STOPS.map((stop, idx) => (
          <div
            key={stop.id}
            ref={(el) => {
              layerRefs.current[idx] = el;
            }}
            data-testid={`drone-stop-${stop.id}`}
            className="absolute inset-0 w-full h-full overflow-hidden bg-[#0F1012] will-change-[opacity]"
            style={{ opacity: idx === 0 ? 1 : 0, visibility: idx === 0 ? 'visible' : 'hidden' }}
          >
            {/* Ambient dark blurred fill behind lower-res/portrait shots so full viewport stays rich */}
            <img
              src={stop.image}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-45"
            />

            {stop.softAperture ? (
              /* Main floor stop framed cleanly as an elevated studio aperture for crispness */
              <div className="absolute inset-0 flex items-center justify-center px-4 sm:px-10 pt-10 pb-28 sm:pb-32">
                <div className="relative w-full max-w-[980px] aspect-[4/3] sm:aspect-[16/10] overflow-hidden rounded-sm border border-[#C89B54]/35 shadow-[0_32px_90px_rgba(0,0,0,0.8)] bg-[#141619]">
                  <img
                    ref={(el) => {
                      mediaRefs.current[idx] = el;
                    }}
                    src={stop.image}
                    alt={stop.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center will-change-transform contrast-[1.06] saturate-[0.92]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0F1012]/65 via-transparent to-[#0F1012]/25"
                  />
                </div>
              </div>
            ) : (
              <img
                ref={(el) => {
                  mediaRefs.current[idx] = el;
                }}
                src={stop.image}
                alt={stop.imageAlt}
                referrerPolicy="no-referrer"
                className="relative w-full h-full object-cover object-center will-change-transform brightness-[0.86] contrast-[1.04]"
              />
            )}

            {/* Measured dark cinematic vignette scrims for typography contrast */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F1012]/92 via-[#0F1012]/28 to-[#0F1012]/68"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0F1012]/72 via-transparent to-[#0F1012]/28"
            />
          </div>
        ))}

        {/* Opening hero proposition (fades away cleanly once visitor starts scrolling inside the shop) */}
        <div
          ref={heroOverlayRef}
          className="absolute inset-0 z-20 flex flex-col justify-center px-5 sm:px-10 lg:px-16 pb-28 sm:pb-32 max-w-[1280px] mx-auto will-change-[opacity,transform]"
        >
          <div className="max-w-[640px]">
            <div className="flex items-center gap-4 mb-5">
              <img
                src={ASSETS.logo}
                alt="Steel Blade Barbershop official logo"
                className="h-14 sm:h-20 w-auto object-contain mix-blend-screen drop-shadow-[0_6px_18px_rgba(0,0,0,0.8)]"
              />
              <div className="text-xs sm:text-sm text-[#E8E5DE]/90 leading-snug">
                <p className="text-[#C89B54] font-semibold">Downtown Livermore, CA</p>
                <p>Reopened {SHOP_INFO.reopenedDate}</p>
              </div>
            </div>

            <h1 className="font-display font-bold text-[#F3F1EC] text-[clamp(2.5rem,5.2vw,4.4rem)] leading-[0.96] tracking-[-0.01em] drop-shadow-[0_8px_24px_rgba(0,0,0,0.65)] max-w-[18ch]">
              Precision Cuts &amp; Classic Craft in Downtown Livermore.
            </h1>

            <p className="mt-4 sm:mt-5 text-sm sm:text-[17px] leading-[1.58] text-[#E5E2DA] max-w-[48ch] drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
              Scroll to fly inside our new Suite B studio — from the front door and cutting floor, around the lounge, to the back shampoo room.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <MagneticBookButton
                href={SHOP_LINKS.bookAmeet}
                label="Book with Ameet"
                revealText="Schedule Now"
                variant="primary"
              />
              <MagneticBookButton
                href={SHOP_LINKS.bookJosh}
                label="Book with Josh"
                revealText="Schedule Now"
                variant="secondary"
              />
            </div>
          </div>
        </div>

        {/* Floating golden chapter numeral + active drone stop description (reference-reel style) */}
        <div className="pointer-events-none absolute top-5 right-6 sm:top-7 sm:right-12 z-20 flex items-center gap-3 text-right">
          <div>
            <p className="text-[11px] font-medium tracking-[0.06em] uppercase text-[#C89B54]">
              Walkthrough
            </p>
            <p className="text-xs text-[#F3F1EC] font-medium">
              {activeStop.label}
            </p>
          </div>
          <span
            ref={chapterNumRef}
            data-testid="drone-active-index"
            className="font-display font-bold text-5xl sm:text-6xl leading-none text-[#C89B54] tabular-nums drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)]"
          >
            {activeStop.index}
          </span>
        </div>

        {/* Bottom cinematic scrubber rail with clickable thumbnail stops */}
        <div className="absolute bottom-0 inset-x-0 z-30 bg-gradient-to-t from-[#0F1012] via-[#0F1012]/90 to-transparent pt-8 pb-4 sm:pb-5 px-4 sm:px-8">
          <div className="max-w-[1280px] mx-auto flex flex-col gap-3">
            {/* Active stop title + subtitle */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h2 className="font-display font-bold text-xl sm:text-2xl text-[#F3F1EC] leading-none">
                  {activeStop.title}
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#D5D2CA] max-w-[60ch]">
                  {activeStop.subtitle}
                </p>
              </div>
              <p className="hidden md:block text-xs text-[#B9B6AE]">
                {activeStop.detail}
              </p>
            </div>

            {/* Thumbnail jump strip */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {DRONE_TOUR_STOPS.map((stop, idx) => {
                const isActive = idx === activeStopIdx;
                return (
                  <button
                    key={stop.id}
                    type="button"
                    onClick={() => jumpToStop(idx)}
                    aria-label={`Jump to tour stop ${stop.index}: ${stop.label}`}
                    aria-current={isActive ? 'step' : undefined}
                    className={`spring-press group relative flex items-center gap-2.5 pr-3 rounded-sm border overflow-hidden shrink-0 cursor-pointer transition-colors ${
                      isActive
                        ? 'border-[#C89B54] bg-[#181A1E] text-[#F3F1EC]'
                        : 'border-[#2A2D34] bg-[#0F1012]/80 text-[#938F87] hover:text-[#F3F1EC] hover:border-[#4A4E59]'
                    }`}
                  >
                    <img
                      src={stop.image}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="w-12 sm:w-14 h-9 sm:h-10 object-cover object-center shrink-0"
                    />
                    <span className="text-left leading-tight">
                      <span className="block text-[10px] tabular-nums text-[#C89B54] font-semibold">
                        {stop.index}
                      </span>
                      <span className="block text-xs font-medium whitespace-nowrap">
                        {stop.label}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Continuous hairline brass scroll progress rail */}
            <div className="relative h-[2px] w-full bg-[#2A2D34] overflow-hidden rounded-full">
              <div
                ref={progressBarRef}
                className="h-full w-full bg-[#C89B54] origin-left will-change-transform"
                style={{ transform: 'scaleX(0)' }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import React, { useEffect, useRef } from 'react';
import { ASSETS } from '../data/barbershop';

/**
 * 3D scroll-driven and pointer-reactive metallic straight-razor centerpiece.
 * Animates strictly on compositor layer (transform/opacity) inside rAF without
 * triggering 60Hz React re-renders.
 */
export function Razor3DCenterpiece() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const objectRef = useRef<HTMLDivElement | null>(null);
  const bladeLayerRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const photoRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let pointerX = 0;
    let pointerY = 0;
    let currentX = 0;
    let currentY = 0;
    let scrollProg = 0;
    let currentScroll = 0;
    let rafId = 0;
    let running = true;

    const handlePointerMove = (e: MouseEvent) => {
      const w = window.innerWidth || 1440;
      const h = window.innerHeight || 900;
      pointerX = (e.clientX / w - 0.5) * 2;
      pointerY = (e.clientY / h - 0.5) * 2;
    };

    const handleScroll = () => {
      const max = Math.max(1, window.innerHeight * 0.95);
      scrollProg = Math.min(1, Math.max(0, window.scrollY / max));
    };

    handleScroll();
    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    const loop = () => {
      if (!running) return;
      currentX += (pointerX - currentX) * 0.08;
      currentY += (pointerY - currentY) * 0.08;
      currentScroll += (scrollProg - currentScroll) * 0.1;

      const rotY = currentX * 10 - currentScroll * 14;
      const rotX = -currentY * 8 + currentScroll * 10;
      const rotZ = -2 + currentScroll * 6;
      const shiftY = currentScroll * -36;

      if (objectRef.current) {
        objectRef.current.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg)`;
      }
      if (bladeLayerRef.current) {
        const bladeShiftX = currentScroll * 18 + currentX * 10;
        const bladeShiftY = currentScroll * -18 + currentY * 6;
        const bladeRot = -12 + currentScroll * 16;
        bladeLayerRef.current.style.transform = `translate3d(${bladeShiftX.toFixed(1)}px, ${bladeShiftY.toFixed(1)}px, 56px) rotate(${bladeRot.toFixed(2)}deg)`;
      }
      if (sheenRef.current) {
        const sheenX = -30 + (currentX + 1) * 35 + currentScroll * 20;
        sheenRef.current.style.transform = `translate3d(${sheenX.toFixed(1)}%, 0, 2px) skewX(-18deg)`;
      }
      if (photoRef.current) {
        const px = -currentX * 8;
        const py = -currentY * 6 + currentScroll * 18;
        photoRef.current.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(1.06)`;
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <div ref={stageRef} className="razor-stage relative w-full h-full flex items-center justify-center">
      <div
        ref={objectRef}
        className="razor-3d-object relative w-full aspect-[4/3] sm:aspect-[16/11] lg:aspect-[5/4] max-w-[600px]"
      >
        {/* Back architectural steel frame */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-sm border border-[#2A2D34] bg-[#141619]"
          style={{ transform: 'translateZ(-24px) translate(14px, 14px)' }}
        />

        {/* Primary editorial studio photography plane */}
        <div className="relative h-full w-full overflow-hidden rounded-sm border border-[#2A2D34] bg-[#111316]">
          <img
            ref={photoRef}
            src={ASSETS.heroRazor}
            alt="Forged Damascus steel straight razor and matte black barber shears on dark obsidian slate"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center will-change-transform"
          />
          {/* Measured dark scrim */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-tr from-[#0F1012]/70 via-transparent to-[#C89B54]/10"
          />
          {/* Pointer & scroll-tracked metallic light sheen */}
          <div
            ref={sheenRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 opacity-25 will-change-transform"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(226, 200, 148, 0.35) 50%, transparent 100%)',
            }}
          />
        </div>

        {/* Floating 3D geometric brushed-steel & brass straight-razor silhouette plane */}
        <div
          ref={bladeLayerRef}
          aria-hidden="true"
          className="pointer-events-none hidden sm:flex absolute -bottom-11 -right-3 md:-right-7 w-[60%] max-w-[320px] items-center justify-center will-change-transform"
          style={{ transform: 'translateZ(56px) rotate(-10deg)' }}
        >
          <svg
            viewBox="0 0 360 110"
            className="w-full h-auto drop-shadow-[0_24px_34px_rgba(0,0,0,0.65)]"
            fill="none"
          >
            <defs>
              <linearGradient id="bladeSteelGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#E6E4DF" />
                <stop offset="42%" stopColor="#9A9EA6" />
                <stop offset="72%" stopColor="#4F545D" />
                <stop offset="100%" stopColor="#C7CAD1" />
              </linearGradient>
              <linearGradient id="bladeEdgeGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#C89B54" />
                <stop offset="50%" stopColor="#F0D9A8" />
                <stop offset="100%" stopColor="#9C7338" />
              </linearGradient>
              <linearGradient id="handleBrassGrad" x1="0" y1="0" x2="1" y2="0.4">
                <stop offset="0%" stopColor="#2A2D34" />
                <stop offset="60%" stopColor="#181A1E" />
                <stop offset="100%" stopColor="#373B44" />
              </linearGradient>
            </defs>
            {/* Geometric straight-razor blade */}
            <path
              d="M28 54 L198 30 L214 36 L204 64 L36 74 Q22 72 28 54 Z"
              fill="url(#bladeSteelGrad)"
              stroke="#D8DCE3"
              strokeOpacity="0.45"
              strokeWidth="0.9"
            />
            {/* Beveled brass edge accent */}
            <path d="M32 71 L202 62" stroke="url(#bladeEdgeGrad)" strokeWidth="2.2" strokeLinecap="round" />
            {/* Spine ridge */}
            <path d="M30 55 L197 32" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.2" />
            {/* Tang & pivot rivet */}
            <path d="M198 30 L226 24 L234 38 L206 48 Z" fill="#8C9098" />
            <circle cx="220" cy="36" r="6" fill="#C89B54" />
            <circle cx="220" cy="36" r="2.2" fill="#0F1012" />
            {/* Scale handle */}
            <path
              d="M214 30 L330 56 Q344 62 336 76 Q328 88 310 82 L212 44 Z"
              fill="url(#handleBrassGrad)"
              stroke="#C89B54"
              strokeOpacity="0.55"
              strokeWidth="1.1"
            />
            <line x1="234" y1="44" x2="314" y2="71" stroke="#C89B54" strokeOpacity="0.3" strokeWidth="1" />
          </svg>
        </div>

        {/* Crisp studio caption strip along top edge so the lower-right razor floats unobstructed */}
        <div
          className="absolute top-3 left-3 right-3 flex items-center justify-between text-[11px] tracking-[0.04em] text-[#E8E5DE]/88 bg-[#0F1012]/70 backdrop-blur-sm border border-[#2A2D34]/90 px-3 py-1.5 rounded-xs"
          style={{ transform: 'translateZ(26px)' }}
        >
          <span>Forged Steel &amp; Brass Craft</span>
          <span className="tabular-nums text-[#C89B54]">Livermore, CA</span>
        </div>
      </div>
    </div>
  );
}

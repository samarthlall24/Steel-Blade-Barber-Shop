import React, { useEffect, useRef } from 'react';
import {
  ASSETS,
  SHOP_INFO,
  SHOP_LINKS,
  type LegalModalId,
} from '../data/barbershop';
import { EditorialLink } from './InteractivePrimitives';

interface FooterAndSlicedLogoProps {
  onOpenLegalModal: (id: LegalModalId) => void;
}

const SLICE_CONFIG = [
  { clip: 'polygon(0% 0%, 100% 0%, 100% 34%, 0% 41%)', baseShift: -12, hoverShift: 18, tilt: -0.6 },
  { clip: 'polygon(0% 41%, 100% 34%, 100% 66%, 0% 72%)', baseShift: 10, hoverShift: -16, tilt: 0.45 },
  { clip: 'polygon(0% 72%, 100% 66%, 100% 100%, 0% 100%)', baseShift: -7, hoverShift: 12, tilt: -0.35 },
];

export function FooterAndSlicedLogo({ onOpenLegalModal }: FooterAndSlicedLogoProps) {
  const logoWrapRef = useRef<HTMLDivElement | null>(null);
  const layerRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const pointerXRef = useRef(0);
  const hoverAmountRef = useRef(0);
  const scrollAmountRef = useRef(0);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let rafId = 0;
    let active = true;
    let currentScroll = 0;
    let currentHover = 0;
    let currentPx = 0;

    const updateScroll = () => {
      const wrap = logoWrapRef.current;
      if (!wrap) return;
      const rect = wrap.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const raw = 1 - Math.max(0, Math.min(1, rect.top / vh));
      scrollAmountRef.current = raw;
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });

    const tick = () => {
      if (!active) return;
      currentScroll += (scrollAmountRef.current - currentScroll) * 0.1;
      currentHover += (hoverAmountRef.current - currentHover) * 0.12;
      currentPx += (pointerXRef.current - currentPx) * 0.12;

      // As user scrolls cleanly into view, segments settle toward alignment; hovering slices & shifts them dynamically
      const settleFactor = 1 - Math.min(1, currentScroll * 1.15);

      SLICE_CONFIG.forEach((slice, idx) => {
        const el = layerRefs.current[idx];
        if (!el) return;
        const offsetX =
          slice.baseShift * settleFactor +
          currentHover * slice.hoverShift * (0.4 + Math.abs(currentPx)) +
          currentHover * currentPx * (idx === 1 ? -22 : 16);
        const offsetY = currentHover * (idx === 0 ? -4 : idx === 2 ? 4 : 0);
        const rot = slice.tilt * (settleFactor + currentHover * 1.4);
        el.style.transform = `translate3d(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateScroll);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerXRef.current = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    hoverAmountRef.current = 1;
  };

  const handleMouseLeave = () => {
    hoverAmountRef.current = 0;
    pointerXRef.current = 0;
  };

  return (
    <footer className="w-full bg-[#0F1012] overflow-hidden">
      {/* Top 4-column Swiss editorial grid */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1: Official logo + oversized contact email + phone + copyright + legal triggers */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <img
                src={ASSETS.logo}
                alt="Steel Blade Barbershop official logo"
                className="h-16 sm:h-20 w-auto object-contain mix-blend-screen"
              />
              <div className="space-y-1.5">
                <a
                  href={SHOP_LINKS.emailHref}
                  className="editorial-link font-display font-bold text-[clamp(1.45rem,2.5vw,2.05rem)] tracking-[0.02em] text-[#F3F1EC] hover:text-[#C89B54] break-all leading-tight uppercase"
                >
                  {SHOP_INFO.emailDisplay}
                </a>
                <div>
                  <a
                    href={SHOP_LINKS.phoneHref}
                    className="editorial-link font-display font-semibold text-xl sm:text-2xl text-[#C89B54] hover:text-[#D8AE6A] tabular-nums"
                  >
                    {SHOP_INFO.phoneDisplay}
                  </a>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs text-[#938F87]">
              <p>© 2026 {SHOP_INFO.name}. All rights reserved.</p>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] tracking-[0.04em]">
                <button
                  type="button"
                  onClick={() => onOpenLegalModal('terms')}
                  className="editorial-link uppercase hover:text-[#F3F1EC] cursor-pointer"
                >
                  Terms &amp; Cancellation
                </button>
                <span aria-hidden="true">/</span>
                <button
                  type="button"
                  onClick={() => onOpenLegalModal('privacy')}
                  className="editorial-link uppercase hover:text-[#F3F1EC] cursor-pointer"
                >
                  Privacy Policy
                </button>
                <span aria-hidden="true">/</span>
                <button
                  type="button"
                  onClick={() => onOpenLegalModal('safety')}
                  className="editorial-link uppercase hover:text-[#F3F1EC] cursor-pointer"
                >
                  Safety &amp; Support
                </button>
              </div>
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div className="lg:col-span-2">
            <h4 className="text-[11px] font-semibold tracking-[0.08em] text-[#938F87] uppercase mb-4">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-sm text-[#D5D2CA]">
              {[
                { label: 'TOUR', href: '#tour' },
                { label: 'MEET US', href: '#barbers' },
                { label: 'SERVICES', href: '#services' },
                { label: 'ESTIMATOR', href: '#estimator' },
                { label: 'GIFT CARDS', href: '#gift-cards' },
                { label: 'LOCATION', href: '#location' },
              ].map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="editorial-link text-xs tracking-[0.06em] hover:text-[#C89B54]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Find Us */}
          <div className="lg:col-span-3">
            <h4 className="text-[11px] font-semibold tracking-[0.08em] text-[#938F87] uppercase mb-4">
              Find Us
            </h4>
            <div className="space-y-3 text-sm text-[#D5D2CA]">
              <a
                href={SHOP_LINKS.maps}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-block text-[#F3F1EC] hover:text-[#C89B54] leading-snug transition-colors"
              >
                <span className="block">{SHOP_INFO.streetShort}</span>
                <span className="editorial-link mt-0.5">
                  <span>{SHOP_INFO.cityStateZip}</span>
                  <span className="link-arrow text-[0.9em] opacity-80" aria-hidden="true">↗</span>
                </span>
              </a>
              <p className="text-xs text-[#938F87] tabular-nums leading-relaxed">
                {SHOP_INFO.shopHoursSummary}
              </p>
              <div>
                <EditorialLink
                  href={SHOP_LINKS.officialWebsite}
                  className="text-xs text-[#C89B54] hover:text-[#D8AE6A]"
                >
                  Official Website
                </EditorialLink>
              </div>
            </div>
          </div>

          {/* Column 4: Follow Us */}
          <div className="lg:col-span-2">
            <h4 className="text-[11px] font-semibold tracking-[0.08em] text-[#938F87] uppercase mb-4">
              Follow Us
            </h4>
            <ul className="space-y-2.5 text-sm text-[#D5D2CA]">
              <li>
                <EditorialLink
                  href={SHOP_LINKS.shopInstagram}
                  className="text-xs hover:text-[#C89B54]"
                >
                  Shop Instagram
                </EditorialLink>
              </li>
              <li>
                <EditorialLink
                  href={SHOP_LINKS.ameetInstagram}
                  className="text-xs hover:text-[#C89B54]"
                >
                  Ameet on Instagram
                </EditorialLink>
              </li>
              <li>
                <EditorialLink
                  href={SHOP_LINKS.joshInstagram}
                  className="text-xs hover:text-[#C89B54]"
                >
                  Josh on Instagram
                </EditorialLink>
              </li>
              <li>
                <EditorialLink
                  href={SHOP_LINKS.yelp}
                  className="text-xs hover:text-[#C89B54]"
                >
                  Yelp Reviews
                </EditorialLink>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom full-width interactive horizontally/diagonally sliced moving wordmark */}
      <div
        ref={logoWrapRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        aria-label="Steel Blade"
        className="relative w-full border-t border-[#2A2D34] pt-6 pb-4 sm:pt-8 sm:pb-6 select-none overflow-hidden cursor-default"
      >
        <div className="relative w-full flex items-center justify-center px-2">
          {/* Invisible sizing copy */}
          <span
            aria-hidden="true"
            className="font-display font-extrabold uppercase text-[clamp(4.25rem,17.2vw,16.5rem)] leading-[0.82] tracking-[-0.025em] whitespace-nowrap opacity-0"
          >
            STEEL BLADE
          </span>

          {/* Three geometric diagonally sliced interactive segments */}
          {SLICE_CONFIG.map((slice, idx) => (
            <span
              key={idx}
              ref={(el) => {
                layerRefs.current[idx] = el;
              }}
              aria-hidden="true"
              className="sliced-wordmark-layer absolute inset-0 flex items-center justify-center font-display font-extrabold uppercase text-[clamp(4.25rem,17.2vw,16.5rem)] leading-[0.82] tracking-[-0.025em] whitespace-nowrap pointer-events-none"
              style={{
                clipPath: slice.clip,
                color: idx === 1 ? '#C89B54' : '#F3F1EC',
              }}
            >
              STEEL BLADE
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}

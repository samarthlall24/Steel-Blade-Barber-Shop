/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { ASSETS, type LegalModalId } from './data/barbershop';
import { PhotorealisticWalkthrough } from './components/PhotorealisticWalkthrough';
import { BarberComparisonSection } from './components/BarberComparisonSection';
import { MeetUsSection } from './components/MeetUsSection';
import { CompactEstimatorSection } from './components/CompactEstimatorSection';
import { GiftCardSection } from './components/GiftCardSection';
import { BalancedReviewsSection } from './components/BalancedReviewsSection';
import { MarqueeLogoFooter } from './components/MarqueeLogoFooter';
import { LegalModal } from './components/LegalModal';

gsap.registerPlugin(ScrollTrigger);

/**
 * Single continuous chrome-free matte-black experience for Steel Blade Barbershop (Unit 167 B).
 * Minimal fixed corners only: clickable logo (top-left) and Quick Book (top-right, hidden while
 * inside the booking section), plus a thin scroll progress hairline along the top edge.
 */
export default function App() {
  const [activeLegalModal, setActiveLegalModal] = useState<LegalModalId | null>(null);
  const [showQuickBook, setShowQuickBook] = useState(true);
  const [isBelowBooking, setIsBelowBooking] = useState(false);
  const [logoDestination, setLogoDestination] = useState<'barbers' | 'start'>('start');
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const lenis = prefersReduced
      ? null
      : new Lenis({
          duration: 1.05,
          easing: (t) => 1 - Math.pow(1 - t, 3),
          smoothWheel: true,
          wheelMultiplier: 0.95,
          touchMultiplier: 1.15,
        });
    lenisRef.current = lenis;

    const updateGlobalBar = () => {
      const bar = progressBarRef.current;
      if (bar) {
        const doc = document.documentElement;
        const max = Math.max(1, doc.scrollHeight - window.innerHeight);
        const ratio = Math.max(0, Math.min(1, window.scrollY / max));
        bar.style.transform = `scaleX(${ratio})`;
      }

      const bookingSection = document.getElementById('barbers');
      if (bookingSection) {
        const rect = bookingSection.getBoundingClientRect();
        // Keep Quick Book visible everywhere except inside the booking section (#barbers).
        const inBookingSection = rect.top <= 80 && rect.bottom >= 140;
        setShowQuickBook(!inBookingSection);
        setIsBelowBooking(rect.bottom < 140);

        const barbersTop = Math.max(0, rect.top + window.scrollY);
        setLogoDestination(window.scrollY > barbersTop + 80 ? 'barbers' : 'start');
      }
    };

    const onTicker = (time: number) => {
      lenis?.raf(time * 1000);
    };

    if (lenis) {
      lenis.on('scroll', () => {
        ScrollTrigger.update();
        updateGlobalBar();
      });
      gsap.ticker.add(onTicker);
      gsap.ticker.lagSmoothing(0);
    }

    window.addEventListener('scroll', updateGlobalBar, { passive: true });
    window.addEventListener('resize', updateGlobalBar, { passive: true });
    updateGlobalBar();

    return () => {
      window.removeEventListener('scroll', updateGlobalBar);
      window.removeEventListener('resize', updateGlobalBar);
      if (lenis) {
        gsap.ticker.remove(onTicker);
        lenis.destroy();
      }
      lenisRef.current = null;
    };
  }, []);

  const smoothScrollTo = useCallback((top: number) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(top, {
        duration: 1.15,
        easing: (t) => 1 - Math.pow(1 - t, 3),
      });
    } else {
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }, []);

  const handleSettleScrollTo = useCallback((top: number) => {
    if (lenisRef.current) {
      // Gentle ease-out-back curve gives a subtle, seamless bounce into the nearest slide
      lenisRef.current.scrollTo(top, {
        duration: 0.68,
        easing: (t) => {
          const c1 = 1.05;
          const c3 = c1 + 1;
          return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
        },
      });
    } else {
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }, []);

  const handleScrollToServicesChart = useCallback(() => {
    const chart = document.querySelector<HTMLElement>('[data-services-chart="true"]');
    const fallback = document.getElementById('barbers');
    const target = chart ?? fallback;
    if (!target) return;

    const top = Math.max(
      0,
      target.getBoundingClientRect().top + window.scrollY - 2
    );
    smoothScrollTo(top);
  }, [smoothScrollTo]);

  const handleLogoClick = useCallback(() => {
    const bookingSection = document.getElementById('barbers');
    if (bookingSection) {
      const barbersTop = Math.max(
        0,
        bookingSection.getBoundingClientRect().top + window.scrollY
      );
      // First click from below #barbers returns to the top of #barbers;
      // clicking again (or from above #barbers) returns to the outside storefront at y = 0.
      if (window.scrollY > barbersTop + 80) {
        smoothScrollTo(barbersTop);
        return;
      }
    }
    smoothScrollTo(0);
  }, [smoothScrollTo]);

  return (
    <div className="min-h-screen bg-[#0A0B0D] text-[#F5F4F0]">
      {/* Minimal thin scroll progress hairline along the top edge */}
      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-50 h-[2px] bg-[#FFFFFF]/10 pointer-events-none"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-[#F5F4F0] will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Fixed clickable barbershop logo in the top-left corner */}
      <button
        type="button"
        onClick={handleLogoClick}
        aria-label={
          logoDestination === 'barbers'
            ? 'Scroll to top of barbers — click again for storefront start'
            : 'Scroll to storefront start'
        }
        title={
          logoDestination === 'barbers'
            ? 'Back to top (click again for storefront)'
            : 'Back to storefront start'
        }
        className="spring-press fixed top-3 left-4 sm:top-4 sm:left-6 z-40 inline-flex items-center justify-center rounded-[2px] cursor-pointer opacity-90 hover:opacity-100 transition-opacity duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F4F0]/60"
      >
        <img
          src={ASSETS.logo}
          alt="Steel Blade Barbershop"
          className="h-10 sm:h-12 w-auto object-contain mix-blend-screen drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)]"
        />
      </button>

      {/* Single floating Quick Book button in the top-right corner (hidden while in the booking section) */}
      <button
        type="button"
        onClick={handleScrollToServicesChart}
        tabIndex={showQuickBook ? 0 : -1}
        aria-hidden={!showQuickBook}
        className={`spring-press fixed top-4 right-4 sm:top-5 sm:right-6 z-40 inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-[2px] bg-[#F5F4F0] text-[#0A0B0D] font-sans font-semibold text-xs tracking-[0.03em] hover:bg-[#FFFFFF] cursor-pointer shadow-[0_12px_30px_rgba(0,0,0,0.55)] transition-all duration-300 ${
          showQuickBook
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 -translate-y-2 pointer-events-none'
        }`}
      >
        <span>Quick Book</span>
        {isBelowBooking ? (
          <ArrowUp className="w-3.5 h-3.5" />
        ) : (
          <ArrowDown className="w-3.5 h-3.5" />
        )}
      </button>

      {/* Single continuous scrollable experience */}
      <main>
        <PhotorealisticWalkthrough
          onScrollToBarbers={handleScrollToServicesChart}
          onSettleScrollTo={handleSettleScrollTo}
        />
        <BarberComparisonSection />
        <MeetUsSection />
        <CompactEstimatorSection />
        <BalancedReviewsSection />
        <GiftCardSection />
      </main>

      <MarqueeLogoFooter onOpenLegalModal={setActiveLegalModal} />

      <LegalModal
        modalId={activeLegalModal}
        onClose={() => setActiveLegalModal(null)}
      />
    </div>
  );
}

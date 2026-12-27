import React from 'react';
import {
  ASSETS,
  SHOP_INFO,
  SHOP_LINKS,
  type LegalModalId,
} from '../data/barbershop';

interface MarqueeLogoFooterProps {
  onOpenLegalModal: (id: LegalModalId) => void;
}

const MARQUEE_ITEMS = [0, 1, 2, 3, 4, 5];

/**
 * Full-width infinite smooth-scrolling logo marquee footer repeating
 * the official STEEL BLADE BARBERSHOP crest & wordmark alongside
 * address, hours, phone, email, and essential links.
 */
export function MarqueeLogoFooter({ onOpenLegalModal }: MarqueeLogoFooterProps) {
  return (
    <footer className="w-full bg-[#090A0D] overflow-hidden">
      {/* Infinite smooth marquee band */}
      <div
        aria-hidden="true"
        className="w-full border-b border-[#1E2026] py-8 sm:py-10 overflow-hidden select-none"
      >
        <div className="marquee-track flex w-max items-center">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              className="flex shrink-0 items-center gap-10 sm:gap-14 pr-10 sm:pr-14"
            >
              {MARQUEE_ITEMS.map((item) => (
                <div
                  key={`${dup}-${item}`}
                  className="flex items-center gap-5 shrink-0"
                >
                  <img
                    src={ASSETS.logo}
                    alt=""
                    className="h-12 sm:h-16 w-auto object-contain mix-blend-screen opacity-90"
                  />
                  <span className="font-display font-extrabold uppercase tracking-[0.04em] text-[clamp(2.2rem,5.2vw,4.6rem)] leading-none text-[#F5F4F0] whitespace-nowrap">
                    STEEL BLADE BARBERSHOP
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C89B54] shrink-0" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Essential contact, hours, and legal links */}
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
          <div className="md:col-span-5 space-y-4">
            <img
              src={ASSETS.logo}
              alt="Steel Blade Barbershop official logo"
              className="h-12 w-auto object-contain mix-blend-screen"
            />
            <p className="text-sm text-[#B8B6AF] leading-relaxed max-w-[38ch]">
              {SHOP_INFO.address}
              <br />
              <span className="text-[#8C8981] tabular-nums">
                {SHOP_INFO.shopHoursSummary}
              </span>
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <a
                href={SHOP_LINKS.phoneHref}
                className="text-[#F5F4F0] hover:text-[#C89B54] tabular-nums transition-colors"
              >
                {SHOP_INFO.phoneDisplay}
              </a>
              <a
                href={SHOP_LINKS.emailHref}
                className="text-[#F5F4F0] hover:text-[#C89B54] transition-colors break-all"
              >
                {SHOP_INFO.emailDisplay}
              </a>
            </div>
          </div>

          <div className="md:col-span-4 space-y-2.5 text-sm">
            <p className="text-[11px] uppercase tracking-[0.1em] text-[#7E7C76] font-semibold mb-3">
              Links
            </p>
            <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-[#C7C5BE]">
              <a href="#barbers" className="hover:text-[#F5F4F0] transition-colors">
                Barbers
              </a>
              <a
                href={SHOP_LINKS.giftCard}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#F5F4F0] transition-colors"
              >
                Gift Cards
              </a>
              <a href="#meet-us" className="hover:text-[#F5F4F0] transition-colors">
                Meet Us
              </a>
              <a
                href={SHOP_LINKS.yelp}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#F5F4F0] transition-colors"
              >
                Yelp Reviews
              </a>
              <a href="#estimator" className="hover:text-[#F5F4F0] transition-colors">
                Estimator
              </a>
              <a
                href={SHOP_LINKS.shopInstagram}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#F5F4F0] transition-colors"
              >
                Instagram
              </a>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="text-[11px] uppercase tracking-[0.1em] text-[#7E7C76] font-semibold mb-3">
              Visit
            </p>
            <a
              href={SHOP_LINKS.maps}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-[#C7C5BE] hover:text-[#F5F4F0] transition-colors"
            >
              Get Directions ↗
            </a>
            <a
              href={SHOP_LINKS.bookAmeet}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-[#C7C5BE] hover:text-[#F5F4F0] transition-colors"
            >
              Book with Ameet ↗
            </a>
            <a
              href={SHOP_LINKS.bookJosh}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-[#C7C5BE] hover:text-[#F5F4F0] transition-colors"
            >
              Book with Josh ↗
            </a>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#1E2026] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px] text-[#7E7C76]">
          <p>© 2026 {SHOP_INFO.name}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onOpenLegalModal('terms')}
              className="hover:text-[#F5F4F0] cursor-pointer transition-colors"
            >
              Terms &amp; Cancellation
            </button>
            <button
              type="button"
              onClick={() => onOpenLegalModal('privacy')}
              className="hover:text-[#F5F4F0] cursor-pointer transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onOpenLegalModal('safety')}
              className="hover:text-[#F5F4F0] cursor-pointer transition-colors"
            >
              Safety, Support &amp; Accessibility
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

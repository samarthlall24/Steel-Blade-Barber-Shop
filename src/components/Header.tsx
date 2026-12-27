import React, { useEffect, useState } from 'react';
import { ASSETS, SHOP_INFO, SHOP_LINKS } from '../data/barbershop';
import { MenuMorphIcon } from './InteractivePrimitives';

const NAV_ITEMS = [
  { href: '#tour', label: 'Tour' },
  { href: '#barbers', label: 'Meet Us' },
  { href: '#services', label: 'Services' },
  { href: '#gift-cards', label: 'Gift Cards' },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="sticky top-0 z-40 w-full">
      {/* Relocation announcement bar — kept compact so sticky height stays well under 15% on mobile */}
      <div className="w-full bg-[#181A1E] border-b border-[#C89B54]/40">
        <div className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 py-1.5 flex items-center justify-center text-center">
          <p className="text-[11px] sm:text-xs leading-snug text-[#F3F1EC]">
            <span className="hidden md:inline font-semibold text-[#C89B54] mr-1">
              IMPORTANT ANNOUNCEMENT:
            </span>
            <span className="hidden md:inline text-[#D5D2CA]">
              Steel Blade Barbershop has moved to a bigger location! Now open at{' '}
            </span>
            <span className="md:hidden font-semibold text-[#C89B54] mr-1">Moved:</span>
            <a
              href={SHOP_LINKS.maps}
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-link editorial-link-underlined text-[#F3F1EC] hover:text-[#D8AE6A] font-medium"
            >
              <span className="hidden sm:inline">{SHOP_INFO.address}</span>
              <span className="sm:hidden">{SHOP_INFO.streetShort}, Livermore</span>
              <span className="link-arrow text-[0.85em]" aria-hidden="true">↗</span>
            </a>
            <span className="hidden lg:inline text-[#B9B6AE] ml-1.5">
              (Officially reopened {SHOP_INFO.reopenedDate}).
            </span>
          </p>
        </div>
      </div>

      {/* Strict 3-zone top bar contract: [Brand] — [4 nav links] — [1 primary action] */}
      <header className="w-full bg-[#0F1012]/94 backdrop-blur-md border-b border-[#2A2D34]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Official Steel Blade emblem + wordmark */}
          <a
            href="#home"
            className="inline-flex items-center gap-2.5 font-display text-xl sm:text-2xl font-bold tracking-[0.04em] text-[#F3F1EC] whitespace-nowrap shrink-0 hover:text-[#C89B54] transition-colors"
          >
            <img
              src={ASSETS.logo}
              alt=""
              aria-hidden="true"
              className="h-9 sm:h-10 w-auto object-contain mix-blend-screen shrink-0"
            />
            <span>STEEL BLADE</span>
          </a>

          {/* Zone 2: 4 clean single-line text navigation links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#B9B6AE]"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="editorial-link hover:text-[#F3F1EC] whitespace-nowrap shrink-0 py-1"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: 1 primary action on desktop, menu morph trigger on mobile */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#services"
              className="hidden sm:inline-flex spring-press brass-surface items-center justify-center rounded-sm px-4 py-2 text-xs font-semibold tracking-[0.02em] whitespace-nowrap shrink-0 min-h-[36px]"
            >
              Book Now
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden spring-press inline-flex items-center justify-center w-10 h-10 rounded-sm border border-[#2A2D34] bg-[#181A1E] text-[#F3F1EC] hover:border-[#C89B54]/60"
            >
              <MenuMorphIcon open={menuOpen} />
            </button>
          </div>
        </div>

        {/* Mobile menu drawer */}
        <div
          id="mobile-nav-drawer"
          className="expand-panel md:hidden bg-[#121316] border-b border-[#2A2D34]"
          data-open={menuOpen ? 'true' : 'false'}
        >
          <div className="expand-panel-inner">
            <nav aria-label="Mobile" className="px-4 py-4 flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="py-3 px-2 text-base font-medium text-[#F3F1EC] border-b border-[#2A2D34]/60 hover:text-[#C89B54] transition-colors flex items-center justify-between"
                >
                  <span>{item.label}</span>
                  <span className="text-[#938F87] text-sm" aria-hidden="true">→</span>
                </a>
              ))}
              <div className="pt-4 grid grid-cols-2 gap-3">
                <a
                  href={SHOP_LINKS.bookAmeet}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className="brass-surface spring-press text-center py-3 px-3 rounded-sm text-sm font-semibold whitespace-nowrap"
                >
                  Book Ameet ↗
                </a>
                <a
                  href={SHOP_LINKS.bookJosh}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className="spring-press text-center py-3 px-3 rounded-sm text-sm font-medium bg-[#181A1E] border border-[#2A2D34] text-[#F3F1EC] whitespace-nowrap"
                >
                  Book Josh ↗
                </a>
              </div>
            </nav>
          </div>
        </div>
      </header>
    </div>
  );
}

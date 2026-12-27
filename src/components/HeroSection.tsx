import React from 'react';
import { SHOP_INFO, SHOP_LINKS } from '../data/barbershop';
import { EditorialLink, MagneticBookButton } from './InteractivePrimitives';
import { Razor3DCenterpiece } from './Razor3DCenterpiece';

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative w-full overflow-hidden border-b border-[#2A2D34] bg-[#0F1012]"
    >
      {/* Subtle architectural grid hairline ambiance */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #C89B54 1px, transparent 1px), linear-gradient(to bottom, #C89B54 1px, transparent 1px)',
          backgroundSize: '88px 88px',
        }}
      />

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left column: High-contrast editorial proposition */}
          <div className="lg:col-span-6 flex flex-col items-start">
            <p className="text-xs sm:text-sm text-[#B9B6AE] tracking-[0.02em] mb-4">
              <span>Downtown Livermore, CA</span>
              <span className="mx-2 text-[#C89B54]" aria-hidden="true">·</span>
              <span>Reopened {SHOP_INFO.reopenedDate}</span>
            </p>

            <h1 className="font-display font-bold text-[#F3F1EC] text-[clamp(2.65rem,5.2vw,4.35rem)] leading-[0.98] tracking-[-0.01em] max-w-[17ch]">
              Precision Cuts &amp; Classic Craft in Downtown Livermore.
            </h1>

            <p className="mt-5 text-base sm:text-[17px] leading-[1.6] text-[#B9B6AE] max-w-[52ch]">
              Appointment-only grooming studio specializing in tailored fades, modern scissor cuts, and hot-towel straight-razor shaves.
            </p>

            {/* Primary magnetic & expanding booking CTAs */}
            <div className="mt-8 w-full sm:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5">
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

            {/* Quiet supporting meta links below the buttons */}
            <div className="mt-8 pt-6 border-t border-[#2A2D34] w-full flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm text-[#B9B6AE]">
              <EditorialLink
                href={SHOP_LINKS.yelp}
                className="text-[#F3F1EC] hover:text-[#C89B54]"
              >
                <span className="tabular-nums font-semibold text-[#C89B54]">
                  {SHOP_INFO.yelpRating}★
                </span>
                <span className="ml-1.5 text-[#B9B6AE]">
                  on Yelp ({SHOP_INFO.yelpReviewCount}+ reviews)
                </span>
              </EditorialLink>
              <EditorialLink
                href={SHOP_LINKS.phoneHref}
                external={false}
                showArrow={false}
                className="tabular-nums hover:text-[#F3F1EC]"
              >
                {SHOP_INFO.phoneDisplay}
              </EditorialLink>
              <a
                href="#estimator"
                className="editorial-link text-[#B9B6AE] hover:text-[#C89B54]"
              >
                <span>Build Custom Estimate</span>
                <span className="link-arrow" aria-hidden="true">↓</span>
              </a>
            </div>
          </div>

          {/* Right column: 3D scroll & pointer-choreographed straight razor centerpiece */}
          <div className="lg:col-span-6 w-full">
            <Razor3DCenterpiece />
          </div>
        </div>
      </div>
    </section>
  );
}

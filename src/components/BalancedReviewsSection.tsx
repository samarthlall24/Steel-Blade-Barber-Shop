import React from 'react';
import { ArrowUpRight, Instagram, Star } from 'lucide-react';
import { BARBER_CATALOG } from '../config/barberCatalog';
import { SHOP_INFO, SHOP_LINKS } from '../data/barbershop';
import { RollingNumber } from './InteractivePrimitives';

/**
 * Unified "Socials" section directly underneath Meet Us & Service Price Estimator:
 * One cohesive obsidian panel split cleanly by a hairline divider:
 * Left  — Follow Us on Instagram (shop + both barbers equally)
 * Right — Reviews on Yelp (4.8 out of 5 stars with filled star icon)
 */
export function BalancedReviewsSection() {
  return (
    <section
      id="social-reviews"
      className="w-full bg-[#0F1013] border-b border-[#1E2026]"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-20 sm:py-24">
        <div className="mb-10 sm:mb-12">
          <h2 className="font-display font-bold uppercase text-[#F5F4F0] text-[clamp(2.4rem,4.6vw,3.85rem)] leading-[0.95] tracking-[-0.015em]">
            Socials
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#A3A19B] max-w-[52ch]">
            Follow our latest cuts on Instagram and read verified client reviews on Yelp.
          </p>
        </div>

        {/* Single unified panel divided left (Instagram) and right (Yelp) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#23252C] bg-[#111216] border border-[#23252C] rounded-[3px] overflow-hidden">
          {/* LEFT: Follow Us on Instagram */}
          <div className="flex flex-col justify-between p-7 sm:p-9 lg:p-10">
            <div>
              <div className="flex items-center justify-between gap-4 mb-5">
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#C89B54]">
                  <Instagram className="w-4 h-4" />
                  <span>Follow Us</span>
                </span>
                <span className="text-xs text-[#7E7C76]">Instagram</span>
              </div>

              <h3 className="font-display font-bold uppercase text-[#F5F4F0] text-[clamp(1.85rem,3vw,2.65rem)] leading-[0.98]">
                Follow Us on Instagram
              </h3>
              <p className="mt-3 text-sm text-[#A3A19B] leading-relaxed max-w-[46ch]">
                Check out our latest cuts, studio updates, and daily chair work right here in Downtown Livermore.
              </p>

              <div className="mt-7 divide-y divide-[#20222A] border-t border-b border-[#20222A]">
                {/* Official Shop Instagram */}
                <a
                  href={SHOP_LINKS.shopInstagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group py-4 flex items-center justify-between gap-4 text-sm transition-colors hover:text-[#FFFFFF]"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#F5F4F0] group-hover:text-[#C89B54] transition-colors">
                      Steel Blade Barbershop
                    </p>
                    <p className="text-xs text-[#8C8981] mt-0.5 truncate">
                      @_steelbladebarbershop_ · Official Shop
                    </p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#8C8981] group-hover:text-[#C89B54] shrink-0 transition-colors" />
                </a>

                {/* Equal-weight barber Instagram accounts */}
                {BARBER_CATALOG.map((barber) => (
                  <a
                    key={barber.id}
                    href={barber.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group py-4 flex items-center justify-between gap-4 text-sm transition-colors hover:text-[#FFFFFF]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={barber.portraitMobileUrl ?? barber.portraitUrl}
                        alt={barber.name}
                        loading="lazy"
                        decoding="async"
                        className="h-9 w-9 rounded-[2px] object-cover object-top shrink-0 border border-[#2A2D36]"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-[#F5F4F0] group-hover:text-[#C89B54] transition-colors">
                          {barber.name}
                        </p>
                        <p className="text-xs text-[#8C8981] mt-0.5 truncate">
                          {barber.handle}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#8C8981] group-hover:text-[#C89B54] shrink-0 transition-colors" />
                  </a>
                ))}
              </div>
            </div>

            <div className="mt-7 pt-2">
              <a
                href={SHOP_LINKS.shopInstagram}
                target="_blank"
                rel="noopener noreferrer"
                className="spring-press inline-flex w-full sm:w-auto items-center justify-center gap-2 px-6 py-3.5 rounded-[2px] bg-[#F5F4F0] text-[#0A0B0D] font-semibold text-xs tracking-[0.03em] whitespace-nowrap hover:bg-[#FFFFFF]"
              >
                <Instagram className="w-3.5 h-3.5 shrink-0" />
                <span>Follow on Instagram</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
              </a>
            </div>
          </div>

          {/* RIGHT: Verified Yelp Reviews */}
          <div className="flex flex-col justify-between p-7 sm:p-9 lg:p-10">
            <div>
              <div className="flex items-center justify-between gap-4 mb-5">
                <span
                  className="inline-flex items-center gap-1 text-[#C89B54]"
                  aria-label="4.8 out of 5 stars"
                >
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-[#C89B54] text-[#C89B54]" />
                  ))}
                </span>
                <span className="text-xs text-[#7E7C76]">Yelp</span>
              </div>

              <h3 className="font-display font-bold uppercase text-[#F5F4F0] text-[clamp(1.85rem,3vw,2.65rem)] leading-[0.98]">
                Reviews on Yelp
              </h3>
              <p className="mt-3 text-sm text-[#A3A19B] leading-relaxed max-w-[46ch]">
                Read authentic, unedited reviews from our Downtown Livermore clients — never fabricated or cherry-picked.
              </p>

              <div className="mt-7 py-5 px-5 bg-[#0D0E12] border border-[#20222A] rounded-[3px] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="flex items-center gap-2 font-display font-bold text-4xl sm:text-5xl text-[#F5F4F0] leading-none">
                    <RollingNumber value={SHOP_INFO.yelpRating} decimals={1} />
                    <Star
                      aria-hidden="true"
                      className="w-7 h-7 sm:w-8 sm:h-8 fill-[#C89B54] text-[#C89B54] shrink-0"
                    />
                  </p>
                  <p className="mt-2 text-xs font-medium text-[#E6E4DE] tabular-nums">
                    {SHOP_INFO.yelpRating.toFixed(1)} out of 5 stars
                  </p>
                  <p className="mt-0.5 text-[11px] uppercase tracking-[0.08em] text-[#8C8981] tabular-nums">
                    Across {SHOP_INFO.yelpReviewCount}+ Verified Reviews
                  </p>
                </div>
                <p className="text-xs sm:text-sm text-[#B8B6AF] leading-relaxed sm:text-right max-w-[24ch]">
                  Known for sharp fades, unhurried chair time, and our clean downtown studio.
                </p>
              </div>

              {/* Symmetrical booking / mention row */}
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {BARBER_CATALOG.map((barber) => (
                  <a
                    key={barber.id}
                    href={SHOP_LINKS.yelp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-2 px-4 py-3 rounded-[2px] border border-[#20222A] bg-[#0D0E12] hover:border-[#C89B54]/70 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#F5F4F0] truncate">
                        {barber.name}
                      </p>
                      <p className="text-[11px] text-[#8C8981]">
                        See Yelp mentions
                      </p>
                    </div>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#8C8981] group-hover:text-[#C89B54] shrink-0 transition-colors" />
                  </a>
                ))}
              </div>
            </div>

            <div className="mt-7 pt-2">
              <a
                href={SHOP_LINKS.yelp}
                target="_blank"
                rel="noopener noreferrer"
                className="spring-press inline-flex w-full sm:w-auto items-center justify-center gap-2 px-6 py-3.5 rounded-[2px] border border-[#2F333D] bg-[#0D0E12] text-[#F5F4F0] font-semibold text-xs tracking-[0.03em] whitespace-nowrap hover:border-[#C89B54] transition-colors"
              >
                <span>Read Verified Reviews on Yelp</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#C89B54] shrink-0" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

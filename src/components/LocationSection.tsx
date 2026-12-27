import React from 'react';
import { ASSETS, SHOP_INFO, SHOP_LINKS } from '../data/barbershop';
import { EditorialLink } from './InteractivePrimitives';

export function LocationSection() {
  return (
    <section
      id="location"
      className="w-full border-b border-[#2A2D34] bg-[#121316]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Real exterior storefront photography */}
          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[300px] sm:min-h-[380px] overflow-hidden rounded-sm border border-[#2A2D34] bg-[#181A1E]">
              <img
                src={ASSETS.tourExterior}
                alt="Exterior storefront of Steel Blade Barbershop at 167 S P Street, Suite B in Downtown Livermore"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.025]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F1012]/80 via-transparent to-transparent"
              />
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-2 text-xs text-[#F3F1EC]">
                <div className="flex items-center gap-3">
                  <img
                    src={ASSETS.logo}
                    alt=""
                    aria-hidden="true"
                    className="h-10 w-auto object-contain mix-blend-screen"
                  />
                  <span>Suite B · Downtown Livermore</span>
                </div>
                <span className="tabular-nums text-[#C89B54]">Reopened {SHOP_INFO.reopenedDate}</span>
              </div>
            </div>
          </div>

          {/* Location story & direct directions */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <div>
              <p className="text-xs text-[#C89B54] font-medium tracking-[0.03em] mb-3">
                The Bigger Location
              </p>
              <h2 className="font-display font-bold text-[#F3F1EC] text-[clamp(2rem,3.6vw,3rem)] leading-[1.02]">
                More space, the same sharp standard.
              </h2>
              <p className="mt-5 text-[15px] sm:text-base leading-[1.65] text-[#B9B6AE]">
                Previously on Third Street, Steel Blade Barbershop has moved into our larger studio at 167 S P Street, Suite B — built with dedicated stations, a relaxed leather couch lounge, and twin back shampoo chairs.
              </p>
            </div>

            <div className="border-t border-[#2A2D34] divide-y divide-[#2A2D34] text-sm">
              <div className="py-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                <span className="text-[#938F87]">Address</span>
                <EditorialLink
                  href={SHOP_LINKS.maps}
                  underlined
                  className="text-[#F3F1EC] hover:text-[#C89B54] sm:text-right"
                >
                  {SHOP_INFO.address}
                </EditorialLink>
              </div>
              <div className="py-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                <span className="text-[#938F87]">Shop Hours</span>
                <span className="text-[#F3F1EC] tabular-nums">{SHOP_INFO.shopHoursSummary}</span>
              </div>
              <div className="py-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                <span className="text-[#938F87]">Phone</span>
                <EditorialLink
                  href={SHOP_LINKS.phoneHref}
                  external={false}
                  showArrow={false}
                  className="text-[#F3F1EC] hover:text-[#C89B54] tabular-nums"
                >
                  {SHOP_INFO.phoneDisplay}
                </EditorialLink>
              </div>
              <div className="py-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                <span className="text-[#938F87]">Gift Cards</span>
                <EditorialLink
                  href={SHOP_LINKS.giftCard}
                  className="text-[#C89B54] hover:text-[#D8AE6A]"
                >
                  Order Official eGift Card
                </EditorialLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

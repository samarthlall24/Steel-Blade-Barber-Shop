import React from 'react';
import { ArrowUpRight, Clock, MapPin, Phone, Car } from 'lucide-react';
import { ASSETS, SHOP_INFO, SHOP_LINKS } from '../data/barbershop';

/**
 * Clean side-by-side "Meet Us" story & Unit 167 B studio info sitting directly
 * beneath the symmetrical barber comparison.
 */
export function MeetUsSection() {
  return (
    <section
      id="meet-us"
      className="w-full bg-[#0F1013] border-b border-[#1E2026]"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-20 sm:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left: High-res exterior photo */}
          <div className="lg:col-span-6">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[3px] border border-[#23252C] bg-[#16181D]">
              <img
                src="/assets/opt/cover-twilight.webp"
                srcSet="/assets/opt/cover-twilight-m.webp 1440w, /assets/opt/cover-twilight.webp 1920w"
                sizes="(min-width: 1024px) 50vw, 100vw"
                alt="Steel Blade Barbershop storefront at 167 S P Street, Suite B in Downtown Livermore"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-center brightness-[1.08] contrast-[1.05] saturate-[1.08]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0B0D]/45 via-transparent to-transparent"
              />
              <img
                src={ASSETS.logo}
                alt="Steel Blade Barbershop"
                className="absolute bottom-4 left-5 h-10 w-auto object-contain mix-blend-screen"
              />
            </div>
          </div>

          {/* Right: Story & practical shop details */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <h2 className="font-display font-bold uppercase text-[#F5F4F0] text-[clamp(2.3rem,4.4vw,3.65rem)] leading-[0.96]">
                Meet Us in Downtown Livermore
              </h2>
              <p className="mt-5 text-sm sm:text-base text-[#B8B6AF] leading-relaxed max-w-[54ch]">
                We founded Steel Blade Barbershop in 2023 on Third Street and expanded into Suite B on South P Street. We built this space for unhurried cuts, honest conversation, and disciplined blade work right here in Downtown Livermore.
              </p>
            </div>

            <div className="mt-8 border-t border-[#23252C] divide-y divide-[#20222A] text-sm">
              <div className="py-4 flex items-start justify-between gap-4">
                <span className="inline-flex items-center gap-2 text-[#8C8981] shrink-0">
                  <MapPin className="w-4 h-4 text-[#C89B54]" />
                  <span>Address</span>
                </span>
                <a
                  href={SHOP_LINKS.maps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-right text-[#F5F4F0] hover:text-[#C89B54] transition-colors"
                >
                  <span>{SHOP_INFO.address}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>

              <div className="py-4 flex items-start justify-between gap-4">
                <span className="inline-flex items-center gap-2 text-[#8C8981] shrink-0">
                  <Clock className="w-4 h-4 text-[#C89B54]" />
                  <span>Hours</span>
                </span>
                <span className="text-right text-[#F5F4F0] tabular-nums">
                  {SHOP_INFO.shopHoursSummary}
                </span>
              </div>

              <div className="py-4 flex items-start justify-between gap-4">
                <span className="inline-flex items-center gap-2 text-[#8C8981] shrink-0">
                  <Phone className="w-4 h-4 text-[#C89B54]" />
                  <span>Phone</span>
                </span>
                <a
                  href={SHOP_LINKS.phoneHref}
                  className="text-right text-[#F5F4F0] hover:text-[#C89B54] tabular-nums transition-colors"
                >
                  {SHOP_INFO.phoneDisplay}
                </a>
              </div>

              <div className="py-4 flex items-start justify-between gap-4">
                <span className="inline-flex items-center gap-2 text-[#8C8981] shrink-0">
                  <Car className="w-4 h-4 text-[#C89B54]" />
                  <span>Parking &amp; Visits</span>
                </span>
                <span className="text-right text-[#D5D3CC] max-w-[36ch]">
                  Free street &amp; plaza parking out front · Appointments preferred, call for walk-ins
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { BARBER_CATALOG } from '../config/barberCatalog';
import { formatCurrency } from '../utils/services';

/**
 * Strictly symmetrical 50/50 side-by-side barber comparison.
 * Equal portrait sizing, equal column height, equal typography weight,
 * and every single service row is a direct hyperlink to that exact booking URL.
 */
export function BarberComparisonSection() {
  return (
    <section
      id="barbers"
      className="w-full bg-[#0A0B0D] border-b border-[#1E2026]"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 py-20 sm:py-28">
        <div className="max-w-2xl mb-14 sm:mb-16">
          <h2 className="font-display font-bold uppercase text-[#F5F4F0] text-[clamp(2.5rem,5vw,4.25rem)] leading-[0.94] tracking-[-0.015em]">
            Choose Your Barber
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#A3A19B] leading-relaxed">
            Select any service below to book directly with us at 167 S P Street, Suite B.
          </p>
        </div>

        {/* Strictly symmetrical 50/50 grid — equal width, equal height, zero favoritism */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10 items-stretch">
          {BARBER_CATALOG.map((barber) => (
            <article
              key={barber.id}
              data-testid={`barber-col-${barber.id}`}
              className="flex flex-col h-full bg-[#111216] border border-[#23252C] rounded-[3px] overflow-hidden"
            >
              {/* Equal square high-resolution portrait frame for faster side-by-side comparison */}
              <div className="relative aspect-square w-full bg-[#17191E] overflow-hidden shrink-0">
                <img
                  src={barber.portraitUrl}
                  srcSet={
                    barber.portraitMobileUrl
                      ? `${barber.portraitMobileUrl} 720w, ${barber.portraitUrl} 1200w`
                      : undefined
                  }
                  sizes="(min-width: 768px) 50vw, 100vw"
                  alt={barber.portraitAlt}
                  decoding="async"
                  className="h-full w-full object-cover object-top brightness-[1.04] contrast-[1.03] saturate-[1.04] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.02]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#111216] via-[#111216]/25 to-transparent"
                />
              </div>

              {/* Equal-height profile summary block */}
              <div className="flex flex-col flex-1 px-6 sm:px-8 pt-6 pb-8">
                <div className="flex flex-col md:min-h-[214px]">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-display font-bold uppercase text-3xl sm:text-4xl text-[#F5F4F0] leading-none tracking-[0.01em]">
                      {barber.name}
                    </h3>
                    <a
                      href={barber.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-[#A3A19B] hover:text-[#F5F4F0] whitespace-nowrap transition-colors"
                    >
                      {barber.handle}
                    </a>
                  </div>

                  <p className="mt-1.5 text-xs uppercase tracking-[0.12em] text-[#C89B54] font-medium">
                    {barber.role}
                  </p>

                  <p className="mt-4 text-sm text-[#C7C5BE] leading-relaxed">
                    {barber.bio}
                  </p>

                  <div className="mt-auto pt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs border-t border-[#20222A]">
                    <div>
                      <p className="text-[#7E7C76] uppercase tracking-[0.08em] text-[10px] mb-1">
                        Specialties
                      </p>
                      <p className="text-[#E6E4DE] leading-snug">{barber.specialty}</p>
                    </div>
                    <div>
                      <p className="text-[#7E7C76] uppercase tracking-[0.08em] text-[10px] mb-1">
                        Availability
                      </p>
                      <p className="text-[#E6E4DE] leading-snug tabular-nums">
                        {barber.availability}
                      </p>
                      <p className="text-[#9A9891] mt-0.5">{barber.paymentNote}</p>
                    </div>
                  </div>
                </div>

                {/* Direct Services & Prices Chart */}
                <div
                  data-services-chart="true"
                  className="mt-6 pt-7 border-t border-[#2A2D36] flex-1 flex flex-col scroll-mt-0"
                >
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.12em] text-[#9A9891] mb-2">
                    <span className="font-semibold text-[#F5F4F0]">
                      Services &amp; Pricing
                    </span>
                    <span className="tabular-nums">
                      {barber.services.length} Services
                    </span>
                  </div>

                  <div className="divide-y divide-[#20222A]">
                    {barber.services.map((svc) => (
                      <a
                        key={svc.id}
                        href={svc.bookingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between gap-4 py-3.5 text-sm transition-colors hover:bg-[#181A20] -mx-3 px-3 rounded-[2px]"
                      >
                        <div className="min-w-0">
                          <span className="block font-medium text-[#F5F4F0] group-hover:text-[#FFFFFF]">
                            {svc.name}
                          </span>
                          <span className="block mt-0.5 text-xs text-[#8C8981] tabular-nums">
                            {svc.durationLabel}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-semibold text-[#F5F4F0] tabular-nums">
                            {formatCurrency(svc.price)}
                          </span>
                          <ArrowUpRight
                            aria-hidden="true"
                            className="w-4 h-4 text-[#C89B54] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          />
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

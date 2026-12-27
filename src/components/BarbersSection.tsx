import React, { useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { ASSETS, BARBERS, type BarberId } from '../data/barbershop';
import {
  EditorialLink,
  MagneticBookButton,
} from './InteractivePrimitives';

const BARBER_ORDER: BarberId[] = ['ameet', 'josh'];

/**
 * Immersive full-bleed "Meet Us" showcase inspired by editorial reels:
 * NO flat 2-column card grid. Features a wide dark cinematic stage with the
 * barbers' real attached photographs, directional transitions, authentic bios
 * from steelbladebarbershop.com, and the official Steel Blade crest.
 */
export function BarbersSection() {
  const [activeId, setActiveId] = useState<BarberId>('ameet');
  const [slideDir, setSlideDir] = useState<'right' | 'left'>('right');
  const [showMore, setShowMore] = useState(false);
  const switchKeyRef = useRef(0);

  const selectBarber = (nextId: BarberId) => {
    if (nextId === activeId) return;
    const prevIdx = BARBER_ORDER.indexOf(activeId);
    const nextIdx = BARBER_ORDER.indexOf(nextId);
    setSlideDir(nextIdx > prevIdx ? 'right' : 'left');
    switchKeyRef.current += 1;
    setActiveId(nextId);
    setShowMore(false);
  };

  const active = BARBERS[activeId];
  const activeIndex = BARBER_ORDER.indexOf(activeId);

  return (
    <section
      id="barbers"
      className="relative w-full border-b border-[#2A2D34] bg-[#0F1012] overflow-hidden"
    >
      {/* Subtle ambient background glow tied to the active portrait */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20 transition-opacity duration-700"
      >
        <img
          src={active.craftImage}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center blur-3xl scale-110"
        />
        <div className="absolute inset-0 bg-[#0F1012]/82" />
      </div>

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        {/* Top bar: Section label + sliding barber switcher */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#2A2D34]">
          <div className="flex items-center gap-4">
            <img
              src={ASSETS.logo}
              alt="Steel Blade Barbershop crest"
              className="hidden sm:block h-12 w-auto object-contain mix-blend-screen opacity-90"
            />
            <div>
              <p className="text-xs text-[#C89B54] font-medium tracking-[0.03em] mb-1.5">
                Meet Us
              </p>
              <h2 className="font-display font-bold text-[#F3F1EC] text-[clamp(2.2rem,4.2vw,3.5rem)] leading-[0.98]">
                The Barbers Behind the Blade.
              </h2>
            </div>
          </div>

          {/* Sliding brass indicator switcher */}
          <div
            role="tablist"
            aria-label="Select barber profile"
            className="relative inline-grid grid-cols-2 p-1 bg-[#181A1E]/90 border border-[#2A2D34] rounded-sm w-full sm:w-auto sm:min-w-[290px]"
          >
            <span
              aria-hidden="true"
              className="absolute top-1 bottom-1 left-1 rounded-xs brass-surface transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none"
              style={{
                width: 'calc((100% - 8px) / 2)',
                transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
              }}
            />
            {BARBER_ORDER.map((id) => {
              const barber = BARBERS[id];
              const isSelected = activeId === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => selectBarber(id)}
                  className={`relative z-10 spring-press px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer rounded-xs transition-colors ${
                    isSelected
                      ? 'text-[#0F1012]'
                      : 'text-[#B9B6AE] hover:text-[#F3F1EC]'
                  }`}
                >
                  {barber.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Full-bleed immersive spotlight stage (NOT a 2-column card grid) */}
        <div
          key={`${activeId}-${switchKeyRef.current}`}
          className={`pt-10 sm:pt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center ${
            slideDir === 'right' ? 'tab-slide-right' : 'tab-slide-left'
          }`}
        >
          {/* Left: Real portrait framed with ambient dark depth + Steel Blade logo stamp */}
          <div className="lg:col-span-5 flex justify-center lg:justify-start">
            <div className="relative w-full max-w-[440px] aspect-[4/5] rounded-sm overflow-hidden border border-[#C89B54]/35 bg-[#141619] shadow-[0_28px_70px_rgba(0,0,0,0.68)]">
              {/* Soft ambient fill behind tighter crops */}
              <img
                src={active.craftImage}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover blur-xl scale-110 opacity-40"
              />
              <img
                src={active.craftImage}
                alt={active.craftImageAlt}
                referrerPolicy="no-referrer"
                className="relative w-full h-full object-cover object-top"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F1012]/90 via-transparent to-transparent"
              />
              {/* Bottom editorial frame stamp */}
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] text-[#C89B54] font-medium">
                    {active.craftCaption}
                  </p>
                  {active.paymentNote && (
                    <p className="text-[11px] text-[#F3F1EC] mt-0.5">
                      {active.paymentNote}
                    </p>
                  )}
                </div>
                <img
                  src={ASSETS.logo}
                  alt=""
                  aria-hidden="true"
                  className="h-10 w-auto object-contain mix-blend-screen opacity-80 shrink-0"
                />
              </div>
            </div>
          </div>

          {/* Right: Editorial profile narrative, hours, and booking action */}
          <div className="lg:col-span-7 flex flex-col items-start">
            <div className="flex items-baseline justify-between gap-4 w-full">
              <p className="text-sm text-[#B9B6AE]">
                <span className="text-[#F3F1EC] font-medium">{active.role}</span>
                <span className="mx-2 text-[#C89B54]" aria-hidden="true">·</span>
                <EditorialLink
                  href={active.instagramUrl}
                  showArrow={false}
                  className="text-[#C89B54] hover:text-[#D8AE6A]"
                >
                  {active.handle}
                </EditorialLink>
              </p>
              <span className="font-display font-bold text-4xl sm:text-5xl text-[#C89B54]/80 tabular-nums leading-none">
                0{activeIndex + 1}
              </span>
            </div>

            <h3 className="mt-2 font-display font-bold text-[#F3F1EC] text-[clamp(2.8rem,5vw,4.5rem)] leading-[0.95]">
              {active.name}
            </h3>

            <p className="mt-5 text-base sm:text-lg leading-[1.68] text-[#E5E2DA] max-w-[58ch]">
              {active.shortBio}
            </p>

            {/* Authentic full website bio */}
            <div className="mt-5 w-full max-w-[60ch] border-t border-b border-[#2A2D34]">
              <button
                type="button"
                onClick={() => setShowMore((prev) => !prev)}
                aria-expanded={showMore}
                className="spring-press w-full py-3.5 flex items-center justify-between text-sm font-medium text-[#F3F1EC] hover:text-[#C89B54] transition-colors cursor-pointer"
              >
                <span>{showMore ? 'Show less' : `Read more about ${active.shortName}`}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#C89B54] transition-transform duration-300 ${
                    showMore ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <div className="expand-panel" data-open={showMore ? 'true' : 'false'}>
                <div className="expand-panel-inner">
                  <div className="pb-4 space-y-3 text-sm leading-[1.68] text-[#B9B6AE]">
                    {active.fullBio.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Specialties & Hours */}
            <div className="mt-6 w-full max-w-[60ch] grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div>
                <p className="text-xs text-[#938F87] uppercase tracking-[0.06em] mb-2">
                  Specialties
                </p>
                <p className="text-[#D5D2CA] leading-relaxed">
                  {active.specialties.join(' · ')}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#938F87] uppercase tracking-[0.06em] mb-2">
                  Schedule
                </p>
                <div className="space-y-1">
                  {active.hoursLines.map((row) => (
                    <div
                      key={row.days}
                      className="flex items-baseline justify-between gap-4 text-xs sm:text-sm"
                    >
                      <span className="text-[#938F87]">{row.days}</span>
                      <span className="text-[#F3F1EC] tabular-nums">{row.hours}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <MagneticBookButton
                href={active.bookingUrl}
                label={`Book Appointment with ${active.shortName}`}
                revealText="Schedule Now"
                variant="primary"
              />
              <EditorialLink
                href={active.instagramUrl}
                className="text-sm text-[#B9B6AE] hover:text-[#F3F1EC]"
              >
                Follow {active.handle}
              </EditorialLink>
            </div>
          </div>
        </div>

        {/* Bottom tactile quick-selector strip with real photo thumbnails */}
        <div className="mt-12 pt-8 border-t border-[#2A2D34] grid grid-cols-1 sm:grid-cols-2 gap-4">
          {BARBER_ORDER.map((id, idx) => {
            const b = BARBERS[id];
            const isSelected = activeId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => selectBarber(id)}
                className={`spring-press group flex items-center gap-4 p-3 rounded-sm border text-left cursor-pointer transition-colors ${
                  isSelected
                    ? 'border-[#C89B54] bg-[#181A1E]'
                    : 'border-[#2A2D34] bg-[#121316]/80 hover:border-[#4A4E59]'
                }`}
              >
                <img
                  src={b.craftImage}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-xs object-cover object-top shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] tabular-nums text-[#C89B54] font-semibold">
                    0{idx + 1} · {b.role}
                  </p>
                  <p className="font-display font-bold text-2xl text-[#F3F1EC] leading-tight">
                    {b.name}
                  </p>
                  <p className="text-xs text-[#938F87] truncate">
                    {id === 'ameet' ? '4 Services · $50–$90' : '8 Services · $30–$90 · Cash preferred'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

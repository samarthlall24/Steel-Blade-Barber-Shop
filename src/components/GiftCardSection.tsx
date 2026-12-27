import React, { useRef, useState } from 'react';
import {
  ASSETS,
  GIFT_CARD_OPTIONS,
  SHOP_INFO,
  SHOP_LINKS,
} from '../data/barbershop';
import {
  EditorialLink,
  MagneticBookButton,
  RollingNumber,
} from './InteractivePrimitives';

export function GiftCardSection() {
  const [selectedIdx, setSelectedIdx] = useState(2); // Default $75 (Ameet Adult Haircut)
  const cardRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);

  const selected = GIFT_CARD_OPTIONS[selectedIdx];

  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const rect = el.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width - 0.5;
    const ry = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(1100px) rotateX(${(-ry * 10).toFixed(2)}deg) rotateY(${(rx * 12).toFixed(2)}deg)`;
    if (sheenRef.current) {
      sheenRef.current.style.opacity = '0.32';
      sheenRef.current.style.transform = `translate3d(${(rx * 90).toFixed(1)}%, ${(ry * 40).toFixed(1)}%, 0) skewX(-20deg)`;
    }
  };

  const handleCardLeave = () => {
    if (cardRef.current) {
      cardRef.current.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg)';
    }
    if (sheenRef.current) {
      sheenRef.current.style.opacity = '0';
    }
  };

  return (
    <section
      id="gift-cards"
      className="w-full border-b border-[#2A2D34] bg-[#0A0B0D] relative overflow-hidden"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left: Interactive 3D-tilting Obsidian & Brass Gift Card */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div
              onMouseMove={handleCardMove}
              onMouseLeave={handleCardLeave}
              className="w-full max-w-[500px] py-4"
            >
              <div
                ref={cardRef}
                data-testid="gift-card-preview"
                className="relative aspect-[1.586/1] w-full rounded-md border border-[#C89B54]/55 p-6 sm:p-8 flex flex-col justify-between overflow-hidden shadow-[0_32px_70px_rgba(0,0,0,0.7)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
                style={{
                  background:
                    'linear-gradient(135deg, #1E2025 0%, #121316 52%, #0C0D0F 100%)',
                }}
              >
                {/* Brushed diagonal brass metallic sheen */}
                <div
                  ref={sheenRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-y-10 left-1/4 w-1/2 opacity-0 transition-opacity duration-300 will-change-transform"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent 0%, rgba(200,155,84,0.45) 50%, transparent 100%)',
                  }}
                />

                {/* Subtle hairline brass frame inlay */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 rounded-sm border border-[#C89B54]/22"
                />

                {/* Top row: Real official logo + label */}
                <div className="relative z-10 flex items-start justify-between gap-4">
                  <img
                    src={ASSETS.logo}
                    alt="Steel Blade Barbershop official logo"
                    className="h-14 sm:h-16 w-auto object-contain mix-blend-screen"
                  />
                  <div className="text-right">
                    <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C89B54]">
                      Official eGift Card
                    </p>
                    <p className="text-[11px] text-[#938F87] mt-0.5">
                      Downtown Livermore
                    </p>
                  </div>
                </div>

                {/* Bottom row: Rolling face value + location */}
                <div className="relative z-10 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[11px] text-[#938F87] uppercase tracking-[0.08em]">
                      Gift Value
                    </p>
                    <p className="font-display font-bold text-4xl sm:text-5xl text-[#F3F1EC] leading-none mt-1">
                      <RollingNumber value={selected.amount} prefix="$" />
                    </p>
                  </div>
                  <div className="text-right text-[11px] text-[#B9B6AE] leading-snug">
                    <p>{SHOP_INFO.streetShort}</p>
                    <p className="text-[#C89B54]">Redeemable in studio</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Amount selector & Square checkout CTA */}
          <div className="lg:col-span-6">
            <p className="text-xs text-[#C89B54] font-medium tracking-[0.03em] mb-3">
              Gift Cards
            </p>
            <h2 className="font-display font-bold text-[#F3F1EC] text-[clamp(2.2rem,4vw,3.35rem)] leading-[1.0]">
              Give a sharp cut &amp; hot-towel shave.
            </h2>
            <p className="mt-4 text-[15px] text-[#B9B6AE] leading-relaxed max-w-[50ch]">
              Send an official digital gift card in seconds through Square — ready for birthdays, holidays, groomsmen, or anyone due for a fresh fade at our new Suite B location.
            </p>

            {/* Preset amount selector */}
            <div className="mt-7">
              <p className="text-xs text-[#938F87] mb-2.5">Preview a gift amount</p>
              <div
                role="radiogroup"
                aria-label="Gift card amount preview"
                className="grid grid-cols-3 sm:grid-cols-6 gap-2"
              >
                {GIFT_CARD_OPTIONS.map((opt, idx) => {
                  const active = idx === selectedIdx;
                  return (
                    <button
                      key={opt.amount}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedIdx(idx)}
                      className={`spring-press py-2.5 px-2 rounded-sm text-sm font-semibold tabular-nums border cursor-pointer transition-colors ${
                        active
                          ? 'brass-surface border-[#C89B54]'
                          : 'bg-[#181A1E] border-[#2A2D34] text-[#D5D2CA] hover:border-[#C89B54]/60 hover:text-[#F3F1EC]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <p
                data-testid="gift-card-covers"
                className="mt-3 text-sm text-[#D5D2CA]"
              >
                <span className="text-[#C89B54] font-medium tabular-nums mr-1.5">
                  {selected.label}
                </span>
                <span>— {selected.covers}.</span>
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <MagneticBookButton
                href={SHOP_LINKS.giftCard}
                label="Buy a Gift Card"
                revealText="Order on Square"
                variant="primary"
              />
              <EditorialLink
                href={SHOP_LINKS.giftCard}
                className="text-xs text-[#B9B6AE] hover:text-[#F3F1EC]"
              >
                Custom amount on Square
              </EditorialLink>
            </div>

            <p className="mt-5 text-[11px] text-[#938F87] leading-relaxed">
              Gift card purchases are processed securely on Square. Custom amounts, instant email delivery, and scheduled send dates are available at checkout.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

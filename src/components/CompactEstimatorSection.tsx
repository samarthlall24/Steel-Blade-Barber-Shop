import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import {
  BARBER_CATALOG,
  computeCatalogEstimate,
} from '../config/barberCatalog';
import { formatCurrency, formatDuration } from '../utils/services';
import { RollingNumber } from './InteractivePrimitives';
import { type BarberId } from '../data/barbershop';

/**
 * Compact interactive Service Price Estimator.
 * Users pick either barber (equal footing), check multiple services, and
 * instantly view their estimated total + duration with a direct booking button.
 */
export function CompactEstimatorSection() {
  const [selectedBarberId, setSelectedBarberId] = useState<BarberId>('ameet');
  const [checkedIds, setCheckedIds] = useState<string[]>(['ameet-adult-cut']);

  const barber = useMemo(
    () =>
      BARBER_CATALOG.find((b) => b.id === selectedBarberId) ?? BARBER_CATALOG[0],
    [selectedBarberId]
  );

  const handleSelectBarber = (nextId: BarberId) => {
    if (nextId === selectedBarberId) return;
    setSelectedBarberId(nextId);
    const nextBarber = BARBER_CATALOG.find((b) => b.id === nextId);
    setCheckedIds(nextBarber ? [nextBarber.services[0].id] : []);
  };

  const toggleService = (serviceId: string) => {
    setCheckedIds((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  const estimate = useMemo(
    () => computeCatalogEstimate(barber, checkedIds),
    [barber, checkedIds]
  );

  return (
    <section
      id="estimator"
      className="w-full bg-[#0A0B0D] border-b border-[#1E2026]"
    >
      <div className="max-w-[960px] mx-auto px-5 sm:px-8 py-20 sm:py-28">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="font-display font-bold uppercase text-[#F5F4F0] text-[clamp(2.2rem,4.2vw,3.4rem)] leading-[0.96]">
              Service Price Estimator
            </h2>
            <p className="mt-3 text-sm text-[#A3A19B]">
              Pick a barber and check services to preview your visit total.
            </p>
          </div>

          {/* Equal-weight barber switcher */}
          <div
            role="tablist"
            aria-label="Choose barber for price estimate"
            className="inline-grid grid-cols-2 p-1 rounded-[3px] border border-[#262932] bg-[#111216] w-full sm:w-auto sm:min-w-[260px]"
          >
            {BARBER_CATALOG.map((entry) => {
              const active = entry.id === selectedBarberId;
              return (
                <button
                  key={entry.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectBarber(entry.id)}
                  className={`py-2 px-4 text-xs font-semibold rounded-[2px] whitespace-nowrap cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#F5F4F0] text-[#0A0B0D]'
                      : 'text-[#A3A19B] hover:text-[#F5F4F0]'
                  }`}
                >
                  {entry.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact checkable calculator card */}
        <div className="bg-[#111216] border border-[#23252C] rounded-[3px] overflow-hidden">
          <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#20222A]">
            {barber.services.map((svc) => {
              const checked = checkedIds.includes(svc.id);
              return (
                <button
                  key={svc.id}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => toggleService(svc.id)}
                  className={`flex items-center justify-between gap-3 px-5 py-4 text-left border-b border-[#20222A] last:border-b-0 sm:[&:nth-last-child(-n+2)]:border-b-0 cursor-pointer transition-colors ${
                    checked
                      ? 'bg-[#191B22] text-[#F5F4F0]'
                      : 'bg-transparent text-[#C7C5BE] hover:bg-[#16181E]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      aria-hidden="true"
                      className={`h-4 w-4 rounded-[2px] border flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? 'border-[#C89B54] bg-[#C89B54] text-[#0A0B0D]'
                          : 'border-[#3C3F4A] bg-[#0D0E12]'
                      }`}
                    >
                      {checked && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                    <div className="min-w-0">
                      <span className="block text-sm font-medium truncate">
                        {svc.name}
                      </span>
                      <span className="block text-[11px] text-[#7E7C76] tabular-nums">
                        {svc.durationLabel}
                      </span>
                    </div>
                  </div>
                  <span className="text-sm font-semibold tabular-nums shrink-0 text-[#F5F4F0]">
                    {formatCurrency(svc.price)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Summary footer */}
          <div className="px-6 py-5 bg-[#0D0E12] border-t border-[#23252C] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-baseline gap-8">
              <div>
                <p className="text-[11px] uppercase tracking-[0.08em] text-[#7E7C76]">
                  Estimated Total
                </p>
                <p
                  data-testid="estimator-total-price"
                  className="font-display font-bold text-3xl sm:text-4xl text-[#F5F4F0] leading-none mt-1"
                >
                  <RollingNumber value={estimate.totalPrice} decimals={2} prefix="$" />
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.08em] text-[#7E7C76]">
                  Est. Time
                </p>
                <p className="font-display font-bold text-2xl sm:text-3xl text-[#C89B54] tabular-nums leading-none mt-1">
                  {estimate.totalMinutes > 0
                    ? formatDuration(estimate.totalMinutes)
                    : '0 min'}
                </p>
              </div>
            </div>

            <a
              href={barber.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="spring-press inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-[2px] bg-[#F5F4F0] text-[#0A0B0D] font-semibold text-sm hover:bg-[#FFFFFF] whitespace-nowrap"
            >
              <span>Book with {barber.name.split(' ')[0]}</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        <p className="mt-4 text-[11px] text-[#7E7C76]">
          Estimates run strictly in your browser. Final pricing and open chair times are confirmed on Square when you book.
        </p>
      </div>
    </section>
  );
}

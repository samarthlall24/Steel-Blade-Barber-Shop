import React, { useMemo, useState } from 'react';
import { GripVertical, Plus, Trash2, X } from 'lucide-react';
import { BARBERS, SERVICES, type ServiceItem } from '../data/barbershop';
import {
  calculateEstimatorSummary,
  formatCurrency,
  formatDuration,
  type EstimatorEntry,
} from '../utils/services';
import {
  EditorialLink,
  MagneticBookButton,
  RollingNumber,
} from './InteractivePrimitives';

interface EstimatorSectionProps {
  entries: EstimatorEntry[];
  onAddService: (service: ServiceItem) => void;
  onRemoveEntry: (instanceId: string) => void;
  onClearAll: () => void;
}

export function EstimatorSection({
  entries,
  onAddService,
  onRemoveEntry,
  onClearAll,
}: EstimatorSectionProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const summary = useMemo(() => calculateEstimatorSummary(entries), [entries]);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    // Prevent flicker when dragging over child elements
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const id =
      e.dataTransfer.getData('application/x-steel-blade-service') ||
      e.dataTransfer.getData('text/plain');
    const found = SERVICES.find((s) => s.id === id);
    if (found) {
      onAddService(found);
    }
  };

  const quickPalette = useMemo(
    () => [
      SERVICES.find((s) => s.id === 'ameet-adult-cut')!,
      SERVICES.find((s) => s.id === 'ameet-beard-trim')!,
      SERVICES.find((s) => s.id === 'josh-haircut')!,
      SERVICES.find((s) => s.id === 'josh-face-shave')!,
      SERVICES.find((s) => s.id === 'josh-head-shave')!,
      SERVICES.find((s) => s.id === 'josh-teen-cut')!,
    ],
    []
  );

  return (
    <section
      id="estimator"
      className="w-full border-b border-[#2A2D34] bg-[#0F1012]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs text-[#C89B54] font-medium tracking-[0.03em] mb-3">
              Custom Cut &amp; Shave Estimator
            </p>
            <h2 className="font-display font-bold text-[#F3F1EC] text-[clamp(2.2rem,4vw,3.35rem)] leading-[1.0]">
              Plan your visit before you book.
            </h2>
          </div>
          <p className="text-sm text-[#B9B6AE] max-w-[42ch] leading-relaxed">
            Drag services from the menu above or pick from the quick tray below to preview combined time and cost. Remove any item anytime — you can restore it in one click.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left: Draggable quick-add service shelf */}
          <div className="lg:col-span-5 bg-[#181A1E] border border-[#2A2D34] rounded-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-[#2A2D34] flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#F3F1EC]">
                Popular Services
              </h3>
              <span className="text-xs text-[#938F87]">Drag or click +</span>
            </div>
            <div className="divide-y divide-[#2A2D34]">
              {quickPalette.map((service) => (
                <div
                  key={service.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData(
                      'application/x-steel-blade-service',
                      service.id
                    );
                    e.dataTransfer.setData('text/plain', service.id);
                    e.dataTransfer.effectAllowed = 'copy';
                  }}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#1E2126] transition-colors cursor-grab active:cursor-grabbing"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <GripVertical
                      className="w-4 h-4 text-[#6D6A63] shrink-0"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#F3F1EC] truncate">
                        {service.name}
                      </p>
                      <p className="text-xs text-[#938F87] tabular-nums">
                        {BARBERS[service.barberId].shortName} · {service.durationLabel}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-semibold text-[#F3F1EC] tabular-nums">
                      {formatCurrency(service.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAddService(service)}
                      aria-label={`Add ${service.name} (${BARBERS[service.barberId].shortName}) to estimator`}
                      className="spring-press inline-flex items-center justify-center w-8 h-8 rounded-sm border border-[#2A2D34] text-[#C89B54] hover:border-[#C89B54] hover:bg-[#C89B54]/12 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Drag-and-drop bundle tray */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            data-testid="estimator-tray"
            className={`lg:col-span-7 rounded-sm border transition-all duration-200 bg-[#181A1E] ${
              isDragOver
                ? 'border-[#C89B54] bg-[#1E2126] ring-1 ring-[#C89B54]/50'
                : 'border-[#2A2D34]'
            }`}
          >
            <div className="px-6 py-4 border-b border-[#2A2D34] flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-[#F3F1EC]">
                  Your Bundle Estimate
                </h3>
                <p className="text-xs text-[#938F87] mt-0.5 tabular-nums">
                  {summary.count === 0
                    ? 'Drop services here to start'
                    : `${summary.count} ${summary.count === 1 ? 'service' : 'services'} selected`}
                </p>
              </div>
              {summary.count > 0 && (
                <button
                  type="button"
                  onClick={onClearAll}
                  className="spring-press inline-flex items-center gap-1.5 text-xs text-[#938F87] hover:text-[#F3F1EC] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear all</span>
                </button>
              )}
            </div>

            {/* Tray list or clean empty drop-zone */}
            <div className="min-h-[210px]">
              {entries.length === 0 ? (
                <div className="px-6 py-14 flex flex-col items-center justify-center text-center">
                  <p className="text-sm font-medium text-[#D5D2CA]">
                    {isDragOver
                      ? 'Release to add this service to your estimate'
                      : 'Drag and drop services here'}
                  </p>
                  <p className="mt-1.5 text-xs text-[#938F87] max-w-[34ch]">
                    Or click the + button next to any cut, beard trim, or hot-towel shave to calculate total time and price.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#2A2D34]">
                  {entries.map((entry) => (
                    <li
                      key={entry.instanceId}
                      className="service-sort-enter px-6 py-4 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#F3F1EC] truncate">
                          {entry.service.name}
                        </p>
                        <p className="text-xs text-[#938F87] tabular-nums mt-0.5">
                          <span>{BARBERS[entry.service.barberId].name}</span>
                          <span className="mx-1.5 text-[#C89B54]" aria-hidden="true">·</span>
                          <span>{entry.service.durationLabel}</span>
                          {entry.service.barberId === 'josh' && (
                            <span className="ml-2 text-[#C89B54]">Cash preferred</span>
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-4 shrink-0">
                        <span className="text-sm font-semibold text-[#F3F1EC] tabular-nums">
                          {formatCurrency(entry.service.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveEntry(entry.instanceId)}
                          aria-label={`Remove ${entry.service.name} from estimate`}
                          className="spring-press inline-flex items-center justify-center w-8 h-8 rounded-sm border border-[#2A2D34] text-[#938F87] hover:text-[#F3F1EC] hover:border-[#C89B54]/60 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Totals bar */}
            <div className="px-6 py-5 border-t border-[#2A2D34] bg-[#141619] grid grid-cols-2 gap-6 items-end">
              <div>
                <p className="text-xs text-[#938F87] mb-1">Estimated Time</p>
                <p
                  data-testid="estimator-total-duration"
                  className="font-display font-bold text-2xl sm:text-3xl text-[#F3F1EC] tabular-nums leading-none"
                >
                  {formatDuration(summary.totalMinutes)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[#938F87] mb-1">Estimated Total</p>
                <p
                  data-testid="estimator-total-price"
                  className="font-display font-bold text-3xl sm:text-4xl text-[#C89B54] leading-none"
                >
                  <RollingNumber value={summary.totalPrice} decimals={2} prefix="$" />
                </p>
              </div>
            </div>

            {/* Booking handoff actions */}
            <div className="px-6 py-5 border-t border-[#2A2D34] flex flex-col gap-3">
              {summary.barberIds.length > 0 ? (
                <div className="flex flex-wrap items-center gap-3">
                  {summary.barberIds.map((barberId) => (
                    <MagneticBookButton
                      key={barberId}
                      href={BARBERS[barberId].bookingUrl}
                      label={`Book ${BARBERS[barberId].shortName} (${formatCurrency(
                        summary.byBarber[barberId].totalPrice
                      )})`}
                      revealText="Schedule Now"
                      variant={barberId === 'ameet' ? 'primary' : 'secondary'}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-4 text-xs text-[#938F87]">
                  <EditorialLink
                    href={BARBERS.ameet.bookingUrl}
                    className="text-[#F3F1EC] hover:text-[#C89B54]"
                  >
                    Book with Ameet
                  </EditorialLink>
                  <EditorialLink
                    href={BARBERS.josh.bookingUrl}
                    className="text-[#F3F1EC] hover:text-[#C89B54]"
                  >
                    Book with Josh
                  </EditorialLink>
                </div>
              )}

              <p className="text-[11px] text-[#938F87] leading-relaxed">
                This estimator runs strictly in your browser — no personal data is collected or saved here. Appointments and payments are processed securely through Square.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

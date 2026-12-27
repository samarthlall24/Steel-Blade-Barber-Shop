import React, { useMemo, useRef, useState } from 'react';
import { ChevronDown, GripVertical, Plus } from 'lucide-react';
import {
  BARBERS,
  SERVICES,
  SHOP_INFO,
  type BarberId,
  type ServiceItem,
} from '../data/barbershop';
import {
  computeBarberStats,
  formatCurrency,
  formatDuration,
  getServicesForBarber,
  sortServices,
  type SortMode,
} from '../utils/services';
import {
  EditorialLink,
  RollingNumber,
  SpotlightCard,
} from './InteractivePrimitives';

export type ServiceTabId = 'ameet' | 'josh' | 'compare';

const TAB_ORDER: ServiceTabId[] = ['ameet', 'josh', 'compare'];

const TAB_LABELS: { id: ServiceTabId; label: string }[] = [
  { id: 'ameet', label: 'Ameet Singh' },
  { id: 'josh', label: 'Josh Moore' },
  { id: 'compare', label: 'Side-by-Side' },
];

const SORT_OPTIONS: { id: SortMode; label: string }[] = [
  { id: 'recommended', label: 'Recommended' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'duration-asc', label: 'Duration' },
];

interface ServicesSectionProps {
  onAddServiceToEstimator: (service: ServiceItem) => void;
  estimatorCount: number;
}

export function ServicesSection({
  onAddServiceToEstimator,
  estimatorCount,
}: ServicesSectionProps) {
  const [activeTab, setActiveTab] = useState<ServiceTabId>('ameet');
  const [slideDir, setSlideDir] = useState<'right' | 'left'>('right');
  const [sortMode, setSortMode] = useState<SortMode>('recommended');
  const [expandedServiceId, setExpandedServiceId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const tabKeyRef = useRef(0);

  const switchTab = (next: ServiceTabId) => {
    if (next === activeTab) return;
    const prevIdx = TAB_ORDER.indexOf(activeTab);
    const nextIdx = TAB_ORDER.indexOf(next);
    // Micro-interaction #9: Direction-aware horizontal content slide
    setSlideDir(nextIdx > prevIdx ? 'right' : 'left');
    tabKeyRef.current += 1;
    setActiveTab(next);
    setExpandedServiceId(null);
  };

  const ameetStats = useMemo(() => computeBarberStats(SERVICES, 'ameet'), []);
  const joshStats = useMemo(() => computeBarberStats(SERVICES, 'josh'), []);

  const displayedStats =
    activeTab === 'ameet'
      ? {
          count: ameetStats.serviceCount,
          minPrice: ameetStats.minPrice,
          avgPrice: ameetStats.avgPrice,
          maxMinutes: ameetStats.maxMinutes,
        }
      : activeTab === 'josh'
        ? {
            count: joshStats.serviceCount,
            minPrice: joshStats.minPrice,
            avgPrice: joshStats.avgPrice,
            maxMinutes: joshStats.maxMinutes,
          }
        : {
            count: ameetStats.serviceCount + joshStats.serviceCount,
            minPrice: Math.min(ameetStats.minPrice, joshStats.minPrice),
            avgPrice: Math.round(
              SERVICES.reduce((sum, s) => sum + s.price, 0) / SERVICES.length
            ),
            maxMinutes: Math.max(ameetStats.maxMinutes, joshStats.maxMinutes),
          };

  const activeServices = useMemo(() => {
    if (activeTab === 'compare') return [];
    return sortServices(getServicesForBarber(SERVICES, activeTab), sortMode);
  }, [activeTab, sortMode]);

  const ameetSorted = useMemo(
    () => sortServices(getServicesForBarber(SERVICES, 'ameet'), sortMode),
    [sortMode]
  );
  const joshSorted = useMemo(
    () => sortServices(getServicesForBarber(SERVICES, 'josh'), sortMode),
    [sortMode]
  );

  const activeTabIndex = TAB_ORDER.indexOf(activeTab);

  const handleDragStart = (e: React.DragEvent, service: ServiceItem) => {
    setDraggingId(service.id);
    e.dataTransfer.setData('application/x-steel-blade-service', service.id);
    e.dataTransfer.setData('text/plain', service.id);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDragEnd = () => {
    setDraggingId(null);
  };

  const renderServiceCard = (service: ServiceItem, index: number) => {
    const isExpanded = expandedServiceId === service.id;
    const isDragging = draggingId === service.id;

    return (
      <SpotlightCard
        key={`${service.id}-${sortMode}`}
        draggable
        onDragStart={(e) => handleDragStart(e, service)}
        onDragEnd={handleDragEnd}
        style={{ animationDelay: `${Math.min(index * 32, 220)}ms` }}
        className={`service-sort-enter rounded-sm transition-all duration-200 hover:border-[#C89B54]/55 ${
          isDragging ? 'opacity-50 scale-[0.985] border-[#C89B54]' : ''
        }`}
      >
        <div className="p-5 sm:p-6 flex flex-col gap-3">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-2.5 min-w-0">
              <span
                title="Drag to Custom Estimator tray"
                aria-hidden="true"
                className="mt-1 hidden sm:inline-flex text-[#6D6A63] hover:text-[#C89B54] cursor-grab active:cursor-grabbing shrink-0"
              >
                <GripVertical className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <h3 className="text-base sm:text-[17px] font-semibold text-[#F3F1EC] leading-snug">
                  {service.name}
                </h3>
                <p className="mt-1 text-xs text-[#938F87] tabular-nums">
                  <span>{BARBERS[service.barberId].name}</span>
                  <span className="mx-1.5 text-[#C89B54]" aria-hidden="true">·</span>
                  <span>{service.durationLabel}</span>
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <p className="text-lg sm:text-xl font-semibold text-[#F3F1EC] tabular-nums leading-none">
                {formatCurrency(service.price)}
              </p>
            </div>
          </div>

          <p className="text-sm text-[#B9B6AE] leading-relaxed sm:pl-6.5">
            {service.summary}
          </p>

          {/* Expanding service description */}
          <div className="sm:pl-6.5">
            <div className="expand-panel" data-open={isExpanded ? 'true' : 'false'}>
              <div className="expand-panel-inner">
                <p className="pt-2 pb-3 text-sm text-[#D5D2CA] leading-relaxed border-t border-[#2A2D34]/80 mt-2">
                  {service.details}
                </p>
              </div>
            </div>

            <div className="pt-3 mt-1 border-t border-[#2A2D34]/70 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedServiceId(isExpanded ? null : service.id)
                  }
                  aria-expanded={isExpanded}
                  className="spring-press inline-flex items-center gap-1 text-xs font-medium text-[#938F87] hover:text-[#F3F1EC] cursor-pointer py-1"
                >
                  <span>{isExpanded ? 'Less info' : 'Details'}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-250 ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => onAddServiceToEstimator(service)}
                  className="spring-press inline-flex items-center gap-1 text-xs font-medium text-[#C89B54] hover:text-[#D8AE6A] cursor-pointer py-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add to Estimate</span>
                </button>
              </div>

              <EditorialLink
                href={service.bookingUrl}
                className="text-xs font-semibold text-[#F3F1EC] hover:text-[#C89B54]"
                ariaLabel={`Book ${service.name} with ${BARBERS[service.barberId].name}`}
              >
                Book with {BARBERS[service.barberId].shortName}
              </EditorialLink>
            </div>
          </div>
        </div>
      </SpotlightCard>
    );
  };

  return (
    <section
      id="services"
      className="w-full border-b border-[#2A2D34] bg-[#121316]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        {/* Heading + interactive tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10">
          <div>
            <p className="text-xs text-[#C89B54] font-medium tracking-[0.03em] mb-3">
              Service Menu &amp; Pricing
            </p>
            <h2 className="font-display font-bold text-[#F3F1EC] text-[clamp(2.2rem,4vw,3.35rem)] leading-[1.0]">
              Clear rates, booked direct.
            </h2>
          </div>

          {/* Micro-interaction #2: Smooth sliding brass tab indicator */}
          <div
            role="tablist"
            aria-label="Choose barber menu"
            className="relative inline-grid grid-cols-3 p-1 bg-[#181A1E] border border-[#2A2D34] rounded-sm w-full sm:w-auto sm:min-w-[360px]"
          >
            <span
              aria-hidden="true"
              className="absolute top-1 bottom-1 left-1 rounded-xs brass-surface transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] pointer-events-none"
              style={{
                width: 'calc((100% - 8px) / 3)',
                transform: `translate3d(${activeTabIndex * 100}%, 0, 0)`,
              }}
            />
            {TAB_LABELS.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => switchTab(tab.id)}
                  className={`relative z-10 spring-press px-3 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer rounded-xs transition-colors ${
                    isSelected
                      ? 'text-[#0F1012]'
                      : 'text-[#B9B6AE] hover:text-[#F3F1EC]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Rolling number stats row — micro-interaction #3 */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#2A2D34] bg-[#181A1E] rounded-sm divide-y lg:divide-y-0 lg:divide-x divide-[#2A2D34] mb-8">
          <div className="p-5 sm:p-6">
            <p className="text-xs text-[#938F87] mb-1">Services Shown</p>
            <p className="font-display font-bold text-3xl sm:text-4xl text-[#F3F1EC] leading-none">
              <RollingNumber value={displayedStats.count} />
            </p>
          </div>
          <div className="p-5 sm:p-6 border-l border-[#2A2D34] lg:border-l-0">
            <p className="text-xs text-[#938F87] mb-1">Starting Rate</p>
            <p className="font-display font-bold text-3xl sm:text-4xl text-[#C89B54] leading-none">
              <RollingNumber value={displayedStats.minPrice} prefix="$" />
            </p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-xs text-[#938F87] mb-1">Average Service</p>
            <p className="font-display font-bold text-3xl sm:text-4xl text-[#F3F1EC] leading-none">
              <RollingNumber value={displayedStats.avgPrice} prefix="$" />
            </p>
          </div>
          <div className="p-5 sm:p-6 border-l border-[#2A2D34] lg:border-l-0">
            <p className="text-xs text-[#938F87] mb-1">Verified Rating</p>
            <p className="font-display font-bold text-3xl sm:text-4xl text-[#F3F1EC] leading-none">
              <RollingNumber value={SHOP_INFO.yelpRating} decimals={1} suffix="★" />
              <span className="ml-2 font-sans text-xs font-normal text-[#938F87] tabular-nums">
                {SHOP_INFO.yelpReviewCount}+
              </span>
            </p>
          </div>
        </div>

        {/* Sort controls & estimator jump */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#938F87] mr-1">Sort by:</span>
            {SORT_OPTIONS.map((opt) => {
              const active = sortMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSortMode(opt.id)}
                  className={`spring-press px-3 py-1.5 text-xs font-medium rounded-sm border whitespace-nowrap cursor-pointer transition-colors ${
                    active
                      ? 'border-[#C89B54] bg-[#C89B54]/12 text-[#F3F1EC]'
                      : 'border-[#2A2D34] bg-[#181A1E] text-[#B9B6AE] hover:text-[#F3F1EC] hover:border-[#3A3E48]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4 text-xs text-[#938F87]">
            <span className="hidden sm:inline">Drag any service card into the Estimator below</span>
            <a
              href="#estimator"
              className="editorial-link text-[#C89B54] hover:text-[#D8AE6A] font-medium whitespace-nowrap"
            >
              <span>Estimator ({estimatorCount})</span>
              <span className="link-arrow" aria-hidden="true">↓</span>
            </a>
          </div>
        </div>

        {/* Direction-aware sliding tab panel */}
        <div
          key={`${activeTab}-${tabKeyRef.current}`}
          className={slideDir === 'right' ? 'tab-slide-right' : 'tab-slide-left'}
        >
          {activeTab !== 'compare' ? (
            <div>
              {activeTab === 'josh' && (
                <p className="mb-5 text-sm text-[#C89B54] bg-[#181A1E] border border-[#2A2D34] rounded-sm px-4 py-3">
                  Note from Josh Moore: Accessible client-building rates across all hair textures and lengths. <span className="font-semibold text-[#F3F1EC]">Cash preferred.</span>
                </p>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                {activeServices.map((service, idx) => renderServiceCard(service, idx))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              {(['ameet', 'josh'] as BarberId[]).map((barberId) => {
                const barber = BARBERS[barberId];
                const list = barberId === 'ameet' ? ameetSorted : joshSorted;
                const stats = barberId === 'ameet' ? ameetStats : joshStats;
                return (
                  <div
                    key={barberId}
                    className="bg-[#181A1E] border border-[#2A2D34] rounded-sm overflow-hidden"
                  >
                    <div className="p-6 border-b border-[#2A2D34] flex flex-wrap items-baseline justify-between gap-4">
                      <div>
                        <p className="text-xs text-[#938F87] mb-1">
                          {barber.role}
                          {barber.paymentNote ? ` · ${barber.paymentNote}` : ''}
                        </p>
                        <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#F3F1EC]">
                          {barber.name}
                        </h3>
                      </div>
                      <div className="text-right text-xs text-[#B9B6AE] tabular-nums">
                        <p>{stats.serviceCount} services</p>
                        <p className="text-[#C89B54]">
                          {formatCurrency(stats.minPrice)} – {formatCurrency(stats.maxPrice)} ·{' '}
                          {formatDuration(stats.minMinutes)}–{formatDuration(stats.maxMinutes)}
                        </p>
                      </div>
                    </div>

                    <div className="divide-y divide-[#2A2D34]">
                      {list.map((service) => (
                        <div
                          key={`${service.id}-${sortMode}`}
                          draggable
                          onDragStart={(e) => handleDragStart(e, service)}
                          onDragEnd={handleDragEnd}
                          className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#1E2126]/70 transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#F3F1EC] truncate">
                              {service.name}
                            </p>
                            <p className="text-xs text-[#938F87] tabular-nums mt-0.5">
                              {service.durationLabel}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-sm font-semibold text-[#F3F1EC] tabular-nums">
                              {formatCurrency(service.price)}
                            </span>
                            <button
                              type="button"
                              onClick={() => onAddServiceToEstimator(service)}
                              aria-label={`Add ${service.name} with ${barber.shortName} to estimate`}
                              className="spring-press inline-flex items-center justify-center w-8 h-8 rounded-sm border border-[#2A2D34] text-[#C89B54] hover:border-[#C89B54] hover:bg-[#C89B54]/10 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="p-5 bg-[#141619] border-t border-[#2A2D34] flex items-center justify-between gap-4">
                      <span className="text-xs text-[#938F87]">
                        {barber.id === 'ameet' ? 'Tue–Sat by appt' : 'Cash preferred'}
                      </span>
                      <EditorialLink
                        href={barber.bookingUrl}
                        className="text-sm font-semibold text-[#C89B54] hover:text-[#D8AE6A]"
                      >
                        Book with {barber.shortName}
                      </EditorialLink>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { ASSETS, type LegalModalId, type ServiceItem } from '../data/barbershop';
import { type EstimatorEntry } from '../utils/services';
import { type DrawerSectionId } from '../config/walkthroughMedia';
import { BarbersSection } from './BarbersSection';
import { ServicesSection } from './ServicesSection';
import { EstimatorSection } from './EstimatorSection';
import { GiftCardSection } from './GiftCardSection';
import { ReviewsAndContactSection } from './ReviewsAndContactSection';
import { FooterAndSlicedLogo } from './FooterAndSlicedLogo';

interface StudioDrawerProps {
  activeSection: DrawerSectionId;
  onClose: () => void;
  onChangeSection: (section: Exclude<DrawerSectionId, null>) => void;
  onOpenLegalModal: (id: LegalModalId) => void;
  estimatorEntries: EstimatorEntry[];
  onAddService: (service: ServiceItem) => void;
  onRemoveEntry: (instanceId: string) => void;
  onClearAll: () => void;
}

const DRAWER_TABS: { id: Exclude<DrawerSectionId, null>; label: string }[] = [
  { id: 'meet', label: 'Meet Us' },
  { id: 'services', label: 'Services & Estimator' },
  { id: 'gift-cards', label: 'Gift Cards' },
  { id: 'info', label: 'Reviews & Info' },
];

/**
 * Fluid slide-over drawer keeping the entire website anchored inside the single continuous
 * 3D experience while giving instant access to real barber bios, full pricing/estimator,
 * Square Gift Cards, verified Yelp reviews, contact, and legal policies.
 * Uses solid opaque matte dark surface (zero backdrop-filter over WebGL canvas).
 */
export function StudioDrawer({
  activeSection,
  onClose,
  onChangeSection,
  onOpenLegalModal,
  estimatorEntries,
  onAddService,
  onRemoveEntry,
  onClearAll,
}: StudioDrawerProps) {
  useEffect(() => {
    if (!activeSection) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeSection, onClose]);

  if (!activeSection) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Steel Blade Barbershop studio details"
      className="fixed inset-0 z-50 flex flex-col bg-[#0F1012]/97 text-[#F3F1EC]"
    >
      {/* Clean top drawer bar with official logo, switcher tabs, and return-to-3D close button */}
      <div className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-8 h-16 border-b border-[#2A2D34] bg-[#0B0C0F]">
        <div className="flex items-center gap-3">
          <img
            src={ASSETS.logo}
            alt="Steel Blade Barbershop"
            className="h-9 w-auto object-contain mix-blend-screen"
          />
          <span className="hidden md:inline font-display font-bold tracking-[0.06em] text-lg text-[#F3F1EC]">
            STEEL BLADE
          </span>
        </div>

        <nav aria-label="Studio sections" className="flex items-center gap-1 overflow-x-auto">
          {DRAWER_TABS.map((tab) => {
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeSection(tab.id)}
                className={`px-3 py-1.5 rounded-sm text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#C89B54] text-[#0F1012] font-semibold'
                    : 'text-[#B9B6AE] hover:text-[#F3F1EC] hover:bg-[#1A1D23]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onClose}
          aria-label="Return to 3D walkthrough"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-[#2F333D] bg-[#16181D] text-xs font-medium text-[#F3F1EC] hover:border-[#C89B54] cursor-pointer shrink-0"
        >
          <span className="hidden sm:inline">Back to Tour</span>
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable interior content */}
      <div className="flex-1 overflow-y-auto">
        {activeSection === 'meet' && <BarbersSection />}
        {activeSection === 'services' && (
          <>
            <ServicesSection
              onAddServiceToEstimator={onAddService}
              estimatorCount={estimatorEntries.length}
            />
            <EstimatorSection
              entries={estimatorEntries}
              onAddService={onAddService}
              onRemoveEntry={onRemoveEntry}
              onClearAll={onClearAll}
            />
          </>
        )}
        {activeSection === 'gift-cards' && <GiftCardSection />}
        {activeSection === 'info' && (
          <>
            <ReviewsAndContactSection />
            <FooterAndSlicedLogo onOpenLegalModal={onOpenLegalModal} />
          </>
        )}
      </div>
    </div>
  );
}

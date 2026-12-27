import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import {
  LEGAL_CONTENT,
  SHOP_INFO,
  SHOP_LINKS,
  type LegalModalId,
} from '../data/barbershop';
import { EditorialLink } from './InteractivePrimitives';

interface LegalModalProps {
  modalId: LegalModalId | null;
  onClose: () => void;
}

export function LegalModal({ modalId, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!modalId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [modalId, onClose]);

  if (!modalId) return null;
  const content = LEGAL_CONTENT[modalId];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#060708]/80 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel relative w-full max-w-[640px] max-h-[85vh] overflow-y-auto rounded-sm bg-[#181A1E] border border-[#2A2D34] text-[#F3F1EC] shadow-2xl">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 px-6 py-5 bg-[#181A1E] border-b border-[#2A2D34]">
          <div>
            <p className="text-xs text-[#C89B54] font-medium mb-1">
              {content.updated}
            </p>
            <h2
              id="legal-modal-title"
              className="font-display font-bold text-2xl sm:text-3xl leading-none"
            >
              {content.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${content.title} dialog`}
            className="spring-press inline-flex items-center justify-center w-9 h-9 rounded-sm border border-[#2A2D34] text-[#B9B6AE] hover:text-[#F3F1EC] hover:border-[#C89B54] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-6 space-y-6 text-sm leading-[1.68] text-[#B9B6AE]">
          <p className="text-[#F3F1EC] text-[15px]">{content.intro}</p>

          {content.sections.map((section) => (
            <div key={section.heading} className="space-y-2.5">
              <h3 className="text-sm font-semibold text-[#F3F1EC]">
                {section.heading}
              </h3>
              {section.body.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          ))}

          <div className="pt-4 border-t border-[#2A2D34] flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <EditorialLink
                href={SHOP_LINKS.emailHref}
                external={false}
                showArrow={false}
                className="text-[#C89B54] hover:text-[#D8AE6A]"
              >
                {SHOP_INFO.emailDisplay}
              </EditorialLink>
              <EditorialLink
                href={SHOP_LINKS.phoneHref}
                external={false}
                showArrow={false}
                className="text-[#F3F1EC] hover:text-[#C89B54] tabular-nums"
              >
                {SHOP_INFO.phoneDisplay}
              </EditorialLink>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="spring-press brass-surface px-4 py-2 rounded-sm text-xs font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

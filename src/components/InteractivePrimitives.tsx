import React, { useEffect, useRef, useState } from 'react';

/**
 * Check reduced-motion preference once safely on the client.
 */
function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Micro-interaction #5 (Magnetic buttons) + #1 (Button press spring)
 * + #8 (Expanding buttons revealing "Schedule Now ↗" on hover)
 * + #7 (Morphing scissors-to-arrow SVG icon).
 */
interface MagneticBookButtonProps {
  href: string;
  label: string;
  revealText?: string;
  variant?: 'primary' | 'secondary';
  className?: string;
  ariaLabel?: string;
  external?: boolean;
  onClick?: () => void;
}

export function MagneticBookButton({
  href,
  label,
  revealText = 'Schedule Now',
  variant = 'primary',
  className = '',
  ariaLabel,
  external = true,
  onClick,
}: MagneticBookButtonProps) {
  const ref = useRef<HTMLAnchorElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });

  const startAnimation = () => {
    if (rafRef.current !== null || prefersReducedMotion()) return;
    const tick = () => {
      const el = ref.current;
      if (!el) {
        rafRef.current = null;
        return;
      }
      const dx = targetRef.current.x - currentRef.current.x;
      const dy = targetRef.current.y - currentRef.current.y;
      currentRef.current.x += dx * 0.22;
      currentRef.current.y += dy * 0.22;
      el.style.transform = `translate3d(${currentRef.current.x.toFixed(2)}px, ${currentRef.current.y.toFixed(2)}px, 0)`;

      if (Math.abs(dx) > 0.08 || Math.abs(dy) > 0.08) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        currentRef.current = { ...targetRef.current };
        el.style.transform = `translate3d(${targetRef.current.x.toFixed(2)}px, ${targetRef.current.y.toFixed(2)}px, 0)`;
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const rect = el.getBoundingClientRect();
    const relX = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
    const relY = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
    targetRef.current = { x: relX * 6, y: relY * 4 };
    startAnimation();
  };

  const handleMouseLeave = () => {
    targetRef.current = { x: 0, y: 0 };
    startAnimation();
  };

  const baseStyles =
    variant === 'primary'
      ? 'brass-surface font-semibold shadow-[0_1px_0_rgba(255,255,255,0.2)_inset]'
      : 'bg-[#181A1E] text-[#F3F1EC] border border-[#2A2D34] hover:border-[#C89B54]/70 hover:bg-[#1E2126] font-medium';

  return (
    <a
      ref={ref}
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      aria-label={ariaLabel ?? `${label} — ${revealText}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={`group spring-press inline-flex items-center justify-center gap-2 rounded-sm px-5 py-3 text-sm tracking-[0.01em] whitespace-nowrap shrink-0 cursor-pointer select-none min-h-[44px] ${baseStyles} ${className}`}
    >
      <span className="inline-flex items-center gap-2">
        <span>{label}</span>
        {revealText && (
          <span className="expand-cta-extra" aria-hidden="true">
            <span className="pl-1 opacity-85">· {revealText}</span>
          </span>
        )}
      </span>
      <ScissorsToArrowIcon
        className="w-4 h-4 shrink-0"
        strokeColor={variant === 'primary' ? '#0F1012' : '#C89B54'}
      />
    </a>
  );
}

/**
 * Micro-interaction #7: Smooth SVG morphing icon (scissors-to-arrow on hover).
 * Uses CSS transform & opacity interpolation on compositor layer for interruptible motion.
 */
export function ScissorsToArrowIcon({
  className = 'w-4 h-4',
  strokeColor = 'currentColor',
}: {
  className?: string;
  strokeColor?: string;
}) {
  return (
    <span className={`relative inline-flex items-center justify-center ${className}`} aria-hidden="true">
      {/* Scissors glyph */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="absolute inset-0 w-full h-full transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:opacity-0 group-hover:scale-75 group-hover:-rotate-12 group-focus-visible:opacity-0"
      >
        <circle cx="6" cy="6" r="3" />
        <circle cx="6" cy="18" r="3" />
        <line x1="20" y1="4" x2="8.12" y2="15.88" />
        <line x1="14.47" y1="14.48" x2="20" y2="20" />
        <line x1="8.12" y1="8.12" x2="12" y2="12" />
      </svg>
      {/* Arrow-up-right glyph */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke={strokeColor}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="absolute inset-0 w-full h-full opacity-0 scale-75 -translate-x-1 translate-y-1 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:opacity-100 group-hover:scale-100 group-hover:translate-x-0 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:scale-100 group-focus-visible:translate-x-0 group-focus-visible:translate-y-0"
      >
        <line x1="7" y1="17" x2="17" y2="7" />
        <polyline points="8 7 17 7 17 16" />
      </svg>
    </span>
  );
}

/**
 * Micro-interaction #7: Smooth SVG morphing menu-to-close icon.
 */
export function MenuMorphIcon({ open }: { open: boolean }) {
  return (
    <span className="relative w-5 h-5 inline-flex items-center justify-center" aria-hidden="true">
      <svg viewBox="0 0 24 24" className="w-5 h-5 overflow-visible" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
        <line
          x1="3"
          y1="7"
          x2="21"
          y2="7"
          className="origin-center transition-transform duration-250 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{
            transform: open ? 'translateY(5px) rotate(45deg)' : 'translateY(0px) rotate(0deg)',
          }}
        />
        <line
          x1="3"
          y1="12"
          x2="21"
          y2="12"
          className="transition-opacity duration-180 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{ opacity: open ? 0 : 1 }}
        />
        <line
          x1="3"
          y1="17"
          x2="21"
          y2="17"
          className="origin-center transition-transform duration-250 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{
            transform: open ? 'translateY(-5px) rotate(-45deg)' : 'translateY(0px) rotate(0deg)',
          }}
        />
      </svg>
    </span>
  );
}

/**
 * Micro-interaction #6: Soft radial brass/steel mouse spotlight card.
 */
interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export function SpotlightCard({ children, className = '', onMouseMove, onMouseLeave, ...rest }: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (el && !prefersReducedMotion()) {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--spot-x', `${(e.clientX - rect.left).toFixed(1)}px`);
      el.style.setProperty('--spot-y', `${(e.clientY - rect.top).toFixed(1)}px`);
      el.style.setProperty('--spot-opacity', '1');
    }
    onMouseMove?.(e);
  };

  const handleLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (el) {
      el.style.setProperty('--spot-opacity', '0');
    }
    onMouseLeave?.(e);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`spotlight-card bg-[#181A1E] border border-[#2A2D34] ${className}`}
      {...rest}
    >
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

/**
 * Micro-interaction #3: Smooth interruptible rolling number counter with tabular-nums.
 */
interface RollingNumberProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}

export function RollingNumber({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  duration = 460,
  className = '',
}: RollingNumberProps) {
  const [display, setDisplay] = useState(value);
  const currentValRef = useRef(value);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) {
      currentValRef.current = value;
      setDisplay(value);
      return;
    }

    const from = currentValRef.current;
    const to = value;
    if (from === to) return;

    const startTime = performance.now();
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Ease out expo (interruptible because currentValRef updates every frame)
      const eased = 1 - Math.pow(1 - t, 3);
      const next = from + (to - from) * eased;
      currentValRef.current = next;
      setDisplay(next);

      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        currentValRef.current = to;
        setDisplay(to);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [value, duration]);

  const formatted = display.toFixed(decimals);
  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * Editorial hyperlink component with clean anchor text, seamless underline,
 * and subtle micro-arrow hover animation. External links open in a new tab.
 */
interface EditorialLinkProps {
  href: string;
  children: React.ReactNode;
  external?: boolean;
  showArrow?: boolean;
  underlined?: boolean;
  className?: string;
  ariaLabel?: string;
}

export function EditorialLink({
  href,
  children,
  external = true,
  showArrow = true,
  underlined = false,
  className = '',
  ariaLabel,
}: EditorialLinkProps) {
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      aria-label={ariaLabel}
      className={`editorial-link ${underlined ? 'editorial-link-underlined' : ''} ${className}`}
    >
      <span>{children}</span>
      {showArrow && (
        <span className="link-arrow text-[0.9em] leading-none opacity-80" aria-hidden="true">
          ↗
        </span>
      )}
    </a>
  );
}

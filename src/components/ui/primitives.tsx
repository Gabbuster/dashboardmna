import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

/* ============================================================================
   Shared UI primitives.

   These exist so surface treatment, status colour, spacing and interaction
   feedback are decided once here rather than re-typed on every card and badge.
   Everything below references design tokens only — never a raw palette step.
   ========================================================================= */

export type Tone = 'neutral' | 'brand' | 'pos' | 'caution' | 'crit';

/** RAG status as used throughout the deal data model. */
export const statusTone = (s: 'green' | 'amber' | 'red' | string): Tone =>
  s === 'green' ? 'pos' : s === 'amber' ? 'caution' : s === 'red' ? 'crit' : 'neutral';

export const severityTone = (s: 'high' | 'medium' | 'low' | string): Tone =>
  s === 'high' ? 'crit' : s === 'medium' ? 'caution' : 'neutral';

const TINT: Record<Tone, string> = {
  neutral: 'bg-neutral-surface border-neutral-border text-ink-soft',
  brand: 'bg-brand-surface border-brand-border text-brand-ink',
  pos: 'bg-pos-surface border-pos-border text-pos-ink',
  caution: 'bg-caution-surface border-caution-border text-caution-ink',
  crit: 'bg-crit-surface border-crit-border text-crit-ink',
};

const SOLID: Record<Tone, string> = {
  neutral: 'bg-inverse text-on-inverse',
  brand: 'bg-brand text-on-brand',
  pos: 'bg-pos text-on-pos',
  caution: 'bg-caution text-on-caution',
  crit: 'bg-crit text-on-crit',
};

const DOT: Record<Tone, string> = {
  neutral: 'bg-ink-muted',
  brand: 'bg-brand',
  pos: 'bg-pos',
  caution: 'bg-caution',
  crit: 'bg-crit',
};

/* Written out rather than composed as `text-${tone}-ink`: Tailwind scans source
   text for class names, so an interpolated name is never generated. */
const INK: Record<Tone, string> = {
  neutral: 'text-ink',
  brand: 'text-brand-ink',
  pos: 'text-pos-ink',
  caution: 'text-caution-ink',
  crit: 'text-crit-ink',
};

/* -------------------------------------------------------------------------- */
/* Card                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * The single card surface for the app. Swiss/minimal: separated by a border,
 * not by a stack of shadows.
 */
export const Card: React.FC<
  React.HTMLAttributes<HTMLDivElement> & { pad?: 'none' | 'sm' | 'md' }
> = ({ pad = 'md', className = '', children, ...rest }) => (
  <div
    className={`bg-surface border border-line rounded-xl ${
      pad === 'none' ? '' : pad === 'sm' ? 'p-4' : 'p-4 sm:p-5'
    } ${className}`}
    {...rest}
  >
    {children}
  </div>
);

/**
 * Card title + supporting line. `as` keeps the heading hierarchy honest —
 * screen readers navigate by heading level, so a card inside a section that
 * already has an h2 should render an h3.
 */
export const CardHeader: React.FC<{
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  as?: 'h2' | 'h3' | 'h4';
  actions?: React.ReactNode;
  className?: string;
}> = ({ title, subtitle, as: Tag = 'h3', actions, className = '' }) => (
  <div className={`flex items-start justify-between gap-3 ${className}`}>
    <div className="min-w-0">
      <Tag className="text-base font-semibold text-ink tracking-tight">{title}</Tag>
      {subtitle && <p className="text-xs text-ink-muted mt-0.5">{subtitle}</p>}
    </div>
    {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
  </div>
);

/** Page/section heading. Use once per view so the h1→h2→h3 order holds. */
export const SectionHeading: React.FC<{
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
}> = ({ title, subtitle, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
    <div className="min-w-0">
      <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-ink">{title}</h2>
      {subtitle && <p className="text-sm text-ink-muted mt-1">{subtitle}</p>}
    </div>
    {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
  </div>
);

/* -------------------------------------------------------------------------- */
/* Badge / status                                                             */
/* -------------------------------------------------------------------------- */

/**
 * Status pill. Renders an icon or text label alongside the colour, because
 * colour alone must not be the only carrier of meaning.
 */
export const Badge: React.FC<{
  tone?: Tone;
  solid?: boolean;
  icon?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}> = ({ tone = 'neutral', solid = false, icon, className = '', children }) => (
  <span
    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-2xs font-semibold uppercase tracking-wide whitespace-nowrap ${
      solid ? `${SOLID[tone]} border-transparent` : TINT[tone]
    } ${className}`}
  >
    {icon}
    {children}
  </span>
);

/** Small colour dot. Decorative only — always pair it with a text label. */
export const StatusDot: React.FC<{ tone?: Tone; className?: string }> = ({
  tone = 'neutral',
  className = '',
}) => (
  <span
    aria-hidden="true"
    className={`w-2 h-2 rounded-full shrink-0 ${DOT[tone]} ${className}`}
  />
);

/* -------------------------------------------------------------------------- */
/* Button                                                                     */
/* -------------------------------------------------------------------------- */

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'neutral' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
};

const VARIANT: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'bg-brand text-on-brand hover:bg-brand-hover border border-transparent',
  neutral: 'bg-inverse text-on-inverse hover:bg-inverse-raised border border-transparent',
  outline: 'bg-surface text-ink border border-line-strong hover:bg-subtle',
  ghost: 'bg-transparent text-ink-soft hover:bg-strong hover:text-ink border border-transparent',
  danger: 'bg-crit text-on-crit hover:brightness-110 border border-transparent',
};

/**
 * Buttons are 44px tall on touch viewports (the minimum reliable tap target)
 * and tighten to 36px from `sm:` up, where the cockpit is pointer-driven and
 * density matters.
 */
export const Button: React.FC<ButtonProps> = ({
  variant = 'outline',
  size = 'md',
  className = '',
  children,
  ...rest
}) => (
  <button
    className={`inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none ${
      size === 'sm'
        ? 'text-xs px-3 min-h-11 sm:min-h-8 sm:py-1.5'
        : 'text-sm px-4 min-h-11 sm:min-h-9 sm:py-2'
    } ${VARIANT[variant]} ${className}`}
    {...rest}
  >
    {children}
  </button>
);

/**
 * Icon-only control. `label` is required and becomes the accessible name —
 * an icon button without one is unusable with a screen reader.
 */
export const IconButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    label: string;
    tone?: 'default' | 'chrome' | 'danger';
  }
> = ({ label, tone = 'default', className = '', children, ...rest }) => (
  <button
    aria-label={label}
    title={label}
    className={`inline-flex items-center justify-center rounded-lg w-11 h-11 sm:w-9 sm:h-9 transition-colors duration-200 cursor-pointer shrink-0 ${
      tone === 'chrome'
        ? 'text-on-chrome-muted hover:text-on-chrome hover:bg-chrome-raised'
        : tone === 'danger'
          ? 'text-ink-muted hover:text-crit-ink hover:bg-crit-surface'
          : 'text-ink-muted hover:text-ink hover:bg-strong'
    } ${className}`}
    {...rest}
  >
    {children}
  </button>
);

/* -------------------------------------------------------------------------- */
/* Stat tile                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Compact KPI readout. `data-numeric` switches on tabular figures so columns of
 * numbers align. Renders dt/dd so it is valid inside a <dl> — a KPI row really
 * is a description list, and screen readers pair label with value.
 */
export const StatTile: React.FC<{
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  tone?: Tone;
}> = ({ label, value, hint, tone = 'neutral' }) => (
  <div className="bg-subtle border border-line rounded-lg px-3 py-2">
    <dt className="text-2xs font-semibold uppercase tracking-wide text-ink-muted">
      {label}
    </dt>
    <dd data-numeric className={`text-sm font-semibold ${INK[tone]}`}>
      {value}
      {hint && <span className="text-2xs font-normal text-ink-muted ml-1">{hint}</span>}
    </dd>
  </div>
);

/* -------------------------------------------------------------------------- */
/* Metric strip                                                               */
/* -------------------------------------------------------------------------- */

export interface Metric {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  /** Emphasis for the one figure that actually carries risk. */
  tone?: Tone;
}

/**
 * One-line summary of a list's composition.
 *
 * Use this — not a row of hero KPI cards — for counts that describe a page's
 * contents. The design database scopes Executive-Dashboard styling (48px
 * numerals, one card per metric) to "C-suite dashboards, business summary
 * reports, decision-maker dashboards" and explicitly excludes "operational
 * monitoring". Counts like "5 streams covered" are metadata about a list, not
 * decisions, so giving each one a hero card spends an exec's most valuable
 * screen space restating the page they are already looking at.
 *
 * Renders as a single bordered strip at Data-Dense density (12px padding,
 * 12px labels), roughly 40px tall against ~100px for the card grid.
 */
export const MetricStrip: React.FC<{ items: Metric[]; className?: string }> = ({
  items,
  className = '',
}) => (
  <dl
    className={`bg-surface border border-line rounded-xl grid grid-cols-2 sm:flex sm:flex-wrap divide-x divide-y sm:divide-y-0 divide-line ${className}`}
  >
    {items.map(({ label, value, icon, tone = 'neutral' }) => (
      <div
        key={label}
        className="flex items-baseline gap-2 px-3.5 py-2.5 sm:flex-1 min-w-0"
      >
        {icon && (
          <span
            className={`shrink-0 self-center ${tone === 'neutral' ? 'text-ink-muted' : INK[tone]}`}
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
        {/* Value first, then label: the number is what gets scanned, and the
            pair reads as a phrase rather than a stacked card. */}
        <dd
          data-numeric
          className={`text-base font-semibold shrink-0 ${INK[tone]}`}
        >
          {value}
        </dd>
        <dt className="text-xs text-ink-muted truncate">{label}</dt>
      </div>
    ))}
  </dl>
);

/* -------------------------------------------------------------------------- */
/* Empty state                                                                */
/* -------------------------------------------------------------------------- */

/** Replaces blank regions with an explanation and, where useful, a next step. */
export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="border border-dashed border-line-strong rounded-xl px-6 py-10 text-center">
    {icon && (
      <div className="text-ink-muted flex justify-center mb-3" aria-hidden="true">
        {icon}
      </div>
    )}
    <p className="text-sm font-semibold text-ink">{title}</p>
    {description && (
      <p className="text-xs text-ink-muted mt-1 max-w-sm mx-auto">{description}</p>
    )}
    {action && <div className="mt-4 flex justify-center">{action}</div>}
  </div>
);

/* -------------------------------------------------------------------------- */
/* Overlay (modal / drawer) plumbing                                          */
/* -------------------------------------------------------------------------- */

/**
 * Behaviour every overlay in the app needs and none of them had: Escape to
 * dismiss, background scroll lock, and focus returned to whatever opened it.
 *
 * Returns a ref to place on the panel so initial focus lands inside it.
 */
export function useOverlay(onClose: () => void, isOpen = true) {
  const panelRef = useRef<HTMLElement | null>(null) as React.RefObject<any>;

  useEffect(() => {
    if (!isOpen) return;

    const opener = document.activeElement as HTMLElement | null;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      // Keep Tab inside the panel so keyboard users cannot land behind the
      // scrim with no way back.
      if (e.key !== 'Tab' || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus the panel itself rather than its first control, so screen readers
    // announce the dialog before its contents.
    panelRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      opener?.focus?.();
    };
  }, [onClose, isOpen]);

  return panelRef;
}

/**
 * Escape-to-dismiss for views that own several inline overlays.
 *
 * The list views render their add/edit overlays as plain conditional markup
 * rather than through <Dialog>, so they cannot each take a useOverlay. Pass a
 * callback that clears whichever overlay state is open — only one is ever
 * visible at a time, so closing them all is equivalent to closing the top one.
 */
export function useEscapeKey(onEscape: () => void, active = true) {
  useEffect(() => {
    if (!active) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onEscape();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onEscape, active]);
}

/**
 * A centred modal dialog with the semantics browsers do not give you for free:
 * `role="dialog"`, `aria-modal`, a label wired to its heading, a click-outside
 * target, plus the Escape/scroll-lock/focus-restore behaviour from useOverlay.
 */
export const Dialog: React.FC<{
  onClose: () => void;
  titleId: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** When given, the panel is a <form> — several dialogs here submit settings. */
  onSubmit?: (e: React.FormEvent) => void;
  className?: string;
  children: React.ReactNode;
}> = ({ onClose, titleId, size = 'md', onSubmit, className = '', children }) => {
  const panelRef = useOverlay(onClose);

  const width =
    size === 'sm'
      ? 'max-w-md'
      : size === 'lg'
        ? 'max-w-3xl'
        : size === 'xl'
          ? 'max-w-5xl'
          : 'max-w-lg';

  const panelProps = {
    role: 'dialog',
    'aria-modal': true,
    'aria-labelledby': titleId,
    tabIndex: -1,
    // Clicks inside the panel must not bubble to the backdrop's close handler.
    onClick: (e: React.MouseEvent) => e.stopPropagation(),
    className: `bg-surface rounded-xl w-full shadow-lg border border-line max-h-[88dvh] overflow-y-auto ${width} ${className}`,
  } as const;

  return (
    <div
      className="fixed inset-0 z-50 bg-scrim backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      {onSubmit ? (
        <form ref={panelRef as React.Ref<HTMLFormElement>} onSubmit={onSubmit} {...panelProps}>
          {children}
        </form>
      ) : (
        <div ref={panelRef} {...panelProps}>
          {children}
        </div>
      )}
    </div>
  );
};

/**
 * Title bar shared by every modal and drawer. Uses the non-flipping `chrome`
 * tokens so the bar stays navy in both themes.
 */
export const OverlayHeader: React.FC<{
  icon?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  titleId?: string;
  onClose: () => void;
  closeLabel?: string;
  actions?: React.ReactNode;
  className?: string;
}> = ({
  icon,
  title,
  subtitle,
  titleId,
  onClose,
  closeLabel = 'Close dialog',
  actions,
  className = '',
}) => (
  <div
    className={`px-4 sm:px-5 py-3.5 bg-chrome text-on-chrome border-b border-chrome-line flex items-center justify-between gap-3 ${className}`}
  >
    <div className="flex items-center gap-3 min-w-0">
      {icon && (
        <div
          className="p-2 bg-chrome-raised rounded-lg text-on-chrome shrink-0"
          aria-hidden="true"
        >
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <h2 id={titleId} className="font-semibold text-sm text-on-chrome truncate">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs text-on-chrome-muted truncate">{subtitle}</p>
        )}
      </div>
    </div>
    <div className="flex items-center gap-2 shrink-0">
      {actions}
      <IconButton label={closeLabel} tone="chrome" onClick={onClose}>
        <X className="w-5 h-5" />
      </IconButton>
    </div>
  </div>
);

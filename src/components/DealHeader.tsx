import React from 'react';
import { Clock } from 'lucide-react';
import { Deal } from '../types';
import { tabById } from '../navigation';

interface DealHeaderProps {
  deal: Deal;
  activeTab: string;
}

/**
 * Page header for the active deal.
 *
 * Carries the document's only <h1>. It sits outside the tab content so the deal
 * you are looking at stays on screen on every tab — before this, the deal name
 * only appeared inside the Overview tab, so the other six tabs gave no
 * indication of which mandate you were in.
 */
export const DealHeader: React.FC<DealHeaderProps> = ({ deal, activeTab }) => {
  return (
    <div className="bg-surface border-b border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-ink">
              {deal.codeName}
            </h1>

            {/* Supporting metadata, deliberately quieter than the title. */}
            <div className="text-xs text-ink-muted mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>
                Client <strong className="font-semibold text-ink-soft">{deal.clientName}</strong>
              </span>
              <span aria-hidden="true">•</span>
              <span>
                Advisor <strong className="font-semibold text-ink-soft">{deal.advisorFirm}</strong>
              </span>
              <span aria-hidden="true">•</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                Updated{' '}
                {new Date(deal.lastUpdated).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                })}
              </span>
            </div>
          </div>

          {/* Which section is open, announced politely for screen readers so a
              tab change is not silent. */}
          <p
            aria-live="polite"
            className="text-2xs font-semibold uppercase tracking-wide text-ink-muted lg:text-right shrink-0"
          >
            {tabById(activeTab).longLabel}
          </p>
        </div>
      </div>
    </div>
  );
};

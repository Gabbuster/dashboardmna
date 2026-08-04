import React, { useState } from 'react';
import { Deal } from '../types';
import { Sparkles, AlertTriangle, ArrowRight, X, Clock, CheckCircle } from 'lucide-react';
import { Badge, Button, IconButton } from './ui/primitives';

interface DigestBannerProps {
  deal: Deal;
  onOpenCoach: (initialPrompt?: string) => void;
}

/**
 * "What changed since your last visit" strip.
 *
 * NOTE: this component is not currently rendered anywhere — App.tsx does not
 * import it. It has been kept on the shared design tokens so it stays in step
 * with the rest of the UI, but it is dead code until something mounts it.
 */
export const DigestBanner: React.FC<DigestBannerProps> = ({ deal, onOpenCoach }) => {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  // Derive recent changes from data
  const movedMilestones = deal.milestones.filter(m => m.status === 'moved');
  const amberWorkstreams = deal.workstreams.filter(w => w.status === 'amber' || w.status === 'red');
  const openPointsForClient = deal.openPoints.filter(p => !p.isClosed);

  return (
    <aside
      aria-label="Changes since your last visit"
      className="bg-surface border-b border-line px-4 py-3"
    >
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-3">

        {/* Left Side: Summary */}
        <div className="flex items-start gap-3 min-w-0">
          <div className="p-2 bg-brand rounded-lg text-on-brand mt-0.5 shrink-0" aria-hidden="true">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-semibold text-xs uppercase tracking-wide text-ink">
                What changed since your last visit
              </h2>
              <Badge tone="brand">Week 31 digest</Badge>
            </div>
            <p className="text-sm text-ink-soft mt-0.5">
              {deal.overallStatus === 'amber' ? (
                <>
                  Overall status is{' '}
                  <strong className="font-semibold text-caution-ink">amber</strong>. Legal
                  workstream turned amber due to SPA liability cap negotiations.
                </>
              ) : (
                <>All workstreams are progressing on schedule toward target milestone dates.</>
              )}
            </p>

            <ul className="flex flex-wrap items-center gap-2 mt-2 text-xs">
              {movedMilestones.length > 0 && (
                <li>
                  <Badge tone="caution" icon={<Clock className="w-3 h-3" />}>
                    1 milestone shifted ({movedMilestones[0].title})
                  </Badge>
                </li>
              )}
              {amberWorkstreams.length > 0 && (
                <li>
                  <Badge tone="caution" icon={<AlertTriangle className="w-3 h-3" />}>
                    {amberWorkstreams.length} workstream needs attention (
                    {amberWorkstreams.map(w => w.name).join(', ')})
                  </Badge>
                </li>
              )}
              {openPointsForClient.length > 0 && (
                <li>
                  <Badge tone="brand" icon={<CheckCircle className="w-3 h-3" />}>
                    {openPointsForClient.length} open points awaiting client approval
                  </Badge>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Right Side: Quick Action */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end shrink-0">
          <Button
            variant="primary"
            size="sm"
            onClick={() => onOpenCoach('Why did Legal turn amber and what is needed from me?')}
          >
            Ask Coach why
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Button>
          <IconButton label="Dismiss digest" onClick={() => setDismissed(true)}>
            <X className="w-4 h-4" />
          </IconButton>
        </div>
      </div>
    </aside>
  );
};

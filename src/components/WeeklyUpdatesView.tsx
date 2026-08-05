import React from 'react';
import { Send, Clock, Users } from 'lucide-react';
import { Deal, Role } from '../types';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  SectionHeading,
  statusTone,
} from './ui/primitives';

interface WeeklyUpdatesViewProps {
  deal: Deal;
  currentRole: Role;
  onOpenWeeklyUpdate: () => void;
}

/**
 * Archive of dispatched weekly status snapshots.
 *
 * Extracted from App.tsx, where it was the one tab rendered inline — which left
 * the shell owning presentation for a single view and made it the only section
 * with no empty state.
 */
export const WeeklyUpdatesView: React.FC<WeeklyUpdatesViewProps> = ({
  deal,
  currentRole,
  onOpenWeeklyUpdate,
}) => {
  const canDispatch = currentRole === 'deal_team' || currentRole === 'firm_admin';
  const updates = deal.sentUpdates ?? [];

  return (
    <div className="space-y-5">
      <SectionHeading
        title="Weekly Updates Archive"
        subtitle="Branded status updates dispatched to client management."
        actions={
          canDispatch && (
            <Button variant="primary" size="sm" onClick={onOpenWeeklyUpdate}>
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              New Weekly Update
            </Button>
          )
        }
      />

      {updates.length === 0 ? (
        <EmptyState
          icon={<Send className="w-6 h-6" />}
          title="No updates dispatched yet"
          description="Weekly snapshots you send to client management will be archived here."
          action={
            canDispatch && (
              <Button variant="primary" size="sm" onClick={onOpenWeeklyUpdate}>
                Compose the first update
              </Button>
            )
          }
        />
      ) : (
        <ol className="space-y-4">
          {updates.map((up) => (
            <li key={up.id}>
              <Card>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-line">
                  <div className="flex items-center gap-2 min-w-0">
                    <h3 className="text-sm font-semibold text-ink">
                      Update #{up.weekNumber}
                    </h3>
                    <span className="text-xs text-ink-muted" data-numeric>
                      {up.date}
                    </span>
                  </div>
                  <Badge tone={statusTone(up.overallStatus)} className="self-start sm:self-auto">
                    Status: {up.overallStatus}
                  </Badge>
                </div>

                <blockquote className="text-sm font-semibold text-ink mt-3">
                  “{up.headline}”
                </blockquote>

                {(up.lines?.length ?? 0) > 0 ? (
                  <ul className="text-sm text-ink-soft leading-relaxed mt-2 bg-subtle border border-line rounded-lg p-3 space-y-1">
                    {up.lines.map((line) => (
                      <li key={line.id}>• {line.text}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-ink-soft italic mt-2 bg-subtle border border-line rounded-lg p-3">
                    No material developments reported.
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted mt-3">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3 h-3" aria-hidden="true" />
                    Sent by {up.sentBy}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-3 h-3" aria-hidden="true" />
                    {up.recipientCount} executive recipients
                  </span>
                </div>
              </Card>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { Deal, Milestone, MilestoneStatus, Role } from '../types';
import { useEscapeKey } from './ui/primitives';
import { 
  Calendar, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ArrowRight, 
  History, 
  Edit2, 
  Sparkles, 
  X, 
  ShieldAlert 
} from 'lucide-react';

interface TimelineViewProps {
  deal: Deal;
  currentRole: Role;
  onUpdateMilestone: (updated: Milestone) => void;
  onOpenCoach: (prompt?: string) => void;
}

export const TimelineView: React.FC<TimelineViewProps> = ({
  deal,
  currentRole,
  onUpdateMilestone,
  onOpenCoach
}) => {
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null);
  const [editingMilestone, setEditingMilestone] = useState<Milestone | null>(null);

  // Escape dismisses whichever overlay is open.
  useEscapeKey(() => {
    setSelectedMilestone(null);
    setEditingMilestone(null);
  });

  const [newDate, setNewDate] = useState('');
  const [moveReason, setMoveReason] = useState('');

  const isDealTeam = currentRole === 'deal_team' || currentRole === 'firm_admin';

  const handleSaveDateChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMilestone || !newDate) return;

    const existingChanges = editingMilestone.dateChanges || [];
    const changeRecord = {
      from: editingMilestone.date,
      to: newDate,
      reason: moveReason || 'Schedule adjustment by deal team',
      date: new Date().toISOString().split('T')[0]
    };

    const updated: Milestone = {
      ...editingMilestone,
      date: newDate,
      originalDate: editingMilestone.originalDate || editingMilestone.date,
      status: 'moved',
      dateChanges: [changeRecord, ...existingChanges]
    };

    onUpdateMilestone(updated);
    setEditingMilestone(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface p-6 rounded-xl border border-line">
        <div>
          <h2 className="text-xl font-bold text-ink">
            Timeline & Key Milestones
          </h2>
          <p className="text-xs text-ink-muted mt-0.5">
            Critical path timeline and week-over-week date change tracker
          </p>
        </div>
      </div>

      {/* Mobile-Friendly Horizontal Timeline Visualizer (TL-3).
          Uses the non-flipping `chrome` tokens: this band is deliberately dark
          in both themes. It previously combined a navy `bg-inverse` panel with
          `text-ink-muted` labels, which measured 2.08:1 in light mode and would
          have gone light-on-light once the inverse fill flipped in dark mode. */}
      <div className="bg-chrome text-on-chrome rounded-xl p-4 sm:p-5 scroll-rail">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-on-chrome-muted mb-4">
          Mandate horizon timeline
        </h3>

        <ol className="flex items-start min-w-[37.5rem] justify-between relative px-3">
          {/* Connector Line */}
          <div
            className="absolute top-4 left-6 right-6 h-0.5 bg-chrome-line z-0"
            aria-hidden="true"
          />

          {deal.milestones.map((m, idx) => {
            const isDone = m.status === 'done';
            const isMoved = m.status === 'moved';

            return (
              <li key={m.id} className="relative z-10 flex flex-col items-center text-center w-24 group">
                {/* Node Circle */}
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-xs border ${
                    isDone
                      ? 'bg-chrome-raised border-chrome-line text-on-chrome-muted'
                      : isMoved
                        ? 'bg-caution border-caution text-on-caution'
                        : m.status === 'at_risk'
                          ? 'bg-crit border-crit text-on-crit'
                          // Light text, not brand-ink: the brand ink is a dark
                          // blue and sat at 1.93:1 on this dark chip.
                          : 'bg-chrome-raised border-brand text-on-chrome'
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <span data-numeric>{String(idx + 1).padStart(2, '0')}</span>
                  )}
                </div>

                {/* Title & Date */}
                <div className="mt-2">
                  <div
                    className={`text-xs font-medium line-clamp-2 leading-tight ${
                      isDone ? 'text-on-chrome-muted' : 'text-on-chrome'
                    }`}
                  >
                    {m.title}
                  </div>

                  {isDone ? (
                    <div className="text-2xs text-on-chrome-muted mt-0.5">Done</div>
                  ) : (
                    <>
                      <div className="text-2xs text-on-chrome-muted mt-0.5" data-numeric>
                        {new Date(m.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                      </div>

                      {m.criticalPath && (
                        <span className="inline-block mt-1 text-2xs font-semibold uppercase bg-brand text-on-brand px-1.5 py-px rounded">
                          Critical
                        </span>
                      )}
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Detailed Milestones List (TL-1 & TL-2) */}
      <div className="bg-surface rounded-xl border border-line p-4 sm:p-5 space-y-3">
        <h3 className="font-bold text-ink text-sm sm:text-base">
          Milestone Breakdown & Shift Tracker
        </h3>

        <div className="space-y-2.5">
          {deal.milestones.map((m) => {
            const isDone = m.status === 'done';
            const hasDateChanges = m.dateChanges && m.dateChanges.length > 0;

            if (isDone) {
              return (
                <div
                  key={m.id}
                  className="p-3 rounded-xl border border-line-strong bg-strong text-ink-soft font-bold text-xs sm:text-sm flex items-center justify-between"
                >
                  <span>{m.title}</span>
                </div>
              );
            }

            return (
              <div
                key={m.id}
                className="p-3 rounded-xl border border-line bg-subtle hover:bg-strong transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="space-y-1">
                  {/* Title */}
                  <div className="font-bold text-ink text-xs sm:text-sm">
                    {m.title}
                  </div>

                  {/* Status placed under Critical Path box / alongside */}
                  <div className="flex items-center flex-wrap gap-2 pt-0.5">
                    {m.criticalPath && (
                      <span className="bg-brand-surface text-brand-ink text-2xs font-bold px-1.5 py-0.5 rounded border border-brand uppercase tracking-wide">
                        Critical Path
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded text-2xs font-bold uppercase tracking-wider ${
 m.status === 'done'
 ? 'bg-pos-surface text-pos-ink border border-pos'
 : m.status === 'on_track'
 ? 'bg-brand-surface text-brand-ink border border-brand'
 : m.status === 'moved'
 ? 'bg-caution-surface text-caution-ink border border-caution'
 : 'bg-crit-surface text-crit-ink border border-crit'
 }`}
                    >
                      {m.status.replace('_', ' ')}
                    </span>
                  </div>

                  {/* Date details */}
                  <div className="flex items-center flex-wrap gap-2.5 text-xs text-ink-soft pt-0.5">
                    <span className="flex items-center gap-1 font-semibold text-ink">
                      <Calendar className="w-3 h-3 text-ink-muted shrink-0" />
                      Target Date: {new Date(m.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>

                    {m.originalDate && m.originalDate !== m.date && (
                      <span className="text-caution-ink font-semibold bg-caution-surface px-1.5 py-0.5 rounded border border-caution flex items-center gap-1 text-2xs">
                        <Clock className="w-3 h-3 shrink-0" /> Shifted (Orig: {new Date(m.originalDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })})
                      </span>
                    )}
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center">
                  {hasDateChanges && (
                    <button
                      onClick={() => setSelectedMilestone(m)}
                      className="min-h-11 sm:min-h-0 text-xs text-ink-soft hover:text-ink font-medium flex items-center space-x-1 cursor-pointer"
                    >
                      <History className="w-3.5 h-3.5 text-ink-muted" />
                      <span>History ({m.dateChanges?.length})</span>
                    </button>
                  )}

                  {isDealTeam && (
                    <button
                      onClick={() => {
                        setEditingMilestone(m);
                        setNewDate(m.date);
                        setMoveReason('');
                      }}
                      className="min-h-11 sm:min-h-0 p-1.5 text-ink-muted hover:text-ink-soft rounded hover:bg-strong cursor-pointer"
                      title="Adjust Milestone Date"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Date Change History Modal */}
      {selectedMilestone && (
        <div className="fixed inset-0 z-50 bg-scrim backdrop-blur-xs flex items-center justify-center p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="timeline-view-dialog-1-title" className="bg-surface rounded-xl shadow-xl border border-line w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <h3 className="font-bold text-ink text-base" id="timeline-view-dialog-1-title">
                Date History: {selectedMilestone.title}
              </h3>
              <button
                onClick={() => setSelectedMilestone(null)}
                className="min-h-11 sm:min-h-0 p-1 text-ink-muted hover:text-ink-soft rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {selectedMilestone.dateChanges?.map((ch, idx) => (
                <div key={idx} className="p-3 bg-caution-surface rounded-lg border border-caution text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold text-caution-ink">
                    <span>Shifted from {ch.from} → {ch.to}</span>
                    <span className="text-2xs text-caution-ink">{ch.date}</span>
                  </div>
                  <p className="text-caution-ink font-medium">
                    Reason: "{ch.reason}"
                  </p>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-3">
              <button
                onClick={() => setSelectedMilestone(null)}
                className="min-h-11 sm:min-h-0 px-4 py-2 bg-inverse text-on-inverse text-xs font-semibold rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Milestone Date Modal (Deal Team) */}
      {editingMilestone && (
        <div className="fixed inset-0 z-50 bg-scrim backdrop-blur-xs flex items-center justify-center p-4">
          <form role="dialog" aria-modal="true" aria-labelledby="timeline-view-dialog-2-title" onSubmit={handleSaveDateChange} className="bg-surface rounded-xl shadow-xl border border-line w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <h3 className="font-bold text-ink text-base" id="timeline-view-dialog-2-title">
                Shift Date: {editingMilestone.title}
              </h3>
              <button
                type="button"
                onClick={() => setEditingMilestone(null)}
                className="min-h-11 sm:min-h-0 p-1 text-ink-muted hover:text-ink-soft rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="timeline-view-new-target-date-1">
                New Target Date
              </label>
              <input id="timeline-view-new-target-date-1"
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-line-strong font-semibold"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="timeline-view-reason-for-shift-2">
                Reason for Shift
              </label>
              <textarea id="timeline-view-reason-for-shift-2"
                value={moveReason}
                onChange={(e) => setMoveReason(e.target.value)}
                rows={3}
                placeholder="Brief board-level reason for date adjustment..."
                className="w-full text-xs p-2.5 rounded-lg border border-line-strong font-medium"
                required
              />
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-line">
              <button
                type="button"
                onClick={() => setEditingMilestone(null)}
                className="min-h-11 sm:min-h-0 px-4 py-2 border border-line-strong text-ink-soft text-xs font-semibold rounded-lg hover:bg-subtle"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-11 sm:min-h-0 px-4 py-2 bg-brand text-on-brand text-xs font-semibold rounded-lg hover:bg-brand-hover"
              >
                Save & Record Delta
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

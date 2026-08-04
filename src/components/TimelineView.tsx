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
  ShieldAlert,
  Plus,
  Trash2
} from 'lucide-react';

interface TimelineViewProps {
  deal: Deal;
  currentRole: Role;
  onSetMilestones: (milestones: Milestone[]) => void;
  onOpenCoach: (prompt?: string) => void;
}

export const TimelineView: React.FC<TimelineViewProps> = ({
  deal,
  currentRole,
  onSetMilestones,
  onOpenCoach
}) => {
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null);
  // One draft powers both "add" and "edit" — an id not yet in deal.milestones
  // means we're adding, so no separate mode flag is needed.
  const [draft, setDraft] = useState<Milestone | null>(null);

  // Escape dismisses whichever overlay is open.
  useEscapeKey(() => {
    setSelectedMilestone(null);
    setDraft(null);
  });

  const [moveReason, setMoveReason] = useState('');

  const isDealTeam = currentRole === 'deal_team' || currentRole === 'firm_admin';

  const original = draft ? deal.milestones.find(m => m.id === draft.id) : undefined;
  const isNew = !!draft && !original;
  const dateShifted = !!original && original.date !== draft?.date;

  const startAdd = () => {
    setDraft({
      id: `m-${Date.now()}`,
      title: '',
      date: '',
      status: 'on_track',
      criticalPath: false
    });
    setMoveReason('');
  };

  const startEdit = (m: Milestone) => {
    setDraft(m);
    setMoveReason('');
  };

  const handleDelete = (m: Milestone) => {
    onSetMilestones(deal.milestones.filter(x => x.id !== m.id));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft || !draft.title.trim() || !draft.date) return;

    if (isNew) {
      onSetMilestones([...deal.milestones, draft]);
      setDraft(null);
      return;
    }

    // Existing milestone: a date move is recorded in the shift tracker.
    const updated: Milestone = dateShifted
      ? {
          ...draft,
          originalDate: original!.originalDate || original!.date,
          status: draft.status === original!.status ? 'moved' : draft.status,
          dateChanges: [
            {
              from: original!.date,
              to: draft.date,
              reason: moveReason || 'Schedule adjustment by deal team',
              date: new Date().toISOString().split('T')[0]
            },
            ...(original!.dateChanges || [])
          ]
        }
      : draft;

    onSetMilestones(deal.milestones.map(m => (m.id === updated.id ? updated : m)));
    setDraft(null);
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

        {isDealTeam && (
          <button
            onClick={startAdd}
            className="min-h-11 sm:min-h-0 px-3 py-2 bg-brand text-on-brand text-xs font-semibold rounded-lg hover:bg-brand-hover flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Milestone
          </button>
        )}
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

        {deal.milestones.length === 0 && (
          <p className="text-xs text-on-chrome-muted">
            No milestones set yet{isDealTeam ? ' — use “Add Milestone” to build the timeline.' : '.'}
          </p>
        )}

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
                  className="p-3 rounded-xl border border-line-strong bg-strong text-ink-soft font-bold text-xs sm:text-sm flex items-center justify-between gap-2"
                >
                  <span>{m.title}</span>

                  {isDealTeam && (
                    <div className="flex items-center space-x-1 shrink-0">
                      <button
                        onClick={() => startEdit(m)}
                        className="min-h-11 sm:min-h-0 p-1.5 text-ink-muted hover:text-ink-soft rounded cursor-pointer"
                        title="Edit milestone"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(m)}
                        className="min-h-11 sm:min-h-0 p-1.5 text-ink-muted hover:text-crit-ink rounded cursor-pointer"
                        title="Delete milestone"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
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
                    <>
                      <button
                        onClick={() => startEdit(m)}
                        className="min-h-11 sm:min-h-0 p-1.5 text-ink-muted hover:text-ink-soft rounded hover:bg-strong cursor-pointer"
                        title="Edit milestone"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(m)}
                        className="min-h-11 sm:min-h-0 p-1.5 text-ink-muted hover:text-crit-ink rounded hover:bg-strong cursor-pointer"
                        title="Delete milestone"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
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

      {/* Add / Edit Milestone Modal (Deal Team) */}
      {draft && (
        <div className="fixed inset-0 z-50 bg-scrim backdrop-blur-xs flex items-center justify-center p-4">
          <form role="dialog" aria-modal="true" aria-labelledby="timeline-view-dialog-2-title" onSubmit={handleSave} className="bg-surface rounded-xl shadow-xl border border-line w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <h3 className="font-bold text-ink text-base" id="timeline-view-dialog-2-title">
                {isNew ? 'Add Milestone' : `Edit: ${original!.title}`}
              </h3>
              <button
                type="button"
                onClick={() => setDraft(null)}
                className="min-h-11 sm:min-h-0 p-1 text-ink-muted hover:text-ink-soft rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="timeline-view-milestone-title">
                Milestone Title
              </label>
              <input id="timeline-view-milestone-title"
                type="text"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="e.g. Management Presentation"
                className="w-full text-xs p-2.5 rounded-lg border border-line-strong font-semibold"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="timeline-view-new-target-date-1">
                Target Date
              </label>
              <input id="timeline-view-new-target-date-1"
                type="date"
                value={draft.date}
                onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                className="w-full text-xs p-2.5 rounded-lg border border-line-strong font-semibold"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="timeline-view-milestone-status">
                Status
              </label>
              <select id="timeline-view-milestone-status"
                value={draft.status}
                onChange={(e) => setDraft({ ...draft, status: e.target.value as MilestoneStatus })}
                className="w-full text-xs p-2.5 rounded-lg border border-line-strong font-semibold bg-surface text-ink"
              >
                <option value="on_track">On track</option>
                <option value="at_risk">At risk</option>
                <option value="moved">Moved</option>
                <option value="done">Done</option>
              </select>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-ink-soft cursor-pointer">
              <input
                type="checkbox"
                checked={draft.criticalPath}
                onChange={(e) => setDraft({ ...draft, criticalPath: e.target.checked })}
                className="w-4 h-4"
              />
              On the critical path
            </label>

            {dateShifted && (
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
            )}

            <div className="flex justify-end space-x-2 pt-3 border-t border-line">
              <button
                type="button"
                onClick={() => setDraft(null)}
                className="min-h-11 sm:min-h-0 px-4 py-2 border border-line-strong text-ink-soft text-xs font-semibold rounded-lg hover:bg-subtle"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-11 sm:min-h-0 px-4 py-2 bg-brand text-on-brand text-xs font-semibold rounded-lg hover:bg-brand-hover"
              >
                {isNew ? 'Add Milestone' : dateShifted ? 'Save & Record Delta' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

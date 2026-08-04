import React, { useState, useEffect } from 'react';
import { Deal, WeeklyUpdate, DealStatus, Role } from '../types';
import { 
  Clock, 
  Sparkles, 
  CheckCircle2, 
  Send, 
  Printer, 
  Mail, 
  FileText, 
  Eye,
  AlertTriangle,
  Check,
  UserCheck
} from 'lucide-react';
import { Dialog, OverlayHeader } from './ui/primitives';

interface WeeklyUpdateModalProps {
  deal: Deal;
  currentRole: Role;
  onClose: () => void;
  onSendUpdate: (update: WeeklyUpdate) => void;
}

export const WeeklyUpdateModal: React.FC<WeeklyUpdateModalProps> = ({
  deal,
  currentRole,
  onClose,
  onSendUpdate
}) => {
  const [step, setStep] = useState<'ritual' | 'preview' | 'archive'>('ritual');
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  // Form state for ritual
  const [headline, setHeadline] = useState(deal.headline);
  const [overallStatus, setOverallStatus] = useState<DealStatus>(deal.overallStatus);
  const [narrative, setNarrative] = useState('');
  const [isGeneratingNarrative, setIsGeneratingNarrative] = useState(false);
  const [recipientCount, setRecipientCount] = useState(6);

  // Instrumented Friday Ritual Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsElapsed(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // AI Narrative Paragraph Generator (WU-5)
  const handleGenerateAINarrative = () => {
    setIsGeneratingNarrative(true);
    setTimeout(() => {
      const moved = deal.milestones.filter(m => m.status === 'moved').map(m => m.title).join(', ');
      const ambers = deal.workstreams.filter(w => w.status === 'amber').map(w => w.name).join(', ');

      const draft = `During Week 31, the ${deal.codeName} transaction advanced across primary workstreams. Confirmatory financial & tech diligence yielded strong results with recurring ARR confirmed. ${
        ambers ? `The primary focus has shifted to ${ambers} where SPA negotiations regarding seller indemnity caps require client guidance.` : 'All workstreams are proceeding smoothly.'
      } ${
        moved ? `Note that the ${moved} milestone date shifted by 5 days due to management availability.` : ''
      } Target SPA signing date remains firm for ${deal.targetSigningDate}.`;

      setNarrative(draft);
      setIsGeneratingNarrative(false);
    }, 600);
  };

  const handleSend = () => {
    const update: WeeklyUpdate = {
      id: `up-wk${Date.now()}`,
      weekNumber: 31,
      date: new Date().toISOString().split('T')[0],
      headline,
      overallStatus,
      narrative: narrative || deal.sentUpdates[0]?.narrative || 'Weekly status update completed.',
      recipientCount,
      sentBy: 'Elena Rostova (VP)',
      workstreamSnapshot: deal.workstreams.map(w => ({ id: w.id, name: w.name, status: w.status, commentary: w.commentary })),
      riskSnapshotCount: deal.risks.filter(r => !r.isResolved).length,
      milestonesSnapshot: deal.milestones.map(m => ({ title: m.title, date: m.date, status: m.status }))
    };

    onSendUpdate(update);
    setStep('preview');
  };

  const titleId = 'weekly-update-ritual-title';

  return (
    <Dialog onClose={onClose} titleId={titleId} size="xl" className="flex flex-col">
      {/* Header Bar with Live Ritual Instrument Timer.
          The clock icon no longer pulses — an infinite animation next to a live
          counter reads as a loading state that never resolves. */}
      <OverlayHeader
        titleId={titleId}
        icon={<Clock className="w-5 h-5" />}
        title="Friday update ritual"
        subtitle="Generate a board-grade branded update without building a pitch deck"
        onClose={onClose}
        actions={
          <div className="hidden sm:flex items-center gap-2 bg-chrome-raised px-3 py-1.5 rounded-lg border border-chrome-line text-xs">
            <span className="text-on-chrome-muted">Elapsed</span>
            {/* aria-live so the running total is announced, but politely. */}
            <span
              className="font-mono font-semibold text-on-chrome"
              aria-live="polite"
              aria-atomic="true"
            >
              {formatTimer(secondsElapsed)}
            </span>
            <span className="text-on-chrome-muted">/ target 10 min</span>
          </div>
        }
      />

        {/* Modal Navigation Tabs */}
        <div className="bg-strong border-b border-line px-6 py-2 flex space-x-4 text-xs font-semibold">
          <button
            onClick={() => setStep('ritual')}
            className={`min-h-11 sm:min-h-0 py-1.5 px-3 rounded-md ${step === 'ritual' ? 'bg-surface text-brand-ink' : 'text-ink-soft hover:text-ink'}`}
          >
            1. Review & Narrative Draft
          </button>
          <button
            onClick={() => setStep('preview')}
            className={`min-h-11 sm:min-h-0 py-1.5 px-3 rounded-md ${step === 'preview' ? 'bg-surface text-brand-ink' : 'text-ink-soft hover:text-ink'}`}
          >
            2. Branded PDF & Email Preview
          </button>
          <button
            onClick={() => setStep('archive')}
            className={`min-h-11 sm:min-h-0 py-1.5 px-3 rounded-md ${step === 'archive' ? 'bg-surface text-brand-ink' : 'text-ink-soft hover:text-ink'}`}
          >
            Past Sent Updates ({deal.sentUpdates.length})
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          
          {step === 'ritual' && (
            <div className="space-y-5">
              
              {/* Overall Headline & Status */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-subtle p-4 rounded-xl border border-line">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-ink-soft mb-1" htmlFor="weekly-update-modal-headline-status-sentence-1">
                    Headline Status Sentence
                  </label>
                  <input id="weekly-update-modal-headline-status-sentence-1"
                    type="text"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    className="w-full text-xs p-2.5 bg-surface rounded-lg border border-line-strong font-semibold text-ink"
                    placeholder="Headline summary for client board..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink-soft mb-1" htmlFor="weekly-update-modal-overall-deal-status-2">
                    Overall Deal Status
                  </label>
                  <select id="weekly-update-modal-overall-deal-status-2"
                    value={overallStatus}
                    onChange={(e) => setOverallStatus(e.target.value as DealStatus)}
                    className="w-full text-xs font-bold p-2.5 bg-surface text-ink rounded-lg border border-line-strong"
                  >
                    <option value="green">GREEN - On Schedule</option>
                    <option value="amber">AMBER - Attention Needed</option>
                    <option value="red">RED - Critical Delay</option>
                  </select>
                </div>
              </div>

              {/* AI Narrative Generator Paragraph (WU-5) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-ink flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-brand-ink" />
                    <span>Weekly Executive Narrative Paragraph</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleGenerateAINarrative}
                    disabled={isGeneratingNarrative}
                    className="min-h-11 sm:min-h-0 text-xs text-brand-ink bg-brand-surface border border-brand px-3 py-1 rounded-lg font-semibold flex items-center gap-1"
                  >
                    {isGeneratingNarrative ? 'Drafting...' : 'Auto-Draft Narrative from Deltas'}
                  </button>
                </div>

                <textarea
                  aria-label="Weekly update narrative"
                  value={narrative || deal.sentUpdates[0]?.narrative || ''}
                  onChange={(e) => setNarrative(e.target.value)}
                  rows={4}
                  className="w-full text-sm p-3 rounded-lg border border-line-strong leading-relaxed bg-surface text-ink"
                  placeholder="Comprehensive narrative paragraph synthesizing all workstream changes..."
                />
              </div>

              {/* Workstream Quick Checklist */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-ink-soft uppercase tracking-wider">
                  Workstream Delta Summary (Included in Update)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {deal.workstreams.map(w => (
                    <div key={w.id} className="p-2.5 bg-subtle rounded-lg border border-line text-xs flex items-center justify-between">
                      <span className="font-bold text-ink">{w.name}</span>
                      <span className={`px-2 py-0.5 rounded text-2xs font-semibold uppercase ${
 w.status === 'green' ? 'bg-pos-surface text-pos-ink' : 'bg-caution-surface text-caution-ink'
 }`}>
                        {w.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-line">
                <button
                  onClick={handleSend}
                  className="min-h-11 sm:min-h-0 bg-brand hover:bg-brand-hover text-on-brand text-xs font-bold px-6 py-2.5 rounded-xl shadow-md flex items-center space-x-2"
                >
                  <span>Proceed to Branded Preview</span>
                  <Eye className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 'preview' && (
            <div className="space-y-6">
              
              {/* Branded PDF / Email Body Snapshot */}
              <div className="border border-line-strong rounded-2xl p-8 bg-surface shadow-lg space-y-6 max-w-2xl mx-auto">
                
                {/* Advisor Branding Header */}
                <div className="border-b pb-4 flex justify-between items-center">
                  <div>
                    <div className="text-lg font-bold text-ink tracking-tight" style={{ color: deal.branding.primaryColor }}>
                      {deal.branding.logoText}
                    </div>
                    <div className="text-2xs text-ink-muted font-bold uppercase tracking-widest">
                      {deal.branding.logoSubtext}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-brand-ink bg-brand-surface px-3 py-1 rounded-md border border-brand">
                      WEEKLY DEAL STATUS UPDATE
                    </span>
                    <div className="text-2xs text-ink-muted mt-1">
                      Date: {new Date().toLocaleDateString('en-GB')}
                    </div>
                  </div>
                </div>

                {/* Deal Title */}
                <div>
                  <h2 className="text-xl font-semibold text-ink">
                    {deal.codeName} • {deal.clientName}
                  </h2>
                  <p className="text-xs text-ink-muted">
                    Target Signing: {deal.targetSigningDate} | Phase: {deal.currentPhase}
                  </p>
                </div>

                {/* Overall Banner */}
                <div className={`p-4 rounded-xl border text-xs font-bold ${
 overallStatus === 'green' ? 'bg-pos-surface border-pos text-pos-ink' : 'bg-caution-surface border-caution text-caution-ink'
 }`}>
                  Overall Status: {overallStatus.toUpperCase()} — "{headline}"
                </div>

                {/* Executive Narrative */}
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-ink-soft uppercase tracking-wider">
                    Executive Narrative
                  </h4>
                  <p className="text-xs text-ink leading-relaxed font-medium bg-subtle p-4 rounded-xl border border-line">
                    {narrative || deal.sentUpdates[0]?.narrative || 'Weekly status update completed.'}
                  </p>
                </div>

                {/* Footer Stamp */}
                <div className="border-t pt-4 text-2xs text-ink-muted flex justify-between">
                  <span>Report generated via DealCockpit by {deal.advisorFirm}</span>
                  <span>Confidential — For Client Executive Eyes Only</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-between items-center pt-4 border-t border-line">
                <button
                  onClick={() => window.print()}
                  className="min-h-11 sm:min-h-0 px-4 py-2 border border-line-strong bg-surface text-ink-soft text-xs font-semibold rounded-lg hover:bg-subtle flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print / Export PDF</span>
                </button>

                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setStep('ritual')}
                    className="min-h-11 sm:min-h-0 px-4 py-2 text-ink-soft text-xs font-semibold hover:text-ink"
                  >
                    Back to Edit
                  </button>

                  <button
                    onClick={() => {
                      alert(`Weekly update successfully dispatched to ${recipientCount} client executive recipients! Logged in archive.`);
                      onClose();
                    }}
                    className="min-h-11 sm:min-h-0 bg-pos hover:brightness-110 text-on-pos text-xs font-bold px-6 py-2.5 rounded-xl shadow-md flex items-center space-x-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send Update to Client List ({recipientCount} Recipients)</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 'archive' && (
            <div className="space-y-4">
              <h3 className="font-bold text-ink text-sm">
                Sent Updates History Archive
              </h3>

              <div className="space-y-3">
                {deal.sentUpdates.map((up) => (
                  <div key={up.id} className="p-4 rounded-xl border border-line bg-subtle space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-ink">
                        Week {up.weekNumber} Update ({up.date})
                      </span>
                      <span className="text-2xs bg-pos-surface text-pos-ink font-bold px-2 py-0.5 rounded">
                        Dispatched to {up.recipientCount} recipients
                      </span>
                    </div>

                    <p className="text-xs text-ink-soft font-semibold">
                      "{up.headline}"
                    </p>

                    <p className="text-xs text-ink-soft line-clamp-2">
                      {up.narrative}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
    </Dialog>
  );
};

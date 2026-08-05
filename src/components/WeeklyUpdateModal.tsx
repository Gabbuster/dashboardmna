import React, { useState } from 'react';
import { Deal, DealStatus, Role, Risk, RiskScores, OpenPoint, Severity, UpdateLine, WeeklyUpdatePublishPayload } from '../types';
import {
  ClipboardList,
  Sparkles,
  Send,
  Printer,
  Eye,
  Plus,
  Trash2,
  Check,
  X,
  ChevronUp,
  ChevronDown,
  Calendar,
  ArrowLeft,
  SlidersHorizontal
} from 'lucide-react';
import { Dialog, OverlayHeader, Badge, Button, IconButton, statusTone, severityTone } from './ui/primitives';
import { RiskAssessmentEditor } from './RiskAssessmentEditor';
import { MID_SCORES, DEFAULT_SCORES_BY_SEVERITY, computeSeverityFromScores } from '../utils/riskScoring';

interface WeeklyUpdateModalProps {
  deal: Deal;
  currentRole: Role;
  onClose: () => void;
  onPublish: (payload: WeeklyUpdatePublishPayload) => void;
}

const uid = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

/** Default line text for a workstream nobody has written about yet — a
 * deliberate "no news" answer, not a blank the author must clear first. Lines
 * still carrying this text are dropped when the update is published. */
const NO_CHANGE = 'No major development this week.';

const RAG_OPTIONS: { value: DealStatus; label: string }[] = [
  { value: 'green', label: 'Green' },
  { value: 'amber', label: 'Amber' },
  { value: 'red', label: 'Red' },
];

/** Small RAG toggle used for the per-workstream status picker below. */
const RagPicker: React.FC<{ value: DealStatus; onChange: (v: DealStatus) => void }> = ({ value, onChange }) => (
  <div className="flex items-center gap-1" role="group" aria-label="Status">
    {RAG_OPTIONS.map(opt => {
      const active = value === opt.value;
      const tone = statusTone(opt.value);
      return (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          aria-pressed={active}
          title={opt.label}
          className={`min-h-8 min-w-8 px-2 rounded-md text-2xs font-bold uppercase border transition-colors duration-200 cursor-pointer ${
            active
              ? tone === 'pos'
                ? 'bg-pos text-on-pos border-transparent'
                : tone === 'caution'
                  ? 'bg-caution text-on-caution border-transparent'
                  : 'bg-crit text-on-crit border-transparent'
              : 'bg-surface text-ink-muted border-line-strong hover:bg-subtle'
          }`}
        >
          {opt.label[0]}
        </button>
      );
    })}
  </div>
);

export const WeeklyUpdateModal: React.FC<WeeklyUpdateModalProps> = ({
  deal,
  currentRole,
  onClose,
  onPublish
}) => {
  const [step, setStep] = useState<'compose' | 'preview' | 'archive'>('compose');

  // Headline & status
  const [headline, setHeadline] = useState(deal.headline);
  const [overallStatus, setOverallStatus] = useState<DealStatus>(deal.overallStatus);
  const [recipientCount, setRecipientCount] = useState(deal.insidedMembers?.length || 6);

  // Workstream status quick-set — commentary is driven by tagged lines below,
  // not typed separately here.
  const [workstreamStatus, setWorkstreamStatus] = useState<Record<string, DealStatus>>(
    () => Object.fromEntries(deal.workstreams.filter(w => !w.isArchived).map(w => [w.id, w.status]))
  );

  // This week's update — the manually-authored lines that become both the
  // exec-facing story and, when tagged, a workstream's commentary + history.
  // Each workstream starts pre-filled with the "nothing to report" sentinel:
  // that's a valid, deliberate answer on its own, not a value the author is
  // required to overwrite before publishing.
  const [lines, setLines] = useState<UpdateLine[]>(() =>
    deal.workstreams
      .filter(w => !w.isArchived)
      .map(w => ({ id: uid('ln'), text: NO_CHANGE, workstreamId: w.id }))
  );

  const addLine = () => setLines(prev => [...prev, { id: uid('ln'), text: '' }]);
  const removeLine = (id: string) => setLines(prev => prev.filter(l => l.id !== id));
  const updateLineText = (id: string, text: string) =>
    setLines(prev => prev.map(l => (l.id === id ? { ...l, text } : l)));
  const updateLineTag = (id: string, workstreamId: string) =>
    setLines(prev => prev.map(l => (l.id === id ? { ...l, workstreamId: workstreamId || undefined } : l)));
  const moveLine = (id: string, dir: -1 | 1) =>
    setLines(prev => {
      const idx = prev.findIndex(l => l.id === id);
      const swapWith = idx + dir;
      if (idx < 0 || swapWith < 0 || swapWith >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[swapWith]] = [next[swapWith], next[idx]];
      return next;
    });

  // Risks — resolve existing, re-assess existing (keeps the spider-chart
  // datapoints current week to week), or draft new ones inline.
  const [resolvedRiskIds, setResolvedRiskIds] = useState<string[]>([]);
  const [newRisks, setNewRisks] = useState<Risk[]>([]);
  const [showAddRisk, setShowAddRisk] = useState(false);
  const [riskTitle, setRiskTitle] = useState('');
  const [riskSeverity, setRiskSeverity] = useState<Severity>('medium');
  const [riskDetailed, setRiskDetailed] = useState(false);
  const [riskScores, setRiskScores] = useState<RiskScores>(MID_SCORES);
  const [riskLikelihood, setRiskLikelihood] = useState(3);
  const [riskMitigation, setRiskMitigation] = useState('');
  const activeRisks = deal.risks.filter(r => !r.isResolved && !resolvedRiskIds.includes(r.id));

  const toggleResolveRisk = (id: string) =>
    setResolvedRiskIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));

  const addDraftRisk = () => {
    if (!riskTitle.trim() || !riskMitigation.trim()) return;
    setNewRisks(prev => [...prev, {
      id: uid('risk'),
      title: riskTitle,
      severity: riskDetailed ? computeSeverityFromScores(riskScores, riskLikelihood) : riskSeverity,
      trend: 'stable',
      mitigation: riskMitigation,
      owner: deal.advisorFirm,
      isResolved: false,
      scores: riskDetailed ? riskScores : undefined,
      likelihood: riskDetailed ? riskLikelihood : undefined
    }]);
    setRiskTitle(''); setRiskMitigation(''); setShowAddRisk(false);
    setRiskDetailed(false); setRiskScores(MID_SCORES); setRiskLikelihood(3);
  };

  // Re-assessment of an already-existing risk. Only one is edited at a time;
  // saving folds it into `riskAssessments` keyed by risk id.
  const [assessingRiskId, setAssessingRiskId] = useState<string | null>(null);
  const [assessSeverity, setAssessSeverity] = useState<Severity>('medium');
  const [assessDetailed, setAssessDetailed] = useState(false);
  const [assessScores, setAssessScores] = useState<RiskScores>(MID_SCORES);
  const [assessLikelihood, setAssessLikelihood] = useState(3);
  const [riskAssessments, setRiskAssessments] = useState<Record<string, { severity: Severity; scores?: RiskScores; likelihood?: number }>>({});

  const startAssessingRisk = (risk: Risk) => {
    const draft = riskAssessments[risk.id];
    setAssessSeverity(draft?.severity ?? risk.severity);
    setAssessDetailed(draft ? !!draft.scores : !!risk.scores);
    setAssessScores(draft?.scores ?? risk.scores ?? DEFAULT_SCORES_BY_SEVERITY[risk.severity]);
    setAssessLikelihood(draft?.likelihood ?? risk.likelihood ?? 3);
    setAssessingRiskId(risk.id);
  };

  const saveRiskAssessment = () => {
    if (!assessingRiskId) return;
    setRiskAssessments(prev => ({
      ...prev,
      [assessingRiskId]: assessDetailed
        ? { severity: computeSeverityFromScores(assessScores, assessLikelihood), scores: assessScores, likelihood: assessLikelihood }
        : { severity: assessSeverity, scores: undefined, likelihood: undefined }
    }));
    setAssessingRiskId(null);
  };

  // Decisions needed from the exec — same pattern as risks.
  const [closedOpenPointIds, setClosedOpenPointIds] = useState<string[]>([]);
  const [newOpenPoints, setNewOpenPoints] = useState<OpenPoint[]>([]);
  const [showAddOp, setShowAddOp] = useState(false);
  const [opTitle, setOpTitle] = useState('');
  const [opOwner, setOpOwner] = useState('');
  const [opNeededBy, setOpNeededBy] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });
  const activeOpenPoints = deal.openPoints.filter(p => !p.isClosed && !closedOpenPointIds.includes(p.id));

  const toggleCloseOpenPoint = (id: string) =>
    setClosedOpenPointIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));

  const addDraftOpenPoint = () => {
    if (!opTitle.trim() || !opOwner.trim() || !opNeededBy) return;
    setNewOpenPoints(prev => [...prev, { id: uid('op'), title: opTitle, owner: opOwner, neededByDate: opNeededBy, isClosed: false }]);
    setOpTitle(''); setOpOwner(''); setShowAddOp(false);
  };

  // Milestones — only dates move here; reason required whenever one does.
  const openMilestones = deal.milestones.filter(m => m.status !== 'done');
  const [milestoneDates, setMilestoneDates] = useState<Record<string, string>>(
    () => Object.fromEntries(openMilestones.map(m => [m.id, m.date]))
  );
  const [milestoneReasons, setMilestoneReasons] = useState<Record<string, string>>({});

  // A line only carries content once it says something beyond "no change" —
  // that's what keeps an all-quiet week from padding the report with six
  // identical placeholder bullets.
  const meaningfulLines = lines.filter(l => l.text.trim() && l.text.trim() !== NO_CHANGE);
  const canContinue = headline.trim().length > 0;

  const buildUpdate = () => {
    const linesOut = meaningfulLines.map(l => ({ ...l, text: l.text.trim() }));
    return {
      id: uid('up'),
      weekNumber: deal.sentUpdates.length + 1,
      date: new Date().toISOString().split('T')[0],
      headline,
      overallStatus,
      lines: linesOut,
      recipientCount,
      sentBy: 'Elena Rostova (VP)',
      workstreamSnapshot: deal.workstreams.map(w => ({
        id: w.id, name: w.name,
        status: workstreamStatus[w.id] ?? w.status,
        commentary: linesOut.find(l => l.workstreamId === w.id)?.text ?? w.commentary
      })),
      riskSnapshotCount: activeRisks.length + newRisks.length,
      milestonesSnapshot: deal.milestones.map(m => ({
        title: m.title, date: milestoneDates[m.id] ?? m.date, status: m.status
      }))
    };
  };

  const handlePublish = () => {
    const update = buildUpdate();
    const milestoneDateChanges = openMilestones
      .filter(m => milestoneDates[m.id] && milestoneDates[m.id] !== m.date)
      .map(m => ({ id: m.id, date: milestoneDates[m.id], reason: milestoneReasons[m.id] || 'Schedule adjustment by deal team' }));

    onPublish({
      update,
      workstreamStatusChanges: Object.entries(workstreamStatus).map(([id, status]) => ({ id, status })),
      newRisks,
      resolvedRiskIds,
      newOpenPoints,
      closedOpenPointIds,
      milestoneDateChanges,
      riskAssessmentUpdates: Object.keys(riskAssessments).map((id) => ({ id, ...riskAssessments[id] }))
    });
    onClose();
  };

  const titleId = 'weekly-update-title';
  const previewUpdate = buildUpdate();

  return (
    <Dialog onClose={onClose} titleId={titleId} size="xl" className="flex flex-col">
      <OverlayHeader
        titleId={titleId}
        icon={<ClipboardList className="w-5 h-5" />}
        title="Weekly update"
        subtitle="Update workstreams, risks, decisions and the timeline in one place, then send"
        onClose={onClose}
      />

      <div className="bg-strong border-b border-line px-6 py-2 flex space-x-4 text-xs font-semibold">
        <button
          onClick={() => setStep('compose')}
          className={`min-h-11 sm:min-h-0 py-1.5 px-3 rounded-md ${step === 'compose' ? 'bg-surface text-brand-ink' : 'text-ink-soft hover:text-ink'}`}
        >
          Compose
        </button>
        <button
          onClick={() => canContinue && setStep('preview')}
          disabled={!canContinue}
          className={`min-h-11 sm:min-h-0 py-1.5 px-3 rounded-md disabled:opacity-40 disabled:cursor-not-allowed ${step === 'preview' ? 'bg-surface text-brand-ink' : 'text-ink-soft hover:text-ink'}`}
        >
          Preview & Send
        </button>
        <button
          onClick={() => setStep('archive')}
          className={`min-h-11 sm:min-h-0 py-1.5 px-3 rounded-md ${step === 'archive' ? 'bg-surface text-brand-ink' : 'text-ink-soft hover:text-ink'}`}
        >
          Past Updates ({deal.sentUpdates.length})
        </button>
      </div>

      <div className="p-6 overflow-y-auto flex-1 space-y-6">

        {step === 'compose' && (
          <div className="space-y-6">

            {/* Headline & Overall Status */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-subtle p-4 rounded-xl border border-line">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-ink-soft mb-1" htmlFor="wum-headline">
                  Headline Status Sentence
                </label>
                <input id="wum-headline"
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  className="w-full text-xs p-2.5 bg-surface rounded-lg border border-line-strong font-semibold text-ink"
                  placeholder="Headline summary for client board..."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-ink-soft mb-1" htmlFor="wum-status">
                  Overall Deal Status
                </label>
                <select id="wum-status"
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

            {/* Workstreams — status only; commentary comes from tagged lines below */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-ink-soft uppercase tracking-wider">
                Workstreams
              </h3>
              <div className="space-y-1.5">
                {deal.workstreams.filter(w => !w.isArchived).map(w => (
                  <div key={w.id} className="flex items-center justify-between gap-3 p-2.5 bg-subtle rounded-lg border border-line">
                    <span className="text-xs font-semibold text-ink truncate">{w.name}</span>
                    <RagPicker
                      value={workstreamStatus[w.id] ?? w.status}
                      onChange={(v) => setWorkstreamStatus(prev => ({ ...prev, [w.id]: v }))}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* This week's update — the manually-authored lines */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-ink flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-brand-ink" />
                  <span>This week's update</span>
                </label>
                <Button variant="outline" size="sm" onClick={addLine}>
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Add line
                </Button>
              </div>

              <div className="space-y-2">
                {lines.map((line, idx) => (
                  <div key={line.id} className="flex items-start gap-2 bg-subtle border border-line rounded-lg p-2">
                    <div className="flex flex-col shrink-0 pt-1">
                      <button
                        type="button"
                        aria-label="Move line up"
                        onClick={() => moveLine(line.id, -1)}
                        disabled={idx === 0}
                        className="p-1 text-ink-muted hover:text-ink-soft rounded cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Move line down"
                        onClick={() => moveLine(line.id, 1)}
                        disabled={idx === lines.length - 1}
                        className="p-1 text-ink-muted hover:text-ink-soft rounded cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <label className="sr-only" htmlFor={`wum-line-${line.id}`}>Update line {idx + 1}</label>
                      <textarea
                        id={`wum-line-${line.id}`}
                        value={line.text}
                        onChange={(e) => updateLineText(line.id, e.target.value)}
                        rows={2}
                        placeholder="What happened, and why it matters..."
                        className="w-full text-sm p-2 rounded-lg border border-line-strong bg-surface text-ink leading-snug"
                      />
                      <label className="sr-only" htmlFor={`wum-line-tag-${line.id}`}>Tag line {idx + 1} to a workstream</label>
                      <select
                        id={`wum-line-tag-${line.id}`}
                        value={line.workstreamId || ''}
                        onChange={(e) => updateLineTag(line.id, e.target.value)}
                        className="text-2xs font-semibold p-1.5 bg-surface text-ink-soft rounded-md border border-line-strong"
                      >
                        <option value="">General — no workstream</option>
                        {deal.workstreams.filter(w => !w.isArchived).map(w => (
                          <option key={w.id} value={w.id}>Tag: {w.name}</option>
                        ))}
                      </select>
                    </div>

                    <IconButton label="Remove line" tone="danger" onClick={() => removeLine(line.id)}>
                      <Trash2 className="w-4 h-4" />
                    </IconButton>
                  </div>
                ))}
              </div>
            </div>

            {/* Risks */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-ink-soft uppercase tracking-wider">Risks</h3>
                <Button variant="outline" size="sm" onClick={() => setShowAddRisk(v => !v)}>
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  {showAddRisk ? 'Cancel' : 'Add risk'}
                </Button>
              </div>

              {showAddRisk && (
                <div className="p-3 bg-subtle border border-line rounded-lg space-y-3">
                  <input
                    value={riskTitle}
                    onChange={(e) => setRiskTitle(e.target.value)}
                    placeholder="Risk title"
                    className="w-full text-xs p-2 rounded-lg border border-line-strong bg-surface text-ink"
                  />
                  <input
                    value={riskMitigation}
                    onChange={(e) => setRiskMitigation(e.target.value)}
                    placeholder="Mitigation"
                    className="w-full text-xs p-2 rounded-lg border border-line-strong bg-surface text-ink"
                  />
                  <RiskAssessmentEditor
                    severity={riskSeverity}
                    onSeverityChange={setRiskSeverity}
                    detailed={riskDetailed}
                    onDetailedChange={setRiskDetailed}
                    scores={riskScores}
                    onScoresChange={setRiskScores}
                    likelihood={riskLikelihood}
                    onLikelihoodChange={setRiskLikelihood}
                    idPrefix="wum-new-risk"
                  />
                  <div className="flex justify-end">
                    <Button variant="primary" size="sm" onClick={addDraftRisk}>Add</Button>
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                {newRisks.map(r => (
                  <div key={r.id} className="flex items-center justify-between gap-2 p-2.5 bg-brand-surface border border-brand rounded-lg text-xs">
                    <span className="font-semibold text-ink">{r.title} <Badge tone={severityTone(r.severity)} className="ml-1">{r.severity}</Badge></span>
                    <span className="text-2xs text-brand-ink font-semibold">New</span>
                  </div>
                ))}
                {activeRisks.map(r => {
                  const draft = riskAssessments[r.id];
                  const effectiveSeverity = draft?.severity ?? r.severity;
                  const hasDetail = draft ? !!draft.scores : !!r.scores;
                  return (
                    <div key={r.id} className="p-2.5 bg-subtle border border-line rounded-lg text-xs space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-ink truncate">
                          {r.title} <Badge tone={severityTone(effectiveSeverity)} className="ml-1">{effectiveSeverity}</Badge>
                          {draft && <Badge tone="brand" className="ml-1">Re-assessed</Badge>}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => (assessingRiskId === r.id ? setAssessingRiskId(null) : startAssessingRisk(r))}
                            className="min-h-8 inline-flex items-center gap-1 text-2xs font-semibold text-brand-ink hover:underline cursor-pointer"
                          >
                            <SlidersHorizontal className="w-3 h-3" aria-hidden="true" />
                            {hasDetail ? 'Review 5-axis' : 'Assess 5-axis'}
                          </button>
                          <label className="flex items-center gap-1.5 text-2xs text-ink-soft cursor-pointer">
                            <input type="checkbox" checked={resolvedRiskIds.includes(r.id)} onChange={() => toggleResolveRisk(r.id)} className="w-4 h-4" />
                            Mark resolved
                          </label>
                        </div>
                      </div>

                      {assessingRiskId === r.id && (
                        <div className="p-3 bg-surface border border-line rounded-lg space-y-3">
                          <RiskAssessmentEditor
                            severity={assessSeverity}
                            onSeverityChange={setAssessSeverity}
                            detailed={assessDetailed}
                            onDetailedChange={setAssessDetailed}
                            scores={assessScores}
                            onScoresChange={setAssessScores}
                            likelihood={assessLikelihood}
                            onLikelihoodChange={setAssessLikelihood}
                            idPrefix={`wum-assess-${r.id}`}
                          />
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="sm" onClick={() => setAssessingRiskId(null)}>Cancel</Button>
                            <Button variant="primary" size="sm" onClick={saveRiskAssessment}>Save assessment</Button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
                {activeRisks.length === 0 && newRisks.length === 0 && (
                  <p className="text-xs text-ink-muted">No active risks logged.</p>
                )}
              </div>
            </div>

            {/* Decisions needed */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-ink-soft uppercase tracking-wider">Decisions needed from the exec</h3>
                <Button variant="outline" size="sm" onClick={() => setShowAddOp(v => !v)}>
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  {showAddOp ? 'Cancel' : 'Add decision'}
                </Button>
              </div>

              {showAddOp && (
                <div className="p-3 bg-subtle border border-line rounded-lg space-y-2">
                  <input
                    value={opTitle}
                    onChange={(e) => setOpTitle(e.target.value)}
                    placeholder="Decision / action title"
                    className="w-full text-xs p-2 rounded-lg border border-line-strong bg-surface text-ink"
                  />
                  <div className="flex gap-2">
                    <input
                      value={opOwner}
                      onChange={(e) => setOpOwner(e.target.value)}
                      placeholder="Owner"
                      className="flex-1 min-w-0 text-xs p-2 rounded-lg border border-line-strong bg-surface text-ink"
                    />
                    <input
                      type="date"
                      value={opNeededBy}
                      onChange={(e) => setOpNeededBy(e.target.value)}
                      className="text-xs p-2 rounded-lg border border-line-strong bg-surface text-ink"
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button variant="primary" size="sm" onClick={addDraftOpenPoint}>Add</Button>
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                {newOpenPoints.map(op => (
                  <div key={op.id} className="flex items-center justify-between gap-2 p-2.5 bg-brand-surface border border-brand rounded-lg text-xs">
                    <span className="font-semibold text-ink truncate">{op.title}</span>
                    <span className="text-2xs text-brand-ink font-semibold shrink-0">New</span>
                  </div>
                ))}
                {activeOpenPoints.map(op => (
                  <label key={op.id} className="flex items-center justify-between gap-2 p-2.5 bg-subtle border border-line rounded-lg text-xs cursor-pointer">
                    <span className="font-semibold text-ink truncate">{op.title}</span>
                    <span className="flex items-center gap-1.5 text-2xs text-ink-soft shrink-0">
                      <input type="checkbox" checked={closedOpenPointIds.includes(op.id)} onChange={() => toggleCloseOpenPoint(op.id)} className="w-4 h-4" />
                      Mark closed
                    </span>
                  </label>
                ))}
                {activeOpenPoints.length === 0 && newOpenPoints.length === 0 && (
                  <p className="text-xs text-ink-muted">No open decisions pending.</p>
                )}
              </div>
            </div>

            {/* Timeline */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-ink-soft uppercase tracking-wider">Timeline</h3>
              <div className="space-y-1.5">
                {openMilestones.map(m => {
                  const changed = milestoneDates[m.id] !== m.date;
                  return (
                    <div key={m.id} className="p-2.5 bg-subtle border border-line rounded-lg space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-ink truncate">{m.title}</span>
                        <span className="flex items-center gap-1.5 shrink-0">
                          <Calendar className="w-3.5 h-3.5 text-ink-muted" aria-hidden="true" />
                          <input
                            type="date"
                            value={milestoneDates[m.id] ?? m.date}
                            onChange={(e) => setMilestoneDates(prev => ({ ...prev, [m.id]: e.target.value }))}
                            className="text-xs p-1.5 rounded-md border border-line-strong bg-surface text-ink"
                          />
                        </span>
                      </div>
                      {changed && (
                        <input
                          value={milestoneReasons[m.id] || ''}
                          onChange={(e) => setMilestoneReasons(prev => ({ ...prev, [m.id]: e.target.value }))}
                          placeholder="Reason for the date change..."
                          className="w-full text-2xs p-2 rounded-md border border-caution bg-caution-surface text-caution-ink placeholder:text-caution-ink/60"
                        />
                      )}
                    </div>
                  );
                })}
                {openMilestones.length === 0 && (
                  <p className="text-xs text-ink-muted">No open milestones.</p>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-line">
              <Button variant="primary" onClick={() => canContinue && setStep('preview')} disabled={!canContinue}>
                <span>Continue to Preview</span>
                <Eye className="w-4 h-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}

        {step === 'preview' && (
          <div className="space-y-6">
            <div className="border border-line-strong rounded-2xl p-8 bg-surface shadow-lg space-y-6 max-w-2xl mx-auto">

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

              <div>
                <h2 className="text-xl font-semibold text-ink">
                  {deal.codeName} • {deal.clientName}
                </h2>
                <p className="text-xs text-ink-muted">
                  Target Signing: {deal.targetSigningDate} | Phase: {deal.currentPhase}
                </p>
              </div>

              <div className={`p-4 rounded-xl border text-xs font-bold ${
                overallStatus === 'green' ? 'bg-pos-surface border-pos text-pos-ink' : overallStatus === 'amber' ? 'bg-caution-surface border-caution text-caution-ink' : 'bg-crit-surface border-crit text-crit-ink'
              }`}>
                Overall Status: {overallStatus.toUpperCase()} — "{headline}"
              </div>

              <div className="space-y-1">
                <h4 className="text-xs font-bold text-ink-soft uppercase tracking-wider">
                  This Week's Update
                </h4>
                {previewUpdate.lines.length > 0 ? (
                  <ol className="space-y-2 bg-subtle p-4 rounded-xl border border-line list-decimal list-inside">
                    {previewUpdate.lines.map(l => {
                      const ws = deal.workstreams.find(w => w.id === l.workstreamId);
                      return (
                        <li key={l.id} className="text-xs text-ink leading-relaxed font-medium">
                          {l.text}
                          {ws && <Badge tone="brand" className="ml-2">{ws.name}</Badge>}
                        </li>
                      );
                    })}
                  </ol>
                ) : (
                  <p className="text-xs text-ink-soft italic bg-subtle p-4 rounded-xl border border-line">
                    No material developments to report this week.
                  </p>
                )}
              </div>

              <div className="border-t pt-4 text-2xs text-ink-muted flex justify-between">
                <span>Report generated via DealCockpit by {deal.advisorFirm}</span>
                <span>Confidential — For Client Executive Eyes Only</span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-line">
              <Button variant="outline" onClick={() => window.print()}>
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>Print / Export PDF</span>
              </Button>

              <div className="flex items-center space-x-3">
                <Button variant="ghost" onClick={() => setStep('compose')}>
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  Back to Edit
                </Button>

                <Button variant="primary" size="md" onClick={handlePublish} className="shadow-md">
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Send Update to Client List ({recipientCount} Recipients)</span>
                </Button>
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
                      Update #{up.weekNumber} ({up.date})
                    </span>
                    <span className="text-2xs bg-pos-surface text-pos-ink font-bold px-2 py-0.5 rounded">
                      Dispatched to {up.recipientCount} recipients
                    </span>
                  </div>

                  <p className="text-xs text-ink-soft font-semibold">
                    "{up.headline}"
                  </p>

                  <ul className="space-y-1">
                    {up.lines?.slice(0, 3).map(l => (
                      <li key={l.id} className="text-xs text-ink-soft line-clamp-1">• {l.text}</li>
                    ))}
                  </ul>
                </div>
              ))}
              {deal.sentUpdates.length === 0 && (
                <p className="text-xs text-ink-muted">No updates sent yet.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </Dialog>
  );
};

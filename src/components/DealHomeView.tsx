import React, { useState } from 'react';
import { Deal, Role, CompanyFinancials, Workstream, Risk, KeyDocument } from '../types';
import { CompanyFinancialsModal } from './CompanyFinancialsModal';
import { RiskRadarChart, RiskScoreSummary } from './RiskRadarChart';
import { 
  ShieldCheck, 
  AlertTriangle, 
  AlertCircle, 
  Clock, 
  Calendar, 
  Layers, 
  TrendingUp, 
  TrendingDown,
  Minus,
  Plus,
  ArrowRight, 
  CheckCircle2, 
  FileText, 
  UserCheck, 
  Sparkles,
  ExternalLink,
  Building2,
  BarChart3,
  Users,
  CreditCard,
  Activity,
  Info,
  X,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Pencil,
  Send
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  Dialog,
  EmptyState,
  IconButton,
  StatTile,
  StatusDot,
  severityTone,
  statusTone,
  type Tone,
} from './ui/primitives';

interface DealHomeViewProps {
  deal: Deal;
  currentRole: Role;
  onNavigateTab: (tab: string) => void;
  onOpenCoach: (prompt?: string) => void;
  onOpenWeeklyUpdate: () => void;
  onSaveFinancials?: (financials: CompanyFinancials) => void;
  onCloseOpenPoint?: (pointId: string) => void;
  onUpdateKeyDocuments?: (updatedDocs: KeyDocument[]) => void;
  onUpdatePhases?: (phaseSet: string[], currentPhase: string) => void;
}

const DEFAULT_FINANCIALS: CompanyFinancials = {
  targetCompanyName: 'Titan Tech Solutions AB',
  industrySector: 'Enterprise SaaS & Cloud Infrastructure',
  headquarters: 'Stockholm, Sweden',
  description: 'Nordic enterprise software leader delivering cloud infrastructure and cybersecurity management across European B2B clients.',
  currency: '€',
  unit: '€M',
  years: [
    { year: '2023', revenue: 18.5, ebitda: 3.2, capex: 1.1, netDebt: 8.5, employees: 142 },
    { year: '2024', revenue: 22.1, ebitda: 4.8, capex: 1.4, netDebt: 6.2, employees: 165 },
    { year: '2025', revenue: 26.4, ebitda: 6.1, capex: 1.8, netDebt: 4.1, employees: 185 },
  ]
};

const DEFAULT_KEY_DOCS: KeyDocument[] = [
  {
    id: 'doc-cim',
    title: 'Confidential Information Memorandum (CIM)',
    category: 'Info Memo',
    fileFormat: 'PDF',
    fileSize: '4.8 MB',
    updatedDate: '2026-07-15',
    dataroomUrl: 'https://dataroom.klarheit-partners.de/titan/CIM_Titan_vFinal.pdf',
    isFinal: true
  },
  {
    id: 'doc-teaser',
    title: 'Project Titan Executive Teaser',
    category: 'Teaser',
    fileFormat: 'PDF',
    fileSize: '1.2 MB',
    updatedDate: '2026-06-28',
    dataroomUrl: 'https://dataroom.klarheit-partners.de/titan/Project_Titan_Teaser.pdf',
    isFinal: true
  },
  {
    id: 'doc-spa',
    title: 'Share Purchase Agreement (SPA) - Executed Draft',
    category: 'SPA',
    fileFormat: 'DOCX',
    fileSize: '2.4 MB',
    updatedDate: '2026-08-01',
    dataroomUrl: 'https://dataroom.klarheit-partners.de/titan/SPA_Project_Titan_v2.1.docx',
    isFinal: true
  },
  {
    id: 'doc-fvdd',
    title: 'Financial & Tax VDD Final Report (KPMG)',
    category: 'VDD Report',
    fileFormat: 'PDF',
    fileSize: '8.5 MB',
    updatedDate: '2026-07-28',
    dataroomUrl: 'https://dataroom.klarheit-partners.de/titan/KPMG_FVDD_Report_Final.pdf',
    isFinal: true
  },
  {
    id: 'doc-valuation',
    title: 'LBO & 3-Year Valuation Financial Model',
    category: 'Valuation',
    fileFormat: 'XLSX',
    fileSize: '6.1 MB',
    updatedDate: '2026-07-30',
    dataroomUrl: 'https://dataroom.klarheit-partners.de/titan/Titan_Financial_Model_v4.xlsx',
    isFinal: true
  }
];

interface SummaryItem {
  key: string;
  tone: Tone;
  title: string;
  meta: string;
  badge: string;
  onSelect: () => void;
  /** Becomes the row's accessible name, so the purpose is clear out of context. */
  actionHint: string;
}

/**
 * The workstream-health and active-risk widgets were two near-identical blocks
 * of markup. They share this list instead.
 *
 * Rows are real <button>s: they were clickable <div>s, which meant the only way
 * to open a workstream's rationale was with a mouse. The status word is spelled
 * out in the badge alongside the tint, so meaning never rests on colour alone.
 */
const SummaryList: React.FC<{
  items: SummaryItem[];
  emptyTitle: string;
  emptyDescription?: string;
  columns?: 1 | 2;
}> = ({ items, emptyTitle, emptyDescription, columns = 1 }) => {
  if (items.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  const EDGE: Record<Tone, string> = {
    neutral: 'border-l-line-strong',
    brand: 'border-l-brand',
    pos: 'border-l-pos',
    caution: 'border-l-caution',
    crit: 'border-l-crit',
  };

  return (
    <ul className={`grid gap-2 ${columns === 2 ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>
      {items.map((item) => (
        <li key={item.key}>
          <button
            type="button"
            onClick={item.onSelect}
            aria-label={item.actionHint}
            className={`w-full text-left p-2.5 rounded-lg border border-line border-l-4 bg-surface hover:bg-subtle hover:border-line-strong transition-colors duration-200 cursor-pointer flex items-center justify-between gap-2 group ${EDGE[item.tone]}`}
          >
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5">
                <StatusDot tone={item.tone} />
                <span className="text-sm font-medium text-ink truncate">{item.title}</span>
              </span>
              <span className="block text-2xs text-ink-muted truncate mt-0.5 pl-3.5">
                {item.meta}
              </span>
            </span>

            <span className="flex items-center gap-1.5 shrink-0">
              <Badge tone={item.tone}>{item.badge}</Badge>
              <ChevronRight
                className="w-4 h-4 text-ink-muted group-hover:text-brand-ink transition-colors duration-200"
                aria-hidden="true"
              />
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
};

/**
 * "Why is this amber?" dialog, shared by the workstream and risk drill-downs.
 *
 * Replaces two hand-rolled overlays that were byte-for-byte similar and had no
 * dialog role, no Escape handling and no focus management — opening one from the
 * keyboard left you stranded behind the scrim.
 */
const RationaleDialog: React.FC<{
  titleId: string;
  title: string;
  tone: Tone;
  badge: string;
  meta: React.ReactNode;
  reasonLabel: string;
  reasonIcon: React.ReactNode;
  reason: string;
  onClose: () => void;
  linkLabel: string;
  onFollowLink: () => void;
  children?: React.ReactNode;
}> = ({
  titleId,
  title,
  tone,
  badge,
  meta,
  reasonLabel,
  reasonIcon,
  reason,
  onClose,
  linkLabel,
  onFollowLink,
  children,
}) => {
  const REASON_PANEL: Record<Tone, string> = {
    neutral: 'bg-subtle border-line',
    brand: 'bg-brand-surface border-brand-border',
    pos: 'bg-pos-surface border-pos-border',
    caution: 'bg-caution-surface border-caution-border',
    crit: 'bg-crit-surface border-crit-border',
  };

  return (
    <Dialog onClose={onClose} titleId={titleId}>
      <div className="p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3 border-b border-line pb-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id={titleId} className="text-base font-semibold text-ink">
                {title}
              </h2>
              <Badge tone={tone}>{badge}</Badge>
            </div>
            <p className="text-xs text-ink-muted mt-1">{meta}</p>
          </div>
          <IconButton label="Close" onClick={onClose}>
            <X className="w-5 h-5" />
          </IconButton>
        </div>

        <div className={`p-4 rounded-lg border ${REASON_PANEL[tone]}`}>
          <h3 className="text-2xs font-semibold uppercase tracking-wide text-ink-soft mb-1 flex items-center gap-1.5">
            {reasonIcon}
            {reasonLabel}
          </h3>
          <p className="text-sm text-ink leading-relaxed">“{reason}”</p>
        </div>

        {children}

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-line">
          <Button variant="ghost" size="sm" onClick={onFollowLink}>
            {linkLabel}
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Button>
          <Button variant="neutral" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Dialog>
  );
};

export const DealHomeView: React.FC<DealHomeViewProps> = ({
  deal,
  currentRole,
  onNavigateTab,
  onOpenCoach,
  onOpenWeeklyUpdate,
  onSaveFinancials,
  onCloseOpenPoint,
  onUpdateKeyDocuments,
  onUpdatePhases
}) => {
  const [showFinancialsModal, setShowFinancialsModal] = useState(false);
  const [selectedWorkstream, setSelectedWorkstream] = useState<Workstream | null>(null);
  const [selectedRisk, setSelectedRisk] = useState<Risk | null>(null);
  const [isTargetExpanded, setIsTargetExpanded] = useState(false);

  // Phase editor state (deal team / firm admin only)
  const [isEditingPhases, setIsEditingPhases] = useState(false);
  const [draftPhases, setDraftPhases] = useState<string[]>(deal.phaseSet);
  const [draftCurrentPhase, setDraftCurrentPhase] = useState(deal.currentPhase);
  const [newPhaseName, setNewPhaseName] = useState('');

  const startEditingPhases = () => {
    setDraftPhases(deal.phaseSet);
    setDraftCurrentPhase(deal.currentPhase);
    setNewPhaseName('');
    setIsEditingPhases(true);
  };

  const renamePhase = (idx: number, value: string) => {
    setDraftPhases(prev => prev.map((p, i) => (i === idx ? value : p)));
    if (draftPhases[idx] === draftCurrentPhase) setDraftCurrentPhase(value);
  };

  const removePhase = (idx: number) => {
    setDraftPhases(prev => prev.filter((_, i) => i !== idx));
  };

  const addPhase = () => {
    const name = newPhaseName.trim();
    if (!name || draftPhases.includes(name)) return;
    setDraftPhases(prev => [...prev, name]);
    setNewPhaseName('');
  };

  const savePhases = () => {
    const cleaned = Array.from(new Set(draftPhases.map(p => p.trim()).filter(Boolean)));
    if (cleaned.length === 0) return;
    const current = cleaned.includes(draftCurrentPhase) ? draftCurrentPhase : cleaned[cleaned.length - 1];
    onUpdatePhases?.(cleaned, current);
    setIsEditingPhases(false);
  };

  // Key Documents State
  const [showDocModal, setShowDocModal] = useState(false);
  const [editingDoc, setEditingDoc] = useState<KeyDocument | null>(null);
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState<string>('Info Memo');
  const [docFormat, setDocFormat] = useState('PDF');
  const [docSize, setDocSize] = useState('3.5 MB');
  const [docUrl, setDocUrl] = useState('');
  const [docIsFinal, setDocIsFinal] = useState(true);

  const keyDocs = (deal.keyDocuments && deal.keyDocuments.length > 0) ? deal.keyDocuments : DEFAULT_KEY_DOCS;

  const handleSaveDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim() || !docUrl.trim()) return;

    let newDocs: KeyDocument[];
    if (editingDoc) {
      newDocs = keyDocs.map(d => d.id === editingDoc.id ? {
        ...d,
        title: docTitle.trim(),
        category: docCategory,
        fileFormat: docFormat.toUpperCase(),
        fileSize: docSize || '2.0 MB',
        updatedDate: new Date().toISOString().split('T')[0],
        dataroomUrl: docUrl.trim(),
        isFinal: docIsFinal
      } : d);
    } else {
      const newDoc: KeyDocument = {
        id: `doc-${Date.now()}`,
        title: docTitle.trim(),
        category: docCategory,
        fileFormat: docFormat.toUpperCase(),
        fileSize: docSize || '2.5 MB',
        updatedDate: new Date().toISOString().split('T')[0],
        dataroomUrl: docUrl.trim(),
        isFinal: docIsFinal
      };
      newDocs = [newDoc, ...keyDocs];
    }

    if (onUpdateKeyDocuments) {
      onUpdateKeyDocuments(newDocs);
    }
    setShowDocModal(false);
    setEditingDoc(null);
  };

  const handleDeleteDoc = (docId: string) => {
    const newDocs = keyDocs.filter(d => d.id !== docId);
    if (onUpdateKeyDocuments) {
      onUpdateKeyDocuments(newDocs);
    }
    setShowDocModal(false);
    setEditingDoc(null);
  };

  // Calculate countdown days
  const now = new Date();
  const signingDate = new Date(deal.targetSigningDate);
  const closingDate = new Date(deal.targetClosingDate);
  // Derived, not stored: deal.nextMilestone goes stale the moment the team
  // edits the timeline, so read the first open milestone instead.
  const nextMilestone = deal.milestones.find(m => m.status !== 'done') ?? deal.nextMilestone;
  const nextMilestoneDate = new Date(nextMilestone.date);

  const daysToSigning = Math.ceil((signingDate.getTime() - now.getTime()) / (1000 * 3600 * 24));
  const daysToClosing = Math.ceil((closingDate.getTime() - now.getTime()) / (1000 * 3600 * 24));
  const daysToNextMilestone = Math.ceil((nextMilestoneDate.getTime() - now.getTime()) / (1000 * 3600 * 24));
  const isMilestoneDueSoon = daysToNextMilestone <= 7;

  const isDealTeam = currentRole === 'deal_team' || currentRole === 'firm_admin';

  // Target company financial data for nutshell banner
  const finData = deal.companyFinancials || DEFAULT_FINANCIALS;
  const latestFY = finData.years[finData.years.length - 1] || finData.years[0];

  // Active decisions to be taken — overdue first, since that's what an exec
  // actually needs to act on.
  const pendingDecisions = deal.openPoints
    .filter(op => !op.isClosed)
    .sort((a, b) => new Date(a.neededByDate).getTime() - new Date(b.neededByDate).getTime());
  const overdueCount = pendingDecisions.filter(op => new Date(op.neededByDate) < now).length;
  const activeWorkstreams = deal.workstreams.filter(w => !w.isArchived);
  const activeRisks = deal.risks.filter(r => !r.isResolved);

  // Publishing always prepends, so the latest update is simply the first
  // element — no need to compare weekNumber, which isn't a reliable sort key
  // once older seed data mixes ISO week numbers with a sequential counter.
  const lastUpdate = deal.sentUpdates[0] ?? null;

  return (
    <div className="space-y-6">

      {/* 0. This week's update — the box formerly known as "Friday Ritual".
          For the deal team it's the door into the single-page composer; for
          everyone else it's a read of the last published lines, written by a
          person rather than diffed from state. Always rendered, even with
          nothing published yet: a card that only appears once there's news is
          indistinguishable from a broken one. */}
      {(isDealTeam || lastUpdate) && (
        <Card pad="sm" className="space-y-2 border-l-4 border-l-brand">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-ink leading-tight">
                {isDealTeam ? 'Weekly Update' : "This week's update"}
              </h2>
              <p className="text-2xs text-ink-muted mt-px">
                {lastUpdate
                  ? `Published ${new Date(lastUpdate.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} · ${lastUpdate.sentBy}`
                  : 'Nothing published yet'}
              </p>
            </div>
            {isDealTeam && (
              <Button variant="primary" size="sm" onClick={onOpenWeeklyUpdate} className="shrink-0">
                <Send className="w-3 h-3" aria-hidden="true" />
                {lastUpdate ? 'New update' : 'Start update'}
              </Button>
            )}
          </div>
          {lastUpdate && (
            lastUpdate.lines.length > 0 ? (
              <ol className="space-y-1 list-decimal list-inside marker:text-ink-muted marker:text-2xs">
                {lastUpdate.lines.map((line) => {
                  const ws = deal.workstreams.find((w) => w.id === line.workstreamId);
                  return (
                    <li key={line.id} className="text-xs text-ink leading-snug">
                      {line.text}
                      {ws && <Badge tone="brand" className="ml-1.5 align-middle">{ws.name}</Badge>}
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="text-xs text-ink-soft italic">No material developments to report this week.</p>
            )
          )}
        </Card>
      )}

      {/* 1. Mandate lifecycle + next milestone.
          The deal name, client/advisor and last-updated stamp that used to head
          this card now live in the persistent DealHeader, so they are visible on
          every tab instead of only this one. */}
      <Card className="space-y-4">

        {/* Combined Section: Where We Stand in Timeline + Next Key Milestone */}
        <div className="space-y-4">

          {/* 1. FIRST: Where We Stand in the Timeline (Mandate Lifecycle) */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {/* h2, not h3: this is a top-level section of the page and sits
                  directly under the deal <h1>. Screen readers navigate by
                  heading level, so a skipped level reads as a missing section. */}
              <h2 className="text-xs font-semibold text-ink uppercase tracking-wide flex items-center gap-1.5">
                <span>Where we stand in the timeline</span>
                <span className="text-ink-muted font-normal normal-case tracking-normal">
                  (mandate lifecycle)
                </span>
              </h2>
              {isDealTeam && !isEditingPhases && (
                <Button variant="ghost" size="sm" onClick={startEditingPhases}>
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  Edit phases
                </Button>
              )}
            </div>

            {/* Phase editor — deal team / firm admin only. Add, rename, remove
                and mark the current phase inline; no separate modal, since the
                list is already right here and short. */}
            {isEditingPhases ? (
              <div className="space-y-2.5">
                <ul className="space-y-1.5">
                  {draftPhases.map((phase, idx) => (
                    <li
                      key={idx}
                      className="flex items-center gap-2 bg-subtle border border-line rounded-lg p-2"
                    >
                      <label className="sr-only" htmlFor={`phase-name-${idx}`}>
                        Phase {idx + 1} name
                      </label>
                      <input
                        id={`phase-name-${idx}`}
                        type="text"
                        value={phase}
                        onChange={(e) => renamePhase(idx, e.target.value)}
                        className="flex-1 min-w-0 bg-surface border border-line-strong rounded-md px-2.5 py-1.5 text-sm text-ink"
                      />
                      <Button
                        type="button"
                        variant={phase === draftCurrentPhase ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => setDraftCurrentPhase(phase)}
                        className="shrink-0"
                      >
                        {phase === draftCurrentPhase ? 'Current' : 'Set current'}
                      </Button>
                      <IconButton
                        label={`Remove ${phase || 'this phase'}`}
                        tone="danger"
                        onClick={() => removePhase(idx)}
                      >
                        <X className="w-4 h-4" />
                      </IconButton>
                    </li>
                  ))}
                </ul>

                <div className="flex items-center gap-2">
                  <label className="sr-only" htmlFor="new-phase-name">
                    New phase name
                  </label>
                  <input
                    id="new-phase-name"
                    type="text"
                    value={newPhaseName}
                    onChange={(e) => setNewPhaseName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addPhase();
                      }
                    }}
                    placeholder="New phase name"
                    className="flex-1 min-w-0 bg-surface border border-line-strong rounded-md px-2.5 py-1.5 text-sm text-ink"
                  />
                  <Button type="button" variant="outline" size="sm" onClick={addPhase} className="shrink-0">
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Add phase
                  </Button>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1 border-t border-line">
                  <Button variant="ghost" size="sm" onClick={() => setIsEditingPhases(false)}>
                    Cancel
                  </Button>
                  <Button variant="primary" size="sm" onClick={savePhases}>
                    Save
                  </Button>
                </div>
              </div>
            ) : (
              <>
            {/* Mobile View Progress Bar */}
            <div className="block sm:hidden space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-ink">
                <span>
                  Phase {deal.phaseSet.indexOf(deal.currentPhase) + 1} of {deal.phaseSet.length}: {deal.currentPhase}
                </span>
              </div>
              <div
                role="progressbar"
                aria-label="Mandate lifecycle progress"
                aria-valuemin={1}
                aria-valuemax={deal.phaseSet.length}
                aria-valuenow={deal.phaseSet.indexOf(deal.currentPhase) + 1}
                aria-valuetext={`Phase ${deal.phaseSet.indexOf(deal.currentPhase) + 1} of ${deal.phaseSet.length}: ${deal.currentPhase}`}
                className="w-full bg-strong rounded-full h-2 overflow-hidden border border-line"
              >
                <div
                  className="bg-brand h-full rounded-full transition-[width] duration-500"
                  style={{ width: `${((deal.phaseSet.indexOf(deal.currentPhase) + 1) / deal.phaseSet.length) * 100}%` }}
                />
              </div>
              <div className="flex justify-between text-2xs text-ink-muted">
                <span>{deal.phaseSet[0]}</span>
                <span>{deal.phaseSet[deal.phaseSet.length - 1]}</span>
              </div>
            </div>

            {/* Desktop stepper. An ordered list, so the phase sequence is
                conveyed structurally and not only by left-to-right placement. */}
            <ol
              className="hidden sm:grid gap-2"
              style={{ gridTemplateColumns: `repeat(auto-fit, minmax(120px, 1fr))` }}
            >
              {deal.phaseSet.map((phase, idx) => {
                const currentIndex = deal.phaseSet.indexOf(deal.currentPhase);
                const isCurrent = phase === deal.currentPhase;
                const isCompleted = idx < currentIndex;

                return (
                  <li
                    key={phase}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`p-2.5 rounded-lg text-center border transition-colors duration-200 ${
                      isCurrent
                        ? 'bg-brand text-on-brand border-brand font-semibold'
                        : isCompleted
                          ? 'bg-pos-surface text-pos-ink border-pos-border font-medium'
                          : 'bg-subtle text-ink-muted border-line'
                    }`}
                  >
                    <div className="text-2xs uppercase font-semibold tracking-wide opacity-80">
                      Phase {String(idx + 1).padStart(2, '0')}
                    </div>
                    <div className="text-xs tracking-tight truncate mt-0.5">{phase}</div>
                    {/* Text status, so the state does not rest on colour alone. */}
                    <div className="mt-1 flex items-center justify-center gap-1 text-2xs font-semibold">
                      {isCompleted && (
                        <>
                          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                          Done
                        </>
                      )}
                      {isCurrent && <>Active</>}
                    </div>
                  </li>
                );
              })}
            </ol>
              </>
            )}
          </div>

          {/* Divider */}
          <div className="border-t border-line" />

          {/* Signing/closing countdown — the two dates an exec actually tracks,
              distinct from the operational "next milestone" below. */}
          <dl className="grid grid-cols-2 gap-2">
            <StatTile
              label="Target signing"
              value={`${daysToSigning}d`}
              hint={signingDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
            />
            <StatTile
              label="Target closing"
              value={`${daysToClosing}d`}
              hint={closingDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
            />
          </dl>

          {/* 2. AFTER: Next Key Milestone */}
          <div
            className={`rounded-lg border p-3.5 sm:p-4 ${
              isMilestoneDueSoon
                ? 'bg-caution-surface border-caution-border'
                : 'bg-subtle border-line'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={isMilestoneDueSoon ? 'caution' : 'brand'}>
                    Next key milestone
                  </Badge>
                  <span className="text-xs font-medium text-ink-soft" data-numeric>
                    Due {nextMilestoneDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>

                {/* Full Milestone Name */}
                <h3 className="text-sm sm:text-base font-semibold text-ink leading-snug break-words pt-0.5">
                  {nextMilestone.title}
                </h3>
              </div>

              {/* Countdown. The unit is spelled out for screen readers, since
                  "12d" on its own reads as nonsense. */}
              <div
                className={`px-3 py-2 rounded-lg text-center shrink-0 border ${
                  isMilestoneDueSoon
                    ? 'bg-caution border-caution text-on-caution'
                    : 'bg-inverse border-transparent text-on-inverse'
                }`}
              >
                <div className="text-lg font-semibold leading-none" data-numeric aria-hidden="true">
                  {daysToNextMilestone}d
                </div>
                <div className="text-2xs font-semibold uppercase tracking-wide opacity-90 mt-0.5" aria-hidden="true">
                  left
                </div>
                <span className="sr-only">{daysToNextMilestone} days remaining</span>
              </div>
            </div>
          </div>

        </div>

      </Card>

      {/* 2. Target Company Profile & Financial KPIs (collapsible) */}
      <Card pad="none" className="overflow-hidden">
        {/* The whole bar is the control. It used to be a clickable <div> wrapping
            a <button> that had no handler of its own — so the disclosure could be
            focused by keyboard but not actually operated. */}
        <h2>
          <button
            type="button"
            onClick={() => setIsTargetExpanded(!isTargetExpanded)}
            aria-expanded={isTargetExpanded}
            aria-controls="target-profile-panel"
            className="w-full text-left p-3.5 sm:p-4 bg-subtle hover:bg-strong transition-colors duration-200 cursor-pointer flex items-center justify-between gap-3"
          >
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-ink truncate">
                {finData.targetCompanyName}
              </span>
              {!isTargetExpanded && (
                <span className="block text-xs text-ink-soft truncate mt-0.5" data-numeric>
                  Rev {finData.currency}
                  {latestFY.revenue}M · EBITDA {finData.currency}
                  {latestFY.ebitda}M ({((latestFY.ebitda / latestFY.revenue) * 100).toFixed(0)}%)
                  <span className="hidden sm:inline text-ink-muted"> — show financials &amp; profile</span>
                </span>
              )}
            </span>

            <span
              aria-hidden="true"
              className="w-8 h-8 text-ink-soft bg-surface border border-line rounded-lg flex items-center justify-center shrink-0"
            >
              {isTargetExpanded ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            </span>
          </button>
        </h2>

        {/* Expanded Content Body */}
        {isTargetExpanded && (
          <div id="target-profile-panel" className="p-4 sm:p-5 space-y-4 border-t border-line">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">

              {/* Target Description */}
              <div className="lg:max-w-xs space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-2xs font-semibold uppercase text-ink-muted tracking-wide">
                    Target profile
                  </span>
                  <span className="text-2xs text-ink-muted font-medium border-l border-line pl-2">
                    {finData.industrySector}
                  </span>
                </div>
                <p className="text-sm text-ink-soft leading-relaxed">
                  {finData.description || 'Nordic enterprise software leader delivering cloud infrastructure and cybersecurity management across European B2B clients.'}
                </p>
              </div>

              {/* Financial KPIs. StatTile keeps label/value treatment identical
                  across every readout instead of five near-copies. */}
              <dl className="grid grid-cols-2 sm:grid-cols-5 gap-2 flex-1 lg:max-w-2xl">
                <StatTile label="Revenue" value={`${finData.currency}${latestFY.revenue}M`} />
                <StatTile
                  label="EBITDA"
                  tone="brand"
                  value={`${finData.currency}${latestFY.ebitda}M`}
                  hint={`(${((latestFY.ebitda / latestFY.revenue) * 100).toFixed(0)}%)`}
                />
                <StatTile label="CAPEX" value={`${finData.currency}${latestFY.capex}M`} />
                <StatTile
                  label="Net debt"
                  tone="caution"
                  value={`${finData.currency}${latestFY.netDebt}M`}
                />
                <StatTile
                  label="People"
                  value={latestFY.employees}
                  hint="FTEs"
                />
              </dl>

              {/* Trigger Modal Button */}
              <Button
                variant="neutral"
                size="sm"
                onClick={() => setShowFinancialsModal(true)}
                className="shrink-0"
              >
                <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
                3Y executive graphs
                <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </Button>

            </div>
          </div>
        )}
      </Card>


      {/* 3. Deal headline.
          The RAG badge that used to sit here is now in the persistent header, so
          this card carries the one thing it uniquely says: the current headline.
          A coloured left edge keeps the status association without repeating it. */}
      <div
        className={`bg-surface border border-line border-l-4 rounded-xl p-4 sm:p-5 ${
          deal.overallStatus === 'green'
            ? 'border-l-pos'
            : deal.overallStatus === 'amber'
              ? 'border-l-caution'
              : 'border-l-crit'
        }`}
      >
        <h2 className="text-2xs font-semibold uppercase tracking-wide text-ink-muted">
          Where the deal stands
        </h2>
        <blockquote className="text-base sm:text-lg font-medium text-ink leading-snug mt-1.5">
          “{deal.headline}”
        </blockquote>
      </div>

      {/* 5. Quick Workstream Snapshot & Active Risks Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {/* Workstreams Summary Widget - Shows ALL Streams at a glance */}
        <Card className="space-y-3">
          <CardHeader
            title="Workstreams health"
            subtitle="Select a stream for its status commentary and rationale."
          />
          <SummaryList
            items={activeWorkstreams.map((ws) => ({
              key: ws.id,
              tone: statusTone(ws.status),
              title: ws.name,
              meta: ws.owner,
              badge: ws.status,
              onSelect: () => setSelectedWorkstream(ws),
              actionHint: `View why ${ws.name} is ${ws.status}`,
            }))}
            emptyTitle="No active workstreams"
            emptyDescription="Archived streams are hidden here; open the Workstreams tab to see them."
            columns={2}
          />
        </Card>

        {/* Top Active Risks & Open Points Widget - Shows ALL Active Risks */}
        <Card className="space-y-3">
          <CardHeader
            title="Active risks & items"
            subtitle="Select a risk to inspect its root cause and mitigation."
          />
          <SummaryList
            items={activeRisks.map((risk) => ({
              key: risk.id,
              tone: severityTone(risk.severity),
              title: risk.title,
              meta: risk.stake?.length
                ? `Lead: ${risk.owner} · Impacts ${risk.stake.join(', ')}`
                : `Lead: ${risk.owner}`,
              badge: `${risk.severity} risk`,
              onSelect: () => setSelectedRisk(risk),
              actionHint: `View mitigation for ${risk.title}`,
            }))}
            emptyTitle="No open risks"
            emptyDescription="Everything raised on this mandate has been resolved."
          />
        </Card>
      </div>

      {/* Key Executive Decisions To Be Taken Section.
          A neutral card with a caution edge rather than a fully tinted panel:
          an all-amber block competes with the RAG badges that actually encode
          deal status, and it is the loudest thing on the page for information
          that is not always urgent. */}
      <Card className="border-l-4 border-l-caution space-y-3.5">
        <CardHeader
          as="h2"
          title="Key decisions to be taken"
          subtitle={
            overdueCount > 0
              ? `${overdueCount} overdue, ${pendingDecisions.length - overdueCount} pending — shown by urgency.`
              : 'Governance decisions and approvals required from the Investment Committee and client leadership.'
          }
        />

        {pendingDecisions.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 className="w-6 h-6 text-pos-ink" />}
            title="All key decisions have been resolved"
            description="Nothing is currently awaiting an approval or a governance decision."
          />
        ) : (
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pendingDecisions.map(op => {
              const isOverdue = new Date(op.neededByDate) < now;
              return (
                <li
                  key={op.id}
                  className="bg-subtle border border-line rounded-lg p-3.5 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-medium text-ink leading-snug">
                      {op.title}
                    </h3>
                    {isOverdue && (
                      <Badge tone="crit" icon={<AlertCircle className="w-3 h-3" />}>
                        Overdue
                      </Badge>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
                    <span className="flex items-center gap-1">
                      <UserCheck className="w-3 h-3 shrink-0" aria-hidden="true" />
                      Owner <strong className="font-semibold text-ink-soft">{op.owner}</strong>
                    </span>
                    <span className="flex items-center gap-1" data-numeric>
                      <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                      Needed by{' '}
                      <strong className="font-semibold text-ink-soft">
                        {new Date(op.neededByDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </strong>
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>



      {/* Workstream rationale */}
      {selectedWorkstream && (
        <RationaleDialog
          titleId="workstream-rationale-title"
          title={selectedWorkstream.name}
          tone={statusTone(selectedWorkstream.status)}
          badge={`${selectedWorkstream.status} status`}
          meta={
            <>
              Owner <strong className="font-semibold text-ink-soft">{selectedWorkstream.owner}</strong>
              {' • '}Trend{' '}
              <strong className="font-semibold text-ink-soft capitalize">{selectedWorkstream.trend}</strong>
            </>
          }
          reasonLabel={`Why it is marked ${selectedWorkstream.status}`}
          reasonIcon={<Info className="w-3.5 h-3.5" aria-hidden="true" />}
          reason={selectedWorkstream.commentary}
          onClose={() => setSelectedWorkstream(null)}
          linkLabel="Go to Workstreams"
          onFollowLink={() => {
            setSelectedWorkstream(null);
            onNavigateTab('workstreams');
          }}
        >
          {selectedWorkstream.history && selectedWorkstream.history.length > 0 && (
            <div>
              <h3 className="text-2xs font-semibold text-ink-soft uppercase tracking-wide mb-2">
                Recent status history
              </h3>
              <ul className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {selectedWorkstream.history.map((h, i) => (
                  <li
                    key={i}
                    className="text-xs p-2 bg-subtle rounded-lg border border-line flex justify-between items-start gap-2"
                  >
                    <span className="min-w-0">
                      <strong className="font-semibold text-ink">{h.updatedBy}: </strong>
                      <span className="text-ink-soft">{h.commentary}</span>
                    </span>
                    <span className="text-2xs text-ink-muted shrink-0" data-numeric>
                      {h.date}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </RationaleDialog>
      )}

      {/* Risk rationale */}
      {selectedRisk && (
        <RationaleDialog
          titleId="risk-rationale-title"
          title={selectedRisk.title}
          tone={severityTone(selectedRisk.severity)}
          badge={`${selectedRisk.severity} risk`}
          meta={
            <>
              Owner <strong className="font-semibold text-ink-soft">{selectedRisk.owner}</strong>
              {' • '}Trend{' '}
              <strong className="font-semibold text-ink-soft capitalize">{selectedRisk.trend}</strong>
            </>
          }
          reasonLabel="Mitigation & root cause"
          reasonIcon={<AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />}
          reason={selectedRisk.mitigation}
          onClose={() => setSelectedRisk(null)}
          linkLabel="Go to Risks & Open Points"
          onFollowLink={() => {
            setSelectedRisk(null);
            onNavigateTab('risks');
          }}
        >
          {selectedRisk.scores ? (
            <div>
              <h3 className="text-2xs font-semibold text-ink-soft uppercase tracking-wide mb-2">
                Severity breakdown
              </h3>
              <div className="bg-subtle border border-line rounded-lg p-2">
                <RiskRadarChart scores={selectedRisk.scores} tone={severityTone(selectedRisk.severity)} />
                <RiskScoreSummary scores={selectedRisk.scores} likelihood={selectedRisk.likelihood} />
              </div>
            </div>
          ) : (
            <p className="text-2xs text-ink-muted italic text-center">
              Only overall severity was recorded for this risk — no 5-axis breakdown submitted yet.
            </p>
          )}
        </RationaleDialog>
      )}

      {/* Target Company Financial Profile Modal */}
      {showFinancialsModal && (
        <CompanyFinancialsModal
          financials={finData}
          onClose={() => setShowFinancialsModal(false)}
          onSaveFinancials={onSaveFinancials}
          isDealTeam={isDealTeam}
        />
      )}
    </div>
  );
};

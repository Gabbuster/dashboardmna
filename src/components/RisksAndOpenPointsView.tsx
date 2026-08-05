import React, { useState } from 'react';
import { Deal, Risk, OpenPoint, Role, Severity, RiskScores, Trend } from '../types';
import { useEscapeKey, Badge } from './ui/primitives';
import { RiskAssessmentEditor } from './RiskAssessmentEditor';
import { MID_SCORES, DEFAULT_SCORES_BY_SEVERITY, computeSeverityFromScores } from '../utils/riskScoring';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
  UserCheck,
  Plus,
  Archive,
  Sparkles,
  SlidersHorizontal,
  X,
  Check
} from 'lucide-react';

interface RisksAndOpenPointsViewProps {
  deal: Deal;
  currentRole: Role;
  onAddRisk: (risk: Risk) => void;
  onAddOpenPoint?: (openPoint: OpenPoint) => void;
  onResolveRisk: (riskId: string) => void;
  onCloseOpenPoint: (opId: string) => void;
  onUpdateRiskAssessment: (riskId: string, severity: Severity, scores?: RiskScores, likelihood?: number) => void;
  onOpenCoach: (prompt?: string) => void;
}

export const RisksAndOpenPointsView: React.FC<RisksAndOpenPointsViewProps> = ({
  deal,
  currentRole,
  onAddRisk,
  onAddOpenPoint,
  onResolveRisk,
  onCloseOpenPoint,
  onUpdateRiskAssessment,
  onOpenCoach
}) => {
  const [activeTab, setActiveTab] = useState<'active' | 'archive'>('active');
  const [showAddRisk, setShowAddRisk] = useState(false);
  const [showAddOpenPoint, setShowAddOpenPoint] = useState(false);
  const [assessingRiskId, setAssessingRiskId] = useState<string | null>(null);

  // Escape dismisses whichever overlay is open.
  useEscapeKey(() => {
    setShowAddRisk(false);
    setShowAddOpenPoint(false);
    setAssessingRiskId(null);
  });

  const [newTitle, setNewTitle] = useState('');
  const [newSeverity, setNewSeverity] = useState<Severity>('medium');
  const [newMitigation, setNewMitigation] = useState('');
  const [newOwner, setNewOwner] = useState('Klarheit Deal Team');
  const [newDetailed, setNewDetailed] = useState(false);
  const [newScores, setNewScores] = useState<RiskScores>(MID_SCORES);
  const [newLikelihood, setNewLikelihood] = useState(3);

  // Assessment editor draft for whichever active risk is being re-scored.
  const [assessSeverity, setAssessSeverity] = useState<Severity>('medium');
  const [assessDetailed, setAssessDetailed] = useState(false);
  const [assessScores, setAssessScores] = useState<RiskScores>(MID_SCORES);
  const [assessLikelihood, setAssessLikelihood] = useState(3);

  const startAssessing = (risk: Risk) => {
    setAssessSeverity(risk.severity);
    setAssessDetailed(!!risk.scores);
    setAssessScores(risk.scores ?? DEFAULT_SCORES_BY_SEVERITY[risk.severity]);
    setAssessLikelihood(risk.likelihood ?? 3);
    setAssessingRiskId(risk.id);
  };

  const handleSaveAssessment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assessingRiskId) return;
    if (assessDetailed) {
      onUpdateRiskAssessment(assessingRiskId, computeSeverityFromScores(assessScores, assessLikelihood), assessScores, assessLikelihood);
    } else {
      onUpdateRiskAssessment(assessingRiskId, assessSeverity, undefined, undefined);
    }
    setAssessingRiskId(null);
  };

  // Open Point form state
  const [newOpTitle, setNewOpTitle] = useState('');
  const [newOpOwner, setNewOpOwner] = useState('Nordic SaaS CFO (Client)');
  const [newOpNeededByDate, setNewOpNeededByDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });

  const isDealTeam = currentRole === 'deal_team' || currentRole === 'firm_admin';

  const activeRisks = deal.risks.filter(r => !r.isResolved).slice(0, 5); // Max 5 visible on main
  const resolvedRisks = deal.risks.filter(r => r.isResolved);

  const activeOpenPoints = deal.openPoints.filter(p => !p.isClosed);
  const closedOpenPoints = deal.openPoints.filter(p => p.isClosed);

  const handleCreateRisk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newMitigation) return;

    const risk: Risk = {
      id: `risk-${Date.now()}`,
      title: newTitle,
      severity: newDetailed ? computeSeverityFromScores(newScores, newLikelihood) : newSeverity,
      trend: 'stable',
      mitigation: newMitigation,
      owner: newOwner,
      isResolved: false,
      scores: newDetailed ? newScores : undefined,
      likelihood: newDetailed ? newLikelihood : undefined
    };

    onAddRisk(risk);
    setShowAddRisk(false);
    setNewTitle('');
    setNewMitigation('');
    setNewDetailed(false);
    setNewScores(MID_SCORES);
    setNewLikelihood(3);
  };

  const handleCreateOpenPoint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOpTitle || !newOpNeededByDate) return;

    const openPoint: OpenPoint = {
      id: `op-${Date.now()}`,
      title: newOpTitle,
      owner: newOpOwner,
      neededByDate: newOpNeededByDate,
      isClosed: false
    };

    if (onAddOpenPoint) {
      onAddOpenPoint(openPoint);
    }
    setShowAddOpenPoint(false);
    setNewOpTitle('');
  };

  return (
    <div className="space-y-6">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface p-4 sm:p-6 rounded-2xl border border-line">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-ink">
            Risks & Client Open Points
          </h2>
          <p className="text-xs text-ink-muted mt-0.5">
            Key deal risks owned by team & decisions awaiting client action
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Tab Switcher */}
          <div className="bg-strong p-1 rounded-xl flex text-xs font-semibold w-full xs:w-auto">
            <button
              onClick={() => setActiveTab('active')}
              className={`min-h-11 sm:min-h-0 flex-1 xs:flex-none px-3.5 py-1.5 rounded-lg transition-colors text-center ${
 activeTab === 'active' ? 'bg-surface text-ink' : 'text-ink-soft'
 }`}
            >
              Active ({activeRisks.length + activeOpenPoints.length})
            </button>
            <button
              onClick={() => setActiveTab('archive')}
              className={`min-h-11 sm:min-h-0 flex-1 xs:flex-none px-3.5 py-1.5 rounded-lg transition-colors text-center ${
 activeTab === 'archive' ? 'bg-surface text-ink' : 'text-ink-soft'
 }`}
            >
              Archive ({resolvedRisks.length + closedOpenPoints.length})
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'active' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* 1. Top 5 Active Risks (RC-1) */}
          <div className="bg-surface rounded-2xl border border-line p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <div>
                <h3 className="font-bold text-ink text-base">
                  Top Active Risks
                </h3>
                <p className="text-xs text-ink-muted">
                  Owned mitigations managed by the advisory team
                </p>
              </div>

              {isDealTeam && (
                <button
                  onClick={() => setShowAddRisk(true)}
                  className="min-h-11 sm:min-h-0 bg-caution-surface hover:bg-caution-border text-caution-ink border border-caution text-xs font-semibold px-2.5 py-1.5 rounded-lg flex items-center space-x-1 cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Risk</span>
                </button>
              )}
            </div>

            <div className="space-y-3">
              {activeRisks.map(risk => (
                <div key={risk.id} className="p-4 rounded-2xl border border-line bg-subtle space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-ink text-sm">
                        {risk.title}
                      </h4>
                      <span className="text-2xs text-ink-muted">
                        Owner: {risk.owner}
                      </span>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      <span className="text-xs font-semibold text-ink-muted">
                        {risk.trend === 'worsening' && <TrendingDown className="w-3.5 h-3.5 text-crit-ink" />}
                        {risk.trend === 'improving' && <TrendingUp className="w-3.5 h-3.5 text-pos-ink" />}
                        {risk.trend === 'stable' && <Minus className="w-3.5 h-3.5 text-ink-muted" />}
                      </span>

                      <span
                        className={`px-2.5 py-0.5 rounded-lg text-2xs font-semibold uppercase ${
 risk.severity === 'high'
 ? 'bg-crit-surface text-crit-ink border border-crit'
 : risk.severity === 'medium'
 ? 'bg-caution-surface text-caution-ink border border-caution'
 : 'bg-strong text-ink border border-line'
 }`}
                      >
                        {risk.severity} Severity
                      </span>
                    </div>
                  </div>

                  <div className="p-2.5 bg-surface rounded-xl border border-line text-xs">
                    <strong className="text-ink">Mitigation Strategy:</strong>{' '}
                    <span className="text-ink-soft">{risk.mitigation}</span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    {risk.scores ? (
                      <Badge tone="brand">5-axis assessed</Badge>
                    ) : (
                      <Badge tone="neutral">Severity only</Badge>
                    )}

                    {isDealTeam && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => startAssessing(risk)}
                          className="min-h-11 sm:min-h-0 text-xs font-medium text-brand-ink bg-brand-surface hover:bg-brand-border px-2.5 py-1 rounded-lg border border-brand flex items-center space-x-1"
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5" />
                          <span>Update assessment</span>
                        </button>
                        <button
                          onClick={() => onResolveRisk(risk.id)}
                          className="min-h-11 sm:min-h-0 text-xs font-medium text-pos-ink bg-pos-surface hover:bg-pos-border px-2.5 py-1 rounded-lg border border-pos flex items-center space-x-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Mark Resolved</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {activeRisks.length === 0 && (
                <div className="text-center py-8 text-xs text-ink-muted">
                  No active risks logged.
                </div>
              )}
            </div>
          </div>

          {/* 2. Open Points Awaiting Client (RC-2) */}
          <div className="bg-surface rounded-2xl border border-line p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <div>
                <h3 className="font-bold text-ink text-base">
                  Open Points Awaiting Client
                </h3>
                <p className="text-xs text-ink-muted">
                  Decisions and approvals needed from client management
                </p>
              </div>

              {isDealTeam && (
                <button
                  onClick={() => setShowAddOpenPoint(true)}
                  className="min-h-11 sm:min-h-0 bg-brand-surface hover:bg-brand-border text-brand-ink border border-brand text-xs font-semibold px-2.5 py-1.5 rounded-lg flex items-center space-x-1 cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Open Point</span>
                </button>
              )}
            </div>

            <div className="space-y-3">
              {activeOpenPoints.map(op => (
                <div key={op.id} className="p-4 rounded-2xl border border-brand bg-brand-surface space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-ink text-sm">
                        {op.title}
                      </h4>
                      <span className="text-2xs text-brand-ink font-medium">
                        Assigned To: {op.owner}
                      </span>
                    </div>

                    <span className="text-2xs font-bold bg-brand-surface text-brand-ink px-2 py-0.5 rounded-md border border-brand flex items-center gap-1 whitespace-nowrap">
                      <Clock className="w-3 h-3" /> Needed by {new Date(op.neededByDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>

                  {isDealTeam && (
                    <div className="flex justify-end pt-1">
                      <button
                        onClick={() => onCloseOpenPoint(op.id)}
                        className="min-h-11 sm:min-h-0 text-xs font-medium text-brand-ink bg-brand-surface hover:bg-brand-border px-2.5 py-1 rounded-lg border border-brand flex items-center space-x-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Mark Closed</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}

              {activeOpenPoints.length === 0 && (
                <div className="text-center py-8 text-xs text-ink-muted">
                  No pending open points for client.
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Archive Tab (RC-3) */
        <div className="bg-surface rounded-2xl border border-line p-6 space-y-6">
          <div>
            <h3 className="font-bold text-ink text-base flex items-center gap-2">
              <Archive className="w-4 h-4 text-ink-muted" />
              <span>Resolved Risks & Closed Points Archive</span>
            </h3>
            <p className="text-xs text-ink-muted">
              Audit record of resolved risks and closed action items
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Resolved Risks */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-ink-muted uppercase tracking-wider">
                Resolved Risks ({resolvedRisks.length})
              </h4>
              {resolvedRisks.map(r => (
                <div key={r.id} className="p-3 rounded-lg border border-line bg-subtle text-xs space-y-1 opacity-80">
                  <div className="flex items-center justify-between font-bold text-ink">
                    <span className="line-through">{r.title}</span>
                    <span className="text-2xs text-pos-ink font-semibold bg-pos-surface px-2 py-0.5 rounded">
                      Resolved {r.resolvedDate}
                    </span>
                  </div>
                  <p className="text-ink-soft">{r.mitigation}</p>
                </div>
              ))}
            </div>

            {/* Closed Open Points */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-ink-muted uppercase tracking-wider">
                Closed Open Points ({closedOpenPoints.length})
              </h4>
              {closedOpenPoints.map(op => (
                <div key={op.id} className="p-3 rounded-lg border border-line bg-subtle text-xs space-y-1 opacity-80">
                  <div className="flex items-center justify-between font-bold text-ink">
                    <span className="line-through">{op.title}</span>
                    <span className="text-2xs text-brand-ink font-semibold bg-brand-surface px-2 py-0.5 rounded">
                      Closed {op.closedDate}
                    </span>
                  </div>
                  <p className="text-ink-muted">Owner: {op.owner}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Add Risk Modal (Deal Team) */}
      {showAddRisk && (
        <div className="fixed inset-0 z-50 bg-scrim backdrop-blur-xs flex items-center justify-center p-4">
          <form role="dialog" aria-modal="true" aria-labelledby="risks-and-open-points-view-dialog-1-title" onSubmit={handleCreateRisk} className="bg-surface rounded-xl shadow-xl border border-line w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <h3 className="font-bold text-ink text-base" id="risks-and-open-points-view-dialog-1-title">
                Log New Deal Risk
              </h3>
              <button
                type="button"
                onClick={() => setShowAddRisk(false)}
                className="min-h-11 sm:min-h-0 p-1 text-ink-muted hover:text-ink-soft rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="risks-and-open-points-view-risk-title-1">
                Risk Title
              </label>
              <input id="risks-and-open-points-view-risk-title-1"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Foreign Direct Investment (FDI) Regulatory Clearance"
                className="w-full text-xs p-2.5 rounded-lg border border-line-strong font-medium"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="risks-and-open-points-view-owner-3">
                Owner
              </label>
              <input id="risks-and-open-points-view-owner-3"
                type="text"
                value={newOwner}
                onChange={(e) => setNewOwner(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-line-strong"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="risks-and-open-points-view-one-line-mitigation-strategy-4">
                One-Line Mitigation Strategy
              </label>
              <textarea id="risks-and-open-points-view-one-line-mitigation-strategy-4"
                value={newMitigation}
                onChange={(e) => setNewMitigation(e.target.value)}
                rows={3}
                placeholder="Specific team-owned action to mitigate risk..."
                className="w-full text-xs p-2.5 rounded-lg border border-line-strong font-medium"
                required
              />
            </div>

            <RiskAssessmentEditor
              severity={newSeverity}
              onSeverityChange={setNewSeverity}
              detailed={newDetailed}
              onDetailedChange={setNewDetailed}
              scores={newScores}
              onScoresChange={setNewScores}
              likelihood={newLikelihood}
              onLikelihoodChange={setNewLikelihood}
              idPrefix="new-risk"
            />

            <div className="flex justify-end space-x-2 pt-3 border-t border-line">
              <button
                type="button"
                onClick={() => setShowAddRisk(false)}
                className="min-h-11 sm:min-h-0 px-4 py-2 border border-line-strong text-ink-soft text-xs font-semibold rounded-lg hover:bg-subtle cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-11 sm:min-h-0 px-4 py-2 bg-caution text-on-caution text-xs font-semibold rounded-lg hover:brightness-110 cursor-pointer"
              >
                Create Risk
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Update Risk Assessment Modal (Deal Team) */}
      {assessingRiskId && (
        <div className="fixed inset-0 z-50 bg-scrim backdrop-blur-xs flex items-center justify-center p-4">
          <form role="dialog" aria-modal="true" aria-labelledby="risks-and-open-points-view-assess-title" onSubmit={handleSaveAssessment} className="bg-surface rounded-xl shadow-xl border border-line w-full max-w-lg p-6 space-y-4 max-h-[88dvh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <h3 className="font-bold text-ink text-base" id="risks-and-open-points-view-assess-title">
                Update Risk Assessment
              </h3>
              <button
                type="button"
                onClick={() => setAssessingRiskId(null)}
                className="min-h-11 sm:min-h-0 p-1 text-ink-muted hover:text-ink-soft rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <RiskAssessmentEditor
              severity={assessSeverity}
              onSeverityChange={setAssessSeverity}
              detailed={assessDetailed}
              onDetailedChange={setAssessDetailed}
              scores={assessScores}
              onScoresChange={setAssessScores}
              likelihood={assessLikelihood}
              onLikelihoodChange={setAssessLikelihood}
              idPrefix="assess-risk"
            />

            <div className="flex justify-end space-x-2 pt-3 border-t border-line">
              <button
                type="button"
                onClick={() => setAssessingRiskId(null)}
                className="min-h-11 sm:min-h-0 px-4 py-2 border border-line-strong text-ink-soft text-xs font-semibold rounded-lg hover:bg-subtle cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-11 sm:min-h-0 px-4 py-2 bg-brand text-on-brand text-xs font-semibold rounded-lg hover:bg-brand-hover cursor-pointer"
              >
                Save Assessment
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Open Point Modal (Deal Team) */}
      {showAddOpenPoint && (
        <div className="fixed inset-0 z-50 bg-scrim backdrop-blur-xs flex items-center justify-center p-4">
          <form role="dialog" aria-modal="true" aria-labelledby="risks-and-open-points-view-dialog-2-title" onSubmit={handleCreateOpenPoint} className="bg-surface rounded-xl shadow-xl border border-line w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <div className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-brand-ink" />
                <h3 className="font-bold text-ink text-base" id="risks-and-open-points-view-dialog-2-title">
                  New Open Point Awaiting Client
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddOpenPoint(false)}
                className="min-h-11 sm:min-h-0 p-1 text-ink-muted hover:text-ink-soft rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="risks-and-open-points-view-decision-action-title-5">
                Decision / Action Title
              </label>
              <input id="risks-and-open-points-view-decision-action-title-5"
                type="text"
                value={newOpTitle}
                onChange={(e) => setNewOpTitle(e.target.value)}
                placeholder="e.g. Sign-off on Management Presentation & Redacted Financials"
                className="w-full text-xs p-2.5 rounded-lg border border-line-strong font-medium"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="risks-and-open-points-view-client-owner-role-6">
                  Client Owner / Role
                </label>
                <input id="risks-and-open-points-view-client-owner-role-6"
                  type="text"
                  value={newOpOwner}
                  onChange={(e) => setNewOpOwner(e.target.value)}
                  placeholder="e.g. Nordic SaaS CFO (Client)"
                  className="w-full text-xs p-2.5 rounded-lg border border-line-strong font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="risks-and-open-points-view-needed-by-date-7">
                  Needed By Date
                </label>
                <input id="risks-and-open-points-view-needed-by-date-7"
                  type="date"
                  value={newOpNeededByDate}
                  onChange={(e) => setNewOpNeededByDate(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-line-strong font-medium"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-line">
              <button
                type="button"
                onClick={() => setShowAddOpenPoint(false)}
                className="min-h-11 sm:min-h-0 px-4 py-2 border border-line-strong text-ink-soft text-xs font-semibold rounded-lg hover:bg-subtle cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-11 sm:min-h-0 px-4 py-2 bg-brand text-on-brand text-xs font-semibold rounded-lg hover:bg-brand-hover cursor-pointer"
              >
                Create Open Point
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

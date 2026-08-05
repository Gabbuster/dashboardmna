import React from 'react';
import { Gauge, SlidersHorizontal } from 'lucide-react';
import { RiskScores, Severity } from '../types';
import { RISK_AXES, computeSeverityFromScores } from '../utils/riskScoring';
import { Badge, severityTone } from './ui/primitives';
import { RiskRadarChart, RiskScoreSummary } from './RiskRadarChart';

interface RiskAssessmentEditorProps {
  severity: Severity;
  onSeverityChange: (s: Severity) => void;
  detailed: boolean;
  onDetailedChange: (detailed: boolean) => void;
  scores: RiskScores;
  onScoresChange: (scores: RiskScores) => void;
  likelihood: number;
  onLikelihoodChange: (n: number) => void;
  idPrefix: string;
}

/**
 * Two ways to size a risk, shared by every place a Risk gets created or
 * re-assessed: a full 5-axis breakdown feeding the spider chart, or — when
 * the team has no time for that — a single backup severity pick, same as
 * before this feature existed. Never required to fill in more than the team
 * has time for; the quick pick is not a degraded mode, it's a first-class one.
 */
export const RiskAssessmentEditor: React.FC<RiskAssessmentEditorProps> = ({
  severity,
  onSeverityChange,
  detailed,
  onDetailedChange,
  scores,
  onScoresChange,
  likelihood,
  onLikelihoodChange,
  idPrefix,
}) => {
  const computedSeverity = computeSeverityFromScores(scores, likelihood);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1 bg-strong p-1 rounded-lg text-2xs font-semibold w-fit" role="group" aria-label="Assessment detail">
        <button
          type="button"
          onClick={() => onDetailedChange(false)}
          aria-pressed={!detailed}
          className={`min-h-8 px-2.5 py-1 rounded-md flex items-center gap-1 cursor-pointer ${!detailed ? 'bg-surface text-ink' : 'text-ink-soft'}`}
        >
          <Gauge className="w-3 h-3" aria-hidden="true" /> Quick severity
        </button>
        <button
          type="button"
          onClick={() => onDetailedChange(true)}
          aria-pressed={detailed}
          className={`min-h-8 px-2.5 py-1 rounded-md flex items-center gap-1 cursor-pointer ${detailed ? 'bg-surface text-ink' : 'text-ink-soft'}`}
        >
          <SlidersHorizontal className="w-3 h-3" aria-hidden="true" /> Detailed 5-axis
        </button>
      </div>

      {!detailed ? (
        <div>
          <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor={`${idPrefix}-severity`}>
            Severity — backup pick, no breakdown recorded
          </label>
          <select
            id={`${idPrefix}-severity`}
            value={severity}
            onChange={(e) => onSeverityChange(e.target.value as Severity)}
            className="w-full text-xs font-semibold p-2.5 rounded-lg border border-line-strong"
          >
            <option value="high">High severity</option>
            <option value="medium">Medium severity</option>
            <option value="low">Low severity</option>
          </select>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
            {RISK_AXES.map((axis) => (
              <div key={axis.key}>
                <div className="flex items-center justify-between text-xs font-semibold text-ink-soft mb-1">
                  <label htmlFor={`${idPrefix}-${axis.key}`}>{axis.label}</label>
                  <span className="text-ink" data-numeric>{scores[axis.key]}/5</span>
                </div>
                <input
                  id={`${idPrefix}-${axis.key}`}
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={scores[axis.key]}
                  onChange={(e) => onScoresChange({ ...scores, [axis.key]: Number(e.target.value) })}
                  className="w-full accent-brand cursor-pointer"
                />
                <p className="text-2xs text-ink-muted mt-0.5">5 = {axis.anchor5}</p>
              </div>
            ))}
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-ink-soft mb-1">
              <label htmlFor={`${idPrefix}-likelihood`}>Likelihood</label>
              <span className="text-ink" data-numeric>{likelihood}/5</span>
            </div>
            <input
              id={`${idPrefix}-likelihood`}
              type="range"
              min={1}
              max={5}
              step={1}
              value={likelihood}
              onChange={(e) => onLikelihoodChange(Number(e.target.value))}
              className="w-full accent-brand cursor-pointer"
            />
            <p className="text-2xs text-ink-muted mt-0.5">1 = near-certain, 5 = unlikely tail risk (softens High to Medium only)</p>
          </div>

          <div className="bg-subtle border border-line rounded-lg p-2">
            <RiskRadarChart scores={scores} tone={severityTone(computedSeverity)} height={180} />
            <RiskScoreSummary scores={scores} likelihood={likelihood} />
          </div>

          <div className="flex items-center justify-center gap-2 text-xs">
            <span className="text-ink-muted">Computed severity:</span>
            <Badge tone={severityTone(computedSeverity)}>{computedSeverity}</Badge>
          </div>
        </div>
      )}
    </div>
  );
};

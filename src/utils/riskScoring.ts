import { Risk, RiskScores, Severity } from '../types';

export type RiskAxisKey = keyof RiskScores;

/**
 * Fixed axis order for every spider chart in the app. Never sort or reorder
 * this per-risk — a radar's perceived shape shifts if the axis order isn't
 * consistent, which is what makes two risks' charts comparable at a glance.
 */
export const RISK_AXES: { key: RiskAxisKey; label: string; anchor5: string }[] = [
  { key: 'value', label: 'Value', anchor5: 'Material re-trade, >5% of EV' },
  { key: 'certainty', label: 'Certainty', anchor5: 'Walk-away scenario' },
  { key: 'timing', label: 'Timing', anchor5: 'Blows the long-stop date' },
  { key: 'postClose', label: 'Post-close', anchor5: "Investment case doesn't land" },
  { key: 'exposure', label: 'Exposure', anchor5: 'Antitrust / press / sanctions event' },
];

export const MID_SCORES: RiskScores = { value: 3, certainty: 3, timing: 3, postClose: 3, exposure: 3 };

/** Reasonable starting shape for each backup severity, used when a risk with
 * no detailed breakdown is opened for the first time in the assessment editor. */
export const DEFAULT_SCORES_BY_SEVERITY: Record<Severity, RiskScores> = {
  high: { value: 4, certainty: 4, timing: 3, postClose: 3, exposure: 3 },
  medium: { value: 3, certainty: 3, timing: 2, postClose: 2, exposure: 2 },
  low: { value: 2, certainty: 1, timing: 1, postClose: 1, exposure: 1 },
};

export const scoreTotal = (scores: RiskScores): number =>
  RISK_AXES.reduce((sum, axis) => sum + scores[axis.key], 0);

export const scoreMax = (scores: RiskScores): number =>
  Math.max(...RISK_AXES.map(axis => scores[axis.key]));

export const dominantAxis = (scores: RiskScores) =>
  RISK_AXES.reduce((max, axis) => (scores[axis.key] > scores[max.key] ? axis : max), RISK_AXES[0]);

/**
 * Severity is "max dominant, sum secondary": a single severe axis (5), or a
 * high Value/Certainty (the two axes an IC actually reacts to), outranks a
 * spread of medium scores — but a broad total of ≥16 still catches the
 * "nothing here is fine" case that no single axis would flag on its own.
 *
 * Likelihood only ever downgrades: an unlikely tail risk can soften a High
 * to a Medium, but low likelihood never manufactures urgency, and high
 * likelihood never pushes severity up by itself.
 */
export function computeSeverityFromScores(scores: RiskScores, likelihood?: number): Severity {
  const max = scoreMax(scores);
  const total = scoreTotal(scores);

  let severity: Severity;
  if (max === 5 || scores.value >= 4 || scores.certainty >= 4 || total >= 16) {
    severity = 'high';
  } else if (max === 4 || total >= 10) {
    severity = 'medium';
  } else {
    severity = 'low';
  }

  if (severity === 'high' && likelihood != null && likelihood <= 2) {
    severity = 'medium';
  }

  return severity;
}

export const hasDetailedAssessment = (risk: Pick<Risk, 'scores'>): boolean => !!risk.scores;

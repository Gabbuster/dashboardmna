import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { RiskScores } from '../types';
import { RISK_AXES, scoreTotal } from '../utils/riskScoring';
import type { Tone } from './ui/primitives';

/* Written out rather than composed from the tone name: these become literal
   `var(--token)` strings handed to Recharts/SVG, not Tailwind classes, so
   Tailwind's class scanner is irrelevant here — but the *tokens themselves*
   are still the only colours referenced, never a raw hex. */
const AREA_COLOR: Record<Tone, string> = {
  neutral: 'var(--ink-muted)',
  brand: 'var(--brand)',
  pos: 'var(--pos)',
  caution: 'var(--caution)',
  crit: 'var(--crit)',
};

interface RiskRadarChartProps {
  scores: RiskScores;
  tone: Tone;
  height?: number;
}

/**
 * Fixed axis order, fixed 0–5 domain: the one thing a radar chart is
 * genuinely good for is letting two shapes be compared at a glance, and that
 * only holds if every risk's chart draws the same axes in the same place.
 */
export const RiskRadarChart: React.FC<RiskRadarChartProps> = ({ scores, tone, height = 220 }) => {
  const color = AREA_COLOR[tone];
  const data = RISK_AXES.map(axis => ({
    axis: axis.label,
    score: scores[axis.key],
    anchor5: axis.anchor5,
  }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RadarChart data={data} outerRadius="72%">
        <PolarGrid stroke="var(--line)" />
        <PolarAngleAxis
          dataKey="axis"
          tick={{ fill: 'var(--ink-soft)', fontSize: 11, fontWeight: 600 }}
        />
        <PolarRadiusAxis
          angle={90}
          domain={[0, 5]}
          tickCount={6}
          tick={{ fill: 'var(--ink-muted)', fontSize: 9 }}
          axisLine={false}
        />
        <Radar
          name="Severity"
          dataKey="score"
          stroke={color}
          fill={color}
          fillOpacity={0.32}
          strokeWidth={2}
        />
        <Tooltip
          formatter={(value: number, _name, item) => [
            `${value} / 5 — ${item?.payload?.anchor5 ?? ''}`,
            item?.payload?.axis ?? '',
          ]}
          contentStyle={{
            background: 'var(--surface)',
            border: '1px solid var(--line)',
            borderRadius: 8,
            fontSize: 12,
            color: 'var(--ink)',
          }}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
};

/** Compact text readout paired with the chart: the number that answers what
 * the polygon's shape only argues for. */
export const RiskScoreSummary: React.FC<{ scores: RiskScores; likelihood?: number }> = ({
  scores,
  likelihood,
}) => {
  const total = scoreTotal(scores);
  const top = RISK_AXES.reduce((max, axis) => (scores[axis.key] > scores[max.key] ? axis : max), RISK_AXES[0]);

  return (
    <p className="text-2xs text-ink-muted text-center">
      Total <strong className="text-ink-soft font-semibold" data-numeric>{total}/25</strong>
      {' • '}Driven by <strong className="text-ink-soft font-semibold">{top.label}</strong> ({scores[top.key]}/5)
      {likelihood != null && (
        <>
          {' • '}Likelihood <strong className="text-ink-soft font-semibold" data-numeric>{likelihood}/5</strong>
        </>
      )}
    </p>
  );
};

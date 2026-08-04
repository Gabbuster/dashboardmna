import React, { useState } from 'react';
import {
  X,
  TrendingUp,
  DollarSign,
  Users,
  Building2,
  Edit2,
  Save,
  PieChart,
  Activity,
  CreditCard,
  ArrowUpRight,
  ShieldAlert
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell
} from 'recharts';
import { CompanyFinancials, FinancialYearData } from '../types';
import { Button, Dialog, OverlayHeader } from './ui/primitives';

interface CompanyFinancialsModalProps {
  financials?: CompanyFinancials;
  onClose: () => void;
  onSaveFinancials?: (updated: CompanyFinancials) => void;
  isDealTeam?: boolean;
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

export const CompanyFinancialsModal: React.FC<CompanyFinancialsModalProps> = ({
  financials = DEFAULT_FINANCIALS,
  onClose,
  onSaveFinancials,
  isDealTeam = true,
}) => {
  const [data, setData] = useState<CompanyFinancials>(financials);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<CompanyFinancials>(structuredClone(financials));

  // Compute calculated metrics for each year
  const chartData = data.years.map((y) => {
    const ebitdaMargin = y.revenue > 0 ? ((y.ebitda / y.revenue) * 100).toFixed(1) : '0';
    const capexRatio = y.revenue > 0 ? ((y.capex / y.revenue) * 100).toFixed(1) : '0';
    const leverage = y.ebitda > 0 ? (y.netDebt / y.ebitda).toFixed(2) : '0';
    const revPerEmp = y.employees > 0 ? Math.round((y.revenue * 1000000) / y.employees) : 0;

    return {
      ...y,
      ebitdaMarginNumber: parseFloat(ebitdaMargin),
      ebitdaMarginStr: `${ebitdaMargin}%`,
      capexRatioStr: `${capexRatio}%`,
      leverageNumber: parseFloat(leverage),
      revPerEmpStr: `€${(revPerEmp / 1000).toFixed(0)}k`,
    };
  });

  const latestYear = chartData[chartData.length - 1] || chartData[0];
  const firstYear = chartData[0];

  // Calculate 3-year CAGR for revenue
  const revCAGR =
    firstYear && latestYear && firstYear.revenue > 0
      ? (Math.pow(latestYear.revenue / firstYear.revenue, 1 / (chartData.length - 1)) - 1) * 100
      : 0;

  const handleSave = () => {
    setData(formData);
    if (onSaveFinancials) {
      onSaveFinancials(formData);
    }
    setIsEditing(false);
  };

  const handleYearChange = (index: number, field: keyof FinancialYearData, value: string) => {
    const numVal = parseFloat(value) || 0;
    const updatedYears = [...formData.years];
    updatedYears[index] = {
      ...updatedYears[index],
      [field]: field === 'year' ? value : numVal,
    };
    setFormData({ ...formData, years: updatedYears });
  };

  const titleId = 'company-financials-title';

  return (
    <Dialog onClose={onClose} titleId={titleId} size="xl">
      {/* Header */}
      <OverlayHeader
        titleId={titleId}
        icon={<Activity className="w-5 h-5" />}
        title={data.targetCompanyName}
        subtitle={`${data.industrySector} • ${data.headquarters} • Figures in ${data.unit}`}
        onClose={onClose}
        actions={
          isDealTeam && !isEditing ? (
            <button
              onClick={() => {
                setFormData(structuredClone(data));
                setIsEditing(true);
              }}
              className="bg-chrome-raised hover:brightness-125 text-on-chrome text-xs font-semibold px-3 min-h-11 sm:min-h-8 rounded-lg border border-chrome-line transition-all duration-200 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Edit figures</span>
            </button>
          ) : undefined
        }
      />

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-6">
          
          {/* Edit Mode View */}
          {isEditing ? (
            <div className="space-y-4 bg-subtle p-4 rounded-xl border border-line">
              <h3 className="text-sm font-bold text-ink flex items-center gap-1.5">
                <Edit2 className="w-4 h-4 text-brand-ink" />
                <span>Edit 3-Year Financial & Headcount Data</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="company-financials-modal-target-company-name-1">Target Company Name</label>
                  <input id="company-financials-modal-target-company-name-1"
                    type="text"
                    value={formData.targetCompanyName}
                    onChange={(e) => setFormData({ ...formData, targetCompanyName: e.target.value })}
                    className="w-full text-xs font-semibold p-2 rounded-lg border border-line-strong bg-surface text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="company-financials-modal-industry-sector-2">Industry Sector</label>
                  <input id="company-financials-modal-industry-sector-2"
                    type="text"
                    value={formData.industrySector}
                    onChange={(e) => setFormData({ ...formData, industrySector: e.target.value })}
                    className="w-full text-xs font-semibold p-2 rounded-lg border border-line-strong bg-surface text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="company-financials-modal-headquarters-3">Headquarters</label>
                  <input id="company-financials-modal-headquarters-3"
                    type="text"
                    value={formData.headquarters}
                    onChange={(e) => setFormData({ ...formData, headquarters: e.target.value })}
                    className="w-full text-xs font-semibold p-2 rounded-lg border border-line-strong bg-surface text-ink"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="company-financials-modal-company-description-2-lines-over-4">Company Description (2 lines overview)</label>
                <input id="company-financials-modal-company-description-2-lines-over-4"
                  type="text"
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="e.g. Nordic enterprise software leader delivering cloud infrastructure and cybersecurity management across European B2B clients."
                  className="w-full text-xs p-2 rounded-lg border border-line-strong bg-surface text-ink"
                />
              </div>

              <div className="overflow-x-auto border border-line rounded-xl bg-surface mt-3">
                <table className="w-full text-xs text-left">
                  <thead className="bg-strong text-ink-soft font-bold border-b border-line">
                    <tr>
                      <th className="p-2.5">Fiscal Year</th>
                      <th className="p-2.5">Revenue ({formData.unit})</th>
                      <th className="p-2.5">EBITDA ({formData.unit})</th>
                      <th className="p-2.5">CAPEX ({formData.unit})</th>
                      <th className="p-2.5">Net Debt ({formData.unit})</th>
                      <th className="p-2.5">Employees (FTEs)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {formData.years.map((y, idx) => (
                      <tr key={idx}>
                        <td className="p-2 font-bold text-ink">{y.year}</td>
                        {/* Each cell is named per year+metric. Without that a
                            screen reader reads out 15 identical spin buttons
                            with no way to tell which figure it is editing. */}
                        {([
                          ['revenue', 'revenue', '0.1'],
                          ['ebitda', 'EBITDA', '0.1'],
                          ['capex', 'CAPEX', '0.1'],
                          ['netDebt', 'net debt', '0.1'],
                          ['employees', 'employees', '1'],
                        ] as const).map(([field, label, step]) => (
                          <td className="p-2" key={field}>
                            <input
                              type="number"
                              step={step}
                              aria-label={`${y.year} ${label}`}
                              value={y[field]}
                              onChange={(e) => handleYearChange(idx, field, e.target.value)}
                              className="w-24 p-1 rounded border border-line-strong bg-surface text-ink font-medium"
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="min-h-11 sm:min-h-0 px-4 py-2 border border-line-strong text-ink-soft text-xs font-semibold rounded-xl hover:bg-strong cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="min-h-11 sm:min-h-0 px-4 py-2 bg-brand text-on-brand text-xs font-semibold rounded-xl hover:bg-brand-hover cursor-pointer flex items-center space-x-1"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Changes</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Financial Matrix Table */}
              <div className="bg-surface border border-line rounded-xl overflow-hidden">
                <div className="px-3 sm:px-4 py-2.5 bg-subtle border-b border-line flex items-center justify-between">
                  <span className="text-xs font-bold text-ink uppercase tracking-wider">
                    Executive Summary Matrix
                  </span>
                  <span className="text-2xs text-ink-muted font-medium">
                    Audited Historic Figures
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left min-w-[500px] border-separate border-spacing-0">
                    <thead className="bg-strong text-ink-soft font-bold border-b border-line">
                      <tr>
                        <th className="py-2 px-3 sm:px-4 sticky left-0 bg-strong z-20 border-r border-line shadow-[2px_0_5px_-2px_rgba(0,0,0,0.08)]">Metric</th>
                        {chartData.map((y) => (
                          <th key={y.year} className="py-2 px-3 sm:px-4 text-right border-b border-line">
                            FY {y.year}
                          </th>
                        ))}
                        <th className="py-2 px-3 sm:px-4 text-right text-ink border-b border-line">3Y Trend / CAGR</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line font-medium text-ink">
                      <tr>
                        <td className="py-1.5 px-3 sm:px-4 font-bold text-ink sticky left-0 bg-surface z-10 border-r border-line shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">Revenue ({data.unit})</td>
                        {chartData.map((y) => (
                          <td key={y.year} className="py-1.5 px-3 sm:px-4 text-right">
                            {data.currency}{y.revenue}M
                          </td>
                        ))}
                        <td className="py-1.5 px-3 sm:px-4 text-right font-bold text-pos-ink">
                          +{revCAGR.toFixed(1)}% p.a.
                        </td>
                      </tr>
                      <tr>
                        <td className="py-1.5 px-3 sm:px-4 font-bold text-ink sticky left-0 bg-surface z-10 border-r border-line shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">EBITDA ({data.unit})</td>
                        {chartData.map((y) => (
                          <td key={y.year} className="py-1.5 px-3 sm:px-4 text-right">
                            {data.currency}{y.ebitda}M
                          </td>
                        ))}
                        <td className="py-1.5 px-3 sm:px-4 text-right font-bold text-brand-ink">
                          +{(((latestYear.ebitda - firstYear.ebitda) / firstYear.ebitda) * 100).toFixed(1)}% total
                        </td>
                      </tr>
                      <tr>
                        <td className="py-1.5 px-3 sm:px-4 text-ink-soft sticky left-0 bg-surface z-10 border-r border-line shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">EBITDA Margin (%)</td>
                        {chartData.map((y) => (
                          <td key={y.year} className="py-1.5 px-3 sm:px-4 text-right font-semibold text-brand-ink">
                            {y.ebitdaMarginStr}
                          </td>
                        ))}
                        <td className="py-1.5 px-3 sm:px-4 text-right font-semibold text-brand-ink">
                          +{(latestYear.ebitdaMarginNumber - firstYear.ebitdaMarginNumber).toFixed(1)}% pts
                        </td>
                      </tr>
                      <tr>
                        <td className="py-1.5 px-3 sm:px-4 font-bold text-ink sticky left-0 bg-surface z-10 border-r border-line shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">CAPEX ({data.unit})</td>
                        {chartData.map((y) => (
                          <td key={y.year} className="py-1.5 px-3 sm:px-4 text-right">
                            {data.currency}{y.capex}M
                          </td>
                        ))}
                        <td className="py-1.5 px-3 sm:px-4 text-right text-brand-ink font-semibold">
                          {latestYear.capexRatioStr} Rev
                        </td>
                      </tr>
                      <tr>
                        <td className="py-1.5 px-3 sm:px-4 font-bold text-ink sticky left-0 bg-surface z-10 border-r border-line shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">Net Debt ({data.unit})</td>
                        {chartData.map((y) => (
                          <td key={y.year} className="py-1.5 px-3 sm:px-4 text-right font-semibold text-caution-ink">
                            {data.currency}{y.netDebt}M
                          </td>
                        ))}
                        <td className="py-1.5 px-3 sm:px-4 text-right font-bold text-pos-ink">
                          -{(((firstYear.netDebt - latestYear.netDebt) / firstYear.netDebt) * 100).toFixed(1)}% debt
                        </td>
                      </tr>
                      <tr>
                        <td className="py-1.5 px-3 sm:px-4 text-ink-soft sticky left-0 bg-surface z-10 border-r border-line shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">Net Debt / EBITDA Leverage</td>
                        {chartData.map((y) => (
                          <td key={y.year} className="py-1.5 px-3 sm:px-4 text-right font-bold text-ink">
                            {y.leverageNumber}x
                          </td>
                        ))}
                        <td className="py-1.5 px-3 sm:px-4 text-right font-bold text-pos-ink">
                          Deleveraged
                        </td>
                      </tr>
                      <tr>
                        <td className="py-1.5 px-3 sm:px-4 font-bold text-ink sticky left-0 bg-surface z-10 border-r border-line shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">Employees (FTEs)</td>
                        {chartData.map((y) => (
                          <td key={y.year} className="py-1.5 px-3 sm:px-4 text-right">
                            {y.employees}
                          </td>
                        ))}
                        <td className="py-1.5 px-3 sm:px-4 text-right font-semibold text-ink-soft">
                          +{latestYear.employees - firstYear.employees} FTEs
                        </td>
                      </tr>
                      <tr>
                        <td className="py-1.5 px-3 sm:px-4 text-ink-soft sticky left-0 bg-surface z-10 border-r border-line shadow-[2px_0_5px_-2px_rgba(0,0,0,0.06)]">Revenue / Employee</td>
                        {chartData.map((y) => (
                          <td key={y.year} className="py-1.5 px-3 sm:px-4 text-right text-ink-soft">
                            {y.revPerEmpStr}
                          </td>
                        ))}
                        <td className="py-1.5 px-3 sm:px-4 text-right text-ink-soft font-medium">
                          Productivity
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

        </div>
        
        {/* Footer */}
        <div className="bg-subtle px-5 sm:px-6 py-3 border-t border-line flex items-center justify-between gap-3 text-xs text-ink-muted">
          <span className="truncate">Target company financial thumbnail • {data.targetCompanyName}</span>
          <Button variant="neutral" size="sm" onClick={onClose}>
            Close profile
          </Button>
        </div>
    </Dialog>
  );
};

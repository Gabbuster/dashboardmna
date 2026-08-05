import React, { useState } from 'react';
import { Deal, Role, CompanyFinancials } from '../types';
import { CompanyFinancialsModal } from './CompanyFinancialsModal';
import { BarChart3, ArrowRight } from 'lucide-react';
import { Button, Card, SectionHeading, StatTile } from './ui/primitives';

interface TargetDataViewProps {
  deal: Deal;
  currentRole: Role;
  onSaveFinancials?: (financials: CompanyFinancials) => void;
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

/**
 * Target company profile & financial KPIs.
 *
 * Split out of the Overview tab, where the block sat behind a disclosure
 * toggle and pushed the mandate-lifecycle and deal-status cards further down
 * the page. As its own tab it can stay fully open — there is no longer a
 * competing card below it to protect.
 */
export const TargetDataView: React.FC<TargetDataViewProps> = ({ deal, currentRole, onSaveFinancials }) => {
  const [showFinancialsModal, setShowFinancialsModal] = useState(false);
  const isDealTeam = currentRole === 'deal_team' || currentRole === 'firm_admin';

  const finData = deal.companyFinancials || DEFAULT_FINANCIALS;
  const latestFY = finData.years[finData.years.length - 1] || finData.years[0];

  return (
    <div className="space-y-6">
      <SectionHeading
        title={finData.targetCompanyName}
        subtitle={`${finData.industrySector} · ${finData.headquarters}`}
      />

      <Card className="space-y-4">
        <p className="text-sm text-ink-soft leading-relaxed max-w-2xl">
          {finData.description}
        </p>

        {/* Financial KPIs. StatTile keeps label/value treatment identical
            across every readout instead of five near-copies. */}
        <dl className="grid grid-cols-2 sm:grid-cols-5 gap-2">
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
          <StatTile label="People" value={latestFY.employees} hint="FTEs" />
        </dl>

        <div className="flex justify-end pt-2 border-t border-line">
          <Button variant="neutral" size="sm" onClick={() => setShowFinancialsModal(true)}>
            <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
            3Y executive graphs
            <ArrowRight className="w-3 h-3" aria-hidden="true" />
          </Button>
        </div>
      </Card>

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

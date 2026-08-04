import React, { useState } from 'react';
import { Deal, DealType } from '../types';
import { Building2, CheckCircle2, Clock, Sparkles, ArrowRight } from 'lucide-react';
import { Button, Dialog, OverlayHeader } from './ui/primitives';

interface DealSetupWizardModalProps {
  onClose: () => void;
  onCreateDeal: (deal: Deal) => void;
}

export const DealSetupWizardModal: React.FC<DealSetupWizardModalProps> = ({
  onClose,
  onCreateDeal
}) => {
  const [step, setStep] = useState(1);
  const [codeName, setCodeName] = useState('PROJECT VANGUARD');
  const [clientName, setClientName] = useState('Industrial EuroCorp GmbH');
  const [dealType, setDealType] = useState<DealType>('sell_side');
  const [targetSigningDate, setTargetSigningDate] = useState('2026-12-15');
  const [targetClosingDate, setTargetClosingDate] = useState('2027-01-31');

  const handleFinish = () => {
    const newDeal: Deal = {
      id: `deal-${Date.now()}`,
      codeName,
      clientName,
      advisorFirm: 'Klarheit & Partners M&A Advisory',
      type: dealType,
      phaseSet: ['Preparation', 'Marketing', 'Diligence', 'Signing', 'Closing', 'Integration'],
      currentPhase: 'Preparation',
      overallStatus: 'green',
      headline: 'Mandate setup complete; Initial teaser & VDR repository initialized.',
      targetSigningDate,
      targetClosingDate,
      nextMilestone: {
        title: 'Teaser & NDA Distribution',
        date: '2026-08-25'
      },
      lastUpdated: new Date().toISOString(),
      branding: {
        logoText: 'KLARHEIT & PARTNERS',
        logoSubtext: 'M&A ADVISORY',
        primaryColor: '#0F172A',
        accentColor: '#2563EB',
        customDomain: `cockpit.${codeName.toLowerCase().replace(/\s+/g, '')}.com`,
        coachEnabled: true
      },
      workstreams: [
        {
          id: `ws-1-${Date.now()}`,
          name: 'Information Memorandum & VDR',
          status: 'green',
          owner: 'Klarheit Deal Desk',
          commentary: 'CIM drafting 70% complete.',
          trend: 'stable',
          history: [{ date: new Date().toISOString().split('T')[0], status: 'green', commentary: 'CIM drafting 70% complete.', updatedBy: 'Partner' }]
        },
        {
          id: `ws-2-${Date.now()}`,
          name: 'Financial & Tax VDD',
          status: 'green',
          owner: 'Ernst & Young VDD',
          commentary: 'QoE report kickoff complete.',
          trend: 'stable',
          history: []
        }
      ],
      risks: [
        {
          id: `risk-new-${Date.now()}`,
          title: 'Carve-out IT Infrastructure Separation',
          severity: 'medium',
          trend: 'stable',
          mitigation: 'Draft Transition Services Agreement (TSA) with 12-month tenure.',
          owner: 'Klarheit Deal Team',
          isResolved: false
        }
      ],
      openPoints: [
        {
          id: `op-new-${Date.now()}`,
          title: 'Approve final NDA list for bidder outreach',
          owner: 'Client Executive Board',
          neededByDate: '2026-08-20',
          isClosed: false
        }
      ],
      milestones: [
        {
          id: `m-1-${Date.now()}`,
          title: 'Teaser & NDA Distribution',
          date: '2026-08-25',
          status: 'on_track',
          criticalPath: true
        },
        {
          id: `m-2-${Date.now()}`,
          title: 'Indicative Bids Submission',
          date: '2026-10-10',
          status: 'on_track',
          criticalPath: true
        }
      ],
      sentUpdates: [],
      insidedMembers: [],
      coachAuditLog: [],
      escalatedQuestions: [],
      // Without this the deal is created with nobody granted, so even its
      // creator loses it the moment the server starts scoping reads.
      accessLog: []
    };

    onCreateDeal(newDeal);
    onClose();
  };

  const titleId = 'deal-setup-wizard-title';

  return (
    <Dialog onClose={onClose} titleId={titleId} size="lg">
      <OverlayHeader
        titleId={titleId}
        icon={<Building2 className="w-5 h-5" />}
        title="New deal setup wizard"
        subtitle="Set up a new client mandate in under 15 minutes"
        onClose={onClose}
      />

        {/* Form Content */}
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-ink-soft mb-1" htmlFor="deal-setup-wizard-modal-deal-code-name-1">
              Deal Code Name
            </label>
            <input id="deal-setup-wizard-modal-deal-code-name-1"
              type="text"
              value={codeName}
              onChange={(e) => setCodeName(e.target.value)}
              className="w-full text-xs p-2.5 rounded-lg border border-line-strong bg-surface font-bold text-ink uppercase"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-ink-soft mb-1" htmlFor="deal-setup-wizard-modal-client-name-2">
              Client Name
            </label>
            <input id="deal-setup-wizard-modal-client-name-2"
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full text-xs p-2.5 rounded-lg border border-line-strong bg-surface text-ink font-medium"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-ink-soft mb-1" htmlFor="deal-setup-wizard-modal-mandate-type-template-3">
                Mandate Type Template
              </label>
              <select id="deal-setup-wizard-modal-mandate-type-template-3"
                value={dealType}
                onChange={(e) => setDealType(e.target.value as DealType)}
                className="w-full text-xs font-bold p-2.5 rounded-lg border border-line-strong bg-surface text-ink"
              >
                <option value="sell_side">Sell-Side M&A</option>
                <option value="buy_side">Buy-Side M&A</option>
                <option value="carve_out">Carve-Out</option>
                <option value="integration">Post-Merger Integration</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink-soft mb-1" htmlFor="deal-setup-wizard-modal-target-signing-date-4">
                Target Signing Date
              </label>
              <input id="deal-setup-wizard-modal-target-signing-date-4"
                type="date"
                value={targetSigningDate}
                onChange={(e) => setTargetSigningDate(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-line-strong bg-surface text-ink font-semibold"
              />
            </div>
          </div>

          <div className="p-3 bg-brand-surface rounded-xl border border-brand text-xs text-brand-ink space-y-1">
            <div className="font-bold flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4 text-brand-ink" /> Pre-filled Workstreams & Milestones Ready
            </div>
            <p>
              Pre-populates 6 industry-standard workstreams and critical path milestones based on the selected {dealType} mandate template.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-subtle border-t border-line flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={handleFinish}>
            Launch deal cockpit
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        </div>
    </Dialog>
  );
};

import { Deal } from '../types';

export const MA_GLOSSARY: Record<string, string> = {
  'locked box': 'A pricing mechanism in M&A where the purchase price is fixed based on a historic audited balance sheet (the locked box date). Value leakage between the locked box date and closing is strictly prohibited unless defined as permitted leakage.',
  'completion accounts': 'A post-closing price adjustment mechanism where final net debt and working capital are calculated as of the actual closing date, resulting in a post-closing cash adjustment.',
  'w&i insurance': 'Warranty and Indemnity (W&I) Insurance transfers financial risks arising from breaches of seller representations and warranties to an insurance provider, limiting seller post-closing liability.',
  'carve-out': 'The separation of a business unit, division, or subsidiary from a parent company to operate as a standalone business or be sold to an acquirer.',
  'earn-out': 'A contractual provision where a portion of the purchase price is contingent on the acquired business achieving specified financial or operational milestones post-closing.',
  'confidential information memorandum': 'A detailed document prepared by advisors presenting the operational, financial, and strategic profile of a company to prospective buyers.',
  'virtual data room': 'A secure online repository used to store and share confidential business documents during due diligence.',
  'spa': 'Share Purchase Agreement: The primary binding legal contract governing the sale and purchase of shares in a target company.'
};

export const INITIAL_DEALS: Deal[] = [
  {
    id: 'project-titan',
    codeName: 'PROJECT TITAN',
    clientName: 'Nordic SaaS Holdings AB',
    advisorFirm: 'Klarheit & Partners M&A Advisory',
    type: 'buy_side',
    phaseSet: ['Preparation', 'Marketing', 'Diligence', 'Signing', 'Closing', 'Integration'],
    currentPhase: 'Diligence',
    overallStatus: 'amber',
    headline: 'Diligence phase progressing on schedule; Legal & SPA warranty negotiation requires client review on liability caps.',
    targetSigningDate: '2026-11-14',
    targetClosingDate: '2026-12-31',
    nextMilestone: {
      title: 'Management Presentation & Red Flag Q&A',
      date: '2026-08-08'
    },
    lastUpdated: '2026-08-01T17:00:00Z',
    companyFinancials: {
      targetCompanyName: 'Titan Tech Solutions AB',
      industrySector: 'Enterprise SaaS & Cloud Infrastructure',
      headquarters: 'Stockholm, Sweden',
      description: 'Nordic enterprise software leader delivering cloud infrastructure and cybersecurity management across European B2B clients.',
      currency: '€',
      unit: '€M',
      years: [
        { year: '2023', revenue: 18.5, ebitda: 3.2, capex: 1.1, netDebt: 8.5, employees: 142 },
        { year: '2024', revenue: 22.1, ebitda: 4.8, capex: 1.4, netDebt: 6.2, employees: 165 },
        { year: '2025', revenue: 26.4, ebitda: 6.1, capex: 1.8, netDebt: 4.1, employees: 185 }
      ]
    },
    branding: {
      logoText: 'KLARHEIT & PARTNERS',
      logoSubtext: 'M&A ADVISORY',
      primaryColor: '#0F172A',
      accentColor: '#2563EB',
      customDomain: 'cockpit.klarheit-partners.de',
      coachEnabled: true
    },
    keyDocuments: [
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
        title: 'Share Purchase Agreement (SPA) - Final Draft',
        category: 'SPA',
        fileFormat: 'DOCX',
        fileSize: '2.4 MB',
        updatedDate: '2026-08-01',
        dataroomUrl: 'https://dataroom.klarheit-partners.de/titan/SPA_Project_Titan_v2.1.docx',
        isFinal: true
      },
      {
        id: 'doc-fvdd',
        title: 'Financial & Tax VDD Report (KPMG)',
        category: 'VDD Report',
        fileFormat: 'PDF',
        fileSize: '8.5 MB',
        updatedDate: '2026-07-28',
        dataroomUrl: 'https://dataroom.klarheit-partners.de/titan/KPMG_FVDD_Report_Final.pdf',
        isFinal: true
      },
      {
        id: 'doc-valuation',
        title: 'LBO & 3Y Valuation Financial Model',
        category: 'Valuation',
        fileFormat: 'XLSX',
        fileSize: '6.1 MB',
        updatedDate: '2026-07-30',
        dataroomUrl: 'https://dataroom.klarheit-partners.de/titan/Titan_Financial_Model_v4.xlsx',
        isFinal: true
      }
    ],
    workstreams: [
      {
        id: 'ws-legal',
        name: 'Legal & SPA',
        status: 'amber',
        owner: 'Dr. Marcus Weiss (Partner, Freshfields)',
        commentary: 'Draft 2 of SPA distributed. Seller requested €15M liability cap; team recommends pushing for €5M cap + W&I policy.',
        trend: 'worsening',
        history: [
          {
            date: '2026-08-01',
            status: 'amber',
            commentary: 'Draft 2 of SPA distributed. Seller requested €15M liability cap; team recommends pushing for €5M cap + W&I policy.',
            updatedBy: 'Elena Rostova (VP)'
          },
          {
            date: '2026-07-25',
            status: 'green',
            commentary: 'Legal VDD report finalized with zero fatal flaws. Initial SPA markup prepared.',
            updatedBy: 'Elena Rostova (VP)'
          },
          {
            date: '2026-07-18',
            status: 'green',
            commentary: 'Corporate governance records review 85% complete.',
            updatedBy: 'Stefan Lind (Associate)'
          }
        ]
      },
      {
        id: 'ws-finance',
        name: 'Financial & Tax Due Diligence',
        status: 'green',
        owner: 'KPMG Transaction Services',
        commentary: 'Quality of Earnings (QoE) report confirms recurring ARR of €24.2M (+3% vs vendor model). Tax structuring memo ready.',
        trend: 'improving',
        history: [
          {
            date: '2026-08-01',
            status: 'green',
            commentary: 'QoE report confirms recurring ARR of €24.2M (+3% vs vendor model). Tax structuring memo ready.',
            updatedBy: 'Elena Rostova (VP)'
          },
          {
            date: '2026-07-25',
            status: 'green',
            commentary: 'Draft QoE delivered by KPMG showing minor working capital adjustments.',
            updatedBy: 'Stefan Lind (Associate)'
          }
        ]
      },
      {
        id: 'ws-tech',
        name: 'Technical & Tech Debt VDD',
        status: 'green',
        owner: 'Thoughtworks Advisory',
        commentary: 'Cloud infrastructure security audit cleared. Microservices architecture validated for 3x scaling.',
        trend: 'stable',
        history: [
          {
            date: '2026-08-01',
            status: 'green',
            commentary: 'Cloud infrastructure security audit cleared. Microservices architecture validated for 3x scaling.',
            updatedBy: 'Stefan Lind (Associate)'
          }
        ]
      },
      {
        id: 'ws-hr',
        name: 'HR & Executive Retention',
        status: 'amber',
        owner: 'Klarheit Advisory Team',
        commentary: 'Key Founder retention packages drafted. CTO requesting higher equity vesting percentage post-closing.',
        trend: 'stable',
        history: [
          {
            date: '2026-08-01',
            status: 'amber',
            commentary: 'Key Founder retention packages drafted. CTO requesting higher equity vesting percentage post-closing.',
            updatedBy: 'Elena Rostova (VP)'
          }
        ]
      },
      {
        id: 'ws-val',
        name: 'Valuation & LBO Model',
        status: 'green',
        owner: 'Klarheit Deal Team',
        commentary: 'DCF model updated with Q2 actuals. Base case valuation range stable at 11.5x - 12.8x EBITDA.',
        trend: 'stable',
        history: [
          {
            date: '2026-08-01',
            status: 'green',
            commentary: 'DCF model updated with Q2 actuals. Base case valuation range stable at 11.5x - 12.8x EBITDA.',
            updatedBy: 'Stefan Lind (Associate)'
          }
        ]
      },
      {
        id: 'ws-reg',
        name: 'Regulatory & Antitrust',
        status: 'green',
        owner: 'Hogan Lovells LLP',
        commentary: 'FDI filing preview confirms no foreign investment approval mandatory in Sweden & Germany.',
        trend: 'stable',
        history: [
          {
            date: '2026-08-01',
            status: 'green',
            commentary: 'FDI filing preview confirms no foreign investment approval mandatory in Sweden & Germany.',
            updatedBy: 'Elena Rostova (VP)'
          }
        ]
      }
    ],
    risks: [
      {
        id: 'risk-1',
        title: 'CTO Key-Man Dependency & Retention Agreement',
        severity: 'high',
        trend: 'worsening',
        mitigation: 'Offer 3-year earn-out bonus pool of €1.8M structured as retention milestone grant.',
        owner: 'Klarheit Deal Team',
        isResolved: false,
        stake: ['dealbreaker'],
        scores: { value: 4, certainty: 5, timing: 4, postClose: 3, exposure: 2 },
        likelihood: 2
      },
      {
        id: 'risk-2',
        title: 'Seller SPA Indemnity Cap Disagreements',
        severity: 'medium',
        trend: 'stable',
        mitigation: 'Structure buy-side W&I insurance policy with €250k retention to bridge seller liability cap gap.',
        owner: 'Legal Workstream',
        isResolved: false,
        stake: ['price', 'timing']
      },
      {
        id: 'risk-3',
        title: 'Customer Concentration (Top 3 Clients = 38% Revenue)',
        severity: 'medium',
        trend: 'improving',
        mitigation: 'Conducted customer interview diligence; key contract renewals executed through 2028.',
        owner: 'Commercial VDD',
        isResolved: false,
        stake: ['price'],
        scores: { value: 3, certainty: 2, timing: 2, postClose: 3, exposure: 2 },
        likelihood: 4
      },
      {
        id: 'risk-4',
        title: 'GDPR Sub-processor Compliance Gap in Subcontractor Agreements',
        severity: 'low',
        trend: 'stable',
        mitigation: 'Seller agreed to update standard DPA terms prior to Closing.',
        owner: 'Legal Workstream',
        isResolved: true,
        resolvedDate: '2026-07-28',
        stake: ['timing']
      }
    ],
    openPoints: [
      {
        id: 'op-1',
        title: 'Approve retention pool allocation for Founders and CTO',
        owner: 'Nordic SaaS IC Board',
        neededByDate: '2026-08-07',
        isClosed: false
      },
      {
        id: 'op-2',
        title: 'Confirm preferred debt syndicate lead bank for €40M senior facility',
        owner: 'Nordic SaaS CFO',
        neededByDate: '2026-08-12',
        isClosed: false
      },
      {
        id: 'op-3',
        title: 'Sign non-disclosure agreement with insurance underwriter for W&I policy',
        owner: 'Nordic SaaS Legal Counsel',
        neededByDate: '2026-08-04',
        isClosed: true,
        closedDate: '2026-07-30'
      }
    ],
    milestones: [
      {
        id: 'm-1',
        title: 'Phase I NDA & Teaser Distribution',
        date: '2026-06-15',
        originalDate: '2026-06-15',
        status: 'done',
        criticalPath: true
      },
      {
        id: 'm-2',
        title: 'Non-Binding Offer (NBO) Submission',
        date: '2026-07-04',
        originalDate: '2026-07-04',
        status: 'done',
        criticalPath: true
      },
      {
        id: 'm-3',
        title: 'VDR Access & Confirmatory Diligence Kickoff',
        date: '2026-07-15',
        originalDate: '2026-07-15',
        status: 'done',
        criticalPath: true
      },
      {
        id: 'm-4',
        title: 'Management Presentation & Red Flag Q&A',
        date: '2026-08-08',
        originalDate: '2026-08-03',
        status: 'moved',
        criticalPath: true,
        dateChanges: [
          {
            from: '2026-08-03',
            to: '2026-08-08',
            reason: 'Seller CEO availability shifted due to vacation schedule',
            date: '2026-07-26'
          }
        ]
      },
      {
        id: 'm-5',
        title: 'Final SPA & W&I Policy Markup',
        date: '2026-09-20',
        originalDate: '2026-09-20',
        status: 'on_track',
        criticalPath: true
      },
      {
        id: 'm-6',
        title: 'Binding Offer & Debt Syndicate Approval',
        date: '2026-10-15',
        originalDate: '2026-10-15',
        status: 'on_track',
        criticalPath: true
      },
      {
        id: 'm-7',
        title: 'Target SPA Signing Date',
        date: '2026-11-14',
        originalDate: '2026-11-14',
        status: 'on_track',
        criticalPath: true
      },
      {
        id: 'm-8',
        title: 'Closing & Cash Settlement',
        date: '2026-12-31',
        originalDate: '2026-12-31',
        status: 'on_track',
        criticalPath: true
      }
    ],
    insidedMembers: [
      {
        id: 'mem-1',
        name: 'Dr. Marcus Weiss',
        roleOrTitle: 'Lead M&A Partner',
        organization: 'Freshfields Bruckhaus Deringer',
        stream: 'Legal',
        category: 'External Advisor',
        email: 'marcus.weiss@freshfields.com',
        phone: '+49 89 2345 6789',
        insidedDate: '2026-05-15',
        status: 'active',
        inCockpit: false
      },
      {
        id: 'mem-2',
        name: 'Elena Rostova',
        roleOrTitle: 'VP, M&A Lead',
        organization: 'Klarheit & Partners',
        stream: 'M&A / Advisory',
        category: 'Core Team',
        email: 'e.rostova@klarheit-partners.de',
        phone: '+49 69 9876 5432',
        insidedDate: '2026-05-10',
        status: 'active',
        inCockpit: true
      },
      {
        id: 'mem-3',
        name: 'Stefan Lind',
        roleOrTitle: 'M&A Associate',
        organization: 'Klarheit & Partners',
        stream: 'M&A / Advisory',
        category: 'Core Team',
        email: 's.lind@klarheit-partners.de',
        phone: '+49 69 9876 5433',
        insidedDate: '2026-05-10',
        status: 'active',
        inCockpit: true
      },
      {
        id: 'mem-4',
        name: 'Astrid Lindgren',
        roleOrTitle: 'Group CFO',
        organization: 'Nordic SaaS Holdings',
        stream: 'Finance',
        category: 'Steering Committee',
        email: 'a.lindgren@nordicsaas.se',
        phone: '+46 8 123 4567',
        insidedDate: '2026-05-01',
        status: 'active',
        inCockpit: true
      },
      {
        id: 'mem-5',
        name: 'Karl Soderberg',
        roleOrTitle: 'CEO & Founder',
        organization: 'Nordic SaaS Holdings',
        stream: 'Management',
        category: 'Executive Sponsor',
        email: 'k.soderberg@nordicsaas.se',
        phone: '+46 8 123 4568',
        insidedDate: '2026-05-01',
        status: 'active',
        inCockpit: true
      },
      {
        id: 'mem-6',
        name: 'Johan Hedlund',
        roleOrTitle: 'Chief Technology Officer',
        organization: 'Nordic SaaS Holdings',
        stream: 'Tech',
        category: 'Clean Team',
        email: 'j.hedlund@nordicsaas.se',
        phone: '+46 8 123 4569',
        insidedDate: '2026-06-10',
        status: 'active',
        inCockpit: false
      },
      {
        id: 'mem-7',
        name: 'Henrik Vane',
        roleOrTitle: 'Partner - Transaction Services',
        organization: 'KPMG Advisory',
        stream: 'Finance',
        category: 'Clean Team',
        email: 'hvane@kpmg.com',
        phone: '+44 20 7123 4567',
        insidedDate: '2026-06-20',
        status: 'active',
        inCockpit: false
      },
      {
        id: 'mem-8',
        name: 'Sarah Jenkins',
        roleOrTitle: 'Tech VDD Partner',
        organization: 'Thoughtworks Advisory',
        stream: 'Tech',
        category: 'External Advisor',
        email: 's.jenkins@thoughtworks.com',
        phone: '+44 20 7987 6543',
        insidedDate: '2026-07-01',
        status: 'active',
        inCockpit: false
      }
    ],
    sentUpdates: [
      {
        id: 'up-wk31',
        weekNumber: 31,
        date: '2026-08-01',
        headline: 'Diligence phase progressing on schedule; Legal & SPA warranty negotiation requires client review on liability caps.',
        overallStatus: 'amber',
        lines: [
          { id: 'ln-1', text: 'Confirmatory financial & tech diligence yielded strong results with recurring ARR verified at €24.2M (+3%).', workstreamId: 'ws-finance' },
          { id: 'ln-2', text: 'SPA negotiation in focus: seller introduced a €15M liability cap request.', workstreamId: 'ws-legal' },
          { id: 'ln-3', text: 'We advise introducing a W&I insurance structure to bridge the liability cap gap.' },
          { id: 'ln-4', text: 'Management presentation is scheduled for Friday 8 August.' }
        ],
        recipientCount: 6,
        sentBy: 'Elena Rostova (VP)',
        workstreamSnapshot: [
          { id: 'ws-legal', name: 'Legal & SPA', status: 'amber', commentary: 'Draft 2 of SPA distributed. Seller requested €15M liability cap...' },
          { id: 'ws-finance', name: 'Financial & Tax Due Diligence', status: 'green', commentary: 'QoE report confirms recurring ARR of €24.2M (+3% vs vendor model)...' }
        ],
        riskSnapshotCount: 3,
        milestonesSnapshot: [
          { title: 'Management Presentation & Red Flag Q&A', date: '2026-08-08', status: 'moved' },
          { title: 'Target SPA Signing Date', date: '2026-11-14', status: 'on_track' }
        ]
      },
      {
        id: 'up-wk30',
        weekNumber: 30,
        date: '2026-07-25',
        headline: 'Confirmatory diligence kickoff complete; financial Q&A underway.',
        overallStatus: 'green',
        lines: [
          { id: 'ln-5', text: 'VDR diligence launched; KPMG and Thoughtworks workstreams underway.' },
          { id: 'ln-6', text: 'Initial VDR data completeness stands at 92%.' },
          { id: 'ln-7', text: 'Legal report indicates clean title with minor trademark updates needed in EU.', workstreamId: 'ws-legal' }
        ],
        recipientCount: 6,
        sentBy: 'Elena Rostova (VP)',
        workstreamSnapshot: [
          { id: 'ws-legal', name: 'Legal & SPA', status: 'green', commentary: 'Legal VDD report finalized with zero fatal flaws...' },
          { id: 'ws-finance', name: 'Financial & Tax Due Diligence', status: 'green', commentary: 'Draft QoE delivered by KPMG...' }
        ],
        riskSnapshotCount: 2,
        milestonesSnapshot: [
          { title: 'Target SPA Signing Date', date: '2026-11-14', status: 'on_track' }
        ]
      }
    ],
    coachAuditLog: [
      {
        id: 'log-1',
        timestamp: '2026-08-01T18:15:00Z',
        userName: 'Astrid Lindgren (CFO)',
        userRole: 'client_exec',
        question: 'Why did Legal turn amber this week?',
        answer: 'Legal turned amber because Seller requested a €15M liability cap in Draft 2 of the SPA. The advisory team recommends pushing for a €5M cap combined with a W&I insurance policy to cover the gap.',
        citations: ['Workstream: Legal & SPA', 'Risk #2: Seller SPA Indemnity Cap Disagreements'],
        refused: false
      },
      {
        id: 'log-2',
        timestamp: '2026-08-01T18:22:00Z',
        userName: 'Astrid Lindgren (CFO)',
        userRole: 'client_exec',
        question: 'Will the seller lower their price if we push back on equity retention?',
        answer: 'The DealCockpit Coach cannot answer questions speculating on counterparty price concessions or future negotiations. Please use "Ask the Deal Team" to consult your advisory team directly.',
        citations: [],
        refused: true
      }
    ],
    escalatedQuestions: [
      {
        id: 'esc-1',
        timestamp: '2026-08-01T18:23:00Z',
        askedBy: 'Astrid Lindgren (CFO, Client Exec)',
        userRole: 'client_exec',
        question: 'Will the seller lower their price if we push back on equity retention?',
        status: 'pending'
      }
    ],
    accessLog: [
      {
        id: 'access-1',
        email: 'astrid.lindgren@nordiccorp.se',
        role: 'client_exec',
        dealIds: ['project-titan'],
        addedAt: '2026-08-01T14:30:00Z',
        addedBy: 'Elena Rostova (VP)'
      },
      {
        id: 'access-2',
        email: 'marcus.weiss@freshfields.com',
        role: 'deal_team',
        dealIds: ['project-titan', 'project-helios'],
        addedAt: '2026-07-25T10:15:00Z',
        addedBy: 'Elena Rostova (VP)'
      }
    ]
  },
  {
    id: 'project-helios',
    codeName: 'PROJECT HELIOS',
    clientName: 'Solaria Energy Group SA',
    advisorFirm: 'Klarheit & Partners M&A Advisory',
    type: 'sell_side',
    phaseSet: ['Preparation', 'Marketing', 'Diligence', 'Signing', 'Closing', 'Integration'],
    currentPhase: 'Marketing',
    overallStatus: 'green',
    headline: 'Process running smoothly; 14 NDAs signed and Teasers dispatched to top financial sponsors.',
    targetSigningDate: '2026-12-15',
    targetClosingDate: '2027-02-01',
    nextMilestone: {
      title: 'Management Presentation & Teaser Phase Deadline',
      date: '2026-08-18'
    },
    lastUpdated: '2026-07-31T15:30:00Z',
    branding: {
      logoText: 'KLARHEIT & PARTNERS',
      logoSubtext: 'M&A ADVISORY',
      primaryColor: '#064E3B',
      accentColor: '#10B981',
      customDomain: 'cockpit.solaria-mandate.com',
      coachEnabled: true
    },
    workstreams: [
      {
        id: 'ws-im',
        name: 'Information Memorandum (CIM)',
        status: 'green',
        owner: 'Klarheit Sell-Side Desk',
        commentary: '65-page CIM approved by Solaria Board. Distributed to 14 qualified bidders.',
        trend: 'stable',
        history: [
          { date: '2026-07-31', status: 'green', commentary: 'CIM approved and distributed.', updatedBy: 'Henrik Vane (Partner)' }
        ]
      },
      {
        id: 'ws-vdr',
        name: 'VDR & Vendor Due Diligence',
        status: 'green',
        owner: 'PwC Vendor Diligence',
        commentary: 'Financial & Environmental VDD reports uploaded to VDR. 98% documentation complete.',
        trend: 'improving',
        history: [
          { date: '2026-07-31', status: 'green', commentary: 'VDD reports uploaded to VDR.', updatedBy: 'Henrik Vane (Partner)' }
        ]
      },
      {
        id: 'ws-bidders',
        name: 'Bidder Interaction & Outreach',
        status: 'green',
        owner: 'Klarheit Partner Desk',
        commentary: '18 initial targets contacted; 14 NDAs signed, 4 under internal review.',
        trend: 'improving',
        history: [
          { date: '2026-07-31', status: 'green', commentary: '14 NDAs signed.', updatedBy: 'Henrik Vane (Partner)' }
        ]
      }
    ],
    risks: [
      {
        id: 'risk-h1',
        title: 'Regulatory Tariff Subsidies Review in Spain',
        severity: 'medium',
        trend: 'stable',
        mitigation: 'Vendor VDD includes independent legal opinion from Garrigues confirming grandfathered solar tariffs.',
        owner: 'Solaria Legal Counsel',
        isResolved: false,
        stake: ['price', 'dealbreaker'],
        scores: { value: 3, certainty: 3, timing: 2, postClose: 3, exposure: 3 },
        likelihood: 3
      }
    ],
    openPoints: [
      {
        id: 'oph-1',
        title: 'Approve final bidder list for Phase II invitation',
        owner: 'Solaria Board Executive Committee',
        neededByDate: '2026-08-15',
        isClosed: false
      }
    ],
    milestones: [
      {
        id: 'mh-1',
        title: 'Vendor VDD & Teaser Approval',
        date: '2026-07-10',
        status: 'done',
        criticalPath: true
      },
      {
        id: 'mh-2',
        title: 'CIM & Process Letter Distribution',
        date: '2026-07-28',
        status: 'done',
        criticalPath: true
      },
      {
        id: 'mh-3',
        title: 'First Round Indicative Bids Deadline',
        date: '2026-09-05',
        status: 'on_track',
        criticalPath: true
      },
      {
        id: 'mh-4',
        title: 'Phase II VDR Access for Shortlisted Bidders',
        date: '2026-09-20',
        status: 'on_track',
        criticalPath: true
      },
      {
        id: 'mh-5',
        title: 'Final SPA Signing',
        date: '2026-12-15',
        status: 'on_track',
        criticalPath: true
      }
    ],
    insidedMembers: [
      {
        id: 'mem-h1',
        name: 'Henrik Vane',
        roleOrTitle: 'Lead M&A Partner',
        organization: 'Klarheit & Partners',
        stream: 'M&A / Advisory',
        category: 'Core Team',
        email: 'h.vane@klarheit-partners.de',
        phone: '+49 69 9876 5400',
        insidedDate: '2026-06-01',
        status: 'active'
      },
      {
        id: 'mem-h2',
        name: 'Mateo Garcia',
        roleOrTitle: 'Chief Financial Officer',
        organization: 'Solaria Energy Group',
        stream: 'Finance',
        category: 'Executive Sponsor',
        email: 'm.garcia@solaria-energy.es',
        phone: '+34 91 123 4567',
        insidedDate: '2026-06-01',
        status: 'active'
      },
      {
        id: 'mem-h3',
        name: 'Lucia Fernandez',
        roleOrTitle: 'Corporate Counsel',
        organization: 'Garrigues Abogados',
        stream: 'Legal',
        category: 'External Advisor',
        email: 'l.fernandez@garrigues.com',
        phone: '+34 91 987 6543',
        insidedDate: '2026-06-15',
        status: 'active'
      }
    ],
    sentUpdates: [
      {
        id: 'up-h30',
        weekNumber: 30,
        date: '2026-07-31',
        headline: 'Process running smoothly; 14 NDAs signed and Teasers dispatched to top financial sponsors.',
        overallStatus: 'green',
        lines: [
          { id: 'ln-8', text: 'Project Helios outreach launched successfully with 14 signed NDAs across Tier-1 infra funds.' },
          { id: 'ln-9', text: 'Vendor VDD reports are complete.' }
        ],
        recipientCount: 4,
        sentBy: 'Henrik Vane (Partner)',
        workstreamSnapshot: [],
        riskSnapshotCount: 1,
        milestonesSnapshot: []
      }
    ],
    coachAuditLog: [],
    escalatedQuestions: [],
    accessLog: []
  }
];

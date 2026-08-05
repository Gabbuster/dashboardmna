import React, { useState, useEffect, useMemo } from 'react';
import { Deal, Role, Workstream, Risk, OpenPoint, Milestone, WeeklyUpdatePublishPayload, BrandingConfig, InsidedMember, CompanyFinancials, AccessLogEntry } from './types';
import { DEFAULT_TAB, isValidTab, tabById } from './navigation';
import { Navbar } from './components/Navbar';
import { DealHeader } from './components/DealHeader';
import { DealHomeView } from './components/DealHomeView';
import { TargetDataView } from './components/TargetDataView';
import { WorkstreamsView } from './components/WorkstreamsView';
import { RisksAndOpenPointsView } from './components/RisksAndOpenPointsView';
import { TimelineView } from './components/TimelineView';
import { InsidedMembersView } from './components/InsidedMembersView';
import { KeyDocumentsView } from './components/KeyDocumentsView';
import { WeeklyUpdatesView } from './components/WeeklyUpdatesView';
import { AccessLogView } from './components/AccessLogView';
import { WeeklyUpdateModal } from './components/WeeklyUpdateModal';
import { DealCoachDrawer } from './components/DealCoachDrawer';
import { DealSetupWizardModal } from './components/DealSetupWizardModal';
import { BrandingSettingsModal } from './components/BrandingSettingsModal';
import { LoginView } from './components/LoginView';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return (localStorage.getItem('deal_cockpit_theme') as 'light' | 'dark') || 'light';
    } catch {
      return 'light';
    }
  });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [userEmail, setUserEmail] = useState<string>('');
  const [userPassword, setUserPassword] = useState<string>('test');
  const [isBooting, setIsBooting] = useState<boolean>(true);
  // Deal data is served by the API, already filtered to this user's grants, so
  // a browser only ever holds what it is entitled to. `null` means not fetched
  // yet — distinct from a user who was granted nothing.
  const [deals, setDeals] = useState<Deal[] | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Restore an existing session on reload rather than re-prompting. The cookie
  // is httpOnly, so only the server can answer who this is.
  useEffect(() => {
    fetch('/api/me')
      .then(r => (r.ok ? r.json() : null))
      .then(user => {
        if (user) {
          setCurrentRole(user.role);
          setUserEmail(user.email);
          setIsAuthenticated(true);
        }
      })
      .catch(() => {})
      .finally(() => setIsBooting(false));
  }, []);

  // Deals are behind the session, so this only runs once authenticated.
  useEffect(() => {
    if (!isAuthenticated) return;
    fetch('/api/deals')
      .then(r => (r.ok ? r.json() : []))
      .then(setDeals)
      .catch(() => setDeals([]));
  }, [isAuthenticated]);

  // The `.dark` class belongs on <html>, not on a nested wrapper: the body
  // background, the `dark:` variants and anything portalled outside the app
  // tree all resolve against the document root.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme(prev => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('deal_cockpit_theme', next);
      } catch {}
      return next;
    });
  };
  const [currentDealId, setCurrentDealId] = useState<string>('project-titan');
  const [currentRole, setCurrentRole] = useState<Role>('client_exec');

  // Tab state is mirrored into location.hash so the browser Back button and
  // shared/bookmarked links both work. Without this, Back exits the app
  // entirely and every tab shares one URL.
  const [activeTab, setActiveTab] = useState<string>(() => {
    const fromHash = window.location.hash.replace(/^#\/?/, '');
    return isValidTab(fromHash) ? fromHash : DEFAULT_TAB;
  });

  useEffect(() => {
    const syncFromHash = () => {
      const fromHash = window.location.hash.replace(/^#\/?/, '');
      setActiveTab(isValidTab(fromHash) ? fromHash : DEFAULT_TAB);
    };
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  useEffect(() => {
    if (window.location.hash.replace(/^#\/?/, '') !== activeTab) {
      window.location.hash = `/${activeTab}`;
    }
  }, [activeTab]);

  // Modals & Drawers state
  const [isCoachOpen, setIsCoachOpen] = useState(false);
  const [coachInitialPrompt, setCoachInitialPrompt] = useState<string | undefined>(undefined);
  const [showWeeklyUpdateModal, setShowWeeklyUpdateModal] = useState(false);
  const [showSetupWizard, setShowSetupWizard] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Every deal in `deals` is one the server already cleared, so there is no
  // client-side authorization list left to keep in sync.
  useEffect(() => {
    if (deals && deals.length > 0 && !deals.some(d => d.id === currentDealId)) {
      setCurrentDealId(deals[0].id);
    }
  }, [deals]);

  // The single funnel every mutation below goes through, so persistence is one
  // call in one place rather than an endpoint per entity.
  const updateCurrentDeal = (updater: (prev: Deal) => Deal) => {
    if (!currentDeal) return;
    const next = updater(currentDeal);
    setDeals(prevDeals => (prevDeals ?? []).map(d => (d.id === next.id ? next : d)));

    fetch(`/api/deals/${next.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(next)
    })
      .then(r => setSaveError(r.ok ? null : 'Change not saved — you may not have edit rights on this deal.'))
      // Silence here would look identical to a successful save.
      .catch(() => setSaveError('Change not saved — the cockpit server is unreachable.'));
  };

  // Handlers for workstream edits
  const handleUpdateWorkstream = (updatedWs: Workstream) => {
    updateCurrentDeal(deal => ({
      ...deal,
      workstreams: deal.workstreams.map(w => (w.id === updatedWs.id ? updatedWs : w)),
      lastUpdated: new Date().toISOString()
    }));
  };

  const handleAddWorkstream = (newWs: Workstream) => {
    updateCurrentDeal(deal => ({
      ...deal,
      workstreams: [...deal.workstreams, newWs],
      lastUpdated: new Date().toISOString()
    }));
  };

  const handleDeleteWorkstream = (wsId: string) => {
    updateCurrentDeal(deal => ({
      ...deal,
      workstreams: deal.workstreams.filter(w => w.id !== wsId),
      lastUpdated: new Date().toISOString()
    }));
  };

  // Handlers for risks & open points
  const handleAddRisk = (newRisk: Risk) => {
    updateCurrentDeal(deal => ({
      ...deal,
      risks: [newRisk, ...deal.risks],
      lastUpdated: new Date().toISOString()
    }));
  };

  const handleResolveRisk = (riskId: string) => {
    updateCurrentDeal(deal => ({
      ...deal,
      risks: deal.risks.map(r => r.id === riskId ? { ...r, isResolved: true, resolvedDate: new Date().toISOString().split('T')[0] } : r),
      lastUpdated: new Date().toISOString()
    }));
  };

  const handleUpdateRiskAssessment = (riskId: string, severity: Risk['severity'], scores?: Risk['scores'], likelihood?: Risk['likelihood']) => {
    updateCurrentDeal(deal => ({
      ...deal,
      risks: deal.risks.map(r => r.id === riskId ? { ...r, severity, scores, likelihood } : r),
      lastUpdated: new Date().toISOString()
    }));
  };

  const handleCloseOpenPoint = (opId: string) => {
    updateCurrentDeal(deal => ({
      ...deal,
      openPoints: deal.openPoints.map(p => p.id === opId ? { ...p, isClosed: true, closedDate: new Date().toISOString().split('T')[0] } : p),
      lastUpdated: new Date().toISOString()
    }));
  };

  const handleAddOpenPoint = (newPoint: OpenPoint) => {
    updateCurrentDeal(deal => ({
      ...deal,
      openPoints: [newPoint, ...deal.openPoints],
      lastUpdated: new Date().toISOString()
    }));
  };

  // Handlers for milestones. Add/edit/delete all funnel through one setter;
  // kept sorted by date so the timeline strip renders in chronological order.
  const handleSetMilestones = (next: Milestone[]) => {
    updateCurrentDeal(deal => ({
      ...deal,
      milestones: [...next].sort((a, b) => a.date.localeCompare(b.date)),
      lastUpdated: new Date().toISOString()
    }));
  };

  // The weekly update composer is the one place the deal team edits
  // workstreams, risks, open points and milestone dates together, so
  // publishing applies all of it in a single deal update rather than one PUT
  // per section (which would otherwise race against itself).
  const handlePublishWeeklyUpdate = (payload: WeeklyUpdatePublishPayload) => {
    const { update, workstreamStatusChanges, newRisks, resolvedRiskIds, newOpenPoints, closedOpenPointIds, milestoneDateChanges, riskAssessmentUpdates } = payload;
    const today = new Date().toISOString().split('T')[0];

    updateCurrentDeal(deal => {
      const commentaryByWorkstream = new Map(
        update.lines.filter(l => l.workstreamId).map(l => [l.workstreamId as string, l.text])
      );
      const statusByWorkstream = new Map(workstreamStatusChanges.map(c => [c.id, c.status]));

      const workstreams = deal.workstreams.map(w => {
        const status = statusByWorkstream.get(w.id) ?? w.status;
        const commentary = commentaryByWorkstream.get(w.id) ?? w.commentary;
        if (status === w.status && commentary === w.commentary) return w;
        return {
          ...w,
          status,
          commentary,
          history: [{ date: today, status, commentary, updatedBy: update.sentBy }, ...w.history]
        };
      });

      const dateChangeByMilestone = new Map(milestoneDateChanges.map(c => [c.id, c]));
      const milestones = deal.milestones.map(m => {
        const change = dateChangeByMilestone.get(m.id);
        if (!change) return m;
        return {
          ...m,
          date: change.date,
          originalDate: m.originalDate || m.date,
          status: 'moved' as const,
          dateChanges: [{ from: m.date, to: change.date, reason: change.reason, date: today }, ...(m.dateChanges || [])]
        };
      });

      const assessmentById = new Map(riskAssessmentUpdates.map(a => [a.id, a]));
      const risks = [
        ...newRisks,
        ...deal.risks.map(r => {
          const resolved = resolvedRiskIds.includes(r.id) ? { isResolved: true, resolvedDate: today } : {};
          const assessment = assessmentById.get(r.id);
          const reassessed = assessment
            ? { severity: assessment.severity, scores: assessment.scores, likelihood: assessment.likelihood }
            : {};
          return { ...r, ...reassessed, ...resolved };
        })
      ];

      const openPoints = [
        ...newOpenPoints,
        ...deal.openPoints.map(p => closedOpenPointIds.includes(p.id) ? { ...p, isClosed: true, closedDate: today } : p)
      ];

      return {
        ...deal,
        workstreams,
        milestones,
        risks,
        openPoints,
        sentUpdates: [update, ...deal.sentUpdates],
        headline: update.headline,
        overallStatus: update.overallStatus,
        lastUpdated: new Date().toISOString()
      };
    });
  };

  // Handlers for Branding
  const handleUpdateBranding = (updatedBranding: BrandingConfig) => {
    updateCurrentDeal(deal => ({
      ...deal,
      branding: updatedBranding
    }));
  };

  // Handlers for Company Financials
  const handleUpdateFinancials = (updatedFinancials: CompanyFinancials) => {
    updateCurrentDeal(deal => ({
      ...deal,
      companyFinancials: updatedFinancials,
      lastUpdated: new Date().toISOString()
    }));
  };

  // Handler for the mandate lifecycle phases
  const handleUpdatePhases = (phaseSet: string[], currentPhase: string) => {
    updateCurrentDeal(deal => ({
      ...deal,
      phaseSet,
      currentPhase,
      lastUpdated: new Date().toISOString()
    }));
  };

  // Handlers for Key Documents
  const handleUpdateKeyDocuments = (updatedDocs: any[]) => {
    updateCurrentDeal(deal => ({
      ...deal,
      keyDocuments: updatedDocs,
      lastUpdated: new Date().toISOString()
    }));
  };

  // Handlers for Insided Members
  const handleAddInsidedMember = (newMember: InsidedMember) => {
    updateCurrentDeal(deal => ({
      ...deal,
      insidedMembers: [newMember, ...(deal.insidedMembers || [])],
      lastUpdated: new Date().toISOString()
    }));
  };

  const handleUpdateInsidedMember = (updatedMember: InsidedMember) => {
    updateCurrentDeal(deal => ({
      ...deal,
      insidedMembers: (deal.insidedMembers || []).map(m => m.id === updatedMember.id ? updatedMember : m),
      lastUpdated: new Date().toISOString()
    }));
  };

  const handleRemoveInsidedMember = (memberId: string) => {
    updateCurrentDeal(deal => ({
      ...deal,
      insidedMembers: (deal.insidedMembers || []).filter(m => m.id !== memberId),
      lastUpdated: new Date().toISOString()
    }));
  };

  // Handler for access log
  const handleAddAccessLogEntry = (entry: AccessLogEntry) => {
    updateCurrentDeal(deal => ({
      ...deal,
      accessLog: [entry, ...deal.accessLog],
      lastUpdated: new Date().toISOString()
    }));
  };

  const handleUpdateAccessLogEntry = (entry: AccessLogEntry) => {
    updateCurrentDeal(deal => ({
      ...deal,
      accessLog: deal.accessLog.map(e => (e.id === entry.id ? entry : e)),
      lastUpdated: new Date().toISOString()
    }));
  };

  const handleDeleteAccessLogEntry = (entryId: string) => {
    updateCurrentDeal(deal => ({
      ...deal,
      accessLog: deal.accessLog.filter(e => e.id !== entryId),
      lastUpdated: new Date().toISOString()
    }));
  };

  // Handler for question escalation
  const handleEscalateQuestion = (questionText: string) => {
    updateCurrentDeal(deal => ({
      ...deal,
      escalatedQuestions: [
        {
          id: `esc-${Date.now()}`,
          timestamp: new Date().toISOString(),
          askedBy: `${currentRole === 'client_exec' ? 'Client Executive' : 'User'}`,
          userRole: currentRole,
          question: questionText,
          status: 'pending'
        },
        ...deal.escalatedQuestions
      ]
    }));
  };

  // Coach Opener helper
  const handleOpenCoachWithPrompt = (prompt?: string) => {
    setCoachInitialPrompt(prompt);
    setIsCoachOpen(true);
  };

  // The server has already validated these and set the session cookie; the
  // deal list and the authorized ids follow from the effects above.
  const handleLoginSuccess = (role: Role, email: string) => {
    setCurrentRole(role);
    setUserEmail(email);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    fetch('/api/logout', { method: 'POST' }).catch(() => {});
    setIsAuthenticated(false);
    setUserEmail('');
    setDeals([]); // do not leave another user's deals in memory
  };

  const handleChangePassword = (newPassword: string) => {
    setUserPassword(newPassword);
  };

  // Showing the login form before /api/me answers would flash it at users who
  // already have a valid session.
  if (isBooting || (isAuthenticated && deals === null)) {
    return (
      <div className="min-h-dvh bg-chrome flex items-center justify-center text-on-chrome-muted text-sm">
        Loading cockpit…
      </div>
    );
  }

  if (!isAuthenticated || deals === null) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  // Authenticated but granted nothing. Previously impossible — everyone saw
  // every deal — so this state needs saying out loud rather than hanging.
  if (deals.length === 0) {
    return (
      <div className="min-h-dvh bg-chrome flex flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-on-chrome text-sm max-w-sm">
          You do not have access to any deal yet. Ask the deal team to add{' '}
          <strong className="font-semibold">{userEmail}</strong> to the access log.
        </p>
        <button
          onClick={handleLogout}
          className="text-on-chrome-muted text-xs underline min-h-11 cursor-pointer"
        >
          Sign out
        </button>
      </div>
    );
  }

  // Declared after the guards above so it is a Deal, never undefined.
  const currentDeal = deals.find(d => d.id === currentDealId) ?? deals[0];

  return (
    <div className="min-h-dvh bg-canvas text-ink flex flex-col">
      {saveError && (
        <div role="alert" className="bg-crit text-on-crit text-sm px-4 py-2.5 text-center">
          {saveError}
        </div>
      )}

      {/* Keyboard users can jump the header's ~15 controls in one Tab. */}
      <a href="#main" className="skip-link">
        Skip to main content
      </a>

      {/* 1. Header & Navigation Navbar */}
      <Navbar
        currentRole={currentRole}
        deals={deals}
        currentDeal={currentDeal}
        onSelectDeal={setCurrentDealId}
        onOpenWeeklyUpdate={() => setShowWeeklyUpdateModal(true)}
        onOpenSetupWizard={() => setShowSetupWizard(true)}
        onOpenSettings={() => setShowSettings(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        userEmail={userEmail}
        userPassword={userPassword}
        onLogout={handleLogout}
        onChangePassword={handleChangePassword}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* 2. Persistent deal context — carries the page <h1> */}
      <DealHeader deal={currentDeal} activeTab={activeTab} />

      {/* 3. Main View Container */}
      <main
        id="main"
        tabIndex={-1}
        aria-label={tabById(activeTab).longLabel}
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6"
      >

        {activeTab === 'home' && (
          <DealHomeView
            deal={currentDeal}
            currentRole={currentRole}
            onNavigateTab={setActiveTab}
            onOpenCoach={handleOpenCoachWithPrompt}
            onOpenWeeklyUpdate={() => setShowWeeklyUpdateModal(true)}
            onCloseOpenPoint={handleCloseOpenPoint}
            onUpdateKeyDocuments={handleUpdateKeyDocuments}
            onUpdatePhases={handleUpdatePhases}
          />
        )}

        {activeTab === 'target' && (
          <TargetDataView
            deal={currentDeal}
            currentRole={currentRole}
            onSaveFinancials={handleUpdateFinancials}
          />
        )}

        {activeTab === 'workstreams' && (
          <WorkstreamsView
            deal={currentDeal}
            currentRole={currentRole}
            onUpdateWorkstream={handleUpdateWorkstream}
            onAddWorkstream={handleAddWorkstream}
            onDeleteWorkstream={handleDeleteWorkstream}
            onOpenCoach={handleOpenCoachWithPrompt}
          />
        )}

        {activeTab === 'risks' && (
          <RisksAndOpenPointsView
            deal={currentDeal}
            currentRole={currentRole}
            onAddRisk={handleAddRisk}
            onAddOpenPoint={handleAddOpenPoint}
            onResolveRisk={handleResolveRisk}
            onCloseOpenPoint={handleCloseOpenPoint}
            onUpdateRiskAssessment={handleUpdateRiskAssessment}
            onOpenCoach={handleOpenCoachWithPrompt}
          />
        )}

        {activeTab === 'timeline' && (
          <TimelineView
            deal={currentDeal}
            currentRole={currentRole}
            onSetMilestones={handleSetMilestones}
            onOpenCoach={handleOpenCoachWithPrompt}
          />
        )}

        {activeTab === 'updates' && (
          <WeeklyUpdatesView
            deal={currentDeal}
            currentRole={currentRole}
            onOpenWeeklyUpdate={() => setShowWeeklyUpdateModal(true)}
          />
        )}

        {/* 6. Insided Members & Stream Roster Tab */}
        {activeTab === 'insiders' && (
          <InsidedMembersView
            deal={currentDeal}
            currentRole={currentRole}
            onAddMember={handleAddInsidedMember}
            onUpdateMember={handleUpdateInsidedMember}
            onRemoveMember={handleRemoveInsidedMember}
            onOpenCoach={handleOpenCoachWithPrompt}
          />
        )}

        {/* 7. Key Deal Documents Tab */}
        {activeTab === 'documents' && (
          <KeyDocumentsView
            deal={currentDeal}
            currentRole={currentRole}
            onUpdateKeyDocuments={handleUpdateKeyDocuments}
          />
        )}

        {/* 8. Access Log Tab (firm_admin & deal_team) */}
        {activeTab === 'access' && (currentRole === 'firm_admin' || currentRole === 'deal_team') && (
          <AccessLogView
            deal={currentDeal}
            deals={deals}
            currentRole={currentRole}
            onAddAccessLogEntry={handleAddAccessLogEntry}
            onUpdateAccessLogEntry={handleUpdateAccessLogEntry}
            onDeleteAccessLogEntry={handleDeleteAccessLogEntry}
          />
        )}
      </main>

      {/* Footer — chrome tokens, so it stays navy in both themes rather than
          inverting to a white slab in dark mode. */}
      <footer className="bg-chrome text-on-chrome-muted border-t border-chrome-line py-5 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <div>
            <strong className="font-semibold text-on-chrome">{currentDeal.advisorFirm}</strong>
            <span aria-hidden="true"> • </span>
            Powered by DealCockpit v1
          </div>
          <div>Strict per-deal data isolation • EU Resident Grounding • SOC 2 Ready</div>
        </div>
      </footer>

      {/* Drawers & Modals */}
      <DealCoachDrawer
        deal={currentDeal}
        userRole={currentRole}
        isOpen={isCoachOpen}
        onClose={() => setIsCoachOpen(false)}
        initialPrompt={coachInitialPrompt}
        activeTab={activeTab}
        onEscalateQuestion={handleEscalateQuestion}
        userEmail={userEmail}
      />

      {showWeeklyUpdateModal && (
        <WeeklyUpdateModal
          deal={currentDeal}
          currentRole={currentRole}
          onClose={() => setShowWeeklyUpdateModal(false)}
          onPublish={handlePublishWeeklyUpdate}
        />
      )}

      {showSetupWizard && (
        <DealSetupWizardModal
          onClose={() => setShowSetupWizard(false)}
          onCreateDeal={(newDeal) => {
            fetch('/api/deals', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(newDeal)
            })
              .then(r => {
                if (!r.ok) return setSaveError('Mandate not created — a firm admin is required.');
                setDeals(prev => [newDeal, ...(prev ?? [])]);
                setCurrentDealId(newDeal.id);
              })
              .catch(() => setSaveError('Mandate not created — the cockpit server is unreachable.'));
          }}
        />
      )}

      {showSettings && (
        <BrandingSettingsModal
          deal={currentDeal}
          onClose={() => setShowSettings(false)}
          onUpdateBranding={handleUpdateBranding}
        />
      )}
    </div>
  );
}

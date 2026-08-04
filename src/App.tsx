import React, { useState, useEffect, useMemo } from 'react';
import { Deal, Role, Workstream, Risk, OpenPoint, Milestone, WeeklyUpdate, BrandingConfig, InsidedMember, CompanyFinancials, AccessLogEntry } from './types';
import { INITIAL_DEALS } from './data/initialDeals';
import { DEFAULT_TAB, isValidTab, tabById } from './navigation';
import { Navbar } from './components/Navbar';
import { DealHeader } from './components/DealHeader';
import { DealHomeView } from './components/DealHomeView';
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
  const [userAuthorizedDealIds, setUserAuthorizedDealIds] = useState<string[]>([]);
  const [deals, setDeals] = useState<Deal[]>(INITIAL_DEALS);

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

  const currentDeal = deals.find(d => d.id === currentDealId) || deals[0];

  // Build authorized users map from all deals' access logs
  const authorizedUsers = useMemo(() => {
    const map = new Map<string, Role>();
    deals.forEach(deal => {
      deal.accessLog.forEach(entry => {
        map.set(entry.email.toLowerCase(), entry.role);
      });
    });
    return map;
  }, [deals]);

  // Helper to update current deal state
  const updateCurrentDeal = (updater: (prev: Deal) => Deal) => {
    setDeals(prevDeals =>
      prevDeals.map(d => (d.id === currentDeal.id ? updater(d) : d))
    );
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

  // Handlers for milestones
  const handleUpdateMilestone = (updatedM: Milestone) => {
    updateCurrentDeal(deal => ({
      ...deal,
      milestones: deal.milestones.map(m => m.id === updatedM.id ? updatedM : m),
      lastUpdated: new Date().toISOString()
    }));
  };

  // Handlers for Weekly Updates
  const handleSendWeeklyUpdate = (update: WeeklyUpdate) => {
    updateCurrentDeal(deal => ({
      ...deal,
      sentUpdates: [update, ...deal.sentUpdates],
      headline: update.headline,
      overallStatus: update.overallStatus,
      lastUpdated: new Date().toISOString()
    }));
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

  const handleLoginSuccess = (role: Role, email: string, password: string = 'test') => {
    // Find all deals this user has access to
    const userDealIds: string[] = [];
    deals.forEach(deal => {
      const entry = deal.accessLog.find(e => e.email.toLowerCase() === email.toLowerCase());
      if (entry) {
        userDealIds.push(...entry.dealIds);
      }
    });

    const uniqueDealIds = Array.from(new Set(userDealIds));
    const firstDeal = uniqueDealIds.length > 0 ? uniqueDealIds[0] : deals[0].id;

    setCurrentRole(role);
    setUserEmail(email);
    setUserPassword(password);
    setUserAuthorizedDealIds(uniqueDealIds);
    setCurrentDealId(firstDeal);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUserEmail('');
    setUserPassword('test');
    setUserAuthorizedDealIds([]);
  };

  const handleChangePassword = (newPassword: string) => {
    setUserPassword(newPassword);
  };

  if (!isAuthenticated) {
    return <LoginView onLoginSuccess={handleLoginSuccess} authorizedUsers={authorizedUsers} />;
  }

  return (
    <div className="min-h-dvh bg-canvas text-ink flex flex-col">
      {/* Keyboard users can jump the header's ~15 controls in one Tab. */}
      <a href="#main" className="skip-link">
        Skip to main content
      </a>

      {/* 1. Header & Navigation Navbar */}
      <Navbar
        currentRole={currentRole}
        deals={deals}
        authorizedDealIds={userAuthorizedDealIds}
        currentDeal={currentDeal}
        onSelectDeal={setCurrentDealId}
        onOpenCoach={() => handleOpenCoachWithPrompt()}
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
            onSaveFinancials={handleUpdateFinancials}
            onCloseOpenPoint={handleCloseOpenPoint}
            onUpdateKeyDocuments={handleUpdateKeyDocuments}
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
            onOpenCoach={handleOpenCoachWithPrompt}
          />
        )}

        {activeTab === 'timeline' && (
          <TimelineView
            deal={currentDeal}
            currentRole={currentRole}
            onUpdateMilestone={handleUpdateMilestone}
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
          onSendUpdate={handleSendWeeklyUpdate}
        />
      )}

      {showSetupWizard && (
        <DealSetupWizardModal
          onClose={() => setShowSetupWizard(false)}
          onCreateDeal={(newDeal) => {
            setDeals(prev => [newDeal, ...prev]);
            setCurrentDealId(newDeal.id);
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

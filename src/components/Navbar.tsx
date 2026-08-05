import React from 'react';
import { Role, Deal } from '../types';
import {
  Sparkles,
  Clock,
  Settings,
  ChevronDown,
  Plus,
  LogOut,
  Sun,
  Moon,
} from 'lucide-react';
import { TABS } from '../navigation';
import { Button, IconButton } from './ui/primitives';
import { ProfileMenu } from './ProfileMenu';

interface NavbarProps {
  currentRole: Role;
  deals: Deal[];
  authorizedDealIds?: string[];
  currentDeal: Deal;
  onSelectDeal: (dealId: string) => void;
  onOpenCoach: () => void;
  onOpenWeeklyUpdate: () => void;
  onOpenSetupWizard: () => void;
  onOpenSettings: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userEmail?: string;
  userPassword?: string;
  onLogout?: () => void;
  onChangePassword?: (newPassword: string) => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
}

const ROLE_LABELS: Record<Role, string> = {
  client_exec: 'Exec View',
  deal_team: 'Deal Team',
  firm_admin: 'Firm Admin',
  guest_viewer: 'Guest',
};

/** Compact select styled for the dark chrome bar. */
const ChromeSelect: React.FC<
  React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; id: string }
> = ({ label, id, className = '', children, ...rest }) => (
  <div className="relative min-w-0">
    {/* Every control needs a programmatic label. These were unlabelled selects
        relying on `title`, which most screen readers do not announce. */}
    <label htmlFor={id} className="sr-only">
      {label}
    </label>
    <select
      id={id}
      className={`w-full appearance-none truncate bg-chrome-raised text-on-chrome text-xs font-semibold rounded-lg pl-2.5 pr-7 min-h-11 sm:min-h-8 border border-chrome-line hover:border-line-strong cursor-pointer transition-colors duration-200 ${className}`}
      {...rest}
    >
      {children}
    </select>
    <ChevronDown
      className="w-3.5 h-3.5 text-on-chrome-muted absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none"
      aria-hidden="true"
    />
  </div>
);

/**
 * Application chrome: brand, deal/role switchers, global actions, and the
 * primary tab rail.
 *
 * The seven tabs used to be seven hand-written buttons repeating the same
 * active/inactive class strings; they now render from the shared TABS
 * definition and carry icons plus `aria-current`, so the active section is
 * conveyed by more than the underline colour.
 */
export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  deals,
  authorizedDealIds = [],
  currentDeal,
  onSelectDeal,
  onOpenCoach,
  onOpenWeeklyUpdate,
  onOpenSetupWizard,
  onOpenSettings,
  activeTab,
  setActiveTab,
  userEmail,
  userPassword = 'test',
  onLogout,
  onChangePassword,
  theme = 'light',
  onToggleTheme,
}) => {
  const isDealTeam = currentRole === 'deal_team' || currentRole === 'firm_admin';

  return (
    <header className="sticky top-0 z-40 bg-chrome text-on-chrome border-b border-chrome-line">
      {/* ---- Row 1: identity, context switchers, account ----
           Wraps rather than clipping: at 375px the icon actions plus two
           selects need more than one line, and keeping them on a fixed-height
           row pushed ~80px of chrome off the right edge. The switcher group
           drops to its own full-width line below `lg`. */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2 lg:py-0 lg:h-14">
          <div className="flex items-center gap-2 min-w-0">
            <div className="shrink-0">
              <p className="hidden md:block text-2xs font-semibold uppercase tracking-wide text-on-chrome-muted">
                {currentDeal.advisorFirm}
              </p>
              <p className="text-sm font-semibold tracking-tight text-on-chrome flex items-center gap-1.5">
                DealCockpit
                <span className="hidden sm:inline-block text-2xs font-medium text-on-chrome-muted border border-chrome-line rounded px-1.5 py-px">
                  Pilot
                </span>
              </p>
            </div>
          </div>

          {/* Deal selector */}
          <div className="flex items-center gap-2 w-full order-last lg:order-none lg:w-auto lg:ml-1">
            <span className="h-6 w-px bg-chrome-line hidden lg:block" aria-hidden="true" />

            <ChromeSelect
              id="deal-switcher"
              label="Active deal"
              value={currentDeal.id}
              onChange={(e) => onSelectDeal(e.target.value)}
              className="flex-1 lg:flex-none lg:w-64"
            >
              {deals
                .filter(d => authorizedDealIds.length === 0 || authorizedDealIds.includes(d.id))
                .map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.codeName} (
                    {d.type === 'buy_side'
                      ? 'Buy'
                      : d.type === 'sell_side'
                        ? 'Sell'
                        : 'Carve-Out'}
                    )
                  </option>
                ))}
            </ChromeSelect>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0 ml-auto">
            {isDealTeam && (
              <Button
                variant="primary"
                size="sm"
                onClick={onOpenWeeklyUpdate}
                id="btn-weekly-update-ritual"
                className="hidden xl:inline-flex"
                title="Update workstreams, risks, decisions and the timeline in one place"
              >
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                Weekly Update
              </Button>
            )}

            {onToggleTheme && (
              <IconButton
                label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                tone="chrome"
                onClick={onToggleTheme}
                id="btn-toggle-theme"
                aria-pressed={theme === 'dark'}
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </IconButton>
            )}

            {currentRole === 'firm_admin' && (
              <IconButton
                label="White-label & Deal Coach settings"
                tone="chrome"
                onClick={onOpenSettings}
                id="btn-open-settings"
              >
                <Settings className="w-4 h-4" />
              </IconButton>
            )}

            {isDealTeam && (
              <IconButton
                label="New deal setup wizard"
                tone="chrome"
                onClick={onOpenSetupWizard}
                id="btn-new-deal-wizard"
              >
                <Plus className="w-4 h-4" />
              </IconButton>
            )}

            {onLogout && userEmail && onChangePassword && (
              <div className="flex items-center gap-1.5 border-l border-chrome-line pl-1.5 ml-0.5">
                <ProfileMenu
                  userEmail={userEmail}
                  storedPassword={userPassword}
                  onLogout={onLogout}
                  onChangePassword={onChangePassword}
                />
                {/* Mobile fallback logout button */}
                <IconButton
                  label="Sign out of DealCockpit"
                  tone="chrome"
                  onClick={onLogout}
                  className="lg:hidden"
                >
                  <LogOut className="w-4 h-4" />
                </IconButton>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ---- Row 2: primary sections ---- */}
      <nav aria-label="Deal sections" className="border-t border-chrome-line">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <ul className="flex items-center gap-1 sm:gap-2 scroll-rail">
            {TABS.filter(tab => tab.id !== 'access' || currentRole === 'firm_admin' || currentRole === 'deal_team').map(({ id, label, longLabel }) => {
              const isActive = activeTab === id;
              return (
                <li key={id} className="shrink-0">
                  <button
                    id={`nav-tab-${id}`}
                    onClick={() => setActiveTab(id)}
                    aria-current={isActive ? 'page' : undefined}
                    title={longLabel}
                    className={`px-2.5 py-3 border-b-2 whitespace-nowrap text-sm transition-colors duration-200 cursor-pointer ${
                      isActive
                        ? 'border-brand text-on-chrome font-semibold'
                        : 'border-transparent text-on-chrome-muted hover:text-on-chrome font-medium'
                    }`}
                  >
                    {label}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Floating Deal Coach launcher */}
      {currentDeal.branding.coachEnabled && (
        <button
          onClick={onOpenCoach}
          id="btn-ask-deal-coach"
          className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 flex items-center gap-2 bg-chrome hover:bg-chrome-raised text-on-chrome font-semibold text-sm pl-4 pr-5 min-h-12 rounded-full shadow-lg border border-brand-border transition-colors duration-200 cursor-pointer"
        >
          {/* The pinging halo that used to sit here was decorative motion on an
              infinite loop — that treatment is reserved for loading feedback. */}
          <Sparkles className="w-4 h-4 text-brand-ink" aria-hidden="true" />
          Ask AI IB
        </button>
      )}
    </header>
  );
};

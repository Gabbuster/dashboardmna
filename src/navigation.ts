import {
  LayoutDashboard,
  Layers,
  AlertTriangle,
  CalendarClock,
  Send,
  FileText,
  UserCheck,
  type LucideIcon,
} from 'lucide-react';

/**
 * The single source of truth for the cockpit's top-level sections.
 *
 * Previously each tab was a hand-written <button> in Navbar with its own copy
 * of the active/inactive class strings — seven near-identical blocks that had
 * to be edited in lockstep. Declaring them here keeps the nav, the routing and
 * the document title in agreement.
 */
export interface TabDef {
  id: string;
  label: string;
  /** Used in the page header and document title, where room allows. */
  longLabel: string;
  icon: LucideIcon;
}

export const TABS: readonly TabDef[] = [
  { id: 'home', label: 'Overview', longLabel: 'Deal Overview', icon: LayoutDashboard },
  { id: 'workstreams', label: 'Workstreams', longLabel: 'Workstreams', icon: Layers },
  { id: 'risks', label: 'Risks', longLabel: 'Risks & Open Points', icon: AlertTriangle },
  { id: 'timeline', label: 'Timeline', longLabel: 'Timeline & Milestones', icon: CalendarClock },
  { id: 'updates', label: 'Updates', longLabel: 'Weekly Updates', icon: Send },
  { id: 'documents', label: 'Key Docs', longLabel: 'Key Deal Documents', icon: FileText },
  { id: 'insiders', label: 'Insiders', longLabel: 'Insided Members', icon: UserCheck },
] as const;

export const DEFAULT_TAB = TABS[0].id;

export const isValidTab = (id: string): boolean => TABS.some((t) => t.id === id);

export const tabById = (id: string): TabDef =>
  TABS.find((t) => t.id === id) ?? TABS[0];

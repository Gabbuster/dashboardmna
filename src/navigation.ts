import { type LucideIcon } from 'lucide-react';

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
  icon?: LucideIcon;
}

export const TABS: readonly TabDef[] = [
  { id: 'home', label: 'Overview', longLabel: 'Deal Overview' },
  { id: 'target', label: 'Target Data', longLabel: 'Target Company Data' },
  { id: 'workstreams', label: 'Workstreams', longLabel: 'Workstreams' },
  { id: 'risks', label: 'Risks', longLabel: 'Risks & Open Points' },
  { id: 'timeline', label: 'Timeline', longLabel: 'Timeline & Milestones' },
  { id: 'updates', label: 'Updates', longLabel: 'Weekly Updates' },
  { id: 'documents', label: 'Key Docs', longLabel: 'Key Deal Documents' },
  { id: 'insiders', label: 'Insiders', longLabel: 'Insided Members' },
  { id: 'access', label: 'Access Log', longLabel: 'Access Log' },
] as const;

export const DEFAULT_TAB = TABS[0].id;

export const isValidTab = (id: string): boolean => TABS.some((t) => t.id === id);

export const tabById = (id: string): TabDef =>
  TABS.find((t) => t.id === id) ?? TABS[0];

export type Role = 'firm_admin' | 'deal_team' | 'client_exec' | 'guest_viewer';

export type DealStatus = 'green' | 'amber' | 'red';
export type Severity = 'high' | 'medium' | 'low';
export type Trend = 'improving' | 'stable' | 'worsening';
export type MilestoneStatus = 'done' | 'on_track' | 'at_risk' | 'moved';
export type DealType = 'buy_side' | 'sell_side' | 'carve_out' | 'integration';

export interface WorkstreamHistory {
  date: string;
  status: DealStatus;
  commentary: string;
  updatedBy: string;
}

export interface Workstream {
  id: string;
  name: string;
  status: DealStatus;
  owner: string;
  commentary: string;
  trend: Trend;
  history: WorkstreamHistory[];
  isArchived?: boolean;
}

export interface Risk {
  id: string;
  title: string;
  severity: Severity;
  trend: Trend;
  mitigation: string;
  owner: string;
  isResolved: boolean;
  resolvedDate?: string;
}

export interface OpenPoint {
  id: string;
  title: string;
  owner: string;
  neededByDate: string;
  isClosed: boolean;
  closedDate?: string;
}

export interface DateChange {
  from: string;
  to: string;
  reason: string;
  date: string;
}

export interface Milestone {
  id: string;
  title: string;
  date: string;
  originalDate?: string;
  status: MilestoneStatus;
  criticalPath: boolean;
  dateChanges?: DateChange[];
}

export interface WeeklyUpdate {
  id: string;
  weekNumber: number;
  date: string;
  headline: string;
  overallStatus: DealStatus;
  narrative: string;
  recipientCount: number;
  sentBy: string;
  workstreamSnapshot: { id: string; name: string; status: DealStatus; commentary: string }[];
  riskSnapshotCount: number;
  milestonesSnapshot: { title: string; date: string; status: MilestoneStatus }[];
}

export interface CoachAuditItem {
  id: string;
  timestamp: string;
  userName: string;
  userRole: Role;
  question: string;
  answer: string;
  citations: string[];
  refused: boolean;
}

export interface EscalatedQuestion {
  id: string;
  timestamp: string;
  askedBy: string;
  userRole: Role;
  question: string;
  answer?: string;
  status: 'pending' | 'answered';
  publishedToCommentary?: boolean;
}

export interface BrandingConfig {
  logoText: string;
  logoSubtext: string;
  primaryColor: string;
  accentColor: string;
  customDomain: string;
  coachEnabled: boolean;
}

export type MemberStream =
  | 'Tech'
  | 'Commercial'
  | 'Finance'
  | 'Legal'
  | 'Tax'
  | 'M&A / Advisory'
  | 'HR & Ops'
  | 'Management'
  | 'ESG'
  | 'Other';

export type MemberCategory =
  | 'Core Team'
  | 'Clean Team'
  | 'Steering Committee'
  | 'External Advisor'
  | 'Key Stakeholder'
  | 'Executive Sponsor';

export interface InsidedMember {
  id: string;
  name: string;
  roleOrTitle: string;
  organization: string;
  stream: MemberStream | string;
  category: MemberCategory | string;
  email: string;
  phone: string;
  insidedDate: string;
  status?: 'active' | 'revoked';
  inCockpit?: boolean;
}

export interface FinancialYearData {
  year: string;
  revenue: number; // in Millions
  ebitda: number; // in Millions
  capex: number; // in Millions
  netDebt: number; // in Millions
  employees: number;
}

export interface CompanyFinancials {
  targetCompanyName: string;
  industrySector: string;
  headquarters: string;
  description?: string;
  currency: string;
  unit: string;
  years: FinancialYearData[];
}

export interface KeyDocument {
  id: string;
  title: string;
  category: 'Teaser' | 'Info Memo' | 'SPA' | 'VDD Report' | 'Valuation' | 'Other' | string;
  fileFormat: string;
  fileSize: string;
  updatedDate: string;
  dataroomUrl: string;
  isFinal?: boolean;
}

export interface AccessLogEntry {
  id: string;
  email: string;
  role: Role;
  dealIds: string[];
  addedAt: string;
  addedBy: string;
}

/** A row of the server-side audit trail. Written only by the API. */
export interface AccessEvent {
  ts: string;
  email: string | null;
  role: string | null;
  action: string;
  dealIds: string[] | null;
  status: number;
  ip: string | null;
  userAgent: string | null;
}

export interface Deal {
  id: string;
  codeName: string;
  clientName: string;
  advisorFirm: string;
  type: DealType;
  phaseSet: string[];
  currentPhase: string;
  overallStatus: DealStatus;
  headline: string;
  targetSigningDate: string;
  targetClosingDate: string;
  nextMilestone: { title: string; date: string };
  lastUpdated: string;
  branding: BrandingConfig;
  workstreams: Workstream[];
  risks: Risk[];
  openPoints: OpenPoint[];
  milestones: Milestone[];
  insidedMembers: InsidedMember[];
  sentUpdates: WeeklyUpdate[];
  coachAuditLog: CoachAuditItem[];
  escalatedQuestions: EscalatedQuestion[];
  accessLog: AccessLogEntry[];
  companyFinancials?: CompanyFinancials;
  keyDocuments?: KeyDocument[];
}

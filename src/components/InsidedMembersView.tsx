import React, { useState, useMemo } from 'react';
import { Deal, Role, InsidedMember, MemberStream, MemberCategory } from '../types';
import { MetricStrip, useEscapeKey } from './ui/primitives';
import { 
  UserCheck, 
  Download, 
  Plus, 
  Search, 
  Filter, 
  ShieldCheck, 
  Lock, 
  Mail, 
  Phone, 
  Building2, 
  Layers, 
  FileSpreadsheet, 
  Edit2, 
  Trash2, 
  X, 
  Check, 
  Sparkles,
  Users,
  Briefcase,
  Copy,
  Printer,
  Monitor,
  UserX,
  Globe
} from 'lucide-react';

interface InsidedMembersViewProps {
  deal: Deal;
  currentRole: Role;
  onAddMember: (member: InsidedMember) => void;
  onUpdateMember: (member: InsidedMember) => void;
  onRemoveMember: (memberId: string) => void;
  onOpenCoach: (prompt?: string) => void;
}

const STREAM_OPTIONS: MemberStream[] = [
  'Tech',
  'Commercial',
  'Finance',
  'Legal',
  'Tax',
  'M&A / Advisory',
  'HR & Ops',
  'Management',
  'ESG',
  'Other'
];

const CATEGORY_OPTIONS: MemberCategory[] = [
  'Core Team',
  'Clean Team',
  'Steering Committee',
  'External Advisor',
  'Key Stakeholder',
  'Executive Sponsor'
];

export const InsidedMembersView: React.FC<InsidedMembersViewProps> = ({
  deal,
  currentRole,
  onAddMember,
  onUpdateMember,
  onRemoveMember,
  onOpenCoach
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStream, setSelectedStream] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingMember, setEditingMember] = useState<InsidedMember | null>(null);
  const [copiedSuccess, setCopiedSuccess] = useState(false);

  // Escape dismisses whichever overlay is open.
  useEscapeKey(() => {
    setShowAddModal(false);
    setEditingMember(null);
  });

  // Form states for Add / Edit
  const [name, setName] = useState('');
  const [roleOrTitle, setRoleOrTitle] = useState('');
  const [organization, setOrganization] = useState(deal.clientName);
  const [stream, setStream] = useState<MemberStream>('Tech');
  const [category, setCategory] = useState<MemberCategory>('Core Team');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [insidedDate, setInsidedDate] = useState(new Date().toISOString().split('T')[0]);

  const isDealTeam = currentRole === 'deal_team' || currentRole === 'firm_admin';

  const members = deal.insidedMembers || [];

  // Filtered members list
  const filteredMembers = useMemo(() => {
    return members.filter(m => {
      const matchesSearch = 
        m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.roleOrTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.organization.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.phone.includes(searchTerm);
      
      const matchesStream = selectedStream === 'all' || m.stream === selectedStream;
      const matchesCategory = selectedCategory === 'all' || m.category === selectedCategory;

      return matchesSearch && matchesStream && matchesCategory;
    });
  }, [members, searchTerm, selectedStream, selectedCategory]);

  // Stream counts for bento breakdown
  const streamCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    members.forEach(m => {
      counts[m.stream] = (counts[m.stream] || 0) + 1;
    });
    return counts;
  }, [members]);

  const cleanTeamCount = members.filter(m => m.category === 'Clean Team').length;
  const coreTeamCount = members.filter(m => m.category === 'Core Team').length;

  // Handle Export CSV
  const handleExportCSV = () => {
    const headers = ['Name', 'Title/Role', 'Organization', 'Stream', 'Category', 'Email', 'Phone', 'Insided Date', 'Cockpit Access', 'Status'];
    const rows = filteredMembers.map(m => [
      `"${m.name}"`,
      `"${m.roleOrTitle}"`,
      `"${m.organization}"`,
      `"${m.stream}"`,
      `"${m.category}"`,
      `"${m.email}"`,
      `"${m.phone}"`,
      `"${m.insidedDate}"`,
      `"${m.inCockpit ? 'In Cockpit' : 'Not in Cockpit'}"`,
      `"${m.status || 'active'}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${deal.codeName.replace(/\s+/g, '_')}_Insided_Members_Roster.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handle Copy Roster text
  const handleCopyRoster = () => {
    const text = filteredMembers.map(m => 
      `${m.name} | ${m.roleOrTitle} (${m.organization}) | Stream: ${m.stream} | Category: ${m.category} | In Cockpit: ${m.inCockpit ? 'Yes' : 'No'} | Email: ${m.email} | Tel: ${m.phone} | Insided: ${m.insidedDate}`
    ).join('\n');
    navigator.clipboard.writeText(text);
    setCopiedSuccess(true);
    setTimeout(() => setCopiedSuccess(false), 3000);
  };

  const handleCreateMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    const newMember: InsidedMember = {
      id: `mem-${Date.now()}`,
      name,
      roleOrTitle,
      organization: organization || deal.clientName,
      stream,
      category,
      email,
      phone,
      insidedDate,
      inCockpit: true,
      status: 'active'
    };

    onAddMember(newMember);
    setShowAddModal(false);
    resetForm();
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;

    onUpdateMember(editingMember);
    setEditingMember(null);
  };

  const resetForm = () => {
    setName('');
    setRoleOrTitle('');
    setOrganization(deal.clientName);
    setStream('Tech');
    setCategory('Core Team');
    setEmail('');
    setPhone('');
    setInsidedDate(new Date().toISOString().split('T')[0]);
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Header Bento Container */}
      <div className="bg-surface rounded-2xl border border-line p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="bg-brand text-on-brand text-2xs sm:text-xs font-semibold px-2.5 py-0.5 sm:py-1 rounded-md uppercase tracking-wider flex items-center gap-1.5 border border-brand">
              <Lock className="w-3 h-3 text-brand-ink shrink-0" />
              MAR Confidential Insider Log
            </span>
            <span className="text-xs text-ink-muted font-medium truncate">
              Deal: <strong className="text-ink">{deal.codeName}</strong>
            </span>
          </div>
          <h2 className="text-lg sm:text-2xl font-bold text-ink tracking-tight">
            Insided Members & Stream Roster
          </h2>
          <p className="text-xs text-ink-muted mt-1 max-w-2xl leading-normal">
            Official deal insider list categorized by functional stream (Tech, Commercial, Finance, Legal, etc.) and clearance.
          </p>
        </div>

        {/* Executive / Deal Team Actions */}
        <div className="flex flex-wrap items-center gap-2 pt-1 md:pt-0">
          {/* Export CSV Download Button */}
          <button
            onClick={handleExportCSV}
            id="btn-download-insider-list"
            className="min-h-11 sm:min-h-0 flex-1 xs:flex-none justify-center bg-pos hover:brightness-110 text-on-pos text-xs font-semibold px-3.5 py-2.5 rounded-xl transition-colors flex items-center space-x-1.5 cursor-pointer"
            title="Download full insided list for Executive Committee & Compliance"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>Download CSV</span>
          </button>

          <button
            onClick={handleCopyRoster}
            className="min-h-11 sm:min-h-0 flex-1 xs:flex-none justify-center bg-strong hover:bg-line text-ink-soft text-xs font-semibold px-3 py-2.5 rounded-xl border border-line-strong transition-colors flex items-center space-x-1.5"
            title="Copy text roster to clipboard"
          >
            {copiedSuccess ? <Check className="w-3.5 h-3.5 text-pos-ink shrink-0" /> : <Copy className="w-3.5 h-3.5 shrink-0" />}
            <span>{copiedSuccess ? 'Copied!' : 'Copy Summary'}</span>
          </button>

          {isDealTeam && (
            <button
              onClick={() => {
                resetForm();
                setShowAddModal(true);
              }}
              id="btn-add-insided-member"
              className="min-h-11 sm:min-h-0 flex-1 xs:flex-none justify-center bg-brand hover:bg-brand-hover text-on-brand text-xs font-semibold px-3.5 py-2.5 rounded-xl transition-colors flex items-center space-x-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>Add Member</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Roster composition.
          Was four hero KPI cards with 30px numerals (~100px tall). These are
          counts describing the list below, not decisions, and three of the four
          badges ("Active Log", "Primary Leads", "Active Streams") only restated
          their own labels. Collapsed into one ~40px strip so the roster itself
          is above the fold. Clean Team keeps the single accent — it is the one
          figure with MAR consequences. */}
      <MetricStrip
        items={[
          {
            label: 'MAR insiders',
            value: members.length,
            icon: <Users className="w-3.5 h-3.5" />,
          },
          {
            label: 'Core deal team',
            value: coreTeamCount,
            icon: <ShieldCheck className="w-3.5 h-3.5" />,
          },
          {
            // Kept short so it does not truncate in the 2-up mobile grid; the
            // lock icon and the accent carry the restricted-access emphasis.
            label: 'Clean team',
            value: cleanTeamCount,
            icon: <Lock className="w-3.5 h-3.5" />,
            tone: 'brand',
          },
          {
            label: 'Streams covered',
            value: Object.keys(streamCounts).length,
            icon: <Layers className="w-3.5 h-3.5" />,
          },
        ]}
      />

      {/* 3. Search & Filters Bar Container */}
      <div className="bg-surface rounded-2xl border border-line p-3.5 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Search Bar */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-ink-muted absolute left-3 top-2.5 pointer-events-none" />
          {/* Toolbar controls carry aria-label: a placeholder is not an
              accessible name, and it disappears as soon as you type. */}
          <input
            type="search"
            aria-label="Search insided members by name, organisation or email"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search name, org, email..."
            className="w-full text-xs bg-subtle border border-line rounded-lg pl-9 pr-9 min-h-11 sm:min-h-9"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              aria-label="Clear search"
              title="Clear search"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded text-ink-muted hover:text-ink hover:bg-strong transition-colors duration-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">

          {/* Stream Filter */}
          <div className="flex items-center space-x-1.5 text-xs flex-1 xs:flex-none">
            <Filter className="w-3.5 h-3.5 text-ink-muted shrink-0" />
            <select
              aria-label="Filter by workstream"
              value={selectedStream}
              onChange={(e) => setSelectedStream(e.target.value)}
              className="w-full bg-subtle border border-line text-ink-soft rounded-lg text-xs font-semibold px-2.5 min-h-11 sm:min-h-9 cursor-pointer"
            >
              <option value="all">All Streams</option>
              {STREAM_OPTIONS.map(st => (
                <option key={st} value={st}>
                  {st} ({streamCounts[st] || 0})
                </option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <select
            aria-label="Filter by category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="flex-1 xs:flex-none bg-subtle border border-line text-ink-soft rounded-lg text-xs font-semibold px-2.5 min-h-11 sm:min-h-9 cursor-pointer"
          >
            <option value="all">All Categories</option>
            {CATEGORY_OPTIONS.map(cat => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 4. Bento Grid of Members */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {filteredMembers.map(m => {
          const isCleanTeam = m.category === 'Clean Team';
          const isCoreTeam = m.category === 'Core Team';
          const isExternal = m.category === 'External Advisor';
          const isExec = m.category === 'Executive Sponsor' || m.category === 'Steering Committee';

          return (
            <div
              key={m.id}
              className="bg-surface rounded-xl border border-line p-3.5 hover:bg-subtle transition-colors duration-200 flex flex-col justify-between space-y-2.5"
            >
              <div className="space-y-2">
                {/* Top Badges */}
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className={`px-2 py-0.5 rounded-md text-2xs font-semibold uppercase tracking-wider truncate ${
 isCleanTeam
 ? 'bg-brand-surface text-brand-ink border border-brand'
 : isCoreTeam
 ? 'bg-brand-surface text-brand-ink border border-brand'
 : isExternal
 ? 'bg-pos-surface text-pos-ink border border-pos'
 : isExec
 ? 'bg-brand-surface text-brand-ink border border-brand'
 : 'bg-strong text-ink border border-line'
 }`}
                  >
                    {m.category}
                  </span>

                  <span className="text-2xs font-semibold text-ink-soft bg-strong px-2 py-0.5 rounded-md border border-line flex items-center gap-1 shrink-0">
                    <Briefcase className="w-2.5 h-2.5 text-ink-muted" />
                    {m.stream}
                  </span>
                </div>

                {/* Member Details */}
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold text-ink tracking-tight leading-snug">
                    {m.name}
                  </h3>
                  <div className="text-xs font-semibold text-ink-soft truncate">
                    {m.roleOrTitle}
                  </div>
                  <div className="text-xs text-ink-muted flex items-center gap-1">
                    <Building2 className="w-3 h-3 text-ink-muted shrink-0" />
                    <span className="truncate">{m.organization}</span>
                  </div>
                </div>

                {/* Compact Contact Box */}
                <div className="p-2 bg-subtle rounded-lg border border-line space-y-1 text-xs">
                  {/* Email */}
                  <div className="flex items-center gap-1.5 truncate">
                    <Mail className="w-3 h-3 text-brand-ink shrink-0" />
                    <a href={`mailto:${m.email}`} className="hover:underline font-medium text-brand-ink truncate">
                      {m.email}
                    </a>
                  </div>

                  {/* Tel Phone */}
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3 h-3 text-pos-ink shrink-0" />
                    <a href={`tel:${m.phone}`} className="hover:underline font-medium text-ink-soft">
                      {m.phone}
                    </a>
                  </div>
                </div>
              </div>

              {/* Card Footer: Action Controls (Insided date omitted) */}
              {isDealTeam && (
                <div className="flex items-center justify-end pt-1.5 border-t border-line">
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => setEditingMember(m)}
                      className="min-h-11 sm:min-h-0 p-1 text-ink-muted hover:text-ink-soft rounded hover:bg-strong transition-colors"
                      title="Edit Insided Member"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Remove ${m.name} from the Insided list?`)) {
                          onRemoveMember(m.id);
                        }
                      }}
                      className="min-h-11 sm:min-h-0 p-1 text-ink-muted hover:text-crit-ink rounded hover:bg-crit-surface transition-colors"
                      title="Remove Member"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filteredMembers.length === 0 && (
          <div className="col-span-full bg-surface rounded-2xl border border-line p-12 text-center text-ink-muted space-y-2">
            <Users className="w-8 h-8 text-on-inverse mx-auto" />
            <p className="font-semibold text-sm text-ink-soft">No members found</p>
            <p className="text-xs text-ink-muted">Try adjusting search or filter parameters.</p>
          </div>
        )}
      </div>

      {/* 5. Add Insided Member Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-scrim backdrop-blur-xs flex items-center justify-center p-4">
          <form role="dialog" aria-modal="true" aria-labelledby="insided-members-view-dialog-1-title" onSubmit={handleCreateMember} className="bg-surface rounded-2xl shadow-xl border border-line w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <div className="flex items-center space-x-2">
                <UserCheck className="w-5 h-5 text-brand-ink" />
                <h3 className="font-bold text-ink text-base" id="insided-members-view-dialog-1-title">
                  Add Member to Insided Log
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="min-h-11 sm:min-h-0 p-1 text-ink-muted hover:text-ink-soft rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="insided-members-view-full-name-1">
                  Full Name *
                </label>
                <input id="insided-members-view-full-name-1"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Dr. Julia Vance"
                  className="w-full text-xs p-2.5 rounded-xl border border-line-strong font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="insided-members-view-role-title-2">
                  Role / Title
                </label>
                <input id="insided-members-view-role-title-2"
                  type="text"
                  value={roleOrTitle}
                  onChange={(e) => setRoleOrTitle(e.target.value)}
                  placeholder="e.g. Lead Tech DD Director"
                  className="w-full text-xs p-2.5 rounded-xl border border-line-strong font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="insided-members-view-organization-firm-3">
                Organization / Firm
              </label>
              <input id="insided-members-view-organization-firm-3"
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="e.g. KPMG / Nordic SaaS"
                className="w-full text-xs p-2.5 rounded-xl border border-line-strong font-medium"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="insided-members-view-stream-functional-area-4">
                  Stream (Functional Area) *
                </label>
                <select id="insided-members-view-stream-functional-area-4"
                  value={stream}
                  onChange={(e) => setStream(e.target.value as MemberStream)}
                  className="w-full text-xs font-semibold p-2.5 rounded-xl border border-line-strong bg-surface"
                >
                  {STREAM_OPTIONS.map(st => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="insided-members-view-category-clearance-5">
                  Category / Clearance *
                </label>
                <select id="insided-members-view-category-clearance-5"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as MemberCategory)}
                  className="w-full text-xs font-semibold p-2.5 rounded-xl border border-line-strong bg-surface"
                >
                  {CATEGORY_OPTIONS.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="insided-members-view-contact-email-6">
                  Contact Email *
                </label>
                <input id="insided-members-view-contact-email-6"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="julia.vance@advisory.com"
                  className="w-full text-xs p-2.5 rounded-xl border border-line-strong font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="insided-members-view-telephone-number-7">
                  Telephone Number *
                </label>
                <input id="insided-members-view-telephone-number-7"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+44 20 7123 9999"
                  className="w-full text-xs p-2.5 rounded-xl border border-line-strong font-medium"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="insided-members-view-insided-date-8">
                Insided Date
              </label>
              <input id="insided-members-view-insided-date-8"
                type="date"
                value={insidedDate}
                onChange={(e) => setInsidedDate(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-line-strong font-semibold"
                required
              />
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-line">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="min-h-11 sm:min-h-0 px-4 py-2 border border-line-strong text-ink-soft text-xs font-semibold rounded-xl hover:bg-subtle cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-11 sm:min-h-0 px-4 py-2 bg-brand text-on-brand text-xs font-semibold rounded-xl hover:bg-brand-hover cursor-pointer"
              >
                Save Member
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 6. Edit Insided Member Modal */}
      {editingMember && (
        <div className="fixed inset-0 z-50 bg-scrim backdrop-blur-xs flex items-center justify-center p-4">
          <form role="dialog" aria-modal="true" aria-labelledby="insided-members-view-dialog-2-title" onSubmit={handleSaveEdit} className="bg-surface rounded-2xl shadow-xl border border-line w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <h3 className="font-bold text-ink text-base" id="insided-members-view-dialog-2-title">
                Edit Insided Member: {editingMember.name}
              </h3>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="min-h-11 sm:min-h-0 p-1 text-ink-muted hover:text-ink-soft rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="insided-members-view-name-9">Name</label>
                <input id="insided-members-view-name-9"
                  type="text"
                  value={editingMember.name}
                  onChange={(e) => setEditingMember({ ...editingMember, name: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-line-strong"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="insided-members-view-title-role-10">Title/Role</label>
                <input id="insided-members-view-title-role-10"
                  type="text"
                  value={editingMember.roleOrTitle}
                  onChange={(e) => setEditingMember({ ...editingMember, roleOrTitle: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-line-strong"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="insided-members-view-organization-11">Organization</label>
              <input id="insided-members-view-organization-11"
                type="text"
                value={editingMember.organization}
                onChange={(e) => setEditingMember({ ...editingMember, organization: e.target.value })}
                className="w-full text-xs p-2.5 rounded-xl border border-line-strong"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="insided-members-view-stream-12">Stream</label>
                <select id="insided-members-view-stream-12"
                  value={editingMember.stream}
                  onChange={(e) => setEditingMember({ ...editingMember, stream: e.target.value as MemberStream })}
                  className="w-full text-xs font-semibold p-2.5 rounded-xl border border-line-strong bg-surface cursor-pointer"
                >
                  {STREAM_OPTIONS.map(st => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="insided-members-view-category-13">Category</label>
                <select id="insided-members-view-category-13"
                  value={editingMember.category}
                  onChange={(e) => setEditingMember({ ...editingMember, category: e.target.value as MemberCategory })}
                  className="w-full text-xs font-semibold p-2.5 rounded-xl border border-line-strong bg-surface cursor-pointer"
                >
                  {CATEGORY_OPTIONS.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="insided-members-view-email-14">Email</label>
                <input id="insided-members-view-email-14"
                  type="email"
                  value={editingMember.email}
                  onChange={(e) => setEditingMember({ ...editingMember, email: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-line-strong"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="insided-members-view-phone-15">Phone</label>
                <input id="insided-members-view-phone-15"
                  type="tel"
                  value={editingMember.phone}
                  onChange={(e) => setEditingMember({ ...editingMember, phone: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-line-strong"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-line">
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="min-h-11 sm:min-h-0 px-4 py-2 border border-line-strong text-ink-soft text-xs font-semibold rounded-xl hover:bg-subtle cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-11 sm:min-h-0 px-4 py-2 bg-brand text-on-brand text-xs font-semibold rounded-xl hover:bg-brand-hover cursor-pointer"
              >
                Update Member
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

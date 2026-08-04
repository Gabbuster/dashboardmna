import React, { useState } from 'react';
import { Deal, Workstream, DealStatus, Trend, Role } from '../types';
import { useEscapeKey } from './ui/primitives';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Clock, 
  User, 
  Edit2, 
  Trash2,
  Plus,
  History, 
  X,
  Archive,
  RotateCcw,
  CheckCircle2
} from 'lucide-react';

interface WorkstreamsViewProps {
  deal: Deal;
  currentRole: Role;
  onUpdateWorkstream: (updatedWs: Workstream) => void;
  onAddWorkstream: (newWs: Workstream) => void;
  onDeleteWorkstream: (workstreamId: string) => void;
  onOpenCoach: (prompt?: string) => void;
}

export const WorkstreamsView: React.FC<WorkstreamsViewProps> = ({
  deal,
  currentRole,
  onUpdateWorkstream,
  onAddWorkstream,
  onDeleteWorkstream,
  onOpenCoach
}) => {
  const [activeTab, setActiveTab] = useState<'active' | 'archived'>('active');
  const [selectedWs, setSelectedWs] = useState<Workstream | null>(null);
  const [editingWs, setEditingWs] = useState<Workstream | null>(null);
  const [deletingWs, setDeletingWs] = useState<Workstream | null>(null);
  const [archivingWs, setArchivingWs] = useState<Workstream | null>(null);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);

  // Form state for adding new workstream
  const [newWsName, setNewWsName] = useState('');
  const [newWsOwner, setNewWsOwner] = useState('');
  const [newWsStatus, setNewWsStatus] = useState<DealStatus>('green');
  const [newWsTrend, setNewWsTrend] = useState<Trend>('stable');
  const [newWsCommentary, setNewWsCommentary] = useState('');

  // Escape dismisses whichever overlay is open. Only one can be visible at a
  // time, so clearing them all is equivalent to closing the top one.
  useEscapeKey(() => {
    setSelectedWs(null);
    setEditingWs(null);
    setDeletingWs(null);
    setArchivingWs(null);
    setShowAddModal(false);
  });

  const isDealTeam = currentRole === 'deal_team' || currentRole === 'firm_admin';

  const activeWorkstreams = deal.workstreams.filter(w => !w.isArchived);
  const archivedWorkstreams = deal.workstreams.filter(w => w.isArchived);

  const displayedWorkstreams = activeTab === 'active' ? activeWorkstreams : archivedWorkstreams;

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWs) return;

    // Append new commentary log entry if commentary changed
    const newHistory = [
      {
        date: new Date().toISOString().split('T')[0],
        status: editingWs.status,
        commentary: editingWs.commentary,
        updatedBy: `${currentRole === 'firm_admin' ? 'Partner' : 'Associate'} (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`
      },
      ...editingWs.history
    ];

    const updated = {
      ...editingWs,
      history: newHistory
    };

    onUpdateWorkstream(updated);
    setEditingWs(null);
  };

  const handleCreateWorkstream = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWsName.trim()) return;

    const newWs: Workstream = {
      id: `ws-${Date.now()}`,
      name: newWsName.trim(),
      owner: newWsOwner.trim() || (currentRole === 'firm_admin' ? 'Partner Lead' : 'Deal Team Lead'),
      status: newWsStatus,
      trend: newWsTrend,
      commentary: newWsCommentary.trim() || 'Workstream initialized by advisory team.',
      isArchived: false,
      history: [
        {
          date: new Date().toISOString().split('T')[0],
          status: newWsStatus,
          commentary: newWsCommentary.trim() || 'Workstream initialized by advisory team.',
          updatedBy: `${currentRole === 'firm_admin' ? 'Partner' : 'Associate'}`
        }
      ]
    };

    onAddWorkstream(newWs);
    // Reset form
    setNewWsName('');
    setNewWsOwner('');
    setNewWsStatus('green');
    setNewWsTrend('stable');
    setNewWsCommentary('');
    setShowAddModal(false);
  };

  const handleToggleArchive = (ws: Workstream) => {
    const isNowArchived = !ws.isArchived;
    const newHistory = [
      {
        date: new Date().toISOString().split('T')[0],
        status: ws.status,
        commentary: isNowArchived ? 'Workstream archived.' : 'Workstream restored to active tracking.',
        updatedBy: `${currentRole === 'firm_admin' ? 'Partner' : 'Associate'}`
      },
      ...ws.history
    ];

    onUpdateWorkstream({
      ...ws,
      isArchived: isNowArchived,
      history: newHistory
    });
    setArchivingWs(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface p-4 sm:p-6 rounded-2xl border border-line">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-ink">
            Mandate Workstreams
          </h2>
          <p className="text-xs text-ink-muted mt-0.5">
            Key workstreams tracked by the deal team
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Active / Archived Tab Switcher */}
          <div className="flex items-center p-1 bg-strong rounded-xl border border-line">
            <button
              onClick={() => setActiveTab('active')}
              className={`min-h-11 sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
 activeTab === 'active'
 ? 'bg-surface text-ink'
 : 'text-ink-soft'
 }`}
            >
              <span>Active</span>
              <span className="px-1.5 py-0.5 rounded-full text-2xs bg-strong text-ink-soft">
                {activeWorkstreams.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('archived')}
              className={`min-h-11 sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
 activeTab === 'archived'
 ? 'bg-surface text-ink'
 : 'text-ink-soft'
 }`}
            >
              <Archive className="w-3.5 h-3.5 text-ink-muted" />
              <span>Archived</span>
              {archivedWorkstreams.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-2xs bg-caution-surface text-caution-ink font-bold">
                  {archivedWorkstreams.length}
                </span>
              )}
            </button>
          </div>

          {isDealTeam && (
            <button
              onClick={() => setShowAddModal(true)}
              className="min-h-11 sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 bg-brand hover:bg-brand-hover text-on-brand text-xs font-bold rounded-xl transition-colors cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Workstream</span>
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {displayedWorkstreams.length === 0 ? (
        <div className="bg-surface rounded-2xl border border-line p-8 sm:p-12 text-center space-y-3">
          {activeTab === 'active' ? (
            <>
              <p className="text-sm font-semibold text-ink-soft">
                No active workstreams tracked for this deal yet.
              </p>
              {isDealTeam && (
                <button
                  onClick={() => setShowAddModal(true)}
                  className="min-h-11 sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 bg-brand hover:bg-brand-hover text-on-brand text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add First Workstream</span>
                </button>
              )}
            </>
          ) : (
            <>
              <Archive className="w-8 h-8 text-ink-muted mx-auto" />
              <p className="text-sm font-semibold text-ink-soft">
                No archived workstreams.
              </p>
              <p className="text-xs text-ink-muted">
                When workstreams are completed or retired, the deal team can archive them here for reference.
              </p>
            </>
          )}
        </div>
      ) : (
        /* Workstreams List Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedWorkstreams.map(ws => (
            <div
              key={ws.id}
              className={`bg-surface rounded-2xl border p-5 hover:shadow-md transition-all flex flex-col justify-between space-y-3 ${
 ws.isArchived
 ? 'border-line-strong opacity-90'
 : 'border-line'
 }`}
            >
              <div>
                {/* Top Row: Name, Status & Trend */}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-ink text-base">
                        {ws.name}
                      </h3>
                      {ws.isArchived && (
                        <span className="px-2 py-0.5 text-2xs font-bold uppercase tracking-wider bg-strong text-ink-soft rounded-md">
                          Archived
                        </span>
                      )}
                    </div>
                    <div className="flex items-center space-x-1 text-xs text-ink-muted mt-0.5">
                      <User className="w-3.5 h-3.5 text-ink-muted" />
                      <span>{ws.owner}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {/* Trend Arrow */}
                    <span className="flex items-center text-xs font-semibold text-ink-muted" title={`Trend: ${ws.trend}`}>
                      {ws.trend === 'improving' && <TrendingUp className="w-4 h-4 text-pos-ink" />}
                      {ws.trend === 'worsening' && <TrendingDown className="w-4 h-4 text-crit-ink" />}
                      {ws.trend === 'stable' && <Minus className="w-4 h-4 text-ink-muted" />}
                    </span>

                    {/* Status Badge */}
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
 ws.status === 'green'
 ? 'bg-pos-surface text-pos-ink border border-pos'
 : ws.status === 'amber'
 ? 'bg-caution-surface text-caution-ink border border-caution'
 : 'bg-crit-surface text-crit-ink border border-crit'
 }`}
                    >
                      {ws.status}
                    </span>
                  </div>
                </div>

                {/* One-Line Commentary */}
                <div className="p-3 bg-subtle rounded-xl border border-line my-2">
                  <p className="text-xs text-ink leading-relaxed font-medium">
                    "{ws.commentary}"
                  </p>
                </div>
              </div>

              {/* Bottom Row: Actions */}
              <div className="flex items-center justify-between pt-2 border-t border-line text-xs">
                <button
                  onClick={() => setSelectedWs(ws)}
                  className="min-h-11 sm:min-h-0 text-ink-soft hover:text-ink font-medium flex items-center space-x-1 transition-colors cursor-pointer"
                >
                  <History className="w-3.5 h-3.5 text-ink-muted" />
                  <span>View Commentary Log ({ws.history.length})</span>
                </button>

                {isDealTeam && (
                  <div className="flex items-center space-x-1">
                    {!ws.isArchived ? (
                      <>
                        <button
                          onClick={() => setEditingWs(ws)}
                          className="min-h-11 sm:min-h-0 p-1.5 text-ink-muted hover:text-ink-soft rounded-lg hover:bg-strong transition-colors cursor-pointer"
                          title="Edit Workstream Status & Commentary"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setArchivingWs(ws)}
                          className="min-h-11 sm:min-h-0 p-1.5 text-ink-muted hover:text-caution-ink rounded-lg hover:bg-caution-surface transition-colors cursor-pointer"
                          title="Archive Workstream"
                        >
                          <Archive className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingWs(ws)}
                          className="min-h-11 sm:min-h-0 p-1.5 text-ink-muted hover:text-crit-ink rounded-lg hover:bg-crit-surface transition-colors cursor-pointer"
                          title="Erase / Delete Workstream"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleToggleArchive(ws)}
                          className="min-h-11 sm:min-h-0 px-2.5 py-1 text-xs font-bold text-brand-ink bg-brand-surface hover:bg-brand-border border border-brand rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                          title="Restore Workstream to Active Tracking"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Restore</span>
                        </button>
                        <button
                          onClick={() => setDeletingWs(ws)}
                          className="min-h-11 sm:min-h-0 p-1.5 text-ink-muted hover:text-crit-ink rounded-lg hover:bg-crit-surface transition-colors cursor-pointer"
                          title="Permanently Delete Workstream"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Dated Commentary Log Drawer / Modal */}
      {selectedWs && (
        <div className="fixed inset-0 z-50 bg-scrim backdrop-blur-xs flex items-center justify-center p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="workstreams-view-dialog-1-title" className="bg-surface rounded-xl shadow-xl border border-line w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
            <div className="p-5 border-b border-line flex items-center justify-between bg-subtle">
              <div>
                <h3 className="font-bold text-ink text-base" id="workstreams-view-dialog-1-title">
                  Commentary Log: {selectedWs.name}
                </h3>
                <p className="text-xs text-ink-muted">
                  Historical update trail entered by the deal team
                </p>
              </div>
              <button
                onClick={() => setSelectedWs(null)}
                className="min-h-11 sm:min-h-0 p-1.5 text-ink-muted hover:text-ink-soft rounded-lg hover:bg-strong cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              {selectedWs.history.map((log, idx) => (
                <div key={idx} className="p-4 rounded-lg border border-line bg-subtle space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink-soft flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-ink-muted" />
                      {log.date}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-2xs font-bold uppercase ${
 log.status === 'green'
 ? 'bg-pos-surface text-pos-ink'
 : log.status === 'amber'
 ? 'bg-caution-surface text-caution-ink'
 : 'bg-crit-surface text-crit-ink'
 }`}
                    >
                      {log.status}
                    </span>
                  </div>
                  <p className="text-xs text-ink font-medium leading-relaxed">
                    "{log.commentary}"
                  </p>
                  <div className="text-2xs text-ink-muted text-right">
                    Updated by {log.updatedBy}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-line bg-subtle flex justify-end">
              <button
                onClick={() => setSelectedWs(null)}
                className="min-h-11 sm:min-h-0 px-4 py-2 bg-inverse text-on-inverse text-xs font-semibold rounded-lg hover:bg-inverse-raised cursor-pointer"
              >
                Close Log
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Workstream Modal (Deal Team) */}
      {editingWs && (
        <div className="fixed inset-0 z-50 bg-scrim backdrop-blur-xs flex items-center justify-center p-4">
          <form role="dialog" aria-modal="true" aria-labelledby="workstreams-view-dialog-2-title" onSubmit={handleSaveEdit} className="bg-surface rounded-xl shadow-xl border border-line w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <h3 className="font-bold text-ink text-base" id="workstreams-view-dialog-2-title">
                Edit Workstream: {editingWs.name}
              </h3>
              <button
                type="button"
                onClick={() => setEditingWs(null)}
                className="min-h-11 sm:min-h-0 p-1 text-ink-muted hover:text-ink-soft rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="workstreams-view-rag-status-1">
                RAG Status
              </label>
              <select id="workstreams-view-rag-status-1"
                value={editingWs.status}
                onChange={(e) => setEditingWs({ ...editingWs, status: e.target.value as DealStatus })}
                className="w-full text-xs font-semibold p-2.5 rounded-lg border border-line-strong bg-surface text-ink"
              >
                <option value="green">Green - On Schedule & Low Risk</option>
                <option value="amber">Amber - Minor Issue / Action Needed</option>
                <option value="red">Red - Major Delay / Critical Risk</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="workstreams-view-trend-arrow-2">
                Trend Arrow
              </label>
              <select id="workstreams-view-trend-arrow-2"
                value={editingWs.trend}
                onChange={(e) => setEditingWs({ ...editingWs, trend: e.target.value as Trend })}
                className="w-full text-xs font-semibold p-2.5 rounded-lg border border-line-strong bg-surface text-ink"
              >
                <option value="improving">Improving</option>
                <option value="stable">Stable</option>
                <option value="worsening">Worsening</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="workstreams-view-owner-3">
                Owner
              </label>
              <input id="workstreams-view-owner-3"
                type="text"
                value={editingWs.owner}
                onChange={(e) => setEditingWs({ ...editingWs, owner: e.target.value })}
                className="w-full text-xs p-2.5 rounded-lg border border-line-strong bg-surface text-ink"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="workstreams-view-one-line-commentary-4">
                One-Line Commentary
              </label>
              <textarea id="workstreams-view-one-line-commentary-4"
                value={editingWs.commentary}
                onChange={(e) => setEditingWs({ ...editingWs, commentary: e.target.value })}
                rows={3}
                className="w-full text-xs p-2.5 rounded-lg border border-line-strong bg-surface text-ink font-medium"
                placeholder="Write clear, board-grade commentary..."
                required
              />
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-line">
              <button
                type="button"
                onClick={() => setEditingWs(null)}
                className="min-h-11 sm:min-h-0 px-4 py-2 border border-line-strong text-ink-soft text-xs font-semibold rounded-lg hover:bg-subtle cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-11 sm:min-h-0 px-4 py-2 bg-brand text-on-brand text-xs font-semibold rounded-lg hover:bg-brand-hover cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add New Workstream Modal (Deal Team) */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-scrim backdrop-blur-xs flex items-center justify-center p-4">
          <form role="dialog" aria-modal="true" aria-labelledby="workstreams-view-dialog-3-title" onSubmit={handleCreateWorkstream} className="bg-surface rounded-xl shadow-xl border border-line w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <h3 className="font-bold text-ink text-base flex items-center gap-2" id="workstreams-view-dialog-3-title">
                <Plus className="w-5 h-5 text-brand-ink" />
                <span>Add Workstream</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="min-h-11 sm:min-h-0 p-1 text-ink-muted hover:text-ink-soft rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="workstreams-view-workstream-name-5">
                Workstream Name *
              </label>
              <input id="workstreams-view-workstream-name-5"
                type="text"
                required
                placeholder="e.g. ESG & Regulatory Compliance"
                value={newWsName}
                onChange={(e) => setNewWsName(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-line-strong bg-surface text-ink"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="workstreams-view-owner-advisory-lead-6">
                Owner / Advisory Lead
              </label>
              <input id="workstreams-view-owner-advisory-lead-6"
                type="text"
                placeholder="e.g. Clara Vance / ESG Advisor"
                value={newWsOwner}
                onChange={(e) => setNewWsOwner(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-line-strong bg-surface text-ink"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="workstreams-view-initial-rag-status-7">
                  Initial RAG Status
                </label>
                <select id="workstreams-view-initial-rag-status-7"
                  value={newWsStatus}
                  onChange={(e) => setNewWsStatus(e.target.value as DealStatus)}
                  className="w-full text-xs font-semibold p-2.5 rounded-lg border border-line-strong bg-surface text-ink"
                >
                  <option value="green">Green - On Schedule & Low Risk</option>
                  <option value="amber">Amber - Minor Issue / Action Needed</option>
                  <option value="red">Red - Major Delay / Critical Risk</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="workstreams-view-trend-arrow-8">
                  Trend Arrow
                </label>
                <select id="workstreams-view-trend-arrow-8"
                  value={newWsTrend}
                  onChange={(e) => setNewWsTrend(e.target.value as Trend)}
                  className="w-full text-xs font-semibold p-2.5 rounded-lg border border-line-strong bg-surface text-ink"
                >
                  <option value="improving">Improving</option>
                  <option value="stable">Stable</option>
                  <option value="worsening">Worsening</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-soft mb-1" htmlFor="workstreams-view-initial-commentary-9">
                Initial Commentary *
              </label>
              <textarea id="workstreams-view-initial-commentary-9"
                value={newWsCommentary}
                onChange={(e) => setNewWsCommentary(e.target.value)}
                rows={3}
                className="w-full text-xs p-2.5 rounded-lg border border-line-strong bg-surface text-ink font-medium"
                placeholder="Write clear status commentary for this workstream..."
                required
              />
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-line">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="min-h-11 sm:min-h-0 px-4 py-2 border border-line-strong text-ink-soft text-xs font-semibold rounded-lg hover:bg-subtle cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-11 sm:min-h-0 px-4 py-2 bg-brand hover:bg-brand-hover text-on-brand text-xs font-bold rounded-lg cursor-pointer"
              >
                Create Workstream
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Archive Confirmation Modal */}
      {archivingWs && (
        <div className="fixed inset-0 z-50 bg-scrim backdrop-blur-xs flex items-center justify-center p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="workstreams-view-dialog-4-title" className="bg-surface rounded-xl shadow-xl border border-line w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <h3 className="font-bold text-ink text-base flex items-center gap-2" id="workstreams-view-dialog-4-title">
                <Archive className="w-5 h-5 text-caution-ink" />
                <span>Archive Workstream</span>
              </h3>
              <button
                type="button"
                onClick={() => setArchivingWs(null)}
                className="min-h-11 sm:min-h-0 p-1 text-ink-muted hover:text-ink-soft rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-ink-soft leading-relaxed">
              Archive <strong className="text-ink">{archivingWs.name}</strong>? It will be moved out of active tracking and can be retrieved or restored anytime from the <strong className="text-ink">Archived</strong> tab.
            </p>

            <div className="flex justify-end space-x-2 pt-3 border-t border-line">
              <button
                type="button"
                onClick={() => setArchivingWs(null)}
                className="min-h-11 sm:min-h-0 px-4 py-2 border border-line-strong text-ink-soft text-xs font-semibold rounded-lg hover:bg-subtle cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleToggleArchive(archivingWs)}
                className="min-h-11 sm:min-h-0 px-4 py-2 bg-caution hover:brightness-110 text-on-caution text-xs font-bold rounded-lg cursor-pointer"
              >
                Yes, Archive Workstream
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingWs && (
        <div className="fixed inset-0 z-50 bg-scrim backdrop-blur-xs flex items-center justify-center p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="workstreams-view-dialog-5-title" className="bg-surface rounded-xl shadow-xl border border-line w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <h3 className="font-bold text-ink text-base flex items-center gap-2" id="workstreams-view-dialog-5-title">
                <Trash2 className="w-5 h-5 text-crit-ink" />
                <span>Erase Workstream</span>
              </h3>
              <button
                type="button"
                onClick={() => setDeletingWs(null)}
                className="min-h-11 sm:min-h-0 p-1 text-ink-muted hover:text-ink-soft rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-ink-soft leading-relaxed">
              Are you sure you want to completely remove the <strong className="text-ink">{deletingWs.name}</strong> workstream? This action cannot be undone.
            </p>

            <div className="flex justify-end space-x-2 pt-3 border-t border-line">
              <button
                type="button"
                onClick={() => setDeletingWs(null)}
                className="min-h-11 sm:min-h-0 px-4 py-2 border border-line-strong text-ink-soft text-xs font-semibold rounded-lg hover:bg-subtle cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteWorkstream(deletingWs.id);
                  setDeletingWs(null);
                }}
                className="min-h-11 sm:min-h-0 px-4 py-2 bg-crit hover:brightness-110 text-on-crit text-xs font-bold rounded-lg cursor-pointer"
              >
                Yes, Erase Workstream
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

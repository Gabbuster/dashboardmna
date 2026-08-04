import React, { useEffect, useState } from 'react';
import { Deal, Role, AccessLogEntry, AccessEvent } from '../types';
import { Plus, X, Check, Mail, Clock, User, AlertCircle, Trash2, Edit2 } from 'lucide-react';
import { Button, IconButton, useEscapeKey } from './ui/primitives';

interface AccessLogViewProps {
  deal: Deal;
  deals: Deal[];
  currentRole: Role;
  onAddAccessLogEntry: (entry: AccessLogEntry) => void;
  onUpdateAccessLogEntry?: (entry: AccessLogEntry) => void;
  onDeleteAccessLogEntry?: (entryId: string) => void;
}

export const AccessLogView: React.FC<AccessLogViewProps> = ({
  deal,
  deals,
  currentRole,
  onAddAccessLogEntry,
  onUpdateAccessLogEntry,
  onDeleteAccessLogEntry,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState<AccessLogEntry | null>(null);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('deal_team');
  const [selectedDealIds, setSelectedDealIds] = useState<string[]>([]);
  const [emailError, setEmailError] = useState('');

  const isDealTeam = currentRole === 'deal_team' || currentRole === 'firm_admin';

  // "Permissions" is who may enter; "Activity" is who actually did. They are
  // different questions and the second one is the one auditors ask.
  const [view, setView] = useState<'permissions' | 'activity'>('permissions');
  const [events, setEvents] = useState<AccessEvent[] | null>(null);

  useEffect(() => {
    if (view !== 'activity') return;
    setEvents(null);
    fetch('/api/access-events')
      .then(r => (r.ok ? r.json() : []))
      .then(setEvents)
      .catch(() => setEvents([]));
  }, [view]);

  useEscapeKey(() => {
    setShowAddModal(false);
    setEditingEntry(null);
  });

  const validateEmail = (value: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  };

  const resetForm = () => {
    setEmail('');
    setRole('deal_team');
    setSelectedDealIds([]);
    setEmailError('');
    setShowAddModal(false);
    setEditingEntry(null);
  };

  const handleAddEntry = () => {
    if (!email.trim()) {
      setEmailError('Email is required');
      return;
    }
    if (!validateEmail(email)) {
      setEmailError('Invalid email format');
      return;
    }
    if (selectedDealIds.length === 0) {
      setEmailError('Select at least one project');
      return;
    }

    const newEntry: AccessLogEntry = {
      id: `access-${Date.now()}`,
      email: email.trim(),
      role,
      dealIds: selectedDealIds,
      addedAt: new Date().toISOString(),
      addedBy: currentRole === 'client_exec' ? 'Client Executive' : 'Deal Team Member',
    };

    onAddAccessLogEntry(newEntry);
    resetForm();
  };

  const handleUpdateEntry = () => {
    if (!editingEntry) return;
    if (!email.trim()) {
      setEmailError('Email is required');
      return;
    }
    if (!validateEmail(email)) {
      setEmailError('Invalid email format');
      return;
    }
    if (selectedDealIds.length === 0) {
      setEmailError('Select at least one project');
      return;
    }

    const updated: AccessLogEntry = {
      ...editingEntry,
      email: email.trim(),
      role,
      dealIds: selectedDealIds,
    };

    onUpdateAccessLogEntry?.(updated);
    resetForm();
  };

  const handleDeleteEntry = (entryId: string) => {
    if (confirm('Are you sure you want to revoke this access?')) {
      onDeleteAccessLogEntry?.(entryId);
    }
  };

  const handleOpenEdit = (entry: AccessLogEntry) => {
    setEditingEntry(entry);
    setEmail(entry.email);
    setRole(entry.role);
    setSelectedDealIds(entry.dealIds);
    setEmailError('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      editingEntry ? handleUpdateEntry() : handleAddEntry();
    }
  };

  const getRoleBadgeColor = (r: Role) => {
    if (r === 'deal_team') return 'bg-surface-raised text-ink';
    if (r === 'client_exec') return 'bg-brand/10 text-brand-ink';
    return 'bg-surface-raised text-ink';
  };

  const getRoleLabel = (r: Role) => {
    if (r === 'deal_team') return 'Deal Team';
    if (r === 'client_exec') return 'Executive';
    return r;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-ink">Access Log</h2>
          <p className="text-sm text-ink-muted mt-1">
            {view === 'activity'
              ? 'Every request recorded server-side. Append-only.'
              : isDealTeam
                ? `${deal.accessLog.length} ${deal.accessLog.length === 1 ? 'person' : 'people'} have access to this deal`
                : 'View who has access to this deal.'}
          </p>

          <div role="tablist" className="inline-flex mt-3 rounded-lg border border-line-soft p-0.5">
            {(['permissions', 'activity'] as const).map(v => (
              <button
                key={v}
                role="tab"
                aria-selected={view === v}
                onClick={() => setView(v)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md capitalize cursor-pointer transition-colors ${
                  view === v ? 'bg-brand text-on-brand' : 'text-ink-muted'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
        {isDealTeam && view === 'permissions' && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Access
          </Button>
        )}
      </div>

      {/* Access log entries - Card grid */}
      {view === 'permissions' && (
      <div className="space-y-3">
        {deal.accessLog && deal.accessLog.length > 0 ? (
          <div className="grid gap-3">
            {deal.accessLog
              .sort((a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime())
              .map((entry) => (
                <div
                  key={entry.id}
                  className="bg-surface-raised rounded-lg border border-line-soft p-4 hover:border-line-strong transition-colors group"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <Mail className="w-5 h-5 text-ink-muted shrink-0" aria-hidden="true" />
                        <p className="text-sm font-semibold text-ink break-all">{entry.email}</p>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-2xs font-semibold shrink-0 ${getRoleBadgeColor(
                            entry.role
                          )}`}
                        >
                          {getRoleLabel(entry.role)}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {entry.dealIds.map((dealId) => {
                          const d = deals.find((deal) => deal.id === dealId);
                          return d ? (
                            <span
                              key={dealId}
                              className="inline-flex items-center px-2 py-1 rounded text-2xs font-medium bg-surface-raised text-ink-muted border border-line-soft"
                            >
                              {d.codeName}
                            </span>
                          ) : null;
                        })}
                      </div>

                      <div className="flex flex-wrap gap-4 mt-3 text-2xs text-ink-muted">
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          {new Date(entry.addedAt).toLocaleDateString()} at{' '}
                          {new Date(entry.addedAt).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5" aria-hidden="true" />
                          {entry.addedBy}
                        </span>
                      </div>
                    </div>

                    {isDealTeam && (
                      <div className="flex items-center gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <IconButton
                          label="Edit access"
                          tone="secondary"
                          onClick={() => handleOpenEdit(entry)}
                        >
                          <Edit2 className="w-4 h-4" />
                        </IconButton>
                        <IconButton
                          label="Revoke access"
                          tone="secondary"
                          onClick={() => handleDeleteEntry(entry.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </IconButton>
                      </div>
                    )}
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <div className="text-center py-12 border border-line-soft border-dashed rounded-lg">
            <AlertCircle className="w-12 h-12 text-ink-muted mx-auto mb-3" aria-hidden="true" />
            <p className="text-sm text-ink-muted">No access log entries yet.</p>
            {isDealTeam && (
              <p className="text-xs text-ink-muted mt-2">
                Start by adding team members who should access this deal.
              </p>
            )}
          </div>
        )}
      </div>
      )}

      {view === 'activity' && (
        <div className="border border-line-soft rounded-lg overflow-x-auto">
          {events === null ? (
            <p className="text-sm text-ink-muted p-6 text-center">Loading activity…</p>
          ) : events.length === 0 ? (
            <p className="text-sm text-ink-muted p-6 text-center">No recorded activity yet.</p>
          ) : (
            <table className="w-full text-left text-xs whitespace-nowrap">
              <thead className="bg-surface-raised text-ink-muted uppercase tracking-wide">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-semibold">When</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">Who</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">Action</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">Deals</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">Result</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">IP</th>
                </tr>
              </thead>
              <tbody>
                {events.map((e, i) => (
                  <tr key={i} className="border-t border-line-soft">
                    <td className="px-4 py-2.5 text-ink-muted">
                      {new Date(e.ts).toLocaleString()}
                    </td>
                    <td className="px-4 py-2.5 text-ink">
                      {e.email || 'anonymous'}
                      {e.role && <span className="text-ink-muted"> · {e.role}</span>}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-ink">{e.action}</td>
                    <td className="px-4 py-2.5 text-ink-muted">{e.dealIds?.join(', ') || '—'}</td>
                    <td className={`px-4 py-2.5 font-semibold ${e.status >= 400 ? 'text-error' : 'text-ink-muted'}`}>
                      {e.status}
                    </td>
                    <td className="px-4 py-2.5 text-ink-muted">{e.ip || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Add/Edit Access Modal */}
      {(showAddModal || editingEntry) && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-canvas rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 px-6 py-4 border-b border-line-soft">
              <h3 className="text-base font-semibold text-ink">
                {editingEntry ? 'Edit Access' : 'Add Access'}
              </h3>
              <IconButton label="Close" tone="secondary" onClick={resetForm}>
                <X className="w-4 h-4" />
              </IconButton>
            </div>

            <div className="px-6 py-5 space-y-4">
              {emailError && (
                <div className="bg-error/10 text-error text-sm p-3 rounded-lg flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="font-medium">{emailError}</p>
                </div>
              )}

              <div>
                <label htmlFor="access-role" className="block text-sm font-medium text-ink mb-2">
                  Access Level <span className="text-error">*</span>
                </label>
                <select
                  id="access-role"
                  value={role}
                  onChange={(e) => {
                    setRole(e.target.value as Role);
                    if (emailError) setEmailError('');
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-line-soft bg-canvas text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition-all"
                >
                  <option value="deal_team">Deal Team Access</option>
                  <option value="client_exec">Executive Access</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-ink mb-3">
                  Projects <span className="text-error">*</span>
                </label>
                <div className="space-y-2.5">
                  {deals.map((d) => (
                    <label key={d.id} className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedDealIds.includes(d.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedDealIds([...selectedDealIds, d.id]);
                          } else {
                            setSelectedDealIds(selectedDealIds.filter((id) => id !== d.id));
                          }
                          if (emailError) setEmailError('');
                        }}
                        className="w-4 h-4 rounded border-line-soft cursor-pointer accent-brand"
                      />
                      <span className="text-sm text-ink">
                        {d.codeName}
                        <span className="text-2xs text-ink-muted ml-2">
                          ({d.type === 'buy_side' ? 'Buy' : d.type === 'sell_side' ? 'Sell' : 'Carve-Out'})
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="access-email" className="block text-sm font-medium text-ink mb-2">
                  Email Address <span className="text-error">*</span>
                </label>
                <input
                  id="access-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError('');
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="name@example.com"
                  className="w-full px-3 py-2 rounded-lg border border-line-soft bg-canvas text-ink text-sm placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition-all"
                  autoFocus
                />
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={resetForm}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={editingEntry ? handleUpdateEntry : handleAddEntry}
                  className="flex-1 flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  {editingEntry ? 'Update' : 'Add'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

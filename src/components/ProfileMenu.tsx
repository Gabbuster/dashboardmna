import React, { useState, useRef, useEffect } from 'react';
import { User, Lock, LogOut, X, AlertCircle, Check, Eye, EyeOff, Zap, Trash2 } from 'lucide-react';
import { IconButton } from './ui/primitives';

interface ProfileMenuProps {
  userEmail: string;
  storedPassword: string;
  onLogout: () => void;
  onChangePassword: (newPassword: string) => void;
}

export const ProfileMenu: React.FC<ProfileMenuProps> = ({
  userEmail,
  storedPassword,
  onLogout,
  onChangePassword,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showAISettings, setShowAISettings] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [apiKeyMessage, setApiKeyMessage] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);

  const apiKeyStorageKey = `gemini_api_key_${userEmail}`;

  useEffect(() => {
    try {
      const stored = localStorage.getItem(apiKeyStorageKey);
      setGeminiApiKey(stored || '');
    } catch {}
  }, [apiKeyStorageKey]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showMenu]);

  const handleChangePassword = () => {
    setError('');
    if (!currentPassword) {
      setError('Current password is required');
      return;
    }
    if (currentPassword !== storedPassword) {
      setError('Current password is incorrect');
      return;
    }
    if (!newPassword) {
      setError('New password is required');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (newPassword.length < 4) {
      setError('Password must be at least 4 characters');
      return;
    }
    if (newPassword === currentPassword) {
      setError('New password must be different from current password');
      return;
    }

    onChangePassword(newPassword);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowChangePassword(false);
    setShowMenu(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleChangePassword();
    }
  };

  const handleSaveApiKey = () => {
    if (!geminiApiKey.trim()) {
      setApiKeyMessage('');
      try {
        localStorage.removeItem(apiKeyStorageKey);
      } catch {}
      return;
    }
    try {
      localStorage.setItem(apiKeyStorageKey, geminiApiKey);
      setApiKeyMessage('API key saved successfully');
      setTimeout(() => setApiKeyMessage(''), 3000);
    } catch {
      setApiKeyMessage('Failed to save API key');
    }
  };

  const handleDeleteApiKey = () => {
    setGeminiApiKey('');
    try {
      localStorage.removeItem(apiKeyStorageKey);
    } catch {}
    setApiKeyMessage('API key removed');
    setTimeout(() => setApiKeyMessage(''), 2000);
  };

  const hasApiKey = geminiApiKey.trim().length > 0;

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="hidden lg:flex items-center gap-2 px-3 py-2 hover:bg-chrome-raised rounded-lg transition-colors duration-200 text-on-chrome"
        title="Profile menu"
      >
        <User className="w-4 h-4" aria-hidden="true" />
        <span className="text-xs font-medium truncate max-w-[10rem]">{userEmail}</span>
      </button>

      {/* Menu dropdown */}
      {showMenu && (
        <div className="absolute right-0 mt-2 w-56 bg-canvas border border-line-soft rounded-lg shadow-lg z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-line-soft">
            <p className="text-xs font-semibold text-ink-muted uppercase tracking-wide">Account</p>
            <p className="text-sm font-medium text-ink mt-2 break-all">{userEmail}</p>
          </div>

          <button
            onClick={() => {
              setShowChangePassword(true);
              setError('');
            }}
            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-surface-raised text-ink text-sm transition-colors duration-200 border-b border-line-soft"
          >
            <Lock className="w-4 h-4 text-ink-muted" aria-hidden="true" />
            <span>Change Password</span>
          </button>

          <button
            onClick={() => {
              setShowAISettings(true);
              setApiKeyMessage('');
            }}
            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-surface-raised text-ink text-sm transition-colors duration-200 border-b border-line-soft"
          >
            <Zap className="w-4 h-4 text-ink-muted" aria-hidden="true" />
            <span>AI Settings</span>
            {hasApiKey && <span className="ml-auto text-xs bg-brand/20 text-brand px-2 py-1 rounded">Configured</span>}
          </button>

          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-surface-raised text-ink text-sm transition-colors duration-200"
          >
            <LogOut className="w-4 h-4 text-ink-muted" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      )}

      {/* Change Password Modal */}
      {showChangePassword && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-canvas rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 px-6 py-4 border-b border-line-soft">
              <h3 className="text-base font-semibold text-ink">Change Password</h3>
              <IconButton
                label="Close"
                tone="secondary"
                onClick={() => {
                  setShowChangePassword(false);
                  setError('');
                  setCurrentPassword('');
                  setNewPassword('');
                  setConfirmPassword('');
                }}
              >
                <X className="w-4 h-4" />
              </IconButton>
            </div>

            <div className="px-6 py-5 space-y-4">
              {error && (
                <div className="bg-error/10 text-error text-sm p-3 rounded-lg flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="font-medium">{error}</p>
                </div>
              )}

              <div>
                <label htmlFor="current-pw" className="block text-sm font-medium text-ink mb-2">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    id="current-pw"
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => {
                      setCurrentPassword(e.target.value);
                      if (error) setError('');
                    }}
                    onKeyDown={handleKeyDown}
                    className="w-full px-3 py-2 rounded-lg border border-line-soft bg-canvas text-ink text-sm placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition-all pr-10"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink transition-colors"
                    title={showCurrentPassword ? 'Hide password' : 'Show password'}
                  >
                    {showCurrentPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="new-pw" className="block text-sm font-medium text-ink mb-2">
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="new-pw"
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (error) setError('');
                    }}
                    onKeyDown={handleKeyDown}
                    className="w-full px-3 py-2 rounded-lg border border-line-soft bg-canvas text-ink text-sm placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition-all pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink transition-colors"
                    title={showNewPassword ? 'Hide password' : 'Show password'}
                  >
                    {showNewPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="confirm-pw" className="block text-sm font-medium text-ink mb-2">
                  Confirm New Password
                </label>
                <input
                  id="confirm-pw"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (error) setError('');
                  }}
                  onKeyDown={handleKeyDown}
                  className="w-full px-3 py-2 rounded-lg border border-line-soft bg-canvas text-ink text-sm placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition-all"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => {
                    setShowChangePassword(false);
                    setError('');
                    setCurrentPassword('');
                    setNewPassword('');
                    setConfirmPassword('');
                  }}
                  className="flex-1 px-4 py-2 rounded-lg border border-line-soft text-ink text-sm font-medium hover:bg-surface-raised transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleChangePassword}
                  className="flex-1 px-4 py-2 rounded-lg bg-brand hover:bg-brand-hover text-on-brand text-sm font-medium transition-colors duration-200 flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Settings Modal */}
      {showAISettings && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-canvas rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 px-6 py-4 border-b border-line-soft">
              <h3 className="text-base font-semibold text-ink">AI Settings</h3>
              <IconButton
                label="Close"
                tone="secondary"
                onClick={() => {
                  setShowAISettings(false);
                  setApiKeyMessage('');
                }}
              >
                <X className="w-4 h-4" />
              </IconButton>
            </div>

            <div className="px-6 py-5 space-y-4">
              <div className="bg-brand/5 border border-brand/20 rounded-lg p-3">
                <p className="text-xs text-ink-muted">
                  Add your own Gemini API key to use your personal quota for AI features. Your key is stored securely in your browser and never shared.
                </p>
              </div>

              {apiKeyMessage && (
                <div className={`text-sm p-3 rounded-lg flex items-start gap-2.5 ${
                  apiKeyMessage.includes('success') || apiKeyMessage.includes('saved') || apiKeyMessage.includes('removed')
                    ? 'bg-success/10 text-success'
                    : 'bg-error/10 text-error'
                }`}>
                  <Check className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="font-medium">{apiKeyMessage}</p>
                </div>
              )}

              <div>
                <label htmlFor="gemini-api-key" className="block text-sm font-medium text-ink mb-2">
                  Gemini API Key
                </label>
                <div className="relative">
                  <input
                    id="gemini-api-key"
                    type={showApiKey ? 'text' : 'password'}
                    value={geminiApiKey}
                    onChange={(e) => {
                      setGeminiApiKey(e.target.value);
                      if (apiKeyMessage) setApiKeyMessage('');
                    }}
                    placeholder="Paste your Gemini API key here"
                    className="w-full px-3 py-2 rounded-lg border border-line-soft bg-canvas text-ink text-sm placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition-all pr-10"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink transition-colors"
                    title={showApiKey ? 'Hide key' : 'Show key'}
                  >
                    {showApiKey ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-ink-muted mt-2">
                  Get your API key from{' '}
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand hover:underline"
                  >
                    Google AI Studio
                  </a>
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                {hasApiKey && (
                  <button
                    onClick={handleDeleteApiKey}
                    className="px-3 py-2 rounded-lg border border-error/30 text-error text-sm font-medium hover:bg-error/5 transition-colors duration-200 flex items-center justify-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Remove
                  </button>
                )}
                <button
                  onClick={() => {
                    setShowAISettings(false);
                    setApiKeyMessage('');
                  }}
                  className="flex-1 px-4 py-2 rounded-lg border border-line-soft text-ink text-sm font-medium hover:bg-surface-raised transition-colors duration-200"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    handleSaveApiKey();
                  }}
                  className="flex-1 px-4 py-2 rounded-lg bg-brand hover:bg-brand-hover text-on-brand text-sm font-medium transition-colors duration-200 flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

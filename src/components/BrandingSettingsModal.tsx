import React, { useState } from 'react';
import { Deal, BrandingConfig } from '../types';
import { Settings, Shield, Globe, Sparkles, Check, Lock } from 'lucide-react';
import { Button, Dialog, OverlayHeader } from './ui/primitives';

interface BrandingSettingsModalProps {
  deal: Deal;
  onClose: () => void;
  onUpdateBranding: (updatedBranding: BrandingConfig) => void;
}

export const BrandingSettingsModal: React.FC<BrandingSettingsModalProps> = ({
  deal,
  onClose,
  onUpdateBranding
}) => {
  const [branding, setBranding] = useState<BrandingConfig>(deal.branding);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateBranding(branding);
    onClose();
  };

  const titleId = 'branding-settings-title';

  return (
    <Dialog onClose={onClose} titleId={titleId} onSubmit={handleSave}>
      <OverlayHeader
        titleId={titleId}
        icon={<Settings className="w-5 h-5" />}
        title="White-label & firm admin settings"
        subtitle="Custom firm identity & Deal Coach policy"
        onClose={onClose}
      />

        <div className="p-6 space-y-4">
          
          {/* Logo Text */}
          <div>
            <label className="block text-xs font-bold text-ink-soft mb-1" htmlFor="branding-settings-modal-firm-logo-header-text-1">
              Firm Logo Header Text
            </label>
            <input id="branding-settings-modal-firm-logo-header-text-1"
              type="text"
              value={branding.logoText}
              onChange={(e) => setBranding({ ...branding, logoText: e.target.value })}
              className="w-full text-xs p-2.5 rounded-lg border border-line-strong bg-surface text-ink font-bold"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-ink-soft mb-1" htmlFor="branding-settings-modal-logo-subtext-subtitle-2">
              Logo Subtext / Subtitle
            </label>
            <input id="branding-settings-modal-logo-subtext-subtitle-2"
              type="text"
              value={branding.logoSubtext}
              onChange={(e) => setBranding({ ...branding, logoSubtext: e.target.value })}
              className="w-full text-xs p-2.5 rounded-lg border border-line-strong bg-surface text-ink font-medium text-ink-soft"
            />
          </div>

          {/* Color Selection */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-ink-soft mb-1" htmlFor="branding-settings-modal-primary-brand-color-3">
                Primary Brand Color
              </label>
              <div className="flex items-center space-x-2">
                <input id="branding-settings-modal-primary-brand-color-3"
                  type="color"
                  value={branding.primaryColor}
                  onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
                  className="w-8 h-8 rounded border cursor-pointer border-line-strong bg-surface"
                />
                <input
                  type="text"
                  aria-label="Primary brand colour hex value"
                  value={branding.primaryColor}
                  onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
                  className="flex-1 text-xs p-2 rounded border border-line-strong bg-surface text-ink font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink-soft mb-1" htmlFor="branding-settings-modal-accent-brand-color-4">
                Accent Brand Color
              </label>
              <div className="flex items-center space-x-2">
                <input id="branding-settings-modal-accent-brand-color-4"
                  type="color"
                  value={branding.accentColor}
                  onChange={(e) => setBranding({ ...branding, accentColor: e.target.value })}
                  className="w-8 h-8 rounded border cursor-pointer border-line-strong bg-surface"
                />
                <input
                  type="text"
                  aria-label="Accent brand colour hex value"
                  value={branding.accentColor}
                  onChange={(e) => setBranding({ ...branding, accentColor: e.target.value })}
                  className="flex-1 text-xs p-2 rounded border border-line-strong bg-surface text-ink font-mono"
                />
              </div>
            </div>
          </div>

          {/* Custom Domain (WL-3) */}
          <div>
            <label className="block text-xs font-bold text-ink-soft mb-1" htmlFor="branding-settings-modal-custom-domain-alias-wl-3-5">
              Custom Domain Alias (WL-3)
            </label>
            <div className="flex items-center space-x-1 text-xs text-ink-muted font-mono bg-subtle p-2.5 rounded-lg border border-line-strong">
              <Globe className="w-4 h-4 text-ink-muted" />
              <input id="branding-settings-modal-custom-domain-alias-wl-3-5"
                type="text"
                value={branding.customDomain}
                onChange={(e) => setBranding({ ...branding, customDomain: e.target.value })}
                className="w-full bg-transparent focus:outline-none font-bold text-ink"
              />
            </div>
          </div>

          {/* Deal Coach Kill Switch (AC-6) */}
          <div className="p-4 bg-subtle rounded-xl border border-line flex items-center justify-between">
            <div>
              <div className="font-bold text-xs text-ink flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-brand-ink" />
                <span>Deal Coach AI Assistant Status</span>
              </div>
              <p className="text-xs text-ink-muted mt-0.5">
                Firm-level & per-deal immediate kill switch (AC-6)
              </p>
            </div>

            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <span className="sr-only">Enable the Deal Coach AI assistant</span>
              <input
                type="checkbox"
                checked={branding.coachEnabled}
                onChange={(e) => setBranding({ ...branding, coachEnabled: e.target.checked })}
                className="sr-only peer"
              />
              {/* peer-focus-visible gives the switch a focus ring — the sr-only
                  input meant it previously had no visible focus state at all. */}
              <span className="w-11 h-6 bg-line-strong rounded-full peer-checked:bg-brand peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand transition-colors duration-200 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-surface after:border after:border-line-strong after:rounded-full after:h-5 after:w-5 after:transition-transform after:duration-200 peer-checked:after:translate-x-5" />
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-subtle border-t border-line flex justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="neutral" size="sm">
            Save white-label branding
          </Button>
        </div>
    </Dialog>
  );
};

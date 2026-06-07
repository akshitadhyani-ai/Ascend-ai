'use client';

import { useTheme } from 'next-themes';
import { useEffect } from 'react';
import { useResumeStore } from '@/store/resumeStore';
import { Button } from '@/components/ui/button';
import { X, Key, Trash2 } from 'lucide-react';
import type { AIModel } from '@/types';

interface SettingsModalProps {
  open:    boolean;
  onClose: () => void;
}

export default function SettingsModal({ open, onClose }: SettingsModalProps) {
  const { settings, updateSetting, resetSettings, clearHistory } = useResumeStore();
  const { setTheme, theme } = useTheme();

  // Sync store darkMode with next-themes on open
  useEffect(() => {
    if (open) setTheme(settings.darkMode ? 'dark' : 'light');
  }, [open, settings.darkMode, setTheme]);

  if (!open) return null;

  function handleDarkMode(checked: boolean) {
    updateSetting('darkMode', checked);
    setTheme(checked ? 'dark' : 'light');
  }

  function handleClearAll() {
    if (!confirm('Delete all history and reset settings?')) return;
    clearHistory();
    resetSettings();
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-card border border-border rounded-2xl w-[540px] max-w-[95vw] max-h-[85vh] overflow-y-auto p-7 relative animate-slide-up">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 className="font-heading text-lg font-bold mb-1">Settings</h2>
        <p className="text-sm text-muted-foreground mb-5">Configure your ResumeAI preferences</p>

        {/* API key notice */}
        <div className="rounded-xl border border-amber-500/25 bg-amber-500/8 p-4 mb-5">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-2">
            <Key className="h-3.5 w-3.5" /> OpenAI API Key
          </div>
          <p className="text-xs text-amber-300/80 leading-relaxed">
            Your API key is stored securely on the server via the <code className="font-mono bg-amber-500/10 px-1 rounded">OPENAI_API_KEY</code> environment variable.
            It is never exposed to the browser. AI features work automatically when the server has the key set.
          </p>
        </div>

        <div className="divide-y divide-border">
          <SettingRow
            label="Dark mode"
            description="Toggle between dark and light theme"
          >
            <Toggle checked={settings.darkMode} onChange={handleDarkMode} />
          </SettingRow>

          <SettingRow
            label="Auto-save drafts"
            description="Save resume to history after every generation"
          >
            <Toggle
              checked={settings.autosave}
              onChange={v => updateSetting('autosave', v)}
            />
          </SettingRow>

          <SettingRow
            label="AI model"
            description="GPT model used for all AI features"
          >
            <select
              value={settings.model}
              onChange={e => updateSetting('model', e.target.value as AIModel)}
              className="rounded-lg border border-input bg-secondary text-sm text-foreground px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand/40"
            >
              <option value="gpt-4.1">GPT-4.1 (recommended)</option>
              <option value="gpt-4o">GPT-4o (most capable)</option>
              <option value="gpt-4o-mini">GPT-4o Mini (fastest)</option>
            </select>
          </SettingRow>

          <SettingRow
            label="Export format"
            description="Default format when clicking Export"
          >
            <select
              value={settings.exportFmt}
              onChange={e => updateSetting('exportFmt', e.target.value as 'pdf' | 'html')}
              className="rounded-lg border border-input bg-secondary text-sm text-foreground px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand/40"
            >
              <option value="pdf">PDF</option>
              <option value="html">HTML</option>
            </select>
          </SettingRow>

          <div className="pt-4 flex justify-between items-center">
            <div>
              <div className="text-[13.5px] font-medium text-destructive">Clear all local data</div>
              <div className="text-xs text-muted-foreground mt-0.5">Removes history and resets all settings</div>
            </div>
            <Button size="sm" variant="danger" onClick={handleClearAll}>
              <Trash2 className="h-3.5 w-3.5" /> Clear data
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SettingRow({
  label, description, children,
}: {
  label:       string;
  description: string;
  children:    React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between py-3.5 gap-4">
      <div className="flex-1">
        <div className="text-[13.5px] font-medium text-foreground">{label}</div>
        <div className="text-xs text-muted-foreground mt-0.5">{description}</div>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-brand' : 'bg-muted/50 border border-border'}`}
    >
      <span
        className="absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform"
        style={{ left: '4px', transform: checked ? 'translateX(20px)' : 'translateX(0)' }}
      />
    </button>
  );
}

import { Shield, ShieldCheck, Heart, ShieldAlert, Download, Upload, Trash2 } from 'lucide-react';
import { SettingRow } from '@/components/SettingRow';
import { Sheet } from '@/components/Sheet';
import { useAppData } from '@/lib/AppDataContext';
import { useTheme } from '@/lib/theme';
import { exportConfig, parseImportedConfig } from '@/lib/storage';
import { useRef, useState } from 'react';

export function PrivacySettings({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data, replaceAll, resetAll } = useAppData();
  const { resolved } = useTheme();
  const fileRef = useRef<HTMLInputElement>(null);
  const [importMsg, setImportMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleImport = async (file: File) => {
    try {
      const text = await file.text();
      const next = parseImportedConfig(text);
      replaceAll(next);
      setImportMsg({ ok: true, text: 'Settings imported successfully.' });
    } catch {
      setImportMsg({ ok: false, text: 'Import failed: not a valid config file.' });
    }
  };

  return (
    <Sheet open={open} onClose={onClose} title="Privacy & Data">
      <div className="space-y-5">
        <div className="rounded-2xl bg-pink-50 dark:bg-pink-500/10 p-4 border border-pink-100 dark:border-pink-500/20">
          <div className="flex items-start gap-3">
            <ShieldCheck className="text-pink-500 shrink-0 mt-0.5" size={20} />
            <div>
              <p className="text-sm font-semibold text-pink-700 dark:text-pink-300">Local-only by design</p>
              <p className="text-xs text-pink-600/80 dark:text-pink-400/80 mt-1 leading-relaxed">
                Every keystroke is processed on your device. Nothing is transmitted to any server — no analytics, no
                logging, no typed content ever leaves your phone.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-amber-50 dark:bg-amber-500/10 p-4 border border-amber-100 dark:border-amber-500/20">
          <div className="flex items-start gap-3">
            <ShieldAlert className="text-amber-500 shrink-0 mt-0.5" size={20} />
            <div>
              <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">About Android's warning</p>
              <p className="text-xs text-amber-700/80 dark:text-amber-400/80 mt-1 leading-relaxed leading-[150%]">
                When you enable any keyboard, Android shows: "This keyboard can collect everything you type, including
                passwords." This is a standard system warning shown for <em>all</em> third-party keyboards. OK Police
                Keyboard has no internet permission and no analytics — the warning is a precaution, not a report about
                this app.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <SettingRow
            label="Process text locally"
            description="Detection and replacement run 100% on-device. Always on."
            checked
            onChange={() => undefined}
            disabled
          />
          <SettingRow
            label="Share anonymous analytics"
            description="Off by default. This app never collects typed content."
            checked={false}
            onChange={() => undefined}
            disabled
          />
        </div>

        <div className="pt-2 border-t border-ink-200 dark:border-white/10 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Your data</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => exportConfig(data)}
              className="flex items-center justify-center gap-2 rounded-xl border border-ink-200 dark:border-white/10 py-2.5 text-sm font-medium text-ink-700 dark:text-ink-200 hover:bg-ink-100 dark:hover:bg-white/10 transition-colors"
            >
              <Download size={15} /> Export
            </button>
            <button
              onClick={() => fileRef.current?.click()}
              className="flex items-center justify-center gap-2 rounded-xl border border-ink-200 dark:border-white/10 py-2.5 text-sm font-medium text-ink-700 dark:text-ink-200 hover:bg-ink-100 dark:hover:bg-white/10 transition-colors"
            >
              <Upload size={15} /> Import
            </button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleImport(f);
              e.target.value = '';
            }}
          />
          {importMsg && (
            <p className={`text-xs ${importMsg.ok ? 'text-emerald-500' : 'text-rose-500'}`}>{importMsg.text}</p>
          )}
          <p className="text-xs text-ink-400 dark:text-ink-500 leading-relaxed">
            Theme preference: <span className="font-medium text-ink-600 dark:text-ink-300">{resolved}</span> · Storage:
            this device only
          </p>
        </div>

        <div className="pt-2 border-t border-ink-200 dark:border-white/10">
          {confirmReset ? (
            <div className="rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 p-3">
              <p className="text-sm font-medium text-rose-700 dark:text-rose-300">Erase everything?</p>
              <p className="text-xs text-rose-600/80 dark:text-rose-400/80 mt-0.5">
                Suggestions, triggers, stats and preferences will be reset to defaults.
              </p>
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => {
                    resetAll();
                    setConfirmReset(false);
                  }}
                  className="flex-1 rounded-lg bg-rose-500 text-white text-sm font-semibold py-2 hover:bg-rose-600 transition-colors"
                >
                  Yes, reset
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 rounded-lg border border-ink-200 dark:border-white/10 text-sm font-medium py-2 text-ink-600 dark:text-ink-300 hover:bg-ink-100 dark:hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setConfirmReset(true)}
              className="flex items-center gap-2 text-sm font-medium text-rose-500 hover:text-rose-600 transition-colors"
            >
              <Trash2 size={15} /> Reset all app data
            </button>
          )}
        </div>

        <div className="flex items-center justify-center gap-1.5 pt-2 text-xs text-ink-400">
          <Heart size={12} className="text-pink-400" />
          <span>OK Police Keyboard — Sondhi Edition</span>
        </div>
      </div>
    </Sheet>
  );
}

export function PrivacyShieldBadge() {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/20 px-2.5 py-1">
      <Shield size={11} className="text-emerald-500" />
      <span className="text-[10px] font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
        Local only
      </span>
    </div>
  );
}

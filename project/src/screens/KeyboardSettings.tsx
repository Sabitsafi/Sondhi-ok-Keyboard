import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard as KeyboardIcon } from 'lucide-react';
import { useAppData } from '@/lib/AppDataContext';
import { useTheme } from '@/lib/theme';
import { detectLastWord } from '@/lib/detection';
import { DemoKeyboard } from '@/components/DemoKeyboard';
import { SettingRow } from '@/components/SettingRow';
import { Sheet } from '@/components/Sheet';

export function KeyboardSettings() {
  const { data, updateKeyboard, bumpStats } = useAppData();
  const { resolved, mode, setMode } = useTheme();
  const kb = data.keyboard;
  const [buffer, setBuffer] = useState('');
    const [heightOpen, setHeightOpen] = useState(false);
  const saveTimer = useRef<number | null>(null);

  const activeTriggerWords = data.triggers.filter((t) => t.enabled).map((t) => t.word);
  const matched = detectLastWord(buffer, activeTriggerWords);

  const suggestions = matched
    ? data.suggestions
        .filter((s) => s.enabled)
        .slice(0, 3)
        .map((s) => ({ id: s.id, text: s.text, trigger: matched }))
    : [];

  // Persist on release rather than every keystroke.
  const persistHeight = useCallback(
    (v: number) => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
      saveTimer.current = window.setTimeout(() => updateKeyboard({ heightPct: v }), 350);
    },
    [updateKeyboard]
  );

  useEffect(() => () => {
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
  }, []);

  const onKey = (key: string) => {
    if (key === '\n') {
      setBuffer('');
      return;
    }
    setBuffer((b) => (b + key).slice(-120));
  };

  const onSuggestion = (s: { text: string }) => {
    setBuffer((b) => {
      const trimmed = b.replace(/\s+$/, '');
      const lastSpace = trimmed.lastIndexOf(' ');
      const prefix = lastSpace === -1 ? '' : trimmed.slice(0, lastSpace + 1);
      return (prefix + s.text).slice(-140);
    });
    bumpStats({ replacements: 1 });
  };

  return (
    <div className="space-y-5">
      <div className="card">
        <div className="flex items-center gap-2">
          <KeyboardIcon size={18} className="text-pink-500" />
          <h1 className="font-display text-lg font-bold text-ink-900 dark:text-white">Keyboard Settings</h1>
        </div>
        <p className="text-sm text-ink-500 dark:text-ink-400 mt-1 leading-relaxed">
          Tune the layout the keyboard will use. Changes are saved on this device and applied to the native keyboard.
        </p>
      </div>

      <div className="card divide-y divide-ink-100 dark:divide-white/[0.06]">
        <h2 className="pb-2 text-xs font-semibold uppercase tracking-wide text-ink-400">Layout</h2>
        <SettingRow
          label="Number row"
          description="Show 1–0 above the letters."
          checked={kb.numberRow}
          onChange={(v) => updateKeyboard({ numberRow: v })}
        />
        <SettingRow
          label="Symbols keyboard"
          description="Access !#1 page with punctuation and marks."
          checked={kb.symbolsPage}
          onChange={(v) => updateKeyboard({ symbolsPage: v })}
        />
        <SettingRow
          label="Emoji support"
          description="Emoji strip above the letter keys."
          checked={kb.emojiSupport}
          onChange={(v) => updateKeyboard({ emojiSupport: v })}
        />
        <div className="flex items-center justify-between gap-4 py-3.5">
          <div>
            <p className="text-sm font-medium text-ink-900 dark:text-white">Keyboard height</p>
            <p className="text-xs text-ink-500 dark:text-ink-400 mt-0.5">{kb.heightPct}% of screen</p>
          </div>
          <button
            onClick={() => setHeightOpen(true)}
            className="rounded-full bg-gradient-to-r from-pink-500 to-purple-500 px-4 py-1.5 text-xs font-semibold text-white shadow-md transition-transform active:scale-95"
          >
            Adjust
          </button>
        </div>
      </div>

      <div className="card divide-y divide-ink-100 dark:divide-white/[0.06]">
        <h2 className="pb-2 text-xs font-semibold uppercase tracking-wide text-ink-400">Feedback</h2>
        <SettingRow
          label="Key press sound"
          description="Subtle click on every tap."
          checked={kb.soundEnabled}
          onChange={(v) => updateKeyboard({ soundEnabled: v })}
        />
        <SettingRow
          label="Vibration"
          description="Light haptic buzz on key press."
          checked={kb.vibrationEnabled}
          onChange={(v) => updateKeyboard({ vibrationEnabled: v })}
        />
      </div>

      <div className="card">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-400">Keyboard theme</h2>
        <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">Match the keyboard's look to this app.</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {(['light', 'dark', 'system'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`rounded-xl border py-2.5 text-xs font-semibold capitalize transition-all ${
                mode === m
                  ? 'border-pink-400 bg-pink-50 dark:bg-pink-500/15 text-pink-600 dark:text-pink-300 shadow-sm'
                  : 'border-ink-200 dark:border-white/10 text-ink-500 dark:text-ink-400 hover:border-pink-300'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-ink-400">Currently using {resolved} mode.</p>
      </div>

      <div className="card !p-0 overflow-hidden">
        <div className="px-4 py-3 border-b border-ink-200 dark:border-white/10">
          <h2 className="font-display font-semibold text-ink-900 dark:text-white">Layout preview</h2>
          <p className="text-xs text-ink-500 dark:text-ink-400">Exactly how your keys will look and respond</p>
        </div>
        <div className="bg-ink-50 dark:bg-white/[0.03] px-3 pt-3 pb-6">
          <DemoKeyboard
            suggestions={suggestions}
            numberRow={kb.numberRow}
            heightPct={kb.heightPct}
            soundOn={kb.soundEnabled}
            vibeOn={kb.vibrationEnabled}
            onKey={onKey}
            onBackspace={() => setBuffer((b) => b.slice(0, -1))}
            onSuggestion={onSuggestion}
            onEmoji={(e) => setBuffer((b) => (b + e).slice(-120))}
          />
        </div>
      </div>

      <Sheet open={heightOpen} onClose={() => setHeightOpen(false)} title="Keyboard height">
        <div className="px-1">
          <input
            type="range"
            min={30}
            max={60}
            step={1}
            value={kb.heightPct}
            onChange={(e) => {
              const v = Number(e.target.value);
              updateKeyboard({ heightPct: v });
              persistHeight(v);
            }}
            className="w-full accent-pink-500"
            aria-label="Keyboard height percentage"
          />
          <div className="mt-1 flex justify-between text-xs text-ink-400">
            <span>30% (compact)</span>
            <span className="font-semibold text-pink-500">{kb.heightPct}%</span>
            <span>60% (tall)</span>
          </div>
          <p className="mt-3 text-xs text-ink-500 dark:text-ink-400 leading-relaxed">
            Taller keys are easier to hit; shorter ones leave more room for the conversation. Samsung phones with One
            UI handle both well.
          </p>
        </div>
      </Sheet>
    </div>
  );
}

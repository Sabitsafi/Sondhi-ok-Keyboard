import { useMemo, useState } from 'react';
import { FlaskConical } from 'lucide-react';
import { useAppData } from '@/lib/AppDataContext';
import { detectLastWord, applySuggestionToText } from '@/lib/detection';
import { DemoKeyboard } from '@/components/DemoKeyboard';

export function KeyboardDemo() {
  const { data, bumpStats } = useAppData();
  const [buffer, setBuffer] = useState('');

  const activeTriggerWords = useMemo(() => data.triggers.filter((t) => t.enabled).map((t) => t.word), [data.triggers]);
  const matched = detectLastWord(buffer, activeTriggerWords);

  const suggestions = matched
    ? data.suggestions
        .filter((s) => s.enabled)
        .slice(0, 3)
        .map((s) => ({ id: s.id, text: s.text, trigger: matched }))
    : [];

  const onKey = (key: string) => {
    if (key === '\n') {
      setBuffer('');
      return;
    }
    setBuffer((b) => (b + key).slice(-140));
  };

  const onSuggestion = (s: { text: string }) => {
    setBuffer((b) => applySuggestionToText(b, s.text).trimEnd().slice(-140));
    bumpStats({ replacements: 1 });
  };

  return (
    <div className="space-y-5">
      <div className="card">
        <div className="flex items-center gap-2">
          <FlaskConical size={18} className="text-pink-500" />
          <h1 className="font-display text-lg font-bold text-ink-900 dark:text-white">Keyboard Playground</h1>
        </div>
        <p className="text-sm text-ink-500 dark:text-ink-400 mt-1 leading-relaxed">
          This is a web preview, not a real system keyboard. Tap keys to see how "ok", "okay", "k" and "kk" light up
          the suggestion bar — exactly how the native Android keyboard will behave.
        </p>
        <div className="mt-3 rounded-xl bg-ink-100/70 dark:bg-white/[0.05] p-3">
          <p className="text-xs text-ink-500 dark:text-ink-400 leading-relaxed">
            <span className="font-semibold text-ink-700 dark:text-ink-200">How the real one works:</span> once the OK
            Police keyboard is installed and enabled on your phone, this same detection runs inside any app — WhatsApp,
            Messenger, SMS — with your saved suggestions.
          </p>
        </div>
      </div>

      <div className="card !p-0 overflow-hidden">
        <div className="bg-ink-50 dark:bg-white/[0.03] px-3 pt-3 pb-6">
          <DemoKeyboard
            suggestions={suggestions}
            numberRow={data.keyboard.numberRow}
            heightPct={data.keyboard.heightPct}
            soundOn={data.keyboard.soundEnabled}
            vibeOn={data.keyboard.vibrationEnabled}
                        symbolsPage={data.keyboard.symbolsPage}
                        emojiSupport={data.keyboard.emojiSupport}
            onKey={onKey}
            onBackspace={() => setBuffer((b) => b.slice(0, -1))}
            onSuggestion={onSuggestion}
            onEmoji={(e) => setBuffer((b) => (b + e).slice(-140))}
          />
        </div>
      </div>

      <div className="card">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-400">Detection rules</h2>
        <ul className="mt-2 space-y-1.5 text-xs text-ink-500 dark:text-ink-400 leading-relaxed">
          <li className="flex gap-2">
            <span className="text-emerald-500 font-bold">✓</span> "ok" after a space or at the start fires the bar
          </li>
          <li className="flex gap-2">
            <span className="text-emerald-500 font-bold">✓</span> "Okayyy" keeps its own style — "okay" matches the stem
          </li>
          <li className="flex gap-2">
            <span className="text-rose-500 font-bold">✕</span> "token" never fires "ok" — matching is whole-word only
          </li>
          <li className="flex gap-2">
            <span className="text-rose-500 font-bold">✕</span> Nothing is sent anywhere; everything stays on the device
          </li>
        </ul>
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Plus, Trash2, ChevronUp, ChevronDown, MessageCircleHeart } from 'lucide-react';
import { useAppData } from '@/lib/AppDataContext';
import { Switch } from '@/components/Switch';

export function Suggestions() {
  const { data, addSuggestion, updateSuggestion, deleteSuggestion, reorderSuggestion } = useAppData();
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');

  const enabledCount = useMemo(() => data.suggestions.filter((s) => s.enabled).length, [data.suggestions]);

  const submit = () => {
    const clean = draft.trim();
    if (!clean) return;
    if (clean.length > 120) {
      setError('Keep it under 120 characters.');
      return;
    }
    if (data.suggestions.some((s) => s.text.toLowerCase() === clean.toLowerCase())) {
      setError('That suggestion already exists.');
      return;
    }
    addSuggestion(clean);
    setDraft('');
    setError('');
  };

  return (
    <div className="space-y-5">
      <div className="card">
        <div className="flex items-center gap-2">
          <MessageCircleHeart size={18} className="text-pink-500" />
          <h1 className="font-display text-lg font-bold text-ink-900 dark:text-white">Replacement Suggestions</h1>
        </div>
        <p className="text-sm text-ink-500 dark:text-ink-400 mt-1 leading-relaxed">
          When the keyboard spots a trigger word, these appear above it. Nothing is ever replaced automatically — you
          always pick the one you want.
        </p>
        <p className="mt-2 text-xs font-medium text-purple-500 dark:text-purple-400">
          {enabledCount} of {data.suggestions.length} active
        </p>
      </div>

      <div className="card">
        <label className="text-xs font-semibold uppercase tracking-wide text-ink-400">Add your own</label>
        <div className="mt-2 flex gap-2">
          <input
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setError('');
            }}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            maxLength={140}
            placeholder="e.g. Miss you jaan 🥺"
            className="flex-1 min-w-0 rounded-xl border border-ink-200 dark:border-white/10 bg-ink-50 dark:bg-white/[0.06] px-3.5 py-2.5 text-sm text-ink-900 dark:text-white placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-pink-400/60 transition-shadow"
          />
          <button
            onClick={submit}
            disabled={!draft.trim()}
            aria-label="Add suggestion"
            className="shrink-0 flex h-[42px] w-[42px] items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-purple-500 text-white shadow-md transition-all hover:shadow-lg active:scale-95 disabled:opacity-40 disabled:shadow-none"
          >
            <Plus size={18} />
          </button>
        </div>
        {error && <p className="mt-1.5 text-xs text-rose-500">{error}</p>}
      </div>

      <div className="card !p-2">
        {data.suggestions.length === 0 && (
          <p className="px-3 py-6 text-center text-sm text-ink-400">No suggestions yet. Add one above.</p>
        )}
        {data.suggestions.map((s, i) => (
          <div
            key={s.id}
            className="group flex items-center gap-2 rounded-xl px-2.5 py-2.5 hover:bg-ink-100/70 dark:hover:bg-white/[0.04] transition-colors"
          >
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${s.enabled ? 'bg-pink-500' : 'bg-ink-300 dark:bg-ink-600'}`}
            />
            <p className={`flex-1 min-w-0 truncate text-sm ${s.enabled ? 'text-ink-900 dark:text-white' : 'text-ink-400 line-through'}`}>
              {s.text}
            </p>
            {s.custom && (
              <span className="shrink-0 rounded-full bg-purple-100 dark:bg-purple-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-purple-500 dark:text-purple-400">
                Custom
              </span>
            )}
            <div className="flex flex-col shrink-0">
              <button
                onClick={() => reorderSuggestion(s.id, -1)}
                disabled={i === 0}
                aria-label="Move up"
                className="text-ink-400 hover:text-pink-500 disabled:opacity-25 transition-colors"
              >
                <ChevronUp size={14} />
              </button>
              <button
                onClick={() => reorderSuggestion(s.id, 1)}
                disabled={i === data.suggestions.length - 1}
                aria-label="Move down"
                className="text-ink-400 hover:text-pink-500 disabled:opacity-25 transition-colors"
              >
                <ChevronDown size={14} />
              </button>
            </div>
            <Switch
              checked={s.enabled}
              onChange={(v) => updateSuggestion(s.id, { enabled: v })}
              label={`Enable ${s.text}`}
            />
            <button
              onClick={() => deleteSuggestion(s.id)}
              aria-label={`Delete ${s.text}`}
              className="shrink-0 p-1 text-ink-300 hover:text-rose-500 dark:text-ink-600 transition-colors"
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Plus, Trash2, Target, ShieldQuestion } from 'lucide-react';
import { useAppData } from '@/lib/AppDataContext';
import { Switch } from '@/components/Switch';

export function Triggers() {
  const { data, addTrigger, updateTrigger, deleteTrigger } = useAppData();
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');

  const activeCount = data.triggers.filter((t) => t.enabled).length;

  const submit = () => {
    const clean = draft.trim().toLowerCase();
    if (!clean) return;
    if (!/^[\p{L}\p{N}]{1,12}$/u.test(clean)) {
      setError('Use letters or numbers only, up to 12 characters.');
      return;
    }
    const ok = addTrigger(clean);
    if (!ok) {
      setError('That trigger already exists.');
      return;
    }
    setDraft('');
    setError('');
  };

  return (
    <div className="space-y-5">
      <div className="card">
        <div className="flex items-center gap-2">
          <Target size={18} className="text-pink-500" />
          <h1 className="font-display text-lg font-bold text-ink-900 dark:text-white">Trigger Words</h1>
        </div>
        <p className="text-sm text-ink-500 dark:text-ink-400 mt-1 leading-relaxed">
          These words wake the suggestion bar. Matching happens on whole words only — "ok" fires, but the "ok" inside
          "token" never does.
        </p>
        <p className="mt-2 text-xs font-medium text-purple-500 dark:text-purple-400">
          {activeCount} of {data.triggers.length} enabled
        </p>
      </div>

      <div className="card">
        <label className="text-xs font-semibold uppercase tracking-wide text-ink-400">Add a trigger</label>
        <div className="mt-2 flex gap-2">
          <input
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setError('');
            }}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            maxLength={12}
            placeholder="e.g. hmmm"
            className="flex-1 min-w-0 rounded-xl border border-ink-200 dark:border-white/10 bg-ink-50 dark:bg-white/[0.06] px-3.5 py-2.5 text-sm text-ink-900 dark:text-white placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-pink-400/60 transition-shadow"
          />
          <button
            onClick={submit}
            disabled={!draft.trim()}
            aria-label="Add trigger"
            className="shrink-0 flex h-[42px] w-[42px] items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-purple-500 text-white shadow-md transition-all hover:shadow-lg active:scale-95 disabled:opacity-40 disabled:shadow-none"
          >
            <Plus size={18} />
          </button>
        </div>
        {error && <p className="mt-1.5 text-xs text-rose-500">{error}</p>}
      </div>

      <div className="card !p-2">
        {data.triggers.map((t) => (
          <div
            key={t.id}
            className="flex items-center gap-3 rounded-xl px-2.5 py-3 hover:bg-ink-100/70 dark:hover:bg-white/[0.04] transition-colors"
          >
            <span className="flex h-9 min-w-[52px] items-center justify-center rounded-lg bg-gradient-to-br from-pink-500/10 to-purple-500/10 border border-pink-200/50 dark:border-pink-500/20 px-2">
              <span className="text-sm font-bold text-pink-600 dark:text-pink-400">{t.word}</span>
            </span>
            {t.custom && (
              <span className="rounded-full bg-purple-100 dark:bg-purple-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-purple-500 dark:text-purple-400">
                Custom
              </span>
            )}
            <span className="flex-1" />
            <Switch checked={t.enabled} onChange={(v) => updateTrigger(t.id, { enabled: v })} label={`Enable ${t.word}`} />
            <button
              onClick={() => deleteTrigger(t.id)}
              aria-label={`Delete ${t.word}`}
              className="p-1 text-ink-300 hover:text-rose-500 dark:text-ink-600 transition-colors"
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>

      <div className="card flex gap-3">
        <ShieldQuestion size={18} className="text-purple-400 shrink-0 mt-0.5" />
        <p className="text-xs text-ink-500 dark:text-ink-400 leading-relaxed">
          Case doesn't matter: "ok", "Ok" and "OK" all match the same trigger. Disabled triggers stay saved so you can
          flip them back on anytime.
        </p>
      </div>
    </div>
  );
}

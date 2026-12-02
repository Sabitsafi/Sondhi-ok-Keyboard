import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AppData, DATA_VERSION, DEFAULT_DATA, Suggestion, Trigger } from '@/lib/types';
import { clearStoredData, loadData, saveData } from '@/lib/storage';

interface AppDataCtx {
  data: AppData;
  update: (patch: Partial<AppData>) => void;
  updateKeyboard: (patch: Partial<AppData['keyboard']>) => void;
  bumpStats: (patch: Partial<AppData['stats']>) => void;
  addTrigger: (word: string) => boolean;
  updateTrigger: (id: string, patch: Partial<Trigger>) => void;
  deleteTrigger: (id: string) => void;
  reorderTrigger: (id: string, dir: -1 | 1) => void;
  addSuggestion: (text: string) => void;
  updateSuggestion: (id: string, patch: Partial<Suggestion>) => void;
  deleteSuggestion: (id: string) => void;
  reorderSuggestion: (id: string, dir: -1 | 1) => void;
  replaceAll: (next: AppData) => void;
  resetAll: () => void;
  resetStats: () => void;
}

const Ctx = createContext<AppDataCtx | null>(null);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(() => loadData());

  useEffect(() => {
    saveData(data);
  }, [data]);

  const update = useCallback((patch: Partial<AppData>) => {
    setData((d) => ({ ...d, ...patch, version: DATA_VERSION }));
  }, []);

  const updateKeyboard = useCallback((patch: Partial<AppData['keyboard']>) => {
    setData((d) => ({ ...d, keyboard: { ...d.keyboard, ...patch } }));
  }, []);

  const bumpStats = useCallback((patch: Partial<AppData['stats']>) => {
    setData((d) => ({
      ...d,
      stats: {
        detections: d.stats.detections + (patch.detections ?? 0),
        replacements: d.stats.replacements + (patch.replacements ?? 0),
      },
    }));
  }, []);

  const addTrigger = useCallback((word: string) => {
    const clean = word.trim().toLowerCase();
    if (!clean) return false;
    let added = false;
    setData((d) => {
      if (d.triggers.some((t) => t.word.toLowerCase() === clean)) return d;
      added = true;
      const item: Trigger = {
        id: `trg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        word: clean,
        enabled: true,
        custom: true,
      };
      return { ...d, triggers: [...d.triggers, item] };
    });
    return added;
  }, []);

  const updateTrigger = useCallback((id: string, patch: Partial<Trigger>) => {
    setData((d) => ({
      ...d,
      triggers: d.triggers.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  }, []);

  const deleteTrigger = useCallback((id: string) => {
    setData((d) => ({ ...d, triggers: d.triggers.filter((t) => t.id !== id) }));
  }, []);

  const reorderTrigger = useCallback((id: string, dir: -1 | 1) => {
    setData((d) => {
      const idx = d.triggers.findIndex((t) => t.id === id);
      const to = idx + dir;
      if (idx === -1 || to < 0 || to >= d.triggers.length) return d;
      const triggers = [...d.triggers];
      const [item] = triggers.splice(idx, 1);
      triggers.splice(to, 0, item);
      return { ...d, triggers };
    });
  }, []);

  const addSuggestion = useCallback((text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setData((d) => {
      const item: Suggestion = {
        id: `sug-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text: clean,
        enabled: true,
        custom: true,
      };
      return { ...d, suggestions: [...d.suggestions, item] };
    });
  }, []);

  const updateSuggestion = useCallback((id: string, patch: Partial<Suggestion>) => {
    setData((d) => ({
      ...d,
      suggestions: d.suggestions.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  }, []);

  const deleteSuggestion = useCallback((id: string) => {
    setData((d) => ({ ...d, suggestions: d.suggestions.filter((s) => s.id !== id) }));
  }, []);

  const reorderSuggestion = useCallback((id: string, dir: -1 | 1) => {
    setData((d) => {
      const idx = d.suggestions.findIndex((s) => s.id === id);
      const to = idx + dir;
      if (idx === -1 || to < 0 || to >= d.suggestions.length) return d;
      const suggestions = [...d.suggestions];
      const [item] = suggestions.splice(idx, 1);
      suggestions.splice(to, 0, item);
      return { ...d, suggestions };
    });
  }, []);

  const replaceAll = useCallback((next: AppData) => {
    setData({ ...DEFAULT_DATA, ...next, version: DATA_VERSION });
  }, []);

  const resetAll = useCallback(() => {
    clearStoredData();
    setData({ ...DEFAULT_DATA });
  }, []);

  const resetStats = useCallback(() => {
    setData((d) => ({ ...d, stats: { detections: 0, replacements: 0 } }));
  }, []);

  const value = useMemo<AppDataCtx>(
    () => ({
      data,
      update,
      updateKeyboard,
      bumpStats,
      addTrigger,
      updateTrigger,
      deleteTrigger,
      reorderTrigger,
      addSuggestion,
      updateSuggestion,
      deleteSuggestion,
      reorderSuggestion,
      replaceAll,
      resetAll,
      resetStats,
    }),
    [
      data,
      update,
      updateKeyboard,
      bumpStats,
      addTrigger,
      updateTrigger,
      deleteTrigger,
      reorderTrigger,
      addSuggestion,
      updateSuggestion,
      deleteSuggestion,
      reorderSuggestion,
      replaceAll,
      resetAll,
      resetStats,
    ]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppData(): AppDataCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAppData must be used inside AppDataProvider');
  return ctx;
}

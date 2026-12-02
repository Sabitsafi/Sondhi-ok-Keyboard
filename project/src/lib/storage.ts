import { AppData, DATA_VERSION, DEFAULT_DATA } from './types';

const STORAGE_KEY = 'okpolice.settings.v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_DATA };
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return { ...DEFAULT_DATA };
    return {
      ...DEFAULT_DATA,
      ...parsed,
      version: DATA_VERSION,
      keyboard: { ...DEFAULT_DATA.keyboard, ...(isRecord(parsed.keyboard) ? parsed.keyboard : {}) },
      stats: { ...DEFAULT_DATA.stats, ...(isRecord(parsed.stats) ? parsed.stats : {}) },
      triggers: Array.isArray(parsed.triggers) ? parsed.triggers : DEFAULT_DATA.triggers,
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : DEFAULT_DATA.suggestions,
    };
  } catch {
    return { ...DEFAULT_DATA };
  }
}

export function saveData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage full or unavailable: keep the session working in memory.
  }
}

export function exportConfig(data: AppData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ok-police-keyboard-config.json';
  a.click();
  URL.revokeObjectURL(url);
}

export function parseImportedConfig(text: string): AppData {
  const parsed: unknown = JSON.parse(text);
  if (!isRecord(parsed) || !Array.isArray(parsed.triggers) || !Array.isArray(parsed.suggestions)) {
    throw new Error('This file does not look like an OK Police Keyboard config.');
  }
  return {
    ...DEFAULT_DATA,
    ...parsed,
    version: DATA_VERSION,
    keyboard: { ...DEFAULT_DATA.keyboard, ...(isRecord(parsed.keyboard) ? parsed.keyboard : {}) },
    stats: { ...DEFAULT_DATA.stats, ...(isRecord(parsed.stats) ? parsed.stats : {}) },
  };
}

export function clearStoredData(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore removal failures.
  }
}

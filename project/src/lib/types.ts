export interface Trigger {
  id: string;
  word: string;
  enabled: boolean;
  custom: boolean;
}

export interface Suggestion {
  id: string;
  text: string;
  enabled: boolean;
  custom: boolean;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface KeyboardPrefs {
  numberRow: boolean;
  symbolsPage: boolean;
  emojiSupport: boolean;
  heightPct: number;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export interface Stats {
  detections: number;
  replacements: number;
}

export interface AppData {
  version: number;
  keyboardEnabled: boolean;
  theme: ThemeMode;
  triggers: Trigger[];
  suggestions: Suggestion[];
  keyboard: KeyboardPrefs;
  stats: Stats;
}

export const DATA_VERSION = 1;

export const DEFAULT_TRIGGERS: Trigger[] = [
  { id: 'trg-ok', word: 'ok', enabled: true, custom: false },
  { id: 'trg-okay', word: 'okay', enabled: true, custom: false },
  { id: 'trg-k', word: 'k', enabled: true, custom: false },
  { id: 'trg-kk', word: 'kk', enabled: true, custom: false },
];

export const DEFAULT_SUGGESTIONS: Suggestion[] = [
  { id: 'sug-1', text: 'Achhaaa jaan ❤️', enabled: true, custom: false },
  { id: 'sug-2', text: 'Bujhchi shona 🥺', enabled: true, custom: false },
  { id: 'sug-3', text: 'Okayyy babyyy ❤️', enabled: true, custom: false },
  { id: 'sug-4', text: 'Hmmm, bolo jaan', enabled: true, custom: false },
  { id: 'sug-5', text: 'Thik ache, shona', enabled: true, custom: false },
  { id: 'sug-6', text: 'I understand, love ❤️', enabled: true, custom: false },
];

export const DEFAULT_DATA: AppData = {
  version: DATA_VERSION,
  keyboardEnabled: false,
  theme: 'system',
  triggers: DEFAULT_TRIGGERS,
  suggestions: DEFAULT_SUGGESTIONS,
  keyboard: {
    numberRow: true,
    symbolsPage: true,
    emojiSupport: true,
    heightPct: 42,
    soundEnabled: true,
    vibrationEnabled: true,
  },
  stats: { detections: 0, replacements: 0 },
};

export function makeId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${rand}`;
}

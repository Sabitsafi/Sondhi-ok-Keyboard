import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowBigUp, CornerDownLeft, Delete, Lock, Smile } from 'lucide-react';

export interface DemoSuggestion {
  id: string;
  text: string;
  trigger: string;
}

const LETTER_ROWS: string[][] = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

const NUMBER_ROW = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

const SYMBOLS_1: string[][] = [
  NUMBER_ROW,
  ['@', '#', '$', '_', '&', '-', '+', '(', ')', '/'],
  ['*', '"', "'", ':', ';', '!', '?'],
];

const SYMBOLS_2: string[][] = [
  ['~', '`', '|', '•', '√', 'π', '÷', '×', '¶', '∆'],
  ['£', '¢', '€', '¥', '^', '°', '=', '{', '}', '\\'],
  ['%', '©', '®', '™', '✓', '[', ']'],
];

const EMOJIS = [
  '❤️', '🥰', '😘', '😍', '🥺', '😊', '😂', '😭',
  '🫶', '💕', '💖', '💗', '💘', '💝', '🤍', '💜',
  '😉', '😎', '🤗', '😴', '😡', '🙄', '😏', '😅',
  '🥹', '😌', '😇', '🤭', '😋', '😢', '😤', '🤔',
  '👍', '🙏', '🤝', '👏', '🔥', '✨', '🌹', '🎉',
];

type Page = 'letters' | 'sym1' | 'sym2' | 'emoji';
type Shift = 'off' | 'once' | 'lock';
type Variant = 'letter' | 'modifier' | 'accent' | 'ghost';

interface Props {
  suggestions: DemoSuggestion[];
  numberRow: boolean;
  heightPct: number;
  soundOn: boolean;
  vibeOn: boolean;
  symbolsPage?: boolean;
  emojiSupport?: boolean;
  onKey: (key: string) => void;
  onBackspace: () => void;
  onSuggestion: (s: DemoSuggestion) => void;
  onEmoji: (e: string) => void;
}

// One shared AudioContext — creating one per keypress is slow and gets blocked on phones.
let sharedAudio: AudioContext | null = null;
function playClick() {
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    if (!sharedAudio) sharedAudio = new Ctor();
    if (sharedAudio.state === 'suspended') void sharedAudio.resume();
    const osc = sharedAudio.createOscillator();
    const gain = sharedAudio.createGain();
    const t = sharedAudio.currentTime;
    osc.frequency.value = 420;
    gain.gain.setValueAtTime(0.05, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
    osc.connect(gain).connect(sharedAudio.destination);
    osc.start(t);
    osc.stop(t + 0.045);
  } catch {
    // Audio unavailable.
  }
}

interface KeyCapProps {
  label: React.ReactNode;
  onPress: () => void;
  onFeedback: () => void;
  height: number;
  flex?: number;
  variant?: Variant;
  active?: boolean;
  repeat?: boolean;
  preview?: string;
  ariaLabel?: string;
}

// Defined at module level so React keeps the same button between renders.
// (Defining it inside the keyboard re-created every key on each tap, which made taps feel laggy.)
function KeyCap({
  label,
  onPress,
  onFeedback,
  height,
  flex = 1,
  variant = 'letter',
  active = false,
  repeat = false,
  preview,
  ariaLabel,
}: KeyCapProps) {
  const [down, setDown] = useState(false);
  const timers = useRef<{ start?: number; loop?: number }>({});

  const fire = () => {
    onFeedback();
    onPress();
  };
  const fireRef = useRef(fire);
  fireRef.current = fire;

  const stop = useCallback(() => {
    window.clearTimeout(timers.current.start);
    window.clearInterval(timers.current.loop);
    timers.current = {};
    setDown(false);
  }, []);

  useEffect(
    () => () => {
      window.clearTimeout(timers.current.start);
      window.clearInterval(timers.current.loop);
    },
    [],
  );

  const handleDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    setDown(true);
    fireRef.current();
    if (repeat) {
      timers.current.start = window.setTimeout(() => {
        timers.current.loop = window.setInterval(() => fireRef.current(), 55);
      }, 380);
    }
  };

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onPointerDown={handleDown}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      // Real taps are handled on pointer-down for instant response; this only serves
      // keyboard users (Enter/Space), which report detail === 0.
      onClick={(e) => {
        if (e.detail === 0) fireRef.current();
      }}
      data-pressed={down}
      style={{ flex, minHeight: height }}
      className={`kb-key kb-${variant}${active ? ' kb-key-active' : ''}`}
    >
      {preview && down && !repeat && <span className="kb-preview">{preview}</span>}
      {label}
    </button>
  );
}

export function DemoKeyboard({
  suggestions,
  numberRow,
  heightPct,
  soundOn,
  vibeOn,
  symbolsPage = true,
  emojiSupport = true,
  onKey,
  onBackspace,
  onSuggestion,
  onEmoji,
}: Props) {
  const [shift, setShift] = useState<Shift>('once');
  const [page, setPage] = useState<Page>('letters');
  const lastShiftTap = useRef(0);
  const lastChar = useRef('');

  // Comfortable thumb-sized keys: roughly 49–63px across the slider range.
  const keyHeight = Math.round(Math.max(44, Math.min(68, 36 + heightPct * 0.45)));
  const smallKeyHeight = Math.round(keyHeight * 0.8);

  const feedback = useCallback(() => {
    if (soundOn) playClick();
    if (vibeOn && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(8);
      } catch {
        // Vibration unavailable.
      }
    }
  }, [soundOn, vibeOn]);

  const typeChar = (key: string) => {
    const isLetter = page === 'letters' && /^[a-z]$/.test(key);
    const out = isLetter && shift !== 'off' ? key.toUpperCase() : key;
    lastChar.current = out;
    onKey(out);
    if (isLetter && shift === 'once') setShift('off');
  };

  const pressSpace = () => {
    if (/[.!?]/.test(lastChar.current)) setShift('once');
    lastChar.current = ' ';
    onKey(' ');
  };

  const pressEnter = () => {
    lastChar.current = '\n';
    setShift('once');
    onKey('\n');
  };

  const pressShift = () => {
    const now = Date.now();
    const quick = now - lastShiftTap.current < 320;
    lastShiftTap.current = now;
    if (shift === 'lock') setShift('off');
    else if (quick) setShift('lock');
    else setShift(shift === 'once' ? 'off' : 'once');
  };

  const pressBackspace = () => {
    lastChar.current = '';
    onBackspace();
  };

  const common = { onFeedback: feedback, height: keyHeight };
  const showUpper = shift !== 'off';

  const charKey = (key: string, height = keyHeight) => {
    const label = page === 'letters' && showUpper ? key.toUpperCase() : key;
    return (
      <KeyCap
        key={key}
        {...common}
        height={height}
        label={<span className="kb-main-label">{label}</span>}
        preview={label}
        onPress={() => typeChar(key)}
      />
    );
  };

  const backspaceKey = (
    <KeyCap
      {...common}
      label={<Delete size={24} strokeWidth={2.2} />}
      ariaLabel="Backspace"
      onPress={pressBackspace}
      flex={1.5}
      variant="modifier"
      repeat
    />
  );

  const abcKey = (
    <KeyCap
      {...common}
      label={<span className="kb-small-label">ABC</span>}
      ariaLabel="Back to letters"
      onPress={() => setPage('letters')}
      flex={1.5}
      variant="modifier"
    />
  );

  const spaceKey = (
    <KeyCap
      {...common}
      label={<span className="kb-language">English</span>}
      ariaLabel="Space"
      onPress={pressSpace}
      flex={4}
    />
  );

  const enterKey = (
    <KeyCap
      {...common}
      label={<CornerDownLeft size={24} strokeWidth={2.4} />}
      ariaLabel="Enter"
      onPress={pressEnter}
      flex={1.5}
      variant="accent"
    />
  );

  let body: React.ReactNode;

  if (page === 'emoji') {
    body = (
      <>
        <div
          className="kb-emoji-grid no-scrollbar"
          style={{ maxHeight: keyHeight * 3 + 12 }}
        >
          {EMOJIS.map((e) => (
            <KeyCap
              key={e}
              {...common}
              height={keyHeight - 6}
              variant="ghost"
              label={<span className="text-[1.6rem] leading-none">{e}</span>}
              ariaLabel={`Emoji ${e}`}
              onPress={() => {
                lastChar.current = e;
                onEmoji(e);
              }}
            />
          ))}
        </div>
        <div className="kb-row">
          {abcKey}
          {spaceKey}
          {backspaceKey}
        </div>
      </>
    );
  } else if (page === 'letters') {
    body = (
      <>
        {numberRow && (
          <div className="kb-row">{NUMBER_ROW.map((k) => charKey(k, smallKeyHeight))}</div>
        )}
        <div className="kb-row">{LETTER_ROWS[0].map((k) => charKey(k))}</div>
        <div className="kb-row" style={{ padding: '0 5%' }}>
          {LETTER_ROWS[1].map((k) => charKey(k))}
        </div>
        <div className="kb-row">
          <KeyCap
            {...common}
            label={
              shift === 'lock' ? (
                <Lock size={22} strokeWidth={2.4} />
              ) : (
                <ArrowBigUp size={26} strokeWidth={2.2} fill={shift === 'once' ? 'currentColor' : 'none'} />
              )
            }
            ariaLabel={shift === 'lock' ? 'Caps lock on' : 'Shift'}
            onPress={pressShift}
            flex={1.5}
            variant="modifier"
            active={shift !== 'off'}
          />
          {LETTER_ROWS[2].map((k) => charKey(k))}
          {backspaceKey}
        </div>
        <div className="kb-row">
          {symbolsPage && (
            <KeyCap
              {...common}
              label={<span className="kb-small-label">?123</span>}
              ariaLabel="Numbers and symbols"
              onPress={() => setPage('sym1')}
              flex={1.5}
              variant="modifier"
            />
          )}
          {emojiSupport && (
            <KeyCap
              {...common}
              label={<Smile size={24} strokeWidth={2} />}
              ariaLabel="Emoji"
              onPress={() => setPage('emoji')}
              flex={1.1}
              variant="modifier"
            />
          )}
          {charKey(',')}
          {spaceKey}
          {charKey('.')}
          {enterKey}
        </div>
      </>
    );
  } else {
    const rows = page === 'sym1' ? SYMBOLS_1 : SYMBOLS_2;
    body = (
      <>
        <div className="kb-row">{rows[0].map((k) => charKey(k))}</div>
        <div className="kb-row">{rows[1].map((k) => charKey(k))}</div>
        <div className="kb-row">
          <KeyCap
            {...common}
            label={<span className="kb-small-label">{page === 'sym1' ? '=\\<' : '?123'}</span>}
            ariaLabel={page === 'sym1' ? 'More symbols' : 'Numbers and symbols'}
            onPress={() => setPage(page === 'sym1' ? 'sym2' : 'sym1')}
            flex={1.5}
            variant="modifier"
          />
          {rows[2].map((k) => charKey(k))}
          {backspaceKey}
        </div>
        <div className="kb-row">
          {abcKey}
          {emojiSupport && (
            <KeyCap
              {...common}
              label={<Smile size={24} strokeWidth={2} />}
              ariaLabel="Emoji"
              onPress={() => setPage('emoji')}
              flex={1.1}
              variant="modifier"
            />
          )}
          {charKey(',')}
          {spaceKey}
          {charKey('.')}
          {enterKey}
        </div>
      </>
    );
  }

  return (
    <div className="kb-surface" onContextMenu={(e) => e.preventDefault()}>
      <div className="kb-suggestion-row">
        {suggestions.length > 0 ? (
          <>
            <span className="kb-suggestion-trigger">{suggestions[0].trigger}</span>
            <div className="flex min-w-0 gap-2 overflow-x-auto no-scrollbar">
              {suggestions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    feedback();
                    onSuggestion(s);
                  }}
                  onClick={(e) => {
                    if (e.detail === 0) {
                      feedback();
                      onSuggestion(s);
                    }
                  }}
                  className="kb-suggestion-chip"
                >
                  {s.text}
                </button>
              ))}
            </div>
          </>
        ) : (
          <span className="kb-suggestion-empty">💬 Reply ideas show up here when you type “ok”</span>
        )}
      </div>
      <div className="kb-rows">{body}</div>
    </div>
  );
}

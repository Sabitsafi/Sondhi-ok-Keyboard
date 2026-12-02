import {useEffect, useMemo, useState} from 'react';
import {Keyboard, ShieldCheck, Sparkles, Heart, ChevronRight, Check, Info} from 'lucide-react';
import {useAppData} from '@/lib/AppDataContext';
import {detectLastWord} from '@/lib/detection';
import {DemoKeyboard, DemoSuggestion} from '@/components/DemoKeyboard';
import {PrivacyShieldBadge} from '@/screens/PrivacySettings';
import {Steps} from '@/components/Steps';

export function Dashboard({onQuickAction}: {onQuickAction: () => void}) {
    const {data, bumpStats, updateSuggestion} = useAppData();
    const [buffer, setBuffer] = useState('');

    const activeTriggerWords = useMemo(
        () => data.triggers.filter((t) => t.enabled).map((t) => t.word),
        [data.triggers]
    );

    const matchedTrigger = detectLastWord(buffer, activeTriggerWords);

    const suggestions: DemoSuggestion[] = useMemo(() => {
        if (!matchedTrigger) return [];
        return data.suggestions
            .filter((s) => s.enabled)
            .slice(0, 3)
            .map((s) => ({id: s.id, text: s.text, trigger: matchedTrigger}));
    }, [matchedTrigger, data.suggestions]);

    const matchKey = matchedTrigger ?? 'none';
    useEffect(() => {
        if (matchKey !== 'none') bumpStats({ detections: 1 });
        // Count once per transition into a match.
    }, [matchKey, bumpStats]);

    const onKey = (key: string) => {
        if (key === '\n') {
            setBuffer('');
            return;
        }
        setBuffer((b) => (b + key).slice(-120));
    };

    const onBackspace = () => setBuffer((b) => b.slice(0, -1));

    const onSuggestion = (s: DemoSuggestion) => {
        // Strip the trailing trigger token and replace it with the chosen suggestion.
        setBuffer((b) => {
            const trimmed = b.replace(/\s+$/, '');
            const lastSpace = trimmed.lastIndexOf(' ');
            const prefix = lastSpace === -1 ? '' : trimmed.slice(0, lastSpace + 1);
            return (prefix + s.text).slice(-140);
        });
        bumpStats({replacements: 1});
        updateSuggestion(s.id, {enabled: true});
    };

    const onEmoji = (e: string) => setBuffer((b) => (b + e).slice(-120));

    const steps = [
        {title: 'Open Settings', desc: 'On your Samsung phone, go to the system Settings app.'},
        {title: 'General Management', desc: 'Scroll to "General Management" and tap it.'},
        {title: 'Keyboard List', desc: 'Tap "Keyboards and default keyboards" or "Keyboard list and default".'},
        {title: 'Enable OK Police', desc: 'Find "OK Police Keyboard" and toggle it on. Confirm the privacy notice.'},
        {title: 'Set as Default', desc: 'Tap "Default keyboard" and choose OK Police Keyboard. Done!'},
    ];

    return (
        <div className="space-y-5">
            {/* Hero / logo */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-pink-500 via-purple-500 to-black p-6 text-white shadow-xl">
                <div
                    className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-white/10 blur-2xl pointer-events-none"/>
                <div
                    className="absolute -bottom-14 -left-8 h-44 w-44 rounded-full bg-pink-300/20 blur-2xl pointer-events-none"/>
                <div className="relative">
                    <div className="flex items-center gap-3">
                        <div
                            className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur border border-white/20">
                            <ShieldCheck size={30} className="text-white"/>
                        </div>
                        <div>
                            <h1 className="font-display text-2xl font-bold leading-tight">OK Police Keyboard</h1>
                            <p className="text-sm text-white/80 flex items-center gap-1">
                                Sondhi Edition <Heart size={11} className="text-pink-200 fill-pink-200"/>
                            </p>
                        </div>
                    </div>
                    <p className="mt-4 text-[15px] font-medium text-white/90 italic">
                        "Think twice before typing OK. <Heart size={12} className="inline text-pink-200 fill-pink-200"/>"
                    </p>
                    <div className="mt-3">
                        <PrivacyShieldBadge/>
                    </div>
                </div>
            </div>

            {/* Status + stats */}
            <div className="grid grid-cols-3 gap-3">
                <div className="col-span-3 sm:col-span-1 card">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-ink-500 dark:text-ink-400">
                            <Keyboard size={16}/>
                            <span className="text-xs font-medium uppercase tracking-wide">Status</span>
                        </div>
                        <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                data.keyboardEnabled
                                    ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
                                    : 'bg-rose-100 text-rose-500 dark:bg-rose-500/15 dark:text-rose-400'
                            }`}>
              {data.keyboardEnabled ? 'Enabled' : 'Disabled'}
            </span>
                    </div>
                    <p className="mt-2 text-2xl font-display font-bold text-ink-900 dark:text-white">
                        {data.keyboardEnabled ? 'Active' : 'Setup needed'}
                    </p>
                </div>
                <div className="card">
                    <div className="flex items-center gap-2 text-ink-500 dark:text-ink-400">
                        <Sparkles size={15}/>
                        <span className="text-xs font-medium uppercase tracking-wide">Detected</span>
                    </div>
                    <p className="mt-2 text-2xl font-display font-bold text-pink-500">{data.stats.detections}</p>
                </div>
                <div className="card">
                    <div className="flex items-center gap-2 text-ink-500 dark:text-ink-400">
                        <Heart size={15} className="text-purple-400"/>
                        <span className="text-xs font-medium uppercase tracking-wide">Replaced</span>
                    </div>
                    <p className="mt-2 text-2xl font-display font-bold text-purple-500 dark:text-purple-400">
                        {data.stats.replacements}
                    </p>
                </div>
            </div>

            {/* Quick actions */}
            <div className="card p-2">
                {[
                    {label: 'Suggestions', action: 'suggestions'},
                    {label: 'Triggers', action: 'triggers'},
                    {label: 'Keyboard Settings', action: 'keyboard'},
                    {label: 'Privacy', action: 'privacy'},
                ].map((item, i, arr) => (
                    <button
                        key={item.action}
                        onClick={() => onQuickAction()}
                        className={`w-full flex items-center justify-between px-3 py-3 text-sm font-medium text-ink-700 dark:text-ink-200 hover:bg-ink-100 dark:hover:bg-white/5 transition-colors rounded-xl ${
                            i < arr.length - 1 ? '' : ''
                        }`}
                    >
                        {item.label}
                        <ChevronRight size={16} className="text-ink-400"/>
                    </button>
                ))}
            </div>

            {/* Live detection demo */}
            <div className="card !p-0 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-ink-200 dark:border-white/10">
                    <div>
                        <h2 className="font-display font-semibold text-ink-900 dark:text-white">Try it live</h2>
                        <p className="text-xs text-ink-500 dark:text-ink-400">
                            A taste of how the keyboard will feel
                        </p>
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">Demo</span>
                </div>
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
                        onBackspace={onBackspace}
                        onSuggestion={onSuggestion}
                        onEmoji={onEmoji}
                    />
                </div>
            </div>

            {/* Activate guide */}
            <div className="card">
                <div className="flex items-center gap-2">
                    <Info size={18} className="text-pink-500"/>
                    <h2 className="font-display font-semibold text-ink-900 dark:text-white">Activate your keyboard</h2>
                </div>
                <p className="text-sm text-ink-500 dark:text-ink-400 mt-1 leading-relaxed">
                    This app is the companion for the OK Police keyboard. Follow these steps on your Android phone to
                    switch it on.
                </p>
                <Steps steps={steps}/>
                <div className="mt-4 rounded-xl bg-pink-50 dark:bg-pink-500/10 border border-pink-100 dark:border-pink-500/20 p-3 flex gap-2.5">
                    <Check size={16} className="text-pink-500 shrink-0 mt-0.5"/>
                    <p className="text-xs text-pink-700 dark:text-pink-300 leading-relaxed">
                        Android will show a privacy notice when enabling the keyboard. OK Police processes everything
                        locally and never stores what you type.
                    </p>
                </div>
            </div>
        </div>
    );
}

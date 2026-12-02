import { useState } from 'react';
import { CircleUser, House, Moon, MessageCircleHeart, Sun } from 'lucide-react';
import { useTheme } from '@/lib/theme';
import { Dashboard } from '@/screens/Dashboard';
import { Suggestions } from '@/screens/Suggestions';
import { Triggers } from '@/screens/Triggers';
import { KeyboardSettings } from '@/screens/KeyboardSettings';
import { PrivacySettings } from '@/screens/PrivacySettings';
import { KeyboardDemo } from '@/screens/KeyboardDemo';

type Tab = 'dashboard' | 'suggestions' | 'triggers' | 'settings' | 'test';

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Home', icon: <House size={20} /> },
  { id: 'suggestions', label: 'Replies', icon: <MessageCircleHeart size={20} /> },
  { id: 'triggers', label: 'Triggers', icon: <CircleUser size={20} /> },
  { id: 'settings', label: 'Settings', icon: <Sun size={20} /> },
  { id: 'test', label: 'Test', icon: <Moon size={20} /> },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('dashboard');
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const { toggle } = useTheme();

  const openQuickAction = () => setTab('suggestions');

  return (
    <div className="min-h-screen bg-ink-50 dark:bg-black text-ink-900 dark:text-white transition-colors duration-300">
      <header className="sticky top-0 z-40 border-b border-ink-200/70 dark:border-white/[0.06] bg-ink-50/80 dark:bg-black/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3 sm:max-w-2xl">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 via-purple-500 to-black shadow-md">
              <span className="text-sm font-black text-white">OK</span>
            </div>
            <div className="leading-tight">
              <p className="font-display text-[15px] font-bold">OK Police</p>
              <p className="text-[10px] text-ink-400">Sondhi Edition</p>
            </div>
          </div>
          <button
            onClick={toggle}
            aria-label="Toggle dark mode"
            className="rounded-full p-2 text-ink-500 dark:text-ink-300 hover:bg-ink-100 dark:hover:bg-white/10 transition-colors"
          >
            <ThemeIcon />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 pb-28 pt-5 sm:max-w-2xl">
        {tab === 'dashboard' && <Dashboard onQuickAction={openQuickAction} />}
        {tab === 'suggestions' && <Suggestions />}
        {tab === 'triggers' && <Triggers />}
        {tab === 'settings' && <KeyboardSettings />}
        {tab === 'test' && <KeyboardDemo />}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-200/70 dark:border-white/[0.06] bg-white/85 dark:bg-black/85 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-md items-stretch justify-around sm:max-w-2xl px-2 py-1.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 text-[10px] font-medium transition-colors ${
                tab === t.id
                  ? 'text-pink-500'
                  : 'text-ink-400 hover:text-ink-600 dark:hover:text-ink-200'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </nav>

      <PrivacySettings open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </div>
  );
}

function ThemeIcon() {
  const { resolved } = useTheme();
  return resolved === 'dark' ? <Sun size={18} /> : <Moon size={18} />;
}

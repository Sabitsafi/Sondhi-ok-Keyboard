export interface Step {
  title: string;
  desc: string;
}

export function Steps({ steps }: { steps: Step[] }) {
  return (
    <ol className="mt-4 space-y-0">
      {steps.map((s, i) => (
        <li key={i} className="relative flex gap-3 pb-5 last:pb-0">
          {i < steps.length - 1 && (
            <span className="absolute left-[14px] top-8 bottom-0 w-0.5 bg-gradient-to-b from-pink-300 to-purple-200 dark:from-pink-500/40 dark:to-purple-500/20" />
          )}
          <span className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-purple-500 text-[11px] font-bold text-white shadow-md">
            {i + 1}
          </span>
          <div className="pt-0.5">
            <p className="text-sm font-semibold text-ink-900 dark:text-white">{s.title}</p>
            <p className="text-xs text-ink-500 dark:text-ink-400 mt-0.5 leading-relaxed">{s.desc}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

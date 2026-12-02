import { Switch } from '@/components/Switch';

interface Props {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export function SettingRow({ label, description, checked, onChange, disabled }: Props) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div className="min-w-0">
        <p className="text-sm font-medium text-ink-900 dark:text-white">{label}</p>
        {description && <p className="text-xs text-ink-500 dark:text-ink-400 mt-0.5 leading-relaxed">{description}</p>}
      </div>
      <Switch checked={checked} onChange={onChange} disabled={disabled} label={label} />
    </div>
  );
}

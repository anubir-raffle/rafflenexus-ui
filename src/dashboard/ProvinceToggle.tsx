import { cx } from '../utils';

export interface ProvinceToggleProps {
  /** The chips, in order, e.g. ['AB', 'MB', 'ON', 'SK']. */
  provinces: string[];
  selected: string[];
  /** The next selection: a chip turned on is added at the end, one turned off is removed. */
  onChange: (next: string[]) => void;
  /** The group's accessible name. Default "Provinces". */
  label?: string;
  /** `white` (Tickets, default) or `soft` (Clients, live v1.18: pale grey-blue chips with square corners). */
  variant?: 'white' | 'soft';
  /** On/off chips after the provinces in the same row, e.g. Clients' "Archived". */
  toggles?: { label: string; pressed: boolean; onChange: (pressed: boolean) => void }[];
  className?: string;
}

/** Province filter chips (Dashboard 1.5): white chips that turn navy when on. */
export function ProvinceToggle({ provinces, selected, onChange, label = 'Provinces', variant = 'white', toggles, className }: ProvinceToggleProps) {
  return (
    <div role="group" aria-label={label} className={cx('rnc-d15-provinces', 'is-dash15', variant === 'soft' && 'is-soft', className)}>
      {provinces.map((p) => {
        const on = selected.includes(p);
        return (
          <button key={p} type="button" aria-pressed={on} className={cx('rnc-d15-province-chip', on && 'is-active')}
            onClick={() => onChange(on ? selected.filter((x) => x !== p) : [...selected, p])}>{p}</button>
        );
      })}
      {toggles?.map((t) => (
        <button key={t.label} type="button" aria-pressed={t.pressed} className={cx('rnc-d15-province-chip', t.pressed && 'is-active')} onClick={() => t.onChange(!t.pressed)}>{t.label}</button>
      ))}
    </div>
  );
}

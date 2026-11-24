import type { ReactNode } from 'react';
import { cx } from '../utils';
import { useFieldId } from '../components/Field';

/** One on/off filter in the FilterPopover (Dashboard 1.5): "Hide Complete", "Hide Archived", "Show Archived Only". Takes one column. */
export function FilterSwitch({ label, checked, onChange, disabled, className }: { label: ReactNode; checked: boolean; onChange: (checked: boolean) => void; disabled?: boolean; className?: string }) {
  const id = useFieldId();
  return (
    <div className={cx('rnc-d15-filter-switch', className)}>
      <input id={id} type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <label htmlFor={id}>{label}</label>
    </div>
  );
}

/** "Ran From" and "Ran To" over your two date inputs (the app's date pickers), side by side, the card's full width. */
export function FilterDates({ from, to, fromLabel = 'Ran From', toLabel = 'Ran To', className }: { from: ReactNode; to: ReactNode; fromLabel?: string; toLabel?: string; className?: string }) {
  const id = useFieldId();
  return (
    <div className={cx('rnc-d15-filter-dates', 'is-wide', className)}>
      <div role="group" aria-labelledby={`${id}-f`} className="rnc-d15-filter-date"><span id={`${id}-f`} className="rnc-d15-filter-label">{fromLabel}</span>{from}</div>
      <div role="group" aria-labelledby={`${id}-t`} className="rnc-d15-filter-date"><span id={`${id}-t`} className="rnc-d15-filter-label">{toLabel}</span>{to}</div>
    </div>
  );
}

/** A full-width row in the FilterPopover: the owner menu ("Everyone"), or province chips under a small "Provinces" label. */
export function FilterRow({ label, children, className }: { label?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cx('rnc-d15-filter-row', 'is-wide', className)}>
      {label != null ? <span className="rnc-d15-filter-label">{label}</span> : null}
      {children}
    </div>
  );
}

// The demo's filter popovers (Dashboard 1.5): the package's FilterPopover and controls around plain demo state.
// Filters apply on Apply, as live; Reset clears the draft.
import { useRef, useState, type ReactNode } from 'react';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterMoment } from '@mui/x-date-pickers/AdapterMoment';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import type { Moment } from 'moment';
import { FilterDates, FilterPopover, FilterRow, FilterSwitch, ProvinceToggle, ToolbarButton, ToolbarMenu } from '../src/dashboard';
import { F } from './feather';

export interface Person { name: string; color: string }

/** The Filter button with its popover; `draft` is edited inside, copied to the page on Apply. */
export function FilterButton<T>({ value, onApply, empty, children }: { value: T; onApply: (next: T) => void; empty: T; children: (draft: T, set: (next: T) => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const btn = useRef<HTMLButtonElement>(null);
  const toggle = () => { if (!open) setDraft(value); setOpen(!open); };
  return (
    <div className="d15-anchor">
      <ToolbarButton ref={btn} icon={F.filter(16)} aria-expanded={open} onClick={toggle}>Filter</ToolbarButton>
      <FilterPopover anchorRef={btn} open={open} onOpenChange={setOpen} onReset={() => setDraft(empty)} onApply={() => { onApply(draft); setOpen(false); }}>
        {children(draft, setDraft)}
      </FilterPopover>
    </div>
  );
}

export function OwnerMenu({ people, value, onChange }: { people: Person[]; value: string; onChange: (name: string) => void }) {
  return (
    <FilterRow>
      <ToolbarMenu variant="people" label={value || 'Everyone'} onSelect={onChange}
        items={[{ label: 'Everyone', value: '', selected: !value }, ...people.map((p) => ({ label: p.name, value: p.name, selected: value === p.name, avatar: p }))]} />
    </FilterRow>
  );
}

export function Provinces({ value, onChange, list = ['AB', 'BC', 'MB', 'ON', 'SK'] }: { value: string[]; onChange: (next: string[]) => void; list?: string[] }) {
  return <FilterRow label="Provinces"><ProvinceToggle provinces={list} selected={value} onChange={onChange} /></FilterRow>;
}

export { FilterSwitch };

const field = { textField: { size: 'small' as const, placeholder: 'MM/DD/YYYY' } };
export function RanDates({ from, to, onChange }: { from: Moment | null; to: Moment | null; onChange: (from: Moment | null, to: Moment | null) => void }) {
  return (
    <LocalizationProvider dateAdapter={AdapterMoment}>
      <FilterDates
        from={<DatePicker value={from} onChange={(v) => onChange(v as Moment | null, to)} slotProps={field} />}
        to={<DatePicker value={to} onChange={(v) => onChange(from, v as Moment | null)} slotProps={field} />} />
    </LocalizationProvider>
  );
}

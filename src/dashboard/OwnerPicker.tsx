import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Avatar } from '../components/Avatar';
import { useFieldId } from '../components/Field';
import { cx } from '../utils';

export interface OwnerPickerPerson { id: string; name: string; color?: string; src?: string; /** A grey second line, e.g. "You". */ sub?: string }

export interface OwnerPickerProps {
  people: OwnerPickerPerson[];
  /** The current owner's id. */
  value: string;
  onChange: (id: string) => void;
  /** The list's heading and name. Default "Owner". */
  title?: string;
  className?: string;
}

const Chevron = () => <svg className="rnc-d15-picker-chevron" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>;
const Search = () => <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>;
const Check = () => <svg className="rnc-d15-picker-check" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>;

/** The raffle panel's owner: avatar, first name and a chevron; opens a searchable list of people (Dashboard 1.5). */
export function OwnerPicker({ people, value, onChange, title = 'Owner', className }: OwnerPickerProps) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const id = useFieldId();
  const current = people.find((p) => p.id === value);
  const shown = useMemo(() => people.filter((p) => !q || p.name.toLowerCase().includes(q.toLowerCase())), [people, q]);

  useEffect(() => { if (open) search.current?.focus(); }, [open]);
  useEffect(() => { setActive((a) => Math.min(a, Math.max(0, shown.length - 1))); }, [shown.length]);
  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e: MouseEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  const openList = () => { setQ(''); setActive(Math.max(0, people.findIndex((p) => p.id === value))); setOpen(true); };
  const close = () => { setOpen(false); trigger.current?.focus(); };
  const choose = (p: OwnerPickerPerson) => { onChange(p.id); close(); };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % Math.max(1, shown.length)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a - 1 + shown.length) % Math.max(1, shown.length)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (shown[active]) choose(shown[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
  };

  return (
    <div ref={wrap} className={cx('rnc-d15-picker', 'is-dash15', className)}>
      <button ref={trigger} type="button" className="rnc-d15-picker-trigger" aria-haspopup="listbox" aria-expanded={open}
        aria-label={`${title}: ${current ? current.name.split(' ')[0] : 'none'}`} onClick={() => (open ? close() : openList())}>
        {current ? <Avatar look="1.5" alt={current.name} color={current.color} src={current.src} size={24} /> : null}
        <span className="rnc-d15-picker-label">{current ? current.name.split(' ')[0] : 'Unassigned'}</span>
        <Chevron />
      </button>
      {open ? (
        <div className="rnc-d15-picker-pop">
          <div className="rnc-d15-picker-title" aria-hidden="true">{title}</div>
          <label className="rnc-d15-picker-search">
            <Search />
            <input ref={search} type="search" placeholder="Search people" aria-label="Search people" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey}
              role="combobox" aria-expanded="true" aria-controls={`${id}-list`} aria-activedescendant={shown[active] ? `${id}-${shown[active].id}` : undefined} />
          </label>
          <div id={`${id}-list`} role="listbox" aria-label={title} className="rnc-d15-picker-list">
            {shown.map((p, i) => (
              <div key={p.id} id={`${id}-${p.id}`} role="option" aria-selected={p.id === value} tabIndex={-1}
                className={cx('rnc-d15-picker-option', p.id === value && 'is-selected', i === active && 'is-active')}
                onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setActive(i)} onClick={() => choose(p)}>
                <Avatar look="1.5" alt={p.name} color={p.color} src={p.src} size={24} />
                <span className="rnc-d15-picker-text"><span className="rnc-d15-picker-name">{p.name}</span>{p.sub ? <span className="rnc-d15-picker-sub">{p.sub}</span> : null}</span>
                {p.id === value ? <Check /> : null}
              </div>
            ))}
            {!shown.length ? <div className="rnc-d15-picker-none">No one matches</div> : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

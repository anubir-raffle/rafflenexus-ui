import type { ReactNode } from 'react';
import type { IconName } from '../generated/icons';
import { cx } from '../utils';
import { DashIcon } from './shared';
import { useMenu } from './useMenu';

export interface RowMenuItem {
  label: string;
  icon?: IconName | ReactNode;
  onSelect?: () => void;
  href?: string;
  /** `danger`: red (Block Raffle, Delete Ticket). `muted`: grey (Archive Raffle). */
  tone?: 'danger' | 'muted';
}

export interface RowMenuProps {
  /** The ⋮ button's accessible name, e.g. "Actions for Spring Raffle". */
  label: string;
  items: RowMenuItem[];
  /** `md` (default): the 40px MUI ⋮ on All Setup Forms. `sm`: the 28px ⋮ on Ticket Generator. */
  size?: 'md' | 'sm';
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const Dots = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="currentColor">
    <circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" />
  </svg>
);

/** A table row's ⋮ menu (Dashboard 1.5). Arrow keys, Home, End; Escape or a click outside closes it. */
export function RowMenu({ label, items, size = 'md', open: openProp, onOpenChange, className }: RowMenuProps) {
  const m = useMenu(items.length, openProp, onOpenChange);
  return (
    <div ref={m.wrap} className={cx('rnc-d15-rowmenu', 'is-dash15', size === 'sm' && 'is-sm', m.open && 'is-open', className)}>
      <button ref={m.trigger} type="button" className="rnc-d15-rowmenu-btn" aria-label={label} aria-haspopup="menu" aria-expanded={m.open}
        aria-controls={m.open ? m.menuId : undefined} onClick={() => m.toggle()}>
        <Dots />
      </button>
      {m.open ? (
        <div ref={m.pop} id={m.menuId} className="rnc-d15-rowmenu-pop" role="menu" aria-label={label} onKeyDown={m.onMenuKey}>
          {items.map((it, i) => {
            const common = { ...m.itemProps(i), role: 'menuitem', className: cx('rnc-d15-rowmenu-item', it.tone && `is-${it.tone}`) };
            const inside = <><DashIcon icon={it.icon} />{it.label}</>;
            return it.href != null
              ? <a key={it.label} {...common} href={it.href} onClick={() => m.setOpen(false)}>{inside}</a>
              : <button key={it.label} type="button" {...common} onClick={() => { it.onSelect?.(); m.close(); }}>{inside}</button>;
          })}
        </div>
      ) : null}
    </div>
  );
}

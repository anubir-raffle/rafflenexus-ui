import type { ReactNode } from 'react';
import { Avatar } from '../components/Avatar';
import type { IconName } from '../generated/icons';
import { cx } from '../utils';
import { DashIcon } from './shared';
import { useMenu } from './useMenu';

export interface ToolbarMenuItem {
  label: string;
  value: string;
  selected?: boolean;
  /** `people` menus: the person's avatar (their name and the app's colour for them). */
  avatar?: { name: string; color?: string; src?: string };
}

export interface ToolbarMenuProps {
  /** The button's text, e.g. "Sort: Name ↑" or "All Creators". It's also its accessible name. */
  label: string;
  /** An icon before the text (the sort arrows). */
  icon?: IconName | ReactNode;
  items: ToolbarMenuItem[];
  onSelect: (value: string) => void;
  /** A small grey heading over the items ("Sort by Name"). It names the menu. */
  heading?: string;
  /** `list` (default): the grey Bootstrap menu, chosen item in green (Sort). `people`: the white menu with avatars (All Creators). */
  variant?: 'list' | 'people';
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/** A toolbar dropdown that picks one value (Dashboard 1.5): Sort on Clients, All Creators on Ticket Generator. */
export function ToolbarMenu({ label, icon, items, onSelect, heading, variant = 'list', open: openProp, onOpenChange, className }: ToolbarMenuProps) {
  const m = useMenu(items.length, openProp, onOpenChange);
  const start = Math.max(0, items.findIndex((it) => it.selected));
  return (
    <div ref={m.wrap} className={cx('rnc-d15-tmenu', 'is-dash15', `is-${variant}`, m.open && 'is-open', className)}>
      <button ref={m.trigger} type="button" className={cx('rnc-d15-tbtn', 'is-dash15', variant === 'list' ? 'is-outline' : 'is-plain')}
        aria-haspopup="menu" aria-expanded={m.open} aria-controls={m.open ? m.menuId : undefined} onClick={() => m.toggle(start)}>
        <DashIcon icon={icon} size={14} />
        <span>{label}</span>
        <svg className="rnc-d15-caret" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
      </button>
      {m.open ? (
        <div ref={m.pop} id={m.menuId} className={cx('rnc-d15-tmenu-pop', `is-${variant}`)} role="menu" aria-label={heading ?? label} onKeyDown={m.onMenuKey}>
          {heading ? <div className="rnc-d15-tmenu-head" aria-hidden="true">{heading}</div> : null}
          {items.map((it, i) => (
            <button key={it.value} type="button" {...m.itemProps(i)} role="menuitemradio" aria-checked={!!it.selected}
              className={cx('rnc-d15-tmenu-item', it.selected && 'is-active')} onClick={() => { onSelect(it.value); m.close(); }}>
              {it.avatar ? <Avatar look="1.5" alt={it.avatar.name} color={it.avatar.color} src={it.avatar.src} size={20} /> : null}
              <span>{it.label}</span>
              {variant === 'people' && it.selected ? <svg className="rnc-d15-check" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

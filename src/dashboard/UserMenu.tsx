import type { ReactNode } from 'react';
import type { IconName } from '../generated/icons';
import { cx } from '../utils';
import { useMenu } from './useMenu';
import { DashIcon } from './shared';

export interface UserMenuItem {
  label: string;
  icon?: IconName | ReactNode;
  onSelect?: () => void;
  /** A link instead of an action. */
  href?: string;
}

export interface UserMenuProps {
  /** The person's name: the trigger's accessible name and the menu's first line. */
  name: string;
  email?: string;
  /** The avatar shown on the trigger and in the menu, e.g. `<Avatar look="1.5" alt={name} color={user.color} size={30} />`. */
  avatar?: ReactNode;
  items: UserMenuItem[];
  /** Controlled open state. Leave it out and the menu opens and closes on its own. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** A row at the bottom, e.g. "What's New" and the version. */
  footer?: ReactNode;
  className?: string;
}

/**
 * The avatar button at the right of the top bar and its menu (Dashboard 1.5): name, email, then the items. Arrow keys,
 * Home and End move between items; Escape or a click outside closes it and returns focus to the avatar.
 */
export function UserMenu({ name, email, avatar, items, open: openProp, onOpenChange, footer, className }: UserMenuProps) {
  const m = useMenu(items.length, openProp, onOpenChange);
  const choose = (it: UserMenuItem) => { it.onSelect?.(); m.close(); };

  return (
    <div ref={m.wrap} className={cx('rnc-d15-user', 'is-dash15', m.open && 'is-open', className)}>
      <button ref={m.trigger} type="button" className="rnc-d15-user-trigger" aria-label={name} aria-haspopup="menu" aria-expanded={m.open}
        aria-controls={m.open ? m.menuId : undefined} onClick={() => m.toggle()}>
        {avatar}
      </button>
      {m.open ? (
        <div id={m.menuId} className="rnc-d15-user-pop" role="menu" aria-label={name} onKeyDown={m.onMenuKey}>
          <div className="rnc-d15-user-head">
            {avatar}
            <div className="rnc-d15-user-info">
              <div className="rnc-d15-user-name">{name}</div>
              {email ? <div className="rnc-d15-user-email">{email}</div> : null}
            </div>
          </div>
          <div className="rnc-d15-user-items">
            {items.map((it, i) => {
              const common = { ...m.itemProps(i), role: 'menuitem', className: 'rnc-d15-user-item' };
              const inside = <><DashIcon icon={it.icon} />{it.label}</>;
              return it.href != null
                ? <a key={it.label} {...common} href={it.href} onClick={() => m.setOpen(false)}>{inside}</a>
                : <button key={it.label} type="button" {...common} onClick={() => choose(it)}>{inside}</button>;
            })}
          </div>
          {footer != null ? <div className="rnc-d15-user-foot">{footer}</div> : null}
        </div>
      ) : null}
    </div>
  );
}

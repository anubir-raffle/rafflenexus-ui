import type { ReactNode } from 'react';
import { Icon } from '../components/Icon';
import type { IconName } from '../generated/icons';
import { cx } from '../utils';
import { DashIcon } from './shared';

export interface DashboardTopBarProps {
  /** The page's icon: a design-system icon name or your own icon element. */
  icon?: IconName | ReactNode;
  /** The page's name, e.g. "Live Board". */
  title: ReactNode;
  /** Phones: opens the sidebar drawer. The ">" button shows below 980px, and only when this is set. */
  onMenuClick?: () => void;
  /** The menu button's name. Default "Open menu". */
  menuLabel?: string;
  /** Right-hand side: the user menu, or anything else. */
  actions?: ReactNode;
  className?: string;
}

/** The dashboard's white top bar (Dashboard 1.5): the page icon and title in grey, the user menu on the right. */
export function DashboardTopBar({ icon, title, onMenuClick, menuLabel = 'Open menu', actions, className }: DashboardTopBarProps) {
  return (
    <header className={cx('rnc-d15-topbar', 'is-dash15', className)}>
      <div className="rnc-d15-topbar-title">
        {onMenuClick ? (
          <button type="button" className="rnc-d15-menu-btn" aria-label={menuLabel} onClick={onMenuClick}>
            <Icon name="caret-right" size={20} />
          </button>
        ) : null}
        <span className="rnc-d15-topbar-heading">
          <DashIcon icon={icon} />
          <span>{title}</span>
        </span>
      </div>
      {actions != null ? <div className="rnc-d15-topbar-actions">{actions}</div> : null}
    </header>
  );
}

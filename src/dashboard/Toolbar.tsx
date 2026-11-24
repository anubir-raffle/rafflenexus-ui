import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Icon } from '../components/Icon';
import type { IconName } from '../generated/icons';
import { cx } from '../utils';
import { DashIcon } from './shared';

export interface DashboardToolbarProps {
  /** The search box. Controlled: the app keeps the text and filters its own data. */
  search: {
    value: string;
    onChange: (value: string) => void;
    /** Default "Search here". */
    placeholder?: string;
    /** The box's accessible name. Default: the placeholder. */
    label?: string;
    /** Your own magnifier icon element. Default: the design system's. */
    icon?: ReactNode;
  };
  /** Right-hand side: filter chips, ToolbarButtons, dropdowns. */
  children?: ReactNode;
  className?: string;
}

/** The grey bar over a dashboard list (Dashboard 1.5): the search on the left, filters and actions on the right. */
export function DashboardToolbar({ search, children, className }: DashboardToolbarProps) {
  const placeholder = search.placeholder ?? 'Search here';
  return (
    <div className={cx('rnc-d15-toolbar', 'is-dash15', className)}>
      <div className="rnc-d15-toolbar-row">
        <label className="rnc-d15-search">
          {search.icon != null ? <span className="rnc-d15-ico" aria-hidden="true">{search.icon}</span> : <Icon name="magnifying-glass" size={16} />}
          <input type="search" value={search.value} placeholder={placeholder} aria-label={search.label ?? placeholder}
            onChange={(e) => search.onChange(e.target.value)} />
        </label>
        {children != null ? <div className="rnc-d15-toolbar-end">{children}</div> : null}
      </div>
    </div>
  );
}

export interface ToolbarButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** A design-system icon name or your own icon element (the funnel for Filter, the sync arrows for Sync Wrike). */
  icon?: IconName | ReactNode;
  children: ReactNode;
  /** `plain` (default, Filter), `blue` (Sync Wrike), `green` (Create New Ticket), `outline` (Sort, All Creators). */
  tone?: 'plain' | 'blue' | 'green' | 'outline';
}

/** A 28px toolbar button (Dashboard 1.5). Its ref reaches the <button> (FilterPopover's anchorRef). */
export const ToolbarButton = forwardRef<HTMLButtonElement, ToolbarButtonProps>(function ToolbarButton({ icon, children, tone = 'plain', className, type = 'button', ...rest }, ref) {
  return (
    <button ref={ref} type={type} {...rest} className={cx('rnc-d15-tbtn', 'is-dash15', `is-${tone}`, className)}>
      <DashIcon icon={icon} size={14} />
      <span>{children}</span>
    </button>
  );
});

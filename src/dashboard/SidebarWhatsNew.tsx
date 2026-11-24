import type { ReactNode } from 'react';
import { cx } from '../utils';

export interface SidebarWhatsNewProps {
  /** Default "What's New". */
  label?: ReactNode;
  /** e.g. "v1.9.4". */
  version?: ReactNode;
  onClick?: () => void;
  /** Collapsed sidebar: only the version shows. Pass Sidebar's `{ collapsed }` through. */
  collapsed?: boolean;
  className?: string;
}

/**
 * The sidebar's footer row (Dashboard 1.5): "What's New" on the left and the version on the right, one button.
 * Pass it as `footer={({ collapsed }) => <SidebarWhatsNew version="v1.9.4" collapsed={collapsed} onClick={openChangelog} />}`.
 */
export function SidebarWhatsNew({ label = "What's New", version, onClick, collapsed, className }: SidebarWhatsNewProps) {
  return (
    <button type="button" className={cx('rnc-d15-whatsnew', 'is-dash15', collapsed && 'is-collapsed', className)} onClick={onClick}>
      {collapsed ? null : <span className="rnc-d15-whatsnew-label">{label}</span>}
      {collapsed ? null : ' '}
      {version != null ? <span className="rnc-d15-whatsnew-version">{version}</span> : null}
    </button>
  );
}

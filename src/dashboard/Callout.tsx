import type { ReactNode } from 'react';
import type { IconName } from '../generated/icons';
import { cx } from '../utils';
import { DashIcon } from './shared';

export interface CalloutProps {
  /** A bold lead-in, e.g. "Select Your Province:". */
  title?: ReactNode;
  children: ReactNode;
  /** Default "info". A design-system icon name or your own element. */
  icon?: IconName | ReactNode;
  className?: string;
}

/** The light-blue information banner (Dashboard 1.5), as on Rules of Play. */
export function Callout({ title, children, icon = 'info', className }: CalloutProps) {
  return (
    <div role="note" className={cx('rnc-d15-callout', 'is-dash15', className)}>
      <DashIcon icon={icon} size={22} />
      <div className="rnc-d15-callout-text">{title != null ? <><strong>{title}</strong>{' '}</> : null}{children}</div>
    </div>
  );
}

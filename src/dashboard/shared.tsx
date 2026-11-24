import type { ReactNode } from 'react';
import { Icon } from '../components/Icon';
import { ICONS, type IconName } from '../generated/icons';

/** A design-system icon name or the app's own icon element, hidden from screen readers. */
export function DashIcon({ icon, size = 16, className }: { icon?: IconName | ReactNode; size?: number; className?: string }) {
  if (icon == null || icon === false) return null;
  if (typeof icon === 'string' && icon in ICONS) return <Icon name={icon as IconName} size={size} className={className} />;
  return <span className={className ?? 'rnc-d15-ico'} aria-hidden="true">{icon}</span>;
}

import type { ElementType, ReactNode } from 'react';
import { Avatar } from '../components/Avatar';
import { cx } from '../utils';
import { useFieldId } from '../components/Field';
import { Tag } from './Tag';

/** The Live Board's columns side by side (Dashboard 1.5). They scroll sideways on narrow screens. */
export function BoardColumns({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('rnc-d15-board', 'is-dash15', className)}>{children}</div>;
}

/** One Live Board column: a grey heading, then its cards, scrolling on their own. */
export function BoardColumn({ title, children, className }: { title: ReactNode; children: ReactNode; className?: string }) {
  const id = useFieldId();
  return (
    <div role="group" aria-labelledby={`${id}-h`} className={cx('rnc-d15-col', className)}>
      <div id={`${id}-h`} className="rnc-d15-col-head">{title}</div>
      <div className="rnc-d15-col-body">{children}</div>
    </div>
  );
}

export interface BoardCardProps {
  /** The raffle's name. One line, cut with "…"; the full name shows on hover. */
  title: string;
  /** The client's name, in the grey capitals tag. */
  client: string;
  /** The province tag, e.g. `<Tag tone="bc">British Columbia</Tag>`. */
  province?: ReactNode;
  /** "24 days left", or "Deadline Passed!" with `overdue`. */
  due?: ReactNode;
  overdue?: boolean;
  /** 0–100. The bar runs red to green as it fills; at 0 only the grey track shows (as live). Leave it out for no track. */
  progress?: number;
  /** The owner's avatar: their name, the app's colour for them, and a photo if there is one. */
  owner?: { name: string; color?: string; src?: string };
  /** Blocked raffles are dimmed with a red border and a BLOCKED badge. */
  blocked?: boolean;
  blockedLabel?: ReactNode;
  /** Where the card goes. The title is the link. */
  href?: string;
  /** Your router's link component (it receives href and to). */
  linkComponent?: ElementType;
  /** A click anywhere on the card (the live board opens the form). */
  onClick?: () => void;
  className?: string;
}

const clamp = (n: number) => Math.min(100, Math.max(0, n));
/** The live board's bar colour: hsl(progress, 80%, 50%), red at 0, green at 100, as rgb so every browser agrees. */
export function progressColour(progress: number): string {
  const h = clamp(progress), s = 0.8, l = 0.5;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))) + 1e-9);
  return `rgb(${f(0)}, ${f(8)}, ${f(4)})`;
}

/** A setup form on the Live Board (Dashboard 1.5). */
export function BoardCard({
  title, client, province, due, overdue, progress, owner, blocked, blockedLabel = 'Blocked', href, linkComponent, onClick, className,
}: BoardCardProps) {
  const El: ElementType = linkComponent ?? 'a';
  const link = href != null ? (linkComponent ? { href, to: href } : { href }) : {};
  const pct = progress == null ? null : clamp(progress);
  return (
    // A click anywhere on the card opens it, as live; a click on the title link or button is left to that control.
    <div className={cx('rnc-d15-bcard', 'is-dash15', blocked && 'is-blocked', className)}
      onClick={onClick ? (e) => { if (!(e.target as HTMLElement).closest('a, button')) onClick(); } : undefined}>
      <div className="rnc-d15-bcard-top">
        <div className="rnc-d15-card-title-line">
          {href != null ? <El className="rnc-d15-bcard-title" title={title} {...link}>{title}</El>
            : onClick ? <button type="button" className="rnc-d15-bcard-title" title={title} onClick={onClick}>{title}</button>
              : <span className="rnc-d15-bcard-title" title={title}>{title}</span>}
        </div>
        {blocked ? <span className="rnc-d15-bcard-blocked">{blockedLabel}</span> : null}
        <Tag tone="client">{client}</Tag>
      </div>
      <div className="rnc-d15-bcard-foot">
        <div className="rnc-d15-bcard-meta">
          {province}
          {due != null ? <div className={cx('rnc-d15-bcard-due', overdue && 'is-overdue')}>{due}</div> : null}
        </div>
        {owner ? <Avatar look="1.5" alt={owner.name} src={owner.src} color={owner.color} size={25} /> : null}
      </div>
      {pct != null ? (
        <div className="rnc-d15-progress" role="img" aria-label={`${Math.round(pct)}% complete`}>
          <div className="rnc-d15-progress-bar" style={{ width: `${pct}%`, backgroundColor: progressColour(pct) }} />
        </div>
      ) : null}
    </div>
  );
}

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Offcanvas } from '../components/Offcanvas';
import { Avatar } from '../components/Avatar';
import type { IconName } from '../generated/icons';
import { cx } from '../utils';
import { DashIcon } from './shared';

export interface FlyoutProps {
  open: boolean;
  onClose: () => void;
  /** The raffle's or client's name. It names the panel. */
  title: ReactNode;
  /** Small line over the title: the province on a raffle ("British Columbia"), "Client" on a client. */
  eyebrow?: ReactNode;
  /** Colours the eyebrow on the dark header (the province's colour). */
  eyebrowTone?: 'ab' | 'bc' | 'mb' | 'on' | 'sk';
  /** `dark`: the raffle panel's black header. Default: the client panel's white header. */
  tone?: 'dark' | 'light';
  /** Live doesn't close the panel on Escape (only × or a click outside). Default false. */
  closeOnEscape?: boolean;
  children: ReactNode;
  className?: string;
}

/** The panel that slides in from the right when a raffle or client is opened (Dashboard 1.5). 400px, on Offcanvas. */
export function Flyout({ open, onClose, title, eyebrow, eyebrowTone, tone = 'light', closeOnEscape = false, children, className }: FlyoutProps) {
  return (
    <Offcanvas open={open} onClose={onClose} side="right" size="400px" flush closeOnEscape={closeOnEscape} closeLabel="Close"
      className={cx('rnc-d15-flyout', 'is-dash15', tone === 'dark' && 'is-dark', className)}
      title={<>{eyebrow != null ? <span className={cx('rnc-d15-flyout-eyebrow', eyebrowTone && `is-${eyebrowTone}`)}>{eyebrow}</span> : null}<span className="rnc-d15-flyout-name">{title}</span></>}>
      {children}
    </Offcanvas>
  );
}

/** Label and value rows (Owner, Created, Deadline…). */
export function FactList({ facts, className }: { facts: { label: ReactNode; value: ReactNode; top?: boolean }[]; className?: string }) {
  return (
    <dl className={cx('rnc-d15-facts', className)}>
      {facts.map((f, i) => (
        <div key={i} className={cx('rnc-d15-fact', f.top && 'is-top')}><dt>{f.label}</dt><dd>{f.value}</dd></div>
      ))}
    </dl>
  );
}

/** A titled block in a panel: "RECIPIENTS (2)", "DETAILS" with Edit, "CONTACTS · 2" with Add contact. */
export function FlyoutSection({ title, count, countStyle = 'paren', action, children, className }: { title: ReactNode; count?: number; countStyle?: 'paren' | 'dot'; action?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <section className={cx('rnc-d15-fsection', className)}>
      <div className="rnc-d15-fsection-head">
        <h3 className="rnc-d15-fsection-title">{title}{count != null ? (countStyle === 'dot' ? ` · ${count}` : ` (${count})`) : null}</h3>
        {action != null ? <div className="rnc-d15-fsection-action">{action}</div> : null}
      </div>
      {children}
    </section>
  );
}

/** "Progress 94%" over a green bar. */
export function ProgressRow({ value, label = 'Progress', text }: { value: number; label?: ReactNode; text?: ReactNode }) {
  const pct = Math.min(100, Math.max(0, value));
  return (
    <div className="rnc-d15-prow">
      <div className="rnc-d15-prow-head"><span>{label}</span><strong>{text ?? `${Math.round(pct)}%`}</strong></div>
      <div className="rnc-d15-pbar" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label={typeof label === 'string' ? label : 'Progress'}>
        <div className="rnc-d15-pbar-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

const Clock = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
);

/** The amber note ("The deadline has passed, so the form can't be sent or resent.") with an optional action. */
export function Notice({ children, action, icon }: { children: ReactNode; action?: { label: string; onClick?: () => void }; icon?: IconName | ReactNode }) {
  return (
    <div role="note" className="rnc-d15-notice">
      {icon != null ? <DashIcon icon={icon} size={14} /> : <Clock />}
      <span className="rnc-d15-notice-text">{children}</span>
      {action ? <button type="button" className="rnc-d15-notice-action" onClick={action.onClick}>{action.label}</button> : null}
    </div>
  );
}

/** A small rounded state word: Opened (good), Sent (info), In QA (warn), Passed (danger). */
export function StateBadge({ tone = 'neutral', children }: { tone?: 'good' | 'warn' | 'danger' | 'info' | 'neutral'; children: ReactNode }) {
  return <span className={cx('rnc-d15-state', `is-${tone}`)}>{children}</span>;
}

/** A person in a list: a recipient (email, "Opened 4 months ago", Opened) or a contact (name, email, added date, actions). */
export function PersonRow({ name, color, src, title, sub, extra, trailing, size = 'sm' }: { name: string; color?: string; src?: string; title?: ReactNode; sub?: ReactNode; extra?: ReactNode; trailing?: ReactNode; size?: 'sm' | 'md' }) {
  return (
    <div className={cx('rnc-d15-person', size === 'md' && 'is-md')}>
      <Avatar look="1.5" alt={name} color={color} src={src} size={size === 'md' ? 36 : 32} />
      <div className="rnc-d15-person-text">
        <span className="rnc-d15-person-main">{title ?? name}</span>
        {sub != null ? <span className="rnc-d15-person-sub">{sub}</span> : null}
        {extra != null ? <span className="rnc-d15-person-extra">{extra}</span> : null}
      </div>
      {trailing != null ? <div className="rnc-d15-person-end">{trailing}</div> : null}
    </div>
  );
}

/** The panel's tabs (DETAILS / RAFFLES · 1). Controlled. */
export function FlyoutTabs({ tabs, value, onChange }: { tabs: { value: string; label: ReactNode }[]; value: string; onChange: (value: string) => void }) {
  return (
    <div role="tablist" className="rnc-d15-ftabs">
      {tabs.map((t) => (
        <button key={t.value} type="button" role="tab" aria-selected={t.value === value} tabIndex={t.value === value ? 0 : -1}
          className={cx('rnc-d15-ftab', t.value === value && 'is-active')} onClick={() => onChange(t.value)}>{t.label}</button>
      ))}
    </div>
  );
}

/** The ACTIONS footer: buttons two to a row; a `wide` button takes the whole row. */
export function FlyoutActions({ title = 'Actions', children }: { title?: ReactNode; children: ReactNode }) {
  return (
    <section className="rnc-d15-factions">
      <h3 className="rnc-d15-fsection-title">{title}</h3>
      <div className="rnc-d15-factions-grid">{children}</div>
    </section>
  );
}

export interface FlyoutButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  children: ReactNode;
  icon?: IconName | ReactNode;
  /** `outlined` (Copy link, Preview, Add contact), `contained` (QA form, Export Setup Form) or `text` (Cancel). */
  variant?: 'outlined' | 'contained' | 'text';
  /** The 37px size of Cancel and Save in an inline edit. */
  dense?: boolean;
  /** Takes the whole row in FlyoutActions. */
  wide?: boolean;
  /** A link instead of a button. */
  href?: string;
}

/** The panel's MUI-style buttons (40px, 8px corners, blue). */
export function FlyoutButton({ children, icon, variant = 'outlined', wide, dense, href, className, type = 'button', ...rest }: FlyoutButtonProps) {
  const cls = cx('rnc-d15-fbtn', `is-${variant}`, wide && 'is-wide', dense && 'is-dense', className);
  const inner = <><DashIcon icon={icon} size={16} />{children}</>;
  return href != null ? <a href={href} className={cls}>{inner}</a> : <button type={type} {...rest} className={cls}>{inner}</button>;
}

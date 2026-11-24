import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useFieldId } from '../components/Field';
import { cx } from '../utils';

export interface DashModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  /** Buttons at the bottom right. */
  footer?: ReactNode;
  /** `md` (default) 500px, centred: Extend Deadline, New Contact. `full`: the setup form review. */
  size?: 'md' | 'full';
  /** `dark`: the review's black header. */
  tone?: 'light' | 'dark';
  className?: string;
}

/** The dashboard's dialog (Dashboard 1.5): dimmed page, white card, 12px corners. Escape and × close it; focus moves to the dialog and back. */
export function DashModal({ open, onClose, title, children, footer, size = 'md', tone = 'light', className }: DashModalProps) {
  const box = useRef<HTMLDivElement>(null);
  const id = useFieldId();
  const closeRef = useRef(onClose); closeRef.current = onClose;
  useEffect(() => {
    if (!open) return undefined;
    const back = document.activeElement as HTMLElement | null;
    // Focus goes to the dialog itself (as live), so no field opens already selected; Tab reaches the first field.
    box.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); closeRef.current(); } };
    document.addEventListener('keydown', onKey, true);
    return () => { document.removeEventListener('keydown', onKey, true); back?.focus?.(); };
  }, [open]);
  if (!open || typeof document === 'undefined') return null;
  return createPortal(
    <div className="rnc-d15-modal-layer is-dash15">
      <div className="rnc-d15-modal-backdrop" aria-hidden="true" onClick={() => closeRef.current()} />
      <div ref={box} role="dialog" aria-modal="true" aria-labelledby={`${id}-t`} tabIndex={-1}
        className={cx('rnc-d15-modal', size === 'full' && 'is-full', tone === 'dark' && 'is-dark', className)}>
        <div className="rnc-d15-modal-head">
          <h2 id={`${id}-t`} className="rnc-d15-modal-title">{title}</h2>
          <button type="button" className="rnc-d15-modal-close" aria-label="Close" onClick={() => closeRef.current()}>
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
        </div>
        <div className="rnc-d15-modal-body">{children}</div>
        {footer != null ? <div className="rnc-d15-modal-foot">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}

/** The review dialog's grid of cards (three across on wide screens). */
export function ReviewGrid({ children }: { children: ReactNode }) {
  return <div className="rnc-d15-review-grid">{children}</div>;
}

/** One card in the setup form review: a small capitals title, an optional count, then its content. `span` 2 or 3 columns. */
export function ReviewCard({ title, count, span = 1, children }: { title: ReactNode; count?: number; span?: 1 | 2 | 3; children: ReactNode }) {
  return (
    <section className={cx('rnc-d15-review-card', span > 1 && `is-span${span}`)}>
      <h3 className="rnc-d15-review-title">{title}{count != null ? <span className="rnc-d15-review-count">{count}</span> : null}</h3>
      {children}
    </section>
  );
}

/** Grey text for anything not filled in yet. */
export function ReviewEmpty({ children = 'Not filled in', inline }: { children?: ReactNode; inline?: boolean }) {
  return <span className={cx('rnc-d15-review-empty', inline && 'is-inline')}>{children}</span>;
}

/** Label and value rows in a review card. A null or empty value shows "Not filled in". */
export function ReviewFields({ fields }: { fields: { label: ReactNode; value?: ReactNode }[] }) {
  return (
    <dl className="rnc-d15-review-facts">
      {fields.map((f, i) => (
        <div key={i} className="rnc-d15-review-fact"><dt>{f.label}</dt><dd>{f.value == null || f.value === '' ? <ReviewEmpty inline /> : f.value}</dd></div>
      ))}
    </dl>
  );
}

/** An inline edit inside a panel (Edit details, a contact): the fields, then Cancel and Save. Save waits for `canSave`. */
export function EditCard({ children, onCancel, onSave, canSave = true, saveLabel = 'Save', cancelLabel = 'Cancel', className }: { children: ReactNode; onCancel: () => void; onSave: () => void; canSave?: boolean; saveLabel?: string; cancelLabel?: string; className?: string }) {
  return (
    <form className={cx('rnc-d15-editcard', className)} onSubmit={(e) => { e.preventDefault(); if (canSave) onSave(); }}>
      {children}
      <div className="rnc-d15-editcard-foot">
        <button type="button" className="rnc-d15-fbtn is-text is-dense" onClick={onCancel}>{cancelLabel}</button>
        <button type="submit" className="rnc-d15-fbtn is-contained is-dense" disabled={!canSave}>{saveLabel}</button>
      </div>
    </form>
  );
}

/** react-hot-toast options for the live dashboard's dark toast ("Setup form link copied", "Copied!"). Pass to <Toaster toastOptions={…} />. */
export const dashToastOptions = {
  style: {
    background: '#363636', color: '#fff', borderRadius: '8px', padding: '8px 10px',
    font: '500 16px/1.3 system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    boxShadow: '0 3px 10px rgba(0, 0, 0, 0.1), 0 3px 3px rgba(0, 0, 0, 0.05)',
  },
} as const;

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { cx } from '../utils';
import { useFieldId } from '../components/Field';

export interface FilterPopoverProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Default "Filter & Search". */
  title?: ReactNode;
  /** The filters, on a two-column grid: FilterSwitch takes one column; FilterRow and FilterDates take both. */
  children: ReactNode;
  onReset?: () => void;
  onApply?: () => void;
  resetLabel?: string;
  applyLabel?: string;
  /** The Filter button. A click on it is left to its own toggle (no close-then-reopen), and focus returns to it on close. */
  anchorRef?: RefObject<HTMLElement | null>;
  /** Put it inside a `position: relative` box beside the Filter button; it opens under it, lined up on the right. */
  className?: string;
}

const Funnel = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" /></svg>
);

/** The white filter card under the Filter button (Dashboard 1.5). Escape, × or a click outside closes it. */
export function FilterPopover({
  open, onOpenChange, title = 'Filter & Search', children, onReset, onApply, resetLabel = 'Reset', applyLabel = 'Apply', anchorRef, className,
}: FilterPopoverProps) {
  const box = useRef<HTMLDivElement>(null);
  const id = useFieldId();
  // The latest callback, so an inline onOpenChange doesn't re-run the effect (and steal focus) on every render.
  const change = useRef(onOpenChange);
  change.current = onOpenChange;
  // Set by a mousedown anywhere in the card's React tree, portals included (a date calendar), before the document sees it.
  const inside = useRef(false);
  // With an anchor, the card is fixed under it (lined up on its right edge), so a scrolling toolbar can't clip it.
  const [place, setPlace] = useState<CSSProperties | undefined>(undefined);
  const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect;
  useIso(() => {
    const anchor = anchorRef?.current;
    if (!open || !anchor) { setPlace(undefined); return undefined; }
    const update = () => {
      const r = anchor.getBoundingClientRect();
      setPlace({ position: 'fixed', top: r.bottom, right: Math.max(8, window.innerWidth - r.right + 6), left: 'auto' }); // as live: flush under, 6px in
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => { window.removeEventListener('resize', update); window.removeEventListener('scroll', update, true); };
  }, [open, anchorRef]);
  useEffect(() => {
    if (!open) return undefined;
    box.current?.focus();
    const anchor = anchorRef?.current ?? null;
    const close = () => { change.current(false); anchor?.focus(); };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // A menu open inside the card (the owner menu) takes this Escape for itself.
      const active = document.activeElement;
      if (active && box.current?.contains(active) && active.closest('[role="menu"]')) return;
      close();
    };
    const onDoc = (e: MouseEvent) => {
      const hit = inside.current || (anchor != null && anchor.contains(e.target as Node));
      inside.current = false;
      if (!hit && box.current && !box.current.contains(e.target as Node)) change.current(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDoc);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onDoc); };
  }, [open, anchorRef]);
  if (!open) return null;
  return (
    <div ref={box} role="dialog" aria-labelledby={`${id}-t`} tabIndex={-1} className={cx('rnc-d15-filter', 'is-dash15', className)} style={place}
      onMouseDownCapture={() => { inside.current = true; }}>
      <div className="rnc-d15-filter-head">
        <span id={`${id}-t`} className="rnc-d15-filter-title"><Funnel />{title}</span>
        <button type="button" className="rnc-d15-filter-close" aria-label="Close" onClick={() => { onOpenChange(false); anchorRef?.current?.focus(); }}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
        </button>
      </div>
      <div className="rnc-d15-filter-body rnc-d15-filter-grid">{children}</div>
      {onReset || onApply ? (
        <div className="rnc-d15-filter-foot">
          {onReset ? <button type="button" className="rnc-d15-filter-reset" onClick={onReset}>{resetLabel}</button> : <span />}
          {onApply ? <button type="button" className="rnc-d15-filter-apply" onClick={onApply}>{applyLabel}</button> : null}
        </div>
      ) : null}
    </div>
  );
}

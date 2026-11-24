import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useFieldId } from '../components/Field';

/**
 * The menu-button behaviour every dashboard menu shares: open state (controlled or not), arrow keys, Home and End, Escape
 * or a click outside to close (focus returns to the trigger), Tab to close.
 */
export function useMenu(count: number, openProp?: boolean, onOpenChange?: (open: boolean) => void) {
  const [inner, setInner] = useState(false);
  const open = openProp ?? inner;
  const setOpen = (v: boolean) => { if (openProp === undefined) setInner(v); onOpenChange?.(v); };
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const refs = useRef<Array<HTMLElement | null>>([]);
  const pop = useRef<HTMLDivElement>(null);
  // Keep the menu on screen: flip it to the other side, or above the button, when it would run off the window.
  const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect;
  useIso(() => {
    const el = pop.current; if (!open || !el) return;
    el.classList.remove('is-flip-x', 'is-flip-y');
    // The visible area: the window, cut down by any scrolling box around the menu (a table's rows).
    let top = 0, left = 0, right = window.innerWidth, bottom = window.innerHeight;
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const o = getComputedStyle(a);
      if (/(auto|scroll|hidden|clip)/.test(o.overflowY + o.overflowX)) {
        const b = a.getBoundingClientRect();
        top = Math.max(top, b.top); left = Math.max(left, b.left); right = Math.min(right, b.right); bottom = Math.min(bottom, b.bottom);
      }
    }
    const r = el.getBoundingClientRect();
    const btn = trigger.current?.getBoundingClientRect();
    if (r.right > right - 4 || r.left < left + 4) el.classList.add('is-flip-x');
    if (r.bottom > bottom - 4 && (btn ? btn.top - r.height : r.top - r.height) > top + 4) el.classList.add('is-flip-y');
  }, [open]);
  const id = useFieldId();

  useEffect(() => { if (open) refs.current[active]?.focus(); }, [open, active]);
  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e: MouseEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
  }); // re-bound each render so it sees the latest setOpen

  const onMenuKey = (e: KeyboardEvent<HTMLElement>) => {
    const last = count - 1;
    const moves: Record<string, number> = { ArrowDown: active >= last ? 0 : active + 1, ArrowUp: active <= 0 ? last : active - 1, Home: 0, End: last };
    if (e.key in moves) { e.preventDefault(); setActive(moves[e.key]); }
    if (e.key === 'Tab') setOpen(false);
  };
  const toggle = (start = 0) => { setActive(start); setOpen(!open); };
  const close = () => { setOpen(false); trigger.current?.focus(); };
  const itemProps = (i: number) => ({ ref: (el: HTMLElement | null) => { refs.current[i] = el; }, tabIndex: i === active ? 0 : -1 });
  return { open, setOpen, toggle, close, wrap, trigger, pop, onMenuKey, itemProps, menuId: `${id}-menu` };
}

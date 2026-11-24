// Dashboard 1.5 Ticket Generator (live v1.18.0): the start page, the editor's frame and fields, the preview pane, the
// saved-ticket view and its version history. The ticket itself (the PDF the app draws, and the server's thermal image)
// stays the app's: it goes in the preview's slot.
import {
  forwardRef, useEffect, useMemo, useRef, useState,
  type ButtonHTMLAttributes, type ChangeEvent, type DragEvent, type InputHTMLAttributes, type KeyboardEvent, type ReactNode,
} from 'react';
import { useFieldId } from '../components/Field';
import { cx } from '../utils';
import { useMenu } from './useMenu';

export type TicketProvince = 'BC' | 'AB' | 'SK' | 'MB' | 'ON';
export const TICKET_PROVINCES: { code: TicketProvince; name: string }[] = [
  { code: 'BC', name: 'British Columbia' }, { code: 'AB', name: 'Alberta' }, { code: 'SK', name: 'Saskatchewan' },
  { code: 'MB', name: 'Manitoba' }, { code: 'ON', name: 'Ontario' },
];
const provinceName = (c: TicketProvince) => TICKET_PROVINCES.find((p) => p.code === c)?.name ?? c;

const svg = (body: ReactNode, size = 16, sw = 2, cls?: string) => (
  <svg className={cls} viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">{body}</svg>
);
const I = {
  back: () => svg(<polyline points="15 18 9 12 15 6" />, 20),
  next: () => svg(<polyline points="9 18 15 12 9 6" />, 16),
  caret: () => <svg className="rnc-tg-caret" viewBox="0 0 10 6" width="10" height="6" aria-hidden="true"><path d="M0 0h10L5 6z" fill="currentColor" /></svg>,
  plus: () => svg(<><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></>, 15),
  trash: () => svg(<><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /></>, 16),
  help: () => svg(<><circle cx="12" cy="12" r="10" /><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" /></>, 16, 1.6),
  users: () => svg(<><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>, 20, 1.6),
  doc: () => svg(<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="8" y1="13" x2="16" y2="13" /><line x1="8" y1="17" x2="16" y2="17" /></>, 20, 1.6),
  cloud: () => <svg viewBox="0 0 30 24" width="30" height="24" aria-hidden="true"><path d="M23.5 9.2A8 8 0 0 0 8.1 7.4 6.6 6.6 0 0 0 7 20.6h16a5.7 5.7 0 0 0 .5-11.4z" fill="#a9cdf5" /><path d="M15 21v-8m-3.5 3L15 12.5l3.5 3.5" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  undo: () => svg(<><path d="M9 14 4 9l5-5" /><path d="M4 9h11a5 5 0 0 1 0 10h-3" /></>, 18),
  redo: () => svg(<><path d="m15 14 5-5-5-5" /><path d="M20 9H9a5 5 0 0 0 0 10h3" /></>, 18),
  bold: () => svg(<><path d="M6 4h8a4 4 0 0 1 0 8H6z" /><path d="M6 12h9a4 4 0 0 1 0 8H6z" /></>, 16, 2.6),
  italic: () => svg(<><line x1="19" y1="4" x2="10" y2="4" /><line x1="14" y1="20" x2="5" y2="20" /><line x1="15" y1="4" x2="9" y2="20" /></>, 16, 2.6),
  bullet: () => svg(<><line x1="9" y1="6" x2="20" y2="6" /><line x1="9" y1="12" x2="20" y2="12" /><line x1="9" y1="18" x2="20" y2="18" /><circle cx="4.5" cy="6" r="1" fill="currentColor" /><circle cx="4.5" cy="12" r="1" fill="currentColor" /><circle cx="4.5" cy="18" r="1" fill="currentColor" /></>, 18),
  ordered: () => svg(<><line x1="10" y1="6" x2="21" y2="6" /><line x1="10" y1="12" x2="21" y2="12" /><line x1="10" y1="18" x2="21" y2="18" /><path d="M4 6h1v4M4 10h2" /><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" /></>, 18),
  refresh: () => svg(<><polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" /><path d="M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15" /></>, 15),
  chevronDown: () => svg(<polyline points="6 9 12 15 18 9" />, 16),
  chevronUp: () => svg(<polyline points="18 15 12 9 6 15" />, 16),
};

/** The small province label on the ticket pages (a stronger look than the table tag). */
export function TicketProvinceTag({ code, className }: { code: TicketProvince; className?: string }) {
  return <span className={cx('rnc-tg-ptag', `is-${code.toLowerCase()}`, className)}>{code}</span>;
}

// ---- Start page ----

export interface TicketClient { id: string; name: string; province: TicketProvince; /** How many setup forms the client has. */ forms?: number }

export interface TicketStartProps {
  clients: TicketClient[];
  onPickClient: (client: TicketClient) => void;
  onPickProvince: (code: TicketProvince) => void;
  title?: ReactNode;
  intro?: ReactNode;
  clientPlaceholder?: string;
  clientHint?: ReactNode;
  className?: string;
}

const formsText = (n?: number) => (!n ? 'No setup forms' : n === 1 ? '1 setup form' : `${n} setup forms`);

/** "Create a ticket": start from a client (searchable) or start blank in a province (Dashboard 1.5, live v1.18). */
export function TicketStart({
  clients, onPickClient, onPickProvince, title = 'Create a ticket',
  intro = 'Start from a client to fill in their raffle details, or start blank in a province.',
  clientPlaceholder = 'Search clients outside BC...', clientHint = 'BC tickets only need a logo and rules of play, so start those blank.', className,
}: TicketStartProps) {
  return (
    <div className={cx('rnc-tg-start', 'is-dash15', className)}>
      <div className="rnc-tg-start-head"><h1>{title}</h1><p>{intro}</p></div>
      <div className="rnc-tg-start-grid">
        <section className="rnc-tg-start-card is-primary" aria-labelledby="rnc-tg-start-client">
          <div className="rnc-tg-start-icon">{I.users()}</div>
          <h2 id="rnc-tg-start-client">Start from a client</h2>
          <p>Fills in the raffle name, logo, brand colour, contact details, draws, ticket packages and prizes from the client&apos;s latest setup form. Everything stays editable.</p>
          <ClientSearch clients={clients} onPick={onPickClient} placeholder={clientPlaceholder} />
          {clientHint ? <div className="rnc-tg-start-hint">{clientHint}</div> : null}
        </section>
        <section className="rnc-tg-start-card" aria-labelledby="rnc-tg-start-blank">
          <div className="rnc-tg-start-icon is-neutral">{I.doc()}</div>
          <h2 id="rnc-tg-start-blank">Start blank</h2>
          <p>Pick the province the raffle is licensed in.</p>
          <div className="rnc-tg-province-list">
            {TICKET_PROVINCES.map((p) => (
              <button key={p.code} type="button" className="rnc-tg-province-option" onClick={() => onPickProvince(p.code)}>
                <span className={cx('rnc-tg-swatch', `is-${p.code.toLowerCase()}`)} aria-hidden="true" />
                <span className="rnc-tg-province-label">{p.name}</span>
                <span className="rnc-tg-province-code" aria-hidden="true">{p.code}</span>
                {I.next()}
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function ClientSearch({ clients, onPick, placeholder }: { clients: TicketClient[]; onPick: (c: TicketClient) => void; placeholder: string }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const id = useFieldId();
  const shown = useMemo(() => clients.filter((c) => !q || c.name.toLowerCase().includes(q.toLowerCase())), [clients, q]);
  useEffect(() => { setActive(0); }, [q]);
  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e: MouseEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);
  const choose = (c: TicketClient) => { setQ(c.name); setOpen(false); onPick(c); };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const n = Math.max(1, shown.length);
    if (e.key === 'ArrowDown') { e.preventDefault(); if (!open) setOpen(true); else setActive((a) => (a + 1) % n); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a - 1 + n) % n); }
    else if (e.key === 'Enter' && open && shown[active]) { e.preventDefault(); choose(shown[active]); }
    else if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); setOpen(false); }
  };
  return (
    <div ref={wrap} className={cx('rnc-tg-search', open && 'is-open')}>
      <input ref={input} type="text" role="combobox" aria-label="Client" aria-autocomplete="list" aria-expanded={open} aria-controls={`${id}-list`}
        aria-activedescendant={open && shown[active] ? `${id}-${shown[active].id}` : undefined} placeholder={placeholder} value={q} autoComplete="off"
        onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onClick={() => setOpen(true)} onKeyDown={onKey} />
      <button type="button" className="rnc-tg-search-toggle" tabIndex={-1} aria-label={open ? 'Close' : 'Open'} onClick={() => { setOpen(!open); input.current?.focus(); }}>{I.caret()}</button>
      {open ? (
        <ul id={`${id}-list`} role="listbox" aria-label="Clients" className="rnc-tg-search-list">
          {shown.map((c, i) => (
            <li key={c.id} id={`${id}-${c.id}`} role="option" aria-selected={i === active} className={cx('rnc-tg-client-option', i === active && 'is-active')}
              onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setActive(i)} onClick={() => choose(c)}>
              <span className="rnc-tg-client-name">{c.name}</span>
              <span className="rnc-tg-client-meta"><TicketProvinceTag code={c.province} /><span className={cx(!c.forms && 'is-muted')}>{formsText(c.forms)}</span></span>
            </li>
          ))}
          {!shown.length ? <li className="rnc-tg-search-none">No clients match</li> : null}
        </ul>
      ) : null}
    </div>
  );
}

// ---- Heads ----

export interface TicketHeadProps {
  province: TicketProvince;
  /** After "Ontario ticket", e.g. "Original" or "Version 2" on a saved ticket. */
  version?: ReactNode;
  title: ReactNode;
  onBack?: () => void;
  backLabel?: string;
  /** Buttons on the right (the saved view's Edit and Clone). */
  actions?: ReactNode;
  className?: string;
}

/** The ticket's heading: back button, province label, "Ontario ticket", and the raffle name. */
export function TicketHead({ province, version, title, onBack, backLabel = 'Back', actions, className }: TicketHeadProps) {
  return (
    <div className={cx('rnc-tg-head', className)}>
      {onBack ? <button type="button" className="rnc-tg-back" aria-label={backLabel} onClick={onBack}>{I.back()}</button> : null}
      <div className="rnc-tg-heading">
        <div className="rnc-tg-eyebrow"><TicketProvinceTag code={province} /><span>{provinceName(province)} ticket{version ? <> · {version}</> : null}</span></div>
        <h1>{title}</h1>
      </div>
      {actions ? <div className="rnc-tg-head-actions">{actions}</div> : null}
    </div>
  );
}

// ---- Editor frame ----

export interface TicketWorkspaceProps {
  /** The editor (a TicketEditor). */
  children: ReactNode;
  /** The preview pane (a TicketPreview). */
  preview: ReactNode;
  previewOpen?: boolean;
  onPreviewOpenChange?: (open: boolean) => void;
  className?: string;
}

/** The editor beside its live preview. The tab between them hides or shows the preview; under 992px the preview hides. */
export function TicketWorkspace({ children, preview, previewOpen: openProp, onPreviewOpenChange, className }: TicketWorkspaceProps) {
  const [inner, setInner] = useState(true);
  const open = openProp ?? inner;
  const set = (v: boolean) => { if (openProp === undefined) setInner(v); onPreviewOpenChange?.(v); };
  return (
    <div className={cx('rnc-tg-workspace', 'is-dash15', !open && 'is-preview-hidden', className)}>
      {children}
      <div className="rnc-tg-pane">
        <button type="button" className="rnc-tg-pane-toggle" aria-label={open ? 'Hide preview' : 'Show preview'} aria-expanded={open} onClick={() => set(!open)}>
          {open ? I.next() : I.back()}
        </button>
        {open ? preview : null}
      </div>
    </div>
  );
}

/** The editor column: a scrolling stack of cards under the head, and the footer with the status and Generate. */
export function TicketEditor({ head, children, actions, className }: { head?: ReactNode; children: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <div className={cx('rnc-tg-editor', className)}>
      <div className="rnc-tg-editor-scroll">{head}<div className="rnc-tg-cards">{children}</div></div>
      {actions}
    </div>
  );
}

/** The editor footer: what's left to fill in, and the main button. */
export function TicketEditorActions({ status, children }: { status?: ReactNode; children: ReactNode }) {
  return <div className="rnc-tg-actions"><div className="rnc-tg-actions-status" role="status">{status}</div>{children}</div>;
}

/** The large navy button (Generate ticket). Grey while disabled. */
export const TicketMainButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ children, className, type = 'submit', ...rest }, ref) => <button ref={ref} type={type} className={cx('rnc-tg-main-btn', className)} {...rest}>{children}</button>,
);
TicketMainButton.displayName = 'TicketMainButton';

export interface TicketCardProps {
  step: number;
  title: ReactNode;
  /** Beside the title, e.g. a TicketHelp. */
  titleExtra?: ReactNode;
  description?: ReactNode;
  /** On the right of the header, e.g. the section's text size. */
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** One numbered section of the editor (Branding, Raffle details, Draws…). */
export function TicketCard({ step, title, titleExtra, description, aside, children, className }: TicketCardProps) {
  const id = useFieldId();
  return (
    <section className={cx('rnc-tg-card', className)} aria-labelledby={`${id}-t`}>
      <header className="rnc-tg-card-head">
        <div className="rnc-tg-card-title">
          <span className="rnc-tg-step" aria-hidden="true">{step}</span>
          <div><h2 id={`${id}-t`}><span>{title}</span>{titleExtra}</h2>{description ? <p>{description}</p> : null}</div>
        </div>
        {aside ? <div className="rnc-tg-card-aside">{aside}</div> : null}
      </header>
      <div className="rnc-tg-card-body">{children}</div>
    </section>
  );
}

/** Fields side by side: two columns (one under 576px). */
export function TicketGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('rnc-tg-grid', className)}>{children}</div>;
}

export interface TicketFieldProps {
  label: ReactNode;
  htmlFor?: string;
  /** On the label's line at the right (the draw's Range check). */
  labelAside?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** Spans both columns of a TicketGrid. */
  wide?: boolean;
  children: ReactNode;
  className?: string;
}

/** A label, its control, and a grey hint or a red error under it. */
export function TicketField({ label, htmlFor, labelAside, hint, error, wide, children, className }: TicketFieldProps) {
  return (
    <div className={cx('rnc-tg-field', wide && 'is-wide', className)}>
      <div className="rnc-tg-label-row"><label className="rnc-tg-label" htmlFor={htmlFor}>{label}</label>{labelAside}</div>
      {children}
      {error ? <div className="rnc-tg-error">{error}</div> : hint ? <div className="rnc-tg-hint">{hint}</div> : null}
    </div>
  );
}

/** The editor's text box (40px, 2px grey outline). `invalid` turns it red; `prefix` puts "$" inside. */
export const TicketInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean; prefix?: string }>(
  ({ invalid, prefix, className, ...rest }, ref) => {
    const el = <input ref={ref} className={cx('rnc-tg-input', invalid && 'is-invalid', prefix && 'has-prefix', className)} aria-invalid={invalid || undefined} {...rest} />;
    return prefix ? <span className="rnc-tg-money"><span className="rnc-tg-money-sign" aria-hidden="true">{prefix}</span>{el}</span> : el;
  },
);
TicketInput.displayName = 'TicketInput';

/** A small grey ? that explains a field. */
export function TicketHelp({ label }: { label: string }) {
  return <button type="button" className="rnc-tg-help" aria-label={label} title={label}>{I.help()}</button>;
}

/** A colour: the swatch opens the system picker, the hex can be typed. */
export function ColorField({ label, value, onChange, id }: { label: ReactNode; value: string; onChange: (hex: string) => void; id?: string }) {
  const auto = useFieldId(); const fid = id ?? auto;
  const [text, setText] = useState(value.toUpperCase());
  useEffect(() => { setText(value.toUpperCase()); }, [value]);
  const typed = (e: ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value.toUpperCase(); setText(v);
    if (/^#[0-9A-F]{6}$/.test(v)) onChange(v.toLowerCase());
  };
  return (
    <TicketField label={label} htmlFor={fid}>
      <div className="rnc-tg-color">
        <label className="rnc-tg-color-swatch" style={{ background: value }}>
          <input type="color" value={value} aria-label={`${typeof label === 'string' ? label : 'Colour'} picker`} onChange={(e) => onChange(e.target.value)} />
        </label>
        <input id={fid} className="rnc-tg-color-hex" value={text} maxLength={7} spellCheck={false} onChange={typed} />
      </div>
    </TicketField>
  );
}

export interface SizeSelectProps {
  /** Points, or null for "Same as main". */
  value: number | null;
  onChange: (pt: number | null) => void;
  sizes?: number[];
  /** Offer "Same as main (12 pt)" first, for a section's own size. */
  inherit?: number;
  /** Shown before the button, e.g. "Text size" in a card's header. */
  label?: string;
  /** Fill the field's width (the main text size). */
  block?: boolean;
  id?: string;
}

/** The text size dropdown: "12 pt", or "Same as main (12 pt)" for a section. */
export function SizeSelect({ value, onChange, sizes = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18], inherit, label, block, id }: SizeSelectProps) {
  const options: (number | null)[] = inherit != null ? [null, ...sizes] : sizes;
  const text = (v: number | null) => (v == null ? `Same as main (${inherit} pt)` : `${v} pt`);
  const m = useMenu(options.length);
  const pick = (v: number | null) => { onChange(v); m.close(); };
  const btn = (
    <div ref={m.wrap} className={cx('rnc-tg-size', block && 'is-block')}>
      <button ref={m.trigger} id={id} type="button" className="rnc-tg-size-toggle" aria-haspopup="listbox" aria-expanded={m.open}
        aria-label={label ? `${label}: ${text(value)}` : undefined}
        onClick={() => m.toggle(Math.max(0, options.indexOf(value)))}
        onKeyDown={(e) => { if (e.key === 'ArrowDown' && !m.open) { e.preventDefault(); m.toggle(Math.max(0, options.indexOf(value))); } }}>
        <span>{text(value)}</span>{I.caret()}
      </button>
      {m.open ? (
        <div ref={m.pop} className="rnc-tg-size-menu" role="listbox" aria-label={label ?? 'Text size'} onKeyDown={m.onMenuKey}>
          {options.map((o, i) => (
            <div key={String(o)} role="option" aria-selected={o === value} className={cx('rnc-tg-size-item', o === value && 'is-active')} {...m.itemProps(i)}
              onClick={() => pick(o)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(o); } }}>
              {o == null ? 'Same as main' : `${o} pt`}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
  return label ? <div className="rnc-tg-size-row"><span className="rnc-tg-size-label" aria-hidden="true">{label}</span>{btn}</div> : btn;
}

export interface LogoDropProps {
  /** The chosen logo, to show in the box. */
  src?: string;
  onFile: (file: File) => void;
  onRemove?: () => void;
  accept?: string;
  title?: ReactNode;
  sub?: ReactNode;
  invalid?: boolean;
  id?: string;
}

/** The logo box: drop a file or click to browse. */
export function LogoDrop({ src, onFile, onRemove, accept = 'image/*', title = 'Drop your logo here', sub = 'or click to browse files', invalid, id }: LogoDropProps) {
  const [over, setOver] = useState(false);
  const drop = (e: DragEvent<HTMLLabelElement>) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files?.[0]; if (f) onFile(f); };
  return (
    <div className="rnc-tg-logo">
      <label className={cx('rnc-tg-drop', over && 'is-over', invalid && 'is-invalid', src && 'has-image')}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop}>
        <input id={id} type="file" accept={accept} className="rnc-tg-drop-input" onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ''; }} />
        {src ? <img src={src} alt="Logo" /> : (
          <span className="rnc-tg-drop-text">{I.cloud()}<span className="rnc-tg-drop-title">{title}</span><span className="rnc-tg-drop-sub">{sub}</span></span>
        )}
      </label>
      {src && onRemove ? <button type="button" className="rnc-tg-link" onClick={onRemove}>Remove logo</button> : null}
    </div>
  );
}

/** A stack of repeatable rows (draws, ticket packages, prizes). */
export function TicketRows({ children }: { children: ReactNode }) { return <div className="rnc-tg-rows">{children}</div>; }

export interface TicketRowProps {
  children: ReactNode;
  /** Shows the bin on the right. Leave it out for the only row (the space stays). */
  onRemove?: () => void;
  removeLabel?: string;
  /** The row's grid, e.g. "1fr 1.5fr 1.5fr". */
  columns?: string;
  className?: string;
}

/** One grey row of fields with its bin. */
export function TicketRow({ children, onRemove, removeLabel = 'Remove', columns, className }: TicketRowProps) {
  return (
    <div className={cx('rnc-tg-row', className)} style={columns ? { gridTemplateColumns: `${columns} 32px` } : undefined}>
      {children}
      {onRemove ? <button type="button" className="rnc-tg-bin" aria-label={removeLabel} onClick={onRemove}>{I.trash()}</button> : <span className="rnc-tg-bin-space" aria-hidden="true" />}
    </div>
  );
}

/** Under a list: the dashed "+ Add …" button and, on the right, the list's error. */
export function TicketListFooter({ addLabel, onAdd, error }: { addLabel: ReactNode; onAdd: () => void; error?: ReactNode }) {
  return (
    <div className="rnc-tg-list-foot">
      <button type="button" className="rnc-tg-add" onClick={onAdd}>{I.plus()}{addLabel}</button>
      {error ? <div className="rnc-tg-error is-right">{error}</div> : null}
    </div>
  );
}

/** A second part of a card, set off by a dashed line (the text under the packages). */
export function TicketSubfield({ children }: { children: ReactNode }) { return <div className="rnc-tg-sub">{children}</div>; }

export type RichCommand = 'undo' | 'redo' | 'bold' | 'italic' | 'bulletList' | 'orderedList';
export interface RichTextFrameProps {
  /** The editor itself (tiptap's EditorContent in the app). */
  children: ReactNode;
  onCommand: (cmd: RichCommand) => void;
  /** Which commands are on (bold, a list) or can't run (undo with no history). */
  active?: Partial<Record<RichCommand, boolean>>;
  disabled?: Partial<Record<RichCommand, boolean>>;
  /** The editing area's height. Default 257px (live). */
  height?: number;
  label?: string;
}

/** The rich text box's frame and toolbar: Undo, Redo, Bold, Italic, bullet and numbered lists. */
export function RichTextFrame({ children, onCommand, active = {}, disabled = {}, height = 257, label = 'Formatting' }: RichTextFrameProps) {
  const b = (cmd: RichCommand, name: string, icon: ReactNode) => (
    <button type="button" className={cx('rnc-tg-rt-btn', active[cmd] && 'is-active')} aria-label={name} title={name} aria-pressed={cmd === 'undo' || cmd === 'redo' ? undefined : !!active[cmd]}
      disabled={disabled[cmd]} onMouseDown={(e) => e.preventDefault()} onClick={() => onCommand(cmd)}>{icon}</button>
  );
  return (
    <div className="rnc-tg-rt">
      <div className="rnc-tg-rt-bar" role="toolbar" aria-label={label}>
        <div className="rnc-tg-rt-group">{b('undo', 'Undo', I.undo())}{b('redo', 'Redo', I.redo())}</div>
        <div className="rnc-tg-rt-group">{b('bold', 'Bold', I.bold())}{b('italic', 'Italic', I.italic())}</div>
        <div className="rnc-tg-rt-group">{b('bulletList', 'Bullet list', I.bullet())}{b('orderedList', 'Numbered list', I.ordered())}</div>
      </div>
      <div className="rnc-tg-rt-content" style={{ minHeight: height }}>{children}</div>
    </div>
  );
}

// ---- Preview ----

export type TicketPreviewMode = 'paper' | 'thermal';
export interface TicketPreviewProps {
  title?: ReactNode;
  /** ready: green "Up to date". busy: amber "Updating…". error: red "Couldn't draw the preview". */
  status?: 'ready' | 'busy' | 'error';
  statusText?: ReactNode;
  mode: TicketPreviewMode;
  onModeChange: (mode: TicketPreviewMode) => void;
  /** Buttons after the switch (TicketPreviewButton: Open, Download PDF). */
  actions?: ReactNode;
  /** The grey line under the preview. */
  note?: ReactNode;
  /** The ticket: TicketPage(s) for paper, a ThermalReceipt for thermal. */
  children: ReactNode;
  /** Floats over the bottom right of the preview (a SampleSale). */
  overlay?: ReactNode;
  className?: string;
}

const STATUS = { ready: 'Up to date', busy: 'Updating…', error: 'Couldn’t draw the preview' };

/** The preview pane: title and status, Paper and Thermal, its buttons, the ticket, and a note. */
export function TicketPreview({ title = 'Live preview', status = 'ready', statusText, mode, onModeChange, actions, note, children, overlay, className }: TicketPreviewProps) {
  return (
    <div className={cx('rnc-tg-preview', 'is-dash15', `is-${mode}`, className)}>
      <div className="rnc-tg-preview-head">
        <div>
          <div className="rnc-tg-preview-title">{title}</div>
          <div className={cx('rnc-tg-preview-status', `is-${status}`)} role="status"><span className="rnc-tg-dot" aria-hidden="true" />{statusText ?? STATUS[status]}</div>
        </div>
        <div className="rnc-tg-preview-actions">
          <div className="rnc-tg-switch" role="tablist" aria-label="Ticket type">
            {(['paper', 'thermal'] as const).map((m) => (
              <button key={m} type="button" role="tab" aria-selected={mode === m} className={cx(mode === m && 'is-active')} onClick={() => onModeChange(m)}>
                {m === 'paper' ? 'Paper' : 'Thermal'}
              </button>
            ))}
          </div>
          {actions}
        </div>
      </div>
      <div className="rnc-tg-preview-body">{children}{overlay}</div>
      {note ? <p className="rnc-tg-preview-note">{note}</p> : null}
    </div>
  );
}

/** A small preview button (Open, Download PDF). `primary` is the navy one. */
export function TicketPreviewButton({ children, icon, primary, onClick, disabled, href }: { children: ReactNode; icon?: ReactNode; primary?: boolean; onClick?: () => void; disabled?: boolean; href?: string }) {
  const cls = cx('rnc-tg-pbtn', primary && 'is-primary');
  const inner = <>{icon ? <span className="rnc-tg-pbtn-ico" aria-hidden="true">{icon}</span> : null}{children}</>;
  return href ? <a className={cls} href={href} target="_blank" rel="noreferrer">{inner}</a> : <button type="button" className={cls} onClick={onClick} disabled={disabled}>{inner}</button>;
}

/** A paper page in the preview: white with a soft shadow, filled by the app's canvas or image. */
export function TicketPage({ children, className }: { children: ReactNode; className?: string }) {
  return <div className="rnc-tg-pages"><div className={cx('rnc-tg-page', className)}>{children}</div></div>;
}

export interface ThermalReceiptProps {
  /** The server's receipt image (384px wide, black and white). */
  src?: string;
  /** Drawn by the page instead of an image (the demo). */
  children?: ReactNode;
  busy?: boolean;
  busyText?: ReactNode;
  alt?: string;
}

/** The 58mm thermal receipt in the preview. While it draws, a pale strip and "Printing your receipt…". */
export function ThermalReceipt({ src, children, busy, busyText = 'Printing your receipt...', alt = 'Thermal receipt' }: ThermalReceiptProps) {
  const empty = busy || (!src && !children);
  return (
    <div className="rnc-tg-thermal">
      <div className={cx('rnc-tg-receipt', empty && 'is-busy')}>{!empty ? (src ? <img src={src} alt={alt} /> : children) : null}</div>
      {empty ? <div className="rnc-tg-receipt-caption" role="status">{busyText}</div> : null}
    </div>
  );
}

export interface SampleSaleLine { label: string; options: string[]; value: string; onChange: (v: string) => void; qty: number; onQty: (n: number) => void }
export interface SampleSaleProps {
  lines: SampleSaleLine[];
  total: ReactNode;
  title?: ReactNode;
  sub?: ReactNode;
  onNewNumbers?: () => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** The thermal preview's sample sale: what the sample buyer bought, which the receipt prints. */
export function SampleSale({ lines, total, title = 'Sample sale', sub = 'What Jane Doe bought', onNewNumbers, open: openProp, onOpenChange }: SampleSaleProps) {
  const [inner, setInner] = useState(true);
  const open = openProp ?? inner;
  const set = (v: boolean) => { if (openProp === undefined) setInner(v); onOpenChange?.(v); };
  return (
    <div className={cx('rnc-tg-sale', !open && 'is-closed')}>
      <div className="rnc-tg-sale-head">
        <div><div className="rnc-tg-sale-title">{title}</div>{open ? <div className="rnc-tg-sale-sub">{sub}</div> : null}</div>
        <div className="rnc-tg-sale-icons">
          {onNewNumbers ? <button type="button" className="rnc-tg-sale-icon" aria-label="New ticket numbers" title="New ticket numbers" onClick={onNewNumbers}>{I.refresh()}</button> : null}
          <button type="button" className="rnc-tg-sale-icon" aria-label={open ? 'Hide the sample sale' : 'Show the sample sale'} aria-expanded={open} onClick={() => set(!open)}>{open ? I.chevronDown() : I.chevronUp()}</button>
        </div>
      </div>
      {open ? (
        <>
          {lines.map((l) => (
            <div key={l.label} className="rnc-tg-sale-line">
              <span className="rnc-tg-sale-label">{l.label}</span>
              <select aria-label={`${l.label} package`} value={l.value} onChange={(e) => l.onChange(e.target.value)}>
                {['None', ...l.options].map((o) => <option key={o}>{o}</option>)}
              </select>
              <span className="rnc-tg-stepper">
                <button type="button" aria-label={`One fewer ${l.label} package`} disabled={l.qty <= 1} onClick={() => l.onQty(l.qty - 1)}>−</button>
                <span aria-live="polite">×{l.qty}</span>
                <button type="button" aria-label={`One more ${l.label} package`} onClick={() => l.onQty(l.qty + 1)}>+</button>
              </span>
            </div>
          ))}
          <div className="rnc-tg-sale-total"><span>Total</span><strong>{total}</strong></div>
        </>
      ) : null}
    </div>
  );
}

// ---- Saved ticket ----

/** The saved ticket: its head and preview, with the version history on the right (under it below 992px). */
export function TicketViewer({ head, children, versions, className }: { head: ReactNode; children: ReactNode; versions?: ReactNode; className?: string }) {
  return (
    <div className={cx('rnc-tg-viewer', 'is-dash15', className)}>
      <div className="rnc-tg-viewer-main"><div className="rnc-tg-viewer-head">{head}</div><div className="rnc-tg-viewer-preview">{children}</div></div>
      {versions}
    </div>
  );
}

/** Edit and Clone in the saved ticket's head. */
export function TicketHeadButton({ children, icon, onClick }: { children: ReactNode; icon?: ReactNode; onClick?: () => void }) {
  return <button type="button" className="rnc-tg-hbtn" onClick={onClick}>{icon ? <span className="rnc-tg-pbtn-ico" aria-hidden="true">{icon}</span> : null}{children}</button>;
}

export interface TicketVersion { id: string; title: ReactNode; date: ReactNode; by?: ReactNode; latest?: boolean }

/** Version history: every saved version, newest first; the chosen one is shown. */
export function VersionHistory({ versions, value, onChange, title = 'Version history' }: { versions: TicketVersion[]; value: string; onChange: (id: string) => void; title?: ReactNode }) {
  return (
    <aside className="rnc-tg-versions" aria-label={typeof title === 'string' ? title : 'Version history'}>
      <div className="rnc-tg-versions-head"><h2>{title}</h2><span className="rnc-tg-count">{versions.length}</span></div>
      <div className="rnc-tg-versions-list">
        {versions.map((v) => (
          <button key={v.id} type="button" aria-current={v.id === value ? 'true' : undefined} className={cx('rnc-tg-version', v.id === value && 'is-active')} onClick={() => onChange(v.id)}>
            <span className="rnc-tg-version-dot" aria-hidden="true" />
            <span className="rnc-tg-version-body">
              <span className="rnc-tg-version-title">{v.title}{v.latest ? <span className="rnc-tg-version-badge">Latest</span> : null}</span>
              <span className="rnc-tg-version-meta">{v.date}</span>
              {v.by ? <span className="rnc-tg-version-meta">by {v.by}</span> : null}
            </span>
          </button>
        ))}
      </div>
    </aside>
  );
}

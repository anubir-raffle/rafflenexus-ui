// Dashboard 1.5 Ticket Generator (live v1.18.0) in the demo: start page, editor with a live preview, saved ticket with
// version history. All names are samples. The paper ticket and the thermal receipt are drawn here for the demo; in the
// app they are the PDF the app draws and the server's receipt image.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import moment from 'moment';
import toast from 'react-hot-toast';
import { DatePicker } from '../src/inputs';
import {
  ColorField, LogoDrop, RichTextFrame, SampleSale, SizeSelect, ThermalReceipt, TicketCard, TicketEditor, TicketEditorActions, TicketField,
  TicketGrid, TicketHead, TicketHeadButton, TicketHelp, TicketInput, TicketListFooter, TicketMainButton, TicketPage, TicketPreview,
  TicketPreviewButton, TicketRow, TicketRows, TicketStart, TicketSubfield, TicketViewer, TicketWorkspace, VersionHistory, TICKET_PROVINCES,
  type RichCommand, type TicketClient, type TicketPreviewMode, type TicketProvince, type TicketVersion,
} from '../src/dashboard';

const svg = (d: ReactNode) => <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{d}</svg>;
const Ico = {
  open: () => svg(<><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></>),
  download: () => svg(<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></>),
  edit: () => svg(<><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></>),
  clone: () => svg(<><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>),
};

export const SAMPLE_TICKET_CLIENTS: TicketClient[] = [
  { id: 'c1', name: 'Sample Youth Club', province: 'AB' },
  { id: 'c2', name: 'Sample Scouts Group', province: 'AB' },
  { id: 'c3', name: 'Sample Arts Society', province: 'ON', forms: 1 },
  { id: 'c4', name: 'Sample Animal Rescue', province: 'ON' },
  { id: 'c5', name: 'Sample Hospice Society', province: 'ON', forms: 2 },
  { id: 'c6', name: 'Sample Hospital Foundation', province: 'SK', forms: 1 },
  { id: 'c7', name: 'Sample Seniors Centre', province: 'MB' },
];

const RULES: Record<TicketProvince, string> = {
  BC: 'This raffle is licensed by the Gaming Policy and Enforcement Branch. Ticket purchasers must be 19 years of age or older and in British Columbia.',
  AB: 'This raffle is licensed by Alberta Gaming, Liquor and Cannabis. Ticket purchasers must be 18 years of age or older and in Alberta.',
  SK: 'This draw will be conducted in accordance with the Online Raffle Sales Standards and is approved by the Saskatchewan Liquor and Gaming Authority. Tickets may be sold and purchased only in Saskatchewan. Ticket purchasers must be 18 years of age or older.',
  MB: 'This raffle is licensed by the Liquor, Gaming and Cannabis Authority of Manitoba. Ticket purchasers must be 18 years of age or older and in Manitoba.',
  ON: 'This draw will be conducted in accordance the requirements specified in the Electronic Raffles section on the AGCO website and is approved by the Alcohol and Gaming Commission of Ontario. Winners consent to the release of their names by the licensee. Tickets may be sold and purchased only in Ontario. Ticket purchasers must be 18 years of age or older.',
};
const TZ: Record<TicketProvince, string> = { BC: 'PST', AB: 'MST', SK: 'CST', MB: 'CST', ON: 'EST' };

interface Draw { key: number; title: string; cutoff: string; draw: string; drawEnd: string; range: boolean }
interface Pack { key: number; qty: string; price: string }
export interface TicketDraft {
  province: TicketProvince; logo?: string; primary: string; secondary: string; size: number;
  name: string; customer: string; location: string;
  draws: Draw[]; drawSize: number | null; packs: Pack[]; packSize: number | null; packText: string;
  prizes: { key: number; text: string }[]; prizeSize: number | null; rules: string; email: string; phone: string; url: string;
}
let k = 1;
const blankDraft = (province: TicketProvince, customer = ''): TicketDraft => ({
  province, primary: '#31c5f4', secondary: '#31c5f4', size: 12, name: '', customer, location: '',
  draws: [{ key: k++, title: '', cutoff: '', draw: '', drawEnd: '', range: false }], drawSize: null,
  packs: [{ key: k++, qty: '', price: '' }], packSize: null, packText: '', prizes: [{ key: k++, text: '' }], prizeSize: null,
  rules: `<p>${RULES[province]}</p><p>For complete rules and regulations,<br>please visit {{ Raffle_URL }}</p>`, email: '', phone: '', url: '',
});
const filledDraft = (c: TicketClient): TicketDraft => ({
  ...blankDraft(c.province, c.name), name: `${c.name.replace(/^Sample /, '')} 50/50`, primary: '#9bbf6e', secondary: '#4ba5dd',
  location: 'Draws will take place at 100 Sample Road, Sampletown.',
  draws: [{ key: k++, title: 'Early Bird', cutoff: '2027-02-19 11:00:00', draw: '2027-02-19 13:00:00', drawEnd: '', range: false },
    { key: k++, title: 'Grand Prize', cutoff: '2027-03-26 12:00:00', draw: '2027-03-26 14:00:00', drawEnd: '', range: false }],
  packs: [{ key: k++, qty: '5', price: '10' }, { key: k++, qty: '20', price: '20' }, { key: k++, qty: '40', price: '100' }],
  prizes: [{ key: k++, text: '50% of the total jackpot' }], email: 'lottery@example.org', phone: '(555) 010-0199', url: 'https://example.org/5050',
});

const missing = (d: TicketDraft) => {
  // As live: a blank Ontario ticket has 11 things left; the raffle name isn't one of them (the ticket reads "Raffle").
  const left = [!d.logo, !d.customer.trim(), !d.location.trim(), !d.email.trim(), !d.phone.trim()].filter(Boolean).length;
  const dr = d.draws.some((x) => x.title && x.cutoff && x.draw) ? 0 : [!d.draws[0]?.title, !d.draws[0]?.cutoff, !d.draws[0]?.draw].filter(Boolean).length;
  const pk = d.packs.some((x) => x.qty && x.price) ? 0 : [!d.packs[0]?.qty, !d.packs[0]?.price].filter(Boolean).length;
  const pz = d.prizes.some((x) => x.text.trim()) ? 0 : 1;
  return left + dr + pk + pz;
};
const when = (v: string, tz: string) => (v ? `${moment(v).format('MMMM Do YYYY, h:mm A')} ${tz}` : 'TBD');
const money = (p: string) => `$${Number(p).toFixed(2)}`;

// ---- the drawn tickets (demo only) ----

function Qr() {
  const cells = useMemo(() => { const out: [number, number][] = []; let s = 7; for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) { s = (s * 9301 + 49297) % 233280; const finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13); if (!finder && s / 233280 > 0.52) out.push([x, y]); } return out; }, []);
  const finder = (x: number, y: number) => <g key={`${x}${y}`}><rect x={x} y={y} width="7" height="7" /><rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" /><rect x={x + 2} y={y + 2} width="3" height="3" /></g>;
  return <svg viewBox="0 0 21 21" className="tk-qr" aria-hidden="true" shapeRendering="crispEdges">{finder(0, 0)}{finder(14, 0)}{finder(0, 14)}{cells.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />)}</svg>;
}

export function PaperTicket({ d }: { d: TicketDraft }) {
  const name = d.name || 'Raffle';
  const packs = d.packs.filter((p) => p.qty && p.price);
  const tz = TZ[d.province];
  return (
    <div className="tk-paper" style={{ ['--tk-p' as string]: d.primary, ['--tk-s' as string]: d.secondary, ['--tk-size' as string]: d.size }}>
      <div className="tk-left">
        <div className="tk-banner"><b className="tk-big">{name}</b><b className="tk-mid">Official ticket</b><b className="tk-small">Supporting {d.customer || 'ABC Company'}</b></div>
        <div className="tk-order"><b>Customer name</b><span>Order #<br /><b>000000</b><br /><br />Amount<br /><b>$0.00</b></span></div>
        <hr />
        <b>Thank you for your ticket purchase.</b>
        <p>This Official Ticket certifies that your name and address have been entered in {name}.<b>This ticket is your official receipt dated XXXXXX 00, 2026 at 00:00:00 p.m. {tz}.</b> If your ticket contains an error in your name or address, please email us at {d.email || 'support@example.com'}.</p>
        <p>{d.location || 'TBD'}</p>
        <b>{d.name ? `${d.name} Draw:` : 'Raffle Draw:'}</b>
        {d.draws.map((x) => <p key={x.key} className="tk-draw"><b>{x.title ? `${x.title} Cut Off Date` : 'Cut Off Date'}</b>: {when(x.cutoff, tz)}<br /><b>{x.title ? `${x.title} Draw Date` : 'Draw Date'}</b>: {when(x.draw, tz)}</p>)}
        <b>Prizes</b>
        {d.prizes.filter((p) => p.text).map((p) => <p key={p.key}>{p.text}</p>)}
        <hr />
        <b>Rules of Play – {d.name || 'Raffle'}:</b>
        <div className="tk-rules" dangerouslySetInnerHTML={{ __html: d.rules.replace('{{ Raffle_URL }}', d.url || '{{ Raffle_URL }}') }} />
        <div className="tk-foot-left"><Qr /></div>
      </div>
      <div className="tk-right">
        {d.logo ? <img src={d.logo} alt="" className="tk-logo" /> : null}
        <b className="tk-name">{name}</b>
        <b>Tickets are:</b>
        {packs.map((p) => <span key={p.key}>{p.qty} for {money(p.price)}</span>)}
        <span className="tk-gap">Your ticket numbers are:<br />000000</span>
        <div className="tk-stub"><b className="tk-name is-small">{name}</b><b>Official ticket</b></div>
      </div>
      <div className="tk-bottom"><span>Licence TBD<br />Copyright © 2026 {name}, All rights reserved.</span><span><b>Customer service</b><br />{d.email || 'support@example.com'}<br />{d.phone}</span></div>
    </div>
  );
}

export function ThermalSample({ d, lines, numbers }: { d: TicketDraft; lines: { label: string; pack: string; qty: number }[]; numbers: string[] }) {
  const bought = lines.filter((l) => l.pack !== 'None');
  const total = bought.reduce((t, l) => t + Number(l.pack.split('$')[1] ?? 0) * l.qty, 0);
  return (
    <div className="tk-thermal">
      {d.logo ? <img src={d.logo} alt="" /> : null}
      <b className="tk-t-name">{d.name || 'Raffle'}</b>
      <span>Official receipt</span>
      <hr />
      <span>Order # 000000</span><span>Jane Doe</span><span>{moment('2026-11-24 14:05').format('MMM D, YYYY h:mm A')}</span>
      <hr />
      {bought.map((l) => <span key={l.label} className="tk-t-row"><span>{l.label} {l.pack} ×{l.qty}</span></span>)}
      <span className="tk-t-row"><b>Total</b><b>${total.toFixed(2)}</b></span>
      <hr />
      <b>Your ticket numbers</b>
      {numbers.map((n) => <span key={n} className="tk-t-num">{n}</span>)}
      <hr />
      {d.draws.map((x) => <span key={x.key}>{x.title || 'Draw'}: {x.draw ? moment(x.draw).format('MMM D, YYYY h:mm A') : 'TBD'}</span>)}
      <span className="tk-t-small">{d.url || 'example.org'}</span>
    </div>
  );
}

// ---- pages ----

function RichText({ html, onChange, label }: { html: string; onChange: (h: string) => void; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<Partial<Record<RichCommand, boolean>>>({});
  const [can, setCan] = useState({ undo: false, redo: false });
  useEffect(() => { if (ref.current && ref.current.innerHTML !== html) ref.current.innerHTML = html; }, [html]);
  const sync = () => { setCan({ undo: document.queryCommandEnabled('undo'), redo: document.queryCommandEnabled('redo') }); setActive({ bold: document.queryCommandState('bold'), italic: document.queryCommandState('italic'), bulletList: document.queryCommandState('insertUnorderedList'), orderedList: document.queryCommandState('insertOrderedList') }); };
  const run = (cmd: RichCommand) => {
    ref.current?.focus();
    const map: Record<RichCommand, string> = { undo: 'undo', redo: 'redo', bold: 'bold', italic: 'italic', bulletList: 'insertUnorderedList', orderedList: 'insertOrderedList' };
    document.execCommand(map[cmd]); sync(); if (ref.current) onChange(ref.current.innerHTML);
  };
  return (
    <RichTextFrame onCommand={run} active={active} disabled={{ undo: !can.undo, redo: !can.redo }}>
      <div ref={ref} contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label={label}
        onInput={(e) => { onChange((e.target as HTMLDivElement).innerHTML); sync(); }} onKeyUp={sync} onMouseUp={sync} />
    </RichTextFrame>
  );
}

const dateInput = (value: string, set: (v: string) => void) => ({ name: 'd', value, onChange: (v: string) => set(v ?? ''), onBlur: () => {}, onFocus: () => {} }) as never;

function TicketEditorPage({ draft: initial, onBack, onGenerate, editing }: { draft: TicketDraft; onBack: () => void; onGenerate: (d: TicketDraft) => void; editing?: boolean }) {
  const [d, setD] = useState(initial);
  const [mode, setMode] = useState<TicketPreviewMode>('paper');
  const [status, setStatus] = useState<'ready' | 'busy'>('ready');
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return undefined; } setStatus('busy'); const t = setTimeout(() => setStatus('ready'), 450); return () => clearTimeout(t); }, [d, mode]);
  const set = <K extends keyof TicketDraft>(key: K, v: TicketDraft[K]) => setD((x) => ({ ...x, [key]: v }));
  const upd = <K extends 'draws' | 'packs' | 'prizes'>(key: K, i: number, patch: Partial<TicketDraft[K][number]>) => setD((x) => ({ ...x, [key]: (x[key] as unknown[]).map((r, j) => (j === i ? { ...(r as object), ...patch } : r)) }));
  const del = (key: 'draws' | 'packs' | 'prizes', i: number) => setD((x) => ({ ...x, [key]: (x[key] as unknown[]).filter((_, j) => j !== i) }));
  const left = missing(d);
  const hasDraw = d.draws.some((x) => x.title && x.cutoff && x.draw);
  const hasPack = d.packs.some((x) => x.qty && x.price);
  const hasPrize = d.prizes.some((x) => x.text.trim());
  const lines = [{ label: 'Raffle', pack: d.packs[0]?.qty && d.packs[0]?.price ? `${d.packs[0].qty} for $${d.packs[0].price}` : 'None', qty: 1 }];

  const preview = (
    <TicketPreview status={status} mode={mode} onModeChange={setMode}
      actions={mode === 'paper' ? <TicketPreviewButton icon={Ico.open()} onClick={() => toast('Opens the PDF in a new tab')}>Open</TicketPreviewButton> : null}
      note={mode === 'paper' ? 'Sample customer, order and ticket numbers are shown. The PDF you generate uses the same layout.' : '58mm thermal receipt (384px, black and white). Sample order details are shown.'}>
      {mode === 'paper' ? <TicketPage><PaperTicket d={d} /></TicketPage>
        : <ThermalReceipt busy={status === 'busy'}><ThermalSample d={d} lines={lines} numbers={['0001234', '0001235']} /></ThermalReceipt>}
    </TicketPreview>
  );
  return (
    <TicketWorkspace preview={preview}>
      <form className="d15-tg-form" onSubmit={(e) => { e.preventDefault(); if (!left) onGenerate(d); }}>
        <TicketEditor head={<TicketHead province={d.province} title={d.name || (editing ? 'Untitled ticket' : 'New ticket')} onBack={onBack} />}
          actions={<TicketEditorActions status={left ? `${left} ${left === 1 ? 'thing' : 'things'} left to fill in.` : 'Ready to generate.'}><TicketMainButton disabled={!!left}>{editing ? 'Save new version' : 'Generate ticket'}</TicketMainButton></TicketEditorActions>}>
          <TicketCard step={1} title="Branding" description="Logo and colours used across the ticket.">
            <TicketGrid>
              <TicketField label="Logo" htmlFor="tg-logo" hint="Required.">
                <LogoDrop id="tg-logo" src={d.logo} onFile={(f) => set('logo', URL.createObjectURL(f))} onRemove={() => set('logo', undefined)} />
              </TicketField>
              <div>
                <div className="d15-tg-colors"><ColorField label="Primary colour" value={d.primary} onChange={(v) => set('primary', v)} /><ColorField label="Secondary colour" value={d.secondary} onChange={(v) => set('secondary', v)} /></div>
                <TicketField label="Main text size" htmlFor="tg-size" className="d15-tg-mt"><SizeSelect id="tg-size" block value={d.size} onChange={(v) => set('size', v ?? 12)} /></TicketField>
              </div>
            </TicketGrid>
          </TicketCard>
          <TicketCard step={2} title="Raffle details" description="Shown in the ticket header and receipt text.">
            <TicketGrid>
              <TicketField label="Raffle name" htmlFor="tg-name"><TicketInput id="tg-name" placeholder="e.g. Hospital Home Lottery" value={d.name} onChange={(e) => set('name', e.target.value)} /></TicketField>
              <TicketField label="Raffle customer" htmlFor="tg-cust"><TicketInput id="tg-cust" placeholder="Organization the raffle supports" value={d.customer} onChange={(e) => set('customer', e.target.value)} /></TicketField>
              <TicketField wide label="Draw location text" htmlFor="tg-loc" hint="Printed on the ticket as written."><TicketInput id="tg-loc" placeholder="e.g. Draws will take place at 123 Main St, Toronto." value={d.location} onChange={(e) => set('location', e.target.value)} /></TicketField>
            </TicketGrid>
          </TicketCard>
          <TicketCard step={3} title="Draws" description="Each draw's cut-off and draw date and time." aside={<SizeSelect label="Text size" inherit={d.size} value={d.drawSize} onChange={(v) => set('drawSize', v)} />}>
            <TicketRows>
              {d.draws.map((x, i) => (
                <TicketRow key={x.key} columns="minmax(0, .7fr) minmax(0, 1fr) minmax(0, 1fr)" onRemove={d.draws.length > 1 ? () => del('draws', i) : undefined} removeLabel={`Remove draw ${i + 1}`}>
                  <TicketField label="Draw name" htmlFor={`tg-dn-${x.key}`} error={!x.title ? 'Draw title is required' : undefined}>
                    <TicketInput id={`tg-dn-${x.key}`} invalid={!x.title} placeholder="e.g. Early Bird 1, Final Draw" value={x.title} onChange={(e) => upd('draws', i, { title: e.target.value })} />
                  </TicketField>
                  <TicketField label="Cut-off" error={!x.cutoff ? 'Cut-off date is required' : undefined}>
                    <DatePicker small label="Cut-off date and time" input={dateInput(x.cutoff, (v) => upd('draws', i, { cutoff: v }))} hideHelperText />
                  </TicketField>
                  <TicketField label="Draw" error={!x.draw ? 'Draw date is required' : undefined}
                    labelAside={<label className="rnc-tg-check"><input type="checkbox" checked={x.range} onChange={(e) => upd('draws', i, { range: e.target.checked })} /><span>Range</span></label>}>
                    <DatePicker small label="Draw date and time" input={dateInput(x.draw, (v) => upd('draws', i, { draw: v }))} hideHelperText />
                    {x.range ? <div className="d15-tg-mt8"><DatePicker small label="Draw end date and time" input={dateInput(x.drawEnd, (v) => upd('draws', i, { drawEnd: v }))} /></div> : null}
                  </TicketField>
                </TicketRow>
              ))}
            </TicketRows>
            <TicketListFooter addLabel="Add draw" onAdd={() => set('draws', [...d.draws, { key: k++, title: '', cutoff: '', draw: '', drawEnd: '', range: false }])} error={!hasDraw ? 'At least one complete and valid draw is required' : undefined} />
          </TicketCard>
          <TicketCard step={4} title="Ticket packages" description={<>Listed under &ldquo;Tickets are:&rdquo; beside the logo.</>} aside={<SizeSelect label="Text size" inherit={d.size} value={d.packSize} onChange={(v) => set('packSize', v)} />}>
            <TicketRows>
              {d.packs.map((x, i) => (
                <TicketRow key={x.key} columns="minmax(0, 1fr) auto minmax(0, 1fr)" onRemove={d.packs.length > 1 ? () => del('packs', i) : undefined} removeLabel={`Remove package ${i + 1}`}>
                  <TicketField label="Tickets" htmlFor={`tg-q-${x.key}`}><TicketInput id={`tg-q-${x.key}`} type="number" min={1} placeholder="Quantity" value={x.qty} onChange={(e) => upd('packs', i, { qty: e.target.value })} /></TicketField>
                  <span className="rnc-tg-row-for">for</span>
                  <TicketField label="Price" htmlFor={`tg-p-${x.key}`}><TicketInput id={`tg-p-${x.key}`} type="number" min={0} prefix="$" placeholder="Price" value={x.price} onChange={(e) => upd('packs', i, { price: e.target.value })} /></TicketField>
                </TicketRow>
              ))}
            </TicketRows>
            <TicketListFooter addLabel="Add ticket package" onAdd={() => set('packs', [...d.packs, { key: k++, qty: '', price: '' }])} error={!hasPack ? 'At least one ticket package is required' : undefined} />
            <TicketSubfield>
              <TicketField label={<>Text under the packages</>} labelAside={<TicketHelp label="Printed under the package list, e.g. a licence note." />}>
                <RichText html={d.packText} onChange={(h) => set('packText', h)} label="Text under the packages" />
              </TicketField>
            </TicketSubfield>
          </TicketCard>
          <TicketCard step={5} title="Prizes" description="Select text and use Ctrl+B or Ctrl+I to format." aside={<SizeSelect label="Text size" inherit={d.size} value={d.prizeSize} onChange={(v) => set('prizeSize', v)} />}>
            <TicketRows>
              {d.prizes.map((x, i) => (
                <TicketRow key={x.key} onRemove={d.prizes.length > 1 ? () => del('prizes', i) : undefined} removeLabel={`Remove prize ${i + 1}`} className="is-prize">
                  <TicketInput aria-label={`Prize ${i + 1}`} placeholder="Describe the prize..." value={x.text} onChange={(e) => upd('prizes', i, { text: e.target.value })} className="d15-tg-prize" />
                </TicketRow>
              ))}
            </TicketRows>
            <TicketListFooter addLabel="Add prize" onAdd={() => set('prizes', [...d.prizes, { key: k++, text: '' }])} error={!hasPrize ? 'At least one prize is required' : undefined} />
          </TicketCard>
          <TicketCard step={6} title="Rules of play" titleExtra={<TicketHelp label="{{ Raffle_URL }} is replaced with the raffle URL below." />} description="Starts with the province's standard wording.">
            <RichText html={d.rules} onChange={(h) => set('rules', h)} label="Rules of play" />
          </TicketCard>
          <TicketCard step={7} title="Contact" description="Where buyers go for help and the full rules.">
            <TicketGrid>
              <TicketField label="Support email" htmlFor="tg-em"><TicketInput id="tg-em" type="email" value={d.email} onChange={(e) => set('email', e.target.value)} /></TicketField>
              <TicketField label="Support phone" htmlFor="tg-ph"><TicketInput id="tg-ph" type="tel" value={d.phone} onChange={(e) => set('phone', e.target.value)} /></TicketField>
              <TicketField wide label="Raffle URL" htmlFor="tg-url"><TicketInput id="tg-url" type="url" placeholder="https://" value={d.url} onChange={(e) => set('url', e.target.value)} /></TicketField>
            </TicketGrid>
          </TicketCard>
        </TicketEditor>
      </form>
    </TicketWorkspace>
  );
}

interface Saved { id: string; draft: TicketDraft; versions: (TicketVersion & { draft: TicketDraft })[] }

function TicketViewerPage({ saved, onBack, onEdit, onClone }: { saved: Saved; onBack: () => void; onEdit: (d: TicketDraft) => void; onClone: (d: TicketDraft) => void }) {
  const [vid, setVid] = useState(saved.versions[0].id);
  const [mode, setMode] = useState<TicketPreviewMode>('paper');
  const v = saved.versions.find((x) => x.id === vid) ?? saved.versions[0];
  const d = v.draft;
  const opts = d.packs.filter((p) => p.qty && p.price).map((p) => `${p.qty} for ${money(p.price).replace('.00', '')}`);
  const [lines, setLines] = useState([{ label: 'Raffle', pack: opts[1] ?? opts[0] ?? 'None', qty: 1 }, { label: '50/50', pack: opts[0] ?? 'None', qty: 1 }]);
  const [nums, setNums] = useState(['0001234', '0001235']);
  const total = lines.reduce((t, l) => t + (l.pack === 'None' ? 0 : Number(l.pack.split('$')[1]) * l.qty), 0);
  const vIndex = saved.versions.length - saved.versions.indexOf(v);
  return (
    <div className="d15-tg-cover">
      <TicketViewer
        head={<TicketHead province={d.province} version={vIndex === 1 ? 'Original' : `Version ${vIndex}`} title={d.name} onBack={onBack}
          actions={<><TicketHeadButton icon={Ico.edit()} onClick={() => onEdit(d)}>Edit</TicketHeadButton><TicketHeadButton icon={Ico.clone()} onClick={() => onClone(d)}>Clone</TicketHeadButton></>} />}
        versions={<VersionHistory versions={saved.versions} value={vid} onChange={setVid} />}>
        <TicketPreview title="Preview" mode={mode} onModeChange={setMode}
          actions={mode === 'paper'
            ? <><TicketPreviewButton icon={Ico.open()} onClick={() => toast('Opens the PDF in a new tab')}>Open</TicketPreviewButton><TicketPreviewButton primary icon={Ico.download()} onClick={() => toast('Downloading the PDF')}>Download PDF</TicketPreviewButton></>
            : <TicketPreviewButton primary icon={Ico.download()} onClick={() => toast('Downloading the PNG')}>Download PNG</TicketPreviewButton>}
          note={mode === 'paper' ? 'Sample customer, order and ticket numbers are shown.' : '58mm thermal receipt (384px, black and white). Sample order details are shown.'}
          overlay={mode === 'thermal' ? (
            <SampleSale total={`$${total.toFixed(2)}`} onNewNumbers={() => setNums(nums.map(() => String(1000000 + Math.floor(Math.random() * 8999999)).slice(0, 7)))}
              lines={lines.map((l, i) => ({ label: l.label, options: opts, value: l.pack, qty: l.qty,
                onChange: (p: string) => setLines(lines.map((x, j) => (j === i ? { ...x, pack: p } : x))),
                onQty: (q: number) => setLines(lines.map((x, j) => (j === i ? { ...x, qty: q } : x))) }))} />) : null}>
          {mode === 'paper' ? <TicketPage><PaperTicket d={d} /></TicketPage> : <ThermalReceipt><ThermalSample d={d} lines={lines} numbers={nums} /></ThermalReceipt>}
        </TicketPreview>
      </TicketViewer>
    </div>
  );
}

const SAMPLE_SAVED = (): Saved => {
  const base = filledDraft({ id: 'x', name: 'Sample Hospital Foundation', province: 'SK', forms: 1 });
  const v1 = { ...base, name: '2027 Sample Spring 50/50', primary: '#31c5f4', packs: [{ key: k++, qty: '1', price: '10' }, { key: k++, qty: '3', price: '25' }, { key: k++, qty: '7', price: '50' }] };
  const v2 = { ...v1, draws: [{ key: k++, title: 'Final', cutoff: '2027-01-30 18:59:00', draw: '2027-01-30 19:00:00', drawEnd: '', range: false }] };
  return { id: 's1', draft: v2, versions: [
    { id: 'v2', title: 'Version 2', date: 'Nov 23, 2026, 3:49 PM', by: 'Sam', latest: true, draft: v2 },
    { id: 'v1', title: 'Original', date: 'Nov 23, 2026, 3:47 PM', by: 'Sam', draft: v1 },
  ] };
};

/** Create Ticket: the start page, then the editor. Generate opens the saved ticket. */
export function TicketCreateFlow({ onSaved, onCancel, start, editing }: { onSaved: (s: Saved) => void; onCancel: () => void; start?: TicketDraft; editing?: boolean }) {
  const [draft, setDraft] = useState<TicketDraft | null>(start ?? null);
  if (!draft) {
    return (
      <div className="d15-page is-tg-start">
        <TicketStart clients={SAMPLE_TICKET_CLIENTS.filter((c) => c.province !== 'BC')} onPickProvince={(p) => setDraft(blankDraft(p))}
          onPickClient={(c) => setDraft(c.forms ? filledDraft(c) : blankDraft(c.province, c.name))} />
      </div>
    );
  }
  return (
    <div className="d15-page is-tg-editor">
      <TicketEditorPage draft={draft} editing={editing} onBack={() => (start ? onCancel() : setDraft(null))}
        onGenerate={(d) => { toast(editing ? 'New version saved' : 'Ticket generated'); onSaved({ id: `t${k++}`, draft: d, versions: [{ id: `v${k++}`, title: 'Original', date: moment().format('MMM D, YYYY, h:mm A'), by: 'Sample', latest: true, draft: d }] }); }} />
    </div>
  );
}

export { TicketViewerPage, SAMPLE_SAVED, TICKET_PROVINCES, type Saved };

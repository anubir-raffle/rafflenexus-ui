// Builder 1.5 (Miguel, 2026-11-17: "start from where the builder is at right now"): the Wizard's v1.5 layout and the
// package's inputs in their 1.5 look, with step pages that stand in for the app's own and behave like them (Miguel,
// 2026-11-18: copy on click when locked, date pickers, licence and prize dropdowns, tooltips with example images).
// Words, tooltips and behaviour are the live builder's, read 2026-11-17/18 (platform/raffle-builder-1.5/ref/NOTES.md).
import { useEffect, useState, type ReactNode } from 'react';
import { Field } from 'react-final-form';
import moment from 'moment';
import { Toaster } from 'react-hot-toast';
import { Button as MuiButton, FormControlLabel, Radio, RadioGroup, Switch as MuiSwitch } from '@mui/material';
import { Wizard, WizardDeadline, WizardHeader, WizardSection, WizardToolbar, type WizardMutators } from '../src/wizard';
import { BriefToolTip, DatePicker, DropdownInput, InputMasked, RncInputsTheme, TextInput, DATEFORMAT_RAFFLE_NEXUS } from '../src/inputs';
import { Avatar, Button, Icon, StatusPill } from '../src';
import { SweetAlert, configureSweetAlert } from '../src/alerts';

type Pack = { tickets: string; price: string; available: string };
type Licence = { name: string; type: string; number: string; early: boolean; alt: boolean; packs: Pack[] };
type Prize = { licence: number; name: string; quantity: string; description: string };
type Brief15 = {
  name: string; subdomain: string; domainType: 'sub' | 'own'; heading: string; subheading: string; cause: string;
  email: string; phone: string; url: string; social: Record<string, string>;
  slides: string[]; salesStart: string; salesClose: string; drawAt: string; location: string;
  licences: Licence[]; prizes: Prize[]; client: { name: string; province: string };
};
type Mode = 'client' | 'qa' | 'completed';

const LOGO = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="420" height="200"><circle cx="100" cy="100" r="84" fill="#0c3f75"/><path d="M84 52h32v32h32v32h-32v32H84v-32H52V84h32z" fill="#ffffff"/><text x="200" y="92" font-family="Arial" font-weight="700" font-size="46" fill="#0c3f75">Sample</text><text x="200" y="146" font-family="Arial" font-weight="400" font-size="40" fill="#126ab5">Hospital</text></svg>')}`;
const RNC_MARK = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="70" height="100"><rect width="70" height="100" fill="#3e8ed0"/><g fill="none" stroke="#fff" stroke-width="6"><circle cx="22" cy="24" r="9"/><circle cx="48" cy="24" r="9"/><circle cx="22" cy="76" r="9"/><circle cx="48" cy="76" r="9"/><path d="M22 33v34M48 33v34M27 31l16 38"/></g></svg>')}`;
const slide = (label: string, a: string, b: string) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="650" height="500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="650" height="500" fill="url(#g)"/><text x="40" y="440" font-family="Arial" font-weight="700" font-size="44" fill="#fff">${label}</text></svg>`)}`;

// The live builder's tooltips, word for word; the example images are the builder's own (public) files. A hosted preview
// that can't load other sites builds with VITE_TIP_BASE pointing at copies published beside it.
const TIP_BASE: string = (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_TIP_BASE ?? 'https://builder.rafflenexus.com/images/tooltips/';
const TIP_IMG = (name: string) => `${TIP_BASE}${name}.webp`;
const tip = (text: string, img?: string): ReactNode => (img ? <><img src={TIP_IMG(img)} alt="" />{text}</> : text);
const TIPS = {
  name: tip('This is the name of your raffle as it will appear in search engine results.'),
  subdomain: tip('A RaffleNexus generated sub-domain specially for this raffle'),
  heading: tip('Example of where the Main Heading Text appears on your raffle website.', 'main_heading_text'),
  subheading: tip('Example of where the Sub Heading Text appears on your raffle website.', 'sub_heading_text'),
  cause: tip('Example of where the Cause Text appears on your raffle website.', 'cause'),
  logo: tip('Example of where the Logo appears on your raffle website. The site logo is displayed at 250px wide. Uploading a 500px wide image is recommended for retina displays.', 'logo'),
  sharing: tip('This is the logo that will be used when sharing your website on social networks. Sharing image size: 600px x 315px.'),
  background: tip('Example of where the background image appears on your raffle website. The recommended size is: 1920px x 1260px.', 'background'),
  support: tip('Example of where the Support Contact Info appears on your raffle website.', 'support'),
  email: tip('This email will be displayed to users for support inquiries.'),
  phone: tip('This phone number will be displayed to users for support inquiries.'),
  slideshow: tip('Slideshow image size: 650x500px', 'Slideshow'),
  dates: tip('To set a deadline at midnight, select the desired date and set the time to 11:59 PM.'),
  licenceName: tip('Enter the name of your raffle. This can be a generic name (for example, "Prize Raffle" or "50/50 Raffle") or a branded name (for example, "Summer Prize Raffle" or "2nd 50/50 Draw").'),
  licenceType: tip("Select the type of licence for this raffle (e.g., '50/50', 'Mixed', etc.)."),
  licenceNumber: tip('If you have not yet been issued a gaming licence, leave this field blank.'),
  early: tip('Enable this to allow early draws for this licence. Early draws let you conduct draws before the final draw date.'),
  alt: tip('Enable this to set custom sales and draw dates that differ from the main raffle dates for this licence.'),
  packs: tip("*Ticket packs are the pricing bundles you're selling for this licence — for example, 1 ticket for $10 or 3 tickets for $25. You can add multiple packs to give buyers different pricing options; each pack draws from the same shared ticket pool for this licence."),
};

const PACKS: Pack[] = [{ tickets: '1', price: '100.00', available: '125' }, { tickets: '3', price: '250.00', available: '195' }, { tickets: '5', price: '400.00', available: '200' }];
const FULL: Brief15 = {
  name: 'Sample Hospital Lottery', subdomain: 'samplehospital', domainType: 'sub',
  heading: 'Sample Hospital Lottery 2027: Win Big for Local Care', subheading: 'Every ticket supports patient care at Sample Hospital.',
  cause: 'Every ticket you buy helps Sample Hospital buy new equipment for its emergency department.\n\nThank you for supporting care close to home.',
  email: 'lottery@samplehospital.org', phone: '(604) 555-0142', url: 'samplehospital.org',
  social: { facebook: 'samplehospital', instagram: 'samplehospital', twitter: '', youtube: '@samplehospital', linkedin: 'company/samplehospital' },
  slides: [slide('Win Big', '#0c3f75', '#126ab5'), slide('Grand prize', '#126ab5', '#2ec4b6'), slide('Buy today', '#7e0c20', '#e44d5c')],
  salesStart: '2026-09-29 09:00:00', salesClose: '2026-10-17 23:59:00', drawAt: '2026-10-17 21:15:00', location: 'Sample Hospital Foundation office',
  licences: [{ name: 'Sample Hospital Lottery', type: 'Prize', number: '176525', early: false, alt: false, packs: PACKS }],
  prizes: [
    { licence: 0, name: 'First Prize - Two Round-Trip Economy Tickets', quantity: '1', description: 'Two round-trip economy tickets anywhere in Canada.' },
    { licence: 0, name: 'Second Prize - Diamond Stud Earrings', quantity: '1', description: '14K white gold diamond stud earrings.' },
  ],
  client: { name: 'Sample Hospital Foundation', province: 'BC' },
};
// The client's form part way through, like the In Progress brief read on 2026-11-17: Website done, the rest still to do.
const IN_PROGRESS: Brief15 = { ...FULL, slides: [], salesStart: '', salesClose: '', drawAt: '', location: '', licences: [], prizes: [] };

const required = (v: unknown) => (v ? undefined : 'This is required');
const datesValid = (v: Brief15) => !!(v.salesStart && v.salesClose && v.drawAt);
const V = {
  website: (v: Brief15) => (v.name && v.subdomain && v.heading && v.cause && v.email ? {} : { _: 'x' }),
  slides: (v: Brief15) => (v.slides.length ? {} : { _: 'x' }),
  dates: (v: Brief15) => (datesValid(v) ? {} : { _: 'x' }),
  licences: (v: Brief15) => (v.licences.length && v.licences.every((l) => l.packs.length) ? {} : { _: 'x' }),
  prizes: (v: Brief15) => (v.prizes.length ? {} : { _: 'x' }),
};
const day = (s: string) => (s ? moment(s, DATEFORMAT_RAFFLE_NEXUS).format('MMM Do, YYYY') : '');
const packLabel = (p: Pack) => (Number(p.tickets) === 1 ? 'Single Ticket' : `${p.tickets || '?'}-Pack`);

/** A text field the way the brief form renders one: react-final-form Field + the package's TextInput. */
function T({ name, label, tooltip, locked, validate, helperText, multiline, type }: {
  name: string; label: string; tooltip?: ReactNode; locked: boolean; validate?: (v: unknown) => string | undefined; helperText?: ReactNode; multiline?: boolean; type?: string;
}) {
  return (
    <Field name={name} validate={validate}>
      {({ input, meta }) => (
        <TextInput {...input} meta={meta} label={label} tooltip={tooltip} disabledAll={locked} type={type}
          error={!locked && meta.touched && !!meta.error} helperText={helperText} {...(multiline ? { multiline: true, minRows: 6 } : null)} />
      )}
    </Field>
  );
}
const Masked = ({ name, label, pre, post, tooltip, locked, helperText }: { name: string; label: string; pre?: string; post?: string; tooltip?: ReactNode; locked: boolean; helperText?: ReactNode }) => (
  <Field name={name}>{({ input, meta }) => <InputMasked input={input} meta={meta} label={label} pre={pre} post={post} tooltip={tooltip} disabledAll={locked} helperText={helperText} />}</Field>
);
// The helper under a field, as live; while it's empty and required, the error takes its place (as live).
const DateField = ({ name, label, locked, helper }: { name: string; label: string; locked: boolean; helper?: string }) => (
  <Field name={name} validate={required}>{({ input, meta }) => <DatePicker input={input} meta={meta} label={label} disabled={locked} helperText={!locked && meta.error ? meta.error : helper} />}</Field>
);
// Helper text under the Dates fields: the live wording (Sales Close At) and the Draw Location note Anubir is adding
// (#raffle-builder, 2026-11-18, Bernadette's wording; Mark and Amanda to confirm).
const HELP = {
  salesClose: 'For a midnight deadline, set the time to 11:59:59 PM on the selected date.',
  location: 'Please provide the physical address where the draw will take place. This should be the in-person location of the draw, not an online or virtual location.',
};

const Upload = ({ label, src, locked }: { label: string; src?: string; locked: boolean }) => (
  <div className="b15-upload">
    {src ? <img src={src} alt="" /> : null}
    <button type="button" className="b15-grey-btn" disabled={locked}><Icon name="upload-simple" size={14} /> {label}</button>
  </div>
);

const SOCIAL: [string, string, string][] = [
  ['facebook', 'Facebook Page', 'https://facebook.com/'], ['instagram', 'Instagram Page', 'https://instagram.com/'],
  ['twitter', 'Twitter Page', 'https://twitter.com/'], ['youtube', 'YouTube Channel', 'https://youtube.com/'],
  ['linkedin', 'LinkedIn Company Profile', 'https://linkedin.com/'],
];

/** The social network's own icon beside its field, as the live builder shows them (Miguel, 2026-11-18). */
function SocialIcon({ name }: { name: string }) {
  const box = (fill: string, children: ReactNode, rx = 5) => (
    <svg className="b15-social-icon" viewBox="0 0 24 24" width="32" height="32" aria-hidden="true"><rect width="24" height="24" rx={rx} fill={fill} />{children}</svg>
  );
  switch (name) {
    case 'facebook':
      return box('#1877f2', <path fill="#fff" d="M15.6 8.2h-1.8c-.5 0-.8.4-.8.9v1.6h2.6l-.4 2.7H13V21h-2.9v-7.6H7.9v-2.7h2.2V8.9c0-2.2 1.3-3.4 3.3-3.4.9 0 1.7.1 2.2.1z" />);
    case 'instagram':
      return (
        <svg className="b15-social-icon" viewBox="0 0 24 24" width="32" height="32" aria-hidden="true">
          <defs><linearGradient id="b15-ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#feda75" /><stop offset=".35" stopColor="#fa7e1e" /><stop offset=".6" stopColor="#d62976" /><stop offset="1" stopColor="#4f5bd5" /></linearGradient></defs>
          <rect width="24" height="24" rx="6" fill="url(#b15-ig)" />
          <rect x="5" y="5" width="14" height="14" rx="4" fill="none" stroke="#fff" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="3.3" fill="none" stroke="#fff" strokeWidth="1.8" /><circle cx="16.3" cy="7.7" r="1.1" fill="#fff" />
        </svg>
      );
    case 'twitter':
      // X's own colours (Miguel, 2026-11-18: "isn't X black?"); the live builder still shows Twitter blue
      return box('#000000', <path fill="#fff" d="M6.4 6h3.5l2.6 3.6L15.6 6h1.8l-4.1 4.8L18 18h-3.5l-2.9-4-3.4 4H6.4l4.4-5.2z" />);
    case 'youtube':
      return box('#ff0000', <path fill="#fff" d="M10 8.3l5.8 3.7-5.8 3.7z" />, 6);
    default:
      return box('#0a66c2', <><circle cx="7.4" cy="7.4" r="1.7" fill="#fff" /><rect x="5.9" y="10" width="3" height="8.4" fill="#fff" /><path fill="#fff" d="M11 10h2.9v1.2c.4-.8 1.5-1.4 2.7-1.4 2.3 0 2.8 1.5 2.8 3.4v5.2h-3v-4.6c0-1-.1-1.9-1.2-1.9s-1.3.9-1.3 1.8v4.7H11z" /></>, 4);
  }
}

/** A row that opens and closes (ticket packs, prizes), like the live builder's accordions. */
function Row({ open, onToggle, summary, onDelete, locked, children, prize }: { open: boolean; onToggle: () => void; summary: ReactNode; onDelete: () => void; locked: boolean; children: ReactNode; prize?: boolean }) {
  return (
    <div className={`b15-row ${open ? 'is-open' : ''} ${prize ? 'is-prize' : ''}`}>
      <div className="b15-row-head">
        <button type="button" className="b15-row-toggle" aria-expanded={open} onClick={onToggle}>{summary}</button>
        <button type="button" className="b15-icon-btn" aria-label="Delete" disabled={locked} onClick={onDelete}><Icon name="trash" size={prize ? 20 : 18} /></button>
        <button type="button" className="b15-icon-btn b15-chevron" aria-label={open ? 'Collapse' : 'Expand'} aria-expanded={open} onClick={onToggle}><Icon name="caret-right" size={18} /></button>
      </div>
      {open ? <div className="b15-row-body">{children}</div> : null}
    </div>
  );
}

function Licences({ v, m, locked, changePage }: { v: Brief15; m: WizardMutators; locked: boolean; changePage: (n: number) => void }) {
  const [open, setOpen] = useState<Set<string>>(new Set());
  const toggle = (k: string) => setOpen((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  if (!datesValid(v)) {
    return (
      <div className="b15-empty">
        <h3>Licences</h3>
        <p className="b15-red"><b>Your draw dates are invalid or empty!</b></p>
        <p>Before creating/updating a Licence, your draw dates must be valid.</p>
        <MuiButton variant="contained" onClick={() => changePage(2)}>Go back to Dates</MuiButton>
      </div>
    );
  }
  return (
    <WizardSection title="Licence(s)" description={<>
      <b>Sales start at:</b> {day(v.salesStart)} | <b>Sales close at:</b> {day(v.salesClose)} | <b>Main draw at:</b> {day(v.drawAt)}<br />
      *All dates are in PST (Pacific), local to British Columbia, Canada</>}>
      {v.licences.map((l, li) => (
        <div className={`b15-licence ${l.type === '50/50' ? 'is-5050' : ''}`} key={li}>
          <div className="b15-licence-head">
            <b>{l.name || 'New Licence'}</b>
            {(['early', 'alt'] as const).map((k) => (
              <Field key={k} name={`licences[${li}].${k}`} type="checkbox">{({ input }) => (
                <span className="b15-toggle">
                  <FormControlLabel control={<MuiSwitch size="small" checked={!!input.checked} onChange={input.onChange} disabled={locked} />} label={k === 'early' ? 'Enable Early Draws' : 'Alternative Dates'} />
                  <BriefToolTip title={k === 'early' ? TIPS.early : TIPS.alt} />
                </span>
              )}</Field>
            ))}
          </div>
          <div className="b15-licence-body">
            <div className="b15-grid is-3">
              <T name={`licences[${li}].name`} label="Licence Name" tooltip={TIPS.licenceName} locked={locked} />
              <Field name={`licences[${li}].type`}>{({ input, meta }) => (
                <DropdownInput input={input} value={input.value} meta={meta} label="Licence Type" tooltip={TIPS.licenceType} disabledAll={locked}
                  options={[{ label: 'Prize', value: 'Prize' }, { label: '50/50', value: '50/50' }, { label: 'Mixed', value: 'Mixed' }]} />
              )}</Field>
              <T name={`licences[${li}].number`} label="Licence Number" tooltip={TIPS.licenceNumber} locked={locked} helperText="*BC Gaming Event Licence" />
            </div>
            <div className="b15-packs-head">
              <b>Ticket Packs <BriefToolTip title={TIPS.packs} /></b>
              <span>
                <button type="button" className="b15-link" onClick={() => setOpen(new Set())}>Collapse All</button>
                <button type="button" className="b15-link" onClick={() => setOpen(new Set(l.packs.map((_p, pi) => `${li}-${pi}`)))}>Expand All</button>
              </span>
            </div>
            {l.packs.map((p, pi) => (
              <Row key={pi} open={open.has(`${li}-${pi}`)} onToggle={() => toggle(`${li}-${pi}`)} locked={locked}
                onDelete={() => m.remove(`licences[${li}].packs`, pi)}
                summary={<><span>{packLabel(p)} for <b>${p.price || '0.00'}</b></span><Icon name="caret-right" size={14} /><span><b>{p.available || 0}</b> available tickets</span></>}>
                <div className="b15-grid is-3">
                  <T name={`licences[${li}].packs[${pi}].tickets`} label="Number of Tickets" type="number" locked={locked} />
                  <Masked name={`licences[${li}].packs[${pi}].price`} label="Price" pre="$" locked={locked} />
                  <T name={`licences[${li}].packs[${pi}].available`} label="Available Tickets" type="number" locked={locked} />
                </div>
              </Row>
            ))}
            <div className="b15-right">
              <button type="button" className="b15-outline-btn" disabled={locked}
                onClick={() => { m.push(`licences[${li}].packs`, { tickets: '', price: '', available: '' }); setOpen((s) => new Set(s).add(`${li}-${l.packs.length}`)); }}>Add Tickets</button>
            </div>
          </div>
        </div>
      ))}
      <div className="b15-right">
        <button type="button" className="b15-grey-btn is-lg" disabled={locked}
          onClick={() => m.push('licences', { name: v.name, type: 'Prize', number: '', early: false, alt: false, packs: [] })}>Create Licence</button>
      </div>
    </WizardSection>
  );
}

function Prizes({ v, m, locked, changePage }: { v: Brief15; m: WizardMutators; locked: boolean; changePage: (n: number) => void }) {
  const [open, setOpen] = useState<number | null>(null);
  if (!v.licences.length) {
    return (
      <div className="b15-empty">
        <h3>Prizes</h3>
        <p>Before creating a Prize, we request that you create a Licence first.</p>
        <MuiButton variant="contained" onClick={() => changePage(3)}>Back to Licences</MuiButton>
      </div>
    );
  }
  return (
    <WizardSection title="Prizes" description="Create your prizes for each Main Draw and/or Early Draws of your Licences">
      {v.licences.map((l, li) => (
        <div className={`b15-licence ${l.type === '50/50' ? 'is-5050' : ''}`} key={li}>
          <div className="b15-licence-head"><b>{l.name || 'New Licence'} - Main Draw</b></div>
          <div className="b15-licence-body">
            {v.prizes.map((p, pi) => (p.licence !== li ? null : (
              <Row key={pi} prize open={open === pi} onToggle={() => setOpen(open === pi ? null : pi)} locked={locked} onDelete={() => m.remove('prizes', pi)}
                summary={<><Icon name="list" size={20} /><span className="b15-thumb">+</span><b>{p.name || 'New Prize'}</b></>}>
                <T name={`prizes[${pi}].name`} label="Prize Name" locked={locked} />
                <T name={`prizes[${pi}].quantity`} label="Quantity" type="number" locked={locked} />
                <T name={`prizes[${pi}].description`} label="Description" locked={locked} multiline />
                <WizardSection size="sm" title="Prize Slides"><div><MuiButton variant="contained" size="small" disabled={locked}>Add Slide</MuiButton></div></WizardSection>
                <WizardSection size="sm" title="Prize Sponsors" />
              </Row>
            )))}
            <div className="b15-right">
              <button type="button" className="b15-outline-btn" disabled={locked}
                onClick={() => { m.push('prizes', { licence: li, name: '', quantity: '1', description: '' }); setOpen(v.prizes.length); }}>Add Prize</button>
            </div>
          </div>
        </div>
      ))}
    </WizardSection>
  );
}

export function Builder15Demo() {
  const [mode, setMode] = useState<Mode>('client');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState('');
  const qa = mode !== 'client';
  const locked = qa && !editing;
  const save = () => { setSaving(true); window.setTimeout(() => setSaving(false), 700); };
  // The alerts take the live builder's SweetAlert look while Builder 1.5 shows (Anubir, 2026-11-18)
  useEffect(() => { configureSweetAlert({ look: '1.5' }); return () => configureSweetAlert({ look: undefined }); }, []);
  return (
    <RncInputsTheme look="1.5">
      <div className={`b15-page ${qa ? 'is-qa' : 'is-client'}`}>
        <Toaster position="top-center" />
        <div className="rnc-row b15-demo-controls">
          {(['client', 'qa', 'completed'] as const).map((md) => (
            <button key={md} type="button" className="rnc-btn rnc-btn-secondary rnc-btn-sm" aria-pressed={mode === md} onClick={() => { setMode(md); setEditing(false); }}>
              {md === 'client' ? 'Client view (in progress)' : md === 'qa' ? 'QA view (Ready for QA)' : 'QA view (Completed)'}
            </button>
          ))}
          <span className="rnc-field-hint">{locked ? 'Locked: click a field to copy it.' : submitted}</span>
        </div>
        {!qa ? <a className="b15-client-name" href="#account">Sample User</a> : null}
        <Wizard<Brief15>
          key={mode}
          layout="v1.5"
          initialValues={mode === 'client' ? IN_PROGRESS : FULL}
          onSubmit={(v) => setSubmitted(`onSubmit called for ${v.name}`)}
          onSave={save}
          isSaving={saving}
          lastSaved="just now"
          disabledAll={locked}
          isQaPage={qa}
          briefStatus={mode === 'qa' ? 2 : mode === 'completed' ? 3 : 1}
          onReviewBlocked={() => SweetAlert.error({ title: 'Cannot Proceed', text: 'Please complete all required sections before proceeding to the Review page.' })}
          toolbar={qa ? () => (
            <WizardToolbar product={null} mark={null} back="#raffles" statusAt="start"
              status={mode === 'qa' ? <StatusPill tone="review" icon="clock">Ready for QA</StatusPill> : <StatusPill tone="success" icon="check-circle">Completed</StatusPill>}
              actions={<>
                {mode === 'qa' ? <Button className="is-complete" size="sm" startIcon="check-circle">Complete Form</Button> : null}
                <Button variant="secondary" size="sm" startIcon="lock-simple" onClick={() => setEditing((x) => !x)}>{editing ? 'Disable Editing' : 'Enable Editing'}</Button>
                <Button size="sm" startIcon="download-simple">Download Images</Button>
                <Avatar size="md" alt="Sample User" />
              </>} />
          ) : undefined}
          header={(v) => <WizardHeader title={v.name} subtitle={v.client.name} logo={LOGO} logoAlt={`${v.client.name} logo`} mark={RNC_MARK} />}
          notice={() => (mode === 'completed' ? null : <WizardDeadline date={mode === 'client' ? 'November 30th, 2026' : 'February 12th, 2027'} />)}
        >
          <Wizard.Page label="Website" validate={V.website}>
            {(_m, v) => (
              <>
                <WizardSection title="Website" description="This is the information that will be used to generate your raffle website. This information will be used for search engine optimization.">
                  <T name="name" label="Raffle Name" tooltip={TIPS.name} locked={locked} validate={required} />
                  <div>
                    <Field name="domainType">{({ input }) => (
                      <RadioGroup row value={input.value} onChange={(e) => input.onChange(e.target.value)} className="b15-radios">
                        <FormControlLabel value="sub" control={<Radio size="small" disabled={locked} />} label="Raffle Nexus sub-domain" />
                        <FormControlLabel value="own" control={<Radio size="small" disabled={locked} />} label="Own domain" />
                      </RadioGroup>
                    )}</Field>
                    <Masked name="subdomain" label="RaffleNexus Sub Domain" pre="https://" post=".rafflenexus.com" tooltip={TIPS.subdomain} locked={locked}
                      helperText="A RaffleNexus generated sub-domain specially for this raffle" />
                  </div>
                  <T name="heading" label="Main Heading Text" tooltip={TIPS.heading} locked={locked} validate={required} />
                  <T name="subheading" label="Sub Heading Text" tooltip={TIPS.subheading} locked={locked} />
                  <div>
                    <T name="cause" label="Cause" tooltip={TIPS.cause} locked={locked} validate={required} multiline />
                    <p className="b15-count">{v.cause.length} characters <Icon name="check-circle" size={12} /></p>
                  </div>
                </WizardSection>
                <WizardSection title="Branding" description="This is the branding information for your website. This information will be used to generate the look and feel of your website.">
                  <div className="b15-brand">
                    <span>Logo <BriefToolTip title={TIPS.logo} /></span><Upload label="Upload Logo" src={LOGO} locked={locked} />
                    <span>B&amp;W Logo</span><Upload label="Upload Custom B&W Logo" locked={locked} />
                    <span>Sharing Image <BriefToolTip title={TIPS.sharing} /></span><Upload label="Upload Sharing Image" locked={locked} />
                    <span>Background Image <BriefToolTip title={TIPS.background} /></span><Upload label="Upload Background Image" locked={locked} />
                  </div>
                </WizardSection>
                <WizardSection title="Support Contact Info" tooltip={<BriefToolTip title={TIPS.support} />} description="This is the contact information for your organization's support team. This information will be displayed on your website.">
                  <T name="email" label="Support Email" tooltip={TIPS.email} locked={locked} validate={required} />
                  <T name="phone" label="Support Phone" tooltip={TIPS.phone} locked={locked} />
                  <Masked name="url" label="Organization URL" pre="https://" locked={locked} />
                </WizardSection>
                <WizardSection size="md" title="Social Media (optional)" description="Provide links to your organization's social media profiles.">
                  {SOCIAL.map(([key, label, prefix]) => (
                    <div className="b15-social" key={key}>
                      <SocialIcon name={key} />
                      <Masked name={`social.${key}`} label={label} pre={prefix} locked={locked} />
                    </div>
                  ))}
                </WizardSection>
              </>
            )}
          </Wizard.Page>
          <Wizard.Page label="Slideshow" validate={V.slides}>
            {(_m, v) => (v.slides.length ? (
              <WizardSection title="Slideshow" tooltip={<BriefToolTip title={TIPS.slideshow} />} description={<>Drag the slides to sort and click on a slide to edit<br />Minimum image size: 650x500px</>}>
                <div className="b15-slides">{v.slides.map((s, i) => <img key={i} src={s} alt={`Slide ${i + 1}`} />)}</div>
              </WizardSection>
            ) : (
              <div className="b15-drop">
                <Icon name="upload-simple" size={56} />
                <h3>Upload your slides <BriefToolTip title={TIPS.slideshow} /></h3>
                <p>Drag and Drop your images here or Click to Upload</p>
                <p className="b15-red">Slideshow image size: 650x500px</p>
              </div>
            ))}
          </Wizard.Page>
          <Wizard.Page label="Dates" validate={V.dates}>
            <WizardSection title="Dates" tooltip={<BriefToolTip title={TIPS.dates} />} description="*All dates and times are in PST (Pacific), local to British Columbia, Canada">
              <div className="b15-grid is-2">
                <DateField name="salesStart" label="Sales Start At" locked={locked} />
                <DateField name="salesClose" label="Sales Close At" locked={locked} helper={HELP.salesClose} />
                <DateField name="drawAt" label="Final Draws Are At" locked={locked} />
                <T name="location" label="Draw Location" locked={locked} helperText={HELP.location} />
              </div>
            </WizardSection>
          </Wizard.Page>
          <Wizard.Page label="Licences" validate={V.licences}>
            {(m, v, changePage) => <Licences v={v} m={m} locked={locked} changePage={changePage} />}
          </Wizard.Page>
          <Wizard.Page label="Prizes" validate={V.prizes}>
            {(m, v, changePage) => <Prizes v={v} m={m} locked={locked} changePage={changePage} />}
          </Wizard.Page>
          <Wizard.Page label="Review" hide={() => qa}>
            <WizardSection title="Review" description="Check every section, then submit your form." />
          </Wizard.Page>
        </Wizard>
      </div>
    </RncInputsTheme>
  );
}

// Builder 1.5 (Miguel, 2026-11-17: "start from where the builder is at right now"): the Wizard's v1.5 layout with step pages
// that stand in for the app's own. The frame (top bar, deadline, card, header, step bar, footer) is the package; the fields
// are plain MUI with MUI's default theme, as the live builder draws them. Words are the live builder's, read 2026-11-17.
import { useState, type ReactNode } from 'react';
import { Field } from 'react-final-form';
import { Button as MuiButton, FormControlLabel, InputAdornment, MenuItem, Radio, RadioGroup, TextField as MuiTextField } from '@mui/material';
import { Wizard, WizardDeadline, WizardHeader, WizardSection, WizardToolbar } from '../src/wizard';
import { Avatar, Button, Icon, StatusPill } from '../src';

type Pack = { label: string; price: string; available: string };
type Brief15 = {
  name: string; subdomain: string; domainType: 'sub' | 'own'; heading: string; subheading: string; cause: string;
  email: string; phone: string; url: string; social: Record<string, string>;
  slides: string[]; salesStart: string; salesClose: string; drawAt: string; location: string;
  licence?: { name: string; type: 'Prize' | '50/50'; number: string; packs: Pack[] };
  prizes: string[]; client: { name: string; province: string };
};
type Mode = 'client' | 'qa' | 'completed';

const LOGO = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="420" height="200"><circle cx="100" cy="100" r="84" fill="#0c3f75"/><path d="M84 52h32v32h32v32h-32v32H84v-32H52V84h32z" fill="#ffffff"/><text x="200" y="92" font-family="Arial" font-weight="700" font-size="46" fill="#0c3f75">Sample</text><text x="200" y="146" font-family="Arial" font-weight="400" font-size="40" fill="#126ab5">Hospital</text></svg>')}`;
const RNC_MARK = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="70" height="100"><rect width="70" height="100" fill="#3e8ed0"/><g fill="none" stroke="#fff" stroke-width="6"><circle cx="22" cy="24" r="9"/><circle cx="48" cy="24" r="9"/><circle cx="22" cy="76" r="9"/><circle cx="48" cy="76" r="9"/><path d="M22 33v34M48 33v34M27 31l16 38"/></g></svg>')}`;
const slide = (label: string, a: string, b: string) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="650" height="500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="650" height="500" fill="url(#g)"/><text x="40" y="440" font-family="Arial" font-weight="700" font-size="44" fill="#fff">${label}</text></svg>`)}`;

const PACKS: Pack[] = [
  { label: 'Single Ticket', price: '100.00', available: '125' },
  { label: '3-Pack', price: '250.00', available: '195' },
  { label: '5-Pack', price: '400.00', available: '200' },
];
const FULL: Brief15 = {
  name: 'Sample Hospital Lottery', subdomain: 'samplehospital', domainType: 'sub',
  heading: 'Sample Hospital Lottery 2027: Win Big for Local Care', subheading: 'Every ticket supports patient care at Sample Hospital.',
  cause: 'Every ticket you buy helps Sample Hospital buy new equipment for its emergency department.\n\nThank you for supporting care close to home.',
  email: 'lottery@samplehospital.org', phone: '(604) 555-0142', url: 'samplehospital.org',
  social: { facebook: 'samplehospital', instagram: 'samplehospital', twitter: '', youtube: '@samplehospital', linkedin: 'company/samplehospital' },
  slides: [slide('Win Big', '#0c3f75', '#126ab5'), slide('Grand prize', '#126ab5', '#2ec4b6'), slide('Buy today', '#7e0c20', '#e44d5c')],
  salesStart: 'Sep 29th, 2026 9:00 AM', salesClose: 'Oct 17th, 2026 11:59 PM', drawAt: 'Oct 17th, 2026 9:15 PM', location: 'Sample Hospital Foundation office',
  licence: { name: 'Sample Hospital Lottery', type: 'Prize', number: '176525', packs: PACKS },
  prizes: ['First Prize - Two Round-Trip Economy Tickets', 'Second Prize - Diamond Stud Earrings'],
  client: { name: 'Sample Hospital Foundation', province: 'BC' },
};
// The client's form part way through, like the In Progress brief read on 2026-11-17: Website done, the rest still to do.
const IN_PROGRESS: Brief15 = { ...FULL, slides: [], salesStart: '', salesClose: '', drawAt: '', location: '', licence: undefined, prizes: [] };

const need = (ok: boolean) => (ok ? {} : { _: 'This is required' });
const V = {
  website: (v: Brief15) => need(!!(v.name && v.subdomain && v.heading && v.cause && v.email)),
  slides: (v: Brief15) => need(v.slides.length > 0),
  dates: (v: Brief15) => need(!!(v.salesStart && v.salesClose && v.drawAt)),
  licences: (v: Brief15) => need(!!v.licence?.number && !!v.licence.packs.length),
  prizes: (v: Brief15) => need(v.prizes.length > 0),
};

// The live builder's grey circled "i" at the end of each field
const Info = () => (
  <svg className="b15-info" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M12 11v5M12 8h.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
);

/** A field drawn the way the live builder draws it: MUI outlined, floating label, the info icon at the end. */
function F({ name, label, disabled, multiline, start, end, helper, required, info = true, select, children }: {
  name: string; label: string; disabled?: boolean; multiline?: boolean; start?: ReactNode; end?: ReactNode; helper?: ReactNode; required?: boolean; info?: boolean; select?: boolean; children?: ReactNode;
}) {
  return (
    <Field name={name}>
      {({ input }) => {
        const empty = required && !input.value;
        return (
          <MuiTextField
            {...input} id={name} label={label} fullWidth disabled={disabled} multiline={multiline} minRows={multiline ? 6 : undefined} select={select}
            error={empty && !disabled} helperText={empty && !disabled ? 'This is required' : helper}
            InputProps={{
              startAdornment: start ? <InputAdornment position="start" className="b15-adorn">{start}</InputAdornment> : undefined,
              endAdornment: end || info ? <InputAdornment position="end" className="b15-adorn">{end}{info && !select ? <Info /> : null}</InputAdornment> : undefined,
            }}
          >{children}</MuiTextField>
        );
      }}
    </Field>
  );
}

const Upload = ({ label, src, disabled }: { label: string; src?: string; disabled?: boolean }) => (
  <div className="b15-upload">
    {src ? <img src={src} alt="" /> : null}
    <button type="button" className="b15-grey-btn" disabled={disabled}><Icon name="upload-simple" size={14} /> {label}</button>
  </div>
);

const SOCIAL: [string, string, string, string][] = [
  ['facebook', 'Facebook Page', 'https://facebook.com/', '#1877f2'], ['instagram', 'Instagram Page', 'https://instagram.com/', '#e1306c'],
  ['twitter', 'Twitter Page', 'https://twitter.com/', '#1d9bf0'], ['youtube', 'YouTube Channel', 'https://youtube.com/', '#ff0000'],
  ['linkedin', 'LinkedIn Company Profile', 'https://linkedin.com/', '#0a66c2'],
];

/** The "Cannot Proceed" alert the live builder shows when Review is picked too early (its SweetAlert, drawn for the demo). */
function CannotProceed({ onClose }: { onClose: () => void }) {
  return (
    <div className="b15-alert-back" role="presentation" onClick={onClose}>
      <div className="b15-alert" role="alertdialog" aria-modal="true" aria-labelledby="b15-alert-title" onClick={(e) => e.stopPropagation()}>
        <span className="b15-alert-icon"><Icon name="x" size={16} /></span>
        <h2 id="b15-alert-title">Cannot Proceed</h2>
        <button type="button" className="b15-alert-close" aria-label="Close" onClick={onClose}><Icon name="x" size={18} /></button>
        <p>Please complete all required sections before proceeding to the Review page.</p>
        <button type="button" className="b15-alert-ok" onClick={onClose} autoFocus>OK</button>
      </div>
    </div>
  );
}

export function Builder15Demo() {
  const [mode, setMode] = useState<Mode>('client');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [submitted, setSubmitted] = useState('');
  const qa = mode !== 'client';
  const locked = qa && !editing;
  const save = () => { setSaving(true); window.setTimeout(() => setSaving(false), 700); };
  return (
    <div className={`b15-page ${qa ? 'is-qa' : 'is-client'}`}>
      <div className="rnc-row b15-demo-controls">
        {(['client', 'qa', 'completed'] as const).map((m) => (
          <button key={m} type="button" className="rnc-btn rnc-btn-secondary rnc-btn-sm" aria-pressed={mode === m} onClick={() => { setMode(m); setEditing(false); }}>
            {m === 'client' ? 'Client view (in progress)' : m === 'qa' ? 'QA view (Ready for QA)' : 'QA view (Completed)'}
          </button>
        ))}
        <span className="rnc-field-hint">{submitted}</span>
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
        onReviewBlocked={() => setBlocked(true)}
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
                <F name="name" label="Raffle Name" disabled={locked} required />
                <div>
                  <Field name="domainType">{({ input }) => (
                    <RadioGroup row value={input.value} onChange={(e) => input.onChange(e.target.value)} className="b15-radios">
                      <FormControlLabel value="sub" control={<Radio size="small" disabled={locked} />} label="Raffle Nexus sub-domain" />
                      <FormControlLabel value="own" control={<Radio size="small" disabled={locked} />} label="Own domain" />
                    </RadioGroup>
                  )}</Field>
                  <F name="subdomain" label="RaffleNexus Sub Domain" disabled={locked} required start="https://" end={<span className="b15-suffix">.rafflenexus.com</span>}
                    helper="A RaffleNexus generated sub-domain specially for this raffle" />
                </div>
                <F name="heading" label="Main Heading Text" disabled={locked} required />
                <F name="subheading" label="Sub Heading Text" disabled={locked} />
                <div>
                  <F name="cause" label="Cause" disabled={locked} multiline required />
                  <p className="b15-count">{v.cause.length} characters <Icon name="check-circle" size={12} /></p>
                </div>
              </WizardSection>
              <WizardSection title="Branding" description="This is the branding information for your website. This information will be used to generate the look and feel of your website.">
                <div className="b15-brand">
                  <span>Logo <Info /></span><Upload label="Upload Logo" src={LOGO} disabled={locked} />
                  <span>B&amp;W Logo</span><Upload label="Upload Custom B&W Logo" disabled={locked} />
                  <span>Sharing Image <Info /></span><Upload label="Upload Sharing Image" disabled={locked} />
                  <span>Background Image <Info /></span><Upload label="Upload Background Image" disabled={locked} />
                </div>
              </WizardSection>
              <WizardSection title="Support Contact Info" tooltip={<Info />} description="This is the contact information for your organization's support team. This information will be displayed on your website.">
                <F name="email" label="Support Email" disabled={locked} required />
                <F name="phone" label="Support Phone" disabled={locked} />
                <F name="url" label="Organization URL" disabled={locked} start="https://" info={false} />
              </WizardSection>
              <WizardSection size="md" title="Social Media (optional)" description="Provide links to your organization's social media profiles.">
                {SOCIAL.map(([key, label, prefix, colour]) => (
                  <div className="b15-social" key={key}>
                    <span className="b15-social-icon" style={{ background: colour }} aria-hidden="true">{label[0]}</span>
                    <F name={`social.${key}`} label={label} disabled={locked} start={prefix} info={false} />
                  </div>
                ))}
              </WizardSection>
            </>
          )}
        </Wizard.Page>
        <Wizard.Page label="Slideshow" validate={V.slides}>
          {(_m, v) => (v.slides.length ? (
            <WizardSection title="Slideshow" description={<>Drag the slides to sort and click on a slide to edit<br />Minimum image size: 650x500px</>}>
              <div className="b15-slides">{v.slides.map((s, i) => <img key={i} src={s} alt={`Slide ${i + 1}`} />)}</div>
            </WizardSection>
          ) : (
            <div className="b15-drop">
              <Icon name="upload-simple" size={56} />
              <h3>Upload your slides <Info /></h3>
              <p>Drag and Drop your images here or Click to Upload</p>
              <p className="b15-red">Slideshow image size: 650x500px</p>
            </div>
          ))}
        </Wizard.Page>
        <Wizard.Page label="Dates" validate={V.dates}>
          <WizardSection title="Dates" tooltip={<Info />} description="*All dates and times are in PST (Pacific), local to British Columbia, Canada">
            <div className="b15-grid">
              <F name="salesStart" label="Sales Start At" disabled={locked} required info={false} end={<Icon name="calendar-blank" size={22} />} />
              <F name="salesClose" label="Sales Close At" disabled={locked} required info={false} end={<Icon name="calendar-blank" size={22} />}
                helper="For a midnight deadline, set the time to 11:59:59 PM on the selected date." />
              <F name="drawAt" label="Final Draws Are At" disabled={locked} required info={false} end={<Icon name="calendar-blank" size={22} />} />
              <F name="location" label="Draw Location" disabled={locked} info={false} />
            </div>
          </WizardSection>
        </Wizard.Page>
        <Wizard.Page label="Licences" validate={V.licences}>
          {(_m, v) => (
            <WizardSection title="Licence(s)" description={v.licence ? <>
              <b>Sales start at:</b> Sep 29th, 2026 | <b>Sales close at:</b> Oct 17th, 2026 | <b>Main draw at:</b> Oct 17th, 2026<br />
              *All dates are in PST (Pacific), local to British Columbia, Canada</> : '*All dates are in PST (Pacific), local to British Columbia, Canada'}>
              {v.licence ? (
                <div className={`b15-licence ${v.licence.type === '50/50' ? 'is-5050' : ''}`}>
                  <div className="b15-licence-head">
                    <b>{v.licence.name}</b>
                    <span className="b15-toggle"><i /> Enable Early Draws <Info /></span>
                    <span className="b15-toggle"><i /> Alternative Dates <Info /></span>
                  </div>
                  <div className="b15-licence-body">
                    <div className="b15-grid is-3">
                      <F name="licence.name" label="Licence Name" disabled={locked} />
                      <F name="licence.type" label="Licence Type" disabled={locked} select>
                        <MenuItem value="Prize">Prize</MenuItem><MenuItem value="50/50">50/50</MenuItem>
                      </F>
                      <F name="licence.number" label="Licence Number" disabled={locked} helper="*BC Gaming Event Licence" />
                    </div>
                    <div className="b15-packs-head"><b>Ticket Packs <Info /></b><span>Collapse All&nbsp;&nbsp;Expand All</span></div>
                    {v.licence.packs.map((p) => (
                      <div className="b15-pack" key={p.label}>
                        <span>{p.label} for <b>${p.price}</b></span><Icon name="caret-right" size={14} /><span><b>{p.available}</b> available tickets</span>
                        <span className="b15-grow" /><Icon name="trash" size={16} /><Icon name="arrow-down" size={16} />
                      </div>
                    ))}
                    <div className="b15-right"><button type="button" className="b15-outline-btn" disabled={locked}>Add Tickets</button></div>
                  </div>
                </div>
              ) : null}
              <div className="b15-right"><button type="button" className="b15-grey-btn is-lg" disabled={locked}>Create Licence</button></div>
            </WizardSection>
          )}
        </Wizard.Page>
        <Wizard.Page label="Prizes" validate={V.prizes}>
          {(_m, v, changePage) => (v.licence ? (
            <WizardSection title="Prizes" description="Create your prizes for each Main Draw and/or Early Draws of your Licences">
              <div className="b15-licence">
                <div className="b15-licence-head"><b>{v.licence.name} - Main Draw</b></div>
                <div className="b15-licence-body">
                  {v.prizes.map((p) => (
                    <div className="b15-pack is-prize" key={p}>
                      <Icon name="list" size={18} /><span className="b15-thumb">+</span><b>{p}</b><span className="b15-grow" /><Icon name="trash" size={18} /><Icon name="arrow-down" size={18} />
                    </div>
                  ))}
                </div>
              </div>
            </WizardSection>
          ) : (
            <div className="b15-empty">
              <h3>Prizes</h3>
              <p>Before creating a Prize, we request that you create a Licence first.</p>
              <MuiButton variant="contained" onClick={() => changePage(3)}>Back to Licences</MuiButton>
            </div>
          ))}
        </Wizard.Page>
        <Wizard.Page label="Review" hide={() => qa}>
          <WizardSection title="Review" description="Check every section, then submit your form." />
        </Wizard.Page>
      </Wizard>
      {blocked ? <CannotProceed onClose={() => setBlocked(false)} /> : null}
    </div>
  );
}

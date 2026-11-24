// Dashboard 1.5 demo: the raffle and client panels (flyouts) and the What's New page, from the package's parts.
// Every name, email and release note below is invented (the package is public).
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import moment from 'moment';
import toast, { Toaster } from 'react-hot-toast';
import { DatePicker, TextArea, TextInput } from '../src/inputs';
import { StatusPill } from '../src';
import {
  Changelog, DashModal, EditCard, FactList, Flyout, FlyoutActions, FlyoutButton, FlyoutSection, FlyoutTabs, Notice, OwnerPicker, PersonRow, ProgressRow,
  ReviewCard, ReviewEmpty, ReviewFields, ReviewGrid, RowMenu, StateBadge, Tag, dashToastOptions,
} from '../src/dashboard';
import { F } from './feather';

export type RaffleStatus = 'not' | 'progress' | 'qa' | 'done';
export interface RaffleInfo {
  name: string; client: string; province: 'BC' | 'AB' | 'MB' | 'ON' | 'SK'; status: RaffleStatus; progress: number;
  owner: { name: string; color: string }; created: string; deadline: string; deadlinePassed?: boolean; daysLeft?: number;
  submitted?: string; completed?: string; recipients: { email: string; color: string; sub: string; state: 'Opened' | 'Sent' | 'Not opened' }[];
}
const PROVINCE: Record<RaffleInfo['province'], string> = { BC: 'British Columbia', AB: 'Alberta', MB: 'Manitoba', ON: 'Ontario', SK: 'Saskatchewan' };
const STATUS: Record<RaffleStatus, { tone: 'neutral' | 'progress' | 'review' | 'success'; label: string; icon: ReactNode }> = {
  not: { tone: 'neutral', label: 'Not Started', icon: F.clock(16) }, progress: { tone: 'progress', label: 'In Progress', icon: F.activity(16) },
  qa: { tone: 'review', label: 'Ready for QA', icon: F.anchor(16) }, done: { tone: 'success', label: 'Completed', icon: F.checkCircle(16) },
};
// const Chevron = () => <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>;
const Plus = () => <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>;
const Eye = () => <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>;
const Check = () => <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>;
const Upload = () => <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>;
const Pencil = () => <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" /></svg>;
const Next = () => <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>;

const PEOPLE = [
  { id: 'me', name: 'Sample Person', sub: 'You', color: '#a2399d' }, { id: 'alex', name: 'Alex Carter', color: '#8b2d81' },
  { id: 'bailey', name: 'Bailey Shaw', color: '#318159' }, { id: 'kim', name: 'Kim Bell', color: '#4ba5dd' },
  { id: 'erin', name: 'Erin Vance', color: '#4934b2' }, { id: 'lee', name: 'Lee Hart', color: '#9653c6' }, { id: 'sky', name: 'Sky Kaur', color: '#ae247d' },
];
const copy = (text: string, message: string) => { navigator.clipboard?.writeText(text).catch(() => {}); toast(message); };

interface Panels { openRaffle: (r: RaffleInfo) => void; openClient: (c: ClientInfo) => void }
const PanelsContext = createContext<Panels>({ openRaffle: () => {}, openClient: () => {} });
export const usePanels = () => useContext(PanelsContext);

/** Both panels and their dialogs, shared by every page so a raffle can open its client and a client its raffles. */
export function PanelsProvider({ children }: { children: ReactNode }) {
  const [raffle, setRaffle] = useState<RaffleInfo | null>(null);
  const [client, setClient] = useState<ClientInfo | null>(null);
  const api = useMemo<Panels>(() => ({ openRaffle: (r) => { setClient(null); setRaffle(r); }, openClient: (c) => { setRaffle(null); setClient(c); } }), []);
  return (
    <PanelsContext.Provider value={api}>
      {children}
      <RaffleFlyout raffle={raffle} onClose={() => setRaffle(null)} onChange={setRaffle} onClient={(r) => api.openClient(SAMPLE_CLIENT(r.client, r.province))} />
      <ClientFlyout client={client} onClose={() => setClient(null)} onRaffle={(name) => api.openRaffle(sampleRaffle(name, client?.name ?? '', PEOPLE[4], 'qa', 94, false))} />
      <Toaster position="top-center" toastOptions={dashToastOptions} />
    </PanelsContext.Provider>
  );
}

function ExtendDeadline({ open, onClose, onSave }: { open: boolean; onClose: () => void; onSave: (date: string) => void }) {
  const [value, setValue] = useState('2026-11-10 00:00:00');
  return (
    <DashModal open={open} onClose={onClose} title="Extend Deadline"
      footer={<><button type="button" className="rnc-d15-tbutton" onClick={onClose}>Close</button><button type="button" className="rnc-d15-tbutton" onClick={() => { onSave(moment(value).format('MMM D, YYYY')); onClose(); }}>Update Deadline</button></>}>
      <div>
        <DatePicker label="Deadline" input={{ name: 'deadline', value, onChange: (v: string) => setValue(v), onBlur: () => {}, onFocus: () => {} } as never} />
        <p className="rnc-d15-modal-note">Local to America/Vancouver Timezone</p>
      </div>
    </DashModal>
  );
}

function SetupFormReview({ raffle, onClose }: { raffle: RaffleInfo | null; onClose: () => void }) {
  return (
    <DashModal open={!!raffle} onClose={onClose} size="full" tone="dark" title="Setup Form Review"
      footer={<button type="button" className="rnc-d15-tbutton" onClick={onClose}>Close</button>}>
      <div className="rnc-d15-review-head">
        <div><h2>{raffle?.name}</h2><ReviewEmpty>No subdomain yet</ReviewEmpty></div>
        <FlyoutButton icon={<Download />} onClick={() => toast('Preparing your download')}>Download all resources</FlyoutButton>
      </div>
      <ReviewGrid>
        <ReviewCard title="Website"><ReviewFields fields={[{ label: 'Main heading' }, { label: 'Sub heading' }]} /><div className="rnc-d15-review-label">Cause</div><ReviewEmpty>Not filled in</ReviewEmpty></ReviewCard>
        <ReviewCard title="Dates & draw"><ReviewFields fields={[{ label: 'Sales start' }, { label: 'Main draw' }, { label: 'Draw location' }]} /></ReviewCard>
        <ReviewCard title="Branding"><div className="rnc-d15-review-thumbs">{['Logo', 'B&W logo', 'Sharing image', 'Background'].map((t) => <figure key={t}><div className="is-none">None</div><figcaption>{t}</figcaption></figure>)}</div></ReviewCard>
        <ReviewCard title="Slideshow" count={0}><ReviewEmpty>None uploaded</ReviewEmpty></ReviewCard>
        <ReviewCard title="Licences" count={0}><ReviewEmpty>No licences yet</ReviewEmpty></ReviewCard>
        <ReviewCard title="Ticket packs" count={0}><ReviewEmpty>No ticket packs yet</ReviewEmpty></ReviewCard>
        <ReviewCard title="Prizes" count={0} span={3}><ReviewEmpty>No prizes yet</ReviewEmpty></ReviewCard>
        <ReviewCard title="Support"><ReviewFields fields={[{ label: 'Email' }, { label: 'Phone' }, { label: 'Website' }]} /><div className="rnc-d15-review-label">Social media</div><ReviewEmpty>No social media links</ReviewEmpty></ReviewCard>
        <ReviewCard title="Rules of play" span={2}>
          <ol className="rnc-d15-review-rules">
            <li><h4>Tickets</h4><p>Tickets may be sold and purchased only in the province.</p><p>Ticket purchasers must be of legal age.</p></li>
            <li><h4>Raffle</h4><p>Gaming Event Licence</p></li>
          </ol>
        </ReviewCard>
      </ReviewGrid>
    </DashModal>
  );
}

export function RaffleFlyout({ raffle, onClose, onChange, onClient }: { raffle: RaffleInfo | null; onClose: () => void; onChange: (r: RaffleInfo) => void; onClient: (r: RaffleInfo) => void }) {
  const r = raffle;
  const [extendOpen, setExtendOpen] = useState(false);
  const [review, setReview] = useState<RaffleInfo | null>(null);
  const s = r ? STATUS[r.status] : STATUS.not;
  const ownerId = r ? (PEOPLE.find((p) => p.name === r.owner.name)?.id ?? 'me') : 'me';
  const late = !!r?.deadlinePassed;
  const facts = r ? [
    { label: 'Owner', value: <OwnerPicker people={PEOPLE} value={ownerId} onChange={(id) => { const p = PEOPLE.find((x) => x.id === id)!; onChange({ ...r, owner: { name: p.name, color: p.color } }); toast(`Owner changed to ${p.name.split(' ')[0]}`); }} /> },
    { label: 'Created', value: r.created },
    { label: 'Deadline', value: late
      ? <><span className="rnc-d15-late">{r.deadline}</span><StateBadge tone="danger">Passed</StateBadge><button type="button" className="rnc-d15-link" onClick={() => setExtendOpen(true)}>Extend</button></>
      : <>{r.deadline}{r.daysLeft != null ? <span className="rnc-d15-muted">{r.daysLeft}d left</span> : null}<button type="button" className="rnc-d15-link" onClick={() => setExtendOpen(true)}>Extend</button></> },
    ...(r.status === 'qa' || r.status === 'done' ? [{ label: 'Submitted', value: r.submitted ?? '—' }, { label: 'Completed', value: r.completed ?? '—' }] : []),
  ] : [];
  const link = r ? `https://builder.example.com/r/${encodeURIComponent(r.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'))}` : '';
  return (
    <>
      <Flyout open={!!r} onClose={onClose} tone="dark" eyebrow={r ? PROVINCE[r.province] : ''} eyebrowTone={r ? (r.province.toLowerCase() as 'bc') : undefined} title={r?.name ?? ''}>
        {r ? (
          <div className="rnc-d15-fbody">
            <div className="rnc-d15-ftop">
              <StatusPill look="1.5" tone={s.tone} icon={s.icon}>{s.label}</StatusPill>
              <RowMenu label={`Actions for ${r.name}`} items={[
                { label: 'Block Raffle', tone: 'danger', icon: F.slash(16), onSelect: () => toast('Raffle blocked') },
                { label: 'Archive Raffle', tone: 'muted', icon: F.archive(16), onSelect: () => toast('Raffle archived') },
                { label: 'Dashboard Link', icon: F.link(16), onSelect: () => copy(link + '/qa', 'Dashboard link copied') },
                { label: 'Setup Form Link', icon: F.copy(16), onSelect: () => copy(link, 'Setup form link copied') }]} />
            </div>
            <h2 className="rnc-d15-fclient"><button type="button" className="rnc-d15-fclient-link" onClick={() => onClient(r)}>{r.client}</button></h2>
            <FactList facts={facts} />
            <ProgressRow value={r.progress} text={r.progress === 0 && r.status === 'not' ? 'Not started' : undefined} />
            <FlyoutSection title="Recipients" count={r.recipients.length}
              action={<button type="button" className={`rnc-d15-iconbtn${late ? ' is-faint' : ''}`} aria-label="Add a recipient" disabled={late} onClick={() => toast('Add a recipient: an email field opens here')}><Plus /></button>}>
              {late ? <Notice action={{ label: 'Extend deadline', onClick: () => setExtendOpen(true) }}>The deadline has passed, so the form can’t be sent or resent.</Notice> : null}
              <div>
                {r.recipients.map((p) => (
                  <PersonRow key={p.email} name={p.email} color={p.color} sub={p.sub}
                    trailing={<StateBadge tone={p.state === 'Opened' ? 'good' : p.state === 'Sent' ? 'info' : 'neutral'}>{p.state}</StateBadge>} />
                ))}
              </div>
            </FlyoutSection>
            <FlyoutActions>
              <FlyoutButton icon={F.link(16)} onClick={() => copy(link, 'Setup form link copied')}>Copy link</FlyoutButton>
              <FlyoutButton icon={<Eye />} onClick={() => setReview(r)}>Preview</FlyoutButton>
              {r.status === 'progress' ? <FlyoutButton wide icon={<Check />} href="#qa">QA form</FlyoutButton> : null}
              {r.status === 'qa' || r.status === 'done' ? <><FlyoutButton wide variant="contained" icon={<Check />} href="#qa">QA form</FlyoutButton><FlyoutButton wide variant="contained" icon={<Upload />} onClick={() => toast('Exporting setup form')}>Export Setup Form</FlyoutButton></> : null}
            </FlyoutActions>
          </div>
        ) : null}
      </Flyout>
      <ExtendDeadline open={extendOpen} onClose={() => setExtendOpen(false)} onSave={(d) => { if (r) onChange({ ...r, deadline: d, deadlinePassed: false, daysLeft: 30 }); toast('Deadline updated'); }} />
      <SetupFormReview raffle={review} onClose={() => setReview(null)} />
    </>
  );
}

export interface ClientInfo { name: string; province: RaffleInfo['province']; wrike: string; since: string; address?: string; contacts: { name: string; email: string; added: string; color: string }[]; raffles: { name: string; created: string; state: string }[] }

export function ClientFlyout({ client, onClose, onRaffle }: { client: ClientInfo | null; onClose: () => void; onRaffle: (name: string) => void }) {
  const [tab, setTab] = useState('details');
  const [c, setC] = useState<ClientInfo | null>(client);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ name: '', address: '' });
  const [editContact, setEditContact] = useState<string | null>(null);
  const [contactName, setContactName] = useState('');
  const [adding, setAdding] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', email: '' });
  useEffect(() => { setC(client); setTab('details'); setEditing(false); setEditContact(null); }, [client]);
  const close = () => { setTab('details'); setEditing(false); onClose(); };
  return (
    <>
      <Flyout open={!!c} onClose={close} eyebrow="Client" title={c?.name ?? ''}>
        {c ? (
          <>
            <FlyoutTabs value={tab} onChange={setTab} tabs={[{ value: 'details', label: 'Details' }, { value: 'raffles', label: `Raffles · ${c.raffles.length}` }]} />
            {tab === 'details' ? (
              <div className="rnc-d15-fbody is-client" role="tabpanel">
                {editing ? (
                  <FlyoutSection title="Edit details">
                    <EditCard className="is-pinned" canSave={draft.name !== c.name || draft.address !== (c.address ?? '')}
                      onCancel={() => setEditing(false)} onSave={() => { setC({ ...c, name: draft.name, address: draft.address }); setEditing(false); toast('Client updated'); }}>
                      <TextInput label="Name" value={draft.name} onChange={(e: { target: { value: string } }) => setDraft({ ...draft, name: e.target.value })} />
                      <TextArea label="Address" minRows={2} placeholder="Street, city, postal code" value={draft.address} onChange={(e: { target: { value: string } }) => setDraft({ ...draft, address: e.target.value })} />
                    </EditCard>
                  </FlyoutSection>
                ) : (
                  <>
                    <FlyoutSection title="Details" action={<button type="button" className="rnc-d15-link" onClick={() => { setDraft({ name: c.name, address: c.address ?? '' }); setEditing(true); }}>Edit</button>}>
                      <FactList facts={[
                        { label: 'Province', value: <Tag tone={c.province.toLowerCase() as 'bc'}>{PROVINCE[c.province]}</Tag> },
                        { label: 'Country', value: 'Canada' },
                        { label: 'Address', value: c.address ? c.address : <span className="rnc-d15-muted">Not added</span>, top: true },
                        { label: 'Wrike', value: <code className="rnc-d15-code">{c.wrike}</code> },
                        { label: 'Client since', value: c.since },
                      ]} />
                    </FlyoutSection>
                    <FlyoutSection title="Contacts" count={c.contacts.length} countStyle="dot" action={<button type="button" className="rnc-d15-fbtn is-sm" onClick={() => { setNewContact({ name: '', email: '' }); setAdding(true); }}><Plus />Add contact</button>}>
                      <div>
                        {c.contacts.map((p) => (editContact === p.email ? (
                          <EditCard key={p.email} className="is-boxed" canSave onCancel={() => setEditContact(null)}
                            onSave={() => { setC({ ...c, contacts: c.contacts.map((x) => (x.email === p.email ? { ...x, name: contactName } : x)) }); setEditContact(null); toast('Contact updated'); }}>
                            <PersonRow name={p.name || p.email} color={p.color} title={p.email} />
                            <TextInput label="Name (optional)" placeholder="e.g. Jane Smith" value={contactName} onChange={(e: { target: { value: string } }) => setContactName(e.target.value)} />
                          </EditCard>
                        ) : (
                          <PersonRow key={p.email} size="md" name={p.name || p.email} color={p.color} title={p.name || p.email} sub={p.email} extra={`Added ${p.added}`}
                            trailing={<><button type="button" className="rnc-d15-iconbtn" aria-label={`Edit ${p.name || p.email}`} onClick={() => { setContactName(p.name); setEditContact(p.email); }}><Pencil /></button>
                              <button type="button" className="rnc-d15-iconbtn" aria-label={`Copy ${p.email}`} onClick={() => copy(p.email, 'Copied!')}>{F.copy(15)}</button></>} />
                        )))}
                      </div>
                    </FlyoutSection>
                  </>
                )}
              </div>
            ) : (
              <div className="rnc-d15-fbody is-client is-flush" role="tabpanel" style={{ padding: '14px 0 28px' }}>
                <div className="rnc-d15-fsmall">{c.raffles.length} open · 0 completed · newest first</div>
                <ul className="rnc-d15-flist">
                  {c.raffles.map((r) => (
                    <li key={r.name}><button type="button" className="rnc-d15-flist-row" onClick={() => onRaffle(r.name)}>
                      <span className="rnc-d15-flist-text"><span className="rnc-d15-flist-name">{r.name}</span><span className="rnc-d15-flist-meta">Created {r.created}</span></span>
                      <StateBadge tone="warn">{r.state}</StateBadge><Next />
                    </button></li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : null}
      </Flyout>
      <DashModal open={adding} onClose={() => setAdding(false)} title="New Contact"
        footer={<><button type="button" className="rnc-d15-tbutton" onClick={() => setAdding(false)}>Cancel</button>
          <button type="button" className="rnc-d15-tbutton" disabled={!/.+@.+\..+/.test(newContact.email)} onClick={() => { if (c) setC({ ...c, contacts: [...c.contacts, { name: newContact.name, email: newContact.email, added: 'Nov 24, 2026', color: '#2e7d32' }] }); setAdding(false); toast('Contact created'); }}>Create Contact</button></>}>
        <TextInput label="Contact Name (optional)" value={newContact.name} onChange={(e: { target: { value: string } }) => setNewContact({ ...newContact, name: e.target.value })} />
        <TextInput label="Contact Email" type="email" value={newContact.email} onChange={(e: { target: { value: string } }) => setNewContact({ ...newContact, email: e.target.value })} />
      </DashModal>
    </>
  );
}

const Download = () => <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>;

export const SAMPLE_CLIENT = (name: string, province: RaffleInfo['province']): ClientInfo => ({
  name, province, wrike: 'SAMPLE000123', since: 'Oct 20, 2026',
  contacts: [{ name: 'Sam', email: 'sam@example.org', added: 'Oct 20, 2026', color: '#47a829' }, { name: 'Kim', email: 'office@example.org', added: 'Oct 20, 2026', color: '#2e53a8' }],
  raffles: [{ name: 'Sample Spring Raffle', created: 'Oct 20, 2026', state: 'In QA' }],
});

export const CHANGELOG = [
  { version: 'v1.18.0', date: 'November 23, 2026', author: 'Sample Dev', summary: 'A new ticket screen: start from a client and watch the ticket as you build it.',
    points: ['Start a ticket from an existing client; their details fill in from the latest setup form', 'A live preview beside the form redraws the ticket as you type', 'Saved tickets open in a full-screen viewer with a download', 'Fixes: blank packages no longer print a stray symbol'] },
  { version: 'v1.17.0', date: 'November 19, 2026', author: 'Sample Dev', summary: 'Statistics, an email log and smarter reminders.',
    points: ['A Statistics page covering pipeline, deadlines and engagement, filterable by date, province and owner', 'Every email the app sends is logged with its status and recipients', 'Recipients get one reminder each, two hours after the setup form email'] },
  { version: 'v1.16.0', date: 'November 12, 2026', author: 'Sample Dev', summary: 'Dashboard filters are easier to use.',
    points: ['Filters open in a popover instead of the page', 'Active filters show as chips in the toolbar', 'Clear All removes every filter at once'] },
];

export function WhatsNew() {
  return <div className="d15-page is-changelog"><Changelog entries={CHANGELOG} /></div>;
}

/** A sample raffle for the panel, from what a board card or a table row knows. */
export function sampleRaffle(name: string, client: string, owner: { name: string; color: string }, status: RaffleStatus, progress: number, deadlinePassed: boolean): RaffleInfo {
  const opened = { email: 'contact@example.org', color: '#5bc25d', sub: 'Opened 4 days ago', state: 'Opened' as const };
  return {
    name, client, province: 'BC', status, progress, owner, created: 'Nov 4, 2026', deadline: deadlinePassed ? 'Nov 10, 2026' : 'Jan 22, 2027',
    deadlinePassed: deadlinePassed && (status === 'not' || status === 'progress'), daysLeft: deadlinePassed ? undefined : 58,
    submitted: status === 'qa' || status === 'done' ? 'Nov 14, 2026 · 3:54pm' : undefined, completed: status === 'done' ? 'Nov 15, 2026' : undefined,
    recipients: status === 'not' ? [{ email: 'office@example.org', color: '#47a829', sub: 'Sent Nov 24', state: deadlinePassed ? 'Not opened' : 'Sent' }]
      : status === 'qa' ? [opened, { email: 'treasurer@example.org', color: '#bfcd5b', sub: 'Opened 3 days ago', state: 'Opened' }] : [opened],
  };
}

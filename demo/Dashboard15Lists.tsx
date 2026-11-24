// Dashboard 1.5 lists (package 1.5.3): All Setup Forms, Clients, Ticket Generator and Create Ticket, drawn by the package.
// Every name and ID below is invented (the package is public).
import { useMemo, useState, type ReactNode } from 'react';
import type { Moment } from 'moment';
import { Avatar, FilterChip, FilterChipGroup, StatusPill, StepTimeline } from '../src';
import { ReactTableComponent, type ReactTableColumn } from '../src/tables';
import {
  CellButton, DashboardToolbar, DateTimeCell, MutedId, ProvinceTiles, ProvinceToggle, RowMenu, Tag, TicketInfo, ToolbarButton, ToolbarMenu,
} from '../src/dashboard';
import toast from 'react-hot-toast';
import { F } from './feather';
import { FilterButton, FilterSwitch, OwnerMenu, Provinces, RanDates } from './DemoFilters';
import { SAMPLE_CLIENT, sampleRaffle, usePanels } from './DemoFlyouts';

const PEOPLE = {
  sk: { name: 'Sky Kaur', color: '#ae247d' }, bs: { name: 'Bailey Shaw', color: '#318159' }, lh: { name: 'Lee Hart', color: '#9653c6' },
  ev: { name: 'Erin Vance', color: '#4934b2' }, ac: { name: 'Alex Carter', color: '#8b2d81' },
};
type Who = keyof typeof PEOPLE;

// ---- All Setup Forms ----
type Status = 'not' | 'progress' | 'qa' | 'done';
interface FormRow { id: number; archived?: boolean; name: string; status: Status; pct?: number; client: string; owner: Who; created: string; started?: string; submitted?: string; completed?: string; deadlineAfter?: number }
const FORMS: FormRow[] = [
  { id: 1, name: 'Untitled Raffle', status: 'not', client: 'Sample Wildlife Foundation', owner: 'sk', created: 'Nov 19, 2026' },
  { id: 2, name: 'Untitled Raffle', status: 'not', client: 'Sample Pride Society', owner: 'bs', created: 'Nov 19, 2026' },
  { id: 3, name: 'Untitled Raffle', status: 'not', client: 'Sample Hospital Foundation', owner: 'sk', created: 'Nov 18, 2026' },
  { id: 4, name: 'Untitled Raffle', status: 'not', client: 'Sample Animal Society', owner: 'sk', created: 'Nov 18, 2026' },
  { id: 5, name: 'Untitled Raffle', status: 'not', client: 'Sample Health Society of the Valley', owner: 'lh', created: 'Nov 17, 2026' },
  { id: 6, name: 'Untitled Raffle', status: 'not', client: 'Sample Athletics Society', owner: 'lh', created: 'Nov 17, 2026' },
  { id: 7, name: 'Untitled Raffle', status: 'progress', pct: 0, client: 'Sample Safety Society', owner: 'sk', created: 'Nov 16, 2026', started: 'Nov 16, 2026', deadlineAfter: 1 },
  { id: 8, name: 'Untitled Raffle', status: 'not', client: 'Sample Elementary School PAC', owner: 'lh', created: 'Nov 12, 2026' },
  { id: 9, name: 'Untitled Raffle', status: 'not', client: 'Sample Workplace Charitable Campaign of the Region', owner: 'bs', created: 'Nov 12, 2026' },
  { id: 10, name: 'Sample Snowmobile Club 50/50', status: 'qa', client: 'Sample Snowmobile Club', owner: 'bs', created: 'Nov 12, 2026', started: 'Nov 12, 2026', submitted: 'Nov 14, 2026' },
  { id: 11, archived: true, name: 'Untitled Raffle', status: 'not', client: 'Sample Service Club', owner: 'bs', created: 'Nov 12, 2026' },
  { id: 12, name: 'Sample Spring Raffle', status: 'done', client: 'Sample Minor Football Association', owner: 'ev', created: 'Nov 2, 2026', started: 'Nov 3, 2026', submitted: 'Nov 9, 2026', completed: 'Nov 10, 2026' },
  { id: 13, name: 'Sample Gala 50/50', status: 'progress', pct: 56, client: 'Sample Arts Society', owner: 'ac', created: 'Oct 28, 2026', started: 'Oct 29, 2026', deadlineAfter: 1 },
];
const STATUS: Record<Status, { tone: 'neutral' | 'progress' | 'review' | 'success'; label: string; icon: ReactNode }> = {
  not: { tone: 'neutral', label: 'Not Started', icon: F.clock(16) },
  progress: { tone: 'progress', label: 'In Progress', icon: F.activity(16) },
  qa: { tone: 'review', label: 'Ready for QA', icon: F.anchor(16) },
  done: { tone: 'success', label: 'Completed', icon: F.checkCircle(16) },
};

interface FormFilter { owner: string; hideComplete: boolean; hideArchived: boolean; from: Moment | null; to: Moment | null }
const NO_FORM_FILTER: FormFilter = { owner: '', hideComplete: false, hideArchived: false, from: null, to: null };

export function AllSetupForms() {
  const [q, setQ] = useState('');
  const { openRaffle: setOpen } = usePanels();
  const [f, setF] = useState<FormFilter>({ ...NO_FORM_FILTER, hideArchived: true });
  const data = useMemo(() => FORMS.filter((r) => (!q || `${r.name} ${r.client}`.toLowerCase().includes(q.toLowerCase()))
    && (!f.owner || PEOPLE[r.owner].name === f.owner) && !(f.hideComplete && r.status === 'done') && !(f.hideArchived && r.archived)
    && (!f.from || new Date(r.created) >= f.from.toDate()) && (!f.to || new Date(r.created) <= f.to.toDate())), [q, f]);
  const columns: ReactTableColumn<FormRow>[] = [
    { Header: 'Raffle name', accessor: 'name', width: 300, Cell: ({ original }) => (
      <div className="d15-name-cell"><a href="#" className="d15-link" onClick={(e) => { e.preventDefault(); setOpen(sampleRaffle(original.name, original.client, PEOPLE[original.owner], original.status, original.pct ?? (original.status === 'qa' ? 94 : original.status === 'done' ? 100 : 0), original.status === 'not' || original.status === 'progress')); }}>{original.name}</a>
        <RowMenu label={`Actions for ${original.name}, ${original.client}`} items={[
          { label: 'Block Raffle', tone: 'danger', icon: F.slash(16) }, { label: 'Archive Raffle', tone: 'muted', icon: F.archive(16) },
          { label: 'Dashboard Link', icon: F.link(16) }, { label: 'Setup Form Link', icon: F.copy(16) }]} /></div>) },
    { Header: 'Status', accessor: 'status', width: 200, Cell: ({ original }) => {
      const s = STATUS[original.status];
      return <StatusPill tone={s.tone} icon={s.icon} value={original.status === 'progress' ? `${original.pct}%` : undefined}>{s.label}</StatusPill>;
    } },
    { Header: 'Client', accessor: 'client', width: 350, Cell: ({ value }) => <span className="d15-italic">{value}</span> },
    { Header: 'Owner', accessor: 'owner', width: 200, Cell: ({ value }) => <Avatar alt={PEOPLE[value as Who].name} color={PEOPLE[value as Who].color} size={32} name={PEOPLE[value as Who].name} /> },
    { Header: 'Timeline', id: 'timeline', width: 420, sortable: false, accessor: 'created', Cell: ({ original }) => (
      <StepTimeline deadlineAfter={original.deadlineAfter} steps={[
        { label: 'Created', date: original.created }, { label: 'Started', date: original.started },
        { label: 'Submitted', date: original.submitted }, { label: 'Completed', date: original.completed }]} />) },
  ];
  return (
    <div className="d15-page is-flush">
      <DashboardToolbar search={{ value: q, onChange: setQ, icon: F.search(16) }}>
        <FilterChipGroup clearAllLabel="Clear All" onClearAll={() => setF(NO_FORM_FILTER)}>
          {f.owner ? <FilterChip key="owner" label="Owner" value={f.owner} onRemove={() => setF({ ...f, owner: '' })} /> : null}
          {f.hideComplete ? <FilterChip key="complete" label="Hide Complete" onRemove={() => setF({ ...f, hideComplete: false })} /> : null}
          {f.hideArchived ? <FilterChip key="archived" label="Hide Archived" onRemove={() => setF({ ...f, hideArchived: false })} /> : null}
          {f.from || f.to ? <FilterChip key="ran" label="Ran" value={`${f.from?.format('MMM D') ?? '…'} – ${f.to?.format('MMM D') ?? '…'}`} onRemove={() => setF({ ...f, from: null, to: null })} /> : null}
        </FilterChipGroup>
        <FilterButton value={f} onApply={setF} empty={NO_FORM_FILTER}>
          {(d, set) => (<>
            <OwnerMenu people={Object.values(PEOPLE)} value={d.owner} onChange={(owner) => set({ ...d, owner })} />
            <FilterSwitch label="Hide Complete" checked={d.hideComplete} onChange={(v) => set({ ...d, hideComplete: v })} />
            <FilterSwitch label="Hide Archived" checked={d.hideArchived} onChange={(v) => set({ ...d, hideArchived: v })} />
            <RanDates from={d.from} to={d.to} onChange={(from, to) => set({ ...d, from, to })} />
          </>)}
        </FilterButton>
      </DashboardToolbar>
      <div className="d15-table-wrap"><ReactTableComponent columns={columns} data={data} className="-striped -highlight h-100" aria-label="All setup forms" /></div>
    </div>
  );
}

// ---- Clients ----
interface ClientRow { name: string; province: string; raffles: number; imported: string; wrike: string; archived?: boolean }
// Invented names only: earlier samples were altered real names, which the client-name check can't catch.
const CLIENTS: ClientRow[] = ([
  ['Sample Junior Hockey Club', 'British Columbia', 1], ['Sample Army Cadet Corps Support Committee', 'British Columbia', 0],
  ['Sample Air Cadets Squadron Sponsoring Committee', 'British Columbia', 2], ['Sample Youth Club', 'Alberta', 0], ['Sample Provincial Council Society', 'British Columbia', 0],
  ['Sample Education Centre (Soc.)', 'British Columbia', 0], ['Sample Community Centre', 'Manitoba', 0], ['Sample Scouting Group', 'Alberta', 0],
  ['Sample Sponsoring Committee Society', 'British Columbia', 0], ['Sample Secondary School PAC', 'British Columbia', 1], ['Sample Hospice Society', 'British Columbia', 0],
  ['Sample Sailing Club', 'British Columbia', 0], ['Sample Arts Society', 'Ontario', 0], ['Sample Animal Rescue', 'Ontario', 0], ['Sample Family Services', 'Ontario', 0],
  ['Sample Food Bank', 'Alberta', 0],
  ['Sample Scout Troop', 'Alberta', 0, true], ['Sample Firefighters Charitable Society', 'British Columbia', 1, true], ['Sample Health Society', 'Saskatchewan', 0, true],
  ['Sample Choir', 'Ontario', 0, true], ['Sample Neighbourhood Houses', 'British Columbia', 1, true], ['Sample Kin Club', 'British Columbia', 0, true],
] as [string, string, number, boolean?][]).map(([name, province, raffles, archived], i) => ({ name, province, raffles, imported: 'Nov 24th, 2026', wrike: `SAMPLE${String(1000 + i * 37).padStart(6, '0')}`, archived: !!archived }));
const CODE: Record<string, string> = { Alberta: 'AB', 'British Columbia': 'BC', Manitoba: 'MB', Ontario: 'ON', Saskatchewan: 'SK' };

export function Clients() {
  const [q, setQ] = useState('');
  const { openClient: setClient } = usePanels();
  const [dir, setDir] = useState<'asc' | 'desc'>('asc');
  const [rows, setRows] = useState(CLIENTS);
  const [archived, setArchived] = useState(false);
  const [provinces, setProvinces] = useState<string[]>([]);
  // As live (v1.18): the chips are the provinces in the list you're looking at; "Archived" swaps the list.
  const shown = rows.filter((c) => !!c.archived === archived);
  const codes = [...new Set(shown.map((c) => CODE[c.province]))].sort();
  const data = useMemo(() => shown.filter((c) => (!q || c.name.toLowerCase().includes(q.toLowerCase())) && (!provinces.length || provinces.includes(CODE[c.province])))
    .sort((a, b) => (dir === 'asc' ? 1 : -1) * a.name.localeCompare(b.name)), [shown, q, dir, provinces]);
  const unarchive = (name: string) => { setRows(rows.map((r) => (r.name === name ? { ...r, archived: false } : r))); toast(`${name} unarchived`); };
  const columns: ReactTableColumn<ClientRow>[] = [
    { Header: 'Name', accessor: 'name', width: 350, Cell: ({ original }) => <button type="button" className="d15-strong d15-plain" onClick={() => setClient(SAMPLE_CLIENT(original.name, (CODE[original.province] ?? 'BC') as 'BC'))}>{original.name}</button> },
    { Header: 'Province', accessor: 'province', width: 220, Cell: ({ value }) => <Tag tone={CODE[value as string].toLowerCase() as 'bc'} short={CODE[value as string]}>{value}</Tag> },
    { Header: 'Raffles', accessor: 'raffles', width: 100, Cell: ({ value }) => <span className="d15-num">{value}</span> },
    { Header: 'Imported', accessor: 'imported', width: 220 },
    { Header: 'Wrike ID', accessor: 'wrike', width: 160, Cell: ({ value }) => <MutedId>{value}</MutedId> },
    { Header: 'Actions', id: 'actions', accessor: 'name', width: 140, sortable: false, Cell: ({ original }) => (original.archived ? <CellButton label={`Unarchive ${original.name}`} onClick={() => unarchive(original.name)}>Unarchive</CellButton> : null) },
  ];
  return (
    <div className="d15-page is-flush">
      <DashboardToolbar search={{ value: q, onChange: setQ, icon: F.search(16) }}>
        <ProvinceToggle variant="soft" provinces={codes} selected={provinces.filter((p) => codes.includes(p))} onChange={setProvinces}
          toggles={[{ label: 'Archived', pressed: archived, onChange: (v) => { setArchived(v); setProvinces([]); } }]} />
        <ToolbarButton tone="blue" icon={F.refresh(14)} onClick={() => toast('Syncing clients from Wrike')}>Sync Wrike</ToolbarButton>
        <ToolbarMenu label={`Sort: Name${dir === 'asc' ? '↑' : '↓'}`} icon={<span className="d15-sort-ico">⇅</span>} heading="Sort by Name"
          items={[{ label: 'Name A-Z', value: 'asc', selected: dir === 'asc' }, { label: 'Name Z-A', value: 'desc', selected: dir === 'desc' }]}
          onSelect={(v) => setDir(v as 'asc' | 'desc')} />
      </DashboardToolbar>
      <div className="d15-table-wrap"><ReactTableComponent columns={columns} data={data} className="-highlight h-100" aria-label={archived ? 'Archived clients' : 'Clients'} /></div>
    </div>
  );
}

// ---- Ticket Generator ----
const logo = (text: string, bg: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 70 50"><rect width="70" height="50" fill="#fff"/><circle cx="20" cy="25" r="13" fill="${bg}"/><text x="38" y="29" font-family="Arial" font-size="9" font-weight="700" fill="#333">${text}</text></svg>`)}`;
interface TicketRow { name: string; by: string; province: 'ON' | 'SK' | 'MB' | 'AB' | 'BC'; created: [string, string]; updated: [string, string]; logo: string }
const PROV: Record<TicketRow['province'], string> = { ON: 'Ontario', SK: 'Saskatchewan', MB: 'Manitoba', AB: 'Alberta', BC: 'British Columbia' };
const TICKETS: TicketRow[] = [
  { name: 'Sample Nursery School', by: 'Sam', province: 'ON', created: ['11/19/2026', '9:45:29 AM'], updated: ['11/19/2026', '9:45:29 AM'], logo: logo('NURSERY', '#f2a33a') },
  { name: 'Sample Health Services Foundation', by: 'Jordan', province: 'ON', created: ['11/17/2026', '7:27:11 PM'], updated: ['11/17/2026', '7:27:11 PM'], logo: logo('HEALTH', '#7bc96f') },
  { name: 'Sample Foundation', by: 'Kai', province: 'ON', created: ['11/16/2026', '1:28:05 PM'], updated: ['11/16/2026', '1:28:05 PM'], logo: logo('FOUND.', '#d6336c') },
  { name: 'Sample Kitten Rescue', by: 'Kai', province: 'ON', created: ['11/10/2026', '9:58:01 AM'], updated: ['11/10/2026', '9:58:01 AM'], logo: logo('RESCUE', '#8c7ae6') },
  { name: 'Sample Hospice', by: 'Erin', province: 'ON', created: ['11/8/2026', '8:21:32 PM'], updated: ['11/8/2026', '8:21:32 PM'], logo: logo('HOSPICE', '#e84393') },
  { name: 'Sample Hospitals Foundation', by: 'Kai', province: 'SK', created: ['11/4/2026', '8:20:16 AM'], updated: ['11/4/2026', '8:20:16 AM'], logo: logo('HOSP.', '#0984e3') },
  { name: 'Sample Community Outreach Program', by: 'Lee Hart', province: 'ON', created: ['10/30/2026', '1:46:43 PM'], updated: ['10/30/2026', '1:46:43 PM'], logo: logo('OUTREACH', '#e17055') },
  { name: 'Sample Animals in Need Society (S.A.I.N.S.)', by: 'Bailey Shaw', province: 'ON', created: ['10/30/2026', '11:10:53 AM'], updated: ['10/30/2026', '11:10:53 AM'], logo: logo('SAINS', '#2d3436') },
  { name: 'Sample Home and School Association', by: 'Kai', province: 'SK', created: ['10/30/2026', '9:33:41 AM'], updated: ['10/30/2026', '9:33:41 AM'], logo: logo('HOME', '#636e72') },
  { name: 'Sample Parent Advisory Council', by: 'Bailey Shaw', province: 'MB', created: ['10/28/2026', '12:35:42 PM'], updated: ['10/28/2026', '12:35:42 PM'], logo: logo('PAC', '#6c5ce7') },
];
const CREATORS = [{ label: 'All Creators', value: '' }, ...['Sam', 'Jordan', 'Kai', 'Erin', 'Lee Hart', 'Bailey Shaw'].map((n, i) => ({
  label: n, value: n, avatar: { name: n, color: ['#c65c53', '#40ba48', '#8f6a2d', '#4934b2', '#9653c6', '#318159'][i] } }))];

export function TicketGenerator({ onCreate, onOpen }: { onCreate: () => void; onOpen?: (name: string) => void }) {
  const [q, setQ] = useState('');
  const [who, setWho] = useState('');
  const [provinces, setProvinces] = useState<string[]>([]);
  const data = TICKETS.filter((t) => (!q || t.name.toLowerCase().includes(q.toLowerCase())) && (!who || t.by === who) && (!provinces.length || provinces.includes(t.province)));
  const columns: ReactTableColumn<TicketRow>[] = [
    { Header: 'Ticket info', accessor: 'name', width: 600, Cell: ({ original }) => (
      <div className="d15-name-cell is-wide"><TicketInfo logo={original.logo} name={original.name} by={original.by} onOpen={onOpen ? () => onOpen(original.name) : undefined} />
        <RowMenu size="sm" label={`Actions for ${original.name}`} items={[{ label: 'Delete Ticket', tone: 'danger' }]} /></div>) },
    { Header: 'Province', accessor: 'province', width: 200, Cell: ({ value }) => <Tag tone={(value as string).toLowerCase() as 'on'}>{PROV[value as TicketRow['province']]}</Tag> },
    { Header: 'Date created', id: 'created', accessor: (r: TicketRow) => r.created[0], width: 180, Cell: ({ original }) => <DateTimeCell date={original.created[0]} time={original.created[1]} /> },
    { Header: 'Last updated', id: 'updated', accessor: (r: TicketRow) => r.updated[0], width: 180, Cell: ({ original }) => <DateTimeCell date={original.updated[0]} time={original.updated[1]} /> },
  ];
  return (
    <div className="d15-page is-flush">
      <DashboardToolbar search={{ value: q, onChange: setQ, icon: F.search(16) }}>
        <ToolbarMenu variant="people" label={who || 'All Creators'} items={CREATORS.map((c) => ({ ...c, selected: c.value === who }))} onSelect={setWho} />
        <ProvinceToggle provinces={['AB', 'MB', 'ON', 'SK']} selected={provinces} onChange={setProvinces} />
        <ToolbarButton tone="green" onClick={onCreate}>Create New Ticket</ToolbarButton>
      </DashboardToolbar>
      <div className="d15-table-wrap"><ReactTableComponent columns={columns} data={data} className="-highlight h-100" aria-label="Tickets" /></div>
    </div>
  );
}

export function CreateTicket() {
  const [picked, setPicked] = useState<string | undefined>();
  return (
    <div className="d15-page is-ticket">
      <div className="d15-ticket-card">
        <h2 className="d15-ticket-title">Ticket Generator</h2>
        <p className="d15-ticket-sub">Select Province</p>
        <ProvinceTiles selected={picked} onSelect={setPicked}
          provinces={[{ code: 'BC', name: 'British Columbia' }, { code: 'AB', name: 'Alberta' }, { code: 'SK', name: 'Saskatchewan' }, { code: 'MB', name: 'Manitoba' }, { code: 'ON', name: 'Ontario' }]} />
      </div>
    </div>
  );
}

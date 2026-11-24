// Dashboard 1.5 (package 1.5.2): the live Raffle Builder dashboard drawn by the package, read on 2026-11-19. Three pages:
// Live Board, Create Setup Form and Rules of Play. Every name below is invented (the package is public).
import { useEffect, useState, type ReactNode } from 'react';
import { Form, Field } from 'react-final-form';
import { Avatar, Button, RncLook, Sidebar, type SidebarItem } from '../src';
import { DatePicker, DropdownInput, RncInputsTheme } from '../src/inputs';
import {
  BoardCard, BoardColumn, BoardColumns, Callout, DashboardToolbar, DashboardTopBar, FormCard, SidebarWhatsNew, Tag, ToolbarButton, UserMenu,
  type BoardCardProps,
} from '../src/dashboard';
import { F } from './feather';
import logo from './assets/rnc-full-white.png';
import mark from '../assets/rnc-mark-white.png';
import { AllSetupForms, Clients, TicketGenerator } from './Dashboard15Lists';
import { SAMPLE_SAVED, TicketCreateFlow, TicketViewerPage, type Saved, type TicketDraft } from './DemoTickets';
import { FilterButton, OwnerMenu, Provinces } from './DemoFilters';
import { PanelsProvider, WhatsNew, sampleRaffle, usePanels } from './DemoFlyouts';

type Page = 'board' | 'create' | 'rules' | 'forms' | 'clients' | 'tickets' | 'ticketCreate' | 'ticketView' | 'changelog';
const PAGES: Record<Page, { title: string; icon: ReactNode }> = {
  board: { title: 'Live Board', icon: F.board(16, 3) },
  create: { title: 'Create Setup Form', icon: F.newForm(16, 3) },
  rules: { title: 'Rules of Play', icon: F.rules(16, 3) },
  changelog: { title: "What's New", icon: F.book(16, 2) },
  forms: { title: 'All Setup Forms', icon: F.forms(16, 3) },
  clients: { title: 'Clients', icon: F.clients(16, 3) },
  tickets: { title: 'Ticket Generator', icon: F.tickets(16, 3) },
  ticketCreate: { title: 'Create Ticket', icon: F.newForm(16, 3) },
  ticketView: { title: 'Ticket Generator', icon: F.tickets(16, 3) },
};

const OWNERS = {
  ac: { name: 'Alex Carter', color: '#8b2d81' }, bs: { name: 'Bailey Shaw', color: '#318159' }, kb: { name: 'Kim Bell', color: '#4ba5dd' },
  ev: { name: 'Erin Vance', color: '#4934b2' }, lh: { name: 'Lee Hart', color: '#9653c6' },
};
const card = (title: string, client: string, owner: keyof typeof OWNERS, due: string, progress = 0): BoardCardProps => ({
  title, client, owner: OWNERS[owner], due, overdue: due === 'Deadline Passed!', progress, province: <Tag tone="bc">British Columbia</Tag>, href: '#',
});
const BOARD: { title: string; cards: BoardCardProps[] }[] = [
  { title: 'Not Started', cards: [
    card('Untitled Raffle', 'Sample Seniors Housing Society', 'ac', 'Deadline Passed!'),
    card('Untitled Raffle', 'Sample Secondary School PAC', 'bs', '59 days left'),
    card('Untitled Raffle', 'Sample Dance Studio Society', 'kb', '24 days left'),
    card('Untitled Raffle', 'Sample Elementary School PAC', 'ac', 'Deadline Passed!'),
    card('Untitled Raffle', 'Sample Gymnastics Club', 'ev', 'Deadline Passed!'),
    card('Untitled Raffle', 'Sample Minor Hockey Association', 'ev', '12 days left'),
  ] },
  { title: 'In Progress', cards: [
    card('Untitled Raffle', 'Sample Hospice Society', 'bs', '10 days left', 6),
    card('Untitled Raffle', 'Sample Test Client', 'ac', 'Deadline Passed!', 0),
    card('Sample Annual Gala Raffle With A Very Long Name', 'Sample Housing Society', 'ev', 'Deadline Passed!', 94),
    card('Untitled Raffle', 'Sample Arts Society', 'ev', 'Deadline Passed!', 0),
    card('Sample Spring Raffle', 'Sample Recreation Society', 'ev', 'Deadline Passed!', 94),
    card('Sample 50/50', 'Sample Community Foundation', 'lh', '31 days left', 75),
  ] },
  { title: 'In QA', cards: [
    card('Sample Summer Raffle', 'Sample Children’s Charity', 'ac', 'Deadline Passed!', 94),
    card('Sample Golf Day Raffle', 'Sample Children’s Charity', 'ac', 'Deadline Passed!', 94),
    card('Sample Holiday 50/50', 'Sample Family Services Society', 'ac', 'Deadline Passed!', 94),
    card('Sample FC 2026/2027 Raffle', 'Sample FC Football Club', 'lh', 'Deadline Passed!', 94),
    card('Sample Music Raffle', 'Sample Music Society', 'lh', 'Deadline Passed!', 94),
    card('Sample Festival Raffle', 'Sample Theatre Society', 'lh', 'Deadline Passed!', 88),
  ] },
];

const CLIENTS = ['Sample Minor Baseball Association', 'Sample Rowing Club', 'Sample Community Society', 'Sample Hospital Foundation'].map((c) => ({ label: c, value: c }));
const TIMEZONES = [{ label: 'PST (Pacific)', value: 'PST' }, { label: 'MST (Mountain)', value: 'MST' }];
const PROVINCES = ['Alberta', 'British Columbia', 'Manitoba', 'Ontario', 'Saskatchewan'].map((p) => ({ label: p, value: p }));

function useNarrow() {
  const [narrow, set] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 980px)').matches);
  useEffect(() => { const mq = window.matchMedia('(max-width: 980px)'); const on = () => set(mq.matches); mq.addEventListener('change', on); return () => mq.removeEventListener('change', on); }, []);
  return narrow;
}

function LiveBoard() {
  const [q, setQ] = useState('');
  const { openRaffle } = usePanels();
  const [bf, setBf] = useState({ owner: '', provinces: [] as string[] });
  const match = (c: BoardCardProps) => (!q || `${c.title} ${c.client}`.toLowerCase().includes(q.toLowerCase()))
    && (!bf.owner || c.owner?.name === bf.owner) && (!bf.provinces.length || bf.provinces.includes('BC'));
  return (
    <div className="d15-page is-flush">
      <DashboardToolbar search={{ value: q, onChange: setQ, placeholder: 'Search raffles...', icon: F.search(16) }}>
        <FilterButton value={bf} onApply={setBf} empty={{ owner: '', provinces: [] }}>
          {(d, set) => (<>
            <OwnerMenu people={Object.values(OWNERS)} value={d.owner} onChange={(owner) => set({ ...d, owner })} />
            <Provinces list={['BC']} value={d.provinces} onChange={(provinces) => set({ ...d, provinces })} />
          </>)}
        </FilterButton>
      </DashboardToolbar>
      <div className="d15-board-wrap">
        <BoardColumns>
          {BOARD.map((col) => (
            <BoardColumn key={col.title} title={col.title}>
              {col.cards.filter(match).map((c, i) => <BoardCard key={i} {...c} href={undefined} onClick={() => openRaffle(sampleRaffle(c.title, c.client, c.owner as { name: string; color: string }, col.title === 'Not Started' ? 'not' : col.title === 'In QA' ? 'qa' : 'progress', c.progress ?? 0, !!c.overdue))} />)}
            </BoardColumn>
          ))}
        </BoardColumns>
      </div>
    </div>
  );
}

function CreateSetupForm() {
  return (
    <div className="d15-page is-centred">
      <RncInputsTheme look="dashboard">
        <Form onSubmit={() => undefined} validate={(v) => (v.deadline ? {} : { deadline: 'Required' })} initialValues={{ client: null, timezone: 'PST', deadline: '' }}
          render={({ handleSubmit, values, invalid }) => (
            <FormCard as="form" title="Create Setup Form" onSubmit={handleSubmit}>
              <Field name="client">{({ input, meta }) => <DropdownInput label="Client *" input={input} meta={meta} value={input.value} options={CLIENTS}
                noOptionsText="Start typing to search for clients..." />}</Field>
              {values.client ? (
                <Field name="timezone">{({ input, meta }) => <DropdownInput label="Timezone *" input={input} meta={meta} value={input.value} options={TIMEZONES}
                  disableClearable helperText="British Columbia covers two timezones. Choose the one this client is in." />}</Field>
              ) : null}
              {values.client ? (
                <Field name="deadline">{({ input, meta }) => <DatePicker dateOnly label="Deadline Date *" input={input} meta={{ ...meta, touched: true }} format="MMMM DD, YYYY" />}</Field>
              ) : null}
              {values.client ? <Button look="1.5" type="submit" size="lg" fullWidth disabled={invalid}>Generate Setup Form</Button> : null}
            </FormCard>
          )} />
      </RncInputsTheme>
    </div>
  );
}

function RulesOfPlay() {
  return (
    <div className="d15-page is-padded">
      <Callout title="Select Your Province:">
        Select the province to load the rules of play for that province. You can edit the rules and save them. Please take note that if you change the rules
        of play here, they will be the default go-to rules for all future raffles being created in their rules of play section.
      </Callout>
      <RncInputsTheme look="1.5">
        <Form onSubmit={() => undefined} render={() => (
          <Field name="province">{({ input, meta }) => <DropdownInput label="Select a province" input={input} meta={meta} value={input.value} options={PROVINCES} />}</Field>
        )} />
      </RncInputsTheme>
    </div>
  );
}

export function Dashboard15Demo() {
  const [page, setPage] = useState<Page>(() => { try { return (localStorage.getItem('rnc-d15-page') as Page) || 'board'; } catch { return 'board'; } });
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const narrow = useNarrow();
  const [saved, setSaved] = useState<Saved>(SAMPLE_SAVED);
  const [start, setStart] = useState<{ draft: TicketDraft; editing: boolean } | null>(null);
  // As live: the editor folds the sidebar to its icons; the saved ticket covers the whole window.
  const min = (collapsed || page === 'ticketCreate') && !narrow;
  const go = (p: Page) => { setPage(p); try { localStorage.setItem('rnc-d15-page', p); } catch { /* private mode */ } };
  const nav = (p: Page | null, label: string, icon: ReactNode, extra: Partial<SidebarItem> = {}): SidebarItem => ({
    label, icon, current: p === page, href: '#', onClick: (e) => { e.preventDefault(); if (p) go(p); }, ...extra,
  });
  const items: SidebarItem[] = [
    nav('board', 'Live Board', F.board(), { badge: '79' }),
    nav('forms', 'All Setup Forms', F.forms()),
    nav('clients', 'Clients', F.clients()),
    nav(null, 'Reveal', F.reveal(), { external: true, target: '_blank' }),
    nav('rules', 'Rules of Play', F.rules()),
    nav('tickets', 'Ticket Generator', F.tickets(), { current: page === 'tickets' || page === 'ticketCreate' || page === 'ticketView' }),
  ];
  const me = { name: 'Sample Person', color: '#a2399d' };
  return (
    <RncLook look="1.5">
      <PanelsProvider>
      <div className={`d15-wrapper${min ? ' is-min' : ''}`}>
        <div className="d15-side">
          <Sidebar logo={<img src={logo} alt="Raffle Nexus" />} logoCollapsed={<img src={mark} alt="Raffle Nexus" />} items={items}
            collapsed={min} onCollapsedChange={setCollapsed} mobileOpen={menuOpen} onMobileOpenChange={setMenuOpen}
            primaryAction={{ label: 'New Setup Form', icon: F.newForm(15), onClick: () => go('create') }}
            footer={({ collapsed: c }) => <SidebarWhatsNew version="v1.18.0" collapsed={c} onClick={() => go('changelog')} />} />
        </div>
        <div className="d15-main">
          <DashboardTopBar icon={PAGES[page].icon} title={PAGES[page].title} onMenuClick={narrow ? () => setMenuOpen(true) : undefined}
            actions={<UserMenu name={me.name} email="sample@example.com" avatar={<Avatar alt={me.name} color={me.color} size={30} />}
              items={[{ label: 'Preferences' }, { label: 'Logout' }]} />} />
          {page === 'board' ? <LiveBoard /> : page === 'create' ? <CreateSetupForm /> : page === 'rules' ? <RulesOfPlay />
            : page === 'changelog' ? <WhatsNew /> : page === 'forms' ? <AllSetupForms /> : page === 'clients' ? <Clients /> : page === 'tickets' ? <TicketGenerator onCreate={() => { setStart(null); go('ticketCreate'); }} onOpen={() => { setSaved(SAMPLE_SAVED()); go('ticketView'); }} />
            : page === 'ticketCreate' ? <TicketCreateFlow key={start ? `s${start.editing}` : 'new'} start={start?.draft} editing={start?.editing}
              onCancel={() => go(start?.editing ? 'ticketView' : 'tickets')}
              onSaved={(s) => {
                if (start?.editing) setSaved({ ...saved, draft: s.draft, versions: [{ ...s.versions[0], id: `v${saved.versions.length + 1}`, title: `Version ${saved.versions.length + 1}` }, ...saved.versions.map((v) => ({ ...v, latest: false }))] });
                else setSaved(s);
                setStart(null); go('ticketView');
              }} />
            : <TicketViewerPage key={saved.versions.length} saved={saved} onBack={() => go('tickets')}
              onEdit={(d) => { setStart({ draft: d, editing: true }); go('ticketCreate'); }}
              onClone={(d) => { setStart({ draft: { ...d, name: `${d.name} (copy)` }, editing: false }); go('ticketCreate'); }} />}
        </div>
      </div>
      </PanelsProvider>
    </RncLook>
  );
}

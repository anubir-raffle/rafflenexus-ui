// Dashboard 1.5 (package 1.5.2): the live builder dashboard's look, read on 2026-11-19.
import { describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen, within } from '@testing-library/react';
import { Avatar, Button, FilterChip, FilterChipGroup, RncLook, Sidebar, type SidebarItem } from '../src';
import { ReactTableComponent } from '../src/tables';
import { Wizard } from '../src/wizard';
import { BoardCard, BoardColumn, BoardColumns, Callout, DashboardToolbar, DashboardTopBar, FormCard, SidebarWhatsNew, Tag, ToolbarButton, UserMenu } from '../src/dashboard';

describe('RncLook and Button', () => {
  it('Button takes the 1.5 look from a prop or from RncLook, and the prop wins', () => {
    render(<><RncLook look="1.5"><Button>A</Button><Button look="rnc">B</Button></RncLook><Button look="1.5">C</Button></>);
    expect(screen.getByRole('button', { name: 'A' })).toHaveClass('rnc-btn', 'is-dash15');
    expect(screen.getByRole('button', { name: 'B' })).not.toHaveClass('is-dash15');
    expect(screen.getByRole('button', { name: 'C' })).toHaveClass('is-dash15');
  });

  it('Button without a look is unchanged from 1.5.1', () => {
    render(<Button variant="secondary">D</Button>);
    expect(screen.getByRole('button', { name: 'D' }).className).toBe('rnc-btn rnc-btn-secondary');
  });
});

describe('Avatar in 1.5', () => {
  it('uses the colour the app passes and white initials on a dark colour', () => {
    render(<Avatar look="1.5" alt="Sample Person" color="#a2399d" size={30} />);
    const pic = screen.getByRole('img', { name: 'Sample Person' });
    expect(pic).toHaveClass('is-dash15');
    expect(pic).toHaveStyle({ backgroundColor: '#a2399d', color: '#ffffff' });
    expect(pic).toHaveTextContent('SP');
  });

  it('picks black initials on a light colour, as live', () => {
    render(<Avatar look="1.5" alt="Kim Bell" color="#4ba5dd" />);
    const pic = screen.getByRole('img', { name: 'Kim Bell' });
    expect(pic.style.backgroundColor).toBe('rgb(75, 165, 221)');
    expect(pic.style.color).toBe('rgb(0, 0, 0)');
  });

  it('ignores color outside the 1.5 look', () => {
    render(<Avatar alt="Sample Person" color="#a2399d" />);
    expect(screen.getByRole('img', { name: 'Sample Person' }).getAttribute('style') ?? '').not.toContain('background');
  });
});

const items = (badge: string): SidebarItem[] => [
  { label: 'Live Board', href: '/dashboard', icon: 'squares-four', current: true, badge },
  { label: 'All Setup Forms', href: '/dashboard/all-setup-forms', icon: 'archive' },
  { label: 'Reveal', href: 'https://example.com/', icon: 'gift', external: true, target: '_blank' },
];

describe('Sidebar in 1.5', () => {
  it('draws the live sidebar: current item, badge, green main action and footer', () => {
    render(<Sidebar look="1.5" logo={<span>Logo</span>} items={items('79')} primaryAction={{ label: 'New Setup Form', href: '/dashboard/create-setup-form' }} footer={<button type="button">What's New</button>} />);
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(nav).toHaveClass('rnc-sidebar', 'is-dash15');
    expect(screen.getByRole('link', { name: /Live Board/ })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: /Live Board/ })).toHaveTextContent('79');
    expect(screen.getByRole('link', { name: 'New Setup Form' })).toHaveAttribute('href', '/dashboard/create-setup-form');
    expect(screen.getByRole('button', { name: "What's New" })).toBeInTheDocument();
  });

  it('takes the look from RncLook', () => {
    render(<RncLook look="1.5"><Sidebar logo={<span>Logo</span>} items={items('3')} /></RncLook>);
    expect(screen.getByRole('navigation', { name: 'Main' })).toHaveClass('is-dash15');
  });

  it('shows badges of 0 and of three digits', () => {
    render(<><Sidebar look="1.5" label="A" logo={<span>L</span>} items={items('0')} /><Sidebar look="1.5" label="B" logo={<span>L</span>} items={items('128')} /></>);
    expect(within(screen.getByRole('navigation', { name: 'A' })).getByRole('link', { name: /Live Board/ })).toHaveTextContent('0');
    expect(within(screen.getByRole('navigation', { name: 'B' })).getByRole('link', { name: /Live Board/ })).toHaveTextContent('128');
  });

  it('keeps the rnc look without a look', () => {
    render(<Sidebar logo={<span>Logo</span>} items={items('3')} />);
    expect(screen.getByRole('navigation', { name: 'Main' })).not.toHaveClass('is-dash15');
  });
});

describe('DashboardTopBar', () => {
  it('shows the page icon and title in a banner, with no menu button unless asked', () => {
    render(<DashboardTopBar icon="squares-four" title="Live Board" />);
    const bar = screen.getByRole('banner');
    expect(bar).toHaveClass('rnc-d15-topbar', 'is-dash15');
    expect(bar).toHaveTextContent('Live Board');
    expect(bar.querySelector('.rnc-icon')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('button', { name: 'Open menu' })).toBeNull();
  });

  it('calls onMenuClick from the phone menu button, and shows actions on the right', async () => {
    const onMenu = vi.fn();
    render(<DashboardTopBar title="Clients" onMenuClick={onMenu} actions={<span>MJ</span>} />);
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(onMenu).toHaveBeenCalledTimes(1);
    expect(screen.getByText('MJ').closest('.rnc-d15-topbar-actions')).not.toBeNull();
  });
});

describe('UserMenu', () => {
  const setup = (onSelect = vi.fn()) => render(
    <UserMenu name="Sample Person" email="sample@example.com" avatar={<Avatar look="1.5" alt="Sample Person" color="#a2399d" size={30} />}
      items={[{ label: 'Preferences', icon: <svg data-testid="gear" />, onSelect }, { label: 'Logout', onSelect }]} footer={<span>v1.9.4</span>} />,
  );

  it('opens from the avatar with the name, email and items, and Escape returns focus', async () => {
    setup();
    const trigger = screen.getByRole('button', { name: 'Sample Person' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    const menu = screen.getByRole('menu');
    expect(menu).toHaveTextContent('Sample Person');
    expect(menu).toHaveTextContent('sample@example.com');
    expect(within(menu).getByRole('menuitem', { name: 'Preferences' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(within(menu).getByRole('menuitem', { name: 'Logout' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it('calls onSelect and closes when an item is chosen', async () => {
    const onSelect = vi.fn();
    setup(onSelect);
    await userEvent.click(screen.getByRole('button', { name: 'Sample Person' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Logout' }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('can be controlled', async () => {
    const onOpenChange = vi.fn();
    render(<UserMenu name="Sample Person" open items={[{ label: 'Logout' }]} onOpenChange={onOpenChange} />);
    expect(screen.getByRole('menu')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });
});

describe('SidebarWhatsNew', () => {
  it('is one button with the label and the version', async () => {
    const onClick = vi.fn();
    render(<SidebarWhatsNew version="v1.9.4" onClick={onClick} />);
    const b = screen.getByRole('button', { name: "What's New v1.9.4" });
    await userEvent.click(b);
    expect(onClick).toHaveBeenCalled();
  });
});

describe('DashboardToolbar', () => {
  it('is a controlled search with a magnifier and the right-hand slot after it', async () => {
    const onChange = vi.fn();
    render(<DashboardToolbar search={{ value: 'ab', onChange, placeholder: 'Search raffles…' }}><ToolbarButton icon={<svg />}>Filter</ToolbarButton></DashboardToolbar>);
    const box = screen.getByRole('searchbox', { name: 'Search raffles…' });
    expect(box).toHaveValue('ab');
    await userEvent.type(box, 'c');
    expect(onChange).toHaveBeenLastCalledWith('abc');
    expect(box).toHaveValue('ab');
    expect(document.querySelector('.rnc-d15-toolbar .rnc-icon')).not.toBeNull();
    const filter = screen.getByRole('button', { name: 'Filter' });
    expect(box.compareDocumentPosition(filter) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("takes the app's own magnifier icon", () => {
    const { container } = render(<DashboardToolbar search={{ value: '', onChange: () => {}, icon: <svg data-testid="feather-search" /> }} />);
    expect(screen.getByTestId('feather-search')).toBeInTheDocument();
    expect(container.querySelector('.rnc-d15-search .rnc-icon')).toBeNull();
  });

  it('defaults the placeholder to "Search here" and names the box by it', () => {
    render(<DashboardToolbar search={{ value: '', onChange: () => {} }} />);
    expect(screen.getByRole('searchbox', { name: 'Search here' })).toHaveAttribute('placeholder', 'Search here');
  });

  it('ToolbarButton takes the blue and green tones and passes clicks and aria-expanded', async () => {
    const onClick = vi.fn();
    render(<><ToolbarButton tone="blue" onClick={onClick}>Sync Wrike</ToolbarButton><ToolbarButton tone="green">Create New Ticket</ToolbarButton><ToolbarButton aria-expanded={false}>Filter</ToolbarButton></>);
    expect(screen.getByRole('button', { name: 'Sync Wrike' })).toHaveClass('rnc-d15-tbtn', 'is-blue');
    expect(screen.getByRole('button', { name: 'Create New Ticket' })).toHaveClass('is-green');
    expect(screen.getByRole('button', { name: 'Filter' })).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(screen.getByRole('button', { name: 'Sync Wrike' }));
    expect(onClick).toHaveBeenCalled();
  });
});

describe('FilterChip in 1.5', () => {
  it('draws the live chip and Clear All', async () => {
    const onClear = vi.fn();
    render(<FilterChipGroup look="1.5" onClearAll={onClear} clearAllLabel="Clear All"><FilterChip label="Hide Archived" onRemove={() => {}} /></FilterChipGroup>);
    expect(screen.getByRole('group', { name: 'Active filters' })).toHaveClass('rnc-chips', 'is-dash15');
    expect(screen.getByRole('button', { name: 'Remove filter: Hide Archived' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Clear All' }));
    expect(onClear).toHaveBeenCalled();
  });

  it('a chip takes the look from RncLook', () => {
    render(<RncLook look="1.5"><FilterChip label="Hide Archived" onRemove={() => {}} /></RncLook>);
    expect(screen.getByText('Hide Archived').closest('.rnc-chip')).toHaveClass('is-dash15');
  });
});

describe('FormCard', () => {
  it('is a section named by its caps title', () => {
    render(<FormCard title="Create Setup Form"><p>Fields</p></FormCard>);
    const card = screen.getByRole('region', { name: 'Create Setup Form' });
    expect(card).toHaveClass('rnc-d15-card', 'is-dash15');
    expect(screen.getByRole('heading', { level: 2, name: 'Create Setup Form' })).toBeInTheDocument();
  });

  it('as="form" submits', async () => {
    const onSubmit = vi.fn((e) => e.preventDefault());
    render(<FormCard as="form" title="Create Setup Form" onSubmit={onSubmit}><button type="submit">Generate Setup Form</button></FormCard>);
    expect(screen.getByRole('form', { name: 'Create Setup Form' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Generate Setup Form' }));
    expect(onSubmit).toHaveBeenCalled();
  });
});

describe('Callout', () => {
  it('shows the bold lead-in, the text and a hidden icon', () => {
    const { container } = render(<Callout title="Select Your Province:">Select the province to load the rules of play.</Callout>);
    const box = screen.getByRole('note');
    expect(box).toHaveClass('rnc-d15-callout', 'is-dash15');
    expect(box.querySelector('strong')).toHaveTextContent('Select Your Province:');
    expect(box).toHaveTextContent('Select the province to load the rules of play.');
    expect(container.querySelector('.rnc-icon')).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('Live Board', () => {
  const card = (extra = {}) => (
    <BoardCard title="Sample Spring Raffle" client="Sample Community Society" province={<Tag tone="bc">British Columbia</Tag>}
      due="24 days left" owner={{ name: 'Sample Person', color: '#318159' }} href="/r/1" {...extra} />
  );

  it('a card is one link named by its title, with the client, province, due line and owner', () => {
    render(card());
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Sample Spring Raffle' })).toHaveAttribute('href', '/r/1');
    expect(screen.getByText('Sample Community Society')).toHaveClass('rnc-d15-tag', 'is-client');
    expect(screen.getByText('British Columbia')).toHaveClass('rnc-d15-tag', 'is-bc');
    expect(screen.getByText('24 days left')).not.toHaveClass('is-overdue');
    expect(screen.getByRole('img', { name: 'Sample Person' })).toHaveTextContent('SP');
  });

  it('marks an overdue line and colours the bar from red to green by progress', () => {
    const { container } = render(<>{card({ due: 'Deadline Passed!', overdue: true, progress: 45 })}</>);
    expect(screen.getByText('Deadline Passed!')).toHaveClass('is-overdue');
    const bar = container.querySelector('.rnc-d15-progress-bar') as HTMLElement;
    expect(bar.style.width).toBe('45%');
    expect(bar.style.backgroundColor).toBe('rgb(230, 179, 26)');
    expect(container.querySelector('.rnc-d15-progress')).toHaveAttribute('aria-label', '45% complete');
  });

  it('has no bar without progress, and clamps progress to 0–100', () => {
    const { container, rerender } = render(card());
    expect(container.querySelector('.rnc-d15-progress')).toBeNull();
    rerender(card({ progress: 140 }));
    expect((container.querySelector('.rnc-d15-progress-bar') as HTMLElement).style.width).toBe('100%');
  });

  it('keeps a long title to one truncated line with the full text on hover', () => {
    const long = 'A very long raffle name that goes on and on past the edge of any card at all';
    render(card({ title: long }));
    const t = screen.getByRole('link', { name: long });
    expect(t.closest('.rnc-d15-card-title-line')).not.toBeNull();
    expect(t).toHaveAttribute('title', long);
  });

  it('columns are labelled groups', () => {
    render(<BoardColumns><BoardColumn title="Not Started">{card()}</BoardColumn><BoardColumn title="In QA"><p>none</p></BoardColumn></BoardColumns>);
    expect(screen.getByRole('group', { name: 'Not Started' })).toContainElement(screen.getByRole('link', { name: 'Sample Spring Raffle' }));
    expect(screen.getByRole('group', { name: 'In QA' })).toBeInTheDocument();
  });

  it('a blocked card is dimmed and says so', () => {
    render(card({ blocked: true }));
    expect(screen.getByRole('link', { name: 'Sample Spring Raffle' }).closest('.rnc-d15-bcard')).toHaveClass('is-blocked');
    expect(screen.getByText('Blocked')).toBeInTheDocument();
  });

  it('renders the link with the app router component', () => {
    const RouterLink = ({ href, to, children, ...rest }: { href?: string; to?: string; children?: React.ReactNode }) => <a href={href} data-to={to} {...rest}>{children}</a>;
    render(card({ linkComponent: RouterLink }));
    expect(screen.getByRole('link', { name: 'Sample Spring Raffle' })).toHaveAttribute('data-to', '/r/1');
  });
});

describe('Final review fixes', () => {
  it('the Sidebar main action follows the Sidebar look, not only the RncLook around it', () => {
    render(<RncLook look="1.5"><Sidebar look="rnc" logo={<span>L</span>} items={items('3')} primaryAction={{ label: 'New Setup Form', onClick: () => {} }} /></RncLook>);
    expect(screen.getByRole('button', { name: 'New Setup Form' })).not.toHaveClass('is-dash15');
  });

  it('RncLook does not reach the Wizard or the table buttons (they keep their own look)', () => {
    render(
      <RncLook look="1.5">
        <ReactTableComponent columns={[{ Header: 'A', accessor: 'a' }]} data={Array.from({ length: 30 }, (_, i) => ({ a: i }))} pageSize={10} showPagination />
        <Wizard initialValues={{}} onSubmit={() => {}}><Wizard.Page label="One">{() => <p>One</p>}</Wizard.Page><Wizard.Page label="Two">{() => <p>Two</p>}</Wizard.Page></Wizard>
      </RncLook>,
    );
    for (const b of screen.getAllByRole('button').filter((x) => x.classList.contains('rnc-btn'))) expect(b).not.toHaveClass('is-dash15');
  });

  it('a BoardCard with only onClick opens from the keyboard', async () => {
    const onClick = vi.fn();
    render(<BoardCard title="Sample Raffle" client="Sample Club" onClick={onClick} />);
    const t = screen.getByRole('button', { name: 'Sample Raffle' });
    t.focus();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('a BoardCard with href and onClick calls onClick once when the card is clicked, and not when the link is', async () => {
    const onClick = vi.fn();
    const { container } = render(<BoardCard title="Sample Raffle" client="Sample Club" href="#r" onClick={onClick} />);
    await userEvent.click(screen.getByRole('link', { name: 'Sample Raffle' }));
    expect(onClick).not.toHaveBeenCalled();
    await userEvent.click(container.querySelector('.rnc-d15-bcard-foot')!);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

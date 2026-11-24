// Dashboard 1.5 lists (package 1.5.3): All Setup Forms, Clients and Ticket Generator, read on 2026-11-19.
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { RncLook, StatusPill, StepTimeline } from '../src';
import { ReactTableComponent } from '../src/tables';
import { CellButton, DateTimeCell, FilterDates, FilterPopover, FilterRow, FilterSwitch, MutedId, ProvinceTiles, ProvinceToggle, RowMenu, Tag, TicketInfo, ToolbarButton, ToolbarMenu } from '../src/dashboard';

const cols = [{ Header: 'Raffle name', accessor: 'name' }, { Header: 'Client', accessor: 'client' }];
const rows = [{ name: 'Sample Raffle', client: 'Sample Club' }, { name: 'Another Raffle', client: 'Sample Society' }];

describe('ReactTableComponent in 1.5', () => {
  it('takes the 1.5 look from a prop or from RncLook, keeping its v6 classes', () => {
    const { container, unmount } = render(<ReactTableComponent look="1.5" columns={cols} data={rows} className="-striped -highlight" aria-label="Setup forms" />);
    expect(container.querySelector('.rnc-rt')).toHaveClass('is-dash15', '-striped', '-highlight');
    unmount();
    const r = render(<RncLook look="1.5"><ReactTableComponent columns={cols} data={rows} /></RncLook>);
    expect(r.container.querySelector('.rnc-rt')).toHaveClass('is-dash15');
  });

  it('is unchanged without a look', () => {
    const { container } = render(<ReactTableComponent columns={cols} data={rows} className="-striped" />);
    expect(container.querySelector('.rnc-rt')!.className).toBe('rnc-rt -striped');
  });

  it('shows "No records available" with no rows, and keeps aria-sort on headers', () => {
    render(<ReactTableComponent look="1.5" columns={cols} data={[]} aria-label="Setup forms" />);
    expect(screen.getByText('No records available')).toBeInTheDocument();
    expect(screen.getAllByRole('columnheader')[0]).toHaveAttribute('aria-sort', 'none');
  });
});

describe('StatusPill in 1.5', () => {
  it('takes the 1.5 look, keeps the label and value on one line, and hides an icon element', () => {
    const { container } = render(<StatusPill look="1.5" tone="progress" value="0%" icon={<svg data-testid="pulse" />}>In Progress</StatusPill>);
    const pill = container.querySelector('.rnc-status')!;
    expect(pill).toHaveClass('is-dash15', 'is-progress');
    expect(pill).toHaveTextContent('In Progress 0%');
    expect(screen.getByTestId('pulse').closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('follows RncLook, and its own look prop wins', () => {
    const { container } = render(<RncLook look="1.5"><StatusPill tone="review">Ready for QA</StatusPill><StatusPill look="rnc">Not started</StatusPill></RncLook>);
    const [a, b] = container.querySelectorAll('.rnc-status');
    expect(a).toHaveClass('is-dash15');
    expect(b).not.toHaveClass('is-dash15');
  });
});

describe('StepTimeline in 1.5', () => {
  const steps = [
    { label: 'Created', date: 'Nov 16, 2026' }, { label: 'Started', date: 'Nov 16, 2026' },
    { label: 'Submitted' }, { label: 'Completed' },
  ];

  it('draws dots and lines with the labels and dates under them; empty steps say "Not set", not "Up next"', () => {
    const { container } = render(<StepTimeline look="1.5" steps={steps} />);
    const tl = container.querySelector('.rnc-steps')!;
    expect(tl).toHaveClass('is-dash15');
    expect(container.querySelectorAll('.rnc-step-node')).toHaveLength(4);
    expect(container.querySelectorAll('.rnc-step-line')).toHaveLength(3);
    expect(tl).toHaveTextContent('Created');
    expect(tl).not.toHaveTextContent('Up next');
    expect(screen.getAllByText('Not set')).toHaveLength(2);
  });

  it('marks the first done step with an arrow and later done steps with a check', () => {
    const { container } = render(<StepTimeline look="1.5" steps={steps} />);
    const glyphs = [...container.querySelectorAll('.rnc-step-node')].map((n) => n.getAttribute('data-glyph'));
    expect(glyphs).toEqual(['arrow', 'check', null, null]);
  });

  it('puts the dashed deadline marker on the line after deadlineAfter', () => {
    const { container } = render(<StepTimeline look="1.5" steps={steps} deadlineAfter={1} />);
    const lines = container.querySelectorAll('.rnc-step-line');
    expect(lines[1].querySelector('.rnc-step-deadline')).not.toBeNull();
    expect(lines[0].querySelector('.rnc-step-deadline')).toBeNull();
  });

  it('handles every step late and no step dated', () => {
    const late = steps.map((s) => ({ ...s, date: 'Nov 1, 2026', state: 'late' as const }));
    const { container, rerender } = render(<StepTimeline look="1.5" steps={late} />);
    expect(container.querySelectorAll('.rnc-step.is-late')).toHaveLength(4);
    rerender(<StepTimeline look="1.5" steps={steps.map((s) => ({ label: s.label }))} />);
    expect(screen.getAllByText('Not set')).toHaveLength(4);
  });

  it('is unchanged without a look', () => {
    render(<StepTimeline steps={steps} />);
    expect(screen.getByText('Up next')).toBeInTheDocument();
  });
});

describe('RowMenu', () => {
  it('opens the ⋮ menu with its items; arrows move, Escape closes and returns focus', async () => {
    render(<RowMenu label="Actions for Sample Raffle" items={[{ label: 'Block Raffle', tone: 'danger' }, { label: 'Archive Raffle', tone: 'muted' }, { label: 'Dashboard Link', href: '#d' }]} />);
    const btn = screen.getByRole('button', { name: 'Actions for Sample Raffle' });
    await userEvent.click(btn);
    const menu = screen.getByRole('menu');
    expect(within(menu).getByRole('menuitem', { name: 'Block Raffle' })).toHaveClass('is-danger');
    expect(within(menu).getByRole('menuitem', { name: 'Block Raffle' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(within(menu).getByRole('menuitem', { name: 'Archive Raffle' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).toBeNull();
    expect(btn).toHaveFocus();
  });

  it('calls onSelect, closes, and comes in two sizes', async () => {
    const onSelect = vi.fn();
    const { container } = render(<RowMenu size="sm" label="Actions for Sample Ticket" items={[{ label: 'Delete Ticket', tone: 'danger', onSelect }]} />);
    expect(container.querySelector('.rnc-d15-rowmenu')).toHaveClass('is-sm');
    await userEvent.click(screen.getByRole('button', { name: 'Actions for Sample Ticket' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Delete Ticket' }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).toBeNull();
  });
});

describe('ToolbarMenu', () => {
  it('shows the heading and marks the chosen item; choosing calls onSelect with its value', async () => {
    const onSelect = vi.fn();
    render(<ToolbarMenu label="Sort: Name ↑" heading="Sort by Name" items={[{ label: 'Name A-Z', value: 'asc', selected: true }, { label: 'Name Z-A', value: 'desc' }]} onSelect={onSelect} />);
    await userEvent.click(screen.getByRole('button', { name: 'Sort: Name ↑' }));
    const menu = screen.getByRole('menu', { name: 'Sort by Name' });
    expect(within(menu).getByRole('menuitemradio', { name: 'Name A-Z' })).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(within(menu).getByRole('menuitemradio', { name: 'Name Z-A' }));
    expect(onSelect).toHaveBeenCalledWith('desc');
  });

  it('draws avatars for creators in the white menu style', async () => {
    const { container } = render(<ToolbarMenu variant="people" label="All Creators" items={[{ label: 'All Creators', value: '', selected: true }, { label: 'Sam', value: 'sam', avatar: { name: 'Sam Lee', color: '#c65c53' } }]} onSelect={() => {}} />);
    await userEvent.click(screen.getByRole('button', { name: 'All Creators' }));
    expect(container.querySelector('.rnc-d15-tmenu-pop')).toHaveClass('is-people');
    expect(screen.getByRole('img', { name: 'Sam Lee' })).toHaveTextContent('SL');
  });
});

describe('ProvinceToggle', () => {
  it('is a group of pressed/unpressed chips that reports the next selection', async () => {
    const onChange = vi.fn();
    render(<ProvinceToggle provinces={['AB', 'MB', 'ON', 'SK']} selected={['ON']} onChange={onChange} />);
    expect(screen.getByRole('button', { name: 'ON' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'AB' })).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(screen.getByRole('button', { name: 'AB' }));
    expect(onChange).toHaveBeenCalledWith(['ON', 'AB']);
    await userEvent.click(screen.getByRole('button', { name: 'ON' }));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });
});

describe('FilterPopover', () => {
  it('is a dialog titled Filter & Search with Reset and Apply; Escape and × close it', async () => {
    const onOpenChange = vi.fn(); const onReset = vi.fn(); const onApply = vi.fn();
    render(<FilterPopover open onOpenChange={onOpenChange} onReset={onReset} onApply={onApply}><p>Fields</p></FilterPopover>);
    const dlg = screen.getByRole('dialog', { name: 'Filter & Search' });
    expect(dlg).toHaveTextContent('Fields');
    await userEvent.click(within(dlg).getByRole('button', { name: 'Reset' }));
    await userEvent.click(within(dlg).getByRole('button', { name: 'Apply' }));
    expect(onReset).toHaveBeenCalled(); expect(onApply).toHaveBeenCalled();
    await userEvent.click(within(dlg).getByRole('button', { name: 'Close' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    onOpenChange.mockClear();
    await userEvent.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('renders nothing when closed', () => {
    render(<FilterPopover open={false} onOpenChange={() => {}}><p>Fields</p></FilterPopover>);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('Cells and tiles', () => {
  it('TicketInfo shows the logo, the name as a heading and who made it', () => {
    render(<TicketInfo logo="/logo.png" name="Sample Rescue Society" by="Sam" />);
    expect(screen.getByRole('img', { name: 'Sample Rescue Society logo' })).toHaveAttribute('src', '/logo.png');
    expect(screen.getByRole('heading', { level: 5, name: 'Sample Rescue Society' })).toBeInTheDocument();
    expect(screen.getByText('generated by Sam')).toBeInTheDocument();
  });

  it('DateTimeCell shows the date with the time under it; MutedId is italic', () => {
    const { container } = render(<><DateTimeCell date="11/19/2026" time="9:45:29 AM" /><MutedId>SAMPLE123</MutedId></>);
    expect(container.querySelector('.rnc-d15-datetime')).toHaveTextContent('11/19/20269:45:29 AM');
    expect(screen.getByText('SAMPLE123').tagName).toBe('I');
  });

  it('ProvinceTiles are buttons named by province and code that report the code', async () => {
    const onSelect = vi.fn();
    render(<ProvinceTiles provinces={[{ code: 'BC', name: 'British Columbia' }, { code: 'AB', name: 'Alberta' }]} onSelect={onSelect} />);
    await userEvent.click(screen.getByRole('button', { name: 'British Columbia BC' }));
    expect(onSelect).toHaveBeenCalledWith('BC');
    expect(screen.getByRole('button', { name: 'Alberta AB' })).toHaveClass('is-ab');
  });

  it('Tag tone="grey" is the Clients chip', () => {
    render(<Tag tone="grey">British Columbia</Tag>);
    expect(screen.getByText('British Columbia')).toHaveClass('rnc-d15-tag', 'is-grey');
  });
});

describe('FilterPopover review fixes', () => {
  const Harness = ({ portal = false }: { portal?: boolean }) => {
    const [open, setOpen] = useState(false);
    const [n, setN] = useState(0);
    const anchor = useRef<HTMLButtonElement>(null);
    return (
      <div>
        <button ref={anchor} type="button" onClick={() => setOpen(!open)}>Filter</button>
        {/* An inline onOpenChange, as apps often write it: a new function every render. */}
        <FilterPopover open={open} onOpenChange={(o) => setOpen(o)} anchorRef={anchor}>
          <input aria-label="Ran from" value={String(n)} onChange={() => setN(n + 1)} />
          {portal ? createPortal(<button type="button">Calendar day</button>, document.body) : null}
        </FilterPopover>
      </div>
    );
  };

  it('clicking Filter again closes it (no reopen)', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Filter' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Filter' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('typing inside keeps focus in the field (no refocus on re-render)', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Filter' }));
    const input = screen.getByRole('textbox', { name: 'Ran from' });
    await userEvent.click(input);
    await userEvent.type(input, 'a');
    expect(input).toHaveFocus();
  });

  it('Escape closes it and returns focus to the Filter button', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Filter' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: 'Filter' })).toHaveFocus();
  });

  it('a click in something it portals out (a date calendar) does not close it', async () => {
    render(<Harness portal />);
    await userEvent.click(screen.getByRole('button', { name: 'Filter' }));
    await userEvent.click(screen.getByRole('button', { name: 'Calendar day' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});

describe('ToolbarButton ref', () => {
  it('forwards its ref to the button (FilterPopover anchors on it)', () => {
    const ref = { current: null as HTMLButtonElement | null };
    render(<ToolbarButton ref={ref}>Filter</ToolbarButton>);
    expect(ref.current).toBe(screen.getByRole('button', { name: 'Filter' }));
  });
});

describe('Filter controls', () => {
  it('FilterSwitch is a labelled switch that reports the new value', async () => {
    const onChange = vi.fn();
    render(<FilterSwitch label="Hide Archived" checked={false} onChange={onChange} />);
    const sw = screen.getByRole('switch', { name: 'Hide Archived' });
    expect(sw).not.toBeChecked();
    await userEvent.click(sw);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('FilterDates puts "Ran From" and "Ran To" over the two date inputs of the app, full width', () => {
    const { container } = render(<FilterDates from={<input aria-label="from-input" />} to={<input aria-label="to-input" />} />);
    expect(container.querySelector('.rnc-d15-filter-dates')).toHaveClass('is-wide');
    expect(screen.getByText('Ran From')).toBeInTheDocument();
    expect(screen.getByText('Ran To')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Ran From' })).toContainElement(screen.getByLabelText('from-input'));
  });

  it('FilterRow spans the card, with an optional small label', () => {
    const { container } = render(<FilterRow label="Provinces"><span>chips</span></FilterRow>);
    expect(container.querySelector('.rnc-d15-filter-row')).toHaveClass('is-wide');
    expect(screen.getByText('Provinces')).toHaveClass('rnc-d15-filter-label');
  });

  it("FilterPopover's Reset is the dark button and Apply the blue one, under a divider", () => {
    const { container } = render(<FilterPopover open onOpenChange={() => {}} onReset={() => {}} onApply={() => {}}><span /></FilterPopover>);
    expect(screen.getByRole('button', { name: 'Reset' })).toHaveClass('rnc-d15-filter-reset');
    expect(container.querySelector('.rnc-d15-filter-foot')).not.toBeNull();
    expect(container.querySelector('.rnc-d15-filter-body')).toHaveClass('rnc-d15-filter-grid');
  });
});

describe('Owner menu inside the FilterPopover', () => {
  it('Escape in the open owner menu closes only the menu, then a second Escape closes the popover', async () => {
    const onOpenChange = vi.fn();
    render(<FilterPopover open onOpenChange={onOpenChange}><FilterRow><ToolbarMenu variant="people" label="Everyone" items={[{ label: 'Everyone', value: '', selected: true }, { label: 'Sam', value: 's' }]} onSelect={() => {}} /></FilterRow></FilterPopover>);
    await userEvent.click(screen.getByRole('button', { name: 'Everyone' }));
    expect(screen.getByRole('menu')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).toBeNull();
    expect(onOpenChange).not.toHaveBeenCalled();
    await userEvent.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe('FilterPopover placement', () => {
  it('with an anchorRef it is fixed under the button, so a scrolling toolbar cannot clip it', () => {
    const Harness = () => {
      const a = useRef<HTMLButtonElement>(null);
      return <div style={{ overflowX: 'auto' }}><button ref={a} type="button">Filter</button><FilterPopover anchorRef={a} open onOpenChange={() => {}}><span /></FilterPopover></div>;
    };
    render(<Harness />);
    expect(screen.getByRole('dialog').style.position).toBe('fixed');
  });
});

describe('Clients (live v1.18)', () => {
  it('ProvinceToggle variant="soft" with an Archived toggle in the same group', async () => {
    const onArchived = vi.fn();
    render(<ProvinceToggle variant="soft" provinces={['AB', 'BC']} selected={[]} onChange={() => {}} toggles={[{ label: 'Archived', pressed: false, onChange: onArchived }]} />);
    const group = screen.getByRole('group', { name: 'Provinces' });
    expect(group).toHaveClass('is-soft');
    await userEvent.click(within(group).getByRole('button', { name: 'Archived' }));
    expect(onArchived).toHaveBeenCalledWith(true);
  });

  it('Tag with short keeps both the full name and the code (CSS shows the code under 768px)', () => {
    render(<Tag tone="bc" short="BC">British Columbia</Tag>);
    expect(screen.getByText('British Columbia')).toHaveClass('is-bc', 'is-long');
    expect(screen.getByText('BC')).toHaveClass('is-bc', 'is-short');
  });

  it('CellButton is the small Unarchive button, named for its row', async () => {
    const onClick = vi.fn();
    render(<CellButton label="Unarchive Sample Club" onClick={onClick}>Unarchive</CellButton>);
    await userEvent.click(screen.getByRole('button', { name: 'Unarchive Sample Club' }));
    expect(onClick).toHaveBeenCalled();
  });
});

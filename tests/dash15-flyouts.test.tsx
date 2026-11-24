// Dashboard 1.5 flyouts (the raffle and client panels) and the What's New changelog, read live on 2026-11-24.
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  DashModal, EditCard, OwnerPicker, ReviewCard, ReviewEmpty, ReviewFields, ReviewGrid, dashToastOptions,
  Changelog, FactList, Flyout, FlyoutActions, FlyoutButton, FlyoutSection, FlyoutTabs, Notice, PersonRow, ProgressRow, StateBadge,
} from '../src/dashboard';

describe('Flyout', () => {
  it('is a dialog named by its title, with the dark raffle header and the province eyebrow', () => {
    render(<Flyout open onClose={() => {}} tone="dark" eyebrow="British Columbia" eyebrowTone="bc" title="Sample Spring Raffle"><p>Body</p></Flyout>);
    const dlg = screen.getByRole('dialog', { name: /Sample Spring Raffle/ });
    expect(dlg).toHaveClass('rnc-d15-flyout', 'is-dark');
    expect(within(dlg).getByText('British Columbia')).toHaveClass('rnc-d15-flyout-eyebrow', 'is-bc');
  });

  it('the light client header has its small label', () => {
    render(<Flyout open onClose={() => {}} eyebrow="Client" title="Sample Hockey Club"><p>Body</p></Flyout>);
    expect(screen.getByRole('dialog')).not.toHaveClass('is-dark');
    expect(screen.getByText('Client')).toHaveClass('rnc-d15-flyout-eyebrow');
  });

  it('closes from its × and from a click outside, but not from Escape (as live)', async () => {
    const onClose = vi.fn();
    const { container } = render(<Flyout open onClose={onClose} title="Sample Raffle"><p>Body</p></Flyout>);
    await userEvent.keyboard('{Escape}');
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    const backdrop = document.querySelector('.rnc-offcanvas-backdrop') ?? container.querySelector('.rnc-offcanvas-backdrop');
    await userEvent.click(backdrop as Element);
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('can be told to close on Escape', async () => {
    const onClose = vi.fn();
    render(<Flyout open onClose={onClose} title="Sample Raffle" closeOnEscape><p>Body</p></Flyout>);
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(onClose).toHaveBeenCalled());
  });
});

describe('Flyout parts', () => {
  it('FactList is a description list of label and value rows', () => {
    const { container } = render(<FactList facts={[{ label: 'Created', value: 'Nov 24, 2026' }, { label: 'Completed', value: '—' }]} />);
    expect(container.querySelector('dl.rnc-d15-facts')).not.toBeNull();
    expect(screen.getByText('Created').tagName).toBe('DT');
    expect(screen.getByText('Nov 24, 2026').tagName).toBe('DD');
  });

  it('FlyoutSection has a small capitals heading with a count and an optional action', async () => {
    const onAdd = vi.fn();
    render(<FlyoutSection title="Recipients" count={2} action={<button type="button" onClick={onAdd}>Add</button>}><p>list</p></FlyoutSection>);
    expect(screen.getByRole('heading', { level: 3, name: /Recipients/ })).toHaveTextContent('Recipients (2)');
    await userEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(onAdd).toHaveBeenCalled();
  });

  it('ProgressRow shows the label, the value and a bar of that width', () => {
    const { container } = render(<ProgressRow value={94} />);
    expect(screen.getByText('94%')).toBeInTheDocument();
    expect((container.querySelector('.rnc-d15-pbar-fill') as HTMLElement).style.width).toBe('94%');
    expect(container.querySelector('[role="progressbar"]')).toHaveAttribute('aria-valuenow', '94');
  });

  it('Notice is a warning note with its own action', async () => {
    const onExtend = vi.fn();
    render(<Notice action={{ label: 'Extend deadline', onClick: onExtend }}>The deadline has passed.</Notice>);
    expect(screen.getByRole('note')).toHaveTextContent('The deadline has passed.');
    await userEvent.click(screen.getByRole('button', { name: 'Extend deadline' }));
    expect(onExtend).toHaveBeenCalled();
  });

  it('PersonRow shows the avatar initial, the main line, the sub line and a badge', () => {
    render(<PersonRow name="sam@example.com" color="#5bc25d" sub="Opened 2 days ago" trailing={<StateBadge tone="good">Opened</StateBadge>} />);
    expect(screen.getByRole('img', { name: 'sam@example.com' })).toHaveTextContent('S');
    expect(screen.getByText('Opened 2 days ago')).toHaveClass('rnc-d15-person-sub');
    expect(screen.getByText('Opened')).toHaveClass('rnc-d15-state', 'is-good');
  });

  it('FlyoutTabs are tabs that report the chosen one', async () => {
    const onChange = vi.fn();
    render(<FlyoutTabs value="details" onChange={onChange} tabs={[{ value: 'details', label: 'Details' }, { value: 'raffles', label: 'Raffles · 1' }]} />);
    expect(screen.getByRole('tab', { name: 'Details' })).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(screen.getByRole('tab', { name: 'Raffles · 1' }));
    expect(onChange).toHaveBeenCalledWith('raffles');
  });

  it('FlyoutButton comes outlined or filled, and FlyoutActions puts them in a two-column footer', () => {
    const { container } = render(<FlyoutActions><FlyoutButton>Copy link</FlyoutButton><FlyoutButton>Preview</FlyoutButton><FlyoutButton variant="contained" wide>QA form</FlyoutButton></FlyoutActions>);
    expect(screen.getByRole('heading', { level: 3, name: 'Actions' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'QA form' })).toHaveClass('rnc-d15-fbtn', 'is-contained', 'is-wide');
    expect(container.querySelector('.rnc-d15-factions-grid')).not.toBeNull();
  });
});

describe('Changelog', () => {
  it('lists each release with its version, date, author, summary and points', () => {
    render(<Changelog entries={[
      { version: 'v1.18.0', date: 'November 23, 2026', author: 'Sam', summary: 'A new ticket screen.', points: ['Point one', 'Point two'] },
      { version: 'v1.17.0', date: 'November 19, 2026', summary: 'Statistics.', points: ['Point three'] },
    ]} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Changelog' })).toBeInTheDocument();
    const entries = screen.getAllByRole('article');
    expect(entries).toHaveLength(2);
    expect(within(entries[0]).getByText('v1.18.0')).toHaveClass('rnc-d15-version');
    expect(within(entries[0]).getByText('by Sam')).toBeInTheDocument();
    expect(within(entries[0]).getAllByRole('listitem')).toHaveLength(2);
    expect(within(entries[1]).queryByText(/^by /)).toBeNull();
  });
});

describe('Flyout behaviours', () => {
  const people = [{ id: 'me', name: 'Sample Me', sub: 'You', color: '#a2399d' }, { id: 'sam', name: 'Sam Lee', color: '#c65c53' }, { id: 'kim', name: 'Kim Bell', color: '#4ba5dd' }];

  it('OwnerPicker shows the owner, opens a searchable list with the current one checked, and reports the choice', async () => {
    const onChange = vi.fn();
    render(<OwnerPicker people={people} value="sam" onChange={onChange} />);
    const trigger = screen.getByRole('button', { name: /Owner: Sam/ });
    await userEvent.click(trigger);
    const list = screen.getByRole('listbox', { name: 'Owner' });
    expect(within(list).getByRole('option', { name: /Sam Lee/ })).toHaveAttribute('aria-selected', 'true');
    expect(within(list).getByRole('option', { name: /Sample Me/ })).toHaveTextContent('You');
    await userEvent.type(screen.getByRole('combobox', { name: 'Search people' }), 'kim');
    expect(within(list).getAllByRole('option')).toHaveLength(1);
    await userEvent.click(within(list).getByRole('option', { name: /Kim Bell/ }));
    expect(onChange).toHaveBeenCalledWith('kim');
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('OwnerPicker: arrows and Enter choose, Escape closes and returns focus', async () => {
    const onChange = vi.fn();
    render(<OwnerPicker people={people} value="me" onChange={onChange} />);
    const trigger = screen.getByRole('button', { name: /Owner: Sample/ });
    await userEvent.click(trigger);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenCalledWith('sam');
    await userEvent.click(trigger);
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it('DashModal is a titled dialog with its footer; × and Escape close it', async () => {
    const onClose = vi.fn();
    render(<DashModal open onClose={onClose} title="Extend Deadline" footer={<button type="button">Update Deadline</button>}><p>Field</p></DashModal>);
    const dlg = screen.getByRole('dialog', { name: 'Extend Deadline' });
    expect(dlg).toHaveClass('rnc-d15-modal');
    expect(within(dlg).getByRole('button', { name: 'Update Deadline' })).toBeInTheDocument();
    await userEvent.click(within(dlg).getByRole('button', { name: 'Close' }));
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('DashModal size="full" with the dark header is the setup form review', () => {
    render(<DashModal open onClose={() => {}} size="full" tone="dark" title="Setup Form Review"><ReviewGrid><ReviewCard title="Slideshow" count={0}><ReviewEmpty>None uploaded</ReviewEmpty></ReviewCard><ReviewCard title="Rules of play" span={2}><ReviewFields fields={[{ label: 'Email', value: null }]} /></ReviewCard></ReviewGrid></DashModal>);
    expect(screen.getByRole('dialog', { name: 'Setup Form Review' })).toHaveClass('is-full', 'is-dark');
    expect(screen.getByRole('heading', { level: 3, name: /Slideshow/ })).toHaveTextContent('Slideshow0');
    expect(screen.getByText('Not filled in')).toHaveClass('rnc-d15-review-empty');
    expect(screen.getByRole('heading', { level: 3, name: /Rules of play/ }).closest('section')).toHaveClass('is-span2');
  });

  it('EditCard frames an inline edit with Cancel and Save; Save waits for a change', async () => {
    const onSave = vi.fn(); const onCancel = vi.fn();
    const { rerender } = render(<EditCard onCancel={onCancel} onSave={onSave} canSave={false}><input aria-label="Name" /></EditCard>);
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    rerender(<EditCard onCancel={onCancel} onSave={onSave} canSave><input aria-label="Name" /></EditCard>);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onSave).toHaveBeenCalled(); expect(onCancel).toHaveBeenCalled();
  });

  it('FlyoutButton has a text variant and a dense size; the toast style is the live dark toast', () => {
    render(<FlyoutButton variant="text" dense>Cancel</FlyoutButton>);
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveClass('is-text', 'is-dense');
    expect(dashToastOptions.style).toMatchObject({ background: '#363636', color: '#fff' });
  });
});

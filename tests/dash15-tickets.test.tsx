// Dashboard 1.5 Ticket Generator (live v1.18.0): start page, editor frame and fields, preview, saved view.
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  ColorField, LogoDrop, RichTextFrame, SampleSale, SizeSelect, ThermalReceipt, TicketCard, TicketEditor, TicketEditorActions, TicketField,
  TicketHead, TicketInput, TicketListFooter, TicketMainButton, TicketPreview, TicketRow, TicketStart, TicketWorkspace, VersionHistory, TicketInfo,
} from '../src/dashboard';

const clients = [
  { id: 'a', name: 'Sample Arts Society', province: 'ON' as const, forms: 1 },
  { id: 'b', name: 'Sample Scouts Group', province: 'AB' as const },
];

describe('TicketStart', () => {
  it('starts from a client: the search lists clients with their province and setup forms, and reports the pick', async () => {
    const onPickClient = vi.fn();
    render(<TicketStart clients={clients} onPickClient={onPickClient} onPickProvince={() => {}} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Create a ticket' })).toBeInTheDocument();
    const box = screen.getByRole('combobox', { name: 'Client' });
    await userEvent.click(box);
    const list = screen.getByRole('listbox', { name: 'Clients' });
    expect(within(list).getByText('1 setup form')).toBeInTheDocument();
    expect(within(list).getByText('No setup forms')).toHaveClass('is-muted');
    await userEvent.type(box, 'scout');
    expect(within(list).getAllByRole('option')).toHaveLength(1);
    await userEvent.keyboard('{Enter}');
    expect(onPickClient).toHaveBeenCalledWith(clients[1]);
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('starts blank in a province', async () => {
    const onPickProvince = vi.fn();
    render(<TicketStart clients={[]} onPickClient={() => {}} onPickProvince={onPickProvince} />);
    await userEvent.click(screen.getByRole('button', { name: /Ontario/ }));
    expect(onPickProvince).toHaveBeenCalledWith('ON');
    expect(screen.getAllByRole('button', { name: /British Columbia|Alberta|Saskatchewan|Manitoba|Ontario/ })).toHaveLength(5);
  });
});

describe('Ticket editor', () => {
  it('the head shows the province, "Ontario ticket" and the name, with a back button', async () => {
    const onBack = vi.fn();
    render(<TicketHead province="ON" title="New ticket" onBack={onBack} />);
    expect(screen.getByText('ON')).toHaveClass('rnc-tg-ptag', 'is-on');
    expect(screen.getByText('Ontario ticket')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(onBack).toHaveBeenCalled();
  });

  it('a numbered card is a section named by its title, with its aside', () => {
    render(<TicketCard step={3} title="Draws" description="Each draw's cut-off." aside={<span>size</span>}><p>rows</p></TicketCard>);
    const card = screen.getByRole('region', { name: 'Draws' });
    expect(within(card).getByText('3')).toHaveClass('rnc-tg-step');
    expect(within(card).getByText('size')).toBeInTheDocument();
  });

  it('fields: the label names the input, the error replaces the hint, invalid inputs go red', () => {
    render(<TicketField label="Draw name" htmlFor="dn" hint="hint" error="Draw title is required"><TicketInput id="dn" invalid /></TicketField>);
    const input = screen.getByLabelText('Draw name');
    expect(input).toHaveClass('rnc-tg-input', 'is-invalid');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Draw title is required')).toHaveClass('rnc-tg-error');
    expect(screen.queryByText('hint')).toBeNull();
  });

  it('TicketInput with a prefix puts the $ inside', () => {
    render(<TicketInput aria-label="Price" prefix="$" />);
    expect(screen.getByLabelText('Price')).toHaveClass('has-prefix');
    expect(screen.getByText('$')).toHaveClass('rnc-tg-money-sign');
  });

  it('ColorField takes a typed hex once it is complete', async () => {
    const onChange = vi.fn();
    render(<ColorField label="Primary colour" value="#31c5f4" onChange={onChange} />);
    const hex = screen.getByLabelText('Primary colour');
    expect(hex).toHaveValue('#31C5F4');
    await userEvent.clear(hex); await userEvent.type(hex, '#0F4C8');
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.type(hex, '1');
    expect(onChange).toHaveBeenCalledWith('#0f4c81');
  });

  it('SizeSelect lists sizes, offers "Same as main" for a section, and reports the choice', async () => {
    const onChange = vi.fn();
    render(<SizeSelect label="Text size" inherit={12} value={null} onChange={onChange} />);
    const btn = screen.getByRole('button', { name: 'Text size: Same as main (12 pt)' });
    await userEvent.click(btn);
    const list = screen.getByRole('listbox', { name: 'Text size' });
    expect(within(list).getByRole('option', { name: 'Same as main' })).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(within(list).getByRole('option', { name: '14 pt' }));
    expect(onChange).toHaveBeenCalledWith(14);
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(btn).toHaveFocus();
  });

  it('LogoDrop hands over a chosen file', async () => {
    const onFile = vi.fn();
    const { container } = render(<LogoDrop onFile={onFile} />);
    const file = new File(['x'], 'logo.png', { type: 'image/png' });
    await userEvent.upload(container.querySelector('input[type=file]') as HTMLInputElement, file);
    expect(onFile).toHaveBeenCalledWith(file);
    expect(screen.getByText('Drop your logo here')).toBeInTheDocument();
  });

  it('a row has its bin only when it can be removed; the list footer adds and shows the list error', async () => {
    const onRemove = vi.fn(); const onAdd = vi.fn();
    const { rerender } = render(<TicketRow><span>only row</span></TicketRow>);
    expect(screen.queryByRole('button', { name: 'Remove' })).toBeNull();
    rerender(<><TicketRow onRemove={onRemove} removeLabel="Remove draw 2"><span>row</span></TicketRow><TicketListFooter addLabel="Add draw" onAdd={onAdd} error="At least one complete and valid draw is required" /></>);
    await userEvent.click(screen.getByRole('button', { name: 'Remove draw 2' }));
    await userEvent.click(screen.getByRole('button', { name: 'Add draw' }));
    expect(onRemove).toHaveBeenCalled(); expect(onAdd).toHaveBeenCalled();
    expect(screen.getByText('At least one complete and valid draw is required')).toHaveClass('is-right');
  });

  it('RichTextFrame is a toolbar that sends commands; pressed and disabled states show', async () => {
    const onCommand = vi.fn();
    render(<RichTextFrame onCommand={onCommand} active={{ bold: true }} disabled={{ undo: true }}><div>text</div></RichTextFrame>);
    const bar = screen.getByRole('toolbar', { name: 'Formatting' });
    expect(within(bar).getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'true');
    expect(within(bar).getByRole('button', { name: 'Undo' })).toBeDisabled();
    await userEvent.click(within(bar).getByRole('button', { name: 'Numbered list' }));
    expect(onCommand).toHaveBeenCalledWith('orderedList');
  });

  it('the workspace hides and shows the preview; the footer reports what is left and the main button waits', async () => {
    render(<TicketWorkspace preview={<div>the preview</div>}><TicketEditor actions={<TicketEditorActions status="11 things left to fill in."><TicketMainButton disabled>Generate ticket</TicketMainButton></TicketEditorActions>}><p>cards</p></TicketEditor></TicketWorkspace>);
    expect(screen.getByRole('status')).toHaveTextContent('11 things left to fill in.');
    expect(screen.getByRole('button', { name: 'Generate ticket' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Hide preview' }));
    expect(screen.queryByText('the preview')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Show preview' }));
    expect(screen.getByText('the preview')).toBeInTheDocument();
  });
});

describe('Ticket preview and saved view', () => {
  it('the preview has its status, Paper and Thermal tabs and a note', async () => {
    const onModeChange = vi.fn();
    render(<TicketPreview status="error" mode="paper" onModeChange={onModeChange} note="Sample customer…"><div>page</div></TicketPreview>);
    expect(screen.getByText('Couldn’t draw the preview').closest('[role=status]')).toHaveClass('is-error');
    expect(screen.getByRole('tab', { name: 'Paper' })).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(screen.getByRole('tab', { name: 'Thermal' }));
    expect(onModeChange).toHaveBeenCalledWith('thermal');
    expect(screen.getByText('Sample customer…')).toHaveClass('rnc-tg-preview-note');
  });

  it('ThermalReceipt shows "Printing your receipt..." until it has an image', () => {
    const { rerender } = render(<ThermalReceipt busy />);
    expect(screen.getByRole('status')).toHaveTextContent('Printing your receipt...');
    rerender(<ThermalReceipt src="data:image/png;base64,x" />);
    expect(screen.getByRole('img', { name: 'Thermal receipt' })).toBeInTheDocument();
  });

  it('SampleSale changes packages and quantities, and folds away', async () => {
    const onChange = vi.fn(); const onQty = vi.fn();
    render(<SampleSale total="$30.00" lines={[{ label: 'Raffle', options: ['5 for $10', '20 for $20'], value: '20 for $20', onChange, qty: 1, onQty }]} />);
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Raffle package' }), '5 for $10');
    expect(onChange).toHaveBeenCalledWith('5 for $10');
    expect(screen.getByRole('button', { name: 'One fewer Raffle package' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'One more Raffle package' }));
    expect(onQty).toHaveBeenCalledWith(2);
    await userEvent.click(screen.getByRole('button', { name: 'Hide the sample sale' }));
    expect(screen.queryByText('$30.00')).toBeNull();
  });

  it('VersionHistory lists versions with the latest badge and marks the shown one', async () => {
    const onChange = vi.fn();
    render(<VersionHistory value="v2" onChange={onChange} versions={[{ id: 'v2', title: 'Version 2', date: 'Nov 23, 2026, 3:49 PM', by: 'Sam', latest: true }, { id: 'v1', title: 'Original', date: 'Nov 23, 2026, 3:47 PM', by: 'Sam' }]} />);
    const side = screen.getByRole('complementary', { name: 'Version history' });
    expect(within(side).getByText('2')).toHaveClass('rnc-tg-count');
    expect(within(side).getByRole('button', { name: /Version 2/ })).toHaveAttribute('aria-current', 'true');
    expect(within(side).getByText('Latest')).toBeInTheDocument();
    await userEvent.click(within(side).getByRole('button', { name: /Original/ }));
    expect(onChange).toHaveBeenCalledWith('v1');
  });

  it('TicketInfo with onOpen makes the name open the saved ticket', async () => {
    const onOpen = vi.fn();
    render(<TicketInfo name="Sample Spring Raffle" by="Sam" onOpen={onOpen} />);
    await userEvent.click(screen.getByRole('button', { name: 'Sample Spring Raffle' }));
    expect(onOpen).toHaveBeenCalled();
  });
});

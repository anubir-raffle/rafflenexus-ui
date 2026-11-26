// The Raffle Builder's setup form wizard (/wizard): the handoff's "done when" list and behaviour section.
import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Field } from 'react-final-form';
import { Wizard, WizardCelebration, WizardDeadline, WizardHeader, WizardPreview, WizardSection, WizardSitePreview, WizardToolbar, type WizardProps } from '../src/wizard';
import DefaultWizard from '../src/wizard';

type Brief = { name?: string; draw_at?: string; prize?: string; logo?: string; prizes?: string[]; client: { name: string; province: string } };
const need = (key: keyof Brief, msg: string) => (v: Brief) => (v[key] ? {} : { [key]: msg });

function Text({ name, label }: { name: string; label: string }) {
  return (
    <Field name={name}>
      {({ input, meta }) => (
        <div><label htmlFor={name}>{label}</label><input id={name} {...input} />{meta.error ? <span role="note">{meta.error}</span> : null}</div>
      )}
    </Field>
  );
}

function Brief(props: Partial<WizardProps<Brief>> & { province?: string; start?: Partial<Brief> }) {
  const { province = 'BC', start, ...rest } = props;
  return (
    <Wizard<Brief>
      onSubmit={vi.fn()}
      initialValues={{ name: 'Sample Hospital Lottery', client: { name: 'Sample Foundation', province }, ...start }}
      {...rest}
    >
      <Wizard.Page label="Website" validate={need('name', 'Enter the raffle name')}><Text name="name" label="Raffle name" /></Wizard.Page>
      <Wizard.Page label="Dates" validate={need('draw_at', 'Enter the draw date')}><Text name="draw_at" label="Draw date" /></Wizard.Page>
      <Wizard.Page label="Prizes" validate={need('prize', 'Enter a prize')}>
        {(mutators, values, changePage) => (
          <>
            <Text name="prize" label="Prize" />
            <button type="button" onClick={() => mutators.setLogo('logo.png')}>Set logo</button>
            <button type="button" onClick={() => mutators.push('prizes', 'Car')}>Add prize</button>
            <button type="button" onClick={() => changePage(0)}>Edit website</button>
            <output data-testid="vals">{JSON.stringify({ logo: values.logo, prizes: values.prizes })}</output>
          </>
        )}
      </Wizard.Page>
      <Wizard.Page label="Rules of play" hide={(v) => ['BC', 'AB', 'MB'].includes(v.client.province)}><p>Rules</p></Wizard.Page>
      <Wizard.Page label="Review" hide={() => !!rest.isQaPage}><p>Check everything, then submit.</p></Wizard.Page>
    </Wizard>
  );
}
const steps = () => within(screen.getByRole('navigation', { name: 'Form steps' })).getAllByRole('button');
const step = (name: RegExp) => within(screen.getByRole('navigation', { name: 'Form steps' })).getByRole('button', { name });
const mutators = { setLogo: (args: unknown[], state: any, utils: any) => utils.changeValue(state, 'logo', () => args[0]) };

describe('Wizard (/wizard)', () => {
  it('is the default export too', () => {
    expect(DefaultWizard).toBe(Wizard);
  });

  it('builds the step bar from the visible pages and their labels; Rules of play is hidden for BC and shown for ON', () => {
    const { unmount } = render(<Brief />);
    expect(steps().map((b) => b.textContent)).toEqual(['Website', 'Dates', 'Prizes', 'Review']);
    unmount();
    render(<Brief province="ON" />);
    expect(steps().map((b) => b.textContent)).toEqual(['Website', 'Dates', 'Prizes', 'Rules of play', 'Review']);
  });

  it('validates each step from the start and names its state; the current step is marked', () => {
    render(<Brief />);
    expect(step(/^Website, complete/)).toHaveAttribute('aria-current', 'step');
    expect(step(/^Dates, not complete/)).toHaveClass('is-incomplete');
    expect(step(/^Review, available once every section is complete/)).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText('1 of 3 sections complete')).toBeInTheDocument();
  });

  it('shows the active step’s errors at once (validation runs on mount)', async () => {
    render(<Brief />);
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('note')).toHaveTextContent('Enter the draw date');
  });

  it('Next never blocks; Back appears after the first step; the step before Review shows Review, locked until every step is done', async () => {
    render(<Brief />);
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(step(/^Dates/)).toHaveAttribute('aria-current', 'step');
    expect(screen.getByRole('button', { name: 'Back' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    const review = screen.getByRole('button', { name: 'Review' });
    expect(review).toBeDisabled();
    await userEvent.type(screen.getByLabelText('Prize'), 'Lakeside home');
    await userEvent.click(step(/^Dates/));
    await userEvent.type(screen.getByLabelText('Draw date'), '2027-02-01');
    await userEvent.click(step(/^Prizes/));
    expect(screen.getByRole('button', { name: 'Review' })).toBeEnabled();
    await userEvent.click(screen.getByRole('button', { name: 'Review' }));
    expect(step(/^Review, ready/)).toHaveAttribute('aria-current', 'step');
  });

  it('selecting Review early says why and stays put; onReviewBlocked replaces the message', async () => {
    const { unmount } = render(<Brief />);
    await userEvent.click(step(/^Review/));
    expect(screen.getByRole('alert')).toHaveTextContent('Complete every section before you review');
    expect(step(/^Website/)).toHaveAttribute('aria-current', 'step');
    unmount();
    const blocked = vi.fn();
    render(<Brief onReviewBlocked={blocked} />);
    await userEvent.click(step(/^Review/));
    expect(blocked).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('Submit on the last step calls onSubmit with the values', async () => {
    const onSubmit = vi.fn();
    render(<Brief onSubmit={onSubmit} start={{ draw_at: '2027-02-01', prize: 'Home' }} />);
    await userEvent.click(step(/^Review/));
    await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ name: 'Sample Hospital Lottery', prize: 'Home' }));
  });

  it('read-only has no submit button; QA mode hides Review and shows Complete form only when the status is 2', async () => {
    const done = { draw_at: '2027-02-01', prize: 'Home' };
    const { unmount } = render(<Brief disabledAll start={done} />);
    await userEvent.click(step(/^Review/));
    expect(screen.queryByRole('button', { name: 'Submit' })).toBeNull();
    unmount();
    const onSubmit = vi.fn();
    const qa = render(<Brief isQaPage briefStatus={2} onSubmit={onSubmit} start={done} />);
    expect(steps().map((b) => b.textContent)).toEqual(['Website', 'Dates', 'Prizes']);
    await userEvent.click(step(/^Prizes/));
    await userEvent.click(screen.getByRole('button', { name: 'Complete form' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    qa.unmount();
    render(<Brief isQaPage briefStatus={1} start={done} />);
    await userEvent.click(step(/^Prizes/));
    expect(screen.queryByRole('button', { name: /Complete form|Submit/ })).toBeNull();
  });

  it('autosave: onSave gets { values, active } on every change; the footer shows Saving… or Last saved', async () => {
    const onSave = vi.fn();
    const { rerender } = render(<Brief onSave={onSave} lastSaved="2 minutes ago" />);
    expect(screen.getByRole('status')).toHaveTextContent('Last saved 2 minutes ago');
    await userEvent.type(screen.getByLabelText('Raffle name'), '!');
    expect(onSave).toHaveBeenLastCalledWith(expect.objectContaining({ values: expect.objectContaining({ name: 'Sample Hospital Lottery!' }), active: 'name' }));
    rerender(<Brief onSave={onSave} isSaving />);
    expect(screen.getByRole('status')).toHaveTextContent('Saving…');
  });

  it('merges the app’s mutators with arrayMutators; pages get mutators, values and changePage', async () => {
    render(<Brief mutators={mutators} />);
    await userEvent.click(step(/^Prizes/));
    await userEvent.click(screen.getByRole('button', { name: 'Set logo' }));
    await userEvent.click(screen.getByRole('button', { name: 'Add prize' }));
    expect(screen.getByTestId('vals')).toHaveTextContent('{"logo":"logo.png","prizes":["Car"]}');
    await userEvent.click(screen.getByRole('button', { name: 'Edit website' }));
    expect(step(/^Website/)).toHaveAttribute('aria-current', 'step');
  });

  it('submit buttons are disabled while a SweetAlert2 dialog is open (or isSubmitBlocked says so)', async () => {
    const swal = document.createElement('div'); swal.className = 'swal2-container'; document.body.appendChild(swal);
    render(<Brief start={{ draw_at: '2027-02-01', prize: 'Home' }} />);
    await userEvent.click(step(/^Review/));
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
    swal.remove();
  });

  it('header and notice get the values; WizardHeader shows the name, organization and logos', () => {
    render(<Brief
      header={(v) => <WizardHeader title={v.name} subtitle={v.client.name} logo="/client.png" logoAlt="Sample Foundation logo" />}
      notice={() => <WizardDeadline date="October 20, 2026" />}
    />);
    expect(screen.getByRole('heading', { level: 2, name: 'Sample Hospital Lottery' })).toBeInTheDocument();
    expect(screen.getByText('Sample Foundation')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Sample Foundation logo' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Raffle Nexus' })).toBeInTheDocument();
    expect(screen.getByText('October 20, 2026')).toBeInTheDocument();
  });

  it('WizardSection takes an action at the top right of its heading', () => {
    const { container } = render(<WizardSection title="Licence 1" description="Your licence." action={<button type="button">Unlimited tickets</button>}><p>Fields</p></WizardSection>);
    expect(container.querySelector('.rnc-wizard-section-top')).toHaveClass('has-action');
    expect(container.querySelector('.rnc-wizard-section-action')).toHaveTextContent('Unlimited tickets');
  });

  it('WizardDeadline says Past due in words; WizardSection has a title, a tooltip slot and an explainer line', () => {
    render(<>
      <WizardDeadline date="October 20, 2026" overdue />
      <WizardSection title="Ticket sales" size="md" tooltip={<button type="button">About ticket sales</button>} description="*All dates are in Pacific time.">
        <input aria-label="Sales open" />
      </WizardSection>
    </>);
    expect(screen.getByText('Past due').closest('.rnc-wizard-deadline')).toHaveClass('is-overdue');
    expect(screen.getByText(/Your raffle launch is at risk of delay/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Ticket sales' }).closest('section')).toHaveClass('rnc-wizard-section', 'is-md');
    expect(screen.getByRole('button', { name: 'About ticket sales' })).toBeInTheDocument();
    expect(screen.getByText('*All dates are in Pacific time.')).toHaveClass('rnc-wizard-section-desc');
  });

  it('a page marked review is the Review step even when it isn’t last', () => {
    render(
      <Wizard onSubmit={vi.fn()} initialValues={{}}>
        <Wizard.Page label="One">a</Wizard.Page>
        <Wizard.Page label="Check" review>b</Wizard.Page>
        <Wizard.Page label="Extra">c</Wizard.Page>
      </Wizard>,
    );
    expect(step(/^Check, ready/)).toHaveClass('is-review');
    act(() => { fireEvent.click(step(/^Extra/)); });
    expect(step(/^Extra/)).toHaveAttribute('aria-current', 'step');
  });
});

describe('Wizard layout v2 (the Raffle Builder of RNC V2.1)', () => {
  function V2(extra: Partial<WizardProps<Brief>>) {
    return (
      <Wizard<Brief>
        layout="v2" onSubmit={vi.fn()}
        initialValues={{ name: 'Sample Lottery', client: { name: 'Sample Foundation', province: 'BC' } }}
        header={(v) => <WizardHeader title={v.name} subtitle={v.client.name} />}
        {...extra}
      >
        <Wizard.Page label="Website" summary={(v) => `${v.name}`} description="We use this to build your raffle site." validate={need('name', 'Enter the raffle name')}><Text name="name" label="Raffle name" /></Wizard.Page>
        <Wizard.Page label="Dates" summary={() => 'Draw date missing'} validate={need('draw_at', 'Enter the draw date')}><Text name="draw_at" label="Draw date" /></Wizard.Page>
        <Wizard.Page label="Review and submit"><p>Check</p></Wizard.Page>
      </Wizard>
    );
  }

  it('puts the raffle, progress and steps (with summaries) in a rail, and titles the step with its intro line', () => {
    const { container } = render(<V2 aside={() => <p>QA checks</p>} />);
    const rail = screen.getByRole('complementary', { name: 'Setup form' });
    expect(within(rail).getByText('Sample Lottery', { selector: '.rnc-wizard-title' })).toBeInTheDocument();
    expect(within(rail).getByText('1 of 2 sections complete')).toBeInTheDocument();
    expect(container.querySelector('.rnc-wizard-track > span')).toHaveStyle({ width: '50%' });
    expect(within(rail).getByRole('navigation', { name: 'Form steps' })).toHaveClass('is-rail');
    expect(within(rail).getByText('Draw date missing')).toHaveClass('rnc-wizard-step-sub');
    expect(within(rail).getByText('QA checks')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Website' })).toHaveClass('rnc-wizard-page-title');
    expect(screen.getByText('We use this to build your raffle site.')).toHaveClass('rnc-wizard-page-lede');
    expect(container.querySelector('form')).toHaveClass('rnc-wizard', 'is-v2');
  });

  it('the live preview shows only where the app returns one, and follows the values as people type', async () => {
    const { container } = render(<V2 preview={(v, step) => (step.label === 'Website' ? (
      <WizardPreview url="sample.rafflenexus.com"><WizardSitePreview org={v.client.name} heading={v.name} cause="Hospital care" colour="#126ab5" /></WizardPreview>
    ) : null)} />);
    expect(screen.getByText('Live preview')).toBeInTheDocument();
    expect(screen.getByText('sample.rafflenexus.com')).toHaveClass('rnc-wizard-browser-url');
    expect(container.querySelector('.rnc-wsite')).toHaveStyle('--site-colour: #126ab5');
    await userEvent.type(screen.getByLabelText('Raffle name'), ' 2026');
    expect(container.querySelector('.rnc-wsite-title')).toHaveTextContent('Sample Lottery 2026');
    await userEvent.clear(screen.getByLabelText('Raffle name'));
    expect(container.querySelector('.rnc-wsite-title')).toHaveTextContent('Add a main heading');
    await userEvent.click(step(/^Dates/));
    expect(screen.queryByText('Live preview')).toBeNull();
    expect(container.querySelector('.rnc-wizard-split')).toBeNull();
  });

  it('Hide preview gives the form the full width; the preview stays mounted (keeps its device) and stays hidden between steps', async () => {
    const onHidden = vi.fn();
    const { container } = render(<V2 onPreviewHiddenChange={onHidden} preview={() => <WizardPreview url="sample.rafflenexus.com"><WizardSitePreview heading="Win" /></WizardPreview>} />);
    await userEvent.click(screen.getByRole('radio', { name: 'Mobile' }));
    const hide = screen.getByRole('button', { name: 'Hide preview' });
    expect(hide).toHaveAttribute('aria-expanded', 'true');
    const side = document.getElementById(hide.getAttribute('aria-controls')!)!;
    expect(side).toContainElement(container.querySelector('.rnc-wizard-preview') as HTMLElement);
    await userEvent.click(hide);
    expect(onHidden).toHaveBeenLastCalledWith(true);
    expect(side).not.toBeVisible();
    expect(container.querySelector('.rnc-wizard-split')).toHaveClass('is-solo');
    await userEvent.click(step(/^Dates/));
    const show = screen.getByRole('button', { name: 'Show preview' });
    expect(show).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(show);
    expect(onHidden).toHaveBeenLastCalledWith(false);
    expect(container.querySelector('.rnc-wizard-preview')).toHaveClass('is-mobile');
    expect(container.querySelector('.rnc-wizard-split')).not.toHaveClass('is-solo');
  });

  it('defaultPreviewHidden starts hidden; previewToggle={false} has no button', () => {
    const preview = () => <WizardPreview url="x"><WizardSitePreview heading="Win" /></WizardPreview>;
    const { unmount } = render(<V2 defaultPreviewHidden preview={preview} />);
    expect(screen.getByRole('button', { name: 'Show preview' })).toBeInTheDocument();
    unmount();
    render(<V2 previewToggle={false} preview={preview} />);
    expect(screen.queryByRole('button', { name: /preview$/ })).toBeNull();
  });

  it('the preview does not remount when the step changes (only the step animates)', async () => {
    const { container } = render(<V2 preview={() => <WizardPreview url="x"><WizardSitePreview heading="Win" /></WizardPreview>} />);
    const before = container.querySelector('.rnc-wizard-preview');
    await userEvent.click(step(/^Dates/));
    expect(container.querySelector('.rnc-wizard-preview')).toBe(before);
    expect(before!.closest('.rnc-wizard-enter')).toBeNull();
  });

  it('reviewUnlocked (testing) opens Review before every step is complete; Submit stays disabled', async () => {
    render(<V2 reviewUnlocked />);
    await userEvent.click(step(/^Review and submit/));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: 'Review and submit' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('the toolbar sits on top: back, the product, the breadcrumb, then status and actions', () => {
    const back = vi.fn();
    render(<V2 toolbar={(v) => <WizardToolbar back={back} crumb={<>Raffles / <b>{v.name}</b></>} status={<span>Ready for QA</span>} actions={<button type="button">Lock editing</button>} />} />);
    const bar = screen.getByRole('banner');
    expect(within(bar).getByText('Raffle Builder')).toBeInTheDocument();
    fireEvent.click(within(bar).getByRole('button', { name: 'Back to your raffles' }));
    expect(back).toHaveBeenCalled();
    expect(within(bar).getByText('Ready for QA')).toBeInTheDocument();
    expect(within(bar).getByRole('button', { name: 'Lock editing' })).toBeInTheDocument();
  });

  it('keeps every V1 behaviour: Review locked with a reason, Next never blocks', async () => {
    render(<V2 />);
    await userEvent.click(step(/^Review/));
    expect(screen.getByRole('alert')).toHaveTextContent('Complete every section before you review');
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(step(/^Dates/)).toHaveAttribute('aria-current', 'step');
    expect(screen.getByRole('heading', { level: 2, name: 'Dates' })).toBeInTheDocument();
  });
});

describe('WizardCelebration', () => {
  it('celebrate: after a successful submit a dialog says what happens next; focus goes to Done; Escape closes it', async () => {
    const onSubmit = vi.fn();
    render(
      <Wizard onSubmit={onSubmit} celebrate initialValues={{ name: 'Sample' }}>
        <Wizard.Page label="Review and submit"><p>Check</p></Wizard.Page>
      </Wizard>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
    const dialog = await screen.findByRole('dialog', { name: 'Your raffle is ready to build' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('button', { name: 'Done' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('no celebration when onSubmit returns submission errors, or when celebrate is off', async () => {
    const { unmount } = render(
      <Wizard onSubmit={() => ({ name: 'Taken' })} celebrate><Wizard.Page label="Review and submit"><p>Check</p></Wizard.Page></Wizard>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    unmount();
    render(<Wizard onSubmit={vi.fn()}><Wizard.Page label="Review and submit"><p>Check</p></Wizard.Page></Wizard>);
    await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('takes its own words; Done calls onClose', async () => {
    const onClose = vi.fn();
    render(<WizardCelebration open onClose={onClose} title="Submitted" text="Thanks." actionLabel="Close" />);
    expect(screen.getByRole('dialog', { name: 'Submitted' })).toHaveAccessibleDescription('Thanks.');
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalled();
  });
});

// 2026-11-25: on the live builder, submitted setup forms lost their field values. Submit reset the form to the values it
// opened with, and autosave then saved those (empty) values over the brief. These tests keep that from coming back.
describe('Submit never wipes the form', () => {
  const fill = async () => {
    await userEvent.type(screen.getByLabelText('Raffle name'), 'Sample Lottery');
    await userEvent.click(step(/^Dates/));
    await userEvent.type(screen.getByLabelText('Draw date'), '2027-02-01');
    await userEvent.click(step(/^Prizes/));
    await userEvent.type(screen.getByLabelText('Prize'), 'Home');
    await userEvent.click(step(/^Review/));
  };
  const typed = { name: 'Sample Lottery', draw_at: '2027-02-01', prize: 'Home' };

  it('autosave never sends the starting (empty) values after a submit', async () => {
    const onSave = vi.fn();
    const onSubmit = vi.fn();
    render(<Brief onSave={onSave} onSubmit={onSubmit} start={{ name: '' }} />);
    await fill();
    const before = onSave.mock.calls.length;
    await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining(typed));
    for (const [{ values }] of onSave.mock.calls.slice(before)) expect(values).toEqual(expect.objectContaining(typed));
  });

  it('the form still holds what was submitted', async () => {
    render(<Brief start={{ name: '' }} />);
    await fill();
    await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
    await userEvent.click(step(/^Website/));
    expect(screen.getByLabelText('Raffle name')).toHaveValue('Sample Lottery');
  });

  it('keeps the values when onSubmit returns submission errors', async () => {
    const onSave = vi.fn();
    render(<Brief onSave={onSave} onSubmit={() => ({ name: 'Taken' })} start={{ name: '' }} />);
    await fill();
    const before = onSave.mock.calls.length;
    await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
    for (const [{ values }] of onSave.mock.calls.slice(before)) expect(values).toEqual(expect.objectContaining(typed));
    await userEvent.click(step(/^Website/));
    expect(screen.getByLabelText('Raffle name')).toHaveValue('Sample Lottery');
  });
});

// Autosave only ever sends what a person did. The form opening, a submit, or the brief loading late must never trigger a
// save, and data that loads late must never be lost (2026-11-26, after the 1.5.4 fix: "make sure it doesn't happen again").
describe('Autosave only saves what a person changed', () => {
  const Two = (p: Partial<WizardProps<Brief>>) => (
    <Wizard<Brief> onSubmit={vi.fn()} {...p}>
      <Wizard.Page label="Website"><Text name="name" label="Raffle name" /></Wizard.Page>
      <Wizard.Page label="Prizes"><Text name="prize" label="Prize" /></Wizard.Page>
    </Wizard>
  );
  const saved = { name: 'Sample Lottery', prize: 'Home', client: { name: 'Sample Foundation', province: 'BC' } };

  it('stays quiet when the form opens', () => {
    const onSave = vi.fn();
    render(<Two onSave={onSave} initialValues={saved} />);
    expect(onSave).not.toHaveBeenCalled();
  });

  it('stays quiet when moving between steps without a change', async () => {
    const onSave = vi.fn();
    render(<Two onSave={onSave} initialValues={saved} />);
    await userEvent.click(step(/^Prizes/));
    await userEvent.click(step(/^Website/));
    expect(onSave).not.toHaveBeenCalled();
  });

  it('a brief that loads after the form opens fills it without a save; the next keystroke saves all of it', async () => {
    const onSave = vi.fn();
    const { rerender } = render(<Two onSave={onSave} />);
    rerender(<Two onSave={onSave} initialValues={saved} />);
    expect(screen.getByLabelText('Raffle name')).toHaveValue('Sample Lottery');
    expect(onSave).not.toHaveBeenCalled();
    await userEvent.type(screen.getByLabelText('Raffle name'), '!');
    expect(onSave).toHaveBeenLastCalledWith(expect.objectContaining({ values: { ...saved, name: 'Sample Lottery!' } }));
  });

  it('a late brief never overwrites what a person already typed', async () => {
    const { rerender } = render(<Two initialValues={{}} />);
    await userEvent.type(screen.getByLabelText('Raffle name'), 'Typed');
    rerender(<Two initialValues={saved} />);
    expect(screen.getByLabelText('Raffle name')).toHaveValue('Typed');
    await userEvent.click(step(/^Prizes/));
    expect(screen.getByLabelText('Prize')).toHaveValue('Home');
  });

  it('the same values passed again as a new object change nothing', async () => {
    const onSave = vi.fn();
    const { rerender } = render(<Two onSave={onSave} initialValues={{ ...saved }} />);
    await userEvent.type(screen.getByLabelText('Raffle name'), '!');
    const calls = onSave.mock.calls.length;
    rerender(<Two onSave={onSave} initialValues={{ ...saved, client: { ...saved.client } }} />);
    expect(screen.getByLabelText('Raffle name')).toHaveValue('Sample Lottery!');
    expect(onSave).toHaveBeenCalledTimes(calls);
  });

  it('still saves every change a person makes, including changing a value back to how it opened', async () => {
    const onSave = vi.fn();
    render(<Two onSave={onSave} initialValues={saved} />);
    const box = screen.getByLabelText('Raffle name');
    await userEvent.type(box, '!');
    expect(onSave).toHaveBeenLastCalledWith(expect.objectContaining({ values: expect.objectContaining({ name: 'Sample Lottery!' }) }));
    await userEvent.type(box, '{Backspace}');
    expect(onSave).toHaveBeenLastCalledWith(expect.objectContaining({ values: expect.objectContaining({ name: 'Sample Lottery' }) }));
    await userEvent.clear(box);
    expect(onSave).toHaveBeenLastCalledWith(expect.objectContaining({ values: expect.not.objectContaining({ name: expect.anything() }) }));
  });

  it('a submit never triggers a save', async () => {
    const onSave = vi.fn();
    render(<Brief onSave={onSave} start={{ draw_at: '2027-02-01', prize: 'Home' }} />);
    await userEvent.click(step(/^Review/));
    const calls = onSave.mock.calls.length;
    await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(onSave).toHaveBeenCalledTimes(calls);
  });
});

describe('Wizard keeps what people typed', () => {
  it('a value survives leaving its step and coming back (react-final-form 7 would reset it to the initial value)', async () => {
    render(<Brief start={{ draw_at: '' }} />);
    await userEvent.click(step(/^Dates/));
    await userEvent.type(screen.getByLabelText('Draw date'), '2027-02-01');
    await userEvent.click(step(/^Website/));
    await userEvent.click(step(/^Dates/));
    expect(screen.getByLabelText('Draw date')).toHaveValue('2027-02-01');
  });
});

// Builder 1.5 (Miguel, 2026-11-17: "start from where the builder is at right now"): the live builder's frame, labels and
// behaviour as read on 2026-11-17 (platform/raffle-builder-1.5/ref/NOTES.md). v1 and v2 stay as they were.
describe('Wizard layout v1.5 (the live builder as it is today)', () => {
  const form = (container: HTMLElement) => container.querySelector('form')!;
  const done = { draw_at: '2027-02-01', prize: 'Home' };

  it('marks the form and the step bar with is-v15; v1 and v2 are untouched', () => {
    const { container, unmount } = render(<Brief layout="v1.5" />);
    expect(form(container)).toHaveClass('rnc-wizard', 'is-v15');
    expect(form(container)).not.toHaveClass('is-v2');
    expect(screen.getByRole('navigation', { name: 'Form steps' })).toHaveClass('is-v15');
    expect(container.querySelector('.rnc-wizard-card')).not.toBeNull();
    unmount();
    const v1 = render(<Brief />);
    expect(form(v1.container).className).toBe('rnc-wizard');
    expect(screen.getByRole('navigation', { name: 'Form steps' })).not.toHaveClass('is-v15');
    v1.unmount();
    const v2 = render(<Brief layout="v2" />);
    expect(form(v2.container)).toHaveClass('is-v2');
    expect(form(v2.container)).not.toHaveClass('is-v15');
  });

  it('renders the toolbar first, above the deadline and the card; v1 still ignores it', () => {
    const { container, unmount } = render(<Brief layout="v1.5" toolbar={() => <div data-testid="tb" />} notice={() => <p>Deadline</p>} />);
    expect(form(container).firstElementChild).toBe(screen.getByTestId('tb'));
    expect(form(container).children[1]).toHaveClass('rnc-wizard-notice');
    unmount();
    render(<Brief toolbar={() => <div data-testid="tb" />} />);
    expect(screen.queryByTestId('tb')).toBeNull();
  });

  it('uses the live builder’s words by default: Prev, Next, Review, "Saving....", "last saved …"', async () => {
    const { rerender, container } = render(<Brief layout="v1.5" lastSaved="just now" />);
    const save = () => container.querySelector('.rnc-wizard-save');
    expect(save()).toHaveTextContent(/^last saved just now$/);
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('button', { name: 'Prev' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('button', { name: 'Review' })).toBeInTheDocument();
    rerender(<Brief layout="v1.5" isSaving />);
    expect(save()).toHaveTextContent(/^Saving\.\.\.\.$/);
  });

  it('keeps v1’s Review: locked in the client view until every step is done; QA hides it and ends with Complete Form', async () => {
    const { unmount } = render(<Brief layout="v1.5" />);
    expect(step(/^Review/)).toHaveAttribute('aria-disabled', 'true');
    unmount();
    const onSubmit = vi.fn();
    render(<Brief layout="v1.5" isQaPage briefStatus={2} onSubmit={onSubmit} start={done} />);
    expect(steps().map((b) => b.textContent)).toEqual(['Website', 'Dates', 'Prizes']);
    await userEvent.click(step(/^Prizes/));
    await userEvent.click(screen.getByRole('button', { name: 'Complete Form' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('the client view finishes on Review with "Submit!", as the live builder does', async () => {
    render(<Brief layout="v1.5" start={done} />);
    await userEvent.click(step(/^Review/));
    expect(screen.getByRole('button', { name: 'Submit!' })).toBeEnabled();
  });

  it('locked (read-only) has no submit button, as in the live builder', async () => {
    render(<Brief layout="v1.5" disabledAll start={done} />);
    await userEvent.click(step(/^Review/));
    expect(screen.queryByRole('button', { name: /Submit|Complete Form/ })).toBeNull();
  });

  it('footer buttons carry their own classes, so the 1.5 look can style each one', async () => {
    const { container } = render(<Brief layout="v1.5" isQaPage briefStatus={2} start={done} />);
    expect(container.querySelector('.rnc-wizard-next')).not.toBeNull();
    await userEvent.click(step(/^Prizes/));
    expect(container.querySelector('.rnc-wizard-prev')).not.toBeNull();
    expect(container.querySelector('.rnc-wizard-complete')).not.toBeNull();
  });

  it('labels passed in still win over the 1.5 defaults', async () => {
    render(<Brief layout="v1.5" backLabel="Back" nextLabel="Continue" />);
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByRole('button', { name: 'Back' })).toBeInTheDocument();
  });
});

describe('WizardToolbar for 1.5', () => {
  it('leaves out the product when product and mark are null, and puts the status at the start', () => {
    const { container } = render(
      <WizardToolbar product={null} mark={null} back="#" statusAt="start" status={<span>Ready for QA</span>} actions={<button type="button">Enable Editing</button>} />,
    );
    expect(container.querySelector('.rnc-wizard-product')).toBeNull();
    const bar = screen.getByRole('banner');
    const order = [...bar.children].map((c) => c.className || c.tagName);
    expect(order.indexOf('rnc-wizard-status')).toBeLessThan(order.indexOf('rnc-wizard-grow'));
    expect(within(bar.querySelector('.rnc-wizard-status')!).getByText('Ready for QA')).toBeInTheDocument();
    expect(within(bar.querySelector('.rnc-wizard-tools')!).queryByText('Ready for QA')).toBeNull();
  });
});

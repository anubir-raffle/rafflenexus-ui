# Changelog

## 1.5.5 (2026-11-26)

**Autosave only saves what a person changed.** This follows the 1.5.4 fix and closes the other ways the `Wizard` could save values nobody typed.

- `onSave` no longer fires when the form opens, after a submit, or when moving between steps without a change. It fires when a person changes a value or the focus, as before.
- A brief that arrives after the form opened (the app was still loading it) now fills the form. Before, the Wizard ignored it: the fields showed empty, and the first keystroke autosaved a brief with every other field missing. Fields a person already changed keep what they typed. Passing the same values again as a new object changes nothing.
- The guard holds on react-final-form 7 and 6, which call `onChange` at different moments.
- `npm test` now also runs the form and wizard tests on react-final-form 6, final-form 4 and final-form-arrays 3 (`npm run test:compat`), so every release checks the oldest versions the package supports.
- Nothing to change in app code.

## 1.5.4 (2026-11-26)

**Fix: Submit no longer wipes the setup form.** After `onSubmit`, the `Wizard` reset the form to the values it opened with. Autosave (`onSave`) then saved those values over the submission, so submitted forms lost their field values. It also reset when `onSubmit` returned submission errors.

- A successful submit now keeps the submitted values (the form is marked unchanged). A failed submit leaves the form as it is.
- Regression tests: "Submit never wipes the form".
- Nothing to change in app code. If your app patched around this, the patch can stay or go.

## 1.5.3 (2026-11-19)

**Dashboard 1.5 lists:** All Setup Forms, Clients and Ticket Generator with Create Ticket, matched to the live dashboard (README, "Dashboard 1.5 lists").

- `look="1.5"` on `ReactTableComponent`, `StatusPill` and `StepTimeline` (new `deadlineAfter`, `deadlineText`). In 1.5 a step not reached says "Not set".
- `/dashboard`: `RowMenu`, `ToolbarMenu`, `ProvinceToggle`, `FilterPopover` (`anchorRef`), `FilterRow`, `FilterSwitch`, `FilterDates`, `TicketInfo`, `DateTimeCell`, `MutedId`, `ProvinceTiles`. Menus flip to stay inside the window and any scrolling box. `Tag tone="grey"` is now the Clients chip; province tags take the row's weight and line height.
- `/dashboard`: the raffle and client panels (`Flyout`, `FactList`, `ProgressRow`, `FlyoutSection`, `Notice`, `PersonRow`, `StateBadge`, `FlyoutTabs`, `FlyoutActions`, `FlyoutButton`) and the What's New page (`Changelog`).
- `/dashboard`: what the panels do, as live. `OwnerPicker` (the searchable owner list), `DashModal` (Extend Deadline, New Contact, and the full-screen Setup Form Review with `ReviewGrid`, `ReviewCard`, `ReviewFields` and `ReviewEmpty`), `EditCard` (inline edits with Cancel and Save) and `dashToastOptions` (the dark toast). `FlyoutButton` gains `variant="text"` and `dense`.
- `/dashboard`: the Ticket Generator as live v1.18.0. It has the start page (`TicketStart`), the editor frame and fields, the preview pane (Paper and Thermal, sample sale), and the saved ticket with its version history. `TicketInfo` gains `onOpen`. The ticket PDF and the thermal image stay the app's.
- `/dashboard`: Clients as live v1.18.0. `ProvinceToggle` gains `variant="soft"` and `toggles` (the Archived chip). `Tag` gains `short`, the code shown on phones. New `CellButton` (Unarchive).
- `UserMenu` shares its menu behaviour with the new menus (no visible change).
- The demo's `dashboard.html` has every sidebar page except Reveal, with working filters on Live Board, All Setup Forms and Clients. Raffles and clients open their panels; What's New opens the changelog. The collapsed sidebar shows the mark (`logoCollapsed`) with a thin expand bar.
- First release with `RncLook` and the dashboard parts (1.5.2 was never published).

## 1.5.2 (2026-11-19)

**Dashboard 1.5:** the live builder dashboard's frame, fields and Live Board, drawn by the package (README, "Dashboard 1.5"). It matches the dashboard as read on 2026-11-19, so the swap changes nothing people can see. Brand improvements ship after it.

- `RncLook` (`useRncLook`, `lookClass`, `RncLookName`): one switch for the 1.5 look. `look="1.5"` on `Sidebar`, `Button`, `Avatar` (with `color`), `FilterChip`, `FilterChipGroup`. Without it nothing changes.
- New entry point `@rafflenexuscanada/design-system/dashboard`: `DashboardTopBar`, `UserMenu`, `SidebarWhatsNew`, `DashboardToolbar`, `ToolbarButton`, `FormCard`, `Callout`, `Tag`, `BoardColumns`, `BoardColumn`, `BoardCard`, `progressColour`. No peer dependencies.
- `/inputs`: `RncInputsTheme look="dashboard"` (`rncInputsThemeDashboard`): the label above, a 2px #ccc outline with 8px corners, MUI's calendar icon, the error under a date-only field instead of in its label.
- The demo has the dashboard on its own page: `dashboard.html` (Live Board, Create Setup Form, Rules of Play).

## 1.5.1 (2026-11-18)

**Builder 1.5:** the live Raffle Builder, drawn by the package, so small improvements can ship as releases (README, "Builder 1.5"). Release 1 matches the live builder as read on 2026-11-17/18. The package version follows the Builder from here (Miguel): 1.5.x for Builder 1.5.

- `Wizard` `layout="v1.5"` (`WizardLayout` type): the live card, header, step strip, deadline and footer, with the live words (`Prev`, `Review`, `Submit!`, `Complete Form`, "Saving....", "last saved …"). Review works as in v1. The toolbar renders in v1.5 too; under 900px the QA bar sits in the page's flow so it no longer covers the raffle's name on phones. New props for every layout: `savingLabel`, `lastSavedLabel`. Footer buttons carry `rnc-wizard-prev/-next/-review/-complete/-submit`.
- `WizardToolbar`: `statusAt="start"` puts the status after the back arrow; no product span when `product` and `mark` are null.
- `/inputs`: `RncInputsTheme look="1.5"` (`rncInputsTheme15`, `useInputsLook`, `InputsLook`): floating labels, the info icon inside the field (tooltips can carry an example image), grey locked fields that copy on click with "Copied!" and no Copy button, grey semibold prefixes and a bold value in `InputMasked`, `BriefToolTip` as a small grey icon. The default look is unchanged.
- `/alerts`: `configureSweetAlert({ look: '1.5' })`: the live SweetAlert look (icon, title and close on one line, OK as blue text).
- The demo's `builder.html` picks Builder 1.5 or 2.0; Builder 1.5 has client and QA views with the live builder's tooltips, date pickers, licences and prizes.

## 0.8.0 (2026-11-02)

- Synced with the design system: figures in DM Sans, no dotted rule under jackpots. Updated: tokens, component styles.

## Unreleased

- **Figures are DM Sans, not DM Mono** (Mark: monospaced figures read as "AI"). New token `--font-figure` (`tokens.font.figure`): DM Sans with the comma and full stop from Libre Franklin, because DM Sans's comma hooks under the next digit in big figures. `fonts.css` loads a 984-byte Libre Franklin subset (`LibreFranklin-Punctuation.woff2`, only for "," and ".") and no longer loads DM Mono; the DM Mono files are gone from `fonts/`. Every component that used `--font-mono` uses `--font-figure`. **`--font-mono` stays as an alias of `--font-figure`** (and `tokens.font.mono` equals `tokens.font.figure`), so app code that reads it keeps working; move to `--font-figure`. DM Sans has no tabular figures, so columns of numbers no longer line up digit for digit; right-aligned columns still line up at the right edge.
- `JackpotFigure`: no dotted perforation rule under the figure (Miguel); `perforation` is ignored. Tracking relaxed to -0.01em with a little air around each comma (the old pulled-in comma collided in DM Sans). While it counts up from `from`, the number holds today's width, so nothing around it moves.
- The demo has the Raffle Builder on its own page too: `builder.html` (the setup form and its live site preview, full width).
- The demo's social media takes more links ("Add a social link"): TikTok, Threads, Bluesky or Pinterest by account name, or any other site by name and https:// address. They join the site's footer.
- `UploadTile`: an image is its own Replace button ("Replace" fades in over it on hover and focus; shown faintly on touch screens); no separate Replace button. Videos and files keep theirs.
- `UploadTile` `preview="md"`: the picture at 4:3, up to 320 px wide. The demo's cause photo uses it (Miguel: "the thumbnail is too big").
- The demo's sponsors are optional: a blank sponsor is skipped, a started one needs a logo and a name.
- The demo's Rules of play shows the standard rules as the site will (the platform's wording, filled from the form: province, age, licences and packs with their pools, 50/50, early draws, dates, location, winners page, contacts, regulator). "Edit the rules" opens them in the rich text editor with tokens in braces ({draw date}, {licences and packs}…), so edited rules still follow the form; "Go back to the standard rules" undoes the edit. An uploaded PDF still replaces both.

## 0.7.4 (2026-10-16)

- `AnimatedList` / `SortableList`: items only slide when the list itself changes (a move, an add, a removal, a drop). A row opening above them, or a field growing, no longer sets off a slide, so expanding an `ExpandableRow` inside a list stays steady.
- `TextField` takes `prefix` and `suffix` (e.g. "%"): shown inside the field, hidden from screen readers; a click on them focuses the field.
- `UploadTile`: Remove is a quiet trash icon in the tile's bottom-right corner (red on hover), not a red button.
- `WizardSitePreview` prize cards take `label` (a caption above the value), `note` (a line under the title) and `sponsors` (several; one shows logo and name, several show logos).
- `ExpandableRow` inside another open `ExpandableRow` keeps its own open or closed state (the open rules were reaching nested rows).
- `WizardSection` takes `action`: a control at the top right of its heading (the demo's "Unlimited tickets" switch for each licence).
- The demo's prizes take one 50/50 prize ("Add a 50/50 prize") with the winner's share of the pot (50% by default). "Show as" sets what the site shows: the Jackpot ("Jackpot Amount", "Winner takes half") or the Guaranteed Payout (what the winner takes home). Prizes take several sponsors, in a collapsible "Prize sponsors" block. A 50/50 can split the pot between several winners: the share field reads "Split Pot", each winner takes a percent of the pot (together under 100%; "3 winners share half"), up to six to a row and then the row slides. The 50/50's default title is "50% of the 50/50 jackpot!", following its share or a split pot's total. The preview starts hidden. Removing a licence is a trash icon. The slideshow takes at most 10 slides. Each prize can have its own draw date (not an early draw; empty means the main draw), shown on the dates timeline. Early draws have a name, a cut-off date and a draw time (no prize field); their prizes are early bird prizes ("Add an early bird prize", only once there's an early draw), each linked to an early draw and shown as "Early Bird: $5,000 cash" on the timeline with its cut-off. "Add a sponsor" (on each tier, and without tiers) adds a sponsor with an empty logo slot to fill; a logo dropped on a tier or the list adds one with it. Sponsors sit two to a row, and every sponsor needs a logo.
- The demo's prizes and ticket packs open and close on their own (opening one no longer folds another away), the prize photo shows as a thumbnail, sponsor logos without tiers sit two to a row, and each ticket pack has Price, Tickets quantity and Tickets in the pool (required unless unlimited; whole packs), with no name to type: its name comes from its tickets and price ("3 tickets for $60"). A licence's "Unlimited tickets" switch sets every pack's pool to Unlimited, and an optional "Maximum tickets overall" caps the licence either way (some licences are unlimited per pack with an overall maximum); the packs' pools can't add up to more.

## 0.7.3 (2026-10-16)

- Wizard V2: **Hide preview / Show preview** beside the step's title gives the form the full width; the preview stays mounted (it keeps Desktop or Mobile) and stays hidden across steps. Props `previewToggle`, `defaultPreviewHidden`, `previewHidden` / `onPreviewHiddenChange`, `hidePreviewLabel`, `showPreviewLabel`.
- Wizard V2: the live preview no longer animates when the step changes. The step's title, then each section, slides in from the left one after another (Back and Next alike).
- `WizardCelebration` (in `/wizard`) and Wizard `celebrate`: after a successful submit, confetti in the brand's colours, a card that springs in with a check drawing itself, "Your raffle is ready to build" and what happens next. A modal dialog (focus on Done, Escape closes). Fades only under reduced motion. Off by default; skipped when `onSubmit` returns submission errors.
- `WizardSitePreview`: prizes are cards (photo, or a gift icon on the site colour; value; title; sponsor), up to three across; `prizes[].image`. On a phone the header is the logo and a menu button, and a presenting sponsor sits in a pill under it.
- Wizard: `reviewUnlocked`, for testing: Review opens before every step is complete; Submit stays disabled until it is. The demo has "Open Review early (testing)".
- `WizardSitePreview`: `causeMedia` (a photo or video beside Where the money goes), `sponsor` (presenting sponsor beside the logo), `sponsors` (logos only, in tiers or one list), prize `sponsor` ("Sponsored by"), `socials` in the footer. Types `WizardCauseMedia`, `WizardSiteSponsor`, `WizardSiteSocial`.
- `WizardSitePreview` on a phone: the licence badge no longer stretches tall with empty space (a column flex-basis set its height), and sponsor logos sit two across (one for the top tier, three for the smallest).
- Wizard V2: the current step's circle keeps its own colours (green check, red cross); the white card alone marks the current step.
- Wizard V2: the rail's white card follows the current step again. It measured the step against its own list item (positioned for the connecting line), so it stayed on the first step whatever Next or Back did.
- `WizardSitePreview` on a phone: the header no longer pushes Order tickets off the edge with a presenting sponsor; the sponsor stacks its wording over a smaller logo and the header wraps if it must.
- `WizardSitePreview`: "Thank you to our sponsors" is centred: the heading, tier names and logos (on phones too).
- `WizardReview` is one list, a row per section (state, summary, what's missing, Edit), instead of a grid of cards.
- `UploadTile`: the Remove button's trash icon is red and button-sized (the empty tile's big blue picture icon rule caught it). `preview="lg"` shows the picture or video at the tile's full width, 4:3. Beside a field that isn't another tile, the tile no longer shares grid rows with it (that left a gap under its label).
- `UploadTile`: `kind` (`image`, `video`, `file`) and `fileName`; videos and documents come back as object URLs and preview as a playing video or a document icon with the file's name.
- `AnimatedList` / `SortableList`: moves no longer jump. Re-renders during a slide (the announcement, the form, autosave) were read as new moves, so rows snapped to the far side and slid back; the slide was also cut short by transitions ending inside the row. A Move button keeps focus on its row.
- The demo's builder: cause photo or video, social media accounts, a prize sponsor on each prize, a Sponsors step (tiers, alt text, a presenting sponsor), and Rules of play for every province (the standard rules unless a PDF is uploaded). Raffle name drops its "5 to 80 characters" hint. "Sharing image" is now "Social share image". Every image upload suggests a size (slides 1300 × 1000, cause photo 1600 × 1200, social share image 1200 × 630, logos at least 600 px wide, sponsor logos at least 400 px wide), and the cause photo and social share image refuse ones too small to look sharp. The sample brief is filled in with dummy content (logo, share image, cause photo, every slide's alt text, the draw date, all five social accounts, sponsors in tiers), so every step starts complete. Social media accounts are a list, one per row. The cause photo shows large in its tile. The prize sponsor puts name and description beside the logo. In tiers, the Sponsors step groups each tier: its name, its logos in order (each can move to another tier) and its own upload; tiers reorder, and a removed tier's logos join the one above. The presenting sponsor has its own logo, name and free wording ("Presented by", "Brought to you by"). Sponsor logos and slides are replaced by clicking them ("Replace" fades in on hover and focus; a slide still has to be at least 650 × 500), and their rows use two lines so they fit beside the preview. Each prize takes an optional photo. Each licence sets a maximum number of tickets or Unlimited (at least the biggest pack). Character limits are sized to where the text lands on the site (heading 60, subheading 100, cause 800, pack name 24, prize title 50, sponsor names 60…), so long text can't break the layout.

## 0.7.2 (2026-10-15)

- Synced with the design system. Updated: component styles.

## 0.7.1 (2026-10-16)

- Tables scroll sideways on narrow screens instead of squeezing or cutting off columns: `Table` and `/tables` `ReactTableComponent` keep their columns at full width, a mouse can drag them (touch swipes), and the edge with more columns shades. The same drag is used by the wizard's step bar.
- `LicenceBadge` (main entry): the official licence mark client raffle sites show (the standard template's badge), in RNC colours: the seal, "Licensed in <province>", the licence number with the province's label, the regulator and security facts behind "Licence and security details", and "Verified by Raffle Nexus Canada". `variant="compact"` is one line for the pack chooser; `licences` lists several. `LICENCE_PROVINCES` holds each province's wording. The wizard's site preview uses it: `badge={{ province: 'BC', number: '000000' }}` (the older `{ regulator, licence }` shape still shows a VerifiedBadge).
- `DomainField`: one hint for both choices, so it stays put when the choice changes (`rnHint` / `ownHint` if they must differ).
- The demo's builder checks what a brief has to get right: no past dates (past days greyed out), sales close after they open, the draw after sales close, early draws while sales are open, a real support email, licence numbers as on the licence and not entered twice, prices and prize values above $0, whole ticket counts, no two packs of the same size in a licence.
- `BrandColours`: more room. One colour per row with swatch, name and hex side by side in narrower spaces (the V2 form, phones), and roomy cards with a full-width swatch in wide ones.

## 0.7.0 (2026-10-16)

The Raffle Builder's setup form wizard, plus the 0.6.x fixes.

- New entry point `@rafflenexuscanada/design-system/wizard`: `Wizard` and `Wizard.Page` on react-final-form with the app's props and behaviour (per-step validation, step bar with complete / not complete / Review, Review locked until every step is valid, Next that never blocks, autosave through `onSave`, QA mode with Complete form, read-only with no submit), and new optional `label`, `review`, `mutators`, `header`, `notice`, label overrides, `onReviewBlocked` and `isSubmitBlocked`. Parts: `WizardHeader`, `WizardDeadline`, `WizardSection`, `WizardSteps`. Older tools find it too (a `wizard/` folder and `typesVersions`). The design system's `Wizard` card.
- `layout="v2"`: the Raffle Builder layout of RNC V2.1 (top bar, rail with progress, step summaries and QA checks, step title and intro, sections on panels, a live site preview beside Website, sticky footer). Fluid, with container queries. New props `toolbar`, `aside`, `preview`, `railLabel`; pages add `summary` and `description`; parts `WizardToolbar`, `WizardPreview`, `WizardSitePreview`.
- Builder parts in the main entry: `AnimatedList` (added items grow in, removed ones fold away, the rest glide), `SortableList` (drag by a grip or Move earlier / later, announced, Escape cancels), `ExpandableRow`, `UploadTile` (choose or drop, size checks in words, Replace and Remove); and `WizardReview` in `/wizard`.
- Wizard motion: step content slides in by direction with sections following, the V2 rail's card glides to the current step, step circles pop when a step completes or Review unlocks, the save status fades. All off under reduced motion.
- The Wizard keeps fields registered across steps, so react-final-form 7 no longer resets a remounted field to its initial value.
- Live preview of the real site: `WizardPreview` lays the site out at 1280 or 390 wide and scales it to fit, with a Desktop / Mobile switch (`device`, `defaultDevice`, `onDeviceChange`, `devices`); `WizardSitePreview` draws the standard raffle site (header, hero with slides, Choose a pack, Important dates, Prizes, Where the money goes, footer) for either device, with new props `logo`, `slides`, `packs`, `dates`, `prizes`, `licence`. `usePreviewDevice` for your own preview.
- Step bar on phones: fades and arrows where there are more steps, mouse drag, the current step centred.
- `BrandColours` (main entry): primary, secondary and accent picked from the logo (`pickBrandColours`, `extractBrandColours`), each adjustable with a picker or hex value, with readable text shown (`readableOn`, `contrastRatio`). `WizardSitePreview` takes `secondary` and a `badge` (the licensed-raffle VerifiedBadge above the footer); the preview's note says the live site may look a little different.
- Phones: sortable rows keep their handles on one line with the field underneath; expandable rows let the title wrap with its value under it and move their buttons to a line of their own when tight; a field's count moves under a long error. The preview no longer puts the first slide, cropped, behind the hero (`background` takes the client's own hero image).
- Invalid fields show one outline: the web address no longer draws a second red border inside its frame, and a field being typed in shows only the focus ring (the red border returns on leaving it; the message stays).
- V2 panels: the title and intro sit on a tinted band, ruled off from the fields, with more room below it. V1 is up to 64rem wide, centred.
- New fields in the main entry: `RichTextArea` (bold, italic, lists; clean HTML; `RichText`, `sanitizeRichText`, `richTextLength`, `richTextToPlain`), `DomainField` (Raffle Nexus address or own domain, `rn` / `own`, `domainUrl`; up to 36rem wide; a 63 / 253 character limit with a count), `SegmentedControl`, `CopyButton` and `copyText`.
- `maxLength` with a characters-left count on `TextField`, `TextArea`, `RichTextArea` and `/inputs` `TextInput` and `TextArea` (`showCount={false}` hides it).
- `review` on `TextField`, `TextArea`, `RichTextArea` and `DomainField`: read-only with a Copy button inside. `/inputs` fields in review mode (and a disabled `DatePicker`) get the Copy button too; `/inputs` `TextArea` takes `disabledAll`.
- Upload tiles side by side line up (label, hint, tile and message share rows). List animations measure inside each list, so nested lists stay still. The dropdown button no longer lifts on click and its menu fades in; the `/inputs` dropdown list fades in too.
- `final-form-arrays` (3 or 4) is an optional peer dependency, needed only for `/wizard`.
- Icons: added `check`, `dots-six-vertical`, `trash`, `arrow-up`, `arrow-down`, `image`, `text-b`, `text-italic`, `list-numbers` and `monitor` (66).
- Includes the design-system syncs 0.6.5 to 0.6.13 (the Wizard's styles), which weren't published on their own.

## 0.6.5 (2026-10-15)

- Synced with the design system. Updated: icons, component styles.

## 0.6.4 (2026-10-15)

- Fixed: headings and text inside a stage band (`rnc-stage`) now stay white in apps that set their own colour on `h1`–`h6` or `p` (they used to inherit the colour, which an app rule beats). Component rules inside a band still set their own colours.
- Icons: added `magnifying-glass`, `lock-simple`, `calendar-plus`, `book-open-text`, `clipboard-text`, `monitor-play`, `heartbeat`, `paw-print`, `palette`, `car`, `airplane-tilt`, `bank`, `calculator`, `download-simple`, `share-network`, `squares-four` and `list-bullets` (56 in all), so every action has an icon that means it. The design system's Assets › Icons lists what each one is for.
- Demo and README: the sample Raffle Builder menu uses `clipboard-text` for setup forms, `book-open-text` for rules of play and `monitor-play` for Reveal; downloads use `download-simple`.
- Includes 0.6.1–0.6.3 (the same syncs, in steps), which weren't published on their own.

## 0.6.0 (2026-10-14)

The third Raffle Builder handoff: status pills, filter chips and the step timeline.

- New `StatusPill`: where a record stands, in a word. Tones `neutral`, `progress`, `review`, `success` and `error`; an optional icon or dot; a figure in the mono face (`value="44%"`); sizes `md` 28px and `sm` 24px. The `StatusPill` card.
- New `FilterChip` and `FilterChipGroup`: the filters in force, each removable (named "Remove filter: Status: In progress"), then "Clear all". After a removal, focus moves to the next chip, or to `returnFocusRef` when none are left, and the removal is announced. A chip without `onRemove` is fixed (grey, no ×). The `FilterChips` card.
- New `StepTimeline` and `StepTimelineLabels`: a record's steps on one line with dates under them (done, late, up next, not set), states worked out from the dates unless passed; step names once in a table header on the same tracks. An ordered list; each step reads in full to screen readers. The `StepTimeline` card.
- Includes 0.5.1 (synced styles), which wasn't published on its own.

## 0.5.1 (2026-10-14)

- Synced with the design system. Updated: component styles.

## 0.5.0 (2026-10-09)

The second Raffle Builder handoff (Table, Avatar, Button, Sidebar), plus the MUI Switch.

- New entry point `@rafflenexuscanada/design-system/tables`: `ReactTableComponent`, a drop-in for the Raffle Builder's react-table v6 wrapper (same props, v6 column definitions with dotted accessors, `getTrProps`, infinite scroll at 60% with a 150ms settle, fixed header, `-striped` / `-highlight` / `h-100`), built on TanStack Table. Also the default export. Older tools find it too (a `tables/` folder and `typesVersions`). The `ScrollTable` card.
- `Button` grew into the full component: variants `ghost`, `link`, `danger`, `danger-ghost` (plus `primary`, `secondary`, `stage`, `stage-ghost`), `size` (`sm`, `md`, `lg`), `startIcon` / `endIcon`, `iconOnly`, `loading` / `loadingText` (spinner in the icon slot, clicks ignored, focus kept, width held), `fullWidth`, `as`, `target` / `rel`, and a forwarded `ref`. A disabled or loading link drops its `href`. Existing props work as before.
- New `Avatar` and `AvatarGroup` (MUI-style `alt`, `src`, `srcSet`, `variant`, `children`; sizes `xs`–`xl` or pixels; optional `name` and `subtitle`; initials on a colour fixed to the name; a person icon; the `Avatar` card).
- `Sidebar` additions: a collapse button (`onCollapsedChange`, `showCollapseToggle`), `primaryAction`, `footer` as a function of `{ collapsed }`, items with `description`, `external` and `target`, a phone drawer below 980px (`mobileOpen`, `onMobileOpenChange`, `mobileBreakpoint`), tooltips for collapsed items on hover and keyboard focus (replacing the native `title`), and a dot for badges when collapsed. Existing props work as before.
- `Switch` in `/inputs`: MUI's Switch with the same props, in the design system's look.
- Fixed: `InputMasked`'s hidden measuring element could widen the page on phones (sideways scrolling); it's now zero-sized.
- `npm run preview` always restarts its server, so it never shows another checkout's build.
- Icons: added `user`, `plus`, `upload-simple`, `arrow-square-out`, `caret-left` and `caret-right` (39 in all).
- Includes 0.4.1 (synced styles), which wasn't published on its own.

## 0.4.1 (2026-10-09)

- Synced with the design system. Updated: icons, component styles.

## 0.4.0 (2026-10-08)

- New entry point `@rafflenexuscanada/design-system/alerts`: the Raffle Builder's `SweetAlert` helper (SweetAlert2) with its existing API, in the design system's look (the `AlertBox` card). `SweetAlert.confirm`, `.delete`, `.success`, `.error`, `.info`, `.custom`, `.loading`, `.close`, `.update`, `isSweetAlertOpen()`, the "Don't show this again" checkbox, and `AlertBox` as another name. The app passes its `saveUserSettings` and `pushEscapeLayer` once with `configureSweetAlert`. Older tools find `/alerts` too (an `alerts/` folder and `typesVersions`).
- `sweetalert2` and `sweetalert2-react-content` are optional peer dependencies, needed only for `/alerts`.
- Styles from the design system's new `AlertBox` card, including `rnc-btn-danger` (delete confirmations only). Icons: added `warning`, `check-circle` and `x-circle`.
- Also contains 0.3.3, which was prepared but not published: `InputMasked`'s layout holds against `!important` app-wide CSS (field padding, input background, prefix/suffix spacing and font), and the gap after a prefix is 4px (a suffix keeps 8px).
- 14 new unit tests (97 in all) and smoke tests for the `/alerts` build.

## 0.3.3 (2026-10-08, not published; part of 0.4.0)

- `InputMasked` holds its layout even against `!important` app-wide CSS. In the Raffle Builder, the prefix still sat flush against the field's edge after 0.3.2, so the field padding, the input's transparent background and the prefix/suffix spacing and font are now `!important` as well as high-specificity (tested against `!important` rules that zero the padding, paint the input white and bold the affixes).
- Tighter after the prefix: 4px between "https://" and the value (was 8px), so the URL reads as one. The suffix keeps 8px. Same in the design system's `BriefFormInputs` card.

## 0.3.2 (2026-10-08)

- `InputMasked` holds its look inside apps with their own global CSS. Reported in the Raffle Builder: the prefix sat flush against the field's edge, the prefix and suffix turned bold grey, and a disabled or review-mode field showed the value as a white box (an app-wide `input:disabled` background). The prefix and suffix are now plain text (not MUI's `<p>`), and the field's padding, input background and affix styles use selectors that outrank one-class app rules.
- More space between the value and its prefix or suffix: 8px (was 6px). Same in the design system's `BriefFormInputs` card.

## 0.3.1 (2026-10-08)

- `@rafflenexuscanada/design-system/inputs` now resolves in tools that ignore package.json `exports` (webpack 4, Create React App 4, older Jest, TypeScript with `"moduleResolution": "node"`), through an `inputs/` folder and `typesVersions`. In 0.3.0 those reported "Cannot find module '@rafflenexuscanada/design-system/inputs'".
- More room around icons and affixes in the inputs: show-password and calendar buttons sit 16px from the field's edge (was about 6–10px), and prefixes and suffixes ("https://", "%") sit 6px from the value (was 2px). Same in the design system's `BriefFormInputs` card.
- README: a pointer to `/inputs` at the top of the component list, for anyone looking for `TextInput` in the main entry.

## 0.3.0 (2026-10-08)

- New entry point `@rafflenexuscanada/design-system/inputs`: the Raffle Builder's form inputs rebuilt from the app's `src/js/shared/` files with the same props and defaults: `TextInput` (text, password, number, dropdown), `DropdownInput`, `InputMasked`, `DatePicker`, `MaskedInput`, `TextArea`, `FinalFormError`, `BriefToolTip` (`TooltipBriefForm`) and `DebouncingValidatingField`, plus `copyToClipboard`, `DATEFORMAT_RAFFLE_NEXUS` and the MUI theme `rncInputsTheme`. MUI fields for react-final-form in the design system's look, with review mode (`disabledAll`: click to copy, "Copied!" toast). See the README for the differences from the app's files and the points to confirm.
- MUI, Emotion, MUI X Date Pickers, moment, react-final-form, final-form, react-hot-toast and @react-input/mask are optional peer dependencies, needed only for `/inputs`. The main entry is unchanged and MUI-free.
- Styles from the design system's new `BriefFormInputs` card: label row with an info button, tooltip panel, prefix/suffix fields, combobox list and review mode.
- Icons: added `info`, `eye`, `eye-slash` and `copy`.
- 31 new unit tests (82 in all) and smoke tests for the `/inputs` CommonJS build.

## 0.2.0 (2026-10-07)

- New form elements: `TextField`, `TextArea`, `Select`, `Checkbox`, `RadioGroup`, `Switch` and `ErrorSummary`, with labels, hints and errors tied to each field.
- New `Dropdown`: a menu button for actions or links, fully keyboard-operable.
- New `Sidebar`: logo on top, one icon per menu item, headed groups, collapsible, router-link friendly.
- New `Offcanvas`: a modal panel that slides in from any edge, with focus kept inside and returned on close.
- New `Table`: TanStack Table (react-table) behaviour with `columns` and `data` props: sorting, search, row selection and pages. `createColumnHelper` and `ColumnDef` are re-exported.
- Icons: added `x` (close) and `list` (menu).
- Unit tests (Vitest + Testing Library) for every component's behaviour; `npm test` runs them before every release.
- Released automatically from GitHub (anubir-raffle/rafflenexus-ui) with npm Trusted Publishing and provenance; the npm page links to the repository.
- `ErrorSummary` focuses the field safely where `scrollIntoView` isn't available.

(0.1.1 was prepared but never published; its changes are part of 0.2.0.)

## 0.1.0 (2026-10-07)

First release, from the RNC V2.1 design system ("Canada's raffle leader").

- Tokens: Flagship Navy colours, spacing, radii, shadows and font stacks as CSS variables, JavaScript and JSON; type-style classes.
- Components: Button, TicketButton, JackpotFigure, JackpotTile, Odometer, ProofStat, LedgerLine, VerifiedBadge, FlagshipRoster, LeaderHero, RaffleBrand, PoweredBy, NodeGraphic, Icon.
- Self-hosted fonts (Newsreader, DM Sans, DM Mono) in `fonts.css`.
- Demo page (`npm run dev`) and smoke tests (`npm test`).

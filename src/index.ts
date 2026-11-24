// @rafflenexuscanada/design-system
// Import the styles once in your app:  import '@rafflenexuscanada/design-system/styles.css';
// and the fonts if you self-host them: import '@rafflenexuscanada/design-system/fonts.css';

export { Button, type ButtonProps, type ButtonVariant, type ButtonSize } from './components/Button';
export { Icon, type IconProps } from './components/Icon';
export { VerifiedBadge, type VerifiedBadgeProps } from './components/VerifiedBadge';
export { LicenceBadge, LicenceSeal, LICENCE_PROVINCES, type LicenceBadgeProps, type LicenceProvince } from './components/LicenceBadge';
export { LedgerLine, type LedgerLineProps, type LedgerItem } from './components/LedgerLine';
export { ProofStat, type ProofStatProps } from './components/ProofStat';
export { JackpotFigure, type JackpotFigureProps } from './components/JackpotFigure';
export { JackpotTile, type JackpotTileProps } from './components/JackpotTile';
export { FlagshipRoster, type FlagshipRosterProps, type RosterGroup } from './components/FlagshipRoster';
export { PoweredBy, type PoweredByProps } from './components/PoweredBy';
export { LeaderHero, type LeaderHeroProps, type HeroAction } from './components/LeaderHero';
export { RaffleBrand, type RaffleBrandProps, type BrandMark } from './components/RaffleBrand';
export { NodeGraphic, type NodeGraphicProps } from './components/NodeGraphic';
export { Odometer, type OdometerProps } from './components/Odometer';
export { TicketButton, type TicketButtonProps, type TicketButtonColors } from './components/TicketButton';

// Forms and menus
export { TextField, TextArea, type TextFieldProps, type TextAreaProps } from './components/TextField';
export { Select, type SelectProps, type SelectOption } from './components/Select';
export { Checkbox, RadioGroup, Switch, type CheckboxProps, type RadioGroupProps, type RadioOption, type SwitchProps } from './components/Choices';
export { ErrorSummary, type ErrorSummaryProps, type ErrorSummaryItem } from './components/ErrorSummary';
export { Dropdown, type DropdownProps, type DropdownItem } from './components/Dropdown';
export { CopyButton, copyText, type CopyButtonProps, type FieldBaseProps } from './components/Field';
export { RichTextArea, RichText, sanitizeRichText, richTextLength, richTextToPlain, type RichTextAreaProps, type RichTextProps } from './components/RichTextArea';
export { DomainField, domainUrl, type DomainFieldProps, type DomainType } from './components/DomainField';
export { BrandColours, pickBrandColours, extractBrandColours, contrastRatio, readableOn, type BrandColoursProps, type BrandColourSet } from './components/BrandColours';
export { SegmentedControl, type SegmentedControlProps, type SegmentedOption } from './components/Segmented';

// App layout and data
export { Sidebar, type SidebarProps, type SidebarItem, type SidebarSection, type SidebarAction } from './components/Sidebar';
export { Offcanvas, type OffcanvasProps } from './components/Offcanvas';
export { Table, type TableProps, type TableColumnMeta } from './components/Table';
export { AnimatedList, SortableList, type AnimatedListProps, type SortableListProps, type SortableItemTools } from './components/AnimatedList';
export { ExpandableRow, type ExpandableRowProps } from './components/ExpandableRow';
export { UploadTile, type UploadTileProps } from './components/UploadTile';
export { Avatar, AvatarGroup, avatarInitials, avatarColour, AVATAR_SIZES, type AvatarProps, type AvatarGroupProps, type AvatarSize } from './components/Avatar';
export { StatusPill, type StatusPillProps, type StatusTone } from './components/StatusPill';
export { FilterChip, FilterChipGroup, type FilterChipProps, type FilterChipGroupProps } from './components/FilterChip';
export {
  StepTimeline, StepTimelineLabels, stepStates, type StepTimelineProps, type StepTimelineLabelsProps, type TimelineStep, type StepState,
} from './components/StepTimeline';
// TanStack Table helpers, re-exported so column definitions type-check without a second import.
export { createColumnHelper, type ColumnDef, type SortingState, type Row } from '@tanstack/react-table';

export { tokens, type ColorToken } from './generated/tokens';
export { ICONS, ICON_NAMES, type IconName } from './generated/icons';
export { NODES, NODE_NAMES, type NodeName } from './generated/nodes';
export { useReducedMotion } from './utils';
export { RncLook, useRncLook, lookClass, type RncLookName } from './look';

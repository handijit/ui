/**
 * @handijitcom/ui — açık genel API. Dışa verilen her ad bir SÖZLEŞMEDİR: bir sonraki büyük sürüme
 * kadar kaldırılmaz ve davranışı sessizce değişmez.
 */

// --- Theme -------------------------------------------------------------
export { default as UiProvider } from './theme/UiProvider';
export { default as UiThemeScript } from './theme/UiThemeScript';
export { useUi } from './theme/context';
/*
 * The theme contract belongs to `@handijitcom/ui/design`; these four are re-exported unchanged so an
 * application that only talks to the component library does not need a second import line, and so
 * the boot script and its CSP hash can never drift from the design package's copy.
 */
export {
  THEME_ATTRIBUTE,
  THEME_BOOT_SCRIPT,
  THEME_BOOT_SCRIPT_HASH,
  THEME_STORAGE_KEY,
} from '@handijitcom/ui/design';
/*
 * Sayfa düzeyinde `Escape` dinleyen kod (sohbetin "akışı durdur" kısayolu)
 * `event.defaultPrevented || hasOpenSurface()` sorar; yığının kendisi (`pushModal` / `isTopModal`)
 * iç API olarak kalır.
 */
export { hasOpenSurface } from './helpers/focus.helper';

// --- Kancalar ---------------------------------------------------------
export { default as useAnnounce } from './hooks/useAnnounce';
export { default as useUiTheme } from './hooks/useUiTheme';
export { default as useUiTokens } from './hooks/useUiTokens';
export { default as useStickToBottom } from './hooks/useStickToBottom';
export {
  default as useListboxNavigation,
  type ListboxNavigation,
} from './hooks/useListboxNavigation';
export { default as usePositioning } from './hooks/usePositioning';
export { default as useVirtualList } from './hooks/useVirtualList';
/*
 * Ikisi de MODUL DUZEYINDE sayac tutuyor (`lockCount`/`previous`, `openCount`/`frame`): tuketici
 * bunlari kendi bileseninde cagirdiginda kutuphanenin…
 * ⚠ `useScrollLock` ve `useSheetViewport` PUBLIC DEGIL.
 */

// --- Enum ve tipler ---------------------------------------------------
export { default as UIVariant } from './enums/ui-variant.enum';
export { default as UISize } from './enums/ui-size.enum';
export type { CommonElementProps } from './types/common-element-props.type';
export type { UiLinkComponent, UiLinkExtraProps, UiLinkProps } from './types/link.type';

// --- Sabitler ---------------------------------------------------------
export {
  ABOVE_MOBILE_MEDIA_QUERY,
  ABOVE_TABLET_MEDIA_QUERY,
  MOBILE_BREAKPOINT,
  SHEET_MEDIA_QUERY,
  TABLET_BREAKPOINT,
  TABLET_PORTRAIT_BREAKPOINT,
} from './constants/breakpoint.constants';

// --- Yardımcılar ------------------------------------------------------
export { matchesSearch, normalizeSearchTerm } from './helpers/text.helper';
/* 3.25: the one set of display formats (TASARIM §9). */
export {
  EMPTY_VALUE,
  formatDate,
  formatDateTime,
  formatIban,
  formatMoney,
  type FormatMoneyOptions,
  formatNumber,
  formatPercent,
  formatPhone,
  formatPlate,
} from './helpers/format.helper';
/*
 * ⚠ `preventAutoKeyboard` / `isKeyboardOpeningElement` PUBLIC DEGIL: uc kip yuzeyinin (`Modal`,
 * `Drawer`, `BottomSheet`) ic ayrintisi.
 */

// --- Eylem ------------------------------------------------------------
export { default as Button } from './components/Button';
export { default as IconButton, type IconButtonVariant } from './components/IconButton';
export { default as TextLink } from './components/TextLink';
export { default as Tooltip } from './components/Tooltip';
export { ContextMenu, default as Menu, type MenuItem } from './components/Menu';
export { default as Popover } from './components/Popover';

// --- Seçim ------------------------------------------------------------
export { default as Chip, type ChipSize } from './components/Chip';
export { default as ChipGroup, type ChipOption } from './components/ChipGroup';
export {
  default as Combobox,
  type ComboboxLabels,
  type ComboboxOption,
} from './components/Combobox';
export { default as SegmentedControl, type SegmentOption } from './components/SegmentedControl';
export { default as Select, type SelectOption } from './components/Select';
export { default as Checkbox } from './components/Checkbox';
export { default as Switch } from './components/Switch';
export { default as Radio } from './components/Radio';
export { default as RadioCard } from './components/RadioCard';
export { default as RangeSlider, type RangeValue } from './components/RangeSlider';
export { default as RatingInput, type RatingLabels } from './components/RatingInput';
export {
  default as SignaturePad,
  type SignatureExportOptions,
  type SignaturePadHandle,
  type SignaturePadLabels,
  type SignaturePoint,
  type SignatureStroke,
} from './components/SignaturePad';
export { default as QuantityStepper } from './components/QuantityStepper';
export { default as TableCheckbox } from './components/TableCheckbox';

// --- Girdi ------------------------------------------------------------
export { default as Input } from './components/Input';
export { default as PasswordInput } from './components/PasswordInput';
/*
 * Scaled-integer number fields (2.4): the value is the integer of the data contract (`Kurus`,
 * `Qty4`, `Rate6`, `Pct2`), never a float. `ScaledInput` takes any scale (`Price4`, `Ppm`).
 */
export { default as ScaledInput } from './components/ScaledInput';
export { default as MoneyInput } from './components/MoneyInput';
export { default as QuantityInput } from './components/QuantityInput';
export { default as RateInput } from './components/RateInput';
export { default as PercentInput } from './components/PercentInput';
export { default as TagInput } from './components/TagInput';
export { default as Textarea } from './components/Textarea';
export { default as DateField, DateRange, type DateRangeValue } from './components/DateField';
export { default as Field, type FieldChildProps } from './components/Field';
export { default as FileUpload, type UploadFile, type UploadTag } from './components/FileUpload';
export {
  focusFirstInvalid,
  focusFirstUnreadable,
  isMainActionKey,
  isOneLineField,
} from './helpers/form-keys.helper';

// --- Typography (3.7) ---------------------------------------------------
/*
 * Every heading and text of an interface from one scale: a page writes no raw `<h1>`–`<h6>` or
 * sized `<p>` / `<span>` of its own.
 */
export { default as Heading, type HeadingLevel, type HeadingSize } from './components/Heading';
export {
  default as Text,
  type TextTone,
  type TextVariant,
  type TextWeight,
} from './components/Text';

// --- Yüzey ve geri bildirim -------------------------------------------
export { default as Alert, type AlertTone, type AlertVariant } from './components/Alert';
export { default as Avatar } from './components/Avatar';
export { default as Badge, type BadgeTone, type BadgeVariant } from './components/Badge';
export { default as Breadcrumb, type Crumb } from './components/Breadcrumb';
export {
  default as Card,
  CardBody,
  CardFooter,
  CardMedia,
  type CardMediaFit,
  CardOverlay,
} from './components/Card';
export { default as Carousel, type CarouselItemsPerView } from './components/Carousel';
export { default as CodeBadge, type CodeBadgeSize } from './components/CodeBadge';
export { default as Kbd } from './components/Kbd';
export { default as StatusDot, type StatusDotTone } from './components/StatusDot';
export { default as CopyField } from './components/CopyField';
export { default as Divider } from './components/Divider';
export {
  default as Directory,
  DirectoryGroup,
  DirectoryJump,
  DirectoryRow,
} from './components/Directory';
export { default as EmptyState } from './components/EmptyState';
export { default as PageHeader } from './components/PageHeader';
/* `PanelForm` keeps its 68ch column; a new form is a `FormGrid` (3.25). */
export { default as Panel, PanelForm, PanelRow } from './components/Panel';
/* 3.25: the application parts of the design standard (TASARIM §3, §5, §7). */
export { default as FormGrid, FormGridItem, type FormGridSpan } from './components/FormGrid';
export { default as ReadOnlyValue } from './components/ReadOnlyValue';
/* 3.26: an amount as text, marked for the design standard's check. */
export { default as MoneyText } from './components/MoneyText';
export { default as StatusBadge, type StatusTone } from './components/StatusBadge';
export {
  default as StatusTabs,
  type StatusTabItem,
  type StatusTabLinkItem,
} from './components/StatusTabs';
/* 4.9: a ranked list of bars, one series with its values written beside it. */
export { default as BarList, type BarListItem } from './components/BarList';
export { default as RecordHeader, type RecordStage } from './components/RecordHeader';
export {
  default as NextStepBar,
  isPrintAction,
  type NextStep,
  splitActions,
  VISIBLE_SECONDARY_MAX,
} from './components/NextStepBar';
export { default as Price, type PriceCurrencyPosition } from './components/Price';
export { default as RecordLink } from './components/RecordLink';
export { default as Rating } from './components/Rating';
export { default as SectionHeader } from './components/SectionHeader';
/* 3.10: the page's content width and section spacing, one rule for every screen. */
export {
  default as PageContainer,
  type PageContainerSize,
  type PageSpacing,
} from './components/PageContainer';
export { default as PageSection } from './components/PageSection';
export { default as ScrollArea } from './components/ScrollArea';
export {
  default as Skeleton,
  SkeletonCard,
  SkeletonProductCard,
  SkeletonProductDetail,
  SkeletonProductRow,
  SkeletonRows,
  SkeletonStatCard,
  SkeletonTable,
} from './components/Skeleton';
export { default as Stat, type StatTrend } from './components/Stat';
export { default as StatCard, type StatCardTone } from './components/StatCard';
export { default as SummaryCard, type SummaryCardHeadingLevel } from './components/SummaryCard';
export { default as TotalsList, type TotalsListItem } from './components/TotalsList';
export { default as Progress, ProgressCircle } from './components/Progress';
export { default as Spinner } from './components/Spinner';
export {
  default as ToastHub,
  toast,
  type ToastInset,
  type ToastOptions,
  type ToastPlacement,
  type ToastTone,
} from './components/Toast';
export { default as ToastPortal } from './components/ToastPortal';
export { default as Accordion, type AccordionItem } from './components/Accordion';
export { default as Disclosure, type DisclosureVariant } from './components/Disclosure';
export { default as Steps, type StepItem } from './components/Steps';
export { default as Tabs, type TabItem, type TabsSize, type TabsVariant } from './components/Tabs';
export { default as Tile } from './components/Tile';
export {
  default as Timeline,
  type TimelineEvent,
  type TimelineStatus,
} from './components/Timeline';

// --- B2B product parts (3.8; 3.10 price, instalments, favourite, vehicle tiles) ----
/*
 * @deprecated here (3.25): the storefront parts are also `@handijitcom/ui/commerce`; import them
 * from there.
 *
 * A parts catalogue's product in a grid (`ProductCard`), in a list (`ProductRow`) and in a table
 * (`productColumns` for `DataTable`), from the same parts: `StockStatus`, `VehicleTypeList`,
 * `AddToCart`. A product page's details: `SpecTable`, `PartNumberList`. A table's status rule:
 * `StatusCell`.
 */
export { default as AddToCart, type AddToCartSize } from './components/AddToCart';
export {
  default as DealerPrice,
  type DealerPriceBreakdownItem,
  type DealerPriceLabels,
  type DealerPriceSize,
} from './components/DealerPrice';
export { default as FavoriteToggle, type FavoriteToggleIcon } from './components/FavoriteToggle';
export {
  default as InstallmentTable,
  type InstallmentFamily,
  type InstallmentOption,
  type InstallmentTableLabels,
} from './components/InstallmentTable';
export { default as PartNumberList, type PartNumberItem } from './components/PartNumberList';
export { default as ProductCard } from './components/ProductCard';
export {
  default as ProductRow,
  productColumns,
  type ProductColumnsOptions,
  type ProductField,
  type ProductRowData,
} from './components/ProductRow';
export {
  default as SearchField,
  type SearchFieldGroup,
  type SearchFieldItem,
  type SearchFieldLabels,
} from './components/SearchField';
export { default as SpecTable, type SpecItem } from './components/SpecTable';
export {
  default as StatusCell,
  type StatusFlag,
  type StatusFlagTone,
} from './components/StatusCell';
export {
  default as StockStatus,
  type StockBreakdownItem,
  type StockTone,
} from './components/StockStatus';
export { default as VehicleTypeList, type VehicleTypeListItem } from './components/VehicleTypeList';
export {
  default as VehicleTypeTile,
  type VehicleTypeTileDetail,
  type VehicleTypeTileSize,
} from './components/VehicleTypeTile';
/* 3.16: a third-party image on a plate that stays light in both themes. */
export {
  default as LogoPlate,
  type LogoPlateAlign,
  type LogoPlateSize,
} from './components/LogoPlate';

// --- Brand surface (3.0) -----------------------------------------------
/*
 * The brand's cobalt surface and what sits on it: the surface with its SVG imagery, the eyebrow
 * label and the strip of facts. All three are server-drawable (`useId` runs on the server too). The coral glow of `ACCENT` on it lives in `Button`.
 */
export {
  BrandBlueprint,
  type BrandBlueprintShape,
  default as BrandSurface,
  type BrandSurfaceSide,
} from './components/BrandSurface';
export { default as Eyebrow, type EyebrowAlign } from './components/Eyebrow';
export {
  default as StatStrip,
  type StatStripItem,
  type StatStripVariant,
} from './components/StatStrip';

// --- Kipsel -----------------------------------------------------------
export { default as BottomSheet } from './components/BottomSheet';
export { default as Modal, type ModalSize, type ModalTone } from './components/Modal';
/* 3.25: the form dialog of the design standard (TASARIM §4). */
export {
  countFormFields,
  default as FormDialog,
  FORM_DIALOG_MAX_FIELDS,
  FORM_DISCARD_CONFIRM_TEST_ID,
  FORM_DISCARD_TEST_ID,
  type FormDialogSize,
  formDialogSize,
} from './components/FormDialog';
export { default as CommandPalette, type CommandItem } from './components/CommandPalette';
export { default as ConfirmDialog, type ConfirmKind } from './components/ConfirmDialog';
export { default as Drawer } from './components/Drawer';
export { default as PromptDialog } from './components/PromptDialog';

// --- Veri -------------------------------------------------------------
export { default as Table, TableScroller } from './components/Table';
export {
  default as DataTable,
  DataTableRow,
  type DataTableColumn,
  type DataTableColumnAlign,
  type DataTableColumnState,
  type DataTableDensity,
} from './components/DataTable';
/* 3.1: its own module and subpath, so a `DataTable` without a column menu does not bundle it. */
export {
  default as DataTableColumnMenu,
  type DataTableColumnMenuLabels,
} from './components/DataTableColumnMenu';
/* 4.24: editable cells and new rows; a table without them does not bundle them. */
export {
  checkCell,
  dateCell,
  moneyCell,
  numberCell,
  searchCell,
  selectCell,
  textCell,
  useDraftRows,
  type DateCellOptions,
  type DraftRowsOptions,
  type MoneyCellOptions,
  type NumberCellOptions,
  type SearchCellOptions,
  type SelectCellOptions,
  type TableCellOptions,
  type TableCellSaveResult,
  type TableSearchCellSource,
  type TextCellOptions,
} from './components/TableCells';
export type {
  DataTableCellEdit,
  DataTableCellSlot,
  DataTableDraft,
  DataTableDrafts,
  DataTableDraftSlot,
  DataTableReadOnlyReason,
} from './types/table-cells.type';
/* 3.1: the parts portal's dense data and ordering components. */
export {
  default as Gallery,
  type GalleryImage,
  type GalleryImageVariant,
  type GalleryLabels,
  type GalleryRatio,
  type GalleryRenderImageProps,
} from './components/Gallery';
export {
  default as TreeSelect,
  type TreeSelectLabels,
  type TreeSelectNode,
  type TreeSelectProps,
} from './components/TreeSelect';
export {
  default as NotificationCenter,
  type NotificationCenterLabels,
  type NotificationItem,
} from './components/NotificationCenter';
export { default as BulkPasteInput, type BulkPasteLabels } from './components/BulkPasteInput';
/*
 * The parser comes from the helper, not from the client module: a server component (or a server
 * action) can call it from the root entry.
 */
export {
  type BulkPasteInvalidLine,
  type BulkPasteInvalidReason,
  type BulkPasteOptions,
  type BulkPasteResult,
  type BulkPasteRow,
  parseBulkPaste,
} from './helpers/bulk-paste.helper';
/* 3.2: the panel frame, `@handijitcom/ui/app-shell`; the account menu on its own subpath. */
export {
  default as AppShell,
  AppShellNav,
  AppShellNavGroup,
  AppShellNavItem,
  type AppShellLabels,
  type AppShellLayout,
  type AppShellNavGroupProps,
  type AppShellNavItemLayout,
  type AppShellNavItemProps,
  type AppShellNavLink,
  type AppShellNavProps,
  type AppShellNavSection,
  type AppShellUtilityBar,
} from './components/AppShell';
export { default as UserMenu } from './components/UserMenu';
/* 3.15: the strip above a header, on its own for a page without the shell (`AppShell` draws it). */
export {
  default as UtilityBar,
  UtilityBarItem,
  type UtilityBarBreakpoint,
  type UtilityBarTone,
} from './components/UtilityBar';
/* 3.17: a guided tour — a spotlight on one element at a time and a card beside it. */
export {
  default as Tour,
  TOUR_TARGET_WAIT_MS,
  type TourCloseReason,
  type TourLabels,
  type TourStep,
  type TourTarget,
} from './components/Tour';
export {
  default as TourMotion,
  TOUR_MOTION_SECONDS,
  type TourMotionVariant,
} from './components/TourMotion';
/* 3.14: the top layout's pieces — a notice strip, wide slides and a table's export buttons. */
export { default as Ticker, type TickerItem, type TickerLabels } from './components/Ticker';
export {
  default as HeroSlider,
  type CarouselAspectRatio,
  type HeroSlide,
  type HeroSlideImage,
  type HeroSliderLabels,
} from './components/HeroSlider';
export {
  default as ExportActions,
  type ExportActionHandler,
  type ExportActionKind,
  type ExportActionsLabels,
} from './components/ExportActions';
export { default as FilterBar, FilterBarField } from './components/FilterBar';
export { default as Pagination } from './components/Pagination';

// --- Commerce (3.4) ---------------------------------------------------
/*
 * @deprecated here (3.25): import from `@handijitcom/ui/commerce`.
 *
 * A storefront's catalogue and header, each on its own subpath (`/facet-sidebar`, `/mega-menu`…):
 * filters (column, sections, applied chips, toolbar), reordering, codes, the brand mark, the
 * sticky action bar, the comparison tray and the showcase rail.
 */
export { default as FacetSidebar, type FacetSidebarLabels } from './components/FacetSidebar';
export {
  default as FacetSection,
  type FacetLabels,
  type FacetMode,
  type FacetOption,
  type FacetRange,
} from './components/FacetSection';
export {
  default as AppliedFilters,
  type AppliedFilter,
  type AppliedFiltersLabels,
} from './components/AppliedFilters';
export {
  default as FilterToolbar,
  type FilterToolbarDensity,
  type FilterToolbarLabels,
  type FilterToolbarView,
} from './components/FilterToolbar';
export {
  default as SortableList,
  type SortableItemState,
  type SortableListLabels,
} from './components/SortableList';
export { default as CodeText } from './components/CodeText';
export { default as BrandLockup, type BrandLockupSize } from './components/BrandLockup';
export {
  default as StickyActionBar,
  type StickyActionBarVariant,
} from './components/StickyActionBar';
export {
  default as CompareTray,
  type CompareTrayItem,
  type CompareTrayLabels,
} from './components/CompareTray';
export {
  default as ProductCarousel,
  type ProductCarouselLabels,
} from './components/ProductCarousel';
export {
  default as MegaMenu,
  type MegaMenuColumn,
  type MegaMenuItem,
  type MegaMenuLabels,
  type MegaMenuLink,
} from './components/MegaMenu';

/* Tip sozlesmeleri — govdeleri `src/types/` altinda. */
export type { AnnouncePoliteness, ListboxNavigationOptions, VirtualRange } from './types/hook.type';
export type {
  PositionAlign,
  PositionSide,
  PositioningOptions,
  PositioningState,
} from './types/positioning.type';
export type {
  UiColorPreference,
  UiColorScheme,
  UiContextValue,
  UiLabels,
  UiThemeState,
} from './types/theme.type';

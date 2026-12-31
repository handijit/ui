import {
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  useEffect,
  useState,
} from 'react';

import {
  ArrowRepeat,
  ArrowUp,
  Clipboard,
  Clock,
  HeartFill,
  HouseFill,
  MoonStarsFill,
  StarFill,
  Telephone,
  TerminalFill,
  TrashFill,
  ZoomIn,
} from 'react-bootstrap-icons';

import { LABELS as TEST_LABELS } from '../__tests__/fixtures/labels';
import { logos } from '../src/design';
import {
  Accordion,
  Alert,
  Avatar,
  Badge,
  BrandBlueprint,
  BrandSurface,
  BottomSheet,
  Breadcrumb,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardMedia,
  CardOverlay,
  Carousel,
  Checkbox,
  Chip,
  ChipGroup,
  CodeBadge,
  Combobox,
  CommandPalette,
  ConfirmDialog,
  ContextMenu,
  CopyField,
  BulkPasteInput,
  DataTable,
  DataTableColumnMenu,
  DataTableRow,
  Gallery,
  NotificationCenter,
  AppShell,
  AppShellNav,
  AppShellNavGroup,
  AppShellNavItem,
  UserMenu,
  Ticker,
  UtilityBar,
  UtilityBarItem,
  LogoPlate,
  Tour,
  type TourStep,
  HeroSlider,
  ExportActions,
  TreeSelect,
  DateField,
  DateRange,
  Directory,
  DirectoryGroup,
  DirectoryJump,
  DirectoryRow,
  Disclosure,
  Divider,
  Eyebrow,
  Drawer,
  EmptyState,
  Field,
  FileUpload,
  FilterBar,
  FilterBarField,
  UiProvider,
  useUi,
  UiThemeScript,
  IconButton,
  isMainActionKey,
  Input,
  MoneyInput,
  Kbd,
  Menu,
  Modal,
  PageHeader,
  Pagination,
  Panel,
  PanelForm,
  PanelRow,
  FormGrid,
  FormGridItem,
  FormDialog,
  ReadOnlyValue,
  RecordLink,
  TourMotion,
  MoneyText,
  BarList,
  StatusBadge,
  StatusTabs,
  RecordHeader,
  NextStepBar,
  PasswordInput,
  PercentInput,
  Popover,
  Price,
  Progress,
  ProgressCircle,
  PromptDialog,
  QuantityInput,
  QuantityStepper,
  Radio,
  RadioCard,
  RangeSlider,
  Rating,
  RateInput,
  RatingInput,
  ScaledInput,
  SignaturePad,
  ScrollArea,
  SectionHeader,
  SegmentedControl,
  Select,
  Skeleton,
  SkeletonCard,
  SkeletonRows,
  SkeletonTable,
  Spinner,
  Stat,
  StatusDot,
  Steps,
  SummaryCard,
  TotalsList,
  FacetSidebar,
  FacetSection,
  AppliedFilters,
  FilterToolbar,
  SortableList,
  CodeText,
  BrandLockup,
  StickyActionBar,
  CompareTray,
  ProductCarousel,
  MegaMenu,
  Switch,
  Table,
  TableCheckbox,
  StatStrip,
  TableScroller,
  Tabs,
  TagInput,
  Text,
  Heading,
  StatCard,
  AddToCart,
  SearchField,
  PartNumberList,
  ProductCard,
  ProductRow,
  SpecTable,
  StatusCell,
  StockStatus,
  VehicleTypeList,
  VehicleTypeTile,
  productColumns,
  DealerPrice,
  FavoriteToggle,
  InstallmentTable,
  PageContainer,
  PageSection,
  SkeletonProductCard,
  SkeletonProductDetail,
  SkeletonProductRow,
  SkeletonStatCard,
  Textarea,
  TextLink,
  Tile,
  Timeline,
  toast,
  ToastHub,
  ToastPortal,
  Tooltip,
  type DataTableColumn,
  type UiLabels,
  type AppShellNavSection,
  type MenuItem,
  UISize,
  UIVariant,
} from '../src/index';
import {
  ActionList,
  ActionListItem,
  AppBar,
  ChatMessage,
  ChatThread,
  Citation,
  CodeBlock,
  DescriptionList,
  Legend,
  MessageActions,
  PromptInput,
  PromptSuggestions,
  Prose,
  ReasoningBlock,
  ReasoningText,
  SegmentBar,
  SourceList,
  TerminalOutput,
  ToolCall,
  ToolCallSection,
} from '../src/chat';
import {
  AreaChart,
  BarChart,
  BoxPlot,
  ComposedChart,
  Heatmap,
  Histogram,
  LineChart,
  PieChart,
  RadarChart,
  ScatterPlot,
} from '../src/charts';
import { Calendar, type CalendarDay, type CalendarEvent } from '../src/calendar';

import { SOLO_ONLY } from './solo';
import { LongChoicesDemo } from './long-choices';
import { LateDatesDemo } from './late-dates';
import { TypedChoicesDemo } from './typed-choices';
import TableCellsDemo from './table-cells';
import WideTableDemo from './wide-table';

/** GALERİ DEFTERİ — görsel dilin tek görüldüğü yer. */

/* 3.10: a vehicle silhouette for the tiles (a transparent picture, as the portal's PNGs are). */
const SIGNATURE_LABELS = {
  label: 'İmza',
  hint: 'Fare, kalem ya da parmakla imzalayın.',
  clear: 'Temizle',
  undo: 'Geri al',
};

const VEHICLE_IMAGE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 64"><path fill="#263044" d="M8 40V18h52v22zm54 0V26h22l14 10v4zM20 52a6 6 0 1 1 0-1zm64 0a6 6 0 1 1 0-1z"/></svg>',
)}`;

/* 3.16: a dark navy mark, the kind that disappears on a dark page without a plate. */
const LOGO_IMAGE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 32"><rect x="2" y="6" width="20" height="20" rx="4" fill="#14215a"/><path fill="#14215a" d="M30 8h6v16h-6zm10 0h18v4H46v2h10v4H46v2h12v4H40zm22 0h6l4 10 4-10h6l-7 16h-6z"/></svg>',
)}`;

const INSTALLMENT_FAMILIES = [
  {
    key: 'bonus',
    name: 'Bonus',
    options: [
      { count: 1, monthly: '1.466,16', total: '1.466,16' },
      { count: 3, monthly: '498,49', total: '1.495,48' },
      { count: 6, monthly: '254,10', total: '1.524,60' },
    ],
  },
  {
    key: 'world',
    name: 'World',
    options: [
      { count: 1, monthly: '1.466,16', total: '1.466,16' },
      { count: 3, monthly: '501,20', total: '1.503,60' },
      { count: 6, monthly: '251,90', total: '1.511,40' },
    ],
  },
];

/** The tests' full set, so no control is drawn (or photographed) without its name. */
export const LABELS: UiLabels = {
  ...TEST_LABELS,
  notifications: 'Bildirimler',
  calendar: {
    instructions:
      'Oklarla etkinlikler arasında gezinin, Enter ile açın; ⌘ ve oklarla taşıyın, ⌘ ⇧ ↑ ↓ ile kısaltıp uzatın.',
    timelineInstructions:
      'Oklarla kayıtlar arasında gezinin, Enter ile açın; ⌘ ve oklarla taşıyın, ⌘ ⇧ ← → ile kısaltıp uzatın.',
    cancelled: 'İptal',
    more: count => `+${count} daha`,
    moved: (title, when) => `${title} taşındı: ${when}`,
  },
};

/** `?solo=StatusTabs&counts=later`: the counts come with a button, for `e2e/steady.spec.ts`. */
const StatusTabsDemo = () => {
  const isLater = new URLSearchParams(window.location.search).get('counts') === 'later';
  const [tab, setTab] = useState('open');
  const [isKnown, setIsKnown] = useState(!isLater);
  const known = (count: number) => (isKnown ? count : null);
  return (
    <>
      <StatusTabs
        ariaLabel="İş emri durumları"
        activeId={tab}
        onChange={setTab}
        items={[
          { id: 'open', label: 'Açık', count: known(8) },
          { id: 'waiting', label: 'Onay bekliyor', count: known(3) },
          { id: 'ready', label: 'Hazır', count: known(2) },
          { id: 'all', label: 'Tümü', count: known(1340), countDigits: 4 },
        ]}
      />
      {isLater && <Button onClick={() => setIsKnown(true)}>Sayıları getir</Button>}
    </>
  );
};

const CHOICES = ['Açık', 'Onay bekliyor', 'İşçilik tablosu', 'Tümü'].map((label, index) => ({
  id: String(index),
  label,
}));

/** Every row of choices on one page; "Sıradaki" moves the choice along all of them. */
const ChosenDemo = () => {
  const [chosen, setChosen] = useState('0');
  const options = CHOICES.map(({ id, label }) => ({ value: id, label }));
  const rows: Record<string, ReactNode> = {
    Tabs: <Tabs items={CHOICES} activeId={chosen} onChange={setChosen} ariaLabel="Sekmeler" />,
    TabsCard: (
      <Tabs
        variant="card"
        size="lg"
        items={CHOICES}
        activeId={chosen}
        onChange={setChosen}
        ariaLabel="Kart"
      />
    ),
    StatusTabs: (
      <StatusTabs items={CHOICES} activeId={chosen} onChange={setChosen} ariaLabel="Durum" />
    ),
    ChipGroup: <ChipGroup label="Süzgeç" options={options} value={chosen} onChange={noop} />,
    SegmentedControl: (
      <SegmentedControl label="Görünüm" options={options} value={chosen} onChange={setChosen} />
    ),
    MegaMenu: (
      <MegaMenu
        items={CHOICES.map(({ id, label }) => ({ id, label, href: '#', isActive: id === chosen }))}
      />
    ),
    Steps: <Steps label="Adımlar" steps={CHOICES} currentIndex={Number(chosen)} />,
    RecordHeader: <RecordHeader title="Kayıt" stages={CHOICES} currentStageId={chosen} />,
    Pagination: <Pagination page={Number(chosen) + 1} totalPages={4} onPageChange={noop} />,
    ...Object.fromEntries(
      (['stacked', 'inline'] as const).map(itemLayout => [
        `AppShell-${itemLayout}`,
        <AppShell
          key={itemLayout}
          layout="top"
          navItemLayout={itemLayout}
          navigation={
            <AppShellNav
              sections={[
                {
                  id: 'a',
                  items: CHOICES.map(({ id, label }) => ({ id, label, href: `/${id}` })),
                },
              ]}
              currentPath={`/${chosen}`}
            />
          }
        >
          {null}
        </AppShell>,
      ]),
    ),
  };
  return (
    <>
      <Button onClick={() => setChosen(String((Number(chosen) + 1) % CHOICES.length))}>
        Sıradaki
      </Button>
      {Object.entries(rows).map(([name, row]) => (
        <div key={name} data-row={name}>
          {row}
        </div>
      ))}
    </>
  );
};

const CUSTOMER_FORM = (
  <FormGrid>
    <FormGridItem span={6}>
      <Field label="Ad soyad" isRequired>
        {props => <Input {...props} defaultValue="Ahmet Yılmaz" />}
      </Field>
    </FormGridItem>
    <FormGridItem span={4}>
      <Field label="Telefon">{props => <Input {...props} defaultValue="0532 900 00 00" />}</Field>
    </FormGridItem>
    <FormGridItem span={4}>
      <Field label="Plaka">{props => <Input {...props} defaultValue="34 ABC 123" />}</Field>
    </FormGridItem>
    <FormGridItem span={3}>
      <Field label="Model yılı">{props => <Input {...props} defaultValue="2019" />}</Field>
    </FormGridItem>
    <FormGridItem span={4}>
      <ReadOnlyValue label="Kayıt tarihi" value="14.12.2026" />
    </FormGridItem>
    <FormGridItem span={12}>
      <Field label="Not" hint="Ustanın göreceği kısa not.">
        {props => <Textarea {...props} rows={2} />}
      </Field>
    </FormGridItem>
  </FormGrid>
);

const OPTIONS = [
  { value: 'a', label: 'Birinci seçenek' },
  { value: 'b', label: 'İkinci seçenek', description: 'Ayırt edici satır' },
  { value: 'c', label: 'Üçüncü seçenek' },
];

const COLUMNS: DataTableColumn[] = [
  { key: 'code', label: 'Kod' },
  { key: 'name', label: 'Ad' },
  { key: 'actions', srLabel: 'Eylemler' },
];

const noop = () => {};

/* 3.17: a tour over three controls and a centred closing card. */
const TOUR_STEPS: TourStep[] = [
  {
    id: 'search',
    target: '[data-demo-tour="search"]',
    title: 'Arama',
    content: 'Ad ya da kodla arayın.',
  },
  {
    id: 'filter',
    target: '[data-demo-tour="filter"]',
    title: 'Filtre',
    content: 'Sonuçları daraltın; bu adımda düğme tıklanabilir.',
    placement: 'right',
    isTargetInteractive: true,
  },
  {
    id: 'missing',
    target: '[data-demo-tour="missing"]',
    title: 'Görünmeyen',
    content: 'Hedefi olmayan adım atlanır.',
  },
  {
    id: 'save',
    target: '[data-demo-tour="save"]',
    title: 'Kaydet',
    content: 'Değişiklikleri kaydedin.',
    placement: 'top',
  },
  { id: 'done', target: null, title: 'Hazırsınız', content: 'Tur bitti.', actionLabel: 'Başla' },
];

/** `?solo=TableScroller&last=link`: tables whose last row ends in a small link, for `e2e/scroll-containment.spec.ts`. */
const LinkInLastRow = () => {
  if (!new URLSearchParams(window.location.search).has('last')) return null;
  const orders = ['HD-1001', 'HD-1002', 'HD-1003'];

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <DataTable<string>
        label="Siparişler"
        density="compact"
        rows={orders}
        getRowKey={order => order}
        columns={[
          { key: 'order', label: 'Sipariş', render: order => order },
          {
            key: 'act',
            label: 'Belge',
            render: order => <TextLink href={`#${order}`}>Aç</TextLink>,
          },
        ]}
      />
      <TableScroller label="Belgeler">
        <Table>
          <tbody>
            {orders.map(order => (
              <tr key={order}>
                <td>{order}</td>
                <td>
                  PDF
                  <br />
                  <TextLink href={`#belge-${order}`}>Aç</TextLink>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </TableScroller>
    </div>
  );
};

/**
 * `?solo=ToastHub&page=list|work`: a list whose rows end in a button, or a record with its buttons along
 * the window's bottom, each saved one with a notice; for `e2e/notices.spec.ts`.
 */
const NoticesOverPage = () => {
  const page = new URLSearchParams(window.location.search).get('page');
  const [isOpen, setIsOpen] = useState(false);
  if (!page) return null;

  const names = Array.from({ length: 30 }, (_, index) => `Kayıt ${index + 1}`);
  const save = (name: string) => toast.success(`${name} kaydedildi.`);

  return page === 'list' ? (
    <div style={{ width: 'calc(100vw - 90px)' }}>
      <DataTable<string>
        label="Kayıtlar"
        rows={names}
        getRowKey={name => name}
        columns={[
          { key: 'name', label: 'Ad', render: name => name },
          {
            key: 'act',
            srLabel: 'İşlemler',
            align: 'end',
            render: name => (
              <>
                <Button size={UISize.SMALL} onClick={() => save(name)}>
                  Kaydet
                </Button>
                <Button
                  size={UISize.SMALL}
                  onClick={() =>
                    toast.success(`${name} silindi.`, {
                      action: { label: 'Geri al', onClick: noop },
                    })
                  }
                >
                  Sil
                </Button>
              </>
            ),
          },
        ]}
      />
    </div>
  ) : (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1 }}>
        <p>34 ABC 123, yağ bakımı</p>
      </div>
      <div
        style={{
          position: 'sticky',
          bottom: 0,
          display: 'flex',
          gap: 8,
          justifyContent: 'flex-end',
        }}
      >
        <Button onClick={() => setIsOpen(true)}>Teslim et</Button>
        <Button onClick={() => save('Tahsilat')}>Tahsil et</Button>
      </div>
      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Teslim"
        footer={<Button onClick={() => save('Teslim')}>Kaydet</Button>}
      >
        <p>Teslim alan</p>
      </Modal>
    </div>
  );
};

/**
 * `?solo=ToastHub&dialog=<size|drawer>&lines=<n>&notices=<n>`: a dialog of that size with notices
 * over it, for `e2e/notices.spec.ts`. Without `dialog` it draws nothing.
 */
const NoticesOverDialog = () => {
  const params = new URLSearchParams(window.location.search);
  const dialog = params.get('dialog');
  const notices = Number(params.get('notices') ?? 1);
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    if (!dialog) return;
    toast.clear();
    for (let index = 0; index < notices; index += 1)
      toast.success('Aşı kaydedildi; 23.12.2027 günü Aşı ve takip listesine düşer.', {
        duration: 0,
      });
  }, [dialog, notices]);

  if (!dialog) return null;

  const body = Array.from({ length: Number(params.get('lines') ?? 1) }, (_, index) => (
    <p key={index}>Satır {index + 1}</p>
  ));
  const footer = (
    <>
      <Button variant={UIVariant.SECONDARY}>Kapat</Button>
      <Button>Yazdır</Button>
    </>
  );
  const shared = { isOpen, onClose: () => setIsOpen(false), title: 'Aşı karnesi', footer };

  return dialog === 'drawer' ? (
    <Drawer {...shared}>{body}</Drawer>
  ) : (
    <Modal {...shared} size={dialog as ComponentProps<typeof Modal>['size']}>
      {body}
    </Modal>
  );
};

/** `?solo=FormDialog&enter=nested|nested-page`: a customer added from the form of a sale. */
const FormInForm = ({ isPage }: { isPage: boolean }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [saves, setSaves] = useState<string[]>([]);
  const save = (what: string) => setSaves(all => [...all, what]);
  const fields = (
    <>
      <Field label="Not">
        {props => <Input {...props} value={note} onChange={event => setNote(event.target.value)} />}
      </Field>
      <Button type="button" onClick={() => setIsAdding(true)}>
        Yeni müşteri
      </Button>
      <FormDialog
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
        title="Müşteri ekle"
        submitLabel="Müşteriyi kaydet"
        onSubmit={() => {
          save(`müşteri:${name}`);
          setIsAdding(false);
        }}
      >
        <Field label="Ad">
          {props => (
            <Input {...props} value={name} onChange={event => setName(event.target.value)} />
          )}
        </Field>
      </FormDialog>
      <output data-testid="saves">{saves.join(' ')}</output>
    </>
  );

  return isPage ? (
    <form
      onSubmit={event => {
        event.preventDefault();
        save(`satış:${note}`);
      }}
    >
      {fields}
      <Button type="submit">Satışı kaydet</Button>
    </form>
  ) : (
    <FormDialog
      isOpen
      onClose={noop}
      title="Satış"
      submitLabel="Satışı kaydet"
      onSubmit={() => save(`satış:${note}`)}
    >
      {fields}
    </FormDialog>
  );
};

/** `?solo=FormDialog&enter=ask`: the question a form with something typed asks on close. */
const AsksOnClose = () => {
  const { labels } = useUi();
  const [name, setName] = useState('');
  const [isWrong, setIsWrong] = useState(false);
  return (
    <UiProvider
      labels={{
        ...labels,
        formDialog: {
          discardTitle: 'Yazdıklarınız silinsin mi?',
          discardDescription: 'Bu pencereye yazdıklarınız kaydedilmedi.',
          discardConfirm: 'Sil ve kapat',
          discardCancel: 'Yazmaya devam et',
          discardSave: 'Kaydet ve kapat',
        },
      }}
    >
      <FormDialog
        isOpen
        isDirty
        onClose={noop}
        title="Müşteri ekle"
        submitLabel="Kaydet"
        onSubmit={() => setIsWrong(true)}
      >
        <Field label="Telefon">{props => <Input {...props} />}</Field>
        <Field label="Ad" error={isWrong ? 'Adı yazın.' : undefined}>
          {props => (
            <Input {...props} value={name} onChange={event => setName(event.target.value)} />
          )}
        </Field>
      </FormDialog>
    </UiProvider>
  );
};

/** `?solo=FormDialog&enter=dialog|form|bare|keys`: what Enter saves in a number field. */
const EnterSaves = ({ kind }: { kind: string }) => {
  const [count, setCount] = useState(1);
  const [weight, setWeight] = useState<number | null>(50_000);
  const [saves, setSaves] = useState<string[]>([]);
  /* Reads what was last drawn, as an application's handler does. */
  const save = () => setSaves([...saves, `${count}/${weight}`]);

  const fields = (
    <>
      <QuantityStepper label="Adet" value={count} onChange={setCount} max={500} />
      <QuantityInput
        aria-label="Ağırlık"
        value={weight}
        onChange={setWeight}
        unitDigits={3}
        min={20_000}
      />
    </>
  );
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (kind === 'keys' && isMainActionKey(event)) save();
  };

  return (
    <>
      {kind === 'dialog' ? (
        <FormDialog isOpen onClose={noop} title="Kalem ekle" submitLabel="Kaydet" onSubmit={save}>
          {fields}
        </FormDialog>
      ) : kind === 'form' ? (
        <form
          onSubmit={event => {
            event.preventDefault();
            save();
          }}
        >
          {fields}
          <Button type="submit">Kaydet</Button>
        </form>
      ) : (
        <div onKeyDown={onKeyDown}>{fields}</div>
      )}
      <output data-testid="saves">{saves.join(' ')}</output>
      <output data-testid="count">{count}</output>
    </>
  );
};

const ENTER_KIND = new URLSearchParams(window.location.search).get('enter');

const TourDemo = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
      <Button onClick={() => setIsOpen(true)}>Turu başlat</Button>
      <div style={{ display: 'flex', gap: 12 }}>
        <Button variant={UIVariant.SECONDARY} data-demo-tour="search">
          Ara
        </Button>
        <Button variant={UIVariant.SECONDARY} data-demo-tour="filter">
          Filtrele
        </Button>
      </div>
      <Button data-demo-tour="save">Kaydet</Button>
      <Tour steps={TOUR_STEPS} isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </div>
  );
};

/* A neutral picture for the slider: a gradient, no file to load. */
const HERO_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 400'%3E%3Cdefs%3E%3ClinearGradient id='g'%3E%3Cstop offset='0' stop-color='%23c9d3e6'/%3E%3Cstop offset='1' stop-color='%23eef1f6'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='1200' height='400' fill='url(%23g)'/%3E%3C/svg%3E";

/* Takvim: bir hafta (Pazartesi 9 Kasım 2026'dan), iki derslik ve bir ay. Günler ÇAĞIRANDAN gelir. */
const WEEK_DAYS: CalendarDay[] = [
  ['2026-11-09', 'Pazartesi 9 Kasım', 'Pzt 9'],
  ['2026-11-10', 'Salı 10 Kasım', 'Sal 10'],
  ['2026-11-11', 'Çarşamba 11 Kasım', 'Çar 11'],
  ['2026-11-12', 'Perşembe 12 Kasım', 'Per 12'],
  ['2026-11-13', 'Cuma 13 Kasım', 'Cum 13'],
  ['2026-11-14', 'Cumartesi 14 Kasım', 'Cmt 14'],
  ['2026-11-15', 'Pazar 15 Kasım', 'Paz 15'],
].map(([date, label, shortLabel], index) => ({
  date,
  label,
  shortLabel,
  isToday: index === 4,
  isOff: index >= 5,
}));

const LESSONS: CalendarEvent[] = [
  {
    id: 'l1',
    title: 'İngilizce B1',
    start: '2026-11-09T09:00',
    end: '2026-11-09T10:30',
    resourceId: 'r1',
  },
  {
    id: 'l2',
    title: 'Matematik 8',
    start: '2026-11-09T10:00',
    end: '2026-11-09T11:00',
    resourceId: 'r2',
    tone: 'info',
  },
  {
    id: 'l3',
    title: 'Almanca A2',
    start: '2026-11-10T13:00',
    end: '2026-11-10T14:30',
    resourceId: 'r1',
    tone: 'info',
  },
  {
    id: 'l4',
    title: 'Fizik 11',
    start: '2026-11-11T09:30',
    end: '2026-11-11T11:00',
    resourceId: 'r2',
    tone: 'warning',
  },
  {
    id: 'l5',
    title: 'Kimya 10',
    start: '2026-11-11T10:00',
    end: '2026-11-11T11:30',
    resourceId: 'r2',
    isCancelled: true,
  },
  {
    id: 'l6',
    title: 'Türkçe 7',
    start: '2026-11-13T15:00',
    end: '2026-11-13T16:00',
    resourceId: 'r1',
    isLocked: true,
    tone: 'neutral',
  },
];

const ROOMS = [
  { id: 'r1', label: 'Derslik 1' },
  { id: 'r2', label: 'Derslik 2' },
];

/* Kasım 2026 Pazartesi başlangıçlı altı satır: 26 Ekim – 6 Aralık. */
const MONTH_DAYS: CalendarDay[] = [
  ...Array.from({ length: 6 }, (_, index) => ['10', 'Ekim', 26 + index] as const),
  ...Array.from({ length: 30 }, (_, index) => ['11', 'Kasım', 1 + index] as const),
  ...Array.from({ length: 6 }, (_, index) => ['12', 'Aralık', 1 + index] as const),
].map(([month, monthName, number], index) => ({
  date: `2026-${month}-${String(number).padStart(2, '0')}`,
  label: `${number} ${monthName}`,
  shortLabel: String(number),
  isOutside: month !== '11',
  isOff: index % 7 >= 5,
  isToday: month === '11' && number === 13,
}));

const DUES: CalendarEvent[] = [
  { id: 'd1', title: 'Kira', start: '2026-11-05T00:00', end: '2026-11-05T00:00', tone: 'danger' },
  {
    id: 'd2',
    title: 'Çek 0042',
    start: '2026-11-12T00:00',
    end: '2026-11-12T00:00',
    tone: 'warning',
  },
  {
    id: 'd3',
    title: 'Tahsilat — Yıldız Ltd.',
    start: '2026-11-12T00:00',
    end: '2026-11-12T00:00',
    tone: 'info',
  },
  { id: 'd4', title: 'Senet 12', start: '2026-11-12T00:00', end: '2026-11-12T00:00' },
  { id: 'd5', title: 'Elektrik', start: '2026-11-12T00:00', end: '2026-11-12T00:00' },
];

/* Boya: uygulama ve yıkama ustada ve koltukta, bekleme yalnız ustanın sütununda arka plan. */
const STEPS: CalendarEvent[] = [
  ...['r1', 'r2'].flatMap(resourceId => [
    {
      id: 'boya',
      title: 'Boya — uygulama',
      start: '2026-11-09T09:30',
      end: '2026-11-09T10:30',
      resourceId,
    },
    {
      id: 'yikama',
      title: 'Yıkama',
      start: '2026-11-09T11:30',
      end: '2026-11-09T12:00',
      resourceId,
    },
  ]),
  {
    id: 'bekleme',
    title: 'Bekleme',
    start: '2026-11-09T10:30',
    end: '2026-11-09T11:30',
    resourceId: 'r1',
    isBackground: true,
  },
  {
    id: 'kesim',
    title: 'Saç kesimi',
    start: '2026-11-09T10:45',
    end: '2026-11-09T11:15',
    resourceId: 'r1',
    tone: 'info',
  },
];

/* Zaman çizelgesi: Kasım'ın ilk iki haftası, kiralık araçlar; bir bakım, bir çakışma, taşan kira. */
const FLEET_DAYS = MONTH_DAYS.slice(7, 21);

const FLEET = [
  { id: 'v1', label: '34 ABC 123', detail: 'Fiat Egea', group: 'Ekonomi' },
  { id: 'v2', label: '34 DEF 456', detail: 'Renault Clio', group: 'Ekonomi' },
  {
    id: 'v3',
    label: '34 GHJ 789',
    detail: 'Muayene 3 gün',
    group: 'Orta',
    tone: 'warning' as const,
  },
  { id: 'v4', label: '34 KLM 012', detail: 'Toyota Corolla', group: 'Orta' },
];

const RENTALS: CalendarEvent[] = [
  {
    id: 'k1',
    title: 'Ahmet Yılmaz',
    start: '2026-10-30T10:00',
    end: '2026-11-05T10:00',
    resourceId: 'v1',
  },
  {
    id: 'k2',
    title: 'Ayşe Kaya',
    start: '2026-11-05T14:00',
    end: '2026-11-09T11:00',
    resourceId: 'v1',
    tone: 'info',
  },
  {
    id: 'k3',
    title: 'Mehmet Demir',
    start: '2026-11-03T09:00',
    end: '2026-11-08T18:00',
    resourceId: 'v2',
    tone: 'danger',
  },
  {
    id: 'k4',
    title: 'Zeynep Çelik',
    start: '2026-11-06T09:00',
    end: '2026-11-12T09:00',
    resourceId: 'v2',
    tone: 'danger',
  },
  {
    id: 'k5',
    title: 'Bakımda',
    start: '2026-11-04T08:00',
    end: '2026-11-06T18:00',
    resourceId: 'v3',
    isBackground: true,
  },
  {
    id: 'k6',
    title: 'Can Şahin',
    start: '2026-11-11T09:00',
    end: '2026-11-20T09:00',
    resourceId: 'v3',
    tone: 'success',
  },
  {
    id: 'k7',
    title: 'Elif Arslan',
    start: '2026-11-02T09:00',
    end: '2026-11-04T09:00',
    resourceId: 'v4',
    isCancelled: true,
    tone: 'neutral',
  },
];

const MONTHLY = [
  'Oca',
  'Şub',
  'Mar',
  'Nis',
  'May',
  'Haz',
  'Tem',
  'Ağu',
  'Eyl',
  'Eki',
  'Kas',
  'Ara',
].map((month, index) => ({
  month,
  revenue: Math.round(120 + 60 * Math.sin(index / 2) + index * 9),
  cost: Math.round(90 + 30 * Math.cos(index / 3) + index * 4),
  rate: Math.round((2.4 + Math.sin(index) * 0.8) * 10) / 10,
}));

/**
 * Tohumlu sözde rastgele dizi — galeri ve görsel taban çizgisi her koşuda AYNI veriyi çizer.
 * `Math.random` taban çizgisini her koşuda kırardı.
 */
const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

/** Yaklaşık normal dağılım (on iki tekdüze örneğin toplamı). */
const normal = (next: () => number, mean: number, spread: number) =>
  mean + (Array.from({ length: 12 }, next).reduce((sum, value) => sum + value, 0) - 6) * spread;

const DELIVERY_DAYS = (() => {
  const next = seeded(7);
  return Array.from({ length: 240 }, () =>
    Math.max(0.5, Math.round(normal(next, 3.2, 1.1) * 10) / 10),
  );
})();

const CARRIER_DAYS = ['Aras', 'Yurtiçi', 'MNG', 'PTT'].map((label, index) => {
  const next = seeded(11 + index);
  const values = Array.from(
    { length: 60 },
    () => Math.round(normal(next, 2.4 + index * 0.6, 0.5 + index * 0.15) * 10) / 10,
  );
  /* Her grupta birkaç gerçek aykırı: bıyıkların gözleme oturduğu görünsün. */
  return { id: label.toLowerCase(), label, values: [...values, 6.8 + index, 0.4] };
});

const HOURS = ['00', '03', '06', '09', '12', '15', '18', '21'];
const WEEKDAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const ORDERS_BY_HOUR = WEEKDAYS.map((_, day) =>
  HOURS.map((__, hour) =>
    day === 6 && hour === 1
      ? null
      : Math.round(
          20 +
            80 * Math.max(0, Math.sin(((hour - 1.5) / 7) * Math.PI)) +
            (day >= 5 ? 25 : 0) +
            day * 3,
        ),
  ),
);

/** The trust facts of the brand surface scenarios: value first, then the label. */
const BRAND_FACTS = [
  { value: '4,9', label: 'ortalama puan' },
  { value: '2 saat', label: 'yanıt süresi' },
  { value: '30 gün', label: 'koşulsuz iade' },
  { value: '7/24', label: 'destek' },
];

/** MEDYA ÖRNEĞİ — gömülü, ağdan gelmeyen ve ÇERÇEVEDEN FARKLI oranda. */
const MEDIA_SAMPLE = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100">' +
    '<rect width="200" height="100" fill="#4b5563"/>' +
    '<circle cx="100" cy="50" r="42" fill="#f59e0b"/>' +
    '<rect x="3" y="3" width="194" height="94" fill="none" stroke="#ffffff" stroke-width="2"/>' +
    '</svg>',
)}`;

/* 3.1: data of the parts portal scenarios. */
type Part = { code: string; name: string; brand: string; stock: number };
const PARTS: Part[] = Array.from({ length: 2000 }, (_, index) => ({
  code: `SP-${String(index + 1).padStart(5, '0')}`,
  name: ['Fren balatası', 'Fren diski', 'Yağ filtresi', 'Hava filtresi'][index % 4],
  brand: ['Bosch', 'Brembo', 'Mann', 'Valeo'][index % 4],
  stock: (index * 37) % 120,
}));
const PART_COLUMNS: DataTableColumn<Part>[] = [
  { key: 'code', label: 'Kod', isAlwaysVisible: true, render: part => part.code },
  { key: 'name', label: 'Ad', render: part => part.name },
  { key: 'brand', label: 'Marka', render: part => part.brand },
  { key: 'stock', label: 'Stok', render: part => part.stock },
];
const GALLERY_IMAGES = [1, 2, 3, 4].map(index => ({
  src: MEDIA_SAMPLE,
  alt: `Fren balatası, görünüm ${index}`,
  width: 200,
  height: 100,
}));
const CATEGORIES = [
  {
    value: 'fren',
    label: 'Fren sistemi',
    children: [
      { value: 'balata', label: 'Balata' },
      { value: 'disk', label: 'Disk' },
    ],
  },
  {
    value: 'filtre',
    label: 'Filtreler',
    children: [
      { value: 'yag', label: 'Yağ filtresi' },
      { value: 'hava', label: 'Hava filtresi', isDisabled: true },
    ],
  },
];
const SHELL_SECTIONS: AppShellNavSection[] = [
  {
    id: 'main',
    items: [
      { id: 'home', label: 'Özet', href: '/panel', icon: <HouseFill /> },
      { id: 'orders', label: 'Siparişler', href: '/panel/orders', icon: <Clipboard />, badge: 3 },
    ],
  },
  {
    id: 'stock',
    label: 'Stok',
    items: [
      {
        id: 'stock',
        label: 'Depo',
        icon: <ArrowRepeat />,
        items: [
          { id: 'levels', label: 'Seviyeler', href: '/panel/stock' },
          { id: 'transfers', label: 'Transferler', href: '/panel/stock/transfers', badge: 120 },
        ],
      },
      { id: 'returns', label: 'İadeler', icon: <TrashFill /> },
    ],
  },
];

/** `?solo=AppShell&rows=<n>`: a program's menu of so many rows, for `e2e/scroll-containment.spec.ts`. */
const MENU_ROWS = Number(new URLSearchParams(globalThis.location?.search).get('rows'));
const MENU_SECTIONS: AppShellNavSection[] =
  MENU_ROWS === 0
    ? SHELL_SECTIONS
    : [
        {
          id: 'rows',
          items: Array.from({ length: MENU_ROWS }, (_, index) => ({
            id: `row-${index + 1}`,
            label: `Satır ${index + 1}`,
            href: `/panel/${index + 1}`,
            icon: <Clipboard />,
          })),
        },
      ];

const USER_ITEMS: MenuItem[] = [
  { id: 'profile', label: 'Profil', onSelect: noop },
  { id: 'sign-out', label: 'Çıkış yap', onSelect: noop, isDanger: true },
];

const NOTIFICATIONS = [
  { id: '1', title: 'Siparişiniz kargoya verildi', date: new Date(), description: 'SP-1042' },
  { id: '2', title: 'Fiyat listesi güncellendi', date: Date.now() - 86_400_000, isRead: true },
];

/**
 * A box a `position: fixed` surface docks to instead of the window (`transform` makes it the
 * containing block): without it the bars sat over every other section of the grid.
 */
const FixedFrame = ({ children }: { children: ReactNode }) => (
  <div
    style={
      {
        position: 'relative',
        transform: 'translate(0)',
        overflow: 'hidden',
        width: 'min(720px, calc(100vw - 90px))',
        height: 200,
        /* Each frame holds one bar: the tray is not lifted by a bar in another frame. */
        '--ui-sticky-bar-height': '0px',
      } as CSSProperties
    }
  >
    {children}
  </div>
);

export const SCENARIOS: Record<string, Record<string, ReactElement>> = {
  UiProvider: {
    description: (
      <p style={{ maxWidth: '52ch' }}>
        Sağlayıcı görünür bir şey çizmez ve stil enjekte etmez: metinleri ve yönlendirici bileşenini
        ağaca dağıtır. Bu sayfanın tamamı zaten onun içinde.
      </p>
    ),
  },
  /* Görünür bir şey çizmez — `<head>`deki tema betiği. */
  UiThemeScript: { default: <UiThemeScript /> },

  // --- Eylem ---
  Button: {
    primary: <Button variant={UIVariant.PRIMARY}>Kaydet</Button>,
    secondary: <Button variant={UIVariant.SECONDARY}>Vazgeç</Button>,
    accent: <Button variant={UIVariant.ACCENT}>Ücretsiz dene</Button>,
    outline: <Button variant={UIVariant.OUTLINE}>İncele</Button>,
    soft: <Button variant={UIVariant.SOFT}>Filtrele</Button>,
    ghost: <Button variant={UIVariant.GHOST}>Daha fazla</Button>,
    danger: <Button variant={UIVariant.DANGER}>Sil</Button>,
    /* On the brand surface: the one coral action (with its glow) and the white-framed second action. */
    onBrand: (
      <BrandSurface as="div" glow="none" dots="none">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button variant={UIVariant.ACCENT}>Teklif alın</Button>
          <Button variant={UIVariant.ON_BRAND}>Belgeleri oku</Button>
        </div>
      </BrandSurface>
    ),
    accentDisabled: (
      <Button variant={UIVariant.ACCENT} disabled>
        Ücretsiz dene
      </Button>
    ),
    sizes: (
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <Button size={UISize.XSMALL}>28</Button>
        <Button size={UISize.SMALL}>32</Button>
        <Button size={UISize.MEDIUM}>40</Button>
        <Button size={UISize.LARGE}>48</Button>
      </div>
    ),
    listRow: (
      <div style={{ width: 260 }}>
        <Button variant={UIVariant.SECONDARY} isFullWidth align="start" endIcon="1.250 ürün">
          Ankastre fırın ve ocak yedek parçaları
        </Button>
      </div>
    ),
    loading: <Button isLoading>Kaydet</Button>,
    disabled: <Button disabled>Kaydet</Button>,
    link: <Button href="#">Bağlantı düğmesi</Button>,
    xsmallPill: (
      <Button variant={UIVariant.SECONDARY} size={UISize.XSMALL} shape="pill">
        Sohbeti bitir
      </Button>
    ),
  },
  IconButton: {
    ghost: <IconButton icon={<HeartFill aria-hidden />} label="Favorilere ekle" />,
    secondary: (
      <IconButton icon={<HeartFill aria-hidden />} label="Favorilere ekle" variant="secondary" />
    ),
    outline: <IconButton icon={<HeartFill aria-hidden />} label="Tümünü gör" variant="outline" />,
    /* The filled variants belong in the gallery: a colour decision has to show up in a visual diff. */
    solid: <IconButton icon={<HeartFill aria-hidden />} label="Favorilere ekle" variant="solid" />,
    accent: <IconButton icon={<HeartFill aria-hidden />} label="İndir" variant="accent" />,
    danger: <IconButton icon={<HeartFill aria-hidden />} label="Sil" variant="danger" />,
    disabled: <IconButton icon={<HeartFill aria-hidden />} label="Favorilere ekle" disabled />,
    round: (
      <IconButton icon={<ArrowUp aria-hidden />} label="Gönder" variant="solid" shape="round" />
    ),
  },
  TextLink: {
    brand: <TextLink href="#">Tüm ürünleri gör</TextLink>,
    arrow: (
      <TextLink href="#" hasArrow>
        Devamını oku
      </TextLink>
    ),
    muted: (
      <TextLink href="#" tone="muted">
        Gizlilik
      </TextLink>
    ),
  },
  Tooltip: {
    default: (
      <Tooltip content="Kısa bir açıklama">
        <Button variant={UIVariant.SECONDARY}>Üzerine gel</Button>
      </Tooltip>
    ),
  },

  // --- Seçim ---
  Chip: {
    default: <Chip>Etiket</Chip>,
    selected: <Chip isSelected>Seçili</Chip>,
    count: <Chip count={12}>Sayaçlı</Chip>,
    disabled: <Chip disabled>Pasif</Chip>,
    selectedDisabled: (
      <Chip isSelected disabled>
        Pasif seçili
      </Chip>
    ),
  },
  ChipGroup: {
    single: <ChipGroup label="Sıralama" options={OPTIONS} value="a" onChange={noop} />,
    multiple: (
      <ChipGroup isMultiple label="Süzgeç" options={OPTIONS} value={['a', 'c']} onChange={noop} />
    ),
    disabled: <ChipGroup label="Sıralama" options={OPTIONS} value="a" onChange={noop} isDisabled />,
    readOnly: <ChipGroup label="Sıralama" options={OPTIONS} value="b" onChange={noop} isReadOnly />,
  },
  Combobox: {
    empty: (
      <Combobox
        options={OPTIONS}
        value={null}
        onChange={noop}
        labels={{ placeholder: 'Marka seçin' }}
      />
    ),
    selected: (
      <Combobox
        options={OPTIONS}
        value="b"
        onChange={noop}
        isClearable
        labels={{ placeholder: 'Marka seçin' }}
      />
    ),
    disabled: (
      <Combobox
        options={OPTIONS}
        value={null}
        onChange={noop}
        isDisabled
        labels={{ placeholder: 'Marka seçin' }}
      />
    ),
    readOnly: (
      <Combobox
        options={OPTIONS}
        value="b"
        onChange={noop}
        isReadOnly
        isClearable
        labels={{ placeholder: 'Marka seçin' }}
      />
    ),
    small: (
      <Combobox
        options={OPTIONS}
        value="b"
        onChange={noop}
        isClearable
        size="sm"
        labels={{ placeholder: 'Marka seçin' }}
      />
    ),
  },
  Select: {
    default: <Select options={OPTIONS} value="a" onChange={noop} label="Sıralama" />,
    small: <Select options={OPTIONS} value="b" onChange={noop} label="Sıralama" size="sm" />,
    disabled: <Select options={OPTIONS} value="a" onChange={noop} label="Sıralama" isDisabled />,
    empty: <Select options={OPTIONS} value={null} onChange={noop} label="Sıralama" />,
    readOnly: <Select options={OPTIONS} value="a" onChange={noop} label="Sıralama" isReadOnly />,
  },
  Checkbox: {
    default: <Checkbox label="Kampanyalardan haberdar ol" defaultChecked />,
    hint: <Checkbox label="Sözleşmeyi okudum" hint="Metin yeni sekmede açılır" />,
    disabled: <Checkbox label="Pasif seçim" disabled />,
    error: (
      <Checkbox
        label="Mesafeli satış sözleşmesini okudum"
        hint="Metin yeni sekmede açılır"
        error="Devam etmek için sözleşmeyi onaylayın"
      />
    ),
  },
  Radio: {
    default: <Radio name="teslimat" label="Kargo" defaultChecked />,
    count: <Radio name="teslimat" label="Mağazadan teslim" count={3} />,
    error: <Radio name="fatura" label="Kurumsal fatura" error="Vergi numarası eksik" />,
  },
  RadioCard: {
    selected: (
      <RadioCard name="ödeme" value="kart" isSelected onChange={noop}>
        <strong>Kredi kartı</strong>
        <div>Tek çekim ya da taksitli</div>
      </RadioCard>
    ),
    unselected: (
      <RadioCard name="ödeme" value="havale" isSelected={false} onChange={noop}>
        <strong>Havale / EFT</strong>
        <div>Ödeme onayı bir iş günü sürebilir</div>
      </RadioCard>
    ),
    selectedDisabled: (
      <RadioCard name="ödeme-pasif" value="kapida" isSelected isDisabled onChange={noop}>
        <strong>Kapıda ödeme</strong>
        <div>Bu adres için kullanılamıyor</div>
      </RadioCard>
    ),
  },
  RangeSlider: {
    default: (
      <RangeSlider
        min={0}
        max={100000}
        step={500}
        value={[20000, 70000]}
        onChange={noop}
        label="Fiyat aralığı"
        formatValue={value => `${value.toLocaleString('tr-TR')} TL`}
      />
    ),
    disabled: (
      <RangeSlider
        min={0}
        max={100000}
        step={500}
        value={[20000, 70000]}
        onChange={noop}
        label="Fiyat aralığı"
        formatValue={value => `${value.toLocaleString('tr-TR')} TL`}
        isDisabled
      />
    ),
    readOnly: (
      <RangeSlider
        min={0}
        max={100000}
        step={500}
        value={[20000, 70000]}
        onChange={noop}
        label="Fiyat aralığı"
        formatValue={value => `${value.toLocaleString('tr-TR')} TL`}
        isReadOnly
      />
    ),
  },
  RatingInput: {
    selected: <RatingInput value={4} onChange={noop} label="Ürün puanı" />,
    empty: <RatingInput value={null} onChange={noop} label="Ürün puanı" />,
    disabled: <RatingInput value={3} onChange={noop} label="Ürün puanı" isDisabled />,
    readOnly: <RatingInput value={4} onChange={noop} label="Ürün puanı" isReadOnly />,
  },
  SignaturePad: {
    empty: <SignaturePad labels={SIGNATURE_LABELS} />,
    signed: (
      <SignaturePad
        labels={SIGNATURE_LABELS}
        defaultValue={[
          [
            { x: 40, y: 120 },
            { x: 120, y: 60 },
            { x: 200, y: 140 },
            { x: 320, y: 70 },
          ],
        ]}
      />
    ),
    disabled: (
      <SignaturePad
        labels={SIGNATURE_LABELS}
        isDisabled
        defaultValue={[
          [
            { x: 40, y: 120 },
            { x: 120, y: 60 },
            { x: 200, y: 140 },
            { x: 320, y: 70 },
          ],
        ]}
      />
    ),
    readOnly: (
      <SignaturePad
        labels={SIGNATURE_LABELS}
        isReadOnly
        defaultValue={[
          [
            { x: 40, y: 120 },
            { x: 120, y: 60 },
            { x: 200, y: 140 },
            { x: 320, y: 70 },
          ],
        ]}
      />
    ),
  },
  QuantityStepper: {
    default: <QuantityStepper value={2} onChange={noop} />,
    atMin: <QuantityStepper value={1} onChange={noop} min={1} />,
    invalid: <QuantityStepper value={0} onChange={noop} min={0} aria-invalid />,
    readOnly: <QuantityStepper value={4} onChange={noop} isReadOnly />,
  },
  TableCheckbox: {
    default: (
      <Table>
        <tbody>
          <tr>
            <td>
              <TableCheckbox label="SP-1 seç" defaultChecked />
            </td>
            <td>SP-1</td>
          </tr>
        </tbody>
      </Table>
    ),
  },

  // --- Girdi ---
  Input: {
    default: <Input aria-label="Ad" placeholder="Ad soyad" />,
    invalid: <Input aria-label="Ad" defaultValue="—" aria-invalid />,
    disabled: <Input aria-label="Ad" defaultValue="Değiştirilemez" disabled />,
    technical: <Input aria-label="Şase" defaultValue="WVWZZZ1KZAW000001" isTechnical />,
    small: <Input aria-label="Ara" placeholder="Kod ya da ad" size="sm" />,
  },
  ScaledInput: {
    price4: (
      <ScaledInput
        aria-label="Birim fiyat"
        value={123_456}
        onChange={noop}
        scaleDigits={4}
        minFractionDigits={2}
        suffix="TL"
      />
    ),
  },
  MoneyInput: {
    default: (
      <MoneyInput
        aria-label="Tutar"
        value={123_450}
        onChange={noop}
        minorDigits={2}
        currency="TL"
      />
    ),
    empty: (
      <MoneyInput
        aria-label="Tutar"
        value={null}
        onChange={noop}
        minorDigits={2}
        placeholder="0,00"
      />
    ),
    invalid: (
      <MoneyInput aria-label="Tutar" value={null} onChange={noop} minorDigits={2} aria-invalid />
    ),
    disabled: (
      <MoneyInput aria-label="Tutar" value={9_900} onChange={noop} minorDigits={2} disabled />
    ),
  },
  QuantityInput: {
    default: (
      <QuantityInput aria-label="Miktar" value={25_000} onChange={noop} unitDigits={3} unit="kg" />
    ),
    pieces: (
      <QuantityInput
        aria-label="Miktar"
        value={30_000}
        onChange={noop}
        unitDigits={0}
        unit="adet"
      />
    ),
  },
  RateInput: {
    default: <RateInput aria-label="Kur" value={34_123_456} onChange={noop} suffix="TL" />,
  },
  PercentInput: {
    default: <PercentInput aria-label="KDV" value={2000} onChange={noop} />,
    small: <PercentInput aria-label="İskonto" value={1250} onChange={noop} size="sm" />,
  },
  PasswordInput: {
    default: <PasswordInput aria-label="Şifre" placeholder="••••••••" />,
    filled: <PasswordInput aria-label="Şifre" defaultValue="cok-gizli-parola" />,
    disabled: <PasswordInput aria-label="Şifre" defaultValue="degistirilemez" disabled />,
  },
  /* `ToastPortal` montajdan SONRA çizer; galeride tek başına GÖRÜNMEZ bir öğedir. */
  ToastPortal: { default: <ToastPortal /> },
  Textarea: {
    default: <Textarea aria-label="Not" placeholder="Notunuz" />,
    /* Çerçeveyi kapsayıcı çizer — galeride kapsayıcıyla birlikte gösterilir. */
    bare: (
      <div style={{ padding: 12, border: '1px solid var(--hd-border)', borderRadius: 12 }}>
        <Textarea
          aria-label="Mesaj"
          placeholder="Mesajınızı yazın…"
          variant="bare"
          rows={1}
          isAutoSize
        />
      </div>
    ),
  },
  Field: {
    default: <Field label="Ad">{props => <Input {...props} placeholder="Ad soyad" />}</Field>,
    hint: (
      <Field label="TCKN" hint="Kimlikteki hâliyle, 11 hane">
        {props => <Input {...props} />}
      </Field>
    ),
    error: (
      <Field label="Telefon" error="Telefon numarası geçersiz" isRequired>
        {props => <Input {...props} defaultValue="05" />}
      </Field>
    ),
  },

  // --- Yüzey ve geri bildirim ---
  SearchField: {
    suggestions: (
      <SearchField
        label="Parça ara"
        action="#arama"
        placeholder="Parça no, ürün, araç tipi"
        defaultQuery="far"
        hasShortcut
        size="lg"
        emptyMessage="Sonuç yok"
        footer={<TextLink href="#arama">Tüm sonuçları gör</TextLink>}
        groups={[
          {
            id: 'numbers',
            label: 'Parça numaraları',
            items: [{ id: 'n1', label: '428959612', description: 'Ön far (sol)', href: '#n1' }],
          },
          {
            id: 'products',
            label: 'Ürünler',
            items: [
              { id: 'p1', label: 'Ön far (sol) – Stralis', description: 'IVECO', href: '#p1' },
              { id: 'p2', label: 'Far ampulü H7', description: 'Hella', href: '#p2' },
            ],
          },
        ]}
      />
    ),
  },
  ProductCard: {
    grid: (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
          gap: 16,
        }}
      >
        <ProductCard
          name="Ön far (sol) – Stralis / S-Way / Trakker"
          href="#on-far"
          partNumber="428959612"
          brand="IVECO"
          badges={
            <Badge tone="info" variant="soft">
              Orijinal
            </Badge>
          }
          vehicleTypes={['Stralis', 'S-Way', 'Trakker', 'Eurocargo']}
          stock={
            <StockStatus
              tone="available"
              label="Stokta (24)"
              breakdown={[
                { label: 'İstanbul', value: 20 },
                { label: 'Ankara', value: 4 },
              ]}
            />
          }
          price={<Price value="1.229,00" listValue="1.450,00" discountPercent={15} />}
          action={<AddToCart productName="Ön far (sol)" onAdd={() => {}} />}
        />
        <ProductCard
          name="Fren balatası"
          href="#balata"
          partNumber="2995815"
          brand="Bosch"
          vehicleTypes={['Daily Şasi']}
          stock={<StockStatus tone="unavailable" label="Stokta yok" />}
          signIn={<TextLink href="#giris">Fiyat için giriş yapın</TextLink>}
          action={<AddToCart productName="Fren balatası" onAdd={() => {}} />}
        />
      </div>
    ),
  },
  ProductRow: {
    list: (
      <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
        <ProductRow
          as="li"
          name="Fren balatası ön takım"
          href="#balata"
          partNumber="2995815"
          brand="IVECO"
          vehicleTypes={['Daily Şasi', 'Daily Panelvan', 'Eurocargo']}
          stock={<StockStatus tone="limited" label="Son 3 adet" />}
          price={<Price value="845,00" size="sm" />}
          action={<AddToCart size="sm" productName="Fren balatası" onAdd={() => {}} />}
        />
        <ProductRow
          as="li"
          name="Hava kurutucu kartuş"
          href="#kartus"
          partNumber="5801443590"
          brand="Wabco"
          signIn={<TextLink href="#giris">Fiyat ve stok için giriş yapın</TextLink>}
        />
      </ul>
    ),
  },
  SpecTable: {
    default: (
      <SpecTable
        caption="Teknik özellikler"
        items={[
          { label: 'Gerilim', value: '24 V' },
          { label: 'Ampul tipi', value: 'H7', isTechnical: true },
          { label: 'Montaj yeri', value: 'Ön, sol' },
        ]}
      />
    ),
  },
  PartNumberList: {
    default: (
      <PartNumberList
        caption="Parça numaraları"
        items={[
          { id: '1', type: 'OEM', brand: 'IVECO', number: '428959612' },
          { id: '2', type: 'Muadil', brand: 'Hella', number: '1EJ 360 620-36' },
        ]}
      />
    ),
  },
  StatusCell: {
    default: (
      <StatusCell
        status={<Badge tone="info">Onay bekliyor</Badge>}
        flags={[{ id: 'limit', icon: <ZoomIn />, label: 'Limit aşımı', tone: 'danger' }]}
      />
    ),
  },
  StockStatus: {
    tones: (
      <div style={{ display: 'grid', gap: 8 }}>
        <StockStatus tone="available" label="Stokta (24)" />
        <StockStatus tone="limited" label="2 günde tedarik" />
        <StockStatus tone="unavailable" label="Stokta yok" />
      </div>
    ),
  },
  VehicleTypeList: {
    default: <VehicleTypeList types={['Daily Şasi', 'Daily Panelvan', 'Eurocargo', 'Stralis']} />,
  },
  AddToCart: {
    default: <AddToCart productName="Ön far (sol)" onAdd={() => {}} />,
    sizes: (
      <div style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
        <AddToCart size="sm" productName="Ön far (sol)" onAdd={() => {}} />
        <AddToCart size="md" productName="Ön far (sol)" onAdd={() => {}} />
        <AddToCart size="lg" productName="Ön far (sol)" onAdd={() => {}} />
      </div>
    ),
    inCart: (
      <div style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
        <AddToCart size="md" quantityInCart={3} productName="Ön far (sol)" onAdd={() => {}} />
        <AddToCart
          size="lg"
          quantityInCart={3}
          productName="Ön far (sol)"
          onAdd={() => {}}
          onUpdate={() => {}}
          onRemove={() => {}}
        />
      </div>
    ),
  },
  Heading: {
    scale: (
      <div style={{ display: 'grid', gap: 12 }}>
        <Heading level={1}>Siparişler</Heading>
        <Heading level={1} size="lg" maxLines={2}>
          Ön far (sol) – Stralis / S-Way / Trakker
        </Heading>
        <Heading level={2}>Teknik özellikler</Heading>
        <Heading level={3}>Uyumlu araçlar</Heading>
        <Heading level={4}>Teslimat adresi</Heading>
      </div>
    ),
  },
  Text: {
    scale: (
      <div style={{ display: 'grid', gap: 8 }}>
        <Text>Kesim saatine kadar verilen siparişler aynı gün depodan çıkar.</Text>
        <Text variant="small" tone="secondary">
          Bayi fiyatlarını görmek için giriş yapın.
        </Text>
        <Text variant="caption" tone="tertiary">
          Son güncelleme 28 Kasım 2026
        </Text>
        <Text variant="label">Satış birimi</Text>
        <Text variant="numeric" weight="semibold">
          1.250
        </Text>
        <Text variant="code">428959612</Text>
        <Text variant="small" maxLines={1}>
          Karadeniz Oto Yedek Parça Sanayi ve Ticaret Limited Şirketi
        </Text>
      </div>
    ),
  },
  StatCard: {
    row: (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 16,
        }}
      >
        <StatCard label="Bugünkü sipariş" value="7" icon={<StarFill />} />
        <StatCard
          label="Bugünkü sipariş tutarı"
          value={<Price value="212.058,87" size="inherit" />}
          delta="%12"
          trend="up"
          description="düne göre"
        />
        <StatCard label="Vadesi geçen bayi" value="2" tone="danger" />
        <StatCard
          label="Kullanılabilir limit ve vadesi geçmiş alacak"
          value={<Price value="1.043.647,00" size="inherit" />}
        />
      </div>
    ),
  },
  Alert: {
    inline: (
      <Alert variant="inline" title="Fiyat için giriş yapın">
        Bayi fiyatlarını görmek için giriş yapın ya da bayilik başvurusu yapın.
      </Alert>
    ),
    info: <Alert>Siparişiniz hazırlanıyor.</Alert>,
    success: <Alert tone="success">Ödeme alındı.</Alert>,
    long: (
      <Alert tone="warning">
        Bu faturanın 1.225,00 TL tutarı henüz alınmadı; iptal edilirse kalan borç müşterinin
        hesabından düşer.
      </Alert>
    ),
    warning: <Alert tone="warning">Stok azalıyor.</Alert>,
    danger: (
      <Alert tone="danger" title="İşlem tamamlanamadı">
        Kart bankası isteği reddetti.
      </Alert>
    ),
    action: (
      <Alert
        title="Ödeme sayfası açık"
        action={
          <Button size={UISize.SMALL} variant={UIVariant.SECONDARY}>
            Yeniden aç
          </Button>
        }
      >
        Ödemeyi tarayıcıda tamamlayın; bu pencere kendiliğinden güncellenir.
      </Alert>
    ),
    /* 2.2: in a narrow card the action moves under the text instead of squeezing it. */
    narrowAction: (
      <div style={{ maxWidth: 320 }}>
        <Alert
          title="Ödeme sayfası açık"
          action={
            <Button size={UISize.SMALL} variant={UIVariant.SECONDARY}>
              Yeniden aç
            </Button>
          }
        >
          Ödemeyi tarayıcıda tamamlayın; bu pencere kendiliğinden güncellenir.
        </Alert>
      </div>
    ),
  },
  Avatar: {
    initial: <Avatar name="Ahmet İlhan" />,
    small: <Avatar name="İlkay Yılmaz" size="sm" />,
    large: <Avatar name="Zeynep Kaya" size="lg" />,
    brand: <Avatar name="Asistan" icon={<StarFill />} tone="brand" shape="rounded" size="sm" />,
    brandLarge: (
      <Avatar name="Asistan" icon={<StarFill />} tone="brand" shape="rounded" size="lg" />
    ),
  },
  Badge: {
    soft: <Badge>Yeni</Badge>,
    solid: <Badge variant="solid">Kampanya</Badge>,
    outline: <Badge variant="outline">Muadil</Badge>,
    ink: <Badge tone="warning">Son 2 adet</Badge>,
    danger: <Badge tone="danger">Tükendi</Badge>,
    info: <Badge tone="info">Yeni</Badge>,
    solidTones: (
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Badge tone="warning" variant="solid">
          Bekliyor
        </Badge>
        <Badge tone="danger" variant="solid">
          %20
        </Badge>
        <Badge tone="info" variant="solid">
          3
        </Badge>
      </div>
    ),
    outlineTones: (
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Badge tone="warning" variant="outline">
          Bekliyor
        </Badge>
        <Badge tone="danger" variant="outline">
          Hata
        </Badge>
        <Badge tone="info" variant="outline">
          Kategori
        </Badge>
      </div>
    ),
  },
  BrandSurface: {
    /* The closing call: eyebrow, heading with the coral full stop, one coral action, the facts. */
    closingWide: (
      <BrandSurface
        aria-labelledby="brand-heading"
        artwork={<BrandBlueprint shape={logos.mark} />}
        footer={<StatStrip variant="brand" items={BRAND_FACTS} />}
      >
        <div style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
          <Eyebrow>Teklif</Eyebrow>
          <h2 id="brand-heading" style={{ margin: 0, fontSize: 30, lineHeight: 1.15 }}>
            Projenizi konuşalım
            <span style={{ color: 'var(--hd-accent)' }}>.</span>
          </h2>
          <p style={{ margin: 0, maxWidth: '52ch' }}>
            Yazılı teklif bir iş günü içinde gelir; fiyat ve takvim baştan bellidir.
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button variant={UIVariant.ACCENT}>Teklif alın</Button>
            <Button variant={UIVariant.ON_BRAND}>WhatsApp</Button>
          </div>
        </div>
      </BrandSurface>
    ),
    /* Centred, the dot grid on both sides, as in the share image. */
    centeredWide: (
      <BrandSurface aria-label="Tanıtım" dots="both">
        <div style={{ display: 'grid', gap: 12, justifyItems: 'center', textAlign: 'center' }}>
          <Eyebrow align="center">Yazılım · Kurumsal site</Eyebrow>
          <p style={{ margin: 0, fontSize: 30, lineHeight: 1.15 }}>
            Hızlı ve güvenilir yazılım
            <span style={{ color: 'var(--hd-accent)' }}>.</span>
          </p>
        </div>
      </BrandSurface>
    ),
    plain: (
      <BrandSurface as="div" glow="none" dots="none">
        Düz bant: yalnızca degrade.
      </BrandSurface>
    ),
  },
  BrandBlueprint: {
    default: (
      <BrandSurface as="div" glow="none" dots="none">
        <div style={{ width: 96 }}>
          <BrandBlueprint shape={logos.mark} />
        </div>
      </BrandSurface>
    ),
  },
  Breadcrumb: {
    default: (
      <Breadcrumb
        items={[
          { label: 'Ana sayfa', href: '#' },
          { label: 'Fren sistemi', href: '#' },
          { label: 'Fren balatası' },
        ]}
      />
    ),
  },
  Card: {
    default: (
      <Card>
        <CardBody>Kart gövdesi</CardBody>
      </Card>
    ),
    interactive: (
      <Card isInteractive>
        <CardBody>Tıklanabilir kart</CardBody>
      </Card>
    ),
  },
  CardBody: {
    default: (
      <Card>
        <CardBody>Gövde bölümü</CardBody>
      </Card>
    ),
  },
  CardFooter: {
    default: (
      <Card>
        <CardBody>Gövde</CardBody>
        <CardFooter>
          <Price value="1.250" />
        </CardFooter>
      </Card>
    ),
  },
  /* GERCEK bir `<img>` — ve TEK durum. */
  CardMedia: {
    inset: (
      <Card>
        <CardMedia ratio={1.4} fit="inset">
          <img src={MEDIA_SAMPLE} alt="" />
        </CardMedia>
        <CardBody>sığdırır, %85</CardBody>
      </Card>
    ),
  },
  CardOverlay: {
    default: (
      <Card>
        <CardMedia ratio={1.4}>
          <div style={{ width: '100%', height: '100%', background: 'var(--hd-bg-inset)' }} />
          <CardOverlay position="top-left">
            <Badge tone="danger" variant="solid">
              %20
            </Badge>
          </CardOverlay>
        </CardMedia>
      </Card>
    ),
  },
  StatusDot: {
    neutral: <StatusDot label="Hazır" />,
    pulsing: <StatusDot label="Çalışıyor" isPulsing />,
    info: <StatusDot tone="info" label="Bağlı" />,
    ink: <StatusDot tone="warning" label="Yeniden bağlanıyor" isPulsing />,
    danger: <StatusDot tone="danger" label="Bağlantı yok" />,
  },
  Kbd: {
    single: <Kbd keys={['⌘K']} />,
    combo: <Kbd keys={['Shift', 'Enter']} />,
  },
  CodeBadge: {
    default: <CodeBadge code="P0101" />,
    copyable: <CodeBadge code="P0101" isCopyable size="lg" />,
    interactive: <CodeBadge code="A3" size="xs" onClick={noop} label="A3 kaynağını aç" />,
  },
  CopyField: { default: <CopyField value="SP-2026-000123" /> },
  Divider: { plain: <Divider />, labelled: <Divider label="veya" /> },
  Eyebrow: {
    start: <Eyebrow>Hizmetler</Eyebrow>,
    center: <Eyebrow align="center">Sektör · Çözüm</Eyebrow>,
    onBrand: (
      <BrandSurface as="div" glow="none" dots="none">
        <Eyebrow>Teklif</Eyebrow>
      </BrandSurface>
    ),
  },
  Directory: {
    default: (
      <Directory>
        <DirectoryGroup label="A" meta="2 marka">
          <DirectoryRow href="#" name="Audi" />
          <DirectoryRow href="#" name="Alfa Romeo" />
        </DirectoryGroup>
      </Directory>
    ),
  },
  DirectoryGroup: {
    default: (
      <Directory>
        <DirectoryGroup label="B" href="#" meta="1 marka">
          <DirectoryRow href="#" name="BMW" />
        </DirectoryGroup>
      </Directory>
    ),
  },
  DirectoryRow: {
    marker: (
      <Directory>
        <DirectoryGroup label="B">
          <DirectoryRow href="#" name="BMW" marker={<Badge>OEM</Badge>} />
        </DirectoryGroup>
      </Directory>
    ),
  },
  DirectoryJump: {
    default: <DirectoryJump labels={['A', 'B', 'C', 'D']} toId={label => `grup-${label}`} />,
  },
  EmptyState: {
    default: <EmptyState title="Sonuç bulunamadı" description="Süzgeçleri genişletmeyi deneyin." />,
    error: (
      <EmptyState
        tone="error"
        title="Liste yüklenemedi"
        description="Bağlantı kurulamadı."
        action={<Button>Yeniden dene</Button>}
      />
    ),
    withAction: (
      <EmptyState
        title="Henüz müşteri yok"
        description="İlk müşteriyi ekleyerek başlayın."
        action={<Button variant={UIVariant.ACCENT}>Müşteri ekle</Button>}
      />
    ),
  },
  PageHeader: {
    default: (
      <PageHeader
        title="Siparişlerim"
        description="Son 12 ayın siparişleri"
        actions={<Button variant={UIVariant.SECONDARY}>Dışa aktar</Button>}
      />
    ),
  },
  Panel: {
    default: <Panel title="İletişim bilgileri">Gövde</Panel>,
    withFooter: (
      <Panel title="Fatura adresi" footer={<Button>Kaydet</Button>}>
        Gövde
      </Panel>
    ),
    /* NOBETCI: dip seridi `PanelForm`un sutununda bitmeli. */
    /* Ad `Wide` ile BITIYOR: hucre satirin tamamini alir (bkz. `playground.css`). */
    formWithFooterWide: (
      <Panel title="Fatura adresi" footer={<Button>Kaydet</Button>}>
        <PanelForm>
          <Field label="Adres başlığı">{props => <Input {...props} />}</Field>
          <Field label="Şehir">{props => <Input {...props} />}</Field>
        </PanelForm>
      </Panel>
    ),
  },
  PanelForm: {
    default: (
      <Panel title="Bilgiler">
        <PanelForm columns={2}>
          <Field label="Ad">{props => <Input {...props} />}</Field>
          <Field label="Soyad">{props => <Input {...props} />}</Field>
        </PanelForm>
      </Panel>
    ),
  },
  PanelRow: {
    default: (
      <Panel title="Özet">
        <PanelRow>Ara toplam</PanelRow>
        <PanelRow>Kargo</PanelRow>
      </Panel>
    ),
  },
  Price: {
    default: <Price value="1.250" />,
    discounted: <Price value="1.250" listValue="1.500" discountPercent={17} />,
    large: <Price value="12.499" size="xl" />,
  },
  Rating: {
    default: <Rating value={4.5} count={128} />,
    small: <Rating value={3} size="sm" />,
  },
  SectionHeader: {
    default: (
      <SectionHeader
        overline="Kampanya"
        title="Öne çıkan ürünler"
        description="Bu hafta en çok tercih edilenler"
      />
    ),
  },
  Skeleton: {
    block: <Skeleton height={72} />,
    text: <Skeleton variant="text" lines={3} />,
    circle: <Skeleton variant="circle" width={48} height={48} />,
  },
  Spinner: { small: <Spinner size="sm" />, medium: <Spinner />, large: <Spinner size="lg" /> },
  Tabs: {
    card: (
      <Tabs
        variant="card"
        size="lg"
        isEveryPanelRendered
        ariaLabel="Ürün bilgisi"
        items={[
          { id: 'specs', label: 'Teknik özellikler', content: 'Özellik tablosu' },
          { id: 'numbers', label: 'Parça numaraları', count: 2, content: 'Numara listesi' },
          { id: 'vehicles', label: 'Uyumlu araçlar', count: 7, content: 'Araç tablosu' },
        ]}
      />
    ),
    withPanel: (
      <Tabs
        ariaLabel="Ürün bilgisi"
        items={[
          { id: 'a', label: 'Açıklama', content: 'Ürün açıklaması' },
          { id: 'b', label: 'Uyumluluk', count: 12, content: 'Uyumlu araçlar' },
          { id: 'c', label: 'Yorumlar', count: 3, content: 'Yorumlar' },
        ]}
      />
    ),
  },
  Tile: {
    default: <Tile label="Ana sayfa" href="#" icon={<HouseFill aria-hidden />} />,
    active: <Tile label="Garajım" href="#" icon={<HouseFill aria-hidden />} isActive />,
  },

  Disclosure: {
    framed: (
      <Disclosure summary="Düşündü · 3 araç" meta="2,4 sn" isDefaultOpen>
        Bağlam haritası okundu, iki kaynak tarandı.
      </Disclosure>
    ),
    plain: (
      <Disclosure variant="plain" summary="Ayrıntılar">
        Kapalı başlar.
      </Disclosure>
    ),
    disabled: (
      <Disclosure summary="Kapalı bölüm" isDisabled>
        Gövde
      </Disclosure>
    ),
  },
  Accordion: {
    multiple: (
      <Accordion
        defaultOpenIds={['a']}
        items={[
          { id: 'a', title: 'Kargo ne zaman çıkar?', content: 'Saat 16:00`a kadar aynı gün.' },
          { id: 'b', title: 'İade koşulları', meta: '2 madde', content: 'On dört gün içinde.' },
          { id: 'c', title: 'Ödeme seçenekleri', content: 'Kredi kartı, havale/EFT.' },
        ]}
      />
    ),
    singleOpen: (
      <Accordion
        isSingle
        defaultOpenIds={['a']}
        items={[
          { id: 'a', title: 'Marka', content: 'Filtre gövdesi' },
          { id: 'b', title: 'Fiyat', content: 'Filtre gövdesi' },
        ]}
      />
    ),
  },
  Switch: {
    default: <Switch label="Kampanya bildirimleri" defaultChecked />,
    hint: <Switch label="Stok uyarısı" hint="Ürün stoğa girince e-posta gönderilir" />,
    labelFirst: <Switch label="Koyu tema" isLabelFirst />,
    disabled: <Switch label="Pasif ayar" disabled />,
    checkedDisabled: <Switch label="Pasif açık ayar" defaultChecked disabled />,
    error: (
      <Switch label="Otomatik yenileme" hint="Her ay kartınızdan" error="Önce bir kart ekleyin" />
    ),
  },
  Progress: {
    determinate: <Progress value={60} label="Yükleme" isValueVisible />,
    withText: (
      <Progress value={60} max={100} label="Yükleme" valueText="3 / 5 dosya" isValueVisible />
    ),
    indeterminate: <Progress label="Yükleme" />,
    ink: <Progress value={92} label="Kota" tone="warning" isValueVisible />,
    danger: <Progress value={35} label="Yükleme" tone="danger" isValueVisible />,
    xsmall: <Progress value={72} label="Bağlam doluluğu" size="xs" />,
  },
  ProgressCircle: {
    determinate: <ProgressCircle value={70} label="Yükleme" isValueVisible />,
    large: <ProgressCircle value={40} label="Yükleme" size={72} isValueVisible />,
    indeterminate: <ProgressCircle label="Yükleme" />,
  },
  Popover: {
    closed: (
      <Popover label="Yardım" trigger={<Button variant={UIVariant.SECONDARY}>Popover aç</Button>}>
        <strong>Uyumluluk nasıl belirlenir?</strong>
        <p style={{ margin: '8px 0 0' }}>Aracın şase numarasından üretici verisi çözümlenir.</p>
      </Popover>
    ),
  },
  Menu: {
    closed: (
      <Menu
        label="Satır eylemleri"
        trigger={<Button variant={UIVariant.SECONDARY}>Eylemler</Button>}
        items={[
          { id: 'copy', label: 'Kopyala', onSelect: noop },
          { id: 'export', label: 'Dışa aktar', onSelect: noop },
          {
            id: 'archive',
            label: 'Arşivle',
            onSelect: noop,
            isDisabled: true,
            disabledReason: 'Açık iş emri var',
          },
          { id: 'delete', label: 'Sil', onSelect: noop, isDanger: true },
        ]}
      />
    ),
  },
  /*
   * Imlec noktasinda ACIK hali — `?solo=ContextMenu`. Izgarada cizilmez: yuzey `position: fixed`
   * ile sayfanin uzerine konumlanir ve komsu bolumlerin ekran goruntusunu orterdi.
   */
  ContextMenu: {
    open: (
      <ContextMenu
        point={{ x: 48, y: 96 }}
        onClose={noop}
        label="Seçim seçenekleri"
        testId="solo-surface"
        header={
          <>
            <strong>Seçim #2</strong> · 12 mum · +1,8 %
          </>
        }
        items={[
          { id: 'copy', label: 'Verisini kopyala', icon: <Clipboard />, onSelect: noop },
          { id: 'zoom', label: 'Yakınlaştır', icon: <ZoomIn />, onSelect: noop },
          { id: 'delete', label: 'Sil', icon: <TrashFill />, onSelect: noop, isDanger: true },
        ]}
      />
    ),
  },
  ToastHub: {
    /* Yigin GORUNUR bir sey kaplamaz; bildirimler `toast.*` ile aciliyor. */
    example: (
      <>
        <ToastHub />
        <NoticesOverDialog />
        <NoticesOverPage />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button variant={UIVariant.SECONDARY} onClick={() => toast.success('Adres kaydedildi')}>
            Başarı
          </Button>
          <Button
            variant={UIVariant.SECONDARY}
            onClick={() =>
              toast.error('Kart reddedildi', {
                description: 'Bankanız işlemi onaylamadı.',
                action: { label: 'Yeniden dene', onClick: noop },
              })
            }
          >
            Hata
          </Button>
        </div>
      </>
    ),
  },

  SegmentedControl: {
    text: (
      <SegmentedControl
        label="Görünüm"
        value="list"
        onChange={noop}
        options={[
          { value: 'list', label: 'Liste' },
          { value: 'grid', label: 'Izgara' },
        ]}
      />
    ),
    triple: (
      <SegmentedControl
        label="Dönem"
        value="year"
        onChange={noop}
        size="sm"
        options={[
          { value: 'week', label: 'Hafta' },
          { value: 'month', label: 'Ay' },
          { value: 'year', label: 'Yıl' },
        ]}
      />
    ),
    invalid: (
      <SegmentedControl
        label="Teslimat"
        value=""
        onChange={noop}
        aria-invalid
        options={[
          { value: 'cargo', label: 'Kargo' },
          { value: 'store', label: 'Mağaza' },
        ]}
      />
    ),
    disabled: (
      <SegmentedControl
        label="Görünüm"
        value="list"
        onChange={noop}
        isDisabled
        options={[
          { value: 'list', label: 'Liste' },
          { value: 'grid', label: 'Izgara' },
        ]}
      />
    ),
    readOnly: (
      <SegmentedControl
        label="Görünüm"
        value="grid"
        onChange={noop}
        isReadOnly
        options={[
          { value: 'list', label: 'Liste' },
          { value: 'grid', label: 'Izgara' },
        ]}
      />
    ),
  },
  Steps: {
    horizontal: (
      <Steps
        label="Ödeme adımları"
        currentIndex={1}
        steps={[
          { id: 'a', label: 'Adres' },
          { id: 'b', label: 'Ödeme' },
          { id: 'c', label: 'Onay' },
        ]}
      />
    ),
    static: (
      <Steps
        label="Kontrol sırası"
        orientation="vertical"
        steps={[
          { id: 'a', label: 'Hava filtresi', description: 'En düşük maliyetli ihtimal' },
          { id: 'b', label: 'Sensör temizliği' },
          { id: 'c', label: 'Sensör değişimi' },
        ]}
      />
    ),
    vertical: (
      <Steps
        label="Sipariş durumu"
        orientation="vertical"
        currentIndex={2}
        steps={[
          { id: 'a', label: 'Alındı', description: 'Sipariş oluşturuldu' },
          { id: 'b', label: 'Hazırlanıyor', description: 'Depoda toplanıyor' },
          { id: 'c', label: 'Kargoda', description: 'Yola çıktı' },
          { id: 'd', label: 'Teslim' },
        ]}
      />
    ),
  },
  FileUpload: {
    empty: (
      <FileUpload
        files={[]}
        onSelect={noop}
        onRemove={noop}
        label="Ruhsat yükleyin"
        dropLabel="Dosyaları buraya bırakın"
        removeLabel="Kaldır"
        hint="PDF ya da JPG, en fazla 5 MB"
      />
    ),
    withFiles: (
      <FileUpload
        files={[
          { id: '1', name: 'ruhsat-on.jpg', size: 240_000 },
          { id: '2', name: 'ruhsat-arka.jpg', size: 910_000, progress: 45 },
          { id: '3', name: 'eski.pdf', size: 12_000_000, error: 'Dosya çok büyük' },
        ]}
        onSelect={noop}
        onRemove={noop}
        label="Ruhsat yükleyin"
        dropLabel="Dosyaları buraya bırakın"
        removeLabel="Kaldır"
      />
    ),
    disabled: (
      <FileUpload
        files={[]}
        onSelect={noop}
        onRemove={noop}
        label="Ruhsat yükleyin"
        dropLabel="Dosyaları buraya bırakın"
        removeLabel="Kaldır"
        hint="Başvuru onaylandıktan sonra yüklenemez"
        isDisabled
      />
    ),
  },

  ScrollArea: {
    scrollable: (
      <ScrollArea label="Uzun metin" maxHeight={120}>
        <p>Satır bir</p>
        <p>Satır iki</p>
        <p>Satır üç</p>
        <p>Satır dört</p>
        <p>Satır beş</p>
      </ScrollArea>
    ),
    /* Solma AÇIK. Galeride bunun bir karşılığı yoktu ve `hasFade` hiçbir yüzeyde çizilmiyordu */
    faded: (
      <ScrollArea label="Solmalı uzun metin" maxHeight={120} hasFade>
        <p>Satır bir</p>
        <p>Satır iki</p>
        <p>Satır üç</p>
        <p>Satır dört</p>
        <p>Satır beş</p>
      </ScrollArea>
    ),
    fits: (
      <ScrollArea label="Kısa metin" maxHeight={400} hasFade>
        <p>Tek satır</p>
      </ScrollArea>
    ),
  },
  StatStrip: {
    pageWide: <StatStrip items={BRAND_FACTS} aria-label="Rakamlarla" />,
    card: (
      <StatStrip
        variant="card"
        aria-label="Cari durum"
        items={[
          { value: <Price value="156.353,00" currency="₺" size="inherit" />, label: 'Bakiye' },
          {
            value: <Price value="1.043.647,00" currency="₺" size="inherit" />,
            label: 'Kullanılabilir limit',
            hint: 'Limit ₺1.200.000,00',
          },
          { value: <Price value="0,00" currency="₺" size="inherit" />, label: 'Vadesi geçen' },
        ]}
      />
    ),
    brandWide: (
      <BrandSurface
        as="div"
        glow="none"
        dots="none"
        footer={<StatStrip variant="brand" items={BRAND_FACTS} />}
      >
        Yüzeyin altındaki şerit.
      </BrandSurface>
    ),
  },
  Stat: {
    up: <Stat label="Bugünkü sipariş" value="128" delta="%12" trend="up" description="düne göre" />,
    down: (
      <Stat
        label="İade oranı"
        value="%3,4"
        delta="%0,8"
        trend="down"
        isUpPositive={false}
        description="geçen haftaya göre"
      />
    ),
    flat: <Stat label="Aktif kullanıcı" value="1.204" delta="0" trend="flat" />,
    inline: <Stat label="Gecikme" value="412" unit="ms" variant="inline" />,
    valueOnly: <Stat label="Toplam ürün" value="12.480" unit="adet" />,
    /* Kutusuz olcum: kendi zemini olan bandin uzerinde kullanilir. */
    plain: <Stat variant="plain" label="Toplam ürün" value="12.480" unit="adet" />,
  },
  SummaryCard: {
    default: (
      <SummaryCard
        title="Periyodik Bakım (Yağ + Filtreler)"
        href="#"
        description="Motor yağı, yağ filtresi, hava filtresi, polen filtresi ve genel kontrol."
        meta={<Badge tone="info">1.500 – 18.000 TL</Badge>}
      />
    ),
    withMedia: (
      <SummaryCard
        title="Araba titriyor"
        href="#"
        headingLevel={2}
        description="Buji, bobin veya motor takozu kaynaklı olabilir."
        media={<HeartFill />}
      />
    ),
  },
  TotalsList: {
    cart: (
      <TotalsList
        items={[
          { term: 'Liste toplamı', description: <Price value="12.480,00" size="sm" /> },
          { term: 'İskonto', description: <Price value="-1.248,00" size="sm" /> },
          {
            term: 'Kargo',
            description: (
              <Badge tone="info" variant="soft">
                Ücretsiz
              </Badge>
            ),
          },
          { term: 'KDV (%20)', description: <Price value="2.246,40" size="sm" /> },
          {
            term: 'Genel toplam',
            description: <Price value="13.478,40" size="lg" />,
            isTotal: true,
          },
        ]}
      />
    ),
  },
  Timeline: {
    default: (
      <Timeline
        label="Sipariş geçmişi"
        events={[
          { id: '1', title: 'Sipariş alındı', time: '12 Mart 09:14', status: 'done' },
          { id: '2', title: 'Hazırlanıyor', time: '12 Mart 11:02', status: 'current' },
          { id: '3', title: 'Kargoya verildi', status: 'pending' },
        ]}
      />
    ),
    failed: (
      <Timeline
        label="Ödeme geçmişi"
        events={[
          { id: '1', title: 'Ödeme denendi', time: '12 Mart 09:14', status: 'failed' },
          { id: '2', title: 'Yeniden denendi', time: '12 Mart 09:20', status: 'done' },
        ]}
      />
    ),
  },
  TagInput: {
    withTags: (
      <TagInput
        value={['fren balatası', 'OEM']}
        onChange={noop}
        label="Etiketler"
        removeLabel="Kaldır"
        placeholder="Etiket ekleyin"
      />
    ),
    empty: (
      <TagInput
        value={[]}
        onChange={noop}
        label="Etiketler"
        removeLabel="Kaldır"
        placeholder="Etiket ekleyin"
      />
    ),
    readOnly: (
      <TagInput
        value={['fren balatası', 'OEM']}
        onChange={noop}
        label="Etiketler"
        removeLabel="Kaldır"
        isReadOnly
      />
    ),
  },

  DateField: {
    default: <DateField aria-label="Doğum tarihi" defaultValue="1990-05-12" />,
    month: <DateField type="month" aria-label="Dönem" defaultValue="2026-03" />,
    disabled: <DateField aria-label="Tarih" defaultValue="2026-03-01" disabled />,
    small: <DateField aria-label="Tarih" defaultValue="2026-03-01" size="sm" />,
  },
  DateRange: {
    default: (
      <DateRange
        value={{ start: '2026-03-01', end: '2026-03-14' }}
        onChange={noop}
        startLabel="Başlangıç"
        endLabel="Bitiş"
        isSummaryVisible
      />
    ),
    empty: (
      <DateRange
        value={{ start: '', end: '' }}
        onChange={noop}
        startLabel="Başlangıç"
        endLabel="Bitiş"
      />
    ),
    small: (
      <DateRange
        value={{ start: '2026-03-01', end: '2026-03-14' }}
        onChange={noop}
        startLabel="Başlangıç"
        endLabel="Bitiş"
        separator="→"
        size="sm"
      />
    ),
  },
  Carousel: {
    default: (
      <Carousel
        label="Öne çıkan ürünler"
        previousLabel="Önceki"
        nextLabel="Sonraki"
        formatDotLabel={(index, total) => `${total} sayfadan ${index}.`}
        itemWidth={160}
      >
        <Card>
          <CardBody>Kart 1</CardBody>
        </Card>
        <Card>
          <CardBody>Kart 2</CardBody>
        </Card>
        <Card>
          <CardBody>Kart 3</CardBody>
        </Card>
        <Card>
          <CardBody>Kart 4</CardBody>
        </Card>
        <Card>
          <CardBody>Kart 5</CardBody>
        </Card>
      </Carousel>
    ),
  },

  SkeletonCard: { default: <SkeletonCard /> },
  SkeletonRows: { default: <SkeletonRows count={3} /> },
  SkeletonTable: { default: <SkeletonTable count={3} columns={3} /> },
  SkeletonProductCard: {
    default: (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
          gap: 16,
        }}
      >
        <SkeletonProductCard count={3} />
      </div>
    ),
  },
  SkeletonProductRow: { default: <SkeletonProductRow count={3} /> },
  SkeletonProductDetail: { default: <SkeletonProductDetail /> },
  SkeletonStatCard: {
    rowWide: (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 16,
        }}
      >
        <SkeletonStatCard count={3} />
      </div>
    ),
  },
  FavoriteToggle: {
    states: (
      <div style={{ display: 'flex', gap: 8 }}>
        <FavoriteToggle isActive={false} onChange={() => {}} productName="Ön far (sol)" />
        <FavoriteToggle isActive onChange={() => {}} productName="Ön far (sol)" />
        <FavoriteToggle isActive icon="star" variant="secondary" size="sm" onChange={() => {}} />
      </div>
    ),
  },
  VehicleTypeTile: {
    sizes: (
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
        {(['xs', 'sm', 'md', 'lg'] as const).map(size => (
          <VehicleTypeTile
            key={size}
            name="Daily Şasi"
            src={VEHICLE_IMAGE}
            size={size}
            hasCaption={size !== 'xs'}
            details={[
              { label: 'Segment', value: 'Hafif ticari' },
              { label: 'Modeller', value: '35S – 72C' },
              { label: 'Motorlar', value: 'F1A, F1C' },
              { label: 'Yıllar', value: '2014–2024' },
              { label: 'Ürün', value: '412' },
            ]}
          />
        ))}
      </div>
    ),
  },
  DealerPrice: {
    sizes: (
      <div style={{ display: 'grid', gap: 24 }}>
        <DealerPrice
          size="lg"
          currency="₺"
          net="1.221,80"
          netWithVat="1.466,16"
          list="1.490,00"
          listWithVat="1.788,00"
          discountPercent={18}
          discountAmount="268,20"
          breakdown={[
            { label: 'Bayi grubu', value: '%10' },
            { label: 'Kampanya', value: '%8' },
          ]}
        />
        <DealerPrice
          currency="₺"
          net="1.221,80"
          netWithVat="1.466,16"
          list="1.490,00"
          discountPercent={18}
          discountAmount="268,20"
          breakdown={[{ label: 'Bayi grubu', value: '%18' }]}
        />
        <DealerPrice size="sm" align="end" currency="₺" net="1.221,80" netWithVat="1.466,16" />
        <DealerPrice signIn={<TextLink href="#giris">Fiyat için giriş yapın</TextLink>} />
      </div>
    ),
  },
  InstallmentTable: {
    default: (
      <InstallmentTable label="Taksit seçenekleri" currency="₺" families={INSTALLMENT_FAMILIES} />
    ),
    compact: (
      <InstallmentTable
        label="Taksit seçenekleri"
        currency="₺"
        layout="compact"
        families={INSTALLMENT_FAMILIES}
      />
    ),
  },
  PageContainer: {
    default: (
      <PageContainer size="narrow" spacing="md">
        <PageSection title="Çok satanlar" description="Son 30 günün en çok sipariş edilenleri.">
          <Skeleton height={48} />
        </PageSection>
        <PageSection title="Yeni gelenler">
          <Skeleton height={48} />
        </PageSection>
      </PageContainer>
    ),
  },
  PageSection: {
    default: (
      <PageSection title="Uyumlu araçlar" action={<TextLink href="#tumu">Tümünü gör</TextLink>}>
        <VehicleTypeList
          variant="tile"
          tileSize="sm"
          max={3}
          types={['Daily Şasi', 'Daily Panelvan', 'Eurocargo', 'Stralis'].map(name => ({
            name,
            src: VEHICLE_IMAGE,
          }))}
        />
      </PageSection>
    ),
  },

  // --- Kipsel (yalnızca `?solo=`) ---
  Modal: {
    default: (
      <Modal
        isOpen
        onClose={noop}
        title="Adresi sil"
        description="Bu adres siparişlerinizde görünmeye devam eder."
        footer={
          <>
            <Button variant={UIVariant.SECONDARY}>Vazgeç</Button>
            <Button variant={UIVariant.DANGER}>Sil</Button>
          </>
        }
      >
        Gövde metni.
      </Modal>
    ),
    /*
     * ⚠ ÜST KATMAN SENARYOSU — süs değil, nöbetçi. `<dialog>.showModal()` elemanı üst katmana taşır
     * ve orası `z-index`ten bağımsız olarak her…
     */
    withMenu: (
      <Modal isOpen onClose={noop} title="Satırı düzenle">
        <Menu
          label="Satır eylemleri"
          trigger={<Button variant={UIVariant.SECONDARY}>Eylemler</Button>}
          items={[
            { id: 'copy', label: 'Kopyala', onSelect: noop },
            { id: 'delete', label: 'Sil', onSelect: noop, isDanger: true },
          ]}
        />
      </Modal>
    ),
  },
  BottomSheet: {
    default: (
      <BottomSheet title="Sıralama" onClose={noop}>
        Panel gövdesi
      </BottomSheet>
    ),
  },
  Drawer: {
    default: (
      <Drawer
        isOpen
        onClose={noop}
        title="Filtreler"
        footer={
          <>
            <Button variant={UIVariant.GHOST}>Temizle</Button>
            <Button variant={UIVariant.PRIMARY}>128 ürünü göster</Button>
          </>
        }
      >
        Filtre gövdesi
      </Drawer>
    ),
  },
  CommandPalette: {
    default: (
      <CommandPalette
        isOpen
        onClose={noop}
        label="Komut paleti"
        searchPlaceholder="Komut ara"
        emptyMessage="Sonuç yok"
        items={[
          {
            id: 'orders',
            label: 'Siparişler',
            group: 'Gezinme',
            description: '/siparisler',
            shortcut: 'G S',
            onSelect: noop,
          },
          { id: 'products', label: 'Ürünler', group: 'Gezinme', onSelect: noop },
          { id: 'new', label: 'Yeni ürün ekle', group: 'Eylemler', onSelect: noop },
        ]}
      />
    ),
  },
  ConfirmDialog: {
    default: (
      <ConfirmDialog
        isOpen
        onClose={noop}
        onConfirm={noop}
        title="Kaydı sil"
        description="Bu işlem geri alınamaz."
        confirmLabel="Sil"
      />
    ),
  },
  PromptDialog: {
    default: (
      <PromptDialog
        isOpen
        onClose={noop}
        onSubmit={noop}
        title="Not ekle"
        label="Sipariş notu"
        hint="En fazla 200 karakter"
      />
    ),
  },

  // --- Veri ---
  Table: {
    default: (
      <Table hasRowHover>
        <thead>
          <tr>
            <th scope="col">Kod</th>
            <th scope="col">Ad</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>SP-1</td>
            <td>Fren balatası</td>
          </tr>
          <tr>
            <td>SP-2</td>
            <td>Fren diski</td>
          </tr>
        </tbody>
      </Table>
    ),
  },
  TableScroller: {
    default: (
      <>
        <LinkInLastRow />
        <TableScroller>
          <Table>
            <tbody>
              <tr>
                <td>Kaydırma kutusu içinde</td>
              </tr>
            </tbody>
          </Table>
        </TableScroller>
      </>
    ),
  },
  DataTable: {
    products: (
      <div style={{ maxWidth: 720 }}>
        <DataTable
          label="Ürünler"
          rows={[
            { id: '1', name: 'Ön far (sol) – Stralis / S-Way / Trakker', code: '428959612' },
            { id: '2', name: 'Fren balatası ön takım', code: '2995815' },
          ]}
          getRowKey={row => row.id}
          onRowActivate={() => {}}
          columns={productColumns<{ id: string; name: string; code: string }>({
            product: row => ({
              name: row.name,
              href: `#${row.id}`,
              partNumber: row.code,
              image: <img src={VEHICLE_IMAGE} alt="" />,
              preview: <img src={VEHICLE_IMAGE} alt="" />,
              brand: 'IVECO',
              vehicleTypes: ['Daily Şasi', 'Daily Panelvan', 'Eurocargo'],
              stock: <StockStatus tone="available" label="Stokta (24)" />,
              price: (
                <DealerPrice
                  size="sm"
                  align="end"
                  currency="₺"
                  net="1.221,80"
                  netWithVat="1.466,16"
                />
              ),
            }),
            listPrice: () => (
              <s>
                <Price value="1.490,00" currency="₺" size="inherit" />
              </s>
            ),
            discount: () => (
              <Badge tone="danger" variant="solid">
                %18
              </Badge>
            ),
            favorite: row => (
              <FavoriteToggle
                size="sm"
                isActive={row.id === '1'}
                onChange={() => {}}
                productName={row.name}
              />
            ),
            action: row => <AddToCart size="sm" productName={row.name} onAdd={() => {}} />,
          })}
        />
      </div>
    ),
    rows: (
      <DataTable columns={COLUMNS}>
        <DataTableRow>
          <td>SP-1</td>
          <td>Fren balatası</td>
          <td />
        </DataTableRow>
      </DataTable>
    ),
    loading: <DataTable columns={COLUMNS} isLoading />,
    empty: <DataTable columns={COLUMNS} />,
    error: <DataTable columns={COLUMNS} error="Liste yüklenemedi" />,
    sortable: (
      <DataTable
        columns={[
          { key: 'code', label: 'Kod', isSortable: true, ariaSort: 'ascending', isSticky: true },
          { key: 'name', label: 'Ad', isSortable: true },
          { key: 'actions', srLabel: 'Eylemler' },
        ]}
        onSort={noop}
        bulkBar={<span>2 satır seçildi</span>}
      >
        <DataTableRow>
          <td>SP-1</td>
          <td>Fren balatası</td>
          <td />
        </DataTableRow>
      </DataTable>
    ),
    dataMode: (
      <DataTable
        label="Parçalar"
        columns={PART_COLUMNS}
        rows={PARTS}
        getRowKey={part => part.code}
        columnMenu={<DataTableColumnMenu />}
        density="compact"
        isVirtualized
        onRowActivate={noop}
      />
    ),
  },
  DataTableColumnMenu: {
    default: (
      <DataTable
        label="Parçalar"
        columns={PART_COLUMNS.slice(0, 3)}
        rows={PARTS.slice(0, 5)}
        getRowKey={part => part.code}
        columnMenu={<DataTableColumnMenu />}
        density="compact"
      />
    ),
  },
  DataTableRow: {
    warning: (
      <DataTable columns={COLUMNS}>
        <DataTableRow isWarning>
          <td>SP-9</td>
          <td>Kritik stok</td>
          <td />
        </DataTableRow>
      </DataTable>
    ),
  },
  FilterBar: {
    /* Seritte tek olcu: `Input` da `Select` gibi `sm` (36px). */
    default: (
      <FilterBar onSubmit={noop} actions={<Button size={UISize.SMALL}>Uygula</Button>}>
        <FilterBarField>
          <Input aria-label="Ara" placeholder="Kod ya da ad" size="sm" />
        </FilterBarField>
        <FilterBarField>
          <Select options={OPTIONS} value="a" onChange={noop} label="Durum" size="sm" />
        </FilterBarField>
      </FilterBar>
    ),
    /* KARISIK YUKSEKLIKLER — seridin en zor hali ve tek gorsel nobetcisi. */
    mixed: (
      <FilterBar onSubmit={noop} actions={<Button>Uygula</Button>}>
        <FilterBarField isWide>
          <Input aria-label="Ara" placeholder="Kod ya da ad" />
        </FilterBarField>
        <FilterBarField>
          <Select options={OPTIONS} value="a" onChange={noop} label="Durum" size="sm" />
        </FilterBarField>
        <FilterBarField>
          <Field label="Depo kodu" hint="Örn. IST-01">
            {props => <Input {...props} placeholder="IST-01" />}
          </Field>
        </FilterBarField>
      </FilterBar>
    ),
  },
  FilterBarField: {
    wide: (
      <FilterBar onSubmit={noop}>
        <FilterBarField isWide>
          <Input aria-label="Ara" placeholder="Geniş alan" />
        </FilterBarField>
      </FilterBar>
    ),
  },
  // --- Grafikler (@handijitcom/ui/charts) ---
  LineChart: {
    twoSeries: (
      <LineChart
        label="Aylık gelir ve gider"
        xKey="month"
        xLabel="Ay"
        data={MONTHLY}
        series={[
          { key: 'revenue', label: 'Gelir' },
          { key: 'cost', label: 'Gider' },
        ]}
        hasPoints
      />
    ),
    gap: (
      <LineChart
        label="Eksik veriyle günlük ziyaret"
        xKey="day"
        data={[
          { day: 1, visits: 120 },
          { day: 2, visits: 180 },
          { day: 3, visits: null },
          { day: 4, visits: 160 },
          { day: 5, visits: 210 },
          { day: 6, visits: 190 },
        ]}
        series={[{ key: 'visits', label: 'Ziyaret' }]}
        height={200}
      />
    ),
  },
  AreaChart: {
    stacked: (
      <AreaChart
        label="Kanala göre trafik"
        xKey="month"
        data={MONTHLY}
        series={[
          { key: 'revenue', label: 'Organik' },
          { key: 'cost', label: 'Ücretli' },
        ]}
        isStacked
      />
    ),
  },
  BarChart: {
    grouped: (
      <BarChart
        label="Çeyreklik satış"
        xKey="month"
        data={MONTHLY.slice(0, 6)}
        series={[
          { key: 'revenue', label: 'Bu yıl' },
          { key: 'cost', label: 'Geçen yıl' },
        ]}
      />
    ),
    horizontal: (
      <BarChart
        label="Kategoriye göre stok"
        xKey="name"
        data={[
          { name: 'Fren balatası', stock: 420 },
          { name: 'Yağ filtresi', stock: 310 },
          { name: 'Ateşleme bujisi uzun adlı kategori', stock: 180 },
          { name: 'Silecek', stock: -40 },
        ]}
        series={[{ key: 'stock', label: 'Stok' }]}
        orientation="horizontal"
        height={220}
      />
    ),
  },
  ComposedChart: {
    default: (
      <ComposedChart
        label="Sipariş adedi ve dönüşüm oranı"
        xKey="month"
        data={MONTHLY}
        series={[
          { key: 'revenue', label: 'Sipariş', type: 'bar' },
          {
            key: 'rate',
            label: 'Dönüşüm %',
            type: 'line',
            axis: 'right',
            format: value => `%${value}`,
          },
        ]}
      />
    ),
  },
  PieChart: {
    donut: (
      <PieChart
        label="Kategoriye göre ciro"
        valueLabel="Ciro"
        centerLabel="Toplam"
        data={[
          { id: 'brake', label: 'Fren', value: 4200 },
          { id: 'filter', label: 'Filtre', value: 3100 },
          { id: 'ignition', label: 'Ateşleme', value: 1800 },
          { id: 'body', label: 'Kaporta', value: 1200 },
          { id: 'other', label: 'Diğer', value: 650 },
        ]}
      />
    ),
    pie: (
      <PieChart
        label="Ödeme yöntemi"
        valueLabel="Sipariş"
        variant="pie"
        height={220}
        data={[
          { id: 'card', label: 'Kart', value: 72 },
          { id: 'transfer', label: 'Havale', value: 18 },
          { id: 'cod', label: 'Kapıda', value: 10 },
        ]}
      />
    ),
  },
  ScatterPlot: {
    bubble: (
      <ScatterPlot
        label="Fiyat ve satış ilişkisi"
        xLabel="Fiyat (₺)"
        yLabel="Aylık satış"
        sizeLabel="Stok"
        series={[
          {
            id: 'oem',
            label: 'Orijinal',
            data: [
              { x: 420, y: 38, size: 120, label: 'Fren balatası' },
              { x: 960, y: 22, size: 40, label: 'Amortisör' },
              { x: 180, y: 64, size: 300, label: 'Yağ filtresi' },
              { x: 1450, y: 9, size: 18, label: 'Debriyaj seti' },
            ],
          },
          {
            id: 'alt',
            label: 'Muadil',
            data: [
              { x: 260, y: 71, size: 210, label: 'Fren balatası' },
              { x: 610, y: 35, size: 90, label: 'Amortisör' },
              { x: 95, y: 112, size: 500, label: 'Yağ filtresi' },
              { x: 880, y: 17, size: 30, label: 'Debriyaj seti' },
            ],
          },
        ]}
      />
    ),
  },
  Heatmap: {
    default: (
      <Heatmap
        label="Gün ve saate göre sipariş"
        valueLabel="Sipariş"
        columns={HOURS}
        rows={WEEKDAYS}
        values={ORDERS_BY_HOUR}
      />
    ),
  },
  BoxPlot: {
    default: (
      <BoxPlot
        label="Kargo firmasına göre teslim süresi (gün)"
        groupLabel="Kargo firması"
        groups={CARRIER_DAYS}
        labels={{
          min: 'En küçük',
          q1: '1. çeyrek',
          median: 'Medyan',
          q3: '3. çeyrek',
          max: 'En büyük',
          outliers: 'Aykırı',
          count: 'Gözlem',
        }}
      />
    ),
  },
  Histogram: {
    default: (
      <Histogram
        label="Teslim süresinin dağılımı"
        valueLabel="Teslim süresi (gün)"
        countLabel="Sipariş"
        values={DELIVERY_DAYS}
      />
    ),
  },
  RadarChart: {
    default: (
      <RadarChart
        label="Tedarikçi karşılaştırması"
        max={100}
        axes={[
          { key: 'price', label: 'Fiyat' },
          { key: 'speed', label: 'Teslim hızı' },
          { key: 'quality', label: 'Kalite' },
          { key: 'stock', label: 'Stok derinliği' },
          { key: 'returns', label: 'İade kolaylığı' },
          { key: 'support', label: 'Destek' },
        ]}
        series={[
          {
            id: 'a',
            label: 'Tedarikçi A',
            values: { price: 82, speed: 64, quality: 71, stock: 90, returns: 55, support: 60 },
          },
          {
            id: 'b',
            label: 'Tedarikçi B',
            values: { price: 58, speed: 88, quality: 84, stock: 47, returns: 76, support: null },
          },
        ]}
      />
    ),
  },
  // --- Takvim (@handijitcom/ui/calendar) ---
  Calendar: {
    week: (
      <Calendar
        label="Ders planı"
        days={WEEK_DAYS}
        events={LESSONS.map(({ resourceId: _room, ...lesson }) => lesson)}
        startTime="08:00"
        endTime="18:00"
        onEventChange={noop}
        onEventOpen={noop}
      />
    ),
    resources: (
      <Calendar
        label="Ders planı — derslikler"
        days={WEEK_DAYS.slice(0, 3)}
        resources={ROOMS}
        events={LESSONS}
        startTime="08:00"
        endTime="16:00"
        onEventChange={noop}
      />
    ),
    dayPlan: (
      <Calendar
        label="Gün planı — teknisyenler"
        days={WEEK_DAYS.slice(0, 1)}
        resources={[
          { id: 'r1', label: 'Ali Yılmaz', detail: '7 / 8 iş · %88', tone: 'warning' },
          { id: 'r2', label: 'Ayşe Kaya', detail: '3 / 8 iş · %38' },
        ]}
        bands={[
          { label: 'Sabah', start: '08:00', end: '12:00' },
          { label: 'Öğle', start: '12:00', end: '17:00' },
          { label: 'Akşam', start: '17:00', end: '20:00' },
        ]}
        events={LESSONS.filter(lesson => lesson.start.startsWith(WEEK_DAYS[0].date))}
        startTime="08:00"
        endTime="20:00"
        onEventChange={noop}
      />
    ),
    steps: (
      <Calendar
        label="Gün planı — adımlı randevu"
        days={WEEK_DAYS.slice(0, 1)}
        resources={[
          { id: 'r1', label: 'Ali Yılmaz' },
          { id: 'r2', label: 'Koltuk 2' },
        ]}
        events={STEPS}
        startTime="09:00"
        endTime="13:00"
        onEventChange={noop}
      />
    ),
    timeline: (
      <Calendar
        label="Kiralama takvimi"
        view="timeline"
        days={FLEET_DAYS}
        resources={FLEET}
        events={RENTALS}
        onEventChange={noop}
        onEventOpen={noop}
        onSlotSelect={noop}
      />
    ),
    month: (
      <Calendar
        label="Vade takvimi"
        view="month"
        days={MONTH_DAYS}
        events={DUES}
        weekdays={['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']}
        selectedDate="2026-11-12"
        onDaySelect={noop}
      />
    ),
  },
  // --- Sohbet (@handijitcom/ui/chat) ---
  AppBar: {
    default: (
      <AppBar
        brand={
          <>
            <StarFill aria-hidden /> Acme Chat
          </>
        }
        start={<StatusDot tone="info" label="Bağlı" />}
        end={
          <>
            <IconButton icon={<MoonStarsFill aria-hidden />} label="Tema" size="sm" />
            <Button variant={UIVariant.SECONDARY} size={UISize.XSMALL} shape="pill">
              Sohbeti bitir
            </Button>
          </>
        }
      />
    ),
  },
  ChatThread: {
    default: (
      <div style={{ height: 360, border: '1px solid var(--hd-border)', borderRadius: 12 }}>
        <ChatThread
          dock={
            <PromptInput
              value=""
              onChange={noop}
              onSubmit={noop}
              placeholder="Mesajınızı yazın…"
              hint={
                <>
                  <Kbd keys={['Enter']} /> gönder · <Kbd keys={['Shift', 'Enter']} /> yeni satır
                </>
              }
            />
          }
        >
          <ChatMessage author="user">Bağlam penceresini özetler misin?</ChatMessage>
          <ChatMessage
            author="assistant"
            avatar={
              <Avatar name="Asistan" icon={<StarFill />} tone="brand" shape="rounded" size="sm" />
            }
          >
            <Prose>
              <p>
                Pencerede üç bölüm var: önek, harita ve tur içi geçmiş{' '}
                <Citation index={1} href="#k1" />.
              </p>
            </Prose>
          </ChatMessage>
        </ChatThread>
      </div>
    ),
  },
  ChatMessage: {
    user: <ChatMessage author="user">Bir soru, iki satır{'\n'}ikinci satır</ChatMessage>,
    assistant: (
      <ChatMessage
        author="assistant"
        avatar={
          <Avatar name="Asistan" icon={<StarFill />} tone="brand" shape="rounded" size="sm" />
        }
        actions={
          <MessageActions meta="2,4 sn · 412 belirteç">
            <IconButton icon={<Clipboard aria-hidden />} label="Kopyala" size="sm" />
            <IconButton icon={<ArrowRepeat aria-hidden />} label="Yeniden dene" size="sm" />
          </MessageActions>
        }
      >
        <Prose>
          <p>Yanıtın gövdesi.</p>
        </Prose>
      </ChatMessage>
    ),
  },
  PromptInput: {
    empty: <PromptInput value="" onChange={noop} onSubmit={noop} placeholder="Mesajınızı yazın…" />,
    filled: (
      <PromptInput
        value="Bu kodu açıkla"
        onChange={noop}
        onSubmit={noop}
        placeholder="Mesajınızı yazın…"
      />
    ),
    busy: (
      <PromptInput
        value=""
        onChange={noop}
        onSubmit={noop}
        onStop={noop}
        isBusy
        placeholder="Mesajınızı yazın…"
      />
    ),
    disabled: (
      <PromptInput
        value=""
        onChange={noop}
        onSubmit={noop}
        isDisabled
        placeholder="Bağlantı bekleniyor"
      />
    ),
  },
  PromptSuggestions: {
    default: (
      <PromptSuggestions
        label="Örnek istemler"
        items={[
          { id: 'a', label: 'Bir dosyayı özetle', description: 'Uzun bir metni kısalt' },
          { id: 'b', label: 'Hatayı bul', description: 'Yığın izini yorumla' },
          { id: 'c', label: 'Test yaz', description: 'Bir fonksiyon için' },
        ]}
        onPick={noop}
      />
    ),
  },
  Prose: {
    default: (
      <Prose>
        <h2>Başlık</h2>
        <p>
          Paragraf, <a href="#">bir bağlantı</a> ve <code>satırİçiKod()</code>.
        </p>
        <ul>
          <li>Birinci madde</li>
          <li>İkinci madde</li>
        </ul>
        <blockquote>Bir alıntı.</blockquote>
        <table>
          <thead>
            <tr>
              <th>Kademe</th>
              <th>Değer</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>bg-page</td>
              <td>--hd-bg-page</td>
            </tr>
          </tbody>
        </table>
      </Prose>
    ),
  },
  CodeBlock: {
    typescript: (
      <CodeBlock
        language="ts"
        code={
          "import { useState } from 'react';\n\n// Selamlama — `name` boşsa varsayılan.\nconst MAX_LENGTH = 40;\n\nexport const greet = (name: string, isLoud = false): string => {\n  const text = `Merhaba ${name.slice(0, MAX_LENGTH)}`;\n  return isLoud ? text.toUpperCase() : text;\n};"
        }
      />
    ),
    /* Tek satır gelen JSON biçimlendirilir; değerler metin olarak korunur. */
    json: (
      <CodeBlock
        language="json"
        code='{"id":12345678901234567890,"name":"ui","tags":["chat","charts"],"isPublic":true,"owner":null}'
      />
    ),
    diff: (
      <CodeBlock
        language="diff"
        code={'@@ -1,3 +1,3 @@\n const a = 1;\n-const b = a / 2;\n+const b = a * 2;'}
      />
    ),
  },
  ReasoningBlock: {
    running: (
      <ReasoningBlock summary="Düşünüyor · 1 araç" isRunning>
        <ReasoningText
          label="Akıl yürütme"
          text="Önce bağlam haritasını okuyorum, sonra iki kaynağı tarayacağım."
        />
        <ToolCall
          icon={<TerminalFill />}
          name="bash"
          summary="ls -la src"
          status="running"
          meta="1,2 sn"
        />
      </ReasoningBlock>
    ),
    done: (
      <ReasoningBlock summary="Düşündü · 2 araç · 2,4 sn">
        <ReasoningText label="Akıl yürütme" text="Bitti." />
      </ReasoningBlock>
    ),
  },
  ReasoningText: {
    default: (
      <ReasoningText
        label="Akıl yürütme"
        maxHeight={80}
        text={'Satır bir.\nSatır iki.\nSatır üç.\nSatır dört.\nSatır beş.\nSatır altı.'}
      />
    ),
  },
  ToolCall: {
    running: (
      <ToolCall
        icon={<TerminalFill />}
        name="bash"
        summary="npm test"
        status="running"
        meta="3 sn"
      />
    ),
    ok: (
      <ToolCall
        icon={<TerminalFill />}
        name="bash"
        summary="ls -la"
        status="ok"
        meta="120 ms"
        isDefaultOpen
      >
        <ToolCallSection label="Çıktı">
          <TerminalOutput
            label="Komut çıktısı"
            command="ls -la"
            chunks={[{ stream: 'stdout', text: 'build\nsrc\n' }]}
          />
        </ToolCallSection>
      </ToolCall>
    ),
    error: (
      <ToolCall icon={<TerminalFill />} name="bash" summary="rm -rf /" status="error" meta="5 ms" />
    ),
    aborted: <ToolCall name="araştır" summary="ui palet" status="aborted" />,
  },
  ToolCallSection: {
    default: (
      <ToolCall name="araştır" summary="ui" status="ok" isDefaultOpen>
        <ToolCallSection label="Girdi">ui palet</ToolCallSection>
        <ToolCallSection label="Sonuç">3 kaynak bulundu.</ToolCallSection>
      </ToolCall>
    ),
  },
  TerminalOutput: {
    default: (
      <TerminalOutput
        label="Komut çıktısı"
        command="npm run build"
        chunks={[
          { stream: 'stdout', text: 'vite v5.4.21 building for production...\n' },
          { stream: 'stderr', text: 'Uyarı: kaynak haritası eksik\n' },
          { stream: 'stdout', text: '✓ built in 1.90s\n' },
        ]}
      />
    ),
  },
  SourceList: {
    default: (
      <SourceList
        items={[
          { id: '1', title: 'ui CLAUDE.md', url: 'https://example.com', domain: 'example.com' },
          { id: '2', title: 'Yerel bağlam kaydı A3', onSelect: noop },
        ]}
      />
    ),
  },
  Citation: {
    inline: (
      <p>
        Metin içi atıf <Citation index={1} href="#k1" /> ve düğme atıf{' '}
        <Citation index={2} onClick={noop} />.
      </p>
    ),
  },
  MessageActions: {
    default: (
      <MessageActions meta="412 belirteç">
        <IconButton icon={<Clipboard aria-hidden />} label="Kopyala" size="sm" />
        <Button variant={UIVariant.GHOST} size={UISize.XSMALL}>
          Harness
        </Button>
      </MessageActions>
    ),
  },
  ActionList: {
    default: (
      <ActionList label="Bağlam haritası">
        <ActionListItem start="A1" end="t3" onClick={noop}>
          Önek: sistem yönergesi
        </ActionListItem>
        <ActionListItem start="A2" end="t4" isSelected onClick={noop}>
          Seçili satır
        </ActionListItem>
        <ActionListItem start="A3" end="t5" isMuted onClick={noop}>
          Gizlenmiş girdi
        </ActionListItem>
      </ActionList>
    ),
    /*
     * Sanal kip (`rowHeight`). Galeride karşılığı yoktu; kaydırma kabı sızıntısı nöbetçisi
     * (`e2e/scroll-containment.spec.ts`) bu kabı ölçer. Satır sonundaki nokta görsel olarak gizli
     * bir ad taşır — sızıntının tüketicide ölçüldüğü bileşimin aynısı.
     */
    virtual: (
      <ActionList label="Uzun bağlam haritası" rowHeight={44} maxHeight={176}>
        {Array.from({ length: 40 }, (_, index) => (
          <ActionListItem
            key={index}
            start={`A${index + 1}`}
            end={<StatusDot tone="info" label="Bağlı" />}
            onClick={noop}
          >
            Girdi {index + 1}
          </ActionListItem>
        ))}
      </ActionList>
    ),
  },
  ActionListItem: {
    link: (
      <ActionList label="Bağlantılar">
        <ActionListItem href="#" start="↗">
          Belgeye git
        </ActionListItem>
      </ActionList>
    ),
  },
  SegmentBar: {
    stacked: (
      <SegmentBar
        label="Bağlam bileşimi"
        max={100}
        segments={[
          { id: 'p', label: 'Önek 32', tone: 'chart-1', value: 32 },
          { id: 'm', label: 'Harita 18', tone: 'chart-2', value: 18 },
          { id: 's', label: 'Durum 12', tone: 'chart-3', value: 12 },
          { id: 'u', label: 'Kullanıcı 8', tone: 'chart-4', value: 8 },
          { id: 't', label: 'Tur içi 10', tone: 'chart-5', value: 10 },
        ]}
        markers={[{ id: 'b', at: 85, label: 'Bütçe 85', tone: 'danger' }]}
      />
    ),
    waterfall: (
      <SegmentBar
        label="Tur zaman çizelgesi"
        max={10}
        segments={[
          { id: 'w', label: 'Bekleme 0-1,2 sn', tone: 'muted', from: 0, to: 1.2 },
          { id: 's', label: 'Akış 1,2-5 sn', tone: 'chart-1', from: 1.2, to: 5 },
          { id: 't', label: 'Araçlar 5-8 sn', tone: 'chart-6', from: 5, to: 8 },
        ]}
      />
    ),
  },
  DescriptionList: {
    default: (
      <DescriptionList
        items={[
          { term: 'Kimlik', description: 'A3', isTechnical: true },
          { term: 'Tür', description: 'Bağlam haritası' },
          { term: 'Yol', description: '/src/chat/ChatThread/index.tsx', isTechnical: true },
        ]}
      />
    ),
  },
  Legend: {
    default: (
      <Legend
        items={[
          { id: 'prefix', label: 'Önek', tone: 'chart-1' },
          { id: 'map', label: 'Harita', tone: 'chart-2' },
          { id: 'state', label: 'Durum', tone: 'chart-3' },
          { id: 'user', label: 'Kullanıcı', tone: 'chart-4' },
          { id: 'turn', label: 'Tur içi', tone: 'chart-5' },
          { id: 'wait', label: 'Bekleme', tone: 'muted' },
        ]}
      />
    ),
  },
  Gallery: {
    default: <Gallery label="Ürün görselleri" images={GALLERY_IMAGES} />,
    single: <Gallery label="Ürün görseli" images={GALLERY_IMAGES.slice(0, 1)} />,
  },
  TreeSelect: {
    single: <TreeSelect label="Kategoriler" nodes={CATEGORIES} value="disk" onChange={noop} />,
    multiple: (
      <TreeSelect
        label="Kategoriler"
        nodes={CATEGORIES}
        isMultiple
        value={['balata', 'yag']}
        onChange={noop}
        expanded={['fren', 'filtre']}
        hasSearch
      />
    ),
    dropdown: (
      <TreeSelect
        isDropdown
        hasSearch
        isClearable
        label="Kategori"
        placeholder="Kategori yok"
        nodes={CATEGORIES}
        value="balata"
        onChange={noop}
      />
    ),
  },
  NotificationCenter: {
    default: (
      <NotificationCenter
        items={NOTIFICATIONS}
        onMarkAllRead={noop}
        onMarkRead={noop}
        onItemSelect={noop}
      />
    ),
    empty: <NotificationCenter items={[]} />,
  },
  BulkPasteInput: {
    default: (
      <BulkPasteInput
        aria-label="Parça kodları ve adetler"
        defaultValue={'0986494524\t2\nGDB1550 4\nSP-9 x'}
      />
    ),
  },
  AppShell: {
    default: (
      <AppShell
        testId="solo-surface"
        brand={<strong>Han Dijit</strong>}
        navigation={<AppShellNav sections={MENU_SECTIONS} currentPath="/panel/orders" />}
        title="Siparişler"
        actions={
          <>
            <NotificationCenter items={NOTIFICATIONS} />
            <UserMenu name="Ayşe Yılmaz" meta="Bayi yöneticisi" items={USER_ITEMS} />
          </>
        }
      >
        <p>İçerik</p>
      </AppShell>
    ),
    top: (
      <AppShell
        layout="top"
        brand={<strong>Marka</strong>}
        navigation={<AppShellNav sections={SHELL_SECTIONS} currentPath="/panel/orders" />}
        search={<SearchField label="Ara" placeholder="Ara" />}
        actions={<UserMenu name="Ayşe Yılmaz" items={USER_ITEMS} />}
        utilityBar={{ start: <span>0212 000 00 00</span>, end: <span>Yardım</span> }}
        announcement={<Ticker label="Duyuru" items={[{ id: 'a', label: 'Planlı bakım' }]} />}
      >
        <p>İçerik</p>
      </AppShell>
    ),
    collapsed: (
      <AppShell
        isDefaultCollapsed
        navigation={<AppShellNav sections={SHELL_SECTIONS} currentPath="/panel/orders/42" />}
        title="Sipariş 42"
      >
        <p>İçerik</p>
      </AppShell>
    ),
  },
  AppShellNav: {
    default: <AppShellNav sections={SHELL_SECTIONS} currentPath="/panel/stock/transfers" />,
  },
  /* 3.15: the strip above a header, on its own; `AppShell layout="top"` draws it too. */
  /* 3.17: a guided tour; the missing step is skipped and left out of the count. */
  Tour: {
    default: <TourDemo />,
  },
  /* 3.16: a dark mark stays legible on the plate in the dark theme too. */
  LogoPlate: {
    sizes: (
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {(['sm', 'md', 'lg'] as const).map(size => (
          <LogoPlate key={size} src={LOGO_IMAGE} alt="Örnek" title="Örnek" size={size} />
        ))}
      </div>
    ),
    centred: (
      <div style={{ display: 'flex', flexDirection: 'column', width: 240 }}>
        <LogoPlate src={LOGO_IMAGE} alt="Örnek" size="lg" align="center" />
      </div>
    ),
  },
  UtilityBar: {
    default: (
      <UtilityBar
        start={
          <>
            <UtilityBarItem icon={<Telephone />}>0212 000 00 00</UtilityBarItem>
            <UtilityBarItem icon={<Clock />} hideBelow="mobile">
              Hafta içi 09:00–18:00
            </UtilityBarItem>
          </>
        }
        end={<UtilityBarItem href="#yardim">Yardım</UtilityBarItem>}
      />
    ),
    contained: (
      <UtilityBar
        isContained
        tone="page"
        isWrapping
        start={<UtilityBarItem icon={<Telephone />}>0212 000 00 00</UtilityBarItem>}
        end={
          <>
            <UtilityBarItem href="#iletisim">İletişim</UtilityBarItem>
            <UtilityBarItem href="#yardim">Yardım</UtilityBarItem>
          </>
        }
      />
    ),
  },
  UtilityBarItem: {
    default: <UtilityBarItem icon={<Clock />}>Hafta içi 09:00–18:00</UtilityBarItem>,
    link: <UtilityBarItem href="#yardim">Yardım</UtilityBarItem>,
  },
  Ticker: {
    default: (
      <Ticker
        label="Duyuru"
        items={[
          { id: 'a', label: 'Çalışma saatleri önümüzdeki hafta değişiyor', href: '#saatler' },
          { id: 'b', label: 'Yardım sayfaları yenilendi' },
          { id: 'c', label: 'Pazar gecesi planlı bakım var', href: '#bakim' },
        ]}
      />
    ),
  },
  HeroSlider: {
    default: (
      <HeroSlider
        label="Öne çıkanlar"
        aspectRatio={{ base: '4 / 3', md: '3 / 1' }}
        slides={[
          {
            id: 'one',
            image: { src: HERO_IMAGE, alt: '' },
            href: '#bir',
            /* The picture is light in both themes, so the text over it is dark in both. */
            content: <h2 style={{ color: '#0f172a' }}>Yeni sezon</h2>,
          },
          { id: 'two', image: { src: HERO_IMAGE, alt: 'İkinci slayt' } },
        ]}
      />
    ),
  },
  ExportActions: {
    default: <ExportActions onCopy={noop} onExcel={noop} onPdf={noop} onPrint={noop} />,
    iconOnly: <ExportActions onCopy={noop} onPrint={noop} isIconOnly />,
  },
  AppShellNavItem: {
    default: (
      <AppShellNav>
        <AppShellNavItem label="Ayarlar" href="#ayarlar" icon={<HouseFill />} isActive />
        <AppShellNavItem label="Yakında" icon={<HouseFill />} />
      </AppShellNav>
    ),
  },
  AppShellNavGroup: {
    default: (
      <AppShellNav>
        <AppShellNavGroup label="Raporlar" icon={<HouseFill />} hasActiveItem>
          <AppShellNavItem label="Satış" href="#satis" isActive />
          <AppShellNavItem label="Stok" href="#stok" />
        </AppShellNavGroup>
      </AppShellNav>
    ),
  },
  UserMenu: {
    default: <UserMenu name="Ayşe Yılmaz" meta="Bayi yöneticisi" items={USER_ITEMS} />,
  },
  FacetSidebar: {
    default: (
      <FacetSidebar activeCount={2} onClearAll={noop}>
        <FacetSection
          title="Marka"
          options={[
            { value: 'bosch', label: 'Bosch', count: 124 },
            { value: 'mann', label: 'Mann-Filter', count: 86 },
            { value: 'febi', label: 'Febi', count: 0 },
          ]}
          selected={['bosch', 'mann']}
          onChange={noop}
          onClear={noop}
        />
        <FacetSection
          title="Stok"
          mode="radio"
          options={[{ value: 'in', label: 'Stokta', count: 310 }]}
          onChange={noop}
        />
      </FacetSidebar>
    ),
  },
  FacetSection: {
    checkbox: (
      <FacetSection
        title="Marka"
        visibleCount={3}
        searchThreshold={4}
        options={['Bosch', 'Mann-Filter', 'Febi', 'Valeo', 'Sachs', 'Hella'].map(
          (label, index) => ({
            value: label.toLowerCase(),
            label,
            count: 40 - index * 6,
          }),
        )}
        selected={['hella']}
        onChange={noop}
        onClear={noop}
      />
    ),
    media: (
      <div style={{ display: 'grid', gap: 16, width: 272 }}>
        <FacetSection
          title="Araç tipi"
          options={['Daily Şasi', 'Daily Panelvan', 'Eurocargo 4×2'].map((label, index) => ({
            value: label,
            label,
            count: 14 - index * 4,
            media: <VehicleTypeTile name={label} src={VEHICLE_IMAGE} size="xs" />,
          }))}
          selected={['Daily Şasi']}
          onChange={noop}
          onClear={noop}
        />
        <FacetSection
          title="Araç tipi"
          mode="radio"
          options={['Daily Şasi', 'Stralis'].map((label, index) => ({
            value: label,
            label,
            count: 9 - index * 3,
            media: <VehicleTypeTile name={label} src={VEHICLE_IMAGE} size="xs" />,
          }))}
          selected={['Stralis']}
          onChange={noop}
        />
      </div>
    ),
    radio: (
      <FacetSection
        title="Kalite"
        mode="radio"
        options={[
          { value: 'oem', label: 'OEM', count: 12 },
          { value: 'oes', label: 'OES', count: 30 },
        ]}
        selected={['oem']}
        onChange={noop}
      />
    ),
    link: (
      <FacetSection
        title="Kategori"
        mode="link"
        options={[
          { value: 'fren', label: 'Fren sistemi', count: 412, href: '#fren' },
          { value: 'filtre', label: 'Filtreler', count: 280, href: '#filtre' },
        ]}
        selected={['fren']}
      />
    ),
    range: (
      <FacetSection
        title="Fiyat"
        mode="range"
        currency="TL"
        range={{ min: 10000, max: null }}
        onRangeChange={noop}
        onClear={noop}
      />
    ),
  },
  AppliedFilters: {
    default: (
      <AppliedFilters
        filters={[
          { key: 'brand:bosch', group: 'Marka', label: 'Bosch', onRemove: noop },
          { key: 'price', group: 'Fiyat', label: '₺100 – ₺500', onRemove: noop },
        ]}
        extraCount={1}
        onClearAll={noop}
      />
    ),
  },
  FilterToolbar: {
    default: (
      <FilterToolbar
        count={
          <>
            <strong>1.284</strong> ürün
          </>
        }
        onFilterClick={noop}
        activeFilterCount={2}
        sortOptions={[
          { value: 'relevance', label: 'Önerilen' },
          { value: 'price-asc', label: 'Fiyat ↑' },
        ]}
        sortValue="relevance"
        onSortChange={noop}
        view="cards"
        onViewChange={noop}
        density="comfortable"
        onDensityChange={noop}
        pageSizeOptions={[24, 48, 96]}
        pageSize={24}
        onPageSizeChange={noop}
      />
    ),
    loading: <FilterToolbar isCountLoading />,
  },
  SortableList: {
    images: (
      <SortableList
        label="Ürün görselleri"
        layout="grid"
        items={['Ön yüz', 'Arka yüz', 'Yan yüz']}
        getKey={item => item}
        getLabel={item => item}
        onReorder={noop}
        renderItem={(item, { handle, index }) => (
          <Card>
            <CardBody>
              {handle}
              {item}
              {index === 0 && <Badge tone="info">Kapak</Badge>}
            </CardBody>
          </Card>
        )}
      />
    ),
  },
  CodeText: {
    plain: (
      <p>
        OEM: <CodeText code="1K0 615 301 AA" isMuted />
      </p>
    ),
    copyable: <CodeText code="0 986 424 815" isCopyable size="md" />,
  },
  BrandLockup: {
    initial: <BrandLockup name="Yıldız Oto" tagline="Yedek parça" />,
    link: <BrandLockup name="Yıldız Oto" size="lg" href="#ana-sayfa" logo={<HeartFill />} />,
    wordmark: (
      <BrandLockup
        name="Yıldız Oto"
        href="#ana-sayfa"
        isWordmark
        logo={<HeartFill width={96} height={32} />}
        logoDark={<HeartFill width={96} height={32} />}
      />
    ),
  },
  StickyActionBar: {
    visible: (
      <FixedFrame>
        <StickyActionBar
          label="Sepete ekle"
          isVisible
          info={<strong>Fren balatası · ₺1.240,00</strong>}
        >
          <Button variant={UIVariant.ACCENT}>Sepete ekle</Button>
        </StickyActionBar>
      </FixedFrame>
    ),
    stacked: (
      <FixedFrame>
        <StickyActionBar
          label="Kurulum talebi"
          isVisible
          variant="stacked"
          info={<strong>Teknik Servis Takip Programı</strong>}
        >
          <Button variant={UIVariant.ACCENT}>Program kurulumu talep edin</Button>
          <Button variant={UIVariant.OUTLINE}>Arayın</Button>
        </StickyActionBar>
      </FixedFrame>
    ),
  },
  CompareTray: {
    default: (
      <FixedFrame>
        <CompareTray
          max={4}
          items={[
            { id: 'a', label: 'Bosch fren balatası' },
            { id: 'b', label: 'Febi fren balatası' },
          ]}
          onRemove={noop}
          onClear={noop}
          compareHref="#karsilastir"
        />
      </FixedFrame>
    ),
    waiting: (
      <FixedFrame>
        <CompareTray max={4} items={[{ id: 'a', label: 'Bosch fren balatası' }]} onRemove={noop} />
      </FixedFrame>
    ),
  },
  ProductCarousel: {
    default: (
      <ProductCarousel title="Çok satanlar" description="Son 30 gün" seeAllHref="#cok-satanlar">
        {['Fren balatası', 'Yağ filtresi', 'Buji', 'Silecek'].map(name => (
          <Card key={name}>
            <CardBody>
              <a href={`#${name}`}>{name}</a>
            </CardBody>
          </Card>
        ))}
      </ProductCarousel>
    ),
  },
  MegaMenu: {
    default: (
      <MegaMenu
        items={[
          {
            id: 'fren',
            label: 'Fren sistemi',
            href: '#fren',
            isActive: true,
            columns: [
              {
                id: 'balata',
                title: 'Balata ve disk',
                links: [
                  {
                    id: 'on',
                    label: 'Ön balata',
                    href: '#on-balata',
                    icon: <HeartFill />,
                    count: 48,
                  },
                  { id: 'disk', label: 'Fren diski', href: '#disk', description: 'Havalandırmalı' },
                ],
              },
            ],
          },
          { id: 'kampanya', label: 'Kampanyalar', href: '#kampanya' },
        ]}
      />
    ),
    overflow: (
      <MegaMenu
        hasOverflowMenu
        items={Array.from({ length: 12 }, (_, index) => ({
          id: `section-${index + 1}`,
          label: `Bölüm ${index + 1}`,
          href: `#bolum-${index + 1}`,
          isActive: index === 10,
          columns:
            index % 3 === 0
              ? [
                  {
                    id: `group-${index + 1}`,
                    links: [1, 2, 3].map(link => ({
                      id: `link-${index + 1}-${link}`,
                      label: `Sayfa ${link}`,
                      href: `#bolum-${index + 1}-${link}`,
                    })),
                  },
                ]
              : undefined,
        }))}
      />
    ),
  },
  FormGrid: { customer: CUSTOMER_FORM },
  FormGridItem: {
    inGrid: CUSTOMER_FORM,
    cards: (
      <div style={{ width: 'min(640px, calc(100vw - 100px))' }}>
        <FormGrid>
          {[
            ['Yeni başlıyorum', 'Boş bir programla.'],
            [
              'Eski kayıtlarımı taşıyorum',
              'Müşterilerinizi ve ürünlerinizi Excel dosyasından alır, eksik olanları size sorar.',
            ],
            ['Örnek kayıtlarla bakıyorum', 'Sonra silinir.'],
          ].map(([title, detail], index) => (
            <FormGridItem key={title} span={6}>
              <RadioCard name="start" value={title} isSelected={index === 0} onChange={noop}>
                <strong>{title}</strong>
                <div>{detail}</div>
              </RadioCard>
            </FormGridItem>
          ))}
        </FormGrid>
      </div>
    ),
  },
  ReadOnlyValue: {
    default: <ReadOnlyValue label="Kayıt tarihi" value="14.12.2026" />,
    empty: <ReadOnlyValue label="Teslim tarihi" value={null} />,
    reference: <ReadOnlyValue label="Müşteri" value="Ahmet Kara" onOpen={() => undefined} />,
  },
  TourMotion: {
    default: <TourMotion variant="drag" />,
    click: <TourMotion variant="click" />,
    type: <TourMotion variant="type" />,
    print: <TourMotion variant="print" />,
  },
  RecordLink: {
    default: <RecordLink onOpen={() => undefined}>34 ABC 123</RecordLink>,
  },
  StatusBadge: {
    tones: (
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <StatusBadge tone="info">İşlemde</StatusBadge>
        <StatusBadge tone="warning">Parça bekliyor</StatusBadge>
        <StatusBadge tone="success">Teslim edildi</StatusBadge>
        <StatusBadge tone="danger">Gecikti</StatusBadge>
        <StatusBadge tone="neutral">Taslak</StatusBadge>
      </div>
    ),
  },
  StatusTabs: { default: <StatusTabsDemo /> },
  Chosen: { default: <ChosenDemo /> },
  TableCells: { default: <TableCellsDemo /> },
  WideTable: { default: <WideTableDemo /> },
  LongChoices: { edgeWide: <LongChoicesDemo /> },
  TypedChoices: { default: <TypedChoicesDemo /> },
  LateDates: { default: <LateDatesDemo /> },
  MoneyText: {
    default: <MoneyText kurus={123456} />,
    empty: <MoneyText kurus={null} />,
    whole: <MoneyText kurus={123456} fraction={false} sign="always" />,
  },
  BarList: {
    default: (
      <BarList
        ariaLabel="Gelir dağılımı"
        emptyText="Bu dönemde kayıt yok."
        items={[
          { id: 'bakim', label: 'Bakım', value: 125000, valueText: '1.250 TL', href: '#bakim' },
          { id: 'kurulum', label: 'Kurulum', value: 60000, valueText: '600 TL', note: '4 iş' },
          { id: 'servis', label: 'Servis', value: 15000, valueText: '150 TL' },
        ]}
      />
    ),
    empty: <BarList ariaLabel="Gelir dağılımı" emptyText="Bu dönemde kayıt yok." items={[]} />,
  },
  NextStepBar: {
    default: (
      <NextStepBar
        step={{ label: 'Onaya gönder', onClick: noop }}
        actions={[
          { id: 'delete', label: 'Sil', onSelect: noop, isDanger: true },
          { id: 'print', label: 'Yazdır', onSelect: noop },
        ]}
      />
    ),
    reasoned: (
      <NextStepBar
        step={{
          label: 'Fatura kes',
          onClick: noop,
          isDisabled: true,
          disabledReason: 'Önce müşteri onayı gerekir',
        }}
      />
    ),
  },
  RecordHeader: {
    default: (
      <RecordHeader
        isSticky={false}
        title="34 ABC 123 · Ahmet Yılmaz"
        status={{ label: 'Onay bekliyor', tone: 'warning' }}
        meta="Kabul 14.12.2026 09:30 · 0532 900 00 00"
        stages={[
          { id: 'intake', label: 'Kabul' },
          { id: 'approval', label: 'Onay' },
          { id: 'work', label: 'İşlemde' },
          { id: 'ready', label: 'Hazır' },
          { id: 'delivered', label: 'Teslim' },
        ]}
        currentStageId="approval"
        actions={<NextStepBar step={{ label: 'İşe başla', onClick: noop }} />}
      />
    ),
    longTitle: (
      <div style={{ maxWidth: 720 }}>
        <RecordHeader
          isSticky={false}
          title="Dört mevsim lastik 205/55 R16 91V Bridgestone Weather Control (örnek)"
          status={{ label: 'Stokta 9 adet', tone: 'success' }}
          actions={
            <NextStepBar
              step={{ label: 'Stok girişi', onClick: noop }}
              secondary={[
                { id: 'p', label: 'Ürün etiketi yazdır', onSelect: noop },
                { id: 'r', label: 'Raf etiketi yazdır', onSelect: noop },
              ]}
            />
          }
        />
      </div>
    ),
    longMeta: (
      <div style={{ maxWidth: 560 }}>
        <RecordHeader
          isSticky={false}
          title="34 ABC 123"
          meta="Örnek Nakliyat ve Lojistik Hizmetleri Limited Şirketi · Örnek Mahallesi, Deneme Caddesi 12 · Açılış 28.12.2026 09:30"
          actions={<NextStepBar step={{ label: 'İşe başla', onClick: noop }} />}
        />
      </div>
    ),
  },
  FormDialog: {
    default:
      ENTER_KIND === 'ask' ? (
        <AsksOnClose />
      ) : ENTER_KIND?.startsWith('nested') ? (
        <FormInForm isPage={ENTER_KIND === 'nested-page'} />
      ) : ENTER_KIND ? (
        <EnterSaves kind={ENTER_KIND} />
      ) : (
        <FormDialog isOpen onClose={noop} title="Müşteri ekle" submitLabel="Kaydet" onSubmit={noop}>
          {CUSTOMER_FORM}
        </FormDialog>
      ),
  },
  Pagination: {
    links: <Pagination page={4} totalPages={42} buildHref={page => `#sayfa-${page}`} />,
    buttons: <Pagination page={1} totalPages={5} onPageChange={noop} />,
  },
};

export { UiProvider, SOLO_ONLY };

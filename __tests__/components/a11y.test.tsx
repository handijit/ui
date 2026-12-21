import { LABELS } from '../fixtures/labels';
import { type ReactElement } from 'react';

import { render } from '@testing-library/react';
import { HeartFill, HouseFill } from 'react-bootstrap-icons';

import { axe } from '@tests/support/axe';
import * as ui from '@/index';

const SIGNATURE_LABELS = {
  label: 'İmza',
  hint: 'Fare, kalem ya da parmakla imzalayın.',
  clear: 'Temizle',
  undo: 'Geri al',
};

const LOGO_IMAGE = '/logo.svg';

const {
  DealerPrice,
  FavoriteToggle,
  InstallmentTable,
  PageContainer,
  PageSection,
  SkeletonProductCard,
  SkeletonProductDetail,
  SkeletonProductRow,
  SkeletonStatCard,
  VehicleTypeTile,
  Heading,
  Text,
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
  Drawer,
  Eyebrow,
  EmptyState,
  Field,
  FileUpload,
  FilterBar,
  FilterBarField,
  IconButton,
  Input,
  Kbd,
  Menu,
  Modal,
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
  MoneyInput,
  PageHeader,
  Pagination,
  Panel,
  PanelForm,
  PanelRow,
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
  RateInput,
  Rating,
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
  StatStrip,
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
  TableScroller,
  Tabs,
  TagInput,
  TextLink,
  Textarea,
  Tile,
  Timeline,
  ToastHub,
  ToastPortal,
  Tooltip,
  UiProvider,
  UiThemeScript,
  UIVariant,
} = ui;

const noop = () => {};

const OPTIONS = [
  { value: 'a', label: 'Birinci' },
  { value: 'b', label: 'İkinci', description: 'İkincil satır' },
];

const TREE: ui.TreeSelectNode[] = [
  {
    value: 'fren',
    label: 'Fren sistemi',
    children: [
      { value: 'balata', label: 'Balata' },
      { value: 'disk', label: 'Disk', isDisabled: true },
    ],
  },
  { value: 'filtre', label: 'Filtreler', children: [{ value: 'yag', label: 'Yağ filtresi' }] },
];

const SHELL_SECTIONS: ui.AppShellNavSection[] = [
  {
    id: 'main',
    items: [
      { id: 'home', label: 'Özet', href: '/panel', icon: <HouseFill /> },
      { id: 'orders', label: 'Siparişler', href: '/panel/orders', icon: <HeartFill />, badge: 3 },
    ],
  },
  {
    id: 'stock',
    label: 'Stok',
    items: [
      {
        id: 'stock',
        label: 'Depo',
        icon: <HeartFill />,
        items: [
          { id: 'levels', label: 'Seviyeler', href: '/panel/stock' },
          { id: 'transfers', label: 'Transferler', href: '/panel/stock/transfers', badge: 120 },
        ],
      },
      { id: 'returns', label: 'İadeler', icon: <HeartFill /> },
    ],
  },
];

const USER_ITEMS: ui.MenuItem[] = [
  { id: 'profile', label: 'Profil', onSelect: () => {} },
  { id: 'sign-out', label: 'Çıkış yap', onSelect: () => {}, isDanger: true },
];

const NOTICES: ui.NotificationItem[] = [
  { id: '1', title: 'Sipariş kargoda', date: new Date(), description: 'SP-1042' },
  { id: '2', title: 'Fiyat listesi güncellendi', date: new Date(2026, 0, 2), isRead: true },
];

type Part = { code: string; name: string };
const PART_COLUMNS: ui.DataTableColumn<Part>[] = [
  { key: 'code', label: 'Kod', isAlwaysVisible: true, render: part => part.code },
  { key: 'name', label: 'Ad', render: part => part.name },
];
const PARTS: Part[] = [
  { code: 'SP-1', name: 'Fren balatası' },
  { code: 'SP-2', name: 'Fren diski' },
];

const COLUMNS: ui.DataTableColumn[] = [
  { key: 'name', label: 'Ad' },
  { key: 'actions', srLabel: 'Eylemler' },
];

const SCENARIOS: Record<string, Record<string, ReactElement>> = {
  UiProvider: { default: <UiProvider>içerik</UiProvider> },
  /* Görünür bir şey çizmez; sunucu çıktısındaki betik ilk boyamadan önce çalışır. */
  UiThemeScript: { default: <UiThemeScript /> },

  Button: {
    default: <Button>Kaydet</Button>,
    loading: <Button isLoading>Kaydet</Button>,
    disabled: <Button disabled>Kaydet</Button>,
    link: <Button href="/x">Git</Button>,
  },
  IconButton: {
    default: <IconButton icon={<HeartFill aria-hidden />} label="Favorilere ekle" />,
    disabled: <IconButton icon={<HeartFill aria-hidden />} label="Favorilere ekle" disabled />,
  },
  TextLink: { default: <TextLink href="/x">Ayrıntı</TextLink> },
  Tooltip: {
    default: (
      <Tooltip content="Açıklama">
        <button type="button">Öğe</button>
      </Tooltip>
    ),
  },

  Chip: { default: <Chip>Etiket</Chip>, selected: <Chip isSelected>Etiket</Chip> },
  ChipGroup: {
    single: <ChipGroup label="Süzgeç" options={OPTIONS} value="a" onChange={() => {}} />,
    multiple: (
      <ChipGroup isMultiple label="Süzgeç" options={OPTIONS} value={['a']} onChange={() => {}} />
    ),
  },
  Combobox: {
    default: (
      <Combobox
        options={OPTIONS}
        value={null}
        onChange={() => {}}
        labels={{ placeholder: 'Marka seçin' }}
      />
    ),
    selected: (
      <Combobox
        options={OPTIONS}
        value="a"
        onChange={() => {}}
        isClearable
        labels={{ placeholder: 'Marka seçin' }}
      />
    ),
    small: (
      <Combobox
        options={OPTIONS}
        value="a"
        onChange={() => {}}
        isClearable
        size="sm"
        labels={{ placeholder: 'Marka seçin' }}
      />
    ),
  },
  Select: {
    default: <Select options={OPTIONS} value="a" onChange={() => {}} label="Sıralama" />,
    disabled: (
      <Select options={OPTIONS} value="a" onChange={() => {}} label="Sıralama" isDisabled />
    ),
  },
  Checkbox: {
    default: <Checkbox label="Kabul ediyorum" />,
    hint: <Checkbox label="Kabul ediyorum" hint="Sözleşme metni" />,
  },
  Radio: { default: <Radio name="group" label="Birinci" /> },
  RadioCard: {
    default: (
      <RadioCard name="group" value="a" isSelected onChange={() => {}}>
        Kart gövdesi
      </RadioCard>
    ),
  },
  RangeSlider: {
    default: (
      <RangeSlider min={0} max={100} value={[10, 90]} onChange={() => {}} label="Fiyat aralığı" />
    ),
  },
  RatingInput: {
    default: <RatingInput value={4} onChange={() => {}} label="Ürün puanı" />,
    empty: <RatingInput value={null} onChange={() => {}} label="Ürün puanı" />,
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
    disabled: <SignaturePad labels={SIGNATURE_LABELS} isDisabled />,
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
  QuantityStepper: { default: <QuantityStepper value={1} onChange={() => {}} /> },
  TableCheckbox: {
    default: (
      <table>
        <tbody>
          <tr>
            <td>
              <TableCheckbox label="Satırı seç" />
            </td>
          </tr>
        </tbody>
      </table>
    ),
  },

  Input: {
    default: <Input aria-label="Ad" />,
    invalid: <Input aria-label="Ad" aria-invalid />,
    technical: <Input aria-label="Barkod" placeholder="Barkod okutun" isTechnical />,
  },
  ScaledInput: {
    default: (
      <ScaledInput aria-label="Birim fiyat" value={123_456} onChange={() => {}} scaleDigits={4} />
    ),
  },
  MoneyInput: {
    default: (
      <MoneyInput
        aria-label="Tutar"
        value={123_450}
        onChange={() => {}}
        minorDigits={2}
        currency="TL"
      />
    ),
    invalid: (
      <MoneyInput
        aria-label="Tutar"
        value={null}
        onChange={() => {}}
        minorDigits={2}
        aria-invalid
      />
    ),
  },
  QuantityInput: {
    default: (
      <QuantityInput
        aria-label="Miktar"
        value={25_000}
        onChange={() => {}}
        unitDigits={3}
        unit="kg"
      />
    ),
  },
  RateInput: { default: <RateInput aria-label="Kur" value={34_123_456} onChange={() => {}} /> },
  PercentInput: { default: <PercentInput aria-label="KDV" value={2000} onChange={() => {}} /> },
  PasswordInput: {
    default: <PasswordInput aria-label="Şifre" />,
    filled: <PasswordInput aria-label="Şifre" defaultValue="cok-gizli-parola" />,
  },
  ToastPortal: { default: <ToastPortal /> },
  Textarea: {
    default: <Textarea aria-label="Not" />,
    bare: <Textarea aria-label="Mesaj" variant="bare" rows={1} isAutoSize />,
  },
  Field: {
    default: <Field label="Ad">{props => <Input {...props} />}</Field>,
    error: (
      <Field label="Ad" error="Bu alan zorunlu" isRequired>
        {props => <Input {...props} />}
      </Field>
    ),
    hint: (
      <Field label="Ad" hint="Kimlikteki hâli">
        {props => <Input {...props} />}
      </Field>
    ),
  },

  Alert: {
    default: <Alert>Bilgi</Alert>,
    inline: (
      <Alert variant="inline" tone="warning" title="Fiyat için giriş yapın">
        Bayi fiyatları
      </Alert>
    ),
    danger: (
      <Alert tone="danger" title="Hata">
        İşlem tamamlanamadı
      </Alert>
    ),
  },
  Avatar: {
    default: <Avatar name="Ahmet İlhan" />,
    image: <Avatar name="A" imageUrl="/a.png" />,
    brand: <Avatar name="Asistan" icon={<HeartFill />} tone="brand" shape="rounded" />,
  },
  Badge: { default: <Badge>Yeni</Badge>, solid: <Badge variant="solid">Yeni</Badge> },
  /* The imagery is `aria-hidden`; a section surface is a landmark only with its heading as name. */
  BrandSurface: {
    section: (
      <BrandSurface
        aria-labelledby="brand-a11y"
        artwork={<BrandBlueprint shape={{ viewBox: '0 0 10 10', body: 'M0 0h10v10H0z' }} />}
        footer={<StatStrip variant="brand" items={[{ value: '4,9', label: 'puan' }]} />}
      >
        <Eyebrow>Teklif</Eyebrow>
        <h2 id="brand-a11y">Projenizi konuşalım</h2>
        <Button variant={UIVariant.ACCENT}>Teklif alın</Button>
        <Button variant={UIVariant.ON_BRAND}>WhatsApp</Button>
      </BrandSurface>
    ),
    plain: (
      <BrandSurface as="div" glow="none" dots="none">
        Metin
      </BrandSurface>
    ),
  },
  BrandBlueprint: {
    default: (
      <BrandBlueprint shape={{ viewBox: '0 0 10 10', body: 'M0 0h10v10H0z', dot: 'M1 1h2v2H1z' }} />
    ),
  },
  Eyebrow: {
    start: <Eyebrow>Hizmetler</Eyebrow>,
    center: (
      <Eyebrow align="center" as="span">
        Sektör · Çözüm
      </Eyebrow>
    ),
  },
  StatStrip: {
    card: (
      <StatStrip
        variant="card"
        aria-label="Cari durum"
        items={[
          { value: '₺156.353,00', label: 'Bakiye' },
          { value: '₺1.043.647,00', label: 'Kullanılabilir limit', hint: 'Limit ₺1.200.000,00' },
        ]}
      />
    ),
    page: (
      <StatStrip
        aria-label="Rakamlarla"
        items={[
          { value: '4,9', label: 'ortalama puan' },
          { value: '2 saat', label: 'yanıt süresi' },
        ]}
      />
    ),
  },
  Breadcrumb: {
    default: <Breadcrumb items={[{ label: 'Ana sayfa', href: '/' }, { label: 'Ürün' }]} />,
  },
  Card: { default: <Card>Gövde</Card>, interactive: <Card isInteractive>Gövde</Card> },
  CardBody: {
    default: (
      <Card>
        <CardBody>Gövde</CardBody>
      </Card>
    ),
  },
  CardFooter: {
    default: (
      <Card>
        <CardFooter>Alt</CardFooter>
      </Card>
    ),
  },
  CardMedia: {
    default: (
      <Card>
        <CardMedia>
          <img src="/a.png" alt="" />
        </CardMedia>
      </Card>
    ),
  },
  CardOverlay: {
    default: (
      <Card>
        <CardMedia>
          <img src="/a.png" alt="" />
          <CardOverlay>
            <Badge>Yeni</Badge>
          </CardOverlay>
        </CardMedia>
      </Card>
    ),
  },
  CodeBadge: {
    default: <CodeBadge code="P0101" />,
    copyable: <CodeBadge code="P0101" isCopyable />,
    interactive: <CodeBadge code="A3" size="xs" onClick={() => {}} label="A3 kaynağını aç" />,
    link: <CodeBadge code="A3" href="/a3" label="A3 kaynağını aç" />,
  },
  CopyField: { default: <CopyField value="SP-123" /> },
  Divider: { default: <Divider />, labelled: <Divider label="veya" /> },
  Directory: {
    default: (
      <Directory>
        <DirectoryGroup label="A">
          <DirectoryRow href="/a" name="Audi" />
        </DirectoryGroup>
      </Directory>
    ),
  },
  DirectoryGroup: {
    default: (
      <Directory>
        <DirectoryGroup label="A" meta="2 kayıt">
          <DirectoryRow href="/a" name="Audi" />
        </DirectoryGroup>
      </Directory>
    ),
  },
  DirectoryRow: {
    default: (
      <Directory>
        <DirectoryGroup label="A">
          <DirectoryRow href="/a" name="Audi" marker={<Badge>OEM</Badge>} />
        </DirectoryGroup>
      </Directory>
    ),
  },
  DirectoryJump: {
    default: <DirectoryJump labels={['A', 'B']} toId={label => `grup-${label}`} />,
  },
  EmptyState: {
    default: <EmptyState title="Kayıt yok" description="Süzgeci genişletin" />,
    withAction: <EmptyState title="Kayıt yok" action={<Button>Temizle</Button>} />,
  },
  PageHeader: { default: <PageHeader title="Siparişler" description="Tüm siparişleriniz" /> },
  Panel: {
    default: <Panel title="Bilgiler">Gövde</Panel>,
    flush: <Panel isFlush>Gövde</Panel>,
  },
  PanelForm: {
    default: (
      <Panel>
        <PanelForm>
          <Field label="Ad">{props => <Input {...props} />}</Field>
        </PanelForm>
      </Panel>
    ),
  },
  PanelRow: {
    default: (
      <Panel>
        <PanelRow>Satır</PanelRow>
      </Panel>
    ),
  },
  Price: {
    default: <Price value="1.250" />,
    discounted: <Price value="1.250" listValue="1.500" discountPercent={17} />,
  },
  Rating: { default: <Rating value={4.5} count={12} /> },
  SectionHeader: { default: <SectionHeader title="Öne çıkanlar" /> },
  Skeleton: { default: <Skeleton />, text: <Skeleton variant="text" lines={3} /> },
  Spinner: { default: <Spinner /> },
  SearchField: {
    default: <SearchField label="Parça ara" action="/arama" hasShortcut defaultQuery="far" />,
  },
  ProductCard: {
    dealer: (
      <ProductCard
        name="Ön far (sol)"
        href="/on-far"
        partNumber="428959612"
        image={<img src="a.png" alt="" />}
        brand="IVECO"
        badges={<Badge tone="info">Orijinal</Badge>}
        vehicleTypes={['Stralis', 'S-Way', 'Trakker']}
        stock={<StockStatus tone="available" label="Stokta (24)" />}
        price={<Price value="1.229,00" />}
        action={<AddToCart productName="Ön far (sol)" onAdd={() => {}} />}
      />
    ),
    visitor: (
      <ProductCard
        name="Fren balatası"
        href="/balata"
        partNumber="2995815"
        signIn={<a href="/giris">Fiyat için giriş yapın</a>}
      />
    ),
  },
  ProductRow: {
    default: (
      <ul>
        <ProductRow
          as="li"
          name="Fren balatası"
          href="/balata"
          partNumber="2995815"
          brand="IVECO"
          vehicleTypes={['Daily']}
          stock={
            <StockStatus
              tone="limited"
              label="Son 3 adet"
              breakdown={[{ label: 'İstanbul', value: 3 }]}
            />
          }
          price={<Price value="845,00" size="sm" />}
          action={<AddToCart size="sm" productName="Fren balatası" onAdd={() => {}} />}
        />
        <ProductRow
          as="li"
          name="Kartuş"
          href="/kartus"
          partNumber="58"
          signIn={<a href="/giris">Giriş</a>}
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
          { label: 'Ampul', value: 'H7', isTechnical: true },
        ]}
      />
    ),
  },
  PartNumberList: {
    default: (
      <PartNumberList
        caption="Parça numaraları"
        items={[{ id: '1', type: 'OEM', brand: 'IVECO', number: '428959612' }]}
      />
    ),
  },
  StatusCell: {
    default: (
      <StatusCell
        status={<Badge tone="info">Onay bekliyor</Badge>}
        flags={[
          { id: 'limit', icon: <HeartFill aria-hidden />, label: 'Limit aşımı', tone: 'danger' },
        ]}
      />
    ),
  },
  StockStatus: { default: <StockStatus tone="unavailable" label="Stokta yok" /> },
  VehicleTypeList: {
    default: <VehicleTypeList types={['Daily', 'Eurocargo', 'Stralis']} />,
    tiles: (
      <VehicleTypeList
        variant="tile"
        types={[
          { name: 'Daily', src: 'daily.png', details: [{ label: 'Yıllar', value: '2014–2024' }] },
          { name: 'Eurocargo', src: 'eurocargo.png', href: '/arac/eurocargo' },
          { name: 'Stralis' },
        ]}
      />
    ),
  },
  VehicleTypeTile: {
    default: <VehicleTypeTile name="Daily Şasi" src="daily.png" hasCaption />,
    link: (
      <VehicleTypeTile
        name="Daily Şasi"
        src="daily.png"
        href="/arac/daily"
        details={[{ label: 'Segment', value: 'Hafif ticari' }]}
      />
    ),
  },
  AddToCart: {
    default: <AddToCart productName="Ön far" onAdd={() => {}} isDisabled />,
    inCart: <AddToCart productName="Ön far" onAdd={() => {}} quantityInCart={3} />,
    editing: (
      <AddToCart
        productName="Ön far"
        size="lg"
        onAdd={() => {}}
        quantityInCart={3}
        onUpdate={() => {}}
        onRemove={() => {}}
      />
    ),
  },
  FavoriteToggle: {
    off: <FavoriteToggle isActive={false} onChange={() => {}} productName="Ön far" />,
    on: <FavoriteToggle isActive icon="star" variant="secondary" onChange={() => {}} />,
  },
  DealerPrice: {
    lg: (
      <DealerPrice
        size="lg"
        net="1.221,80"
        netWithVat="1.466,16"
        list="1.490,00"
        listWithVat="1.788,00"
        discountPercent={18}
        discountAmount="268,20"
        breakdown={[{ label: 'Bayi grubu', value: '%18' }]}
      />
    ),
    sm: (
      <DealerPrice
        size="sm"
        align="end"
        net="1.221,80"
        netWithVat="1.466,16"
        breakdown="Bayi grubu %18"
      />
    ),
    visitor: <DealerPrice signIn={<a href="/giris">Fiyat için giriş yapın</a>} />,
  },
  InstallmentTable: {
    default: (
      <InstallmentTable
        label="Taksit seçenekleri"
        families={[
          {
            key: 'bonus',
            name: 'Bonus',
            options: [{ count: 3, monthly: '498,49', total: '1.495,48' }],
          },
          {
            key: 'world',
            name: 'World',
            options: [{ count: 3, monthly: '501,20', total: '1.503,60' }],
          },
        ]}
      />
    ),
    loading: <InstallmentTable label="Taksit seçenekleri" families={[]} isLoading />,
    empty: <InstallmentTable label="Taksit seçenekleri" families={[]} />,
  },
  PageContainer: {
    default: (
      <PageContainer as="main">
        <PageSection title="Çok satanlar">İçerik</PageSection>
      </PageContainer>
    ),
  },
  PageSection: {
    default: (
      <PageSection
        title="Uyumlu araçlar"
        description="Yedi araç tipi"
        action={<a href="#t">Tümü</a>}
      >
        İçerik
      </PageSection>
    ),
    untitled: <PageSection>İçerik</PageSection>,
  },
  Heading: {
    levels: (
      <>
        <Heading level={1} size="lg" maxLines={2}>
          Ön far (sol)
        </Heading>
        <Heading level={2}>Teknik özellikler</Heading>
      </>
    ),
  },
  Text: {
    variants: (
      <div>
        <Text>Gövde</Text>
        <Text variant="label" as="label" htmlFor="qty">
          Adet
        </Text>
        <input id="qty" />
        <Text variant="numeric">1.250</Text>
        <Text variant="code" maxLines={1}>
          428959612
        </Text>
        <Text variant="caption" as="time" dateTime="2026-11-28" tone="tertiary">
          28 Kasım
        </Text>
      </div>
    ),
  },
  StatCard: {
    default: (
      <StatCard
        label="Bugünkü sipariş tutarı"
        value={<Price value="212.058,87" size="inherit" />}
        delta="%12"
        trend="up"
        description="düne göre"
        icon={<HeartFill />}
      />
    ),
    danger: <StatCard label="Vadesi geçen" value="2" tone="danger" size="sm" />,
  },
  Tabs: {
    cardAllPanels: (
      <Tabs
        ariaLabel="Ürün bilgisi"
        variant="card"
        size="lg"
        isEveryPanelRendered
        items={[
          { id: 'a', label: 'Birinci', count: 2, content: 'A' },
          { id: 'b', label: 'İkinci', content: 'B' },
        ]}
      />
    ),
    default: (
      <Tabs
        ariaLabel="Görünüm"
        items={[
          { id: 'a', label: 'Birinci', content: 'A' },
          { id: 'b', label: 'İkinci', content: 'B' },
        ]}
      />
    ),
    barOnly: (
      <Tabs
        ariaLabel="Görünüm"
        activeId="a"
        onChange={() => {}}
        items={[
          { id: 'a', label: 'Birinci', count: 3 },
          { id: 'b', label: 'İkinci' },
        ]}
      />
    ),
  },
  Tile: { default: <Tile label="Ana sayfa" href="/" icon={<HouseFill aria-hidden />} /> },

  Disclosure: {
    open: (
      <Disclosure summary="Düşündü" meta="2,4 sn" isDefaultOpen>
        Gövde
      </Disclosure>
    ),
    closed: <Disclosure summary="Ayrıntılar">Gövde</Disclosure>,
    disabled: (
      <Disclosure summary="Kapalı bölüm" isDisabled>
        Gövde
      </Disclosure>
    ),
  },
  StatusDot: {
    default: <StatusDot label="Hazır" />,
    pulsing: <StatusDot tone="info" label="Bağlı" isPulsing />,
  },
  Kbd: {
    combo: <Kbd keys={['Shift', 'Enter']} />,
  },
  Accordion: {
    default: (
      <Accordion
        defaultOpenIds={['a']}
        items={[
          { id: 'a', title: 'Kargo ne zaman çıkar?', content: 'Aynı gün.' },
          { id: 'b', title: 'İade koşulları', meta: '2 madde', content: 'On dört gün.' },
        ]}
      />
    ),
    disabled: (
      <Accordion items={[{ id: 'a', title: 'Kapalı bölüm', content: 'Gövde', isDisabled: true }]} />
    ),
  },
  Switch: {
    default: <Switch label="Kampanya bildirimleri" />,
    hint: <Switch label="Bildirimler" hint="Ayda en fazla iki ileti" defaultChecked />,
    disabled: <Switch label="Pasif ayar" disabled />,
  },
  Progress: {
    determinate: <Progress value={60} label="Yükleme" />,
    indeterminate: <Progress label="Yükleme" />,
    withValue: <Progress value={60} label="Yükleme" valueText="3 / 5 dosya" isValueVisible />,
  },
  ProgressCircle: {
    determinate: <ProgressCircle value={60} label="Yükleme" />,
    indeterminate: <ProgressCircle label="Yükleme" />,
  },
  Popover: {
    closed: (
      <Popover label="Yardım" trigger={<button type="button">Aç</button>}>
        Gövde
      </Popover>
    ),
    open: (
      <Popover label="Yardım" isOpen trigger={<button type="button">Aç</button>}>
        <button type="button">Başla</button>
      </Popover>
    ),
  },
  Menu: {
    closed: (
      <Menu
        label="Satır eylemleri"
        trigger={<button type="button">Eylemler</button>}
        items={[
          { id: 'copy', label: 'Kopyala', onSelect: () => {} },
          { id: 'delete', label: 'Sil', onSelect: () => {}, isDanger: true },
        ]}
      />
    ),
  },
  /* Acik hali taranir: baslik `role="menu"`nun DISINDA, menuye `aria-describedby` ile bagli. */
  ContextMenu: {
    open: (
      <ContextMenu
        point={{ x: 40, y: 40 }}
        onClose={() => {}}
        label="Seçim seçenekleri"
        header={<span>Seçim #1 · 3 mum</span>}
        items={[
          { id: 'copy', label: 'Kopyala', onSelect: () => {} },
          { id: 'delete', label: 'Sil', onSelect: () => {}, isDanger: true },
        ]}
      />
    ),
    passive: (
      <ContextMenu
        point={{ x: 40, y: 40 }}
        onClose={() => {}}
        label="Kayıt eylemleri"
        items={[
          {
            id: 'invoice',
            label: 'Fatura kes',
            onSelect: () => {},
            isDisabled: true,
            disabledReason: 'Önce iş tamamlanmalı',
          },
        ]}
      />
    ),
  },
  ToastHub: {
    default: <ToastHub />,
    placed: <ToastHub placement="top-start" inset={{ top: '48px', inlineStart: '240px' }} />,
  },

  SegmentedControl: {
    default: (
      <SegmentedControl
        label="Görünüm"
        value="list"
        onChange={() => {}}
        options={[
          { value: 'list', label: 'Liste' },
          { value: 'grid', label: 'Izgara' },
        ]}
      />
    ),
  },
  Steps: {
    default: (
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
          { id: 'b', label: 'Sensör değişimi' },
        ]}
      />
    ),
    clickable: (
      <Steps
        label="Ödeme adımları"
        currentIndex={2}
        onStepClick={() => {}}
        steps={[
          { id: 'a', label: 'Adres', description: 'Teslimat bilgileri' },
          { id: 'b', label: 'Ödeme' },
          { id: 'c', label: 'Onay' },
        ]}
      />
    ),
  },
  FileUpload: {
    empty: (
      <FileUpload
        files={[]}
        onSelect={() => {}}
        onRemove={() => {}}
        label="Belge yükleyin"
        dropLabel="Dosyaları buraya bırakın"
        removeLabel="Kaldır"
        hint="PDF ya da JPG, en fazla 5 MB"
      />
    ),
    withFiles: (
      <FileUpload
        files={[
          { id: '1', name: 'fatura.pdf', size: 24_000 },
          { id: '2', name: 'ruhsat.jpg', size: 900_000, progress: 40 },
          { id: '3', name: 'bozuk.pdf', size: 10, error: 'Yüklenemedi' },
        ]}
        onSelect={() => {}}
        onRemove={() => {}}
        label="Belge yükleyin"
        dropLabel="Dosyaları buraya bırakın"
        removeLabel="Kaldır"
      />
    ),
    error: (
      <FileUpload
        files={[]}
        onSelect={() => {}}
        onRemove={() => {}}
        label="Belge yükleyin"
        dropLabel="Dosyaları buraya bırakın"
        removeLabel="Kaldır"
        error="Sunucu dosyayı reddetti"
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
    fits: (
      <ScrollArea label="Kısa metin" maxHeight={400}>
        <p>Tek satır</p>
      </ScrollArea>
    ),
  },
  Stat: {
    inline: <Stat label="Gecikme" value="412" unit="ms" variant="inline" />,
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
  },
  SummaryCard: {
    default: (
      <SummaryCard
        title="Periyodik Bakım (Yağ + Filtreler)"
        href="/bakim-ucretleri/periyodik-bakim"
        description="Motor yağı, yağ filtresi, hava filtresi ve genel kontrol."
        meta={<Badge tone="info">1.500 – 18.000 TL</Badge>}
      />
    ),
    withMedia: (
      <SummaryCard
        title="Araba titriyor"
        href="/ariza-belirtileri/araba-titriyor"
        headingLevel={2}
        media={<HeartFill />}
      />
    ),
    plain: <Stat label="Toplam ürün" value="12.480" unit="adet" />,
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
        values={['fren balatası', 'OEM']}
        onChange={() => {}}
        label="Etiketler"
        removeLabel="Kaldır"
        placeholder="Etiket ekleyin"
      />
    ),
    empty: (
      <TagInput
        values={[]}
        onChange={() => {}}
        label="Etiketler"
        removeLabel="Kaldır"
        placeholder="Etiket ekleyin"
      />
    ),
  },

  DateField: {
    default: <DateField aria-label="Doğum tarihi" defaultValue="1990-05-12" />,
    month: <DateField type="month" aria-label="Dönem" defaultValue="2026-03" />,
    disabled: <DateField aria-label="Tarih" defaultValue="2026-03-01" disabled />,
  },
  DateRange: {
    default: (
      <DateRange
        value={{ start: '2026-03-01', end: '2026-03-14' }}
        onChange={() => {}}
        startLabel="Başlangıç"
        endLabel="Bitiş"
        isSummaryVisible
      />
    ),
    empty: (
      <DateRange
        value={{ start: '', end: '' }}
        onChange={() => {}}
        startLabel="Başlangıç"
        endLabel="Bitiş"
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
        <Card>Kart 1</Card>
        <Card>Kart 2</Card>
        <Card>Kart 3</Card>
        <Card>Kart 4</Card>
        <Card>Kart 5</Card>
      </Carousel>
    ),
  },

  SkeletonCard: { default: <SkeletonCard /> },
  SkeletonRows: { default: <SkeletonRows count={3} /> },
  SkeletonTable: { default: <SkeletonTable count={3} columns={3} /> },
  SkeletonProductCard: { default: <SkeletonProductCard count={2} /> },
  SkeletonProductRow: { default: <SkeletonProductRow count={2} /> },
  SkeletonProductDetail: { default: <SkeletonProductDetail /> },
  SkeletonStatCard: { default: <SkeletonStatCard count={2} /> },

  BottomSheet: {
    default: (
      <BottomSheet title="Seçim" onClose={() => {}}>
        Gövde
      </BottomSheet>
    ),
  },
  Modal: {
    default: (
      <Modal isOpen onClose={() => {}} title="Başlık" description="Bir cümlelik açıklama">
        Gövde
      </Modal>
    ),
    nonDismissable: (
      <Modal isOpen onClose={() => {}} title="Başlık" isDismissable={false}>
        Gövde
      </Modal>
    ),
  },
  Drawer: {
    default: (
      <Drawer isOpen onClose={() => {}} title="Filtreler" closeLabel="Kapat">
        Gövde
      </Drawer>
    ),
  },
  CommandPalette: {
    default: (
      <CommandPalette
        isOpen
        onClose={() => {}}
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
            onSelect: () => {},
          },
          { id: 'products', label: 'Ürünler', group: 'Gezinme', onSelect: () => {} },
          { id: 'new', label: 'Yeni ürün ekle', group: 'Eylemler', onSelect: () => {} },
        ]}
      />
    ),
  },
  ConfirmDialog: {
    default: (
      <ConfirmDialog
        isOpen
        onClose={() => {}}
        onConfirm={() => {}}
        title="Kaydı sil"
        confirmLabel="Sil"
      />
    ),
  },
  PromptDialog: {
    default: (
      <PromptDialog isOpen onClose={() => {}} onSubmit={() => {}} title="Not ekle" label="Not" />
    ),
  },

  Table: {
    default: (
      <Table>
        <thead>
          <tr>
            <th scope="col">Ad</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Değer</td>
          </tr>
        </tbody>
      </Table>
    ),
  },
  TableScroller: {
    default: (
      <TableScroller>
        <Table>
          <tbody>
            <tr>
              <td>Değer</td>
            </tr>
          </tbody>
        </Table>
      </TableScroller>
    ),
  },
  DataTable: {
    default: (
      <DataTable columns={COLUMNS}>
        <DataTableRow>
          <td>Değer</td>
          <td />
        </DataTableRow>
      </DataTable>
    ),
    loading: <DataTable columns={COLUMNS} isLoading />,
    empty: <DataTable columns={COLUMNS} />,
    error: <DataTable columns={COLUMNS} error="Liste yüklenemedi" />,
    dataMode: (
      <DataTable
        label="Parçalar"
        columns={PART_COLUMNS}
        rows={PARTS}
        columnMenu={<DataTableColumnMenu />}
        density="compact"
        isVirtualized
        onRowActivate={() => {}}
      />
    ),
    sortable: (
      <DataTable
        columns={[
          { key: 'name', label: 'Ad', isSortable: true, ariaSort: 'ascending', isSticky: true },
          { key: 'actions', srLabel: 'Eylemler' },
        ]}
        onSort={() => {}}
        bulkBar={<span>2 satır seçildi</span>}
      >
        <DataTableRow>
          <td>Değer</td>
          <td />
        </DataTableRow>
      </DataTable>
    ),
  },
  DataTableColumnMenu: {
    default: (
      <DataTable
        label="Parçalar"
        columns={PART_COLUMNS}
        rows={PARTS}
        columnMenu={
          <DataTableColumnMenu labels={{ columns: 'Görünüm', moveUp: name => `${name} yukarı` }} />
        }
      />
    ),
  },
  DataTableRow: {
    default: (
      <DataTable columns={COLUMNS}>
        <DataTableRow isWarning>
          <td>Değer</td>
          <td />
        </DataTableRow>
      </DataTable>
    ),
  },
  FilterBar: {
    default: (
      <FilterBar onSubmit={() => {}}>
        <FilterBarField>
          <Input aria-label="Ara" />
        </FilterBarField>
      </FilterBar>
    ),
  },
  FilterBarField: {
    default: (
      <FilterBar onSubmit={() => {}}>
        <FilterBarField isWide>
          <Input aria-label="Ara" />
        </FilterBarField>
      </FilterBar>
    ),
  },
  Gallery: {
    default: (
      <Gallery
        label="Ürün görselleri"
        images={[
          { src: 'a.png', alt: 'Ön yüz' },
          { src: 'b.png', alt: 'Arka yüz' },
        ]}
      />
    ),
    single: <Gallery label="Ürün görseli" images={[{ src: 'a.png', alt: 'Ön yüz' }]} />,
  },
  TreeSelect: {
    single: (
      <TreeSelect
        label="Kategoriler"
        nodes={TREE}
        value="disk"
        onChange={() => {}}
        expanded={['fren']}
      />
    ),
    multiple: (
      <TreeSelect
        label="Kategoriler"
        nodes={TREE}
        isMultiple
        value={['balata']}
        onChange={() => {}}
        expanded={['fren']}
        hasSearch
      />
    ),
  },
  NotificationCenter: {
    closed: <NotificationCenter items={NOTICES} />,
    open: (
      <NotificationCenter
        items={NOTICES}
        isOpen
        onMarkAllRead={() => {}}
        onMarkRead={() => {}}
        onItemSelect={() => {}}
      />
    ),
    empty: <NotificationCenter items={[]} isOpen />,
  },
  BulkPasteInput: {
    default: <BulkPasteInput aria-label="Parça kodları" defaultValue={'SP-1\t2\nSP-2 x'} />,
  },
  AppShell: {
    default: (
      <AppShell
        brand={<a href="/panel">Han Dijit</a>}
        navigation={<AppShellNav sections={SHELL_SECTIONS} currentPath="/panel/stock/transfers" />}
        title="Transferler"
        search={<input aria-label="Ara" />}
        actions={<UserMenu name="Ayşe Yılmaz" meta="Bayi yöneticisi" items={USER_ITEMS} />}
      >
        <h1>Transferler</h1>
      </AppShell>
    ),
    collapsed: (
      <AppShell
        isCollapsed
        navigation={<AppShellNav sections={SHELL_SECTIONS} currentPath="/panel/orders" />}
      >
        <h1>Siparişler</h1>
      </AppShell>
    ),
    top: (
      <AppShell
        layout="top"
        brand={<a href="/">Marka</a>}
        navigation={<AppShellNav sections={SHELL_SECTIONS} currentPath="/panel/stock/transfers" />}
        search={<input aria-label="Ara" />}
        actions={<UserMenu name="Ayşe Yılmaz" items={USER_ITEMS} />}
        utilityBar={{ start: <span>0212 000 00 00</span>, end: <a href="/help">Yardım</a> }}
        announcement={<Ticker label="Duyuru" items={[{ id: 'a', label: 'Bakım pazar gecesi' }]} />}
      >
        <h1>Transferler</h1>
      </AppShell>
    ),
  },
  AppShellNav: {
    default: <AppShellNav sections={SHELL_SECTIONS} currentPath="/panel" />,
  },
  /* 3.15: the strip on its own; a dark island by default. */
  /* 3.17: a tour's centred card (jsdom draws no box, so a step with a target is skipped). */
  Tour: {
    centred: (
      <Tour
        isOpen
        onClose={() => {}}
        steps={[
          { id: 'a', target: null, title: 'Hoş geldiniz', content: 'Kısa bir tur.' },
          { id: 'b', target: null, title: 'Arama', content: 'Buradan arayın.' },
        ]}
      />
    ),
  },
  /* 3.16: an image on a light plate; named, or decorative next to its visible name. */
  LogoPlate: {
    default: <LogoPlate src={LOGO_IMAGE} alt="Örnek" title="Örnek" />,
    decorative: <LogoPlate src={LOGO_IMAGE} alt="" size="md" align="center" />,
  },
  UtilityBar: {
    default: (
      <UtilityBar
        start={<UtilityBarItem icon={<HouseFill />}>0212 000 00 00</UtilityBarItem>}
        end={<UtilityBarItem href="/help">Yardım</UtilityBarItem>}
      />
    ),
    page: (
      <UtilityBar
        tone="page"
        isContained
        end={<UtilityBarItem href="/help">Yardım</UtilityBarItem>}
      />
    ),
  },
  UtilityBarItem: {
    default: <UtilityBarItem icon={<HouseFill />}>Hafta içi 09:00–18:00</UtilityBarItem>,
    link: <UtilityBarItem href="/help">Yardım</UtilityBarItem>,
  },
  /* 3.14: the top layout, its sticky menu row and an announcement strip. */
  Ticker: {
    default: (
      <Ticker
        label="Duyuru"
        items={[
          { id: 'a', label: 'Çalışma saatleri değişti', href: '/news/hours' },
          { id: 'b', label: 'Yardım sayfaları yenilendi' },
        ]}
      />
    ),
    unlabelled: <Ticker items={[{ id: 'a', label: 'Bakım pazar gecesi' }]} />,
  },
  HeroSlider: {
    default: (
      <HeroSlider
        slides={[
          {
            id: 'one',
            image: {
              src: '/one.jpg',
              narrowSrc: '/one-narrow.jpg',
              alt: 'Aydınlık bir çalışma alanı',
            },
            href: '/one',
            content: <h2>Yeni sezon</h2>,
          },
          { id: 'two', image: { src: '/two.jpg', alt: 'Sessiz bir kütüphane' } },
        ]}
      />
    ),
    single: <HeroSlider slides={[{ id: 'one', image: { src: '/one.jpg', alt: 'Bir şehir' } }]} />,
  },
  ExportActions: {
    default: <ExportActions onCopy={noop} onExcel={noop} onPdf={noop} onPrint={noop} />,
    iconOnly: <ExportActions onCopy={noop} onPrint={noop} isIconOnly />,
  },
  AppShellNavItem: {
    default: (
      <AppShellNav label="Ayarlar">
        <AppShellNavItem label="Profil" href="/profile" isActive badge={2} />
        <AppShellNavItem label="Yakında" />
      </AppShellNav>
    ),
  },
  AppShellNavGroup: {
    open: (
      <AppShellNav>
        <AppShellNavGroup label="Raporlar" hasActiveItem>
          <AppShellNavItem label="Satış" href="/reports/sales" isActive />
        </AppShellNavGroup>
      </AppShellNav>
    ),
    closed: (
      <AppShellNav>
        <AppShellNavGroup label="Raporlar">
          <AppShellNavItem label="Satış" href="/reports/sales" />
        </AppShellNavGroup>
      </AppShellNav>
    ),
  },
  UserMenu: {
    default: <UserMenu name="Ayşe Yılmaz" items={USER_ITEMS} />,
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
    media: (
      <FacetSection
        title="Araç tipi"
        mode="radio"
        options={[
          {
            value: 'daily',
            label: 'Daily Şasi',
            count: 14,
            media: <VehicleTypeTile name="Daily Şasi" src="daily.png" size="xs" />,
          },
        ]}
        selected={['daily']}
        onChange={() => {}}
      />
    ),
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
  },
  StickyActionBar: {
    visible: (
      <StickyActionBar
        label="Sepete ekle"
        isVisible
        info={<strong>Fren balatası · ₺1.240,00</strong>}
      >
        <Button variant={UIVariant.ACCENT}>Sepete ekle</Button>
      </StickyActionBar>
    ),
    stacked: (
      <StickyActionBar label="Kurulum talebi" isVisible variant="stacked">
        <Button variant={UIVariant.ACCENT}>Program kurulumu talep edin</Button>
        <Button variant={UIVariant.OUTLINE}>Arayın</Button>
      </StickyActionBar>
    ),
  },
  CompareTray: {
    default: (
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
    ),
    waiting: (
      <CompareTray max={4} items={[{ id: 'a', label: 'Bosch fren balatası' }]} onRemove={noop} />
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
                  { id: 'on', label: 'Ön balata', href: '#on-balata', icon: <HeartFill /> },
                  { id: 'disk', label: 'Fren diski', href: '#disk', description: 'Havalandırmalı' },
                ],
              },
            ],
          },
          { id: 'kampanya', label: 'Kampanyalar', href: '#kampanya' },
        ]}
      />
    ),
  },
  FormGrid: {
    default: (
      <FormGrid>
        <FormGridItem span={6}>
          <Field label="Ad">{props => <Input {...props} />}</Field>
        </FormGridItem>
        <FormGridItem span={6}>
          <ReadOnlyValue label="Kayıt tarihi" value="14.12.2026" />
        </FormGridItem>
      </FormGrid>
    ),
  },
  FormGridItem: {
    default: (
      <FormGrid>
        <FormGridItem span={12}>
          <Field label="Not">{props => <Textarea {...props} />}</Field>
        </FormGridItem>
      </FormGrid>
    ),
  },
  ReadOnlyValue: {
    default: <ReadOnlyValue label="Kayıt tarihi" value="14.12.2026" />,
    empty: <ReadOnlyValue label="Teslim" value={null} />,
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
  MoneyText: { default: <MoneyText kurus={123456} /> },
  BarList: {
    default: (
      <BarList
        ariaLabel="Gelir dağılımı"
        emptyText="Bu dönemde kayıt yok."
        items={[
          { id: 'a', label: 'Bakım', value: 3, href: '/bakim' },
          { id: 'b', label: 'Kurulum', value: 1, note: '4 iş' },
        ]}
      />
    ),
    empty: <BarList ariaLabel="Gelir dağılımı" emptyText="Bu dönemde kayıt yok." items={[]} />,
  },
  StatusBadge: {
    tones: (
      <p>
        <StatusBadge tone="info">İşlemde</StatusBadge>
        <StatusBadge tone="warning">Bekliyor</StatusBadge>
        <StatusBadge tone="success">Hazır</StatusBadge>
        <StatusBadge tone="danger">Gecikti</StatusBadge>
        <StatusBadge tone="neutral">Taslak</StatusBadge>
      </p>
    ),
  },
  StatusTabs: {
    default: (
      <StatusTabs
        ariaLabel="Durum"
        activeId="open"
        onChange={noop}
        items={[
          { id: 'open', label: 'Açık', count: 3 },
          { id: 'all', label: 'Tümü', count: 9 },
        ]}
      />
    ),
  },
  NextStepBar: {
    default: (
      <NextStepBar
        step={{ label: 'Onaya gönder', onClick: noop }}
        actions={[{ id: 'delete', label: 'Sil', onSelect: noop, isDanger: true }]}
      />
    ),
    reasoned: (
      <NextStepBar
        step={{ label: 'Fatura kes', onClick: noop, isDisabled: true, disabledReason: 'Önce onay' }}
      />
    ),
  },
  RecordHeader: {
    default: (
      <RecordHeader
        title="34 ABC 123 · Ahmet Yılmaz"
        status={{ label: 'Onay bekliyor', tone: 'warning' }}
        meta="Kabul 14.12.2026"
        stages={[
          { id: 'a', label: 'Kabul' },
          { id: 'b', label: 'Onay' },
          { id: 'c', label: 'Teslim' },
        ]}
        currentStageId="b"
      />
    ),
  },
  FormDialog: {
    default: (
      <FormDialog isOpen onClose={noop} title="Müşteri ekle" submitLabel="Kaydet" onSubmit={noop}>
        <FormGrid>
          <FormGridItem span={12}>
            <Field label="Ad">{props => <Input {...props} />}</Field>
          </FormGridItem>
        </FormGrid>
      </FormDialog>
    ),
  },
  Pagination: {
    links: <Pagination page={2} totalPages={9} buildHref={page => `?sayfa=${page}`} />,
    buttons: <Pagination page={1} totalPages={9} onPageChange={() => {}} />,
  },
};

const cases = Object.entries(SCENARIOS).flatMap(([component, states]) =>
  Object.entries(states).map(([state, element]) => [component, state, element] as const),
);

describe('eksen taraması', () => {
  it.each(cases)('%s — %s', async (_component, _state, element) => {
    render(<UiProvider labels={LABELS}>{element}</UiProvider>);

    expect(await axe(document.body)).toHaveNoViolations();
  });
});

describe('senaryo defteri `index.ts` ile eşleşir', () => {
  const isComponent = (value: unknown): boolean =>
    (typeof value === 'function' && /^[A-Z]/.test((value as { name?: string }).name ?? '')) ||
    (typeof value === 'object' && value !== null && '$$typeof' in value);

  const exported = Object.entries(ui)
    .filter(([name, value]) => /^[A-Z]/.test(name) && isComponent(value))
    .map(([name]) => name);

  it('dışa verilen her bileşenin en az bir senaryosu var', () => {
    expect(exported.filter(name => !SCENARIOS[name])).toEqual([]);
  });

  it('defterde dışa verilmeyen bir ad yok', () => {
    expect(Object.keys(SCENARIOS).filter(name => !exported.includes(name))).toEqual([]);
  });
});

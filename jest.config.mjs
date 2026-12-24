/** Jest yapılandırması. */
const FULL = { lines: 100, statements: 100, functions: 100, branches: 100 };

export default {
  testEnvironment: 'jsdom',
  /* Whole components are drawn; a machine that builds other packages beside this is slow, not wrong. */
  testTimeout: 180_000,
  /* Three workers on a desk, which builds other packages beside this; CI has the machine to itself. */
  ...(process.env.CI && !process.env.JEST_MAX_WORKERS
    ? {}
    : { maxWorkers: Number(process.env.JEST_MAX_WORKERS ?? 3) }),
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  roots: ['<rootDir>/src', '<rootDir>/__tests__'],
  moduleNameMapper: {
    '\\.(scss|css)$': '<rootDir>/__tests__/support/style-stub.js',
    '^@handijitcom/ui$': '<rootDir>/src/index.ts',
    '^@handijitcom/ui/design$': '<rootDir>/src/design/index.ts',
    '^@tests/(.*)$': '<rootDir>/__tests__/$1',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  transform: {
    '^.+\\.(t|j)sx?$': [
      'ts-jest',
      {
        tsconfig: {
          jsx: 'react-jsx',
          esModuleInterop: true,
          module: 'ESNext',
          moduleResolution: 'bundler',
          target: 'ES2020',
          verbatimModuleSyntax: false,
        },
      },
    ],
  },
  testMatch: ['<rootDir>/__tests__/**/*.test.{ts,tsx}'],

  /*
   * KAPSAM TUM `src/` UZERINDE OLCULUR. `index.ts` disarida: saf re-export, calistirilacak bir
   * satiri yok ve paydada durmasi orani mekanik olarak sisirir.
   * ⚠ Payda bir donem yalniz `helpers`+`hooks`+`theme` idi — 17 dosya, 469 satir.
   */
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/index.ts', '!src/**/*.d.ts'],

  /*
   * Esikler OLCULEN degerin ~2-3 puan altina kuruldu (2026-08-15 olcumu: satir 87,51 · ifade 84,57
   * · fonksiyon 75,10 · dal 73,04).
   * ⚠ DORT METRIGIN DE OLMASI ZORUNLU.
   */
  coverageThreshold: {
    /* ⚠ Esikler OLCULENIN ~2 puan altinda — regresyon kapisi, hedef degil. */
    global: { lines: 89, statements: 86, functions: 80, branches: 75 },
    /*
     * 2.4: what this release adds is held at 100% — the scaled-integer fields and the calendar
     * entry. A new file under these paths starts at 100 or the gate fails.
     */
    './src/calendar/': FULL,
    './src/helpers/scaled-number.helper.ts': FULL,
    './src/constants/scale.constants.ts': FULL,
    './src/components/ScaledInput/': FULL,
    './src/components/MoneyInput/': FULL,
    './src/components/QuantityInput/': FULL,
    './src/components/RateInput/': FULL,
    './src/components/PercentInput/': FULL,
    /* 4.24: the editable cells and the new rows of a table. */
    './src/components/TableCells/': FULL,
    './src/helpers/table-column.helper.ts': FULL,
    /* The design tokens (`@handijitcom/ui/design`), as `docs/design.md` promises. */
    './src/design/': FULL,
    /* 2.0: the brand band (3.0: the brand surface). */
    './src/components/BrandSurface/': FULL,
    './src/components/Eyebrow/': FULL,
    './src/components/StatStrip/': FULL,
    /* 3.1: the parts portal's components and the bulk paste parser. */
    './src/components/Gallery/': FULL,
    './src/components/TreeSelect/': FULL,
    './src/components/NotificationCenter/': FULL,
    './src/components/BulkPasteInput/': FULL,
    './src/components/DataTableColumnMenu/': FULL,
    './src/helpers/bulk-paste.helper.ts': FULL,
    /* 3.2: the panel frame. */
    './src/components/AppShell/': FULL,
    './src/components/UserMenu/': FULL,
    './src/helpers/app-shell.helper.ts': FULL,
    /* 3.2.2: totals and printing. */
    './src/components/TotalsList/': FULL,
    './src/hooks/usePrinting.ts': FULL,
    /* 3.4: the commerce building blocks. */
    './src/components/FacetSidebar/': FULL,
    './src/components/FacetSection/': FULL,
    './src/components/AppliedFilters/': FULL,
    './src/components/FilterToolbar/': FULL,
    './src/components/SortableList/': FULL,
    './src/components/CodeText/': FULL,
    './src/components/BrandLockup/': FULL,
    './src/components/StickyActionBar/': FULL,
    './src/components/CompareTray/': FULL,
    './src/components/ProductCarousel/': FULL,
    './src/components/MegaMenu/': FULL,
    './src/helpers/sortable.helper.ts': FULL,
    /* 3.7: the design-system round — typography, the KPI card, the shared change. */
    './src/components/Heading/': FULL,
    './src/components/Text/': FULL,
    './src/components/StatCard/': FULL,
    './src/components/Stat/': FULL,
    './src/helpers/text.helper.ts': FULL,
    /* 3.8: the B2B product parts. */
    './src/components/AddToCart/': FULL,
    './src/components/PartNumberList/': FULL,
    './src/components/ProductCard/': FULL,
    './src/components/ProductRow/': FULL,
    './src/components/SpecTable/': FULL,
    './src/components/StatusCell/': FULL,
    './src/components/StockStatus/': FULL,
    './src/components/VehicleTypeList/': FULL,
    /* 3.9: the storefront search. */
    './src/components/SearchField/': FULL,
    /* 3.10: the B2B portal's round 2 — price, instalments, favourite, vehicle tiles, page layout. */
    './src/components/DealerPrice/': FULL,
    './src/components/FavoriteToggle/': FULL,
    './src/components/InstallmentTable/': FULL,
    './src/components/VehicleTypeTile/': FULL,
    './src/components/PageContainer/': FULL,
    './src/components/PageSection/': FULL,
    /* 3.14: the top layout's pieces and the logic behind them. */
    './src/components/Ticker/': FULL,
    './src/components/HeroSlider/': FULL,
    './src/components/ExportActions/': FULL,
    /* 3.15: the standalone strip. */
    './src/components/UtilityBar/': FULL,
    /* 3.16: the light plate. */
    './src/components/LogoPlate/': FULL,
    /* 3.17: the tour's geometry (placement, presence, reveal). */
    './src/helpers/tour.helper.ts': FULL,
    './src/helpers/autoplay.helper.ts': FULL,
    './src/hooks/useReducedMotion.ts': FULL,
    './src/helpers/facet.helper.ts': FULL,
    './src/helpers/carousel.helper.ts': FULL,
    './src/helpers/sticky-bar.helper.ts': FULL,
    './src/hooks/useRemovalFocus.ts': FULL,
    './src/hooks/useClearOfDialog.ts': FULL,
    /* 3.21: the signature pad. */
    './src/components/SignaturePad/': FULL,
    /* 3.25: the parts of the Han Dijit design standard and the one set of display formats. */
    './src/components/FormGrid/': FULL,
    './src/components/FormDialog/': FULL,
    './src/components/ReadOnlyValue/': FULL,
    './src/components/StatusBadge/': FULL,
    './src/components/StatusTabs/': FULL,
    './src/components/RecordHeader/': FULL,
    './src/components/NextStepBar/': FULL,
    './src/helpers/format.helper.ts': FULL,
    './src/components/MoneyText/': FULL,
  },
};

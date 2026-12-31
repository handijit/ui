/** Izgarada çizilmeyen, `?solo=<ad>` ile tek başına açılan bileşenler. */
export const SOLO_ONLY = [
  'Modal',
  'BottomSheet',
  'ConfirmDialog',
  'PromptDialog',
  /* Open on mount, so in the grid it covered every other scenario. */
  'FormDialog',
  'Drawer',
  'CommandPalette',
  'ContextMenu',
  /* 3.2: a whole-window frame (`min-height: 100dvh`, sticky sidebar). */
  'AppShell',
  /* 4.23.1: one choice moved along every row whose chosen item looks different. */
  'Chosen',
  /* 4.24: lines edited in their cells and typed as new rows. */
  'TableCells',
  /* 4.26.2: pickers whose options are longer than any field, at the window's edge and in a dialog. */
  'LongChoices',
  /* 4.32: a form whose lists are typed in. */
  'TypedChoices',
  /* 4.36.1: dates whose suggestion comes while they are typed. */
  'LateDates',
] as const;

/** Drawn without the gallery's frame: these are the window, so a heading above pushes them out. */
export const WHOLE_WINDOW: readonly string[] = ['AppShell'];

/** Pages of their own that open no surface over the page: nothing to keep inside the screen. */
export const SOLO_PAGES: readonly string[] = [
  'Chosen',
  'TableCells',
  'LongChoices',
  'TypedChoices',
  'LateDates',
];

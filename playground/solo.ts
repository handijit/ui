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
] as const;

/** Drawn without the gallery's frame: these are the window, so a heading above pushes them out. */
export const WHOLE_WINDOW: readonly string[] = ['AppShell'];

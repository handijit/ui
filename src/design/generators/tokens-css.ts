import cssVarName from '../modules/css-var-name';
import motion from '../tokens/motion';
import SURFACE_ATTRIBUTE from '../tokens/surface-attribute';
import surfaces from '../tokens/surfaces';
import THEME_ATTRIBUTE from '../tokens/theme-attribute';
import type { SurfaceToken, ThemeName } from '../types';
import type { DeclarationGroup } from './declarations';
import { staticGroups, themedGroups } from './declarations';

// `transitionend` never fires for a 0ms transition, and components wait on that event.
const REDUCED_MOTION_DURATION = '0.01ms';

const themeSelector = (theme: ThemeName): string => `[${THEME_ATTRIBUTE}="${theme}"]`;

const renderGroups = (groups: readonly DeclarationGroup[], indent: string): string =>
  groups
    .map(({ title, declarations }) =>
      [
        `${indent}/* ${title} */`,
        ...declarations.map(([name, value]) => `${indent}${cssVarName(name)}: ${value};`),
      ].join('\n'),
    )
    .join('\n\n');

const renderTheme = (theme: ThemeName, indent: string): string =>
  `${indent}color-scheme: ${theme};\n\n${renderGroups(themedGroups(theme), indent)}`;

const FLAT_ROOT = `:root[${SURFACE_ATTRIBUTE}="flat"]`;

/*
 * The application density (3.25, TASARIM §6): a desktop program or a panel sets
 * `data-density="app"` on its root (or a region). Body text, table cells and field text become
 * 14px; no new type role, only the body size. The components read the same attribute for what is
 * not a token: the primary button's 44px, the table row's 52px.
 */
const DENSITY_SELECTOR = '[data-density="app"]';
const APP_BODY_SIZE = `${14 / 16}rem`;

const renderFlat = (indent: string): string =>
  renderGroups(
    [
      {
        title: 'Flat surface',
        declarations: Object.entries(surfaces.flat) as [SurfaceToken, string][],
      },
    ],
    indent,
  );

/*
 * The flat surface (3.10) is a mode of the LIGHT theme, set on the root element. Its rule comes
 * right after the light rule and before every dark rule: `:root[data-surface="flat"]` (0,2,0) has
 * the specificity of the system-dark `:root:not([data-theme="light"])` and of
 * `:root[data-theme="dark"]`, so a dark root still wins by source order. A light island inside a
 * flat root is flat too (0,3,0 over the island's 0,1,0); a dark island never matches.
 */
const FLAT_SELECTORS = [FLAT_ROOT, `${FLAT_ROOT} ${themeSelector('light')}`] as const;

/* Paper under a flat root: the print rule's light neutrals, then the flat ones, more specific. */
const FLAT_PRINT_SELECTORS = [
  `${FLAT_ROOT}:not(${themeSelector('light')})`,
  `${FLAT_ROOT} ${themeSelector('dark')}`,
] as const;

/*
 * Paper is light. Every selector that can turn a theme dark (the system preference on the root,
 * an explicit dark root, a dark island) is redeclared light inside `@media print`, with the same
 * specificity and later in the file, so a dark page printed with Ctrl/Cmd+P never puts light text
 * on white paper. `:root:not([data-theme="light"])` covers the bare and the dark root alike.
 */
const PRINT_SELECTORS = [`:root:not(${themeSelector('light')})`, themeSelector('dark')] as const;

/**
 * Renders `tokens.css`. Theme-dependent values are redeclared inside every theme selector,
 * never referenced through `var()` from `:root`: a custom property is resolved where it is
 * declared, so a nested theme island would otherwise inherit the outer theme's value.
 */
const renderTokensCss = (): string =>
  [
    '/* @handijitcom/ui/design — generated from the TypeScript tokens. Do not edit. */',
    `:root {\n${renderGroups(staticGroups(), '  ')}\n}`,
    `:root,\n${themeSelector('light')} {\n${renderTheme('light', '  ')}\n}`,
    '/* Application density: <html data-density="app">, desktop programs and panels. */',
    `${DENSITY_SELECTOR} {\n  ${cssVarName('type-body-size')}: ${APP_BODY_SIZE};\n}`,
    '/* Flat surface: <html data-surface="flat">, light theme only. */',
    `${FLAT_SELECTORS.join(',\n')} {\n${renderFlat('  ')}\n}`,
    '/* System mode: no explicit choice on the root element. */',
    `@media (prefers-color-scheme: dark) {\n  :root:not(${themeSelector('light')}) {\n${renderTheme('dark', '    ')}\n  }\n}`,
    `:root${themeSelector('dark')},\n${themeSelector('dark')} {\n${renderTheme('dark', '  ')}\n}`,
    '/* Print: paper is light, whatever the theme on screen. */',
    `@media print {\n  ${PRINT_SELECTORS.join(',\n  ')} {\n${renderTheme('light', '    ')}\n  }\n\n  ${FLAT_PRINT_SELECTORS.join(',\n  ')} {\n${renderFlat('    ')}\n  }\n}`,
    `@media (prefers-reduced-motion: reduce) {\n  :root {\n${Object.keys(motion.duration)
      .map(
        name =>
          `    ${cssVarName(`duration-${name as keyof typeof motion.duration}`)}: ${REDUCED_MOTION_DURATION};`,
      )
      .join('\n')}\n  }\n}`,
    '',
  ]
    .join('\n\n')
    .replace(/\n\n$/, '\n');

export default renderTokensCss;

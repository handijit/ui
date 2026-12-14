import cssVarName from '../modules/css-var-name';
import type { TokenName } from '../types';

/** A declaration of the baseline: the property and the token it reads. */
const BASELINE: readonly (readonly [string, TokenName])[] = [
  ['background', 'bg-page'],
  ['color', 'text'],
  ['font-family', 'font-body'],
  ['font-size', 'type-body-size'],
  ['font-weight', 'type-body-weight'],
  ['font-stretch', 'type-body-stretch'],
  ['line-height', 'type-body-line-height'],
  ['letter-spacing', 'type-body-letter-spacing'],
];

/**
 * Renders `document.css`: the page baseline of an application that owns the whole document (a
 * desktop program's renderer), so text outside a component's own role (a table cell, a note, a
 * portal) is the `body` role in the text colour on the page ground, never the browser's serif.
 * Every selector is `:where()` (zero specificity): a component or the application wins without
 * a fight. It declares no token; load it after `tokens.css`.
 */
const renderDocumentCss = (): string =>
  [
    '/* @handijitcom/ui/document.css: the page baseline (body role, text and page colours). */',
    ':where(html) {',
    ...BASELINE.map(([property, token]) => `  ${property}: var(${cssVarName(token)});`),
    '  -webkit-font-smoothing: antialiased;',
    '  -moz-osx-font-smoothing: grayscale;',
    '  -webkit-text-size-adjust: 100%;',
    '  text-size-adjust: 100%;',
    '}',
    '',
    ':where(body) {',
    '  margin: 0;',
    '}',
    '',
  ].join('\n');

export default renderDocumentCss;

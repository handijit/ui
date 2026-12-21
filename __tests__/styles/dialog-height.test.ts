import { readFileSync } from 'node:fs';

/*
 * 4.17.1: the dialog alone holds the height limit. `FormDialog` lowered it to 85dvh while the panel
 * kept its own 90dvh, so a long form cut the footer's buttons (measured: 39px at 1280×800). The
 * layout itself is measured in `e2e/scroll-containment.spec.ts`.
 */
it('the dialog panel inherits its height limit and sets none of its own', () => {
  const scss = readFileSync('src/components/Modal/index.module.scss', 'utf8');
  const panel = scss.slice(scss.indexOf('&__panel {'), scss.indexOf('&__header {'));

  expect(panel.match(/max-height:[^;]+;/g)).toEqual(['max-height: inherit;']);
});

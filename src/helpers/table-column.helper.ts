import type { ReactNode } from 'react';

import type { UiLabels } from '../types/theme.type';

type NamedColumn = {
  key: string;
  label?: ReactNode;
  srLabel?: string;
  title?: string | ((labels: UiLabels | undefined) => string);
};

/**
 * A column's plain name. `title` first (3.10): a column whose heading is a component
 * (`productColumns`) or visually hidden used to be listed by its key ("partNumber").
 */
export const columnName = (column: NamedColumn, labels: UiLabels | undefined): string =>
  (typeof column.title === 'function' ? column.title(labels) : column.title) ??
  column.srLabel ??
  (typeof column.label === 'string' ? column.label : column.key);

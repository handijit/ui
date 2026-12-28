'use client';

import { type FC, type ReactNode, useMemo } from 'react';

import type { UiLinkComponent } from '../types/link.type';
import UiContext from './context';
import type { UiLabels } from '@/types/theme.type';

type Props = {
  children: ReactNode;
  /**
   * The application's link component.
   * @example import NextLink from 'next/link'; <UiProvider linkComponent={NextLink}>…</UiProvider>
   */
  linkComponent?: UiLinkComponent;
  /** Interface strings — once, here. */
  labels?: UiLabels;
  /**
   * The cells of every `DataTable` keep to one line and the table scrolls sideways (4.31): a program's
   * lists. A column of long text asks for its lines with `isWrapped`. Off by default.
   */
  hasOneLineCells?: boolean;
};

/**
 * Library provider: the router's link component and the interface strings.
 *
 * It renders nothing of its own and injects no style. Colours, type, spacing and motion come from
 * `@handijitcom/ui/tokens.css`, which the application loads once; a brand override is a plain
 * `--hd-*` declaration in the application's own stylesheet.
 * @example <UiProvider linkComponent={NextLink} labels={{ close: 'Kapat' }}><App /></UiProvider>
 */
const UiProvider: FC<Props> = ({ children, linkComponent, labels, hasOneLineCells }) => {
  const value = useMemo(
    () => ({ linkComponent, labels, hasOneLineCells }),
    [linkComponent, labels, hasOneLineCells],
  );

  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
};

export default UiProvider;

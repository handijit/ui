'use client';

import { memo, type ReactNode, useEffect, useRef, useState } from 'react';

import { Clipboard, FileEarmarkExcel, FileEarmarkPdf, Printer } from 'react-bootstrap-icons';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { resolveLabel } from '../../helpers/label.helper';
import UISize from '../../enums/ui-size.enum';
import UIVariant from '../../enums/ui-variant.enum';
import { useUi } from '../../theme/context';
import Button from '../Button';
import IconButton from '../IconButton';
import Spinner from '../Spinner';

import styles from './index.module.scss';

/** The four exports, in the order they are drawn. */
export type ExportActionKind = 'copy' | 'excel' | 'pdf' | 'print';

/** What a button runs. A returned promise keeps the button busy until it settles. */
export type ExportActionHandler = () => void | Promise<unknown>;

export type ExportActionsLabels = {
  label: string;
  copy: string;
  excel: string;
  pdf: string;
  print: string;
};

type Props = {
  /** Each callback draws its button; a missing one draws nothing. */
  onCopy?: ExportActionHandler;
  onExcel?: ExportActionHandler;
  onPdf?: ExportActionHandler;
  onPrint?: ExportActionHandler;
  /** Every button passive: there is nothing to export yet. */
  isDisabled?: boolean;
  /** Icons only: the names stay as the buttons' accessible names. */
  isIconOnly?: boolean;
  /** `sm` (32px) for a table's toolbar; `md` (40px) beside the page's own buttons. */
  size?: 'sm' | 'md';
  /** The group's name; `labels.exportActions.label` by default. */
  label?: string;
  labels?: Partial<ExportActionsLabels>;
  className?: string;
  testId?: string;
};

const ICONS: Record<ExportActionKind, ReactNode> = {
  copy: <Clipboard aria-hidden />,
  excel: <FileEarmarkExcel aria-hidden />,
  pdf: <FileEarmarkPdf aria-hidden />,
  print: <Printer aria-hidden />,
};

const isThenable = (value: unknown): value is PromiseLike<unknown> =>
  typeof (value as PromiseLike<unknown> | undefined)?.then === 'function';

/**
 * A table's export buttons (3.14): Copy, Excel, PDF and Print, each drawn only when its callback is
 * given. UI only: it makes no file. A callback that returns a promise keeps its own button busy
 * (a spinner, `aria-busy`, no second click) until the promise settles; the others stay usable. A
 * rejected promise only ends the wait: report the error from the callback.
 */
const ExportActions = ({
  onCopy,
  onExcel,
  onPdf,
  onPrint,
  isDisabled = false,
  isIconOnly = false,
  size = 'sm',
  label,
  labels: labelProps,
  className,
  testId,
}: Props) => {
  const { labels: config } = useUi();
  const text = { ...config?.exportActions, ...labelProps };
  const [pending, setPending] = useState<Partial<Record<ExportActionKind, boolean>>>({});
  /* A promise that settles after the group is gone must not write its state. */
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const handlers: [ExportActionKind, ExportActionHandler | undefined][] = [
    ['copy', onCopy],
    ['excel', onExcel],
    ['pdf', onPdf],
    ['print', onPrint],
  ];
  const actions = handlers.filter(
    (entry): entry is [ExportActionKind, ExportActionHandler] => entry[1] !== undefined,
  );

  if (actions.length === 0) return null;

  /* A busy button is `disabled`: a second click cannot reach its callback. */
  const run = (kind: ExportActionKind, handler: ExportActionHandler) => {
    const result = handler();
    if (!isThenable(result)) return;

    setPending(current => ({ ...current, [kind]: true }));
    const settle = () => {
      if (isMountedRef.current) setPending(current => ({ ...current, [kind]: false }));
    };
    result.then(settle, settle);
  };

  return (
    <div
      role="group"
      aria-label={resolveLabel('ExportActions.label', label, text.label)}
      className={cx(styles.exportActions, className)}
      data-testid={testId}
    >
      {actions.map(([kind, handler]) => {
        const name = resolveLabel(`ExportActions.labels.${kind}`, text[kind]);
        const isPending = pending[kind] === true;
        /*
         * 3.26: printing opens the operating system's print dialog, which a page cannot observe:
         * the design standard's "button without effect" check (`@handijitcom/qa`) skips it.
         */
        const native = kind === 'print' ? { 'data-qa-native': '' } : {};

        return isIconOnly ? (
          <IconButton
            key={kind}
            icon={isPending ? <Spinner size="sm" label="" /> : ICONS[kind]}
            label={name}
            variant="secondary"
            size={size}
            disabled={isDisabled || isPending}
            aria-busy={isPending || undefined}
            onClick={() => run(kind, handler)}
            {...native}
          />
        ) : (
          <Button
            type="button"
            key={kind}
            variant={UIVariant.SECONDARY}
            size={size === 'sm' ? UISize.SMALL : UISize.MEDIUM}
            startIcon={ICONS[kind]}
            isLoading={isPending}
            disabled={isDisabled}
            onClick={() => run(kind, handler)}
            {...native}
          >
            {name}
          </Button>
        );
      })}
    </div>
  );
};

export default /*#__PURE__*/ memo(
  /*#__PURE__*/ named(ExportActions, 'ExportActions'),
) as typeof ExportActions;

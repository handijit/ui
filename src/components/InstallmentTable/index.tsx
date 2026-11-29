'use client';

import { memo, type ReactNode, useId, useState } from 'react';

import { CheckCircleFill } from 'react-bootstrap-icons';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { resolveFormatter, resolveLabel } from '../../helpers/label.helper';
import { useUi } from '../../theme/context';
import type { Formatter } from '../../types/theme.type';
import Price from '../Price';
import Select from '../Select';
import Skeleton from '../Skeleton';

import styles from './index.module.scss';

/** One plan of a card family: the count, the monthly payment and the total, formatted. */
export type InstallmentOption = {
  count: number;
  monthly: string;
  total: string;
  /**
   * The total as a number, to find the lowest (minor units, e.g. `149548`). Read from `total`
   * ("1.495,48", Turkish grouping) when omitted.
   */
  totalMinor?: number;
};

/** A card family ("Bonus", "World", "Axess") and its plans. */
export type InstallmentFamily = {
  key: string;
  name: string;
  /** The family's mark, drawn before its name (decorative: `alt=""`). */
  logo?: ReactNode;
  options: readonly InstallmentOption[];
};

export type InstallmentTableLabels = {
  family: string;
  count: string;
  countValue: Formatter<[count: number]>;
  single: string;
  monthly: string;
  total: string;
  best: string;
  empty: string;
  loading: string;
};

type Props = {
  families: readonly InstallmentFamily[];
  /** The table's accessible name ("Taksit seçenekleri"). */
  label: string;
  /** The currency sign; the provider's `labels.currency` by default (`Price`). */
  currency?: string;
  /**
   * `auto` (default): the family × count table where it fits and the family selector with one
   * family's plans in a narrow container (a container query). `table` / `compact` force one.
   */
  layout?: 'auto' | 'table' | 'compact';
  isLoading?: boolean;
  labels?: Partial<InstallmentTableLabels>;
  className?: string;
  testId?: string;
};

/** Every count any family offers, ascending. */
const countsOf = (families: readonly InstallmentFamily[]): number[] =>
  [...new Set(families.flatMap(family => family.options.map(option => option.count)))].sort(
    (first, second) => first - second,
  );

/** "1.466,16" → 1466.16; only to compare totals, never to display. */
const amountOf = (formatted: string): number =>
  Number(
    formatted
      .replace(/[^\d,.-]/g, '')
      .replace(/\./g, '')
      .replace(',', '.'),
  );

/**
 * The family with the lowest total for each count — only where two or more families offer it,
 * so a lone plan is never called "the best".
 */
const bestByCount = (families: readonly InstallmentFamily[]): Map<number, string> => {
  const best = new Map<number, { key: string; total: number; ties: number }>();

  for (const family of families)
    for (const option of family.options) {
      const total = option.totalMinor ?? amountOf(option.total);
      const current = best.get(option.count);
      if (!current || total < current.total)
        best.set(option.count, { key: family.key, total, ties: 1 });
      else if (total === current.total) current.ties += 1;
    }

  const offeredBy = (count: number): number =>
    families.filter(family => family.options.some(option => option.count === count)).length;

  return new Map(
    [...best]
      .filter(([count, entry]) => offeredBy(count) > 1 && entry.ties === 1)
      .map(([count, entry]) => [count, entry.key]),
  );
};

/**
 * InstallmentTable (3.10) — card instalments: card family × instalment count, each cell the
 * monthly payment over the total, the lowest total of a count marked "best" (a tint, an icon and
 * the word, never colour alone). In a narrow container it becomes a family selector over one
 * family's plans. Loading draws the table's rows as placeholders; no plan draws `labels.empty`.
 * @example <InstallmentTable label="Taksit seçenekleri" families={[{ key: 'bonus', name: 'Bonus', options: [{ count: 1, monthly: '1.466,16', total: '1.466,16' }, { count: 3, monthly: '498,49', total: '1.495,48' }] }]} />
 */
const InstallmentTable = ({
  families,
  label,
  currency,
  layout = 'auto',
  isLoading = false,
  labels: labelProps,
  className,
  testId,
}: Props) => {
  const { labels: config } = useUi();
  const text = config?.installments;
  const selectId = useId();
  const [chosen, setChosen] = useState<string | null>(null);

  const t = (key: Exclude<keyof InstallmentTableLabels, 'countValue'>) =>
    resolveLabel(`InstallmentTable.labels.${key}`, labelProps?.[key], text?.[key]);
  const countText = (count: number) =>
    count === 1
      ? t('single')
      : resolveFormatter(
          'InstallmentTable.labels.countValue',
          labelProps?.countValue ?? text?.countValue,
          count,
        );
  /* The cell's colour and weight (a semibold monthly, a quiet total), not `Price`'s own. */
  const money = (value: string) => (
    <Price value={value} currency={currency} size="inherit" className={styles.money} />
  );

  const root = cx(styles.installments, styles[`installments--${layout}`], className);

  if (isLoading)
    return (
      <div className={root} data-testid={testId} aria-busy>
        <span role="status" className={styles.srOnly}>
          {t('loading')}
        </span>
        <div className={styles.skeleton} aria-hidden>
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} variant="text" height={20} />
          ))}
        </div>
      </div>
    );

  const offered = families.filter(family => family.options.length > 0);
  if (offered.length === 0)
    return (
      <div className={root} data-testid={testId}>
        <p className={styles.empty}>{t('empty')}</p>
      </div>
    );

  const counts = countsOf(offered);
  const best = bestByCount(offered);
  const bestText = t('best');
  const current =
    offered.find(family => family.key === chosen) ?? (offered[0] as InstallmentFamily);

  const cell = (family: InstallmentFamily, count: number) => {
    const option = family.options.find(item => item.count === count);
    if (!option)
      return (
        <td key={family.key} className={cx(styles.cell, styles['cell--none'])}>
          —
        </td>
      );

    const isBest = best.get(count) === family.key;
    return (
      <td key={family.key} className={cx(styles.cell, isBest && styles['cell--best'])}>
        <span className={styles.cell__monthly}>{money(option.monthly)}</span>
        <span className={styles.cell__total}>{money(option.total)}</span>
        {isBest && (
          <span className={styles.cell__best}>
            <CheckCircleFill aria-hidden /> {bestText}
          </span>
        )}
      </td>
    );
  };

  const table = (
    <table className={styles.table} aria-label={label}>
      <thead>
        <tr>
          <th scope="col">{t('count')}</th>
          {offered.map(family => (
            <th key={family.key} scope="col">
              <span className={styles.family}>
                {family.logo && <span className={styles.family__logo}>{family.logo}</span>}
                {family.name}
              </span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {counts.map(count => (
          <tr key={count}>
            <th scope="row">{countText(count)}</th>
            {offered.map(family => cell(family, count))}
          </tr>
        ))}
      </tbody>
    </table>
  );

  const compact = (
    <div className={styles.compact}>
      <Select
        id={selectId}
        label={t('family')}
        size="sm"
        value={current.key}
        options={offered.map(family => ({ value: family.key, label: family.name }))}
        onChange={setChosen}
      />
      <table
        className={cx(styles.table, styles['table--compact'])}
        aria-label={`${label} — ${current.name}`}
      >
        <thead>
          <tr>
            <th scope="col">{t('count')}</th>
            <th scope="col">{t('monthly')}</th>
            <th scope="col">{t('total')}</th>
          </tr>
        </thead>
        <tbody>
          {current.options.map(option => {
            const isBest = best.get(option.count) === current.key;
            return (
              <tr key={option.count} className={cx(isBest && styles['row--best'])}>
                <th scope="row">
                  {countText(option.count)}
                  {isBest && (
                    <span className={styles.cell__best}>
                      <CheckCircleFill aria-hidden /> {bestText}
                    </span>
                  )}
                </th>
                <td className={styles.compact__monthly}>{money(option.monthly)}</td>
                <td className={styles.compact__total}>{money(option.total)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className={root} data-testid={testId}>
      {layout !== 'compact' && <div className={styles.installments__wide}>{table}</div>}
      {layout !== 'table' && <div className={styles.installments__narrow}>{compact}</div>}
    </div>
  );
};

export default /*#__PURE__*/ memo(
  /*#__PURE__*/ named(InstallmentTable, 'InstallmentTable'),
) as typeof InstallmentTable;

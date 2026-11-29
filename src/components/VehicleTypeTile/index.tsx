import { memo, type ReactNode } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import type { UiLinkExtraProps } from '../../types/link.type';
import UiLink from '../Link';
import Tooltip from '../Tooltip';

import styles from './index.module.scss';

/** One line of the tile's tooltip: "Segment · Hafif ticari", "Motorlar · F1C, F1A". */
export type VehicleTypeTileDetail = {
  label: ReactNode;
  value: ReactNode;
};

/** `xs` 48px · `sm` 72px · `md` 112px · `lg` 160px wide; `fill` takes its container's width. */
export type VehicleTypeTileSize = 'xs' | 'sm' | 'md' | 'lg' | 'fill';

type Props = {
  /** The type's name ("Daily Şasi"): the tile's accessible name and its tooltip's title. */
  name: string;
  /** The image URL: a transparent PNG, drawn whole (`contain`) and centred. */
  src?: string;
  /** Your own image element instead of `src` (`next/image`); give it `alt=""`. */
  image?: ReactNode;
  /** Default `sm`. */
  size?: VehicleTypeTileSize;
  /**
   * The tooltip's lines, in order: segment, model range, engines, years, product count. The
   * labels and the values are yours (the library knows no vehicle data).
   */
  details?: readonly VehicleTypeTileDetail[];
  /** The type's page: the tile becomes a link. */
  href?: string;
  linkProps?: UiLinkExtraProps;
  /** The name under the box (a strip of types with captions). */
  hasCaption?: boolean;
  className?: string;
  testId?: string;
};

/**
 * VehicleTypeTile (3.10) — a vehicle type's picture in a white, rounded box of a fixed ratio
 * (3:2), the same in both themes: the photos are transparent PNGs cut for a white ground, and a
 * dark box behind them read as a hole. The image is drawn whole and centred. On hover and focus a
 * tooltip lists what you pass in `details` (segment, models, engines, years, product count).
 * @example <VehicleTypeTile name="Daily Şasi" src="/araclar/daily-sasi.png" size="sm" details={[{ label: 'Segment', value: 'Hafif ticari' }, { label: 'Yıllar', value: '2014–2024' }]} />
 */
const VehicleTypeTile = ({
  name,
  src,
  image,
  size = 'sm',
  details = [],
  href,
  linkProps,
  hasCaption = false,
  className,
  testId,
}: Props) => {
  const picture = image ?? (src ? <img src={src} alt="" loading="lazy" decoding="async" /> : null);
  const box = (
    <span className={styles.tile__box}>
      {picture}
      <span className={styles.srOnly}>{name}</span>
    </span>
  );
  const body = href ? (
    <UiLink {...linkProps} href={href} className={styles.tile__link}>
      {box}
    </UiLink>
  ) : (
    box
  );

  return (
    <span className={cx(styles.tile, styles[`tile--${size}`], className)} data-testid={testId}>
      {details.length > 0 ? (
        <Tooltip
          bubbleClassName={styles.tip}
          content={
            <>
              <span className={styles.tip__title}>{name}</span>
              {/* Spans, not a `dl`: the bubble is phrasing content and is read as one description. */}
              <span className={styles.tip__list}>
                {details.map((detail, index) => (
                  // The lines are a fixed, ordered list given at once: the position is their identity.
                  <span key={index} className={styles.tip__row}>
                    <span className={styles.tip__label}>{detail.label}</span>{' '}
                    <span className={styles.tip__value}>{detail.value}</span>
                  </span>
                ))}
              </span>
            </>
          }
        >
          {body}
        </Tooltip>
      ) : (
        body
      )}
      {hasCaption && (
        <span aria-hidden className={styles.tile__caption} title={name}>
          {name}
        </span>
      )}
    </span>
  );
};

export default /*#__PURE__*/ memo(
  /*#__PURE__*/ named(VehicleTypeTile, 'VehicleTypeTile'),
) as typeof VehicleTypeTile;

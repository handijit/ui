import { type FC, memo, type ReactNode, useId } from 'react';

import { cx } from '../../helpers/class-name.helper';
import SectionHeader from '../SectionHeader';

import styles from './index.module.scss';

type Props = {
  children: ReactNode;
  /** The section's heading; it also names the region. Without it the section is a plain group. */
  title?: string;
  description?: string;
  /** At the heading's end ("Tümünü gör"). */
  action?: ReactNode;
  /** The heading's level; default `h2`. */
  headingLevel?: 'h2' | 'h3';
  /** The gap between the heading and the content, and between the children: `sm` 12 · `md` 16 · `lg` 24px. */
  spacing?: 'sm' | 'md' | 'lg';
  className?: string;
  testId?: string;
};

/**
 * PageSection (3.10) — one section of a page: an optional heading (`SectionHeader`, which names the
 * region) over its content, with one spacing rule inside. Sections sit in a `PageContainer`, which
 * spaces them apart.
 * @example <PageSection title="Çok satanlar" action={<TextLink href="/cok-satanlar">Tümünü gör</TextLink>}><ProductCarousel … /></PageSection>
 */
const PageSection: FC<Props> = ({
  children,
  title,
  description,
  action,
  headingLevel = 'h2',
  spacing = 'md',
  className,
  testId,
}) => {
  const headingId = useId();

  return (
    <section
      className={cx(styles.section, styles[`section--${spacing}`], className)}
      aria-labelledby={title ? headingId : undefined}
      data-testid={testId}
    >
      {title && (
        <SectionHeader
          id={headingId}
          title={title}
          description={description}
          action={action}
          as={headingLevel}
        />
      )}
      {children}
    </section>
  );
};

export default /*#__PURE__*/ memo(PageSection) as typeof PageSection;

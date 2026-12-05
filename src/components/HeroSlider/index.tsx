'use client';

import {
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  memo,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';

import { ChevronLeft, ChevronRight, PauseFill, PlayFill } from 'react-bootstrap-icons';

import { MOBILE_BREAKPOINT } from '../../constants/breakpoint.constants';
import { shouldAutoplay, wrapIndex } from '../../helpers/autoplay.helper';
import { type CarouselAspectRatio, aspectRatioStyle } from '../../helpers/carousel.helper';
import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { resolveFormatter, resolveLabel } from '../../helpers/label.helper';
import useReducedMotion from '../../hooks/useReducedMotion';
import { useUi } from '../../theme/context';
import type { UiLinkExtraProps } from '../../types/link.type';
import type { Formatter } from '../../types/theme.type';
import IconButton from '../IconButton';
import UiLink from '../Link';

import styles from './index.module.scss';

export type { CarouselAspectRatio } from '../../helpers/carousel.helper';

/** A slide's picture: a wide file, an optional narrow one for a phone, and its text alternative. */
export type HeroSlideImage = {
  src: string;
  /** Drawn up to the mobile breakpoint (640px) instead of `src`: a crop made for a tall screen. */
  narrowSrc?: string;
  /** What the picture says; `''` for a picture that only decorates (the overlay says it all). */
  alt: string;
  /** The file's intrinsic size: the browser reserves the room before it loads. */
  width?: number;
  height?: number;
};

export type HeroSlide = {
  id: string;
  image: HeroSlideImage;
  /** The whole picture becomes a link. */
  href?: string;
  linkProps?: UiLinkExtraProps;
  /** Drawn over the picture: a heading, a line, a button. Its links and buttons stay clickable. */
  content?: ReactNode;
};

export type HeroSliderLabels = {
  label: string;
  roleDescription: string;
  slideRoleDescription: string;
  slide: Formatter<[index: number, total: number]>;
  previous: string;
  next: string;
  pause: string;
  play: string;
};

type Props = {
  slides: HeroSlide[];
  /** The slider's name; `labels.heroSlider.label` by default. */
  label?: string;
  /** The slides' width-to-height ratio from a width up: `{ base: '4 / 3', lg: '3 / 1' }`. */
  aspectRatio?: CarouselAspectRatio;
  /** Milliseconds each slide stays while it plays. */
  interval?: number;
  /** `false`: the slides change only by the arrows, the dots, the keys or a swipe. */
  isAutoplay?: boolean;
  labels?: Partial<HeroSliderLabels>;
  className?: string;
  testId?: string;
};

/* In a right-to-left page the next slide comes from the left: keys and swipes turn round. */
const isRtl = (element: Element): boolean => getComputedStyle(element).direction === 'rtl';

const DEFAULT_RATIO: CarouselAspectRatio = { base: '4 / 3', md: '21 / 9' };
/* A horizontal drag longer than this changes the slide. */
const SWIPE_DISTANCE = 40;

/**
 * Wide slides at the top of a page (3.14): a responsive picture per slide (`<picture>` with a
 * narrow source), an optional link and overlay, arrows, dots, ←/→, a swipe, and autoplay with a
 * pause button (WCAG 2.2.2). It holds still under the pointer, while a slide has the keyboard
 * focus, off screen (`IntersectionObserver`), in a hidden tab and with `prefers-reduced-motion`.
 * The APG carousel pattern: a named region, each slide a named group, only the current slide
 * reachable, and its change announced only while it does not play by itself.
 *
 * Not built on `Carousel`: that is a rail of several cards whose state is read from its scroll
 * position; a hero shows one slide whose index a timer drives, with the controls over it.
 */
const HeroSlider = ({
  slides,
  label,
  aspectRatio = DEFAULT_RATIO,
  interval = 6000,
  isAutoplay = true,
  labels: labelProps,
  className,
  testId,
}: Props) => {
  const { labels: config } = useUi();
  const text = { ...config?.heroSlider, ...labelProps };
  const rootRef = useRef<HTMLElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const swipeRef = useRef<number | null>(null);
  /* A swipe that ended on a slide's link must not follow it. */
  const didSwipeRef = useRef(false);
  const isReducedMotion = useReducedMotion();

  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isDocumentHidden, setIsDocumentHidden] = useState(false);

  const count = slides.length;
  const index = Math.min(current, Math.max(count - 1, 0));
  const canAutoplay = isAutoplay && !isReducedMotion && count > 1;
  const isPlaying =
    canAutoplay && shouldAutoplay({ isPaused, isHovered, hasFocus, isVisible, isDocumentHidden });

  /* Off screen it holds still: nobody reads it, and it would move the page's content. */
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting));
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleChange = () => setIsDocumentHidden(document.visibilityState === 'hidden');
    handleChange();
    document.addEventListener('visibilitychange', handleChange);
    return () => document.removeEventListener('visibilitychange', handleChange);
  }, []);

  /* One timer per shown slide: a slide chosen by hand gets its whole interval too. */
  useEffect(() => {
    if (!isPlaying) return;

    const timer = window.setTimeout(() => setCurrent(wrapIndex(index, 1, count)), interval);
    return () => window.clearTimeout(timer);
  }, [isPlaying, index, count, interval]);

  /* Only the current slide is reachable: the others are `inert` (out of the tab order and speech). */
  useEffect(() => {
    slideRefs.current.forEach((slide, position) =>
      slide?.toggleAttribute('inert', position !== index),
    );
  }, [index, count]);

  if (count === 0) return null;

  const go = (step: number) => setCurrent(wrapIndex(index, step, count));
  const slideLabel = (position: number) =>
    resolveFormatter('HeroSlider.labels.slide', text.slide, position + 1, count);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const isForward = (event.key === 'ArrowRight') !== isRtl(event.currentTarget);
    event.preventDefault();
    go(isForward ? 1 : -1);
  };

  const handleSlidesBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHasFocus(false);
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = swipeRef.current;
    swipeRef.current = null;
    if (start === null || Math.abs(event.clientX - start) < SWIPE_DISTANCE) return;
    didSwipeRef.current = true;
    const isLeftward = event.clientX < start;
    go(isLeftward !== isRtl(rootRef.current as HTMLElement) ? 1 : -1);
  };

  return (
    <section
      ref={rootRef}
      className={cx(styles.hero, className)}
      aria-roledescription={resolveLabel('HeroSlider.labels.roleDescription', text.roleDescription)}
      aria-label={resolveLabel('HeroSlider.label', label, text.label)}
      style={aspectRatioStyle(aspectRatio) as CSSProperties}
      data-testid={testId}
      onKeyDown={handleKeyDown}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
    >
      {/* APG order: the rotation control first, then the arrows, the slides and the dots. */}
      {canAutoplay && (
        <IconButton
          icon={isPaused ? <PlayFill aria-hidden /> : <PauseFill aria-hidden />}
          label={
            isPaused
              ? resolveLabel('HeroSlider.labels.play', text.play)
              : resolveLabel('HeroSlider.labels.pause', text.pause)
          }
          variant="secondary"
          shape="round"
          size="sm"
          className={styles.hero__toggle}
          onClick={() => setIsPaused(!isPaused)}
        />
      )}
      {count > 1 && (
        <>
          <IconButton
            icon={<ChevronLeft aria-hidden className={styles.hero__arrowIcon} />}
            label={resolveLabel('HeroSlider.labels.previous', text.previous)}
            variant="secondary"
            shape="round"
            className={cx(styles.hero__arrow, styles['hero__arrow--previous'])}
            onClick={() => go(-1)}
          />
          <IconButton
            icon={<ChevronRight aria-hidden className={styles.hero__arrowIcon} />}
            label={resolveLabel('HeroSlider.labels.next', text.next)}
            variant="secondary"
            shape="round"
            className={cx(styles.hero__arrow, styles['hero__arrow--next'])}
            onClick={() => go(1)}
          />
        </>
      )}

      <div
        className={styles.hero__viewport}
        onFocus={() => setHasFocus(true)}
        onBlur={handleSlidesBlur}
        onPointerDown={event => {
          swipeRef.current = event.clientX;
          didSwipeRef.current = false;
        }}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          swipeRef.current = null;
        }}
        onClickCapture={event => {
          if (!didSwipeRef.current) return;
          didSwipeRef.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        <div
          className={styles.hero__track}
          style={{ '--ui-hero-index': index } as CSSProperties}
          /* Announced when the reader moves it; silent while it plays by itself. */
          aria-live={isPlaying ? 'off' : 'polite'}
        >
          {slides.map((slide, position) => {
            const picture = (
              <picture className={styles.hero__picture}>
                {slide.image.narrowSrc && (
                  <source
                    media={`(max-width: ${MOBILE_BREAKPOINT}px)`}
                    srcSet={slide.image.narrowSrc}
                  />
                )}
                <img
                  className={styles.hero__image}
                  src={slide.image.src}
                  alt={slide.image.alt}
                  width={slide.image.width}
                  height={slide.image.height}
                  /* The first slide is the page's largest paint; the others wait for their turn. */
                  loading={position === 0 ? 'eager' : 'lazy'}
                  decoding={position === 0 ? 'sync' : 'async'}
                  draggable={false}
                />
              </picture>
            );

            return (
              <div
                key={slide.id}
                ref={element => {
                  slideRefs.current[position] = element;
                }}
                role="group"
                aria-roledescription={resolveLabel(
                  'HeroSlider.labels.slideRoleDescription',
                  text.slideRoleDescription,
                )}
                aria-label={slideLabel(position)}
                className={styles.hero__slide}
              >
                {slide.href ? (
                  <UiLink {...slide.linkProps} href={slide.href} className={styles.hero__link}>
                    {picture}
                  </UiLink>
                ) : (
                  picture
                )}
                {slide.content && <div className={styles.hero__content}>{slide.content}</div>}
              </div>
            );
          })}
        </div>
      </div>

      {count > 1 && (
        <div className={styles.hero__dots}>
          {slides.map((slide, position) => (
            <button
              key={slide.id}
              type="button"
              className={cx(styles.hero__dot, position === index && styles['hero__dot--active'])}
              aria-label={slideLabel(position)}
              aria-current={position === index ? 'true' : undefined}
              onClick={() => setCurrent(position)}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default /*#__PURE__*/ memo(
  /*#__PURE__*/ named(HeroSlider, 'HeroSlider'),
) as typeof HeroSlider;

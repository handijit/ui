'use client';

import {
  type KeyboardEvent,
  memo,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

import { MOBILE_BREAKPOINT } from '../../constants/breakpoint.constants';
import UISize from '../../enums/ui-size.enum';
import UIVariant from '../../enums/ui-variant.enum';
import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { captureFocus, focusableWithin } from '../../helpers/focus.helper';
import { resolveFormatter, resolveLabel } from '../../helpers/label.helper';
import {
  findPresentStep,
  isTargetPresent,
  padRect,
  placeTourCard,
  resolveTourTarget,
  revealTarget,
  type TourCardSide,
  type TourTarget,
} from '../../helpers/tour.helper';
import useDismissOnEscape from '../../hooks/useDismissOnEscape';
import useReducedMotion from '../../hooks/useReducedMotion';
import { useUi } from '../../theme/context';
import Button from '../Button';

import styles from './index.module.scss';
import type { PositioningRect, PositionSide } from '@/types/positioning.type';
import type { Formatter } from '@/types/theme.type';

export type { TourTarget } from '../../helpers/tour.helper';

/** One stop of a tour. */
export type TourStep = {
  /** Stable key of the step. The card is drawn anew per step, so a screen reader reads it. */
  id: string;
  /** The element the step points at (a selector or a getter), or `null` for a centred card. */
  target: TourTarget;
  /** The card's heading; it names the dialog. */
  title: string;
  /** One or two short sentences. */
  content: ReactNode;
  /** The side of the target the card prefers; it moves when there is no room. Default `bottom`. */
  placement?: PositionSide;
  /** Room between the target and the spotlight's edge, px. Default 8. */
  spotlightPadding?: number;
  /** The target stays clickable through the spotlight (try the control). Default `false`. */
  isTargetInteractive?: boolean;
  /** This step's forward button text, instead of `labels.next` / `labels.finish`. */
  actionLabel?: string;
  /**
   * 4.7: brings the step's screen up when the tour moves to it (a route of the program). Its
   * target is then waited for (`TOUR_TARGET_WAIT_MS`) before the step counts as missing; until
   * the tour reaches it, the step counts as present.
   */
  onEnter?: () => void;
  /** 4.7: a short loop beside the text (`TourMotion`): what the user does here. */
  animation?: ReactNode;
};

/** How long a prepared step's target is waited for after its screen is asked for (ms). */
export const TOUR_TARGET_WAIT_MS = 3000;
const TARGET_POLL_MS = 100;

/** Why the tour closed: the last step's button, the skip button or `Escape`. */
export type TourCloseReason = 'finish' | 'skip' | 'escape';

export type TourLabels = {
  /** The forward button ("İleri"). */
  next: string;
  /** The backward button ("Geri"). */
  back: string;
  /** The forward button on the last step ("Bitir"). */
  finish: string;
  /** Ends the tour from any step ("Turu geç"). */
  skip: string;
  /** The position among the steps on screen, e.g. `(current, total) => current + ' / ' + total`. */
  progress: Formatter<[current: number, total: number]>;
};

type Props = {
  steps: readonly TourStep[];
  isOpen: boolean;
  /** Controlled step (an index into `steps`); with it, `onStepChange` moves the tour. */
  stepIndex?: number;
  /** The first step when uncontrolled; the tour starts there each time it opens. Default 0. */
  defaultStepIndex?: number;
  /** Called with the step the tour moves to, also when it skips a step whose target is missing. */
  onStepChange?: (index: number, step: TourStep) => void;
  /** Called when the tour ends; the caller sets `isOpen` to `false`. */
  onClose: (reason: TourCloseReason, index: number) => void;
  labels?: Partial<TourLabels>;
  className?: string;
  testId?: string;
};

type Resolution = { index: number; element: Element | null; present: boolean[] };

type Geometry = {
  stepId: string;
  hole: PositioningRect | null;
  card: { top: number; left: number; side: TourCardSide } | null;
  dock: 'top' | 'bottom' | null;
};

const PHONE_QUERY = `(max-width: ${MOBILE_BREAKPOINT}px)`;
/* The docked card covers about this share of a phone's height; the target is revealed above it. */
const DOCK_SHARE = 0.45;

/* A phone-width viewport, followed live. `false` on the server and before the first effect. */
const useIsPhone = (): boolean => {
  const [isPhone, setIsPhone] = useState(false);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;

    const query = window.matchMedia(PHONE_QUERY);
    setIsPhone(query.matches);
    const handleChange = (event: MediaQueryListEvent) => setIsPhone(event.matches);
    query.addEventListener('change', handleChange);
    return () => query.removeEventListener('change', handleChange);
  }, []);

  return isPhone;
};

/* The four transparent blocks around the hole: the page is blocked, the target is not. */
const blocksAround = (hole: PositioningRect) => [
  { key: 'top', top: 0, left: 0, right: 0, height: Math.max(hole.top, 0) },
  { key: 'bottom', top: hole.top + hole.height, left: 0, right: 0, bottom: 0 },
  { key: 'left', top: hole.top, left: 0, width: Math.max(hole.left, 0), height: hole.height },
  { key: 'right', top: hole.top, left: hole.left + hole.width, right: 0, height: hole.height },
];

/**
 * A guided tour (3.17): a dimmed page with a spotlight cut around one element at a time and a card
 * beside it — title, text, "2 / 7", back, next (finish on the last step) and skip.
 *
 * Controlled by the caller and free of any router: `isOpen`, optionally `stepIndex` +
 * `onStepChange`, and `onClose(reason)`. A step whose target is missing or hidden is skipped in
 * the direction of travel and left out of the count; a step with `target: null` is a centred card.
 * The target is scrolled into the free part of the screen (below `--ui-header-height`) and the
 * spotlight follows scrolling and resizing. On a phone-width screen the card docks at the bottom
 * (at the top when the target is low). `Escape` skips, ←/→ step, `Tab` stays in the card; focus
 * moves to the card's forward button and returns where it was when the tour closes.
 */
const Tour = ({
  steps,
  isOpen,
  stepIndex,
  defaultStepIndex = 0,
  onStepChange,
  onClose,
  labels: labelProps,
  className,
  testId,
}: Props) => {
  const { labels: config } = useUi();
  const text = { ...config?.tour, ...labelProps };
  const titleId = useId();
  const contentId = useId();
  const isReducedMotion = useReducedMotion();
  const isPhone = useIsPhone();

  const [uncontrolledIndex, setUncontrolledIndex] = useState(defaultStepIndex);
  const isControlled = stepIndex !== undefined;
  const requested = isControlled ? stepIndex : uncontrolledIndex;

  const [resolution, setResolution] = useState<Resolution | null>(null);
  const [geometry, setGeometry] = useState<Geometry | null>(null);
  /* Bumped when the step's element leaves the document: the step is resolved again. */
  const [revision, setRevision] = useState(0);
  const [container, setContainer] = useState<HTMLElement | null>(null);

  const cardRef = useRef<HTMLDivElement>(null);
  const forwardRef = useRef<HTMLButtonElement>(null);
  const directionRef = useRef<1 | -1>(1);
  const focusedStepRef = useRef<string | null>(null);
  const frameRef = useRef(0);
  /* The step whose screen is being waited for, and since when (4.7). */
  const waitRef = useRef<{ step: number; since: number }>({ step: -1, since: 0 });
  /* The steps found missing on this run: a check (`@handijitcom/qa`) reads them. */
  const missingRef = useRef(new Set<string>());

  const goTo = useCallback(
    (index: number) => {
      steps[index].onEnter?.();
      if (!isControlled) setUncontrolledIndex(index);
      onStepChange?.(index, steps[index]);
    },
    [isControlled, onStepChange, steps],
  );

  /* Each opening starts forward, at the default step when uncontrolled. */
  useEffect(() => {
    if (!isOpen) return;

    directionRef.current = 1;
    focusedStepRef.current = null;
    waitRef.current = { step: -1, since: 0 };
    missingRef.current = new Set();
    steps[isControlled ? stepIndex : defaultStepIndex]?.onEnter?.();
    if (!isControlled) setUncontrolledIndex(defaultStepIndex);
    setContainer(document.body);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only an opening resets the tour
  }, [isOpen]);

  /* Focus goes back where it was when the tour closes (unless it moved on its own meanwhile). */
  useEffect(() => {
    if (!isOpen) return;

    const restore = captureFocus();
    /* The card is read when the tour closes: by then it is the last step's card. */
    const cards = cardRef;
    return () => {
      const active = document.activeElement;
      if (!active || active === document.body || cards.current?.contains(active)) restore();
    };
  }, [isOpen]);

  /*
   * RESOLUTION: which steps are on screen and where the requested one lands. Read after the
   * render, from the document: a missing target skips to the next present step in the direction
   * of travel (or back, at the end), and the caller hears of the move.
   */
  useLayoutEffect(() => {
    if (!isOpen) {
      setResolution(null);
      setGeometry(null);
      return;
    }

    const from = Math.min(Math.max(requested, 0), steps.length - 1);
    const present = steps.map(step => {
      if (step.target === null) return true;
      if (isTargetPresent(resolveTourTarget(step.target))) return true;
      /* A step that brings its own screen is there until it is reached and waited for. */
      return step.onEnter !== undefined;
    });
    const wanted = steps[from];
    if (wanted.onEnter !== undefined && wanted.target !== null) {
      if (!isTargetPresent(resolveTourTarget(wanted.target))) {
        /* Its screen is on its way: look again shortly, until the wait is over. */
        if (waitRef.current.step !== from) waitRef.current = { step: from, since: Date.now() };
        if (Date.now() - waitRef.current.since < TOUR_TARGET_WAIT_MS) {
          const timer = window.setTimeout(() => setRevision(value => value + 1), TARGET_POLL_MS);
          return () => window.clearTimeout(timer);
        }
        present[from] = false;
      }
    }
    const direction = directionRef.current;
    let index = findPresentStep(present, from, direction);
    if (index < 0) index = findPresentStep(present, from, -direction as 1 | -1);
    /* The steps passed over on the way are missing on this run. */
    for (let at = from; at !== index && at >= 0 && at < steps.length; at += direction) {
      missingRef.current.add(steps[at].id);
    }

    if (index < 0) {
      setResolution(null);
      return;
    }

    /*
     * 4.7.2: a step ahead counts until the tour gets there and finds it missing: its screen may
     * come with the steps before it. The count stays whole, and the tour does not end before it.
     */
    const ahead = present.map((isPresent, at) =>
      at > index ? !missingRef.current.has(steps[at].id) : isPresent,
    );
    setResolution({ index, element: resolveTourTarget(steps[index].target), present: ahead });
    if (index !== requested) goTo(index);
  }, [isOpen, requested, steps, revision, goTo]);

  const step = resolution ? steps[resolution.index] : undefined;
  const element = resolution?.element ?? null;

  /* 4.23: the element shown carries a mark while its step stands: a menu item is drawn as chosen. */
  useLayoutEffect(() => {
    if (!element) return;

    element.setAttribute('data-ui-tour-target', '');
    return () => element.removeAttribute('data-ui-tour-target');
  }, [element]);

  const measure = useCallback(
    (step: TourStep) => {
      const card = cardRef.current;
      if (!card) return;

      if (element && !isTargetPresent(element)) {
        setRevision(value => value + 1);
        return;
      }

      const viewport = { width: window.innerWidth, height: window.innerHeight };
      const hole = element
        ? padRect(element.getBoundingClientRect(), step.spotlightPadding ?? 8)
        : null;

      if (isPhone) {
        const isHoleLow = hole !== null && hole.top + hole.height / 2 > viewport.height / 2;
        setGeometry({ stepId: step.id, hole, card: null, dock: isHoleLow ? 'top' : 'bottom' });
        return;
      }

      const size = card.getBoundingClientRect();
      const placement = placeTourCard(hole, size, viewport, step.placement ?? 'bottom');
      setGeometry({ stepId: step.id, hole, card: placement, dock: null });
    },
    [element, isPhone],
  );

  /* A new step: its target comes into view, then the spotlight and the card are measured. */
  useLayoutEffect(() => {
    if (!step) return;

    if (element) {
      revealTarget(element, {
        isReducedMotion,
        bottomInset: isPhone ? window.innerHeight * DOCK_SHARE : 0,
      });
    }
    measure(step);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reveal once per step, not per motion change
  }, [step, element, isPhone, container]);

  /* Scrolling, resizing and whatever the page draws meanwhile (a row that comes late) move the spotlight. */
  useEffect(() => {
    if (!step) return;

    const schedule = () => {
      if (frameRef.current) return;
      frameRef.current = window.requestAnimationFrame(() => {
        frameRef.current = 0;
        measure(step);
      });
    };

    window.addEventListener('resize', schedule);
    window.visualViewport?.addEventListener('resize', schedule);
    window.visualViewport?.addEventListener('scroll', schedule);
    document.addEventListener('scroll', schedule, true);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    if (cardRef.current) observer?.observe(cardRef.current);
    if (element) observer?.observe(element);
    document.addEventListener('transitionend', schedule);
    const page = new MutationObserver(records => {
      const tour = cardRef.current?.parentElement;
      if (records.some(({ target }) => !tour?.contains(target))) schedule();
    });
    page.observe(document.body, { attributes: true, childList: true, subtree: true });

    return () => {
      window.removeEventListener('resize', schedule);
      window.visualViewport?.removeEventListener('resize', schedule);
      window.visualViewport?.removeEventListener('scroll', schedule);
      document.removeEventListener('scroll', schedule, true);
      document.removeEventListener('transitionend', schedule);
      observer?.disconnect();
      page.disconnect();
      if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    };
  }, [step, element, measure, container]);

  /* The geometry of THIS step; the previous step's is stale until the new one is measured. */
  const placed = step && geometry?.stepId === step.id ? geometry : null;
  const isPlaced = placed !== null;

  /* Focus enters the card once it is placed (a hidden element cannot take focus), once per step. */
  useEffect(() => {
    if (!isPlaced || !step || focusedStepRef.current === step.id) return;

    focusedStepRef.current = step.id;
    /* The forward button is always on a placed card. */
    (forwardRef.current as HTMLButtonElement).focus({ preventScroll: true });
  }, [isPlaced, step]);

  const index = resolution?.index ?? 0;
  const present = resolution?.present ?? [];
  const nextIndex = findPresentStep(present, index + 1, 1);
  const previousIndex = findPresentStep(present, index - 1, -1);
  const isLast = nextIndex < 0;

  const close = useCallback((reason: TourCloseReason) => onClose(reason, index), [onClose, index]);
  const dismiss = useCallback(() => close('escape'), [close]);
  useDismissOnEscape(isOpen && resolution !== null, dismiss);

  const goForward = () => {
    if (isLast) {
      close('finish');
      return;
    }
    directionRef.current = 1;
    goTo(nextIndex);
  };

  const goBack = () => {
    if (previousIndex < 0) return;
    directionRef.current = -1;
    goTo(previousIndex);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const isRtl = getComputedStyle(event.currentTarget).direction === 'rtl';

    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const isForward = (event.key === 'ArrowRight') !== isRtl;
      if (isForward) goForward();
      else goBack();
      return;
    }

    /* `Tab` cycles inside the card: the page behind it is blocked. */
    if (event.key !== 'Tab') return;
    const focusable = focusableWithin(event.currentTarget);
    const first = focusable[0];
    const last = focusable.at(-1);
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === event.currentTarget)) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first?.focus();
    }
  };

  if (!isOpen || !resolution || !step || !container) return null;

  const total = present.filter(Boolean).length;
  const current = present.slice(0, index + 1).filter(Boolean).length;
  const hole = placed?.hole ?? null;
  const isInteractive = Boolean(step.isTargetInteractive) && hole !== null;
  const forwardLabel =
    step.actionLabel ??
    (isLast
      ? resolveLabel('Tour.labels.finish', text.finish)
      : resolveLabel('Tour.labels.next', text.next));

  return createPortal(
    <div
      className={cx(styles.tour, isReducedMotion && styles['tour--still'], className)}
      data-ui-tour=""
      data-tour-step={step.id}
      data-tour-missing={[...missingRef.current].join(' ')}
      data-testid={testId}
    >
      {hole ? (
        <div
          className={styles.tour__spotlight}
          style={{ top: hole.top, left: hole.left, width: hole.width, height: hole.height }}
          aria-hidden="true"
        />
      ) : (
        <div className={styles.tour__scrim} aria-hidden="true" />
      )}

      {isInteractive ? (
        blocksAround(hole).map(({ key, ...box }) => (
          <div
            key={key}
            className={styles.tour__block}
            style={box}
            aria-hidden="true"
            data-tour-block={key}
          />
        ))
      ) : (
        <div className={styles.tour__block} style={{ inset: 0 }} aria-hidden="true" />
      )}

      <div
        key={step.id}
        ref={cardRef}
        role="dialog"
        aria-modal={isInteractive ? undefined : 'true'}
        aria-labelledby={titleId}
        aria-describedby={contentId}
        tabIndex={-1}
        className={cx(
          styles.tour__card,
          placed?.dock && styles['tour__card--docked'],
          placed?.dock && styles[`tour__card--docked-${placed.dock}`],
        )}
        style={{
          ...(placed?.card ? { top: placed.card.top, left: placed.card.left } : {}),
          visibility: isPlaced ? 'visible' : 'hidden',
        }}
        data-side={placed ? (placed.card?.side ?? `docked-${placed.dock}`) : undefined}
        onKeyDown={handleKeyDown}
      >
        <div className={styles.tour__header}>
          <span className={styles.tour__progress}>
            {resolveFormatter('Tour.labels.progress', text.progress, current, total)}
          </span>
          <Button
            type="button"
            variant={UIVariant.GHOST}
            size={UISize.XSMALL}
            className={styles.tour__skip}
            onClick={() => close('skip')}
          >
            {resolveLabel('Tour.labels.skip', text.skip)}
          </Button>
        </div>
        <h2 id={titleId} className={styles.tour__title}>
          {step.title}
        </h2>
        <div
          className={cx(
            styles.tour__body,
            step.animation !== undefined && styles['tour__body--motion'],
          )}
        >
          {step.animation}
          <div id={contentId} className={styles.tour__content}>
            {step.content}
          </div>
        </div>
        <div className={styles.tour__footer}>
          {previousIndex >= 0 && (
            <Button
              type="button"
              variant={UIVariant.SECONDARY}
              size={UISize.SMALL}
              onClick={goBack}
            >
              {resolveLabel('Tour.labels.back', text.back)}
            </Button>
          )}
          <Button
            type="button"
            ref={forwardRef}
            data-tour-forward=""
            variant={UIVariant.PRIMARY}
            size={UISize.SMALL}
            onClick={goForward}
          >
            {forwardLabel}
          </Button>
        </div>
      </div>
    </div>,
    container,
  );
};

export default /*#__PURE__*/ memo(/*#__PURE__*/ named(Tour, 'Tour')) as typeof Tour;

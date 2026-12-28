'use client';

import {
  type CSSProperties,
  memo,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';

import {
  CheckCircleFill,
  ExclamationTriangleFill,
  InfoCircleFill,
  XCircleFill,
  XLg,
} from 'react-bootstrap-icons';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { hasOpenSurface, subscribeModalStack, topDialog } from '../../helpers/focus.helper';
import { resolveLabel } from '../../helpers/label.helper';
import { showTopLayer } from '../../helpers/portal.helper';
import useClearPlace from '../../hooks/useClearPlace';
import useDismissOnEscape from '../../hooks/useDismissOnEscape';
import { useUi } from '../../theme/context';
import IconButton from '../IconButton';

import styles from './index.module.scss';

export type ToastTone = 'info' | 'success' | 'warning' | 'danger';

export type ToastOptions = {
  tone?: ToastTone;
  /** Görüntülenme süresi (ms). `0` → kendiliğinden kapanmaz. Default by tone; 15 s with an `action`. */
  duration?: number;
  /** Başlığın altındaki bir cümlelik ayrıntı. */
  description?: ReactNode;
  /** Bildirimin içindeki tek eylem ("Geri al"). */
  action?: { label: string; onClick: () => void };
};

type ToastRecord = ToastOptions & { id: number; message: string };

/**
 * Yığının pencerede durduğu kenar ve hizası. `start`/`end` yazı yönünü izler (sağdan sola dilde
 * `end` soldur). Her genişlikte AYNI: 2.2 1025px altında bildirimleri kendiliğinden ortalıyordu.
 */
export type ToastPlacement =
  'bottom-end' | 'bottom-start' | 'bottom-center' | 'top-end' | 'top-start' | 'top-center';

/**
 * Yığının pencere kenarlarından uzaklığı, CSS uzunluğu olarak (`'240px'`, `'var(--app-sidebar)'`).
 * Kenar çubuğu olan uygulama `inlineStart` verir: bildirimler çubuğun üstüne binmez.
 */
export type ToastInset = {
  top?: string;
  bottom?: string;
  inlineStart?: string;
  inlineEnd?: string;
};

/** `inset` → yığının okuduğu özel özellikler (`--ui-toast-inset-*`). */
const insetStyle = (inset: ToastInset | undefined): CSSProperties | undefined => {
  if (!inset) return undefined;

  const entries = [
    ['--ui-toast-inset-top', inset.top],
    ['--ui-toast-inset-bottom', inset.bottom],
    ['--ui-toast-inset-start', inset.inlineStart],
    ['--ui-toast-inset-end', inset.inlineEnd],
  ].filter((entry): entry is [string, string] => entry[1] !== undefined);

  return entries.length > 0 ? (Object.fromEntries(entries) as CSSProperties) : undefined;
};

/** Ton başına ikon: renk TEK BAŞINA anlam taşımaz (WCAG 1.4.1). */
const ICONS: Record<ToastTone, ReactNode> = {
  info: <InfoCircleFill aria-hidden />,
  success: <CheckCircleFill aria-hidden />,
  warning: <ExclamationTriangleFill aria-hidden />,
  danger: <XCircleFill aria-hidden />,
};

/** Ton başına varsayılan süre. */
const DEFAULT_DURATION: Record<ToastTone, number> = {
  info: 4_000,
  success: 4_000,
  warning: 6_000,
  danger: 8_000,
};

/** A notice with an action ("Geri al") stays long enough to be read, found and pressed. */
const ACTION_DURATION = 15_000;

/** How long a plain "Kaydedildi" stays when it lies over a row or a control: long enough to be read. */
const CROWDED_DURATION = 2_500;

/** Aynı anda ekranda duran en fazla bildirim. */
const MAX_VISIBLE = 3;

/* YAYIN MERKEZI — modul duzeyinde, saglayicidan BAGIMSIZ. */
let counter = 0;
/*
 * `new Set()` modul duzeyinde bir CAGRI ve acilama olmadan bundler onu yan etkili sayabilir — Faz
 * 0'da `memo()` cagrilarinda tam olarak bu olmustu.
 */
const listeners = /*#__PURE__*/ new Set<(toasts: ToastRecord[]) => void>();
let queue: ToastRecord[] = [];

/** "Kaydedildi." and nothing to press: the next success takes its place. One kept open on purpose stays. */
const isPassing = ({ action, duration, tone }: ToastOptions): boolean =>
  tone === 'success' && !action && duration !== 0;

/** At most `MAX_VISIBLE`: the oldest goes first, one with an action never for another's sake. */
const fit = (records: ToastRecord[]): ToastRecord[] => {
  const spare = records.slice(0, -1).filter(({ action }) => !action);
  const dropped = new Set(spare.slice(0, Math.max(0, records.length - MAX_VISIBLE)));
  return records.filter(record => !dropped.has(record));
};

const emit = () => listeners.forEach(listener => listener(queue));

const dismiss = (id: number) => {
  queue = queue.filter(item => item.id !== id);
  emit();
};

const push = (message: string, options: ToastOptions = {}): number => {
  counter += 1;
  const id = counter;

  const stays = options.tone === 'success' ? queue.filter(item => !isPassing(item)) : queue;
  queue = fit([...stays, { ...options, id, message }]);
  emit();

  return id;
};

/**
 * BİLDİRİM SÖZLEŞMESİ — süre, ikon ve renk kararları TEK YERDE.
 * @example toast.success('Adres kaydedildi'); toast.error('Kart reddedildi', { action: { label…
 */
export const toast = {
  show: push,
  info: (message: string, options?: ToastOptions) => push(message, { ...options, tone: 'info' }),
  success: (message: string, options?: ToastOptions) =>
    push(message, { ...options, tone: 'success' }),
  warning: (message: string, options?: ToastOptions) =>
    push(message, { ...options, tone: 'warning' }),
  error: (message: string, options?: ToastOptions) => push(message, { ...options, tone: 'danger' }),
  dismiss,
  /** Tümünü kapatır — sayfa geçişinde bayat bildirim taşınmasın. */
  clear: () => {
    queue = [];
    emit();
  },
};

type ItemProps = {
  toast: ToastRecord;
  closeLabel: string;
  /** The stack lies over a row or a control. */
  isCrowded: boolean;
  onDismiss: (id: number) => void;
};

/** Tek bir bildirim satırı; kendi zamanlayıcısını kendisi taşır. */
const ToastItem = ({ toast: record, closeLabel, isCrowded, onDismiss }: ItemProps) => {
  const tone = record.tone ?? 'info';
  const duration = record.duration ?? (record.action ? ACTION_DURATION : DEFAULT_DURATION[tone]);

  const [isPaused, setIsPaused] = useState(false);
  const remainingRef = useRef(duration);
  const startedRef = useRef(0);
  /** Where the pointer was when the notice met it; null while it is elsewhere. */
  const pointerRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (duration === 0 || isPaused) return;

    if (isCrowded && record.duration === undefined && isPassing(record))
      remainingRef.current = Math.min(remainingRef.current, CROWDED_DURATION);
    startedRef.current = Date.now();
    const timer = window.setTimeout(() => onDismiss(record.id), remainingRef.current);

    return () => {
      window.clearTimeout(timer);
      /*
       * Kalan sure KORUNUR: imlec ayrilinca sayac bastan baslasaydi, uzerine bir kez gelinen
       * bildirim ekranda cok daha uzun kaliyordu.
       */
      remainingRef.current = Math.max(0, remainingRef.current - (Date.now() - startedRef.current));
    };
  }, [duration, isCrowded, isPaused, onDismiss, record]);

  return (
    <div
      className={cx(styles.toast, styles[`toast--${tone}`])}
      /*
       * `role="alert"` YALNIZCA hatada: o rol `aria-live="assertive"` demek ve kullanicinin okudugu
       * seyi BOLER.
       */
      role={tone === 'danger' ? 'alert' : 'status'}
      /*
       * Fare uzerindeyken sayac DURUR: kullanici bildirimi okuyor ya da icindeki eylemi tiklamaya
       * gidiyor. A notice drawn under a pointer that rests (the one that pressed "Kaydet") is not being
       * read: only a pointer that moves stops the time.
       */
      onPointerEnter={event => {
        pointerRef.current = { x: event.clientX, y: event.clientY };
      }}
      onPointerMove={event => {
        const met = pointerRef.current;
        if (met !== null && (met.x !== event.clientX || met.y !== event.clientY)) setIsPaused(true);
      }}
      onPointerLeave={() => {
        pointerRef.current = null;
        setIsPaused(false);
      }}
      /* Klavye odagi da duraklatir: */
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <span className={styles.toast__icon} aria-hidden>
        {ICONS[tone]}
      </span>

      <div className={styles.toast__text}>
        <span className={styles.toast__message}>{record.message}</span>
        {record.description && (
          <span className={styles.toast__description}>{record.description}</span>
        )}
      </div>

      {record.action && (
        <button
          type="button"
          className={styles.toast__action}
          onClick={() => {
            record.action?.onClick();
            onDismiss(record.id);
          }}
        >
          {record.action.label}
        </button>
      )}

      <IconButton
        icon={<XLg aria-hidden />}
        label={closeLabel}
        variant="ghost"
        size="sm"
        className={styles.toast__close}
        onClick={() => onDismiss(record.id)}
      />
    </div>
  );
};

type HubProps = {
  /** The close buttons' accessible name. Default `labels.closeNotification`, then `labels.close`. */
  closeLabel?: string;
  /**
   * Yığının erişilebilir adı ("Bildirimler").
   * ⚠ Yığın artık bir `role="region"` ve canlı bölge; adsız bir bölge ekran okuyucuda yalnızca
   * "bölge" diye okunur.
   */
  regionLabel?: string;
  /** Yığının kenarı ve hizası; varsayılan `bottom-end` (her genişlikte). */
  placement?: ToastPlacement;
  /** Pencere kenarlarından uzaklık (CSS uzunlukları); kenar çubuğunu boş bırakmak için. */
  inset?: ToastInset;
  className?: string;
};

/** Bildirim yığını — uygulamada BİR KEZ çizilir. */
const ToastHub = ({
  closeLabel,
  regionLabel,
  placement = 'bottom-end',
  inset,
  className,
}: HubProps) => {
  const { labels } = useUi();
  const [toasts, setToasts] = useState<ToastRecord[]>([]);

  useEffect(() => {
    listeners.add(setToasts);
    setToasts(queue);
    return () => {
      listeners.delete(setToasts);
    };
  }, []);

  /*
   * 4.18.9: a pressed notice goes with the focus in it. The focus returns to where it came from, so
   * typing goes on in the dialog's field; an action that moved it elsewhere is left alone.
   */
  const stackRef = useRef<HTMLDivElement>(null);
  const cameFromRef = useRef<HTMLElement | null>(null);
  const isReturningRef = useRef(false);

  const handleDismiss = useCallback((id: number) => {
    isReturningRef.current = stackRef.current?.contains(document.activeElement) === true;
    dismiss(id);
  }, []);

  useEffect(() => {
    if (!isReturningRef.current) return;
    isReturningRef.current = false;
    if (document.activeElement === document.body && cameFromRef.current?.isConnected)
      cameFromRef.current.focus({ preventScroll: true });
  }, [toasts]);

  /*
   * Escape en YENI bildirimi kapatir: yigilmis bildirimleri tek tek kapatmanin klavyeyle tek yolu
   * buydu.
   */
  const dismissLatest = useCallback(() => {
    const latest = toasts.at(-1);
    if (latest) handleDismiss(latest.id);
  }, [handleDismiss, toasts]);

  /*
   * Gecici kayit: bildirim klavyeyi ALMAZ. Kipsel sayildiginda bildirim ekranda durdugu 4-8 saniye
   * boyunca ⌘K ve uygulama kisayollari olu kaliyordu (`hasOpenSurface`).
   */
  useDismissOnEscape(toasts.length > 0, dismissLatest, { isTransient: true, isNotice: true });

  const isSurfaceOpen = useSyncExternalStore(
    subscribeModalStack,
    () => hasOpenSurface(),
    () => false,
  );

  /*
   * 4.18.9: an open `<dialog>` leaves everything outside it inert and under its blurred backdrop, a
   * notice in the body too. The stack stands in one element of its own, which moves into the dialog
   * opened last and above it (`popover`), and back: a notice keeps its time, for it is not drawn again.
   * HIDRASYON: `isClient()` RENDER İÇİNDE OKUNAMAZ, hence the state.
   */
  const dialog = useSyncExternalStore(subscribeModalStack, topDialog, () => null);
  const [host, setHost] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const element = document.createElement('div');
    element.className = styles.host ?? '';
    setHost(element);
    return () => element.remove();
  }, []);

  useEffect(() => {
    if (!host) return;
    if (!dialog) {
      document.body.append(host);
      return;
    }

    dialog.append(host);
    host.setAttribute('popover', 'manual');
    const hide = showTopLayer(host);
    return () => {
      hide();
      host.removeAttribute('popover');
    };
  }, [dialog, host]);

  const [placedEdge, align] = placement.split('-') as [
    'top' | 'bottom',
    'start' | 'center' | 'end',
  ];
  /*
   * 4.3: while a dialog (or another surface that owns the keyboard) is open, a bottom stack moves
   * to the top: at 1280×800 it covered the dialog's footer buttons (oto-servis pilot). There, and on
   * the page, it keeps clear of what is pressed (`useClearPlace`).
   */
  const edge = isSurfaceOpen ? 'top' : placedEdge;
  const shown = toasts.slice(-MAX_VISIBLE);
  const isCrowded = useClearPlace(stackRef, host && dialog, edge, toasts);

  if (!host) return null;

  return createPortal(
    /*
     * Bildirimin üzerindeki `role="status"`/`role="alert"` öğe DOM'a girdiği ANDA yaratılıyordu
     * ⚠ CANLI BÖLGE YIĞININ KENDİSİNDE, tek tek bildirimlerde DEĞİL.
     */
    <div
      className={cx(
        styles.hub,
        styles[`hub--${edge}`],
        align !== 'end' && styles[`hub--${align}`],
        className,
      )}
      ref={stackRef}
      style={insetStyle(inset)}
      onFocus={event => {
        const from = event.relatedTarget;
        if (from instanceof HTMLElement && !event.currentTarget.contains(from))
          cameFromRef.current = from;
      }}
      role="region"
      aria-label={resolveLabel('ToastHub.regionLabel', regionLabel, labels?.notifications)}
      aria-live="polite"
      aria-relevant="additions"
    >
      {shown.map(record => (
        <ToastItem
          key={record.id}
          toast={record}
          closeLabel={resolveLabel(
            'ToastHub.closeLabel',
            closeLabel,
            labels?.closeNotification,
            labels?.close,
          )}
          isCrowded={isCrowded}
          onDismiss={handleDismiss}
        />
      ))}
    </div>,
    host,
  );
};

export type { HubProps as ToastHubProps };
export default /*#__PURE__*/ memo(/*#__PURE__*/ named(ToastHub, 'ToastHub')) as typeof ToastHub;

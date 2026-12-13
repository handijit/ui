'use client';

import {
  forwardRef,
  memo,
  type PointerEvent,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';

import { ArrowCounterclockwise, Eraser } from 'react-bootstrap-icons';

import { cssVarName, THEME_ATTRIBUTE } from '@handijitcom/ui/design';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import UISize from '../../enums/ui-size.enum';
import UIVariant from '../../enums/ui-variant.enum';
import useUiTokens from '../../hooks/useUiTokens';
import Button from '../Button';

import styles from './index.module.scss';

/** A point of a stroke, in the pixels of the exported image (`width` × `height`). */
export type SignaturePoint = { x: number; y: number };

/** One stroke: the points from pressing the pen down to lifting it. */
export type SignatureStroke = readonly SignaturePoint[];

export type SignaturePadLabels = {
  /** The pad's accessible name ("İmza"). */
  label: string;
  /** Under an empty pad: how to sign ("Fare, kalem ya da parmakla imzalayın."). */
  hint: string;
  /** The button that wipes the pad ("Temizle"). */
  clear: string;
  /** The button that takes the last stroke back ("Geri al"). */
  undo: string;
};

/** What an export draws besides the strokes. */
export type SignatureExportOptions = {
  /** The background; none: transparent. */
  background?: string;
};

/** What a `ref` to the pad can do. */
export type SignaturePadHandle = {
  /** The signature as a PNG `Blob` at `width` × `height`; null for an empty pad. */
  toBlob(options?: SignatureExportOptions): Promise<Blob | null>;
  /** The signature as a PNG data URL at `width` × `height`; null for an empty pad. */
  toDataURL(options?: SignatureExportOptions): string | null;
  isEmpty(): boolean;
  /** Wipes the pad (`onChange` with no stroke). */
  clear(): void;
  /** Takes the last stroke back. */
  undo(): void;
};

type Props = {
  /** The strokes (controlled); with `onChange`. */
  value?: readonly SignatureStroke[];
  /** The strokes of an uncontrolled pad at first. */
  defaultValue?: readonly SignatureStroke[];
  /** After each stroke, an undo and a clear: every stroke. */
  onChange?: (strokes: readonly SignatureStroke[]) => void;
  /** The exported image's size in pixels; the pad keeps its proportion. Default 600 × 200. */
  width?: number;
  height?: number;
  /** The pen's width, in the exported image's pixels. Default 2.5. */
  lineWidth?: number;
  /**
   * The ink of the exported image (the screen follows the theme). Default the light theme's
   * `text`, read from the page's tokens, so a signature drawn in dark exports dark ink.
   */
  exportInk?: string;
  /** Every text of the pad: its name, the hint and the two buttons. */
  labels: SignaturePadLabels;
  /** Nothing draws, the buttons are off. */
  isDisabled?: boolean;
  /** The signature is shown; nothing draws and the buttons are not drawn. */
  isReadOnly?: boolean;
  /** The id of the group — the `id` of `Field`'s `FieldChildProps`. */
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
  className?: string;
  testId?: string;
};

const EMPTY: readonly SignatureStroke[] = [];

/**
 * The light theme's `text` as the page resolves it, read from a light island for one export
 * (tokens are declared on every theme selector); `fallback` where the page has no tokens.
 */
const lightInk = (fallback: string): string => {
  const probe = document.createElement('span');
  probe.setAttribute(THEME_ATTRIBUTE, 'light');
  document.body.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(cssVarName('text')).trim();
  probe.remove();
  return value || fallback;
};

/** Draws the strokes on a 2D context at `scale` (screen or export pixels per point). */
const paint = (
  context: CanvasRenderingContext2D,
  strokes: readonly SignatureStroke[],
  { ink, lineWidth, background }: { ink: string; lineWidth: number; background?: string },
): void => {
  const { width, height } = context.canvas;
  context.clearRect(0, 0, width, height);
  if (background !== undefined) {
    context.fillStyle = background;
    context.fillRect(0, 0, width, height);
  }
  context.strokeStyle = ink;
  context.fillStyle = ink;
  context.lineWidth = lineWidth;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  for (const stroke of strokes) {
    const [first, ...rest] = stroke as [SignaturePoint, ...SignaturePoint[]];
    context.beginPath();
    if (rest.length === 0) {
      // A tap is a dot.
      context.arc(first.x, first.y, lineWidth / 2, 0, Math.PI * 2);
      context.fill();
      continue;
    }
    context.moveTo(first.x, first.y);
    for (const point of rest) context.lineTo(point.x, point.y);
    context.stroke();
  }
};

/**
 * A signature pad (3.21): sign with a mouse, a pen or a finger (Pointer Events on a `<canvas>`),
 * take the last stroke back, wipe the pad, and export the signature as a PNG `Blob` or data URL
 * at `width` × `height` through a `ref`. The strokes are kept in the exported image's pixels, so
 * the pad scales with its box (CSS) and the export does not depend on the screen. The screen
 * ink follows the theme (`text`); the export draws `exportInk` (the light theme's `text`).
 *
 * Keyboard: a signature cannot be drawn with keys; Tab reaches the undo and clear buttons, and
 * Enter or Space presses them. The pad is an image named by `labels.label` and described by the hint.
 * Read-only shows the signature without buttons; disabled keeps them, switched off.
 * @example <SignaturePad ref={pad} labels={labels} onChange={setStrokes} /> … pad.current?.toBlob()
 */
const SignaturePad = /*#__PURE__*/ forwardRef<SignaturePadHandle, Props>(
  (
    {
      value,
      defaultValue = EMPTY,
      onChange,
      width = 600,
      height = 200,
      lineWidth = 2.5,
      exportInk,
      labels: text,
      isDisabled,
      isReadOnly,
      id,
      'aria-describedby': describedBy,
      'aria-invalid': isInvalid,
      className,
      testId,
    },
    ref,
  ) => {
    const hintId = useId();
    const { text: ink } = useUiTokens(['text']);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const drawing = useRef<SignaturePoint[] | null>(null);
    const [own, setOwn] = useState(defaultValue);
    const strokes = value ?? own;
    const isLocked = isDisabled === true || isReadOnly === true;

    const change = (next: readonly SignatureStroke[]): void => {
      setOwn(next);
      onChange?.(next);
    };

    const redraw = (shown: readonly SignatureStroke[]): void => {
      const context = canvasRef.current?.getContext('2d');
      if (context) paint(context, shown, { ink, lineWidth });
    };

    useEffect(() => {
      redraw(strokes);
    });

    const exported = (options: SignatureExportOptions = {}): HTMLCanvasElement | null => {
      if (strokes.length === 0) return null;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      if (context)
        paint(context, strokes, { ink: exportInk ?? lightInk(ink), lineWidth, ...options });
      return canvas;
    };

    useImperativeHandle(ref, () => ({
      toBlob: options => {
        const canvas = exported(options);
        return canvas === null
          ? Promise.resolve(null)
          : new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      },
      toDataURL: options => exported(options)?.toDataURL('image/png') ?? null,
      isEmpty: () => strokes.length === 0,
      clear: () => change(EMPTY),
      undo: () => change(strokes.slice(0, -1)),
    }));

    /** The pointer's place in the exported image's pixels. */
    const pointOf = (event: PointerEvent<HTMLCanvasElement>): SignaturePoint => {
      const box = event.currentTarget.getBoundingClientRect();
      return {
        x: ((event.clientX - box.left) * width) / (box.width || width),
        y: ((event.clientY - box.top) * height) / (box.height || height),
      };
    };

    const handleDown = (event: PointerEvent<HTMLCanvasElement>): void => {
      if (isLocked || event.button !== 0) return;
      event.preventDefault();
      event.currentTarget.setPointerCapture?.(event.pointerId);
      drawing.current = [pointOf(event)];
      redraw([...strokes, drawing.current]);
    };

    const handleMove = (event: PointerEvent<HTMLCanvasElement>): void => {
      if (drawing.current === null) return;
      drawing.current.push(pointOf(event));
      redraw([...strokes, drawing.current]);
    };

    const handleUp = (): void => {
      if (drawing.current === null) return;
      const stroke = drawing.current;
      drawing.current = null;
      change([...strokes, stroke]);
    };

    const isEmpty = strokes.length === 0;

    return (
      <div
        id={id}
        role="group"
        aria-label={text.label}
        aria-describedby={describedBy}
        aria-invalid={isInvalid || undefined}
        className={cx(
          styles.signature,
          isDisabled && styles['signature--disabled'],
          isReadOnly && styles['signature--readOnly'],
          isInvalid && styles['signature--invalid'],
          className,
        )}
        data-testid={testId}
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={text.label}
          aria-describedby={isLocked || !isEmpty ? undefined : hintId}
          width={width}
          height={height}
          className={styles.signature__pad}
          style={{ aspectRatio: `${width} / ${height}` }}
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerCancel={handleUp}
        />
        {!isLocked && isEmpty && (
          <p id={hintId} className={styles.signature__hint}>
            {text.hint}
          </p>
        )}
        {!isReadOnly && (
          <div className={styles.signature__actions}>
            <Button
              type="button"
              variant={UIVariant.GHOST}
              size={UISize.SMALL}
              startIcon={<ArrowCounterclockwise aria-hidden />}
              disabled={isDisabled || isEmpty}
              onClick={() => change(strokes.slice(0, -1))}
            >
              {text.undo}
            </Button>
            <Button
              type="button"
              variant={UIVariant.GHOST}
              size={UISize.SMALL}
              startIcon={<Eraser aria-hidden />}
              disabled={isDisabled || isEmpty}
              onClick={() => change(EMPTY)}
            >
              {text.clear}
            </Button>
          </div>
        )}
      </div>
    );
  },
);

export default /*#__PURE__*/ memo(
  /*#__PURE__*/ named(SignaturePad, 'SignaturePad'),
) as typeof SignaturePad;

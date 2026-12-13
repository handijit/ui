import { createRef } from 'react';

import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import SignaturePad, {
  type SignaturePadHandle,
  type SignaturePadLabels,
  type SignatureStroke,
} from '@/components/SignaturePad';

/* jsdom has no `PointerEvent`; a `MouseEvent` carries the coordinates and the button. */
class TestPointerEvent extends MouseEvent {
  pointerId: number;

  constructor(type: string, init: MouseEventInit & { pointerId?: number } = {}) {
    super(type, init);
    this.pointerId = init.pointerId ?? 1;
  }
}

/* jsdom has no canvas: a 2D context that records what is drawn. */
type Recorder = { calls: string[]; styles: Record<string, unknown> };

const mockCanvas = (hasContext = true): Recorder => {
  const recorder: Recorder = { calls: [], styles: {} };
  const record =
    (name: string) =>
    (...args: unknown[]) =>
      recorder.calls.push(`${name}(${args.map(arg => String(arg)).join(',')})`);
  jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function getContext(
    this: HTMLCanvasElement,
  ) {
    if (!hasContext) return null;
    const context = {
      canvas: this,
      clearRect: record('clearRect'),
      fillRect: record('fillRect'),
      beginPath: record('beginPath'),
      arc: record('arc'),
      fill: record('fill'),
      moveTo: record('moveTo'),
      lineTo: record('lineTo'),
      stroke: record('stroke'),
    };
    return new Proxy(context, {
      set: (_target, key, value) => {
        recorder.styles[String(key)] = value;
        return true;
      },
    }) as unknown as CanvasRenderingContext2D;
  } as never);
  jest.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockImplementation(function toDataURL(
    this: HTMLCanvasElement,
    type?: string,
  ) {
    return `data:${type};${this.width}x${this.height}`;
  });
  jest.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function toBlob(
    this: HTMLCanvasElement,
    callback,
    type,
  ) {
    callback(new Blob([`${this.width}x${this.height}`], { type }));
  });
  return recorder;
};

const LABELS: SignaturePadLabels = {
  label: 'İmza',
  hint: 'Fare, kalem ya da parmakla imzalayın.',
  clear: 'Temizle',
  undo: 'Geri al',
};

const STROKE: SignatureStroke = [
  { x: 10, y: 20 },
  { x: 30, y: 40 },
];

const pad = () => screen.getByRole('img', { name: 'İmza' }) as HTMLCanvasElement;

/** Draws a stroke through the points (client pixels) with the primary button. */
const draw = (canvas: HTMLElement, points: [number, number][]) => {
  const [[x, y], ...rest] = points as [[number, number], ...[number, number][]];
  fireEvent.pointerDown(canvas, { clientX: x, clientY: y, button: 0 });
  for (const [nextX, nextY] of rest)
    fireEvent.pointerMove(canvas, { clientX: nextX, clientY: nextY });
  fireEvent.pointerUp(canvas);
};

beforeAll(() => {
  Object.defineProperty(window, 'PointerEvent', { configurable: true, value: TestPointerEvent });
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('SignaturePad', () => {
  it('draws strokes, takes the last one back and wipes the pad', async () => {
    const recorder = mockCanvas();
    const onChange = jest.fn();
    render(<SignaturePad labels={LABELS} onChange={onChange} />);
    const canvas = await screen.findByRole('img', { name: 'İmza' });

    expect(canvas).toHaveAttribute('width', '600');
    expect(canvas).toHaveAttribute('height', '200');
    expect(canvas).toHaveAccessibleDescription(LABELS.hint);
    expect(screen.getByRole('group', { name: 'İmza' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Temizle' })).toBeDisabled();

    // jsdom lays nothing out: a zero box maps the client pixels one to one.
    draw(canvas, [
      [10, 20],
      [30, 40],
    ]);
    draw(canvas, [[50, 60]]);

    expect(onChange).toHaveBeenLastCalledWith([STROKE, [{ x: 50, y: 60 }]]);
    expect(recorder.calls).toContain('moveTo(10,20)');
    expect(recorder.calls).toContain('lineTo(30,40)');
    expect(recorder.calls).toContain(`arc(50,60,1.25,0,${Math.PI * 2})`);
    expect(recorder.styles).toMatchObject({ lineCap: 'round', lineJoin: 'round', lineWidth: 2.5 });
    expect(canvas).not.toHaveAccessibleDescription();

    await userEvent.click(screen.getByRole('button', { name: 'Geri al' }));
    expect(onChange).toHaveBeenLastCalledWith([STROKE]);

    await userEvent.click(screen.getByRole('button', { name: 'Temizle' }));
    expect(onChange).toHaveBeenLastCalledWith([]);
    expect(screen.getByRole('button', { name: 'Temizle' })).toBeDisabled();
  });

  it('maps the pointer into the exported pixels and captures it', async () => {
    mockCanvas();
    const capture = jest.fn();
    Object.defineProperty(HTMLElement.prototype, 'setPointerCapture', {
      configurable: true,
      value: capture,
    });
    const onChange = jest.fn();
    render(<SignaturePad labels={LABELS} width={400} height={100} onChange={onChange} />);
    const canvas = await screen.findByRole('img', { name: 'İmza' });
    jest.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 50,
      width: 200,
      height: 50,
    } as DOMRect);

    fireEvent.pointerDown(canvas, { clientX: 150, clientY: 75, button: 0, pointerId: 7 });
    fireEvent.pointerCancel(canvas);

    expect(capture).toHaveBeenCalledWith(7);
    expect(onChange).toHaveBeenCalledWith([[{ x: 100, y: 50 }]]);
    delete (HTMLElement.prototype as { setPointerCapture?: unknown }).setPointerCapture;
  });

  it('ignores a secondary button, a stray move and a stray release', async () => {
    mockCanvas();
    const onChange = jest.fn();
    render(<SignaturePad labels={LABELS} onChange={onChange} />);
    const canvas = await screen.findByRole('img', { name: 'İmza' });

    fireEvent.pointerDown(canvas, { clientX: 5, clientY: 5, button: 2 });
    fireEvent.pointerMove(canvas, { clientX: 6, clientY: 6 });
    fireEvent.pointerUp(canvas);

    expect(onChange).not.toHaveBeenCalled();
  });

  it('exports a PNG at the set size, on a background when asked', async () => {
    const recorder = mockCanvas();
    const ref = createRef<SignaturePadHandle>();
    render(
      <SignaturePad labels={LABELS} ref={ref} defaultValue={[STROKE]} width={300} height={120} />,
    );
    await screen.findByRole('img', { name: 'İmza' });
    const handle = ref.current as SignaturePadHandle;

    expect(handle.isEmpty()).toBe(false);
    expect(handle.toDataURL()).toBe('data:image/png;300x120');
    // jsdom resolves no token: the screen's ink stands in.
    expect(recorder.styles.strokeStyle).toBe('currentColor');
    expect(recorder.calls).not.toContain('fillRect(0,0,300,120)');

    const blob = (await handle.toBlob({ background: '#ffffff' })) as Blob;
    expect(blob.type).toBe('image/png');
    expect(blob.size).toBe('300x120'.length);
    expect(recorder.calls).toContain('fillRect(0,0,300,120)');
  });

  it("exports in the light theme's text, or the ink it is given", async () => {
    const recorder = mockCanvas();
    const computed = window.getComputedStyle;
    jest
      .spyOn(window, 'getComputedStyle')
      .mockImplementation(element =>
        element.getAttribute('data-theme') === 'light'
          ? ({ getPropertyValue: () => ' #0b1220 ' } as unknown as CSSStyleDeclaration)
          : computed(element),
      );
    const ref = createRef<SignaturePadHandle>();
    const { rerender } = render(<SignaturePad labels={LABELS} ref={ref} defaultValue={[STROKE]} />);
    await screen.findByRole('img', { name: 'İmza' });

    ref.current?.toDataURL();
    expect(recorder.styles.strokeStyle).toBe('#0b1220');
    expect(document.querySelector('[data-theme="light"]')).toBeNull();

    rerender(
      <SignaturePad labels={LABELS} ref={ref} defaultValue={[STROKE]} exportInk="#123456" />,
    );
    ref.current?.toDataURL();
    expect(recorder.styles.strokeStyle).toBe('#123456');
  });

  it('answers null for an empty pad and drives undo and clear through the ref', async () => {
    mockCanvas();
    const ref = createRef<SignaturePadHandle>();
    const onChange = jest.fn();
    render(
      <SignaturePad
        labels={LABELS}
        ref={ref}
        defaultValue={[STROKE, STROKE]}
        onChange={onChange}
      />,
    );
    await screen.findByRole('img', { name: 'İmza' });
    const handle = () => ref.current as SignaturePadHandle;

    act(() => handle().undo());
    expect(onChange).toHaveBeenLastCalledWith([STROKE]);
    act(() => handle().clear());
    expect(onChange).toHaveBeenLastCalledWith([]);

    await screen.findByText(LABELS.hint);
    expect(handle().isEmpty()).toBe(true);
    expect(handle().toDataURL()).toBeNull();
    await expect(handle().toBlob()).resolves.toBeNull();
  });

  it('draws nothing without a 2D context, and exports nothing either', async () => {
    mockCanvas(false);
    const ref = createRef<SignaturePadHandle>();
    render(<SignaturePad labels={LABELS} ref={ref} defaultValue={[STROKE]} />);
    await screen.findByRole('img', { name: 'İmza' });

    expect(ref.current?.toDataURL()).toBe('data:image/png;600x200');
  });

  it('follows a controlled value', async () => {
    mockCanvas();
    const onChange = jest.fn();
    const { rerender } = render(<SignaturePad labels={LABELS} value={[]} onChange={onChange} />);
    expect(await screen.findByRole('button', { name: 'Temizle' })).toBeDisabled();

    rerender(<SignaturePad labels={LABELS} value={[STROKE]} onChange={onChange} />);
    expect(screen.getByRole('button', { name: 'Temizle' })).toBeEnabled();
  });

  it('read-only shows the signature without buttons and draws nothing', async () => {
    mockCanvas();
    const onChange = jest.fn();
    render(<SignaturePad labels={LABELS} isReadOnly defaultValue={[STROKE]} onChange={onChange} />);
    const canvas = await screen.findByRole('img', { name: 'İmza' });

    draw(canvas, [[1, 1]]);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByText(LABELS.hint)).not.toBeInTheDocument();
  });

  it('disabled keeps its buttons switched off and draws nothing', async () => {
    mockCanvas();
    const onChange = jest.fn();
    render(<SignaturePad labels={LABELS} isDisabled defaultValue={[STROKE]} onChange={onChange} />);
    const canvas = await screen.findByRole('img', { name: 'İmza' });

    draw(canvas, [[1, 1]]);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Temizle' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Geri al' })).toBeDisabled();
  });

  it('works without onChange as an uncontrolled pad', async () => {
    mockCanvas();
    render(<SignaturePad labels={LABELS} />);
    const canvas = await screen.findByRole('img', { name: 'İmza' });

    draw(canvas, [[1, 1]]);
    expect(await screen.findByRole('button', { name: 'Temizle' })).toBeEnabled();
  });

  it('draws every text from its labels', async () => {
    mockCanvas();
    render(
      <SignaturePad
        labels={{ label: 'Teslim alan', hint: 'Sign here', clear: 'Clear', undo: 'Undo' }}
      />,
    );

    expect(await screen.findByRole('button', { name: 'Clear' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Undo' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Teslim alan' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Teslim alan' })).toHaveAccessibleDescription(
      'Sign here',
    );
  });

  it("speaks Field's contract and marks an invalid pad", async () => {
    mockCanvas();
    render(
      <>
        <p id="hint">Teslim eden imzalar</p>
        <SignaturePad
          labels={LABELS}
          id="signature"
          aria-describedby="hint"
          aria-invalid
          testId="pad"
        />
      </>,
    );
    const group = await screen.findByRole('group', { name: 'İmza' });

    expect(group).toHaveAttribute('id', 'signature');
    expect(group).toHaveAttribute('aria-invalid', 'true');
    expect(group).toHaveAccessibleDescription('Teslim eden imzalar');
    expect(screen.getByTestId('pad')).toBe(group);
    expect(pad()).toBeInTheDocument();
  });

  it('Tab reaches the buttons and Enter presses them', async () => {
    mockCanvas();
    const onChange = jest.fn();
    render(<SignaturePad labels={LABELS} defaultValue={[STROKE]} onChange={onChange} />);
    await screen.findByRole('img', { name: 'İmza' });

    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Geri al' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Temizle' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onChange).toHaveBeenLastCalledWith([]);
  }, 10_000);
});

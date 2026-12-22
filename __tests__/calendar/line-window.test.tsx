import { useRef } from 'react';

import { act, render } from '@testing-library/react';

import useLineWindow from '@/calendar/core/useLineWindow';

describe('useLineWindow', () => {
  it('a call that comes after the timeline has gone measures nothing', () => {
    let late = (): void => undefined;
    const Timeline = () => {
      const scroller = useRef<HTMLDivElement>(null);
      const body = useRef<HTMLDivElement>(null);
      const { range, measure } = useLineWindow(scroller, body, 40);
      late = measure;
      return (
        <div ref={scroller}>
          <div ref={body}>{range.to}</div>
        </div>
      );
    };
    const { container, unmount } = render(<Timeline />);
    expect(container).toHaveTextContent('80');

    unmount();
    expect(() => act(late)).not.toThrow();
  });
});

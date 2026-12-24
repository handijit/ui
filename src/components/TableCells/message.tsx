'use client';

import { type RefObject, useRef } from 'react';

import { createPortal } from 'react-dom';

import usePortalSurface from '../../hooks/usePortalSurface';
import usePositioning from '../../hooks/usePositioning';

import styles from './index.module.scss';

type Props = {
  id: string;
  anchorRef: RefObject<HTMLElement | null>;
  children: string;
};

/** The sentence beside a cell: over the page, so no row grows and no table edge cuts it. */
const CellMessage = ({ id, anchorRef, children }: Props) => {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const positioning = usePositioning(anchorRef, surfaceRef, { side: 'bottom', isOpen: true });
  const portal = usePortalSurface(true, anchorRef, surfaceRef);

  return (
    portal.container &&
    createPortal(
      <div
        ref={surfaceRef}
        id={id}
        role="alert"
        className={styles.message}
        {...portal.attributes}
        style={{
          ...positioning.style,
          ...portal.style,
          visibility: positioning.isPositioned ? undefined : 'hidden',
        }}
      >
        {children}
      </div>,
      portal.container,
    )
  );
};

export default CellMessage;

'use client';

import { resolveLabel } from '../../helpers/label.helper';
import { useUi } from '../../theme/context';

type Props = {
  /** Overrides `labels.newTab` for this link. */
  label?: string;
};

/**
 * "(yeni sekmede açılır)" for a screen reader (WCAG 3.2.5): visually hidden, read as part of the
 * link's name (`ui-visually-hidden` of base.css, as `useAnnounce`'s region). The client part of `TextLink`, so a link in the same tab stays a server component.
 */
const NewTabNote = ({ label }: Props) => {
  const { labels } = useUi();
  const text = resolveLabel('TextLink.newTabLabel', label, labels?.newTab);

  if (!text) return null;

  return <span className="ui-visually-hidden">{` ${text}`}</span>;
};

export default NewTabNote;

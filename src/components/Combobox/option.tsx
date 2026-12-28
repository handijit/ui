import { CheckLg } from 'react-bootstrap-icons';

import { cx } from '../../helpers/class-name.helper';
import { splitMatches } from '../../helpers/text.helper';
import type { ComboboxOption } from '../../types/combobox.type';

import styles from './index.module.scss';

/** A row's text, what was typed marked by weight. */
const Marked = ({ text, term }: { text: string; term: string }) =>
  term === ''
    ? text
    : splitMatches(text, term).map((part, index) =>
        part.isMatch ? (
          <b key={index} className={styles.combobox__mark}>
            {part.text}
          </b>
        ) : (
          part.text
        ),
      );

type Props = {
  option: ComboboxOption;
  id: string;
  index: number;
  /** The whole list's length while only the rows in view are drawn; a screen reader hears it. */
  setSize: number | undefined;
  /** What was typed: marked in the row. */
  term: string;
  isActive: boolean;
  isChosen: boolean;
  onReach: () => void;
  onTake: () => void;
};

/** One row of the list. */
const Option = ({
  option,
  id,
  index,
  setSize,
  term,
  isActive,
  isChosen,
  onReach,
  onTake,
}: Props) => (
  /* ⚠ `role="option"` ` `NIN KENDISINDE. */
  <li
    id={id}
    role="option"
    /* A marked name is cut in pieces: it is read whole. */
    aria-label={term === '' ? undefined : cx(option.label, option.description)}
    data-index={index}
    aria-setsize={setSize}
    aria-posinset={setSize === undefined ? undefined : index + 1}
    aria-selected={isChosen}
    aria-disabled={option.isDisabled}
    className={cx(
      styles.combobox__option,
      isActive && styles['combobox__option--active'],
      isChosen && styles['combobox__option--selected'],
      option.isDisabled && styles['combobox__option--disabled'],
    )}
    // Fare imleci seçeneğin üstündeyken etkin seçenek de oraya taşınır; iki ayrı vurgu
    // kullanıcıyı şaşırtıyordu.
    onMouseEnter={onReach}
    onClick={onTake}
  >
    <span className={styles.combobox__optionText}>
      <span className={styles.combobox__optionLabel} title={option.label}>
        <Marked text={option.label} term={term} />
      </span>
      {option.description && (
        <span className={styles.combobox__optionDescription}>
          <Marked text={option.description} term={term} />
        </span>
      )}
    </span>

    {isChosen && <CheckLg aria-hidden className={styles.combobox__check} />}
  </li>
);

export default Option;

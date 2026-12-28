import type { ChangeEvent, FocusEvent, ReactNode } from 'react';

export type ComboboxOption<T extends string = string> = {
  value: T;
  label: string;
  /** İkincil satır: kod, numara, ayırt edici bilgi. */
  description?: string;
  isDisabled?: boolean;
};

/** Bileşenin çizdiği metinler. */
export type ComboboxLabels = {
  /** Boş kutunun yer tutucusu; `label` yoksa kutunun ve alt sayfanın adı. */
  placeholder: string;
  /** Alt sayfadaki (telefon) arama kutusunun yer tutucusu ve erişilebilir adı. */
  searchPlaceholder?: string;
  /** Liste boşken gösterilen metin. */
  emptyMessage?: string;
  /** Arama sürerken liste yerine gösterilen metin. */
  loadingMessage?: string;
  /** Seçimi kaldıran çarpının erişilebilir adı. */
  clearLabel?: string;
  /** Alt sayfanın kapatma düğmesinin erişilebilir adı. */
  closeLabel?: string;
  /** How many rows a text finds, for a screen reader; "3 sonuç" when left out (4.32). */
  matchCount?: (count: number) => string;
  /** Under a box left with a text that is none of the list; "Listeden seçin" when left out (4.32). */
  unmatched?: string;
  /** The row of `onCreate`; "Yeni ekle: <text>" when left out (4.32). */
  create?: (text: string) => string;
};

export type ComboboxProps<T extends string> = {
  options: ComboboxOption<T>[];
  value: T | null;
  onChange: (value: T | null) => void;
  /**
   * Focus left the combobox (2.2): the box, the clear button and the open panel count as one
   * control, so moving between them is not a blur. While the bottom sheet is open the combobox is
   * still being used; the box takes the focus back when the sheet closes. A text that leaving
   * settles is settled first: `onChange` comes before this.
   */
  onBlur?: (event: FocusEvent<HTMLElement>) => void;
  labels: ComboboxLabels;
  /**
   * The control's accessible name (3.23): its field's label ("Hesap"). Left out, the name is
   * `labels.placeholder`, which then has to say what is chosen ("Hesap seçin").
   */
  label?: string;
  /**
   * Verilirse arama sunucuda yapılır: bileşen listeyi kendisi filtrelemez, yazılanı 300 ms bekleyip
   * buraya bildirir.
   *
   * Enter belongs to the text typed (4.18.7): it waits for that text's answer and takes its first
   * row, never a row of the list before it. The answer is known by `isLoading`, so give it: it
   * turns on in the update `onSearch` makes and stays on until the options of the LAST reported text are
   * in (an answer that comes late must not replace them). Without it Enter takes a first row only
   * when the row carries what was typed.
   *
   * A row that is seen and pressed, or reached with the arrows, is taken at once. What Enter asked
   * for is taken when its answer comes, also after the user went on to another field; the focus
   * stays there. Typing on, Escape or opening the field again drops it. A box left while the answer
   * is on its way is settled by that answer in the same manner.
   */
  onSearch?: (query: string) => void;
  isLoading?: boolean;
  /**
   * Enter, or leaving the box, asked for a row of an answer that is not there yet (4.24): `true`
   * while it is waited for, `false` when it was taken or dropped. Keep the field mounted until then.
   */
  onWaitingChange?: (isWaiting: boolean) => void;
  isDisabled?: boolean;
  /**
   * Read-only (2.2): the value is shown, focusable and announced (`aria-readonly`), but the panel
   * does not open and the clear button is not drawn.
   */
  isReadOnly?: boolean;
  /** Seçimi kaldıran çarpı düğmesi gösterilir. */
  isClearable?: boolean;
  /**
   * The box is left with a text that is none of the list (4.32): the text, `null` once it is gone.
   * It stays in the box, marked wrong (`data-ui-unreadable`, so `FormDialog` does not save over it),
   * and the value is no longer the one chosen before: `onChange(null)` follows.
   */
  onUnmatchedChange?: (text: string | null) => void;
  /**
   * The text itself is the field's value (4.32): what is typed stays, chosen from the list or not.
   * Given with `onTextChange`; `onChange` then only tells that a row was taken. No row is
   * highlighted until the arrows reach one, and without one Enter is the form's; leaving the box
   * takes none, a single or an equal one included. Pressing it calls `onSearch` with its text.
   */
  text?: string;
  onTextChange?: (text: string, event: ChangeEvent<HTMLInputElement>) => void;
  /** The last row opens a new record under the text typed (`labels.create`, 4.32). */
  onCreate?: (text: string) => void;
  /** Yazılamaz, yalnız açılıp seçilir. */
  isSearchHidden?: boolean;
  /** Kutunun başındaki ikon. */
  icon?: ReactNode;
  /**
   * `sm` yoğun şeritler içindir (`Select size="sm"`, `Input size="sm"` yanında, 32px); varsayılan
   * form ölçüsü `md` (40px). Yükseklik her ölçüde `Select` ve `Input` ile aynı (`input-sm` mixin'i).
   */
  size?: 'sm' | 'md';
  /** Panelin hangi kenardan hizalanacağı. */
  align?: 'start' | 'end';
  /** `tel` a phone number's keyboard. */
  type?: 'text' | 'tel';
  autoFocus?: boolean;
  id?: string;
  /** Zorunluluk — `Field`in `FieldChildProps` sözleşmesi. */
  required?: boolean;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
  className?: string;
  testId?: string;
};

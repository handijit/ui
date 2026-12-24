import type { FocusEvent, ReactNode } from 'react';

export type ComboboxOption<T extends string = string> = {
  value: T;
  label: string;
  /** İkincil satır: kod, numara, ayırt edici bilgi. */
  description?: string;
  isDisabled?: boolean;
};

/** Bileşenin çizdiği metinler. */
export type ComboboxLabels = {
  /** Seçim yokken tetikleyicide ve alt sayfa başlığında görünen metin. */
  placeholder: string;
  /** Arama kutusunun yer tutucusu ve erişilebilir adı. */
  searchPlaceholder?: string;
  /** Liste boşken gösterilen metin. */
  emptyMessage?: string;
  /** Arama sürerken liste yerine gösterilen metin. */
  loadingMessage?: string;
  /** Seçimi kaldıran çarpının erişilebilir adı. */
  clearLabel?: string;
  /** Alt sayfanın kapatma düğmesinin erişilebilir adı. */
  closeLabel?: string;
};

export type ComboboxProps<T extends string> = {
  options: ComboboxOption<T>[];
  value: T | null;
  onChange: (value: T | null) => void;
  /**
   * Focus left the combobox (2.2): the trigger, the clear button and the open panel count as one
   * control, so moving between them is not a blur. While the bottom sheet is open the combobox is
   * still being used; the trigger takes the focus back when the sheet closes.
   */
  onBlur?: (event: FocusEvent<HTMLElement>) => void;
  labels: ComboboxLabels;
  /**
   * The control's accessible name (3.23): its field's label ("Hesap"). A `Field` cannot name the
   * trigger through its `<label for>`, the trigger names itself. Left out, the name is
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
   * stays there. Typing on, Escape, opening or closing the field drops it.
   */
  onSearch?: (query: string) => void;
  isLoading?: boolean;
  /**
   * Enter asked for the first row of an answer that is not there yet (4.24): `true` while it is
   * waited for, `false` when it was taken or dropped. Keep the field mounted until then.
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
  /** Arama kutusu GİZLENİR. */
  isSearchHidden?: boolean;
  /** Tetikleyicinin solundaki ikon. */
  icon?: ReactNode;
  /**
   * `sm` yoğun şeritler içindir (`Select size="sm"`, `Input size="sm"` yanında, 32px); varsayılan
   * form ölçüsü `md` (40px). Yükseklik her ölçüde `Select` ve `Input` ile aynı (`input-sm` mixin'i).
   */
  size?: 'sm' | 'md';
  id?: string;
  /** Zorunluluk — `Field`in `FieldChildProps` sözleşmesi. */
  required?: boolean;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
  className?: string;
  testId?: string;
};

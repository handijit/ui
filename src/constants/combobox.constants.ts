/** Aranabilir seçim kutusunun ölçüleri. */

/** Sanallaştırmanın devreye girdiği eşik. */
export const VIRTUAL_THRESHOLD = 80;

/** Seçenek satırının yüksekliği (`--sheet` dışında). */
export const OPTION_HEIGHT = 40;

/**
 * Uzak arama tetiklenmeden önce beklenen süre — her tuşta istek atılmaz.
 * ⚠ `Tooltip.openDelay` da 300 ms ama İKİSİ AYNI ŞEY DEĞİL: biri ağ isteğini geciktirir, diğeri
 * balonun açılmasını.
 */
export const SEARCH_DEBOUNCE_MS = 300;

/** Under a box left with a text that is none of its list, for an application without the label. */
export const UNMATCHED = 'Listeden seçin';

/** The value of a row made of the typed text itself starts so; no option of a caller does. */
export const TYPED_ROW = '\u0000';

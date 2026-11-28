/** Metin normalizasyonu — aksan ve büyük/küçük harf duyarsız arama. */

/** Serbest metin arama anahtarı: */
export const normalizeSearchTerm = (value: string): string =>
  value
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .replace(/ı/g, 'i')
    .toLowerCase()
    .normalize('NFD')
    /* Birlestirici aksan isaretleri (U+0300–U+036F). */
    .replace(/[\u0300-\u036f]/g, '')
    /* NFD'nin ayristirmadigi harfler: her biri tek kod noktasi. */
    .replace(/ş/g, 's')
    .replace(/ğ/g, 'g')
    .replace(/ç/g, 'c')
    .replace(/ø/g, 'o')
    .replace(/æ/g, 'ae')
    .replace(/ß/g, 'ss')
    .replace(/đ/g, 'd')
    .replace(/ł/g, 'l')
    .replace(/\s+/g, ' ')
    .trim();

/** Aranan metin, hedefin içinde geçiyor mu? */
export const matchesSearch = (haystack: string, needle: string): boolean =>
  normalizeSearchTerm(haystack).includes(normalizeSearchTerm(needle));

/**
 * The tooltip text of a clamped element (3.7): a string or number child is shown in full in the
 * element's `title` when its line is cut; rich children give none (the caller passes `title`).
 */
export const clampTitle = (children: unknown, title?: string): string | undefined =>
  title ??
  (typeof children === 'string' || typeof children === 'number' ? String(children) : undefined);

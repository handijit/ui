/** Metin normalizasyonu — aksan ve büyük/küçük harf duyarsız arama. */

/** The letters a search takes as one: "İ", "I", "ı" and "i"; "Ş" and "s". Spaces stay as they are. */
const foldLetters = (value: string): string =>
  value
    .replace(/[İIı]/g, 'i')
    .toLowerCase()
    .normalize('NFD')
    /* Birlestirici aksan isaretleri (U+0300–U+036F). */
    .replace(/[\u0300-\u036f]/g, '')
    /* NFD'nin ayristirmadigi harfler: her biri tek kod noktasi. */
    .replace(/ø/g, 'o')
    .replace(/æ/g, 'ae')
    .replace(/ß/g, 'ss')
    .replace(/đ/g, 'd')
    .replace(/ł/g, 'l');

/** Serbest metin arama anahtarı: */
export const normalizeSearchTerm = (value: string): string =>
  foldLetters(value).replace(/\s+/g, ' ').trim();

/** What stands between the parts of a number or a plate: "34 ABC 123", "0(532) 111-22 33". */
const JOINTS = /[\s().-]/g;
const hasDigit = (text: string): boolean => /\d/.test(text);

/**
 * Aranan metin, hedefin içinde geçiyor mu? The words in any order ("yılmaz ayşe" finds "Ayşe
 * Yılmaz"); a text with a digit also without its spaces ("34abc123" finds "34 ABC 123", 4.32).
 */
export const matchesSearch = (haystack: string, needle: string): boolean => {
  const text = normalizeSearchTerm(haystack);
  const term = normalizeSearchTerm(needle);
  if (term.split(' ').every(word => text.includes(word))) return true;
  return hasDigit(term) && text.replace(JOINTS, '').includes(term.replace(JOINTS, ''));
};

/** The same text for a search, whole: "ayse yilmaz" is "Ayşe Yılmaz", "34abc123" is "34 ABC 123". */
export const isSameText = (left: string, right: string): boolean => {
  const [a, b] = [normalizeSearchTerm(left), normalizeSearchTerm(right)];
  return a === b || (hasDigit(a) && a.replace(JOINTS, '') === b.replace(JOINTS, ''));
};

/** A text cut where `needle` was found in it, for its found parts to be marked. */
export const splitMatches = (
  text: string,
  needle: string,
): { text: string; isMatch: boolean }[] => {
  const words = normalizeSearchTerm(needle).split(' ').filter(Boolean);
  /* The folded letters with the place each came from: "ß" folds to two. */
  const letters = [...text].flatMap((letter, at) =>
    [...foldLetters(letter)].map(folded => ({ folded, at })),
  );
  const found = new Set<number>();
  const find = (from: typeof letters, word: string): boolean => {
    const start = from
      .map(({ folded }) => folded)
      .join('')
      .indexOf(word);
    if (start < 0) return false;
    for (const { at } of from.slice(start, start + word.length)) found.add(at);
    return true;
  };
  const isWhole = words.map(word => find(letters, word)).every(Boolean);
  if (!isWhole && hasDigit(needle))
    find(
      letters.filter(({ folded }) => folded.replace(JOINTS, '') !== ''),
      words.join('').replace(JOINTS, ''),
    );

  const parts: { text: string; isMatch: boolean }[] = [];
  [...text].forEach((letter, at) => {
    const last = parts.at(-1);
    if (last?.isMatch === found.has(at)) last.text += letter;
    else parts.push({ text: letter, isMatch: found.has(at) });
  });
  return parts;
};

/**
 * The tooltip text of a clamped element (3.7): a string or number child is shown in full in the
 * element's `title` when its line is cut; rich children give none (the caller passes `title`).
 */
export const clampTitle = (children: unknown, title?: string): string | undefined =>
  title ??
  (typeof children === 'string' || typeof children === 'number' ? String(children) : undefined);

/** An amount and its currency in one piece: "1.225,00 TL" never ends one line and starts the next. */
export const keepAmounts = (text: string): string =>
  text.replace(/(\d) (?=\p{Lu}{2,3}(?!\p{L}))/gu, '$1\u00a0');

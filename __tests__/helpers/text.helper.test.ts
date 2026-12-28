import {
  isSameText,
  matchesSearch,
  normalizeSearchTerm,
  splitMatches,
} from '@/helpers/text.helper';

describe('normalizeSearchTerm', () => {
  it('Türkçe harfleri ASCII karşılığına indirir', () => {
    expect(normalizeSearchTerm('Şişli')).toBe('sisli');
    expect(normalizeSearchTerm('Çağrı')).toBe('cagri');
    expect(normalizeSearchTerm('Gümüşhane')).toBe('gumushane');
  });

  it('nokta birleşimi üretmeden `İ` harfini çözer', () => {
    expect(normalizeSearchTerm('İSTANBUL')).toBe('istanbul');
    expect(normalizeSearchTerm('İstanbul')).toBe('istanbul');
    expect(normalizeSearchTerm('istanbul')).toBe('istanbul');
  });

  it('Latin aksanlarını da söker', () => {
    expect(normalizeSearchTerm('Citroën')).toBe('citroen');
    expect(normalizeSearchTerm('Škoda')).toBe('skoda');
    expect(normalizeSearchTerm('Peugeot 208 GTï')).toBe('peugeot 208 gti');
  });

  it('boşlukları tekleştirip kırpar', () => {
    expect(normalizeSearchTerm('  fren   balatası  ')).toBe('fren balatasi');
  });
});

describe('matchesSearch', () => {
  it('aksansız yazılan arama aksanlı hedefi bulur', () => {
    expect(matchesSearch('Şişli Merkez', 'sisli')).toBe(true);
    expect(matchesSearch('İSTANBUL', 'istanbul')).toBe(true);
    expect(matchesSearch('Citroën C3', 'citroen')).toBe(true);
  });

  it('eşleşmeyen aramada false döner', () => {
    expect(matchesSearch('Şişli', 'kadikoy')).toBe(false);
  });

  it('boş arama her hedefi eşler', () => {
    expect(matchesSearch('herhangi bir metin', '')).toBe(true);
  });
});

describe('matchesSearch, 4.32', () => {
  it.each([
    ['Ayşe Yılmaz', 'yılmaz ayşe', true],
    ['34 ABC 123', '34abc123', true],
    ['0532 111 22 33', '0(532) 111-22', true],
    ['Ali Can', 'alican', false],
  ])('"%s" for "%s": %s', (text, term, isFound) => {
    expect(matchesSearch(text, term)).toBe(isFound);
  });
});

describe('isSameText', () => {
  it.each([
    ['Ayşe Yılmaz', ' AYSE  yilmaz', true],
    ['34 ABC 123', '34abc123', true],
    ['34 ABC 123', '34abc12', false],
    ['Ali', 'Aliye', false],
  ])('"%s" and "%s": %s', (left, right, isSame) => {
    expect(isSameText(left, right)).toBe(isSame);
  });
});

describe('splitMatches', () => {
  const marked = (text: string, term: string) =>
    splitMatches(text, term)
      .map(part => (part.isMatch ? `[${part.text}]` : part.text))
      .join('');

  it.each([
    ['Şule Işık', 'sul', '[Şul]e Işık'],
    ['Ayşe Yılmaz', 'yıl ay', '[Ay]şe [Yıl]maz'],
    ['34 ABC 123', '34abc1', '[34] [ABC] [1]23'],
    ['Straße 5', 'strass', '[Straß]e 5'],
    ['Ali', 'veli', 'Ali'],
    ['Ali', '', 'Ali'],
  ])('"%s" for "%s" is %s', (text, term, expected) => {
    expect(marked(text, term)).toBe(expected);
  });
});

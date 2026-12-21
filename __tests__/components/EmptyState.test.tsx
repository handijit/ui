import { render, screen } from '@testing-library/react';

import { axe } from '@tests/support/axe';

import Avatar from '@/components/Avatar';
import EmptyState from '@/components/EmptyState';

describe('EmptyState — boş ile yüklenemedi', () => {
  it('hata tonu `role="alert"` ile DUYURULUR', () => {
    render(<EmptyState tone="error" title="Liste yüklenemedi" />);

    expect(screen.getByRole('alert')).toHaveTextContent('Liste yüklenemedi');
  });

  it('boş durum DUYURULMAZ — o beklenen bir sonuç', () => {
    render(<EmptyState title="Sonuç bulunamadı" />);

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText('Sonuç bulunamadı')).toBeInTheDocument();
  });

  it('iki durum aynı yerleşimi paylaşır', () => {
    const { container: empty } = render(<EmptyState title="Boş" description="Açıklama" />);
    const { container: error } = render(
      <EmptyState tone="error" title="Hata" description="Açıklama" />,
    );

    const shape = (root: HTMLElement) =>
      [...(root.firstElementChild?.children ?? [])].map(node => node.tagName);
    expect(shape(empty)).toEqual(['P', 'P']);
    expect(shape(error)).toEqual(shape(empty));
  });

  /* 4.18: the title was always an `h3`; right under a page's `h1` it skipped a level. */
  it.each(['empty', 'error'] as const)('under an h1 skips no heading level (%s)', async tone => {
    const { container } = render(
      <main>
        <h1>Müşteriler</h1>
        <EmptyState tone={tone} title="Kayıt yok" description="Süzgeci genişletin" />
      </main>,
    );

    expect(await axe(container)).toHaveNoViolations();
    expect(screen.getAllByRole('heading')).toHaveLength(1);
  });

  it.each([2, 3, 4] as const)('is a level %i heading when asked, looking the same', level => {
    render(<EmptyState title="Sayfa yüklenemedi" headingLevel={level} />);

    expect(screen.getByRole('heading', { level, name: 'Sayfa yüklenemedi' })).toHaveClass(
      'empty__title',
    );
  });
});

describe('Avatar — deterministik ton', () => {
  const toneOf = (name: string): string | undefined => {
    const { container, unmount } = render(<Avatar name={name} />);
    const tone = [...(container.firstElementChild?.classList ?? [])].find(item =>
      item.includes('tone-'),
    );
    unmount();
    return tone;
  };

  it('AYNI ad her zaman AYNI tonu alır', () => {
    expect(toneOf('Ahmet İlhan')).toBe(toneOf('Ahmet İlhan'));
  });

  it('farklı adlar tonları PAYLAŞABİLİR ama dağılır', () => {
    const names = ['Ahmet', 'Zeynep', 'Mehmet', 'Ayşe', 'Can', 'Deniz'];
    const tones = new Set(names.map(toneOf));

    expect(tones.size).toBeGreaterThanOrEqual(3);
  });

  it('görsel varken ton çizilmez', () => {
    const { container } = render(<Avatar name="Ahmet" imageUrl="/a.png" />);

    const tone = [...(container.firstElementChild?.classList ?? [])].find(item =>
      item.includes('tone-'),
    );

    expect(tone).toBeUndefined();
  });
});

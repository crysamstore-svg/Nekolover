import { Book, JournalCategory } from '../types';

export const ILLUSTRATED_JOURNAL_SHELF_IMAGE =
  '/assets/aistudio/20e21f69-4890-4d4a-8127-a938d9bf537a_cf6965c3.webp';

export const DARK_ROMANCE_JOURNAL_COVER_IMAGE =
  '/assets/aistudio/watermarked_img_17493394979492081335_af15042f.webp';

export const DEFAULT_JOURNAL_CATEGORIES: JournalCategory[] = [
  {
    id: 'dark-romance',
    name: 'Dark Romance',
    subtitle: 'Obsidiana, dagas y rosas negras',
    coverImage: DARK_ROMANCE_JOURNAL_COVER_IMAGE,
    accentHex: '#d4af7a',
    bgFromHex: '#4c0519',
    bgToHex: '#1b040b',
    motif: 'dagger-roses'
  },
  {
    id: 'mafia',
    name: 'Mafia',
    subtitle: 'Poder, alianzas y juramentos',
    accentHex: '#e5c17b',
    bgFromHex: '#330a10',
    bgToHex: '#0d0305',
    motif: 'mafia-crown'
  },
  {
    id: 'fantasia',
    name: 'Fantasía',
    subtitle: 'Reinos, magia y dragones',
    accentHex: '#d8b4fe',
    bgFromHex: '#2e1065',
    bgToHex: '#120529',
    motif: 'moon-crystal'
  },
  {
    id: 'romance',
    name: 'Romance',
    subtitle: 'Suspiros, química y finales dorados',
    accentHex: '#f9a8d4',
    bgFromHex: '#611035',
    bgToHex: '#240514',
    motif: 'rose-ribbon'
  },
  {
    id: 'misterio',
    name: 'Misterio & Thriller',
    subtitle: 'Secretos, pistas y giros oscuros',
    accentHex: '#99f6e4',
    bgFromHex: '#0b3b36',
    bgToHex: '#041a18',
    motif: 'raven-key'
  },
  {
    id: 'terror',
    name: 'Terror & Gótico',
    subtitle: 'Sombras, mansiones y escalofríos',
    accentHex: '#fca5a5',
    bgFromHex: '#2c1015',
    bgToHex: '#0e0507',
    motif: 'skull-candle'
  },
  {
    id: 'scifi',
    name: 'Ciencia Ficción',
    subtitle: 'Estrellas, distopías y futuros',
    accentHex: '#93c5fd',
    bgFromHex: '#10254a',
    bgToHex: '#060e21',
    motif: 'stars-compass'
  },
  {
    id: 'general',
    name: 'Lecturas Generales',
    subtitle: 'Cualquier historia y reflexión libre',
    accentHex: '#e9d5ff',
    bgFromHex: '#2a183b',
    bgToHex: '#11091a',
    motif: 'cat-quill'
  }
];

export const mergeJournalCategories = (saved?: JournalCategory[]): JournalCategory[] => {
  const byId = new Map<string, JournalCategory>();
  DEFAULT_JOURNAL_CATEGORIES.forEach((cat) => byId.set(cat.id, { ...cat }));
  if (Array.isArray(saved)) {
    saved.forEach((cat) => {
      if (!cat || typeof cat.id !== 'string' || typeof cat.name !== 'string') return;
      const base = byId.get(cat.id);
      if (base) {
        byId.set(cat.id, {
          ...base,
          name: cat.name.trim() || base.name,
          subtitle: cat.subtitle || base.subtitle,
          coverImage: cat.coverImage || base.coverImage,
          accentHex: cat.accentHex || base.accentHex,
          bgFromHex: cat.bgFromHex || base.bgFromHex,
          bgToHex: cat.bgToHex || base.bgToHex,
          motif: cat.motif || base.motif
        });
      } else {
        byId.set(cat.id, { ...cat, isCustom: true });
      }
    });
  }
  return Array.from(byId.values());
};

export const inferJournalCategoryIdForBook = (book?: Book): string => {
  if (!book) return 'general';
  const haystack = [
    book.title,
    book.series || '',
    ...(book.genres || [])
  ]
    .join(' ')
    .toLowerCase();

  if (/\b(mafia|bratva|yakuza|cartel|capo|syndicate|cosa\s*nostra|mob)\b/.test(haystack)) {
    return 'mafia';
  }
  if (/\bdark\s*romance\b|stalker|obsessi|vampiro|dark\b/.test(haystack)) {
    return 'dark-romance';
  }
  if (/fantas|magi[ac]|dragon|fa[er]|bruj|witch|arcane|reino/.test(haystack)) {
    return 'fantasia';
  }
  if (/thriller|misterio|mystery|suspens|crimen|detective|asesin/.test(haystack)) {
    return 'misterio';
  }
  if (/terror|horror|g[oó]tic|gothic|sobrenatural|ghost|fantasma/.test(haystack)) {
    return 'terror';
  }
  if (/ciencia\s*ficci[oó]n|sci-?fi|distop|espacio|futur|cyber/.test(haystack)) {
    return 'scifi';
  }
  if (/romance|amor|contempor[aá]ne/.test(haystack)) {
    return 'romance';
  }
  return 'general';
};

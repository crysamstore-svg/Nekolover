import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Download,
  Edit3,
  Feather,
  FolderOpen,
  Globe,
  Image as ImageIcon,
  Layers,
  Loader2,
  NotebookPen,
  Palette,
  Plus,
  Quote as QuoteIcon,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import {
  Book,
  JournalCategory,
  JournalCategoryMotif,
  JournalEntry,
  JournalMoodId,
  Quote
} from '../types';
import { normalizeBookEmoji, resolveCoverGradient } from '../utils/db';
import { sanitizeImageUrl } from '../utils/sanitizeHtml';
import {
  PublicBookCandidate,
  cleanBookSearchParts,
  compressCoverImage,
  extractPdfMetadataFromBlob,
  isGenericAuthor,
  searchPublicBookCatalogWithStatus
} from '../utils/bookMetadata';
import { inferJournalCategoryIdForBook } from '../data/journalCategories';
import { JournalCoverArtwork } from './JournalCoverArtwork';

interface JournalViewProps {
  entries: JournalEntry[];
  categories: JournalCategory[];
  books: Book[];
  quotes?: Quote[];
  initialBookId?: string | null;
  onClearInitialBook?: () => void;
  onCreateEntry: (entry: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateEntry: (entry: JournalEntry) => void;
  onDeleteEntry: (id: string) => void;
  onCreateCategory: (cat: Omit<JournalCategory, 'id' | 'createdAt' | 'isCustom'>) => JournalCategory;
  onUpdateCategory: (cat: JournalCategory) => void;
  onDeleteCategory: (id: string) => void;
  onOpenBook?: (book: Book) => void;
}

const MOOD_OPTIONS: { id: JournalMoodId; emoji: string; label: string }[] = [
  { id: 'enamorada', emoji: '💖', label: 'Enamorada' },
  { id: 'intrigada', emoji: '🔮', label: 'Intrigada' },
  { id: 'emocionada', emoji: '✨', label: 'Emocionada' },
  { id: 'inspirada', emoji: '🌙', label: 'Inspirada' },
  { id: 'relajada', emoji: '🍵', label: 'Relajada' },
  { id: 'destrozada', emoji: '🥀', label: 'Destrozada' }
];

const WRITING_PROMPTS: string[] = [
  '¿Qué escena o frase no te puedes sacar de la cabeza?',
  'Carta breve a un personaje de tu lectura actual',
  'Teorías, sospechas y giros que ves venir',
  '¿Cómo te hizo sentir la lectura de hoy?',
  'Mini reseña honesta sin filtros'
];

const CUSTOM_CATEGORY_PALETTES: {
  label: string;
  accentHex: string;
  bgFromHex: string;
  bgToHex: string;
  motif: JournalCategoryMotif;
}[] = [
  { label: 'Carmesí', accentHex: '#d4af7a', bgFromHex: '#4c0519', bgToHex: '#1b040b', motif: 'dagger-roses' },
  { label: 'Lavanda', accentHex: '#d8b4fe', bgFromHex: '#2e1065', bgToHex: '#120529', motif: 'moon-crystal' },
  { label: 'Rosa Dorado', accentHex: '#f9a8d4', bgFromHex: '#611035', bgToHex: '#240514', motif: 'rose-ribbon' },
  { label: 'Esmeralda', accentHex: '#99f6e4', bgFromHex: '#0b3b36', bgToHex: '#041a18', motif: 'raven-key' },
  { label: 'Abisal', accentHex: '#93c5fd', bgFromHex: '#10254a', bgToHex: '#060e21', motif: 'stars-compass' },
  { label: 'Obsidiana', accentHex: '#fca5a5', bgFromHex: '#2c1015', bgToHex: '#0e0507', motif: 'skull-candle' }
];

const BOOK_COLOR_SWATCHES: { name: string; hex: string }[] = [
  { name: 'Carmesí', hex: '#7f1d3a' },
  { name: 'Borgoña', hex: '#4c0519' },
  { name: 'Rosa Pastel', hex: '#f4a8c4' },
  { name: 'Lila', hex: '#b794f4' },
  { name: 'Dorado', hex: '#c89b3c' },
  { name: 'Esmeralda', hex: '#145349' },
  { name: 'Azul Noche', hex: '#1e3a8a' },
  { name: 'Obsidiana', hex: '#1c1917' },
  { name: 'Marfil', hex: '#ede0c8' },
  { name: 'Terracota', hex: '#9a3412' }
];

const sanitizeHexColor = (value?: string, fallback = '#7f1d3a'): string => {
  if (typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.trim())) {
    return value.trim().toLowerCase();
  }
  return fallback;
};

const isLightHex = (hex: string): boolean => {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 152;
};

const getTodayDateString = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatDisplayDate = (dateStr: string): string => {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return dateStr;
  }
  const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
  return dateObj.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

const formatMonthHeading = (dateStr: string): string => {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return 'Otras fechas';
  }
  const dateObj = new Date(parts[0], parts[1] - 1, 1);
  const formatted = dateObj.toLocaleDateString('es-ES', {
    month: 'long',
    year: 'numeric'
  });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
};

const readImageFileAsCompressedCover = (file: File, maxWidth = 480): Promise<string> =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const raw = typeof reader.result === 'string' ? reader.result : '';
      if (!raw) {
        resolve('');
        return;
      }
      const compressed = await compressCoverImage(raw, maxWidth);
      resolve(compressed || raw);
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });

export const JournalView: React.FC<JournalViewProps> = ({
  entries,
  categories,
  books,
  quotes = [],
  initialBookId,
  onClearInitialBook,
  onCreateEntry,
  onUpdateEntry,
  onDeleteEntry,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory,
  onOpenBook
}) => {
  // Top-level navigation: null shows all Category Journals; string opens that category's bookshelf & entries
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [categoryTab, setCategoryTab] = useState<'shelf' | 'notes'>('shelf');
  const [shelfDisplayMode, setShelfDisplayMode] = useState<'covers' | 'spines'>('covers');

  // Filters inside Category Notes view
  const [searchQuery, setSearchQuery] = useState('');
  const [moodFilter, setMoodFilter] = useState<'all' | JournalMoodId>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'highest-rated'>('newest');

  // Composer Modal state (Create or Edit)
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [formCategoryId, setFormCategoryId] = useState<string>('dark-romance');
  const [formDate, setFormDate] = useState<string>(() => getTodayDateString());
  const [formBookId, setFormBookId] = useState<string>('');
  const [formBookTitle, setFormBookTitle] = useState<string>('');
  const [formBookAuthor, setFormBookAuthor] = useState<string>('');
  const [formBookCover, setFormBookCover] = useState<string>('');
  const [formBookColor, setFormBookColor] = useState<string>('#7f1d3a');
  const [formTitle, setFormTitle] = useState<string>('');
  const [formContent, setFormContent] = useState<string>('');
  const [formMood, setFormMood] = useState<JournalMoodId | undefined>('inspirada');
  const [formRating, setFormRating] = useState<number>(0);
  const [formPagesRead, setFormPagesRead] = useState<string>('');
  const [formPrompt, setFormPrompt] = useState<string>('');
  const [formQuote, setFormQuote] = useState<string>('');

  // Book Finder inside Composer (Manual Nombre/Color | Library | Web | Local File)
  const [bookSourceTab, setBookSourceTab] = useState<'manual' | 'library' | 'web' | 'local'>('manual');
  const [libraryFilter, setLibraryFilter] = useState('');
  const [webSearchQuery, setWebSearchQuery] = useState('');
  const [isSearchingWeb, setIsSearchingWeb] = useState(false);
  const [webResults, setWebResults] = useState<PublicBookCandidate[]>([]);
  const [webSearchedOnce, setWebSearchedOnce] = useState(false);
  const [webError, setWebError] = useState(false);
  const [isParsingLocalFile, setIsParsingLocalFile] = useState(false);
  const [localFileStatus, setLocalFileStatus] = useState<string | null>(null);

  // New Category Modal state
  const [isNewCategoryOpen, setIsNewCategoryOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatSubtitle, setNewCatSubtitle] = useState('');
  const [newCatPaletteIdx, setNewCatPaletteIdx] = useState(0);
  const [newCatCustomCover, setNewCatCustomCover] = useState<string>('');

  // Delete confirmation modals
  const [entryToDelete, setEntryToDelete] = useState<JournalEntry | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<JournalCategory | null>(null);

  // Hidden file inputs
  const categoryCoverInputRef = useRef<HTMLInputElement | null>(null);
  const [coverTargetCategoryId, setCoverTargetCategoryId] = useState<string | null>(null);
  const bookCoverUploadRef = useRef<HTMLInputElement | null>(null);
  const localBookFileInputRef = useRef<HTMLInputElement | null>(null);

  const bookMap = useMemo(() => {
    const map = new Map<string, Book>();
    books.forEach((b) => map.set(b.id, b));
    return map;
  }, [books]);

  const categoryMap = useMemo(() => {
    const map = new Map<string, JournalCategory>();
    categories.forEach((c) => map.set(c.id, c));
    return map;
  }, [categories]);

  const moodMap = useMemo(() => {
    const map = new Map<JournalMoodId, { emoji: string; label: string }>();
    MOOD_OPTIONS.forEach((m) => map.set(m.id, { emoji: m.emoji, label: m.label }));
    return map;
  }, []);

  const resolveEntryCategoryId = (entry: JournalEntry): string => {
    if (entry.categoryId && categoryMap.has(entry.categoryId)) {
      return entry.categoryId;
    }
    const linked = entry.bookId ? bookMap.get(entry.bookId) : undefined;
    return linked ? inferJournalCategoryIdForBook(linked) : 'general';
  };

  const resolveEntryCover = (entry: JournalEntry): string | undefined => {
    const direct = sanitizeImageUrl(entry.bookCover);
    if (direct) return direct;
    const linked = entry.bookId ? bookMap.get(entry.bookId) : undefined;
    return linked ? sanitizeImageUrl(linked.coverImage) || undefined : undefined;
  };

  const openNewComposer = (options?: {
    categoryId?: string;
    book?: Book;
    prompt?: string;
  }) => {
    const targetCategoryId =
      options?.categoryId ||
      selectedCategoryId ||
      (options?.book ? inferJournalCategoryIdForBook(options.book) : categories[0]?.id || 'dark-romance');

    const preBook = options?.book;
    const cat = categoryMap.get(targetCategoryId);
    const defaultColor = sanitizeHexColor(cat?.bgFromHex, '#7f1d3a');
    setEditingEntry(null);
    setFormCategoryId(targetCategoryId);
    setFormDate(getTodayDateString());
    setFormBookId(preBook?.id || '');
    setFormBookTitle(preBook?.title || '');
    setFormBookAuthor(preBook?.author || '');
    setFormBookCover(preBook?.coverImage || '');
    setFormBookColor(defaultColor);
    setFormTitle(preBook ? `Sobre ${preBook.title}` : '');
    setFormContent('');
    setFormMood('inspirada');
    setFormRating(0);
    setFormPagesRead('');
    setFormPrompt(options?.prompt || '');
    setFormQuote('');
    setBookSourceTab(preBook ? 'library' : 'manual');
    setLibraryFilter('');
    setWebSearchQuery('');
    setWebResults([]);
    setWebSearchedOnce(false);
    setWebError(false);
    setLocalFileStatus(null);
    setIsComposerOpen(true);
  };

  const openEditComposer = (entry: JournalEntry) => {
    const linked = entry.bookId ? bookMap.get(entry.bookId) : undefined;
    const resolvedCatId = resolveEntryCategoryId(entry);
    const cat = categoryMap.get(resolvedCatId);
    setEditingEntry(entry);
    setFormCategoryId(resolvedCatId);
    setFormDate(entry.date || getTodayDateString());
    setFormBookId(entry.bookId || '');
    setFormBookTitle(entry.bookTitle || linked?.title || '');
    setFormBookAuthor(entry.bookAuthor || linked?.author || '');
    setFormBookCover(entry.bookCover || linked?.coverImage || '');
    setFormBookColor(sanitizeHexColor(entry.bookColor, cat?.bgFromHex || '#7f1d3a'));
    setFormTitle(entry.title);
    setFormContent(entry.content);
    setFormMood(entry.mood);
    setFormRating(entry.rating || 0);
    setFormPagesRead(entry.pagesRead ? String(entry.pagesRead) : '');
    setFormPrompt(entry.prompt || '');
    setFormQuote(entry.favoriteQuote || '');
    setBookSourceTab('manual');
    setLibraryFilter('');
    setWebSearchQuery('');
    setWebResults([]);
    setWebSearchedOnce(false);
    setWebError(false);
    setLocalFileStatus(null);
    setIsComposerOpen(true);
  };

  // Handle direct entry launch from BookDetailModal
  useEffect(() => {
    if (!initialBookId) return;
    const targetBook = bookMap.get(initialBookId);
    if (targetBook) {
      const catId = inferJournalCategoryIdForBook(targetBook);
      setSelectedCategoryId(catId);
      setCategoryTab('shelf');
      openNewComposer({ categoryId: catId, book: targetBook });
    }
    onClearInitialBook?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialBookId]);

  // Escape closes active modal
  useEffect(() => {
    if (!isComposerOpen && !entryToDelete && !isNewCategoryOpen && !categoryToDelete) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (entryToDelete) setEntryToDelete(null);
      else if (categoryToDelete) setCategoryToDelete(null);
      else if (isNewCategoryOpen) setIsNewCategoryOpen(false);
      else if (isComposerOpen) setIsComposerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isComposerOpen, entryToDelete, isNewCategoryOpen, categoryToDelete]);

  // Entries grouped per category
  const entriesByCategory = useMemo(() => {
    const grouped = new Map<string, JournalEntry[]>();
    categories.forEach((c) => grouped.set(c.id, []));
    entries.forEach((entry) => {
      const catId = resolveEntryCategoryId(entry);
      const list = grouped.get(catId) || [];
      list.push(entry);
      grouped.set(catId, list);
    });
    return grouped;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entries, categories, bookMap]);

  const activeCategory = selectedCategoryId ? categoryMap.get(selectedCategoryId) || null : null;

  const activeCategoryEntries = useMemo(() => {
    if (!activeCategory) return [];
    return entriesByCategory.get(activeCategory.id) || [];
  }, [activeCategory, entriesByCategory]);

  // Distinct books logged inside the active category (preserving most recent entry, cover & bookColor)
  const shelfBooksForCategory = useMemo(() => {
    const byBookKey = new Map<
      string,
      {
        key: string;
        bookId?: string;
        title: string;
        author: string;
        cover?: string;
        bookColor: string;
        latestEntry: JournalEntry;
        entriesCount: number;
        bestRating: number;
        linkedBook?: Book;
      }
    >();

    const sorted = [...activeCategoryEntries].sort(
      (a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt
    );

    sorted.forEach((entry, idx) => {
      const linked = entry.bookId ? bookMap.get(entry.bookId) : undefined;
      const title = linked?.title || entry.bookTitle || entry.title;
      const author = linked?.author || entry.bookAuthor || '';
      const key = entry.bookId
        ? `id:${entry.bookId}`
        : `title:${title.trim().toLowerCase()}`;
      const cover = resolveEntryCover(entry);
      const fallbackSwatch = BOOK_COLOR_SWATCHES[idx % BOOK_COLOR_SWATCHES.length].hex;
      const bookColor = sanitizeHexColor(entry.bookColor, activeCategory?.bgFromHex || fallbackSwatch);

      const existing = byBookKey.get(key);
      if (existing) {
        existing.entriesCount += 1;
        if (!existing.cover && cover) existing.cover = cover;
        if (!existing.latestEntry.bookColor && entry.bookColor) {
          existing.bookColor = sanitizeHexColor(entry.bookColor, existing.bookColor);
        }
        if ((entry.rating || 0) > existing.bestRating) {
          existing.bestRating = entry.rating || 0;
        }
      } else {
        byBookKey.set(key, {
          key,
          bookId: entry.bookId,
          title,
          author,
          cover,
          bookColor,
          latestEntry: entry,
          entriesCount: 1,
          bestRating: entry.rating || 0,
          linkedBook: linked
        });
      }
    });

    return Array.from(byBookKey.values());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCategoryEntries, bookMap, activeCategory]);

  // Split shelf books into shelves (5 per row for covers, 8 per row for colored standing spines)
  const shelfRows = useMemo(() => {
    const itemsPerRow = shelfDisplayMode === 'spines' ? 8 : 5;
    const rows: typeof shelfBooksForCategory[] = [];
    for (let i = 0; i < shelfBooksForCategory.length; i += itemsPerRow) {
      rows.push(shelfBooksForCategory.slice(i, i + itemsPerRow));
    }
    if (rows.length === 0) rows.push([]);
    return rows;
  }, [shelfBooksForCategory, shelfDisplayMode]);

  // Summary stats for active category or overall view
  const globalStats = useMemo(() => {
    const uniqueBooks = new Set<string>();
    entries.forEach((e) => {
      if (e.bookId) uniqueBooks.add(e.bookId);
      else if (e.bookTitle) uniqueBooks.add(e.bookTitle.toLowerCase());
    });
    return {
      categoriesCount: categories.length,
      entriesCount: entries.length,
      booksCount: uniqueBooks.size
    };
  }, [categories.length, entries]);

  const activeCategoryStats = useMemo(() => {
    let ratingSum = 0;
    let ratingCount = 0;
    activeCategoryEntries.forEach((e) => {
      if (e.rating && e.rating > 0) {
        ratingSum += e.rating;
        ratingCount += 1;
      }
    });
    return {
      booksCount: shelfBooksForCategory.length,
      entriesCount: activeCategoryEntries.length,
      avgRating: ratingCount > 0 ? (ratingSum / ratingCount).toFixed(1) : null
    };
  }, [activeCategoryEntries, shelfBooksForCategory.length]);

  const filteredCategoryEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = activeCategoryEntries.filter((entry) => {
      if (moodFilter !== 'all' && entry.mood !== moodFilter) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.content.toLowerCase().includes(q) ||
        (entry.bookTitle && entry.bookTitle.toLowerCase().includes(q)) ||
        (entry.bookAuthor && entry.bookAuthor.toLowerCase().includes(q)) ||
        (entry.favoriteQuote && entry.favoriteQuote.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'oldest') {
        const cmp = a.date.localeCompare(b.date);
        return cmp !== 0 ? cmp : a.createdAt - b.createdAt;
      }
      if (sortBy === 'highest-rated') {
        const rDiff = (b.rating || 0) - (a.rating || 0);
        if (rDiff !== 0) return rDiff;
      }
      const cmp = b.date.localeCompare(a.date);
      return cmp !== 0 ? cmp : b.createdAt - a.createdAt;
    });
  }, [activeCategoryEntries, searchQuery, moodFilter, sortBy]);

  const groupedEntries = useMemo(() => {
    if (sortBy === 'highest-rated') {
      return [{ monthKey: 'rated', label: 'Ordenado por valoración', items: filteredCategoryEntries }];
    }
    const groups: { monthKey: string; label: string; items: JournalEntry[] }[] = [];
    const indexByMonth = new Map<string, number>();

    filteredCategoryEntries.forEach((entry) => {
      const monthKey = entry.date.slice(0, 7) || 'other';
      const existingIdx = indexByMonth.get(monthKey);
      if (existingIdx !== undefined) {
        groups[existingIdx].items.push(entry);
      } else {
        indexByMonth.set(monthKey, groups.length);
        groups.push({
          monthKey,
          label: formatMonthHeading(entry.date),
          items: [entry]
        });
      }
    });
    return groups;
  }, [filteredCategoryEntries, sortBy]);

  const filteredLibraryBooks = useMemo(() => {
    const q = libraryFilter.trim().toLowerCase();
    if (!q) return books.slice(0, 24);
    return books
      .filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          (b.series && b.series.toLowerCase().includes(q))
      )
      .slice(0, 30);
  }, [books, libraryFilter]);

  const matchingSavedQuotes = useMemo(() => {
    if (!formBookId) return quotes.slice(0, 8);
    const forBook = quotes.filter((q) => q.bookId === formBookId);
    return forBook.length > 0 ? forBook : quotes.slice(0, 5);
  }, [quotes, formBookId]);

  // Search public web catalog (Apple Books, Google Books, Open Library)
  const handleRunWebSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const q = webSearchQuery.trim();
    if (q.length < 2) return;
    setIsSearchingWeb(true);
    setWebError(false);
    setWebSearchedOnce(false);
    const { candidates, networkError } = await searchPublicBookCatalogWithStatus(q, undefined, q);
    setWebResults(candidates);
    setWebError(networkError);
    setWebSearchedOnce(true);
    setIsSearchingWeb(false);
  };

  // Pick a book from Library
  const handleSelectLibraryBook = (book: Book) => {
    setFormBookId(book.id);
    setFormBookTitle(book.title);
    setFormBookAuthor(book.author);
    setFormBookCover(book.coverImage || '');
    if (!formTitle.trim() || formTitle.startsWith('Sobre ')) {
      setFormTitle(`Sobre ${book.title}`);
    }
  };

  // Pick a book from Web search results
  const handleSelectWebCandidate = (cand: PublicBookCandidate) => {
    setFormBookId('');
    setFormBookTitle(cand.title);
    setFormBookAuthor(cand.author);
    setFormBookCover(cand.coverImage || '');
    if (!formTitle.trim() || formTitle.startsWith('Sobre ')) {
      setFormTitle(`Sobre ${cand.title}`);
    }
  };

  // Pick a local EPUB / PDF / TXT / MD file from device & extract metadata + cover
  const handlePickLocalBookFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setIsParsingLocalFile(true);
    setLocalFileStatus(null);
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const cleanParts = cleanBookSearchParts(file.name);
    let detectedTitle = cleanParts.title || file.name.replace(/\.[^/.]+$/, '');
    let detectedAuthor = cleanParts.author || '';
    let detectedCover = '';

    try {
      if (ext === 'epub') {
        const { parseEpubMetadataOnly } = await import('../utils/epubParser');
        const meta = await parseEpubMetadataOnly(file);
        if (meta.title) detectedTitle = meta.title;
        if (meta.author && !isGenericAuthor(meta.author)) detectedAuthor = meta.author;
        if (meta.coverImage) {
          detectedCover = (await compressCoverImage(meta.coverImage, 420)) || meta.coverImage;
        }
      } else if (ext === 'pdf') {
        const meta = await extractPdfMetadataFromBlob(file);
        if (meta?.title) detectedTitle = meta.title;
        if (meta?.author && !isGenericAuthor(meta.author)) detectedAuthor = meta.author;
        if (meta?.coverImage) {
          detectedCover = (await compressCoverImage(meta.coverImage, 420)) || meta.coverImage;
        }
      }

      setFormBookId('');
      setFormBookTitle(detectedTitle);
      setFormBookAuthor(detectedAuthor || 'Autor local');
      setFormBookCover(detectedCover);
      if (!formTitle.trim() || formTitle.startsWith('Sobre ')) {
        setFormTitle(`Sobre ${detectedTitle}`);
      }
      setLocalFileStatus(
        detectedCover
          ? `Archivo leído: "${detectedTitle}" con portada extraída.`
          : `Archivo leído: "${detectedTitle}". Puedes añadirle portada o buscarla en la web.`
      );
    } catch {
      setFormBookId('');
      setFormBookTitle(detectedTitle);
      setFormBookAuthor(detectedAuthor || 'Archivo local');
      setLocalFileStatus(`Se cargó el nombre "${detectedTitle}". Puedes añadir portada abajo si lo deseas.`);
    } finally {
      setIsParsingLocalFile(false);
    }
  };

  // Upload custom cover image for a book inside composer
  const handleUploadBookCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const compressed = await readImageFileAsCompressedCover(file, 420);
    if (compressed) {
      setFormBookCover(compressed);
    }
  };

  // Upload custom cover image for a category notebook
  const handleUploadCategoryCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !coverTargetCategoryId) return;
    const targetCat = categoryMap.get(coverTargetCategoryId);
    if (!targetCat) return;
    const compressed = await readImageFileAsCompressedCover(file, 540);
    if (compressed) {
      onUpdateCategory({
        ...targetCat,
        coverImage: compressed
      });
    }
    setCoverTargetCategoryId(null);
  };

  const handleComposerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanContent = formContent.trim();
    const cleanTitle = formTitle.trim();
    const cleanBookTitle = formBookTitle.trim();
    if (!cleanContent && !cleanTitle && !cleanBookTitle) return;

    const linkedBook = formBookId ? bookMap.get(formBookId) : undefined;
    const parsedPages = Number(formPagesRead);
    const safePages =
      formPagesRead.trim() !== '' && Number.isFinite(parsedPages) && parsedPages > 0
        ? Math.min(20000, Math.round(parsedPages))
        : undefined;

    const finalBookTitle = cleanBookTitle || linkedBook?.title || undefined;
    const finalBookAuthor = formBookAuthor.trim() || linkedBook?.author || undefined;
    const finalBookCover = sanitizeImageUrl(formBookCover) || sanitizeImageUrl(linkedBook?.coverImage) || undefined;

    const payload: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'> = {
      categoryId: formCategoryId || selectedCategoryId || 'general',
      date: formDate || getTodayDateString(),
      title: cleanTitle || (finalBookTitle ? `Lectura de ${finalBookTitle}` : 'Nota del día'),
      content: cleanContent,
      bookId: linkedBook?.id || undefined,
      bookTitle: finalBookTitle,
      bookAuthor: finalBookAuthor,
      bookCover: finalBookCover,
      bookColor: sanitizeHexColor(formBookColor, '#7f1d3a'),
      mood: formMood,
      rating: formRating > 0 ? formRating : undefined,
      pagesRead: safePages,
      prompt: formPrompt.trim() || undefined,
      favoriteQuote: formQuote.trim() || undefined
    };

    if (editingEntry) {
      onUpdateEntry({
        ...editingEntry,
        ...payload,
        updatedAt: Date.now()
      });
    } else {
      onCreateEntry(payload);
    }

    setSelectedCategoryId(payload.categoryId || null);
    setIsComposerOpen(false);
    setEditingEntry(null);
  };

  const handleCreateCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newCatName.trim();
    if (!cleanName) return;
    const palette = CUSTOM_CATEGORY_PALETTES[newCatPaletteIdx] || CUSTOM_CATEGORY_PALETTES[0];
    const created = onCreateCategory({
      name: cleanName,
      subtitle: newCatSubtitle.trim() || 'Diario y estantería personal',
      coverImage: newCatCustomCover || undefined,
      accentHex: palette.accentHex,
      bgFromHex: palette.bgFromHex,
      bgToHex: palette.bgToHex,
      motif: palette.motif
    });
    setIsNewCategoryOpen(false);
    setNewCatName('');
    setNewCatSubtitle('');
    setNewCatCustomCover('');
    setSelectedCategoryId(created.id);
    setCategoryTab('shelf');
  };

  const handleExportMarkdown = (onlyCategory?: JournalCategory | null) => {
    const list = onlyCategory ? activeCategoryEntries : entries;
    if (list.length === 0) return;
    const sortedForExport = [...list].sort((a, b) => b.date.localeCompare(a.date));
    const heading = onlyCategory
      ? `# NekoLover Read — ${onlyCategory.name} Reading Journal`
      : '# NekoLover Read — Diario de Lectura Completo';

    const lines = [
      heading,
      `*Exportado el ${new Date().toLocaleDateString('es-ES')}*\n`,
      ...sortedForExport.map((entry) => {
        const moodInfo = entry.mood ? moodMap.get(entry.mood) : undefined;
        const cat = categoryMap.get(resolveEntryCategoryId(entry));
        const meta: string[] = [formatDisplayDate(entry.date)];
        if (!onlyCategory && cat) meta.push(cat.name);
        if (entry.bookTitle) meta.push(entry.bookTitle);
        if (moodInfo) meta.push(`${moodInfo.emoji} ${moodInfo.label}`);
        if (entry.rating) meta.push(`★ ${entry.rating}/5`);
        if (entry.pagesRead) meta.push(`${entry.pagesRead} págs.`);
        const sections = [
          `## ${entry.title}`,
          `*${meta.join(' · ')}*`,
          entry.prompt ? `**Pregunta guía:** ${entry.prompt}` : '',
          entry.content,
          entry.favoriteQuote ? `> "${entry.favoriteQuote}"` : '',
          '---'
        ].filter(Boolean);
        return sections.join('\n\n');
      })
    ];

    const blob = new Blob([lines.join('\n\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const slug = onlyCategory
      ? onlyCategory.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      : 'completo';
    link.download = `NekoLover_Journal_${slug}_${getTodayDateString()}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-3 sm:p-6 max-w-6xl mx-auto w-full flex-1 flex flex-col gap-5">
      {/* Hidden shared file inputs */}
      <input
        ref={categoryCoverInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleUploadCategoryCover}
      />
      <input
        ref={bookCoverUploadRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleUploadBookCover}
      />
      <input
        ref={localBookFileInputRef}
        type="file"
        accept=".epub,.pdf,.txt,.md,application/epub+zip,application/pdf,text/plain"
        className="hidden"
        onChange={handlePickLocalBookFile}
      />

      {/* =====================================================================
          LEVEL 1: COLECCIÓN DE JOURNALS POR CATEGORÍA (CON PORTADAS)
         ===================================================================== */}
      {!activeCategory ? (
        <>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-[var(--card-bg)] p-4 sm:p-5 rounded-2xl border border-[var(--border-color)] shadow-xl">
            <div className="min-w-0">
              <h1 className="dark-reborn-title text-xl sm:text-2xl font-bold text-[var(--accent-pink)] flex items-center gap-2.5">
                <NotebookPen className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
                <span>Journals por Categoría</span>
              </h1>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1 tabular-nums">
                {globalStats.categoriesCount} categorías · {globalStats.booksCount}{' '}
                {globalStats.booksCount === 1 ? 'libro' : 'libros'} · {globalStats.entriesCount}{' '}
                {globalStats.entriesCount === 1 ? 'entrada' : 'entradas'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto shrink-0">
              <button
                type="button"
                onClick={() => openNewComposer()}
                className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-[var(--accent-pink)] text-black hover:opacity-90 transition flex items-center justify-center gap-1.5 shadow-md active:scale-95 whitespace-nowrap cursor-pointer flex-1 sm:flex-initial"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Nueva entrada</span>
              </button>

              <button
                type="button"
                onClick={() => setIsNewCategoryOpen(true)}
                className="min-h-[44px] px-3.5 py-2 bg-black/40 border border-[var(--border-color)] hover:border-[var(--accent-pink)] text-[var(--text-main)] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition whitespace-nowrap cursor-pointer"
              >
                <Layers className="w-4 h-4 text-[var(--accent-pink)] shrink-0" />
                <span>Nueva categoría</span>
              </button>

              <button
                type="button"
                onClick={() => handleExportMarkdown(null)}
                disabled={entries.length === 0}
                className="min-h-[44px] px-3.5 py-2 bg-black/40 border border-[var(--border-color)] hover:border-[var(--accent-pink)] text-[var(--text-main)] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition disabled:opacity-40 whitespace-nowrap cursor-pointer"
                title="Descargar todo tu diario en Markdown (.md)"
              >
                <Download className="w-4 h-4 text-[var(--accent-purple)] shrink-0" />
                <span className="hidden sm:inline">Exportar</span>
              </button>
            </div>
          </div>

          {/* Grid of Ornate Journal Notebooks with Covers */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {categories.map((cat) => {
              const catEntries = entriesByCategory.get(cat.id) || [];
              const catBookMap = new Map<string, { title: string; cover?: string; bookColor: string }>();
              catEntries.forEach((entry) => {
                const linked = entry.bookId ? bookMap.get(entry.bookId) : undefined;
                const t = linked?.title || entry.bookTitle || entry.title;
                const key = entry.bookId || t.toLowerCase();
                const cov = resolveEntryCover(entry);
                const col = sanitizeHexColor(entry.bookColor, cat.bgFromHex);
                if (!catBookMap.has(key)) {
                  catBookMap.set(key, { title: t, cover: cov, bookColor: col });
                } else {
                  const curr = catBookMap.get(key)!;
                  if (!curr.cover && cov) curr.cover = cov;
                  if (entry.bookColor) curr.bookColor = col;
                }
              });
              const uniqueBooks = Array.from(catBookMap.values());

              return (
                <div
                  key={cat.id}
                  className="group bg-[var(--card-bg)] border border-[var(--border-color)] hover:border-[var(--accent-pink)]/70 rounded-2xl p-3 sm:p-4 flex flex-col gap-3 shadow-lg transition"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategoryId(cat.id);
                      setCategoryTab('shelf');
                      setSearchQuery('');
                      setMoodFilter('all');
                    }}
                    className="w-full text-left flex flex-col gap-3 cursor-pointer focus:outline-none"
                  >
                    <div className="w-full aspect-[2/3] transition-transform duration-300 group-hover:-translate-y-1">
                      <JournalCoverArtwork category={cat} className="w-full h-full" />
                    </div>

                    <div className="min-w-0 space-y-0.5">
                      <h2 className="text-sm sm:text-base font-bold text-[var(--text-main)] truncate">
                        {cat.name}
                      </h2>
                      <p className="text-xs text-[var(--text-muted)] tabular-nums">
                        {uniqueBooks.length} {uniqueBooks.length === 1 ? 'libro' : 'libros'} ·{' '}
                        {catEntries.length} {catEntries.length === 1 ? 'nota' : 'notas'}
                      </p>
                    </div>
                  </button>

                  {/* Mini Book Cover Previews + Change Cover Action */}
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10 mt-auto">
                    <div className="flex items-center -space-x-2 min-h-[28px]">
                      {uniqueBooks.slice(0, 4).map((b, idx) => (
                        <div
                          key={`${b.title}-${idx}`}
                          title={b.title}
                          className="w-5 h-7 rounded-sm overflow-hidden border border-white/25 bg-black/60 shadow-sm shrink-0"
                          style={!b.cover ? { backgroundColor: b.bookColor } : undefined}
                        >
                          {b.cover ? (
                            <img src={b.cover} alt={b.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                          ) : (
                            <div
                              className="w-full h-full flex items-center justify-center text-[8px] font-bold px-0.5"
                              style={{ color: isLightHex(b.bookColor) ? '#1c1218' : '#ffffff' }}
                            >
                              {b.title.slice(0, 1).toUpperCase()}
                            </div>
                          )}
                        </div>
                      ))}
                      {uniqueBooks.length === 0 && (
                        <span className="text-[11px] text-[var(--text-muted)] italic">Estantería vacía</span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setCoverTargetCategoryId(cat.id);
                          categoryCoverInputRef.current?.click();
                        }}
                        title="Cambiar portada de esta libreta"
                        aria-label={`Cambiar portada de ${cat.name}`}
                        className="p-1.5 rounded-lg bg-black/30 hover:bg-white/10 text-[var(--text-muted)] hover:text-white transition cursor-pointer"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                      </button>
                      {cat.isCustom && (
                        <button
                          type="button"
                          onClick={() => setCategoryToDelete(cat)}
                          title="Eliminar categoría"
                          aria-label={`Eliminar categoría ${cat.name}`}
                          className="p-1.5 rounded-lg bg-black/30 hover:bg-red-500/20 text-[var(--text-muted)] hover:text-red-300 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        /* =====================================================================
           LEVEL 2: DENTRO DE UN JOURNAL DE CATEGORÍA (ESTANTERÍA + NOTAS)
           ===================================================================== */
        <>
          {/* Category Journal Header */}
          <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setSelectedCategoryId(null)}
                  className="min-h-[44px] min-w-[44px] px-3 rounded-xl bg-black/40 border border-[var(--border-color)] hover:border-[var(--accent-pink)] text-[var(--text-main)] flex items-center justify-center gap-1.5 text-xs font-semibold shrink-0 cursor-pointer transition"
                  title="Volver a todas las categorías"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">Categorías</span>
                </button>

                <div className="w-12 h-[72px] shrink-0">
                  <JournalCoverArtwork category={activeCategory} className="w-full h-full" />
                </div>

                <div className="min-w-0">
                  <h1 className="dark-reborn-title text-lg sm:text-2xl font-bold text-[var(--accent-pink)] truncate">
                    {activeCategory.name}
                  </h1>
                  <p className="text-xs sm:text-sm text-[var(--text-muted)] tabular-nums mt-0.5">
                    {activeCategoryStats.booksCount}{' '}
                    {activeCategoryStats.booksCount === 1 ? 'libro en estantería' : 'libros en estantería'}
                    {' · '}
                    {activeCategoryStats.entriesCount}{' '}
                    {activeCategoryStats.entriesCount === 1 ? 'entrada' : 'entradas'}
                    {activeCategoryStats.avgRating ? ` · ★ ${activeCategoryStats.avgRating}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openNewComposer({ categoryId: activeCategory.id })}
                  className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-[var(--accent-pink)] text-black hover:opacity-90 transition flex items-center justify-center gap-1.5 shadow-md active:scale-95 whitespace-nowrap cursor-pointer flex-1 sm:flex-initial"
                >
                  <Plus className="w-4 h-4 shrink-0" />
                  <span>Añadir libro / nota</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCoverTargetCategoryId(activeCategory.id);
                    categoryCoverInputRef.current?.click();
                  }}
                  className="min-h-[44px] px-3 py-2 bg-black/40 border border-[var(--border-color)] hover:border-[var(--accent-pink)] text-[var(--text-main)] rounded-xl text-xs font-semibold flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer"
                  title="Cambiar portada de este journal"
                >
                  <ImageIcon className="w-4 h-4 text-[var(--accent-pink)] shrink-0" />
                  <span className="hidden sm:inline">Portada</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleExportMarkdown(activeCategory)}
                  disabled={activeCategoryEntries.length === 0}
                  className="min-h-[44px] px-3 py-2 bg-black/40 border border-[var(--border-color)] hover:border-[var(--accent-pink)] text-[var(--text-main)] rounded-xl text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-40 whitespace-nowrap cursor-pointer"
                  title="Exportar esta categoría (.md)"
                >
                  <Download className="w-4 h-4 text-[var(--accent-purple)] shrink-0" />
                  <span className="hidden sm:inline">Exportar</span>
                </button>
              </div>
            </div>

            {/* Category Sub-Navigation Tabs + Shelf Mode Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setCategoryTab('shelf')}
                  className={`min-h-[40px] px-2.5 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold border transition flex items-center justify-center gap-1.5 cursor-pointer text-center ${
                    categoryTab === 'shelf'
                      ? 'bg-[var(--accent-pink)]/20 text-[var(--accent-pink)] border-[var(--accent-pink)]/70'
                      : 'bg-black/30 text-[var(--text-muted)] border-[var(--border-color)] hover:text-white'
                  }`}
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span className="sm:hidden">Estantería</span>
                  <span className="hidden sm:inline">Estantería con Portadas</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCategoryTab('notes')}
                  className={`min-h-[40px] px-2.5 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold border transition flex items-center justify-center gap-1.5 cursor-pointer text-center ${
                    categoryTab === 'notes'
                      ? 'bg-[var(--accent-pink)]/20 text-[var(--accent-pink)] border-[var(--accent-pink)]/70'
                      : 'bg-black/30 text-[var(--text-muted)] border-[var(--border-color)] hover:text-white'
                  }`}
                >
                  <Feather className="w-4 h-4 shrink-0" />
                  <span className="sm:hidden">Notas ({activeCategoryEntries.length})</span>
                  <span className="hidden sm:inline">Notas y Reseñas ({activeCategoryEntries.length})</span>
                </button>
              </div>

              {categoryTab === 'shelf' && (
                <div className="grid grid-cols-2 sm:flex items-center gap-1.5 bg-black/35 p-1 rounded-xl border border-[var(--border-color)] w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setShelfDisplayMode('covers')}
                    className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition flex items-center justify-center cursor-pointer ${
                      shelfDisplayMode === 'covers'
                        ? 'bg-[var(--accent-pink)] text-black font-bold'
                        : 'text-[var(--text-muted)] hover:text-white'
                    }`}
                  >
                    Portadas
                  </button>
                  <button
                    type="button"
                    onClick={() => setShelfDisplayMode('spines')}
                    className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1 cursor-pointer ${
                      shelfDisplayMode === 'spines'
                        ? 'bg-[var(--accent-pink)] text-black font-bold'
                        : 'text-[var(--text-muted)] hover:text-white'
                    }`}
                  >
                    <Palette className="w-3.5 h-3.5 shrink-0" />
                    <span>Lomos a color</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* TAB 1: ESTANTERÍA DEL JOURNAL CON PORTADAS O LOMOS MANUALES A COLOR */}
          {categoryTab === 'shelf' ? (
            <div className="space-y-5">
              {/* Ornate Arched Gothic Bookcase Displaying Manual Colored Books & Covers */}
              <div
                className="bookcase-cabinet border-2 shadow-2xl"
                style={{
                  borderColor: `${activeCategory.accentHex}55`,
                  background: `linear-gradient(180deg, ${activeCategory.bgFromHex} 0%, ${activeCategory.bgToHex} 100%)`
                }}
              >
                {/* Arched Gothic Crown Header */}
                <div
                  className="px-4 py-3 border-b flex items-center justify-between gap-2 text-center"
                  style={{
                    borderColor: `${activeCategory.accentHex}38`,
                    background: `linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.18) 100%)`
                  }}
                >
                  <span className="text-xs opacity-75" style={{ color: activeCategory.accentHex }}>
                    🥀 ✦
                  </span>
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-sm" style={{ color: activeCategory.accentHex }}>
                      ☾
                    </span>
                    <span
                      className="font-reborn font-bold text-xs sm:text-sm tracking-[0.14em] uppercase truncate"
                      style={{ color: activeCategory.accentHex }}
                    >
                      Estantería · {activeCategory.name}
                    </span>
                    <span className="text-sm" style={{ color: activeCategory.accentHex }}>
                      ☽
                    </span>
                  </div>
                  <span className="text-xs opacity-75" style={{ color: activeCategory.accentHex }}>
                    ✦ 🥀
                  </span>
                </div>

                {/* Bookcase Interior with Shelves */}
                <div className="p-3 sm:p-6 space-y-6">
                  {shelfRows.map((row, rowIdx) => {
                    const isLastRow = rowIdx === shelfRows.length - 1;
                    const maxSlots = shelfDisplayMode === 'spines' ? 8 : 5;
                    const emptySlotsCount = isLastRow ? Math.max(1, maxSlots - row.length) : 0;

                    return (
                      <div key={rowIdx} className="space-y-0">
                        {shelfDisplayMode === 'spines' ? (
                          /* STANDING COLORED SPINES MODE: Fill books manually with name + color */
                          <div className="flex flex-wrap items-end gap-2 sm:gap-2.5 px-2 sm:px-4 pb-1 min-h-[176px]">
                            {row.map((item, itemIdx) => {
                              const lightInk = isLightHex(item.bookColor);
                              const textInk = lightInk ? '#1d1218' : '#f9f5ef';
                              const spineHeight = 148 + ((itemIdx * 13) % 24);
                              return (
                                <button
                                  key={item.key}
                                  type="button"
                                  onClick={() => openEditComposer(item.latestEntry)}
                                  title={`${item.title}${item.author ? ` — ${item.author}` : ''}`}
                                  style={{
                                    backgroundColor: item.bookColor,
                                    color: textInk,
                                    height: `${spineHeight}px`
                                  }}
                                  className="group relative w-11 sm:w-12 rounded-t-md rounded-b-[2px] border border-white/25 shadow-[3px_6px_14px_rgba(0,0,0,0.65)] hover:-translate-y-1.5 transition-all duration-200 flex flex-col items-center justify-between py-2.5 px-1 cursor-pointer focus:outline-none overflow-hidden"
                                >
                                  {/* Top embossed gilt line */}
                                  <span
                                    className="w-full h-[2px] opacity-55 shrink-0"
                                    style={{ backgroundColor: textInk }}
                                  />
                                  {/* Spine shadow edge */}
                                  <span className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-r from-black/35 to-transparent pointer-events-none" />

                                  {/* Rotated Book Name */}
                                  <span
                                    className="text-[10px] sm:text-[11px] font-bold tracking-wide leading-tight overflow-hidden text-ellipsis whitespace-nowrap max-h-[104px] select-none"
                                    style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                                  >
                                    {item.title}
                                  </span>

                                  {/* Star / bottom band */}
                                  <span className="text-[9px] font-bold opacity-85 shrink-0 tabular-nums">
                                    {item.bestRating > 0 ? `★${item.bestRating}` : '✦'}
                                  </span>
                                </button>
                              );
                            })}

                            {/* Manual Fill Empty Colored Spine Slots */}
                            {Array.from({ length: Math.min(emptySlotsCount, 4) }).map((_, emptyIdx) => (
                              <button
                                key={`spine-empty-${emptyIdx}`}
                                type="button"
                                onClick={() => openNewComposer({ categoryId: activeCategory.id })}
                                style={{ borderColor: `${activeCategory.accentHex}66` }}
                                title="Añadir libro manual (nombre y color)"
                                className="group w-11 sm:w-12 h-[152px] rounded-t-md rounded-b-[2px] border-2 border-dashed bg-black/25 hover:bg-black/45 flex flex-col items-center justify-center gap-1.5 px-1 transition cursor-pointer"
                              >
                                <Plus
                                  className="w-4 h-4 transition group-hover:scale-110"
                                  style={{ color: activeCategory.accentHex }}
                                />
                                <span
                                  className="text-[9px] font-semibold opacity-75 whitespace-nowrap"
                                  style={{
                                    color: activeCategory.accentHex,
                                    writingMode: 'vertical-rl',
                                    transform: 'rotate(180deg)'
                                  }}
                                >
                                  Nombre y color
                                </span>
                              </button>
                            ))}
                          </div>
                        ) : (
                          /* COVERS / COLORED HARDCOVERS MODE */
                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4 items-end px-1 sm:px-3 pb-2">
                            {row.map((item) => {
                              const moodInfo = item.latestEntry.mood
                                ? moodMap.get(item.latestEntry.mood)
                                : undefined;
                              const lightInk = isLightHex(item.bookColor);
                              const textInk = lightInk ? '#1d1218' : '#ffffff';
                              const subInk = lightInk ? 'rgba(29,18,24,0.75)' : 'rgba(255,255,255,0.78)';
                              return (
                                <button
                                  key={item.key}
                                  type="button"
                                  onClick={() => openEditComposer(item.latestEntry)}
                                  className="group flex flex-col items-center text-center focus:outline-none cursor-pointer"
                                  title={`${item.title}${item.author ? ` — ${item.author}` : ''}`}
                                >
                                  <div className="book-cover-artwork relative w-full max-w-[140px] aspect-[2/3] rounded-r-xl rounded-l-sm overflow-hidden shadow-[0_12px_24px_rgba(0,0,0,0.75)] border border-white/20 group-hover:border-[var(--accent-pink)] group-hover:-translate-y-1 transition-all duration-200">
                                    {item.cover ? (
                                      <img
                                        src={item.cover}
                                        alt={`Portada de ${item.title}`}
                                        referrerPolicy="no-referrer"
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      <div
                                        className="w-full h-full flex flex-col items-center justify-center p-3 text-center relative"
                                        style={{
                                          background: `linear-gradient(155deg, ${item.bookColor} 0%, ${item.bookColor}dd 100%)`
                                        }}
                                      >
                                        <div
                                          className="absolute inset-2 rounded border pointer-events-none opacity-35"
                                          style={{ borderColor: textInk }}
                                        />
                                        <span className="text-lg mb-1 opacity-85" style={{ color: textInk }}>
                                          {item.linkedBook ? normalizeBookEmoji(item.linkedBook.emoji) : '✦'}
                                        </span>
                                        <p
                                          className="font-reborn font-bold text-xs line-clamp-3 leading-snug px-1"
                                          style={{ color: textInk }}
                                        >
                                          {item.title}
                                        </p>
                                        {item.author && (
                                          <p
                                            className="text-[10px] mt-1.5 line-clamp-1 px-1"
                                            style={{ color: subInk }}
                                          >
                                            {item.author}
                                          </p>
                                        )}
                                      </div>
                                    )}

                                    {/* Subtle Spine Shade */}
                                    <div className="absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/45 to-transparent pointer-events-none" />

                                    {/* Rating / Mood corner indicator */}
                                    {(item.bestRating > 0 || moodInfo) && (
                                      <div className="absolute bottom-1.5 left-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-black/80 backdrop-blur-sm border border-white/15 flex items-center justify-between text-[10px] font-bold text-white tabular-nums">
                                        <span>{moodInfo ? moodInfo.emoji : '📔'}</span>
                                        {item.bestRating > 0 && (
                                          <span className="text-amber-300">★ {item.bestRating}</span>
                                        )}
                                      </div>
                                    )}
                                  </div>

                                  <span className="mt-2 text-xs font-bold text-white line-clamp-1 max-w-[140px]">
                                    {item.title}
                                  </span>
                                  <span className="text-[10px] text-white/75 line-clamp-1 max-w-[140px] tabular-nums">
                                    {item.entriesCount > 1
                                      ? `${item.entriesCount} entradas`
                                      : item.author || formatDisplayDate(item.latestEntry.date)}
                                  </span>
                                </button>
                              );
                            })}

                            {/* Dashed Empty Slots (Manual Name & Color / Web / Local) */}
                            {Array.from({ length: emptySlotsCount }).map((_, emptyIdx) => (
                              <button
                                key={`empty-${emptyIdx}`}
                                type="button"
                                onClick={() => openNewComposer({ categoryId: activeCategory.id })}
                                className="group flex flex-col items-center text-center focus:outline-none cursor-pointer"
                              >
                                <div
                                  className="w-full max-w-[140px] aspect-[2/3] rounded-r-xl rounded-l-sm border-2 border-dashed flex flex-col items-center justify-center p-3 gap-2 transition bg-black/25 group-hover:bg-black/45"
                                  style={{ borderColor: `${activeCategory.accentHex}55` }}
                                >
                                  <div
                                    className="w-9 h-9 rounded-full flex items-center justify-center border transition group-hover:scale-110"
                                    style={{
                                      borderColor: `${activeCategory.accentHex}70`,
                                      color: activeCategory.accentHex
                                    }}
                                  >
                                    <Plus className="w-4 h-4" />
                                  </div>
                                  <span className="text-[11px] font-semibold text-white/90 leading-snug">
                                    Añadir libro
                                  </span>
                                  <span className="text-[10px] text-white/65 leading-tight">
                                    Nombre y color
                                  </span>
                                </div>
                              </button>
                            ))}
                          </div>
                        )}

                        {/* Wood / Gothic Shelf Plank */}
                        <div
                          className="h-3.5 rounded-sm border-t border-b shadow-[0_8px_18px_rgba(0,0,0,0.75)]"
                          style={{
                            background: `linear-gradient(180deg, ${activeCategory.accentHex}44 0%, rgba(12,8,14,0.92) 70%)`,
                            borderTopColor: `${activeCategory.accentHex}88`,
                            borderBottomColor: 'rgba(0,0,0,0.9)'
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            /* TAB 2: TIMELINE DE NOTAS Y RESEÑAS EN LA CATEGORÍA */
            <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-5 items-start">
              <aside className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-4 space-y-3 shadow-lg">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-[var(--text-main)] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[var(--accent-pink)] shrink-0" />
                    <span>Ideas para escribir</span>
                  </h2>
                  <span className="text-[11px] text-[var(--text-muted)]">Toca una</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-col gap-2">
                  {WRITING_PROMPTS.map((promptText) => (
                    <button
                      key={promptText}
                      type="button"
                      onClick={() =>
                        openNewComposer({ categoryId: activeCategory.id, prompt: promptText })
                      }
                      className="min-h-[44px] w-full text-left px-3 py-2.5 rounded-xl bg-black/35 hover:bg-white/10 border border-[var(--border-color)] hover:border-[var(--accent-pink)]/60 text-xs text-[var(--text-main)] leading-snug transition cursor-pointer flex items-start gap-2"
                    >
                      <Feather className="w-3.5 h-3.5 text-[var(--accent-pink)] shrink-0 mt-0.5" />
                      <span>{promptText}</span>
                    </button>
                  ))}
                </div>
              </aside>

              <section className="flex flex-col gap-4 min-w-0">
                {/* Search & Mood Filters */}
                <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-3 sm:p-4 space-y-3 shadow-lg">
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2">
                    <div className="relative min-w-0">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--accent-pink)]/75 pointer-events-none" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Buscar en este journal..."
                        className="w-full min-h-[44px] bg-black/45 border border-[var(--border-color)] rounded-xl pl-9 pr-8 py-2 text-xs sm:text-sm text-[var(--text-main)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-pink)] transition"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          aria-label="Limpiar búsqueda"
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[var(--text-muted)] hover:text-white cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                      aria-label="Ordenar entradas"
                      className="min-h-[44px] bg-black/45 border border-[var(--border-color)] rounded-xl px-3 py-2 text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--accent-pink)]"
                    >
                      <option value="newest">Más recientes</option>
                      <option value="oldest">Más antiguas</option>
                      <option value="highest-rated">Mejor valoración</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setMoodFilter('all')}
                      className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                        moodFilter === 'all'
                          ? 'bg-[var(--accent-pink)]/20 text-[var(--accent-pink)] border-[var(--accent-pink)]/60'
                          : 'bg-black/30 text-[var(--text-muted)] border-[var(--border-color)] hover:text-white'
                      }`}
                    >
                      Todos
                    </button>
                    {MOOD_OPTIONS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMoodFilter((prev) => (prev === m.id ? 'all' : m.id))}
                        className={`min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold border transition flex items-center gap-1.5 cursor-pointer ${
                          moodFilter === m.id
                            ? 'bg-[var(--accent-pink)]/20 text-[var(--accent-pink)] border-[var(--accent-pink)]/60'
                            : 'bg-black/30 text-[var(--text-muted)] border-[var(--border-color)] hover:text-white'
                        }`}
                      >
                        <span>{m.emoji}</span>
                        <span>{m.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {activeCategoryEntries.length === 0 ? (
                  <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-8 text-center space-y-4">
                    <p className="text-sm font-semibold text-[var(--text-main)]">
                      Aún no hay entradas escritas en {activeCategory.name}.
                    </p>
                    <button
                      type="button"
                      onClick={() => openNewComposer({ categoryId: activeCategory.id })}
                      className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--accent-pink)] text-black font-bold text-xs sm:text-sm hover:opacity-90 transition inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Escribir primera nota</span>
                    </button>
                  </div>
                ) : filteredCategoryEntries.length === 0 ? (
                  <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-8 text-center space-y-3">
                    <p className="text-sm text-[var(--text-main)]">
                      Ninguna entrada coincide con tu filtro actual.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setMoodFilter('all');
                      }}
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-black/40 border border-[var(--border-color)] text-xs font-semibold text-[var(--text-main)] cursor-pointer"
                    >
                      Limpiar filtros
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {groupedEntries.map((group) => (
                      <div key={group.monthKey} className="space-y-3">
                        <div className="flex items-center justify-between px-1">
                          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--accent-purple)] flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[var(--accent-pink)]" />
                            <span>{group.label}</span>
                          </h2>
                          <span className="text-xs text-[var(--text-muted)] tabular-nums">
                            {group.items.length} {group.items.length === 1 ? 'nota' : 'notas'}
                          </span>
                        </div>

                        <div className="space-y-3">
                          {group.items.map((entry) => {
                            const linkedBook = entry.bookId ? bookMap.get(entry.bookId) : undefined;
                            const coverImg = resolveEntryCover(entry);
                            const moodInfo = entry.mood ? moodMap.get(entry.mood) : undefined;
                            const bookDisplayTitle = linkedBook?.title || entry.bookTitle;

                            const metaParts: string[] = [formatDisplayDate(entry.date)];
                            if (bookDisplayTitle) metaParts.push(bookDisplayTitle);
                            if (moodInfo) metaParts.push(`${moodInfo.emoji} ${moodInfo.label}`);
                            if (entry.pagesRead) metaParts.push(`${entry.pagesRead} págs.`);
                            if (entry.rating) metaParts.push(`★ ${entry.rating}/5`);

                            return (
                              <article
                                key={entry.id}
                                className="bg-[var(--card-bg)] border border-[var(--border-color)] hover:border-[var(--accent-pink)]/50 rounded-2xl p-4 sm:p-5 shadow-md transition space-y-3"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="flex items-start gap-3 min-w-0 flex-1">
                                    {(coverImg || linkedBook || bookDisplayTitle) && (
                                      <button
                                        type="button"
                                        disabled={!linkedBook || !onOpenBook}
                                        onClick={() => linkedBook && onOpenBook?.(linkedBook)}
                                        className="book-cover-artwork w-11 h-16 rounded-lg overflow-hidden shrink-0 border border-white/15 bg-black/50 flex items-center justify-center shadow disabled:cursor-default cursor-pointer"
                                      >
                                        {coverImg ? (
                                          <img
                                            src={coverImg}
                                            alt={bookDisplayTitle || 'Portada'}
                                            referrerPolicy="no-referrer"
                                            className="w-full h-full object-cover"
                                          />
                                        ) : linkedBook ? (
                                          <div
                                            className="w-full h-full flex items-center justify-center text-lg"
                                            style={{ background: resolveCoverGradient(linkedBook.coverGradient) }}
                                          >
                                            <span>{normalizeBookEmoji(linkedBook.emoji)}</span>
                                          </div>
                                        ) : (
                                          <div
                                            className="w-full h-full flex items-center justify-center p-1 text-center"
                                            style={{
                                              backgroundColor: sanitizeHexColor(entry.bookColor, activeCategory.bgFromHex),
                                              color: isLightHex(sanitizeHexColor(entry.bookColor, activeCategory.bgFromHex))
                                                ? '#1c1218'
                                                : '#ffffff'
                                            }}
                                          >
                                            <span className="text-[9px] font-bold leading-tight line-clamp-3">
                                              {bookDisplayTitle}
                                            </span>
                                          </div>
                                        )}
                                      </button>
                                    )}

                                    <div className="min-w-0 flex-1">
                                      <h3 className="text-base sm:text-lg font-bold text-[var(--text-main)] leading-snug break-words">
                                        {entry.title}
                                      </h3>
                                      <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed tabular-nums break-words">
                                        {metaParts.join(' · ')}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => openEditComposer(entry)}
                                      aria-label={`Editar ${entry.title}`}
                                      className="min-h-[40px] min-w-[40px] rounded-xl bg-black/30 hover:bg-white/10 border border-[var(--border-color)] text-[var(--text-muted)] hover:text-white flex items-center justify-center transition cursor-pointer"
                                    >
                                      <Edit3 className="w-4 h-4" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEntryToDelete(entry)}
                                      aria-label={`Eliminar ${entry.title}`}
                                      className="min-h-[40px] min-w-[40px] rounded-xl bg-black/30 hover:bg-red-500/20 border border-[var(--border-color)] hover:border-red-400/50 text-[var(--text-muted)] hover:text-red-300 flex items-center justify-center transition cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>

                                {entry.prompt && (
                                  <p className="text-xs text-[var(--accent-pink)] font-medium flex items-center gap-1.5">
                                    <Feather className="w-3.5 h-3.5 shrink-0" />
                                    <span>{entry.prompt}</span>
                                  </p>
                                )}

                                {entry.content && (
                                  <p className="text-sm text-[var(--text-main)]/95 leading-relaxed whitespace-pre-line font-sans break-words">
                                    {entry.content}
                                  </p>
                                )}

                                {entry.favoriteQuote && (
                                  <blockquote className="rounded-xl bg-black/30 border border-[var(--border-color)] p-3 text-xs sm:text-sm italic text-[var(--text-main)]/90 flex items-start gap-2">
                                    <QuoteIcon className="w-4 h-4 text-[var(--accent-pink)] shrink-0 mt-0.5" />
                                    <span className="leading-relaxed break-words">"{entry.favoriteQuote}"</span>
                                  </blockquote>
                                )}
                              </article>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </>
      )}

      {/* =====================================================================
          COMPOSER MODAL (CON BUSCADOR BIBLIOTECA / WEB / ARCHIVO LOCAL + PORTADA)
         ===================================================================== */}
      {isComposerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md overflow-y-auto p-3 sm:p-6 flex items-start sm:items-center justify-center"
          onClick={() => setIsComposerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="journal-composer-title"
        >
          <div
            className="w-full max-w-2xl bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden my-auto modal-animate"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-white/10 bg-black/30">
              <h2
                id="journal-composer-title"
                className="text-base sm:text-lg font-bold text-[var(--accent-pink)] flex items-center gap-2"
              >
                <NotebookPen className="w-5 h-5 shrink-0" />
                <span>{editingEntry ? 'Editar entrada del journal' : 'Añadir libro o nota al journal'}</span>
              </h2>
              <button
                type="button"
                onClick={() => setIsComposerOpen(false)}
                aria-label="Cerrar"
                className="min-h-[44px] min-w-[44px] rounded-xl bg-white/5 hover:bg-white/15 text-[var(--text-muted)] hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleComposerSubmit} className="p-4 sm:p-6 space-y-4">
              {/* Category + Date */}
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_170px] gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                    Categoría del Journal
                  </label>
                  <select
                    value={formCategoryId}
                    onChange={(e) => setFormCategoryId(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-black/50 border border-[var(--border-color)] text-xs sm:text-sm text-[var(--text-main)] focus:outline-none focus:border-[var(--accent-pink)]"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                    Fecha
                  </label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-black/50 border border-[var(--border-color)] text-xs sm:text-sm text-[var(--text-main)] focus:outline-none focus:border-[var(--accent-pink)]"
                  />
                </div>
              </div>

              {/* Book & Cover Lookup Block (Manual Nombre & Color | Biblioteca | Web | Archivo Local) */}
              <div className="rounded-2xl bg-black/30 border border-[var(--border-color)] p-3.5 space-y-3">
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-bold text-[var(--text-main)]">
                    Libro, Color o Portada
                  </span>
                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 w-full">
                    <button
                      type="button"
                      onClick={() => setBookSourceTab('manual')}
                      className={`min-h-[38px] px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition flex items-center justify-center gap-1.5 cursor-pointer text-center ${
                        bookSourceTab === 'manual'
                          ? 'bg-[var(--accent-pink)] text-black border-[var(--accent-pink)]'
                          : 'bg-black/40 text-[var(--text-muted)] border-[var(--border-color)] hover:text-white'
                      }`}
                    >
                      <Palette className="w-3.5 h-3.5 shrink-0" />
                      <span>Manual (Color)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setBookSourceTab('library')}
                      className={`min-h-[38px] px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition flex items-center justify-center gap-1.5 cursor-pointer text-center ${
                        bookSourceTab === 'library'
                          ? 'bg-[var(--accent-pink)] text-black border-[var(--accent-pink)]'
                          : 'bg-black/40 text-[var(--text-muted)] border-[var(--border-color)] hover:text-white'
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5 shrink-0" />
                      <span>Mi Biblioteca</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setBookSourceTab('web')}
                      className={`min-h-[38px] px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition flex items-center justify-center gap-1.5 cursor-pointer text-center ${
                        bookSourceTab === 'web'
                          ? 'bg-[var(--accent-pink)] text-black border-[var(--accent-pink)]'
                          : 'bg-black/40 text-[var(--text-muted)] border-[var(--border-color)] hover:text-white'
                      }`}
                    >
                      <Globe className="w-3.5 h-3.5 shrink-0" />
                      <span>Buscar en la Web</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setBookSourceTab('local')}
                      className={`min-h-[38px] px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition flex items-center justify-center gap-1.5 cursor-pointer text-center ${
                        bookSourceTab === 'local'
                          ? 'bg-[var(--accent-pink)] text-black border-[var(--accent-pink)]'
                          : 'bg-black/40 text-[var(--text-muted)] border-[var(--border-color)] hover:text-white'
                      }`}
                    >
                      <FolderOpen className="w-3.5 h-3.5 shrink-0" />
                      <span>Archivo Local</span>
                    </button>
                  </div>
                </div>

                {/* Source Tab 0: Manual Book Name + Book Color Picker */}
                {bookSourceTab === 'manual' && (
                  <p className="text-xs text-[var(--text-muted)] leading-snug">
                    Escribe el nombre del libro y elige el color de su lomo y portada debajo. También puedes añadir una imagen si quieres.
                  </p>
                )}

                {/* Source Tab 1: My Library */}
                {bookSourceTab === 'library' && (
                  <div className="space-y-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--accent-pink)]/80 pointer-events-none" />
                      <input
                        type="text"
                        value={libraryFilter}
                        onChange={(e) => setLibraryFilter(e.target.value)}
                        placeholder="Filtrar tus libros importados..."
                        className="w-full h-9 pl-8 pr-3 rounded-xl bg-black/50 border border-[var(--border-color)] text-xs text-[var(--text-main)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-pink)]"
                      />
                    </div>
                    <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                      {filteredLibraryBooks.map((b) => {
                        const cov = sanitizeImageUrl(b.coverImage);
                        const isPicked = formBookId === b.id;
                        return (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => handleSelectLibraryBook(b)}
                            className={`w-full flex items-center gap-2.5 p-2 rounded-xl border text-left transition cursor-pointer ${
                              isPicked
                                ? 'bg-[var(--accent-pink)]/15 border-[var(--accent-pink)]'
                                : 'bg-black/35 border-white/10 hover:border-[var(--accent-pink)]/50'
                            }`}
                          >
                            <div className="w-8 h-11 rounded overflow-hidden shrink-0 bg-black/60 border border-white/15 flex items-center justify-center">
                              {cov ? (
                                <img src={cov} alt={b.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                              ) : (
                                <span className="text-sm">{normalizeBookEmoji(b.emoji)}</span>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-[var(--text-main)] truncate">{b.title}</p>
                              <p className="text-[11px] text-[var(--text-muted)] truncate">{b.author}</p>
                            </div>
                          </button>
                        );
                      })}
                      {filteredLibraryBooks.length === 0 && (
                        <p className="text-xs text-[var(--text-muted)] py-2 text-center">
                          No se encontró en tu biblioteca. Prueba "Buscar en la Web" o "Archivo Local".
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Source Tab 2: Web Catalog Search */}
                {bookSourceTab === 'web' && (
                  <div className="space-y-2.5">
                    <div className="flex gap-2">
                      <div className="relative flex-1 min-w-0">
                        <Globe className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--accent-pink)] pointer-events-none" />
                        <input
                          type="text"
                          value={webSearchQuery}
                          onChange={(e) => setWebSearchQuery(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              void handleRunWebSearch();
                            }
                          }}
                          placeholder="Título o autor para buscar en la web..."
                          className="w-full min-h-[40px] pl-8 pr-3 rounded-xl bg-black/50 border border-[var(--border-color)] text-xs text-[var(--text-main)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-pink)]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleRunWebSearch()}
                        disabled={isSearchingWeb || webSearchQuery.trim().length < 2}
                        className="min-h-[40px] px-3.5 rounded-xl bg-[var(--accent-pink)] text-black text-xs font-bold hover:opacity-90 transition disabled:opacity-50 shrink-0 cursor-pointer"
                      >
                        {isSearchingWeb ? 'Buscando...' : 'Buscar'}
                      </button>
                    </div>

                    {isSearchingWeb ? (
                      <div className="py-4 flex items-center justify-center gap-2 text-xs text-[var(--text-muted)]">
                        <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-pink)]" />
                        <span>Buscando portadas en Apple Books, Google Books y Open Library...</span>
                      </div>
                    ) : webError && webResults.length === 0 ? (
                      <p className="text-xs text-amber-300">
                        Sin conexión o los catálogos no respondieron. Intenta de nuevo o usa Archivo Local.
                      </p>
                    ) : webSearchedOnce && webResults.length === 0 ? (
                      <p className="text-xs text-[var(--text-muted)]">
                        No hubo coincidencias para "{webSearchQuery}". Prueba solo el título principal.
                      </p>
                    ) : (
                      <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                        {webResults.map((cand) => {
                          const cov = sanitizeImageUrl(cand.coverImage);
                          return (
                            <button
                              key={cand.id}
                              type="button"
                              onClick={() => handleSelectWebCandidate(cand)}
                              className="w-full flex items-center gap-2.5 p-2 rounded-xl bg-black/40 border border-white/10 hover:border-[var(--accent-pink)] text-left transition cursor-pointer"
                            >
                              <div className="w-9 h-13 rounded overflow-hidden shrink-0 bg-black/60 border border-white/15 flex items-center justify-center">
                                {cov ? (
                                  <img src={cov} alt={cand.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                                ) : (
                                  <span className="text-sm">📘</span>
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold text-[var(--text-main)] truncate">{cand.title}</p>
                                <p className="text-[11px] text-[var(--accent-pink)] truncate">
                                  {cand.author}
                                  {cand.publishedYear ? ` · ${cand.publishedYear}` : ''}
                                </p>
                              </div>
                              <span className="text-[10px] font-bold text-[var(--accent-pink)] shrink-0">
                                Elegir
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Source Tab 3: Local File Picker */}
                {bookSourceTab === 'local' && (
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => localBookFileInputRef.current?.click()}
                      disabled={isParsingLocalFile}
                      className="w-full min-h-[56px] px-4 py-3 rounded-xl border border-dashed border-[var(--accent-pink)]/60 bg-black/40 hover:bg-black/60 text-xs font-semibold text-[var(--text-main)] flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
                    >
                      {isParsingLocalFile ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-pink)]" />
                          <span>Leyendo portada y datos del archivo...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 text-[var(--accent-pink)]" />
                          <span>Elegir archivo local (.epub, .pdf, .txt, .md)</span>
                        </>
                      )}
                    </button>
                    {localFileStatus && (
                      <p className="text-xs text-emerald-300 leading-snug">{localFileStatus}</p>
                    )}
                  </div>
                )}

                {/* Selected Book + Color Swatches + Cover Preview */}
                <div className="flex items-start gap-3 pt-2 border-t border-white/10">
                  <div
                    className="w-14 h-21 rounded-lg overflow-hidden shrink-0 border border-white/20 flex flex-col items-center justify-center relative p-1 text-center"
                    style={
                      !sanitizeImageUrl(formBookCover)
                        ? {
                            backgroundColor: sanitizeHexColor(formBookColor, '#7f1d3a'),
                            color: isLightHex(sanitizeHexColor(formBookColor, '#7f1d3a'))
                              ? '#1d1218'
                              : '#ffffff'
                          }
                        : undefined
                    }
                  >
                    {sanitizeImageUrl(formBookCover) ? (
                      <img
                        src={sanitizeImageUrl(formBookCover)!}
                        alt="Portada seleccionada"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : formBookTitle.trim() ? (
                      <span className="text-[9px] font-bold leading-tight line-clamp-4">
                        {formBookTitle.trim()}
                      </span>
                    ) : (
                      <BookOpen className="w-5 h-5 opacity-80" />
                    )}
                    <div className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-r from-black/35 to-transparent pointer-events-none" />
                  </div>

                  <div className="flex-1 min-w-0 space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={formBookTitle}
                        onChange={(e) => {
                          setFormBookTitle(e.target.value);
                          if (formBookId) setFormBookId('');
                        }}
                        placeholder="Nombre del libro..."
                        className="w-full h-9 px-2.5 rounded-lg bg-black/50 border border-[var(--border-color)] text-xs text-[var(--text-main)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-pink)]"
                      />
                      <input
                        type="text"
                        value={formBookAuthor}
                        onChange={(e) => setFormBookAuthor(e.target.value)}
                        placeholder="Autor / Autora (opcional)..."
                        className="w-full h-9 px-2.5 rounded-lg bg-black/50 border border-[var(--border-color)] text-xs text-[var(--text-main)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-pink)]"
                      />
                    </div>

                    {/* Color del libro (paleta rápida + selector libre) */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                          Color del libro
                        </span>
                        <label className="text-[11px] text-[var(--accent-pink)] font-semibold flex items-center gap-1.5 cursor-pointer">
                          <span>Personalizar</span>
                          <input
                            type="color"
                            value={sanitizeHexColor(formBookColor, '#7f1d3a')}
                            onChange={(e) => setFormBookColor(e.target.value)}
                            aria-label="Elegir color personalizado del libro"
                            className="w-6 h-5 rounded border border-white/25 bg-transparent cursor-pointer p-0"
                          />
                        </label>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {BOOK_COLOR_SWATCHES.map((swatch) => {
                          const isSelected = sanitizeHexColor(formBookColor) === swatch.hex;
                          return (
                            <button
                              key={swatch.hex}
                              type="button"
                              onClick={() => setFormBookColor(swatch.hex)}
                              title={swatch.name}
                              aria-label={`Color ${swatch.name}`}
                              style={{ backgroundColor: swatch.hex }}
                              className={`w-6 h-6 rounded-md border transition cursor-pointer ${
                                isSelected
                                  ? 'ring-2 ring-[var(--accent-pink)] border-white scale-110'
                                  : 'border-white/25 hover:scale-105'
                              }`}
                            />
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => bookCoverUploadRef.current?.click()}
                        className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-[var(--text-main)] flex items-center gap-1 transition cursor-pointer"
                      >
                        <ImageIcon className="w-3 h-3 text-[var(--accent-pink)]" />
                        <span>{formBookCover ? 'Cambiar portada' : 'Subir portada (opcional)'}</span>
                      </button>
                      {formBookCover && (
                        <button
                          type="button"
                          onClick={() => setFormBookCover('')}
                          className="px-2 py-1 rounded-lg text-[11px] text-[var(--accent-pink)] hover:underline cursor-pointer"
                        >
                          Usar solo color
                        </button>
                      )}
                      {(formBookTitle || formBookCover) && (
                        <button
                          type="button"
                          onClick={() => {
                            setFormBookId('');
                            setFormBookTitle('');
                            setFormBookAuthor('');
                            setFormBookCover('');
                          }}
                          className="px-2 py-1 rounded-lg text-[11px] text-[var(--text-muted)] hover:text-white cursor-pointer"
                        >
                          Quitar libro
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Entry Title */}
              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                  Título de la entrada
                </label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Ej: Capítulo 12 y ese giro inesperado..."
                  className="w-full min-h-[44px] px-3 rounded-xl bg-black/50 border border-[var(--border-color)] text-sm text-[var(--text-main)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-pink)]"
                />
              </div>

              {/* Mood Selector */}
              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                  ¿Cómo te hizo sentir la lectura?
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {MOOD_OPTIONS.map((m) => {
                    const active = formMood === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setFormMood((prev) => (prev === m.id ? undefined : m.id))}
                        className={`min-h-[44px] px-2 py-1.5 rounded-xl text-xs font-semibold border transition flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                          active
                            ? 'bg-[var(--accent-pink)]/20 border-[var(--accent-pink)] text-[var(--accent-pink)]'
                            : 'bg-black/35 border-[var(--border-color)] text-[var(--text-muted)] hover:text-white'
                        }`}
                      >
                        <span className="text-base leading-none">{m.emoji}</span>
                        <span className="text-[11px] truncate max-w-full">{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Rating + Pages */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                    Valoración (opcional)
                  </label>
                  <div className="flex items-center gap-1 min-h-[44px] px-3 rounded-xl bg-black/40 border border-[var(--border-color)]">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFormRating((prev) => (prev === star ? 0 : star))}
                        aria-label={`${star} estrellas`}
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg hover:bg-white/10 transition cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= formRating
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-[var(--text-muted)]/50'
                          }`}
                        />
                      </button>
                    ))}
                    {formRating > 0 && (
                      <span className="ml-auto text-xs font-bold text-amber-300 tabular-nums">
                        {formRating}/5
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                    Páginas leídas hoy (opcional)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20000}
                    value={formPagesRead}
                    onChange={(e) => setFormPagesRead(e.target.value)}
                    placeholder="Ej: 45"
                    className="w-full min-h-[44px] px-3 rounded-xl bg-black/50 border border-[var(--border-color)] text-sm text-[var(--text-main)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-pink)]"
                  />
                </div>
              </div>

              {/* Guided Prompt Starter */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-[var(--text-muted)]">
                    Pregunta guía (opcional)
                  </label>
                  {formPrompt && (
                    <button
                      type="button"
                      onClick={() => setFormPrompt('')}
                      className="text-[11px] text-[var(--accent-pink)] hover:underline cursor-pointer"
                    >
                      Quitar pregunta
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {WRITING_PROMPTS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setFormPrompt(p)}
                      className={`min-h-[36px] px-2.5 py-1.5 rounded-xl text-[11px] font-medium border transition text-left leading-snug cursor-pointer ${
                        formPrompt === p
                          ? 'bg-[var(--accent-pink)]/20 border-[var(--accent-pink)] text-[var(--accent-pink)]'
                          : 'bg-black/30 border-[var(--border-color)] text-[var(--text-muted)] hover:text-white'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                  Tus pensamientos y reseña
                </label>
                <textarea
                  rows={4}
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  placeholder="Escribe aquí lo que sentiste, tus teorías, personajes favoritos..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-[var(--border-color)] text-sm text-[var(--text-main)] placeholder-[var(--text-muted)] leading-relaxed focus:outline-none focus:border-[var(--accent-pink)]"
                />
              </div>

              {/* Quote */}
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-[var(--text-muted)]">
                    Cita favorita (opcional)
                  </label>
                  {matchingSavedQuotes.length > 0 && (
                    <select
                      value=""
                      onChange={(e) => {
                        if (e.target.value) setFormQuote(e.target.value);
                      }}
                      className="max-w-full sm:max-w-[200px] px-2 py-1 rounded-lg bg-black/40 border border-[var(--border-color)] text-[11px] text-[var(--accent-pink)] focus:outline-none"
                    >
                      <option value="">Insertar cita del Baúl...</option>
                      {matchingSavedQuotes.map((q) => (
                        <option key={q.id} value={q.text}>
                          "{q.text.slice(0, 40)}{q.text.length > 40 ? '...' : ''}"
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <textarea
                  rows={2}
                  value={formQuote}
                  onChange={(e) => setFormQuote(e.target.value)}
                  placeholder="Una línea que quieras recordar..."
                  className="w-full px-3.5 py-2 rounded-xl bg-black/50 border border-[var(--border-color)] text-xs sm:text-sm italic text-[var(--text-main)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-pink)]"
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsComposerOpen(false)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs sm:text-sm font-semibold text-[var(--text-main)] transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!formContent.trim() && !formTitle.trim() && !formBookTitle.trim()}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-[var(--accent-pink)] text-black font-bold text-xs sm:text-sm hover:opacity-90 transition shadow-md active:scale-95 disabled:opacity-45 cursor-pointer"
                >
                  {editingEntry ? 'Guardar cambios' : 'Guardar en el journal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          NEW CATEGORY MODAL (PORTADA + PALETA)
         ===================================================================== */}
      {isNewCategoryOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md p-4 flex items-center justify-center overflow-y-auto"
          onClick={() => setIsNewCategoryOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 modal-animate"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-bold text-[var(--accent-pink)]">
                Nueva categoría de Journal
              </h2>
              <button
                type="button"
                onClick={() => setIsNewCategoryOpen(false)}
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCategorySubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                  Nombre de la categoría
                </label>
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Ej: Romantasy, Manga, Clásicos..."
                  required
                  className="w-full min-h-[44px] px-3 rounded-xl bg-black/50 border border-[var(--border-color)] text-sm text-[var(--text-main)] focus:outline-none focus:border-[var(--accent-pink)]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                  Subtítulo (opcional)
                </label>
                <input
                  type="text"
                  value={newCatSubtitle}
                  onChange={(e) => setNewCatSubtitle(e.target.value)}
                  placeholder="Ej: Coronas, espadas y noches mágicas"
                  className="w-full min-h-[44px] px-3 rounded-xl bg-black/50 border border-[var(--border-color)] text-sm text-[var(--text-main)] focus:outline-none focus:border-[var(--accent-pink)]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                  Estilo de portada
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {CUSTOM_CATEGORY_PALETTES.map((p, idx) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setNewCatPaletteIdx(idx)}
                      className={`min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                        newCatPaletteIdx === idx
                          ? 'border-[var(--accent-pink)] text-white'
                          : 'border-[var(--border-color)] text-[var(--text-muted)]'
                      }`}
                      style={{ backgroundColor: p.bgFromHex }}
                    >
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.accentHex }} />
                      <span>{p.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <label className="min-h-[40px] px-3 py-2 rounded-xl bg-black/40 border border-[var(--border-color)] hover:border-[var(--accent-pink)] text-xs font-semibold text-[var(--text-main)] flex items-center gap-1.5 cursor-pointer">
                  <ImageIcon className="w-3.5 h-3.5 text-[var(--accent-pink)]" />
                  <span>{newCatCustomCover ? 'Portada lista ✓' : 'Subir portada propia'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      if (!f) return;
                      const c = await readImageFileAsCompressedCover(f, 540);
                      if (c) setNewCatCustomCover(c);
                    }}
                  />
                </label>

                {newCatCustomCover && (
                  <button
                    type="button"
                    onClick={() => setNewCatCustomCover('')}
                    className="text-xs text-[var(--text-muted)] hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Usar diseño</span>
                  </button>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsNewCategoryOpen(false)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold text-[var(--text-main)] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!newCatName.trim()}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-[var(--accent-pink)] text-black text-xs font-bold disabled:opacity-45 cursor-pointer"
                >
                  Crear libreta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Entry Confirmation Modal */}
      {entryToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm modal-animate"
          onClick={() => setEntryToDelete(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-[var(--card-bg)] border border-red-500/50 rounded-2xl p-6 max-w-sm w-full shadow-2xl text-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-full bg-red-500/15 border border-red-500/40 text-red-400 flex items-center justify-center mx-auto">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--text-main)]">
                ¿Eliminar esta entrada del journal?
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-1.5 leading-relaxed">
                Se borrará "{entryToDelete.title}" de forma permanente.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setEntryToDelete(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-[var(--text-main)] transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteEntry(entryToDelete.id);
                  setEntryToDelete(null);
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white transition shadow-lg cursor-pointer"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Custom Category Confirmation Modal */}
      {categoryToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm modal-animate"
          onClick={() => setCategoryToDelete(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-[var(--card-bg)] border border-red-500/50 rounded-2xl p-6 max-w-sm w-full shadow-2xl text-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h3 className="text-base font-bold text-[var(--text-main)]">
                ¿Eliminar categoría "{categoryToDelete.name}"?
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-1.5 leading-relaxed">
                Las entradas que contenía se conservarán en "Lecturas Generales".
              </p>
            </div>
            <div className="flex items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setCategoryToDelete(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-[var(--text-main)] transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteCategory(categoryToDelete.id);
                  setCategoryToDelete(null);
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white transition shadow-lg cursor-pointer"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

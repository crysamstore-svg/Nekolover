import React, { useState, useEffect, useCallback, useRef, lazy, Suspense } from 'react';
import { Trash2, FolderSync, Loader2, UploadCloud, X, Crown } from 'lucide-react';
import { Book, Quote, PageSticker, Bookmark, BookmarkStyleId, SavedBookmarkDesign, ThemeId, ReadingStatsData, TextHighlight, ReaderModeId, ShelfStyle, ShelfViewMode, ShelfBackgroundConfig, ShelfDecorConfig, ShelfDecorTheme, BookCollection, PageNote, FolderOrganizeMode, JournalEntry, JournalMoodId, JournalCategory, JournalCategoryMotif, WishlistItem, WishlistPriority, WishlistFormat, VipFeatureReason, KidsModeConfig } from './types';
import { 
  DEFAULT_BOOKS, 
  DEFAULT_QUOTES, 
  DEFAULT_STICKERS 
} from './data/defaultBooks';
import { DEFAULT_JOURNAL_CATEGORIES, mergeJournalCategories } from './data/journalCategories';
import { Header } from './components/Header';
import { Bookshelf } from './components/Bookshelf';
import { NewYear2027Modal, NEW_YEAR_2027_GREETING_STORAGE_KEY } from './components/NewYear2027Modal';
import { KidsModeModal } from './components/KidsModeModal';
import { ThemeModal } from './components/ThemeModal';
import { FontModal } from './components/FontModal';
import { AddQuoteModal } from './components/AddQuoteModal';
import { musicPlayer } from './utils/musicManager';
import { vipManager } from './utils/vipManager';
import { VipOpenPromoBanner } from './components/VipOpenPromoBanner';
import { BookmarksDrawer } from './components/BookmarksDrawer';
import type { HeaderButtonsConfig } from './components/SettingsView';
import { DEFAULT_SHELF_BG } from './components/ShelfBackgroundModal';
import {
  DEFAULT_SHELF_DECOR,
  MATURE_DECOR_PROP_IDS,
  getPresetConfigForUser,
  isValidShelfBookend,
  normalizeShelfDecorPropId,
} from './data/shelfDecorCatalog';
import { isKidsShelfStyle, isKidsThemeId, loadKidsModeConfig, saveKidsModeConfig } from './utils/kidsMode';
import type { LegalTab } from './components/LegalModal';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import {
  saveFileToDB,
  deleteFileFromDB,
  saveBooksToDB,
  getBooksFromDB,
  getFileFromDB,
  saveLinkedFolderHandle,
  getLinkedFolderHandle,
  clearLinkedFolderHandle,
  saveShelfBackgroundImage,
  loadShelfBackgroundImage,
  getSmartEmojiForTitle,
  getRandomGothicGradient
} from './utils/db';
import { soundscape } from './utils/audio';
import { loadReadingStats, saveReadingStats, logReadingSession } from './utils/stats';
import {
  autoEnrichBookFromNetwork,
  compressCoverImage,
  extractMetadataFromBookFile,
  extractTxtDescription,
  isGenericAuthor
} from './utils/bookMetadata';
import {
  extractFolderHierarchy,
  inferSeriesFromTitleOrFilename,
  organizeBooksByMode
} from './utils/bookOrganizer';
import { OfflineIndicator } from './components/PWAInstallButton';
import { safeJsonParse, sanitizeEpubHtml, sanitizeFontFamily, sanitizeImageUrl } from './utils/sanitizeHtml';

const Reader = lazy(() => import('./components/Reader').then((m) => ({ default: m.Reader })));
const QuotesVault = lazy(() => import('./components/QuotesVault').then((m) => ({ default: m.QuotesVault })));
const StatsPanel = lazy(() => import('./components/StatsPanel').then((m) => ({ default: m.StatsPanel })));
const MusicShelfModal = lazy(() => import('./components/MusicShelfModal').then((m) => ({ default: m.MusicShelfModal })));
const VipSubscriptionModal = lazy(() => import('./components/VipSubscriptionModal').then((m) => ({ default: m.VipSubscriptionModal })));
const VipClubPage = lazy(() => import('./components/VipClubPage').then((m) => ({ default: m.VipClubPage })));
const SettingsView = lazy(() => import('./components/SettingsView').then((m) => ({ default: m.SettingsView })));
const LegalModal = lazy(() => import('./components/LegalModal').then((m) => ({ default: m.LegalModal })));
const BookDetailModal = lazy(() => import('./components/BookDetailModal').then((m) => ({ default: m.BookDetailModal })));
const JournalView = lazy(() => import('./components/JournalView').then((m) => ({ default: m.JournalView })));
const WishlistView = lazy(() => import('./components/WishlistView').then((m) => ({ default: m.WishlistView })));

const MAX_BOOK_FILE_BYTES = 100 * 1024 * 1024; // 100 MB (PDF/EPUB)
const MAX_TEXT_FILE_BYTES = 20 * 1024 * 1024;  // 20 MB (TXT/MD)

const isPlainRecord = (val: unknown): val is Record<string, any> =>
  Boolean(val) && typeof val === 'object' && !Array.isArray(val);

const hydrateDemoBookMetadata = (list: Book[]): Book[] =>
  list.map((b) => {
    if (b.type !== 'demo') return b;
    const def = DEFAULT_BOOKS.find((d) => d.id === b.id);
    if (!def) return b;
    return {
      ...b,
      genres: b.genres && b.genres.length > 0 ? b.genres : def.genres,
      description: b.description || def.description,
      publisher: b.publisher || def.publisher,
      publishedYear: b.publishedYear || def.publishedYear,
      metadataSource: b.metadataSource || def.metadataSource
    };
  });

export default function App() {
  // App State initialized with localStorage caching
  const [books, setBooks] = useState<Book[]>(() => {
    const saved = localStorage.getItem('nl_books');
    const parsed = safeJsonParse<Book[]>(saved, DEFAULT_BOOKS, (v): v is Book[] => Array.isArray(v));
    return hydrateDemoBookMetadata(parsed);
  });

  const [quotes, setQuotes] = useState<Quote[]>(() => {
    const saved = localStorage.getItem('nl_quotes');
    return safeJsonParse<Quote[]>(saved, DEFAULT_QUOTES, (v): v is Quote[] => Array.isArray(v));
  });

  const [stickers, setStickers] = useState<Record<string, PageSticker[]>>(() => {
    const saved = localStorage.getItem('nl_stickers');
    return safeJsonParse<Record<string, PageSticker[]>>(saved, DEFAULT_STICKERS, isPlainRecord);
  });

  const [highlights, setHighlights] = useState<Record<string, TextHighlight[]>>(() => {
    const saved = localStorage.getItem('nl_highlights');
    return safeJsonParse<Record<string, TextHighlight[]>>(saved, {}, isPlainRecord);
  });

  const [bookmarks, setBookmarks] = useState<Bookmark[]>(() => {
    const saved = localStorage.getItem('nl_bookmarks');
    return safeJsonParse<Bookmark[]>(saved, [], (v): v is Bookmark[] => Array.isArray(v));
  });

  const [savedBookmarkDesigns, setSavedBookmarkDesigns] = useState<SavedBookmarkDesign[]>(() => {
    const saved = localStorage.getItem('nl_saved_bookmark_designs');
    return safeJsonParse<SavedBookmarkDesign[]>(
      saved,
      [],
      (v): v is SavedBookmarkDesign[] => Array.isArray(v)
    );
  });

  const [collections, setCollections] = useState<BookCollection[]>(() => {
    const saved = localStorage.getItem('nl_collections');
    return safeJsonParse<BookCollection[]>(saved, [], (v): v is BookCollection[] => Array.isArray(v));
  });

  const [pageNotes, setPageNotes] = useState<Record<string, PageNote[]>>(() => {
    const saved = localStorage.getItem('nl_page_notes');
    return safeJsonParse<Record<string, PageNote[]>>(saved, {}, isPlainRecord);
  });

  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() => {
    const saved = localStorage.getItem('nl_journal_entries');
    return safeJsonParse<JournalEntry[]>(saved, [], (v): v is JournalEntry[] => Array.isArray(v));
  });

  const [journalCategories, setJournalCategories] = useState<JournalCategory[]>(() => {
    const saved = localStorage.getItem('nl_journal_categories');
    const parsed = safeJsonParse<JournalCategory[]>(
      saved,
      DEFAULT_JOURNAL_CATEGORIES,
      (v): v is JournalCategory[] => Array.isArray(v)
    );
    return mergeJournalCategories(parsed);
  });

  const [wishlist, setWishlist] = useState<WishlistItem[]>(() => {
    const saved = localStorage.getItem('nl_wishlist_books');
    return safeJsonParse<WishlistItem[]>(saved, [], (v): v is WishlistItem[] => Array.isArray(v));
  });

  const [currentTheme, setCurrentTheme] = useState<ThemeId>(() => {
    const validThemes: ThemeId[] = [
      'kawaii-dark',
      'vanilla-fresa',
      'vanilla-fresa-claro',
      'azul-cielo-claro',
      'lila-claro',
      'nocturno',
      'brujita-lavanda',
      'carmesi-vampiro',
      'aventura-bosque',
      'galaxia-junior',
      'comic-pop',
      'hadas-rosa',
    ];
    const saved = localStorage.getItem('nl_theme') as ThemeId;
    const candidate = validThemes.includes(saved) ? saved : 'kawaii-dark';
    return !loadKidsModeConfig().enabled && isKidsThemeId(candidate) ? 'kawaii-dark' : candidate;
  });

  const [currentFont, setCurrentFont] = useState<string>(() => {
    return sanitizeFontFamily(localStorage.getItem('nl_font'), "'Quicksand', sans-serif");
  });

  const [readingStats, setReadingStats] = useState<ReadingStatsData>(() => {
    return loadReadingStats();
  });

  // Reading Configurations & Settings
  const [readerMode, setReaderMode] = useState<ReaderModeId>(() => {
    const validReaderModes: ReaderModeId[] = ['dark-oled', 'vanilla-fresa', 'sepia-pergamino', 'azul-abisal', 'papel-dia'];
    const saved = localStorage.getItem('nl_reader_mode') as ReaderModeId;
    return validReaderModes.includes(saved) ? saved : 'dark-oled';
  });

  const [containerWidth, setContainerWidth] = useState<'normal' | 'wide' | 'narrow'>(() => {
    const saved = localStorage.getItem('nl_container_width');
    return saved === 'normal' || saved === 'wide' || saved === 'narrow' ? saved : 'normal';
  });

  const [lineHeight, setLineHeight] = useState<number>(() => {
    const saved = Number(localStorage.getItem('nl_line_height'));
    return Number.isFinite(saved) && saved >= 1.1 && saved <= 3.0 ? saved : 1.8;
  });

  const [fontSize, setFontSize] = useState<number>(() => {
    const saved = Number(localStorage.getItem('nl_font_size'));
    return Number.isFinite(saved) && saved >= 12 && saved <= 36 ? saved : 18;
  });

  const DEFAULT_HEADER_CONFIG: HeaderButtonsConfig = {
    showNightMode: false,
    showMusic: false,
    showTheme: false,
    showStats: false,
    showQuotes: false,
    showBookmarks: false,
  };

  const [headerConfig, setHeaderConfig] = useState<HeaderButtonsConfig>(() => {
    const saved = localStorage.getItem('nl_header_config');
    const parsed = safeJsonParse<Partial<HeaderButtonsConfig> | null>(saved, null, isPlainRecord);
    return parsed ? { ...DEFAULT_HEADER_CONFIG, ...parsed } : DEFAULT_HEADER_CONFIG;
  });

  const [shelfStyle, setShelfStyle] = useState<ShelfStyle>(() => {
    const validStyles: ShelfStyle[] = [
      'kawaii-bat',
      'fantasy-gold',
      'dark-gothic',
      'wood-oak',
      'digital-neon',
      'kids-treehouse',
      'kids-galaxy',
      'kids-arcade',
      'kids-fairy',
    ];
    if (!localStorage.getItem('nl_shelf_style_bat_v1')) {
      localStorage.setItem('nl_shelf_style_bat_v1', '1');
      localStorage.setItem('nl_shelf_style', 'kawaii-bat');
      return 'kawaii-bat';
    }
    const saved = localStorage.getItem('nl_shelf_style') as ShelfStyle;
    const candidate = validStyles.includes(saved) ? saved : 'kawaii-bat';
    const kidsOn = loadKidsModeConfig().enabled;
    if (!kidsOn && isKidsShelfStyle(candidate)) return 'kawaii-bat';
    if (kidsOn && !isKidsShelfStyle(candidate)) return 'kids-fairy';
    return candidate;
  });

  const [viewMode, setViewMode] = useState<ShelfViewMode>(() => {
    const validModes: ShelfViewMode[] = ['mixed', 'covers', 'spines', 'stacks'];
    const saved = localStorage.getItem('nl_shelf_view_mode') as ShelfViewMode;
    return validModes.includes(saved) ? saved : 'mixed';
  });

  // Custom Shelf Background Texture / Photo Config (high-res uploads stored in IndexedDB)
  const SHELF_BG_IDB_SENTINEL = '__idb__';
  const normalizeShelfBgFit = (fit: unknown): ShelfBackgroundConfig['fit'] =>
    fit === 'contain' || fit === 'pattern' ? fit : 'cover';
  const clampPercent = (value: unknown, fallback: number): number => {
    const n = Number(value);
    return Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : fallback;
  };

  const [shelfBgConfig, setShelfBgConfig] = useState<ShelfBackgroundConfig>(() => {
    const saved = localStorage.getItem('nl_shelf_bg_config');
    const parsed = safeJsonParse<Partial<ShelfBackgroundConfig> | null>(saved, null, isPlainRecord);
    if (!parsed) return DEFAULT_SHELF_BG;
    const rawImg = parsed.customImage === SHELF_BG_IDB_SENTINEL ? null : sanitizeImageUrl(parsed.customImage);
    return {
      ...DEFAULT_SHELF_BG,
      ...parsed,
      customImage: rawImg,
      fit: normalizeShelfBgFit(parsed.fit),
      overlayDarkness: clampPercent(parsed.overlayDarkness, 65),
      blur: Math.max(0, Math.min(20, Number(parsed.blur) || 0)),
      positionX: clampPercent(parsed.positionX, 50),
      positionY: clampPercent(parsed.positionY, 50),
    };
  });

  useEffect(() => {
    let cancelled = false;
    const saved = localStorage.getItem('nl_shelf_bg_config');
    const parsed = safeJsonParse<Partial<ShelfBackgroundConfig> | null>(saved, null, isPlainRecord);
    if (parsed?.presetId !== 'custom' && parsed?.customImage !== SHELF_BG_IDB_SENTINEL) {
      return;
    }
    loadShelfBackgroundImage()
      .then((storedDataUrl) => {
        if (cancelled) return;
        const safeUrl = sanitizeImageUrl(storedDataUrl);
        if (safeUrl) {
          setShelfBgConfig((prev) =>
            prev.presetId === 'custom' || !prev.customImage ? { ...prev, customImage: safeUrl } : prev
          );
        }
      })
      .catch((e) => {
        console.warn('Error loading shelf background image from IndexedDB:', e);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleUpdateShelfBgConfig = (cfg: ShelfBackgroundConfig) => {
    const sanitizedImg = sanitizeImageUrl(cfg.customImage);
    const sanitizedCfg: ShelfBackgroundConfig = {
      ...DEFAULT_SHELF_BG,
      ...cfg,
      customImage: sanitizedImg,
      fit: normalizeShelfBgFit(cfg.fit),
      overlayDarkness: clampPercent(cfg.overlayDarkness, 65),
      blur: Math.max(0, Math.min(20, Number(cfg.blur) || 0)),
      positionX: clampPercent(cfg.positionX, 50),
      positionY: clampPercent(cfg.positionY, 50),
    };
    setShelfBgConfig(sanitizedCfg);

    const isInlineDataImage = Boolean(sanitizedImg && sanitizedImg.startsWith('data:image/'));
    if (isInlineDataImage && sanitizedImg) {
      saveShelfBackgroundImage(sanitizedImg).catch((e) => {
        console.warn('Error saving shelf background image to IndexedDB:', e);
      });
    } else {
      saveShelfBackgroundImage(null).catch(() => {});
    }

    const shouldStorePointerOnly = isInlineDataImage && (sanitizedImg?.length ?? 0) > 750_000;
    const metaPayload: ShelfBackgroundConfig = shouldStorePointerOnly
      ? { ...sanitizedCfg, customImage: SHELF_BG_IDB_SENTINEL }
      : sanitizedCfg;

    try {
      localStorage.setItem('nl_shelf_bg_config', JSON.stringify(metaPayload));
    } catch (e) {
      if (isInlineDataImage) {
        try {
          localStorage.setItem(
            'nl_shelf_bg_config',
            JSON.stringify({ ...sanitizedCfg, customImage: SHELF_BG_IDB_SENTINEL })
          );
        } catch (innerErr) {
          console.warn('Error saving shelf background metadata:', innerErr);
        }
      } else {
        console.warn('Error saving shelf background config:', e);
      }
    }
  };

  const [shelfDecorConfig, setShelfDecorConfig] = useState<ShelfDecorConfig>(() => {
    const saved = localStorage.getItem('nl_shelf_decor_v1');
    const parsed = safeJsonParse<Partial<ShelfDecorConfig> | null>(saved, null, isPlainRecord);
    if (!parsed) return DEFAULT_SHELF_DECOR;
    const validThemes: ShelfDecorTheme[] = ['none', 'kawaii', 'dark', 'fantasy', 'kids'];
    const theme: ShelfDecorTheme = validThemes.includes(parsed.theme as ShelfDecorTheme)
      ? (parsed.theme as ShelfDecorTheme)
      : 'kawaii';
    const enabledProps = Array.isArray(parsed.enabledProps)
      ? Array.from(
          new Set(
            parsed.enabledProps
              .map((id) => (typeof id === 'string' ? normalizeShelfDecorPropId(id) : null))
              .filter((id): id is ShelfDecorConfig['enabledProps'][number] => id !== null)
          )
        )
      : DEFAULT_SHELF_DECOR.enabledProps;
    const bookend =
      typeof parsed.bookend === 'string' && isValidShelfBookend(parsed.bookend)
        ? parsed.bookend
        : DEFAULT_SHELF_DECOR.bookend;
    const hiddenSlotIds = Array.isArray(parsed.hiddenSlotIds)
      ? Array.from(
          new Set(
            parsed.hiddenSlotIds.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
          )
        )
      : [];
    return {
      theme,
      enabledProps: enabledProps.length > 0 || theme === 'none' ? enabledProps : DEFAULT_SHELF_DECOR.enabledProps,
      hiddenSlotIds,
      bookend,
      ledGlow: typeof parsed.ledGlow === 'boolean' ? parsed.ledGlow : true,
      hangingVines: typeof parsed.hangingVines === 'boolean' ? parsed.hangingVines : true,
    };
  });

  const handleUpdateShelfDecorConfig = (cfg: ShelfDecorConfig) => {
    const validThemes: ShelfDecorTheme[] = ['none', 'kawaii', 'dark', 'fantasy', 'kids'];
    const theme: ShelfDecorTheme = validThemes.includes(cfg.theme) ? cfg.theme : 'kawaii';
    const normalizedProps = Array.isArray(cfg.enabledProps)
      ? Array.from(
          new Set(
            cfg.enabledProps
              .map((id) => (typeof id === 'string' ? normalizeShelfDecorPropId(id) : null))
              .filter((id): id is ShelfDecorConfig['enabledProps'][number] => id !== null)
          )
        )
      : [];
    const hiddenSlotIds = Array.isArray(cfg.hiddenSlotIds)
      ? Array.from(
          new Set(
            cfg.hiddenSlotIds.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
          )
        )
      : [];
    const sanitizedCfg: ShelfDecorConfig = {
      theme,
      enabledProps: normalizedProps,
      hiddenSlotIds,
      bookend: typeof cfg.bookend === 'string' && isValidShelfBookend(cfg.bookend) ? cfg.bookend : 'none',
      ledGlow: typeof cfg.ledGlow === 'boolean' ? cfg.ledGlow : true,
      hangingVines: typeof cfg.hangingVines === 'boolean' ? cfg.hangingVines : true,
    };
    setShelfDecorConfig(sanitizedCfg);
    try {
      localStorage.setItem('nl_shelf_decor_v1', JSON.stringify(sanitizedCfg));
    } catch (e) {
      console.warn('Error saving shelf decor config:', e);
    }
  };

  // Navigation & Active Reading
  const [currentView, setCurrentView] = useState<'library' | 'quotes' | 'journal' | 'bookmarks' | 'stats' | 'wishlist' | 'reader' | 'settings' | 'vip'>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const viewParam = params.get('view');
      const path = window.location.pathname.toLowerCase();
      if (viewParam === 'vip' || path === '/vip') return 'vip';
      return 'library';
    } catch {
      return 'library';
    }
  });
  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const [previewBookId, setPreviewBookId] = useState<string | null>(null);
  const [journalInitialBookId, setJournalInitialBookId] = useState<string | null>(null);

  // Modals & Notifications
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [isFontModalOpen, setIsFontModalOpen] = useState(false);
  const [isAddQuoteOpen, setIsAddQuoteOpen] = useState(false);
  const [isAudioModalOpen, setIsAudioModalOpen] = useState(false);
  const [isBookmarksOpen, setIsBookmarksOpen] = useState(false);
  const [quoteSelectedText, setQuoteSelectedText] = useState<string | undefined>(undefined);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [bookToDelete, setBookToDelete] = useState<Book | null>(null);

  // Hidden library filters drawer & Auto-Organize modal trigger
  const [isLibraryFiltersOpen, setIsLibraryFiltersOpen] = useState(false);
  const [hasActiveLibraryFilters, setHasActiveLibraryFilters] = useState(false);
  const [openAutoOrganizeTick, setOpenAutoOrganizeTick] = useState(0);

  // VIP Subscription ($2 USD/month) State
  const [isVip, setIsVip] = useState<boolean>(() => vipManager.isVip());
  const [isVipModalOpen, setIsVipModalOpen] = useState<boolean>(false);
  const [vipFeatureReason, setVipFeatureReason] = useState<VipFeatureReason | null>(null);

  // Legal Modal State (Términos, Privacidad, Cookies, Reembolso, Auditoría)
  const [isLegalModalOpen, setIsLegalModalOpen] = useState<boolean>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const pageParam = params.get('page');
      const path = window.location.pathname.toLowerCase();
      return (
        path === '/privacidad' ||
        path === '/terminos' ||
        path === '/reembolso' ||
        path === '/eliminar-datos' ||
        pageParam === 'privacidad' ||
        pageParam === 'terminos' ||
        pageParam === 'reembolso' ||
        pageParam === 'eliminar-datos'
      );
    } catch {
      return false;
    }
  });
  const [legalModalTab, setLegalModalTab] = useState<LegalTab>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const pageParam = params.get('page');
      const path = window.location.pathname.toLowerCase();
      if (path === '/privacidad' || path === '/eliminar-datos' || pageParam === 'privacidad' || pageParam === 'eliminar-datos') {
        return 'privacy';
      }
      if (path === '/reembolso' || pageParam === 'reembolso') {
        return 'refund';
      }
      return 'terms';
    } catch {
      return 'terms';
    }
  });

  const handleOpenLegalModal = (tab: LegalTab = 'terms') => {
    setLegalModalTab(tab);
    setIsLegalModalOpen(true);
  };

  const openVipModal = (reason?: VipFeatureReason) => {
    setVipFeatureReason(reason || null);
    setIsVipModalOpen(true);
  };

  useEffect(() => {
    const unsub = vipManager.onVipChange((vip) => {
      setIsVip(vip);
    });
    void vipManager.revalidateWithServer();
    return () => unsub();
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  }, []);

  // High Contrast OLED Night Mode
  const [isNightMode, setIsNightMode] = useState<boolean>(() => {
    return localStorage.getItem('nl_night_mode') === 'true';
  });

  // Sync theme attribute on document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', currentTheme);
    localStorage.setItem('nl_theme', currentTheme);
  }, [currentTheme]);

  // Sync night mode attribute on document
  useEffect(() => {
    if (isNightMode) {
      document.documentElement.setAttribute('data-night-mode', 'true');
    } else {
      document.documentElement.removeAttribute('data-night-mode');
    }
    localStorage.setItem('nl_night_mode', isNightMode ? 'true' : 'false');
  }, [isNightMode]);

  // Sync music player isPlaying state with Header indicator
  useEffect(() => {
    const unsub = musicPlayer.subscribe(() => {
      setIsAudioPlaying(musicPlayer.isPlaying);
    });
    return () => unsub();
  }, []);

  const handleToggleNightMode = () => {
    setIsNightMode((prev) => {
      const next = !prev;
      showToast(next ? '🌙 Modo Noche activado: Negro Puro OLED' : '☀️ Modo Noche desactivado');
      return next;
    });
  };

  // New Year 2027 One-Time Illustrated Greeting Modal
  const [isNewYearModalOpen, setIsNewYearModalOpen] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(NEW_YEAR_2027_GREETING_STORAGE_KEY) === '1') {
        return;
      }
    } catch {
      return;
    }
    const timer = window.setTimeout(() => {
      setIsNewYearModalOpen(true);
    }, 650);
    return () => window.clearTimeout(timer);
  }, []);

  const handleCloseNewYearModal = () => {
    setIsNewYearModalOpen(false);
    try {
      localStorage.setItem(NEW_YEAR_2027_GREETING_STORAGE_KEY, '1');
    } catch {
      // Ignore storage write errors (e.g. private browsing)
    }
  };

  // Kids & Teen Mode (up to 16 years old)
  const [kidsMode, setKidsMode] = useState<KidsModeConfig>(() => loadKidsModeConfig());
  const [isKidsModalOpen, setIsKidsModalOpen] = useState(false);

  const handleApplyKidsMode = (
    nextConfig: KidsModeConfig,
    options: {
      applyPack: boolean;
      shelfStyle: ShelfStyle;
      themeId: ThemeId;
      fontSize?: number;
    }
  ) => {
    saveKidsModeConfig(nextConfig);
    setKidsMode(nextConfig);

    if (options.applyPack) {
      const targetStyle = isKidsShelfStyle(options.shelfStyle) ? options.shelfStyle : 'kids-fairy';
      setShelfStyle(targetStyle);
      localStorage.setItem('nl_shelf_style', targetStyle);
      setCurrentTheme(options.themeId);
      const kidsDecor = getPresetConfigForUser('kids', true);
      handleUpdateShelfDecorConfig({ ...kidsDecor, hiddenSlotIds: [] });
    } else {
      if (nextConfig.enabled && !isKidsShelfStyle(shelfStyle)) {
        setShelfStyle('kids-fairy');
        localStorage.setItem('nl_shelf_style', 'kids-fairy');
      }
      if (nextConfig.hideMatureDecor) {
        const cleanedProps = shelfDecorConfig.enabledProps.filter(
          (id) => !MATURE_DECOR_PROP_IDS.has(id)
        );
        const nextTheme: ShelfDecorTheme =
          shelfDecorConfig.theme === 'dark' ? 'kids' : shelfDecorConfig.theme;
        const nextBookend =
          shelfDecorConfig.bookend && shelfDecorConfig.bookend.startsWith('dark-')
            ? 'kids-owls'
            : shelfDecorConfig.bookend;
        handleUpdateShelfDecorConfig({
          ...shelfDecorConfig,
          theme: nextTheme,
          enabledProps: cleanedProps,
          bookend: nextBookend,
        });
      }
    }

    if (options.fontSize) {
      setFontSize(options.fontSize);
      localStorage.setItem('nl_font_size', String(options.fontSize));
    }

    setIsKidsModalOpen(false);
    showToast(
      `🧸 Modo Niños y Jóvenes activo${nextConfig.readerName ? ` para ${nextConfig.readerName}` : ''}: stickers y bibliotecas listos.`
    );
  };

  const handleDisableKidsMode = () => {
    const nextConfig: KidsModeConfig = { ...kidsMode, enabled: false };
    saveKidsModeConfig(nextConfig);
    setKidsMode(nextConfig);

    if (isKidsShelfStyle(shelfStyle)) {
      setShelfStyle('kawaii-bat');
      localStorage.setItem('nl_shelf_style', 'kawaii-bat');
    }
    if (isKidsThemeId(currentTheme)) {
      setCurrentTheme('kawaii-dark');
    }
    if (shelfDecorConfig.theme === 'kids') {
      const kawaiiDecor = getPresetConfigForUser('kawaii', isVip);
      handleUpdateShelfDecorConfig({ ...kawaiiDecor, hiddenSlotIds: [] });
    }

    setIsKidsModalOpen(false);
    showToast('Modo Niños desactivado: volviste a tu biblioteca normal.');
  };

  // Sync font preference
  useEffect(() => {
    localStorage.setItem('nl_font', currentFont);
  }, [currentFont]);

  // Sync quotes
  useEffect(() => {
    localStorage.setItem('nl_quotes', JSON.stringify(quotes));
  }, [quotes]);

  // Sync stickers
  useEffect(() => {
    localStorage.setItem('nl_stickers', JSON.stringify(stickers));
  }, [stickers]);

  // Sync highlights
  useEffect(() => {
    localStorage.setItem('nl_highlights', JSON.stringify(highlights));
  }, [highlights]);

  // Sync bookmarks
  useEffect(() => {
    localStorage.setItem('nl_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  // Sync saved bookmark designs for Reader
  useEffect(() => {
    try {
      localStorage.setItem('nl_saved_bookmark_designs', JSON.stringify(savedBookmarkDesigns));
    } catch {}
  }, [savedBookmarkDesigns]);

  // Sync collections
  useEffect(() => {
    try {
      localStorage.setItem('nl_collections', JSON.stringify(collections));
    } catch {}
  }, [collections]);

  // Sync inline page notes
  useEffect(() => {
    try {
      localStorage.setItem('nl_page_notes', JSON.stringify(pageNotes));
    } catch {}
  }, [pageNotes]);

  // Sync reading journal entries
  useEffect(() => {
    try {
      localStorage.setItem('nl_journal_entries', JSON.stringify(journalEntries));
    } catch {}
  }, [journalEntries]);

  // Sync reading journal categories
  useEffect(() => {
    try {
      localStorage.setItem('nl_journal_categories', JSON.stringify(journalCategories));
    } catch {}
  }, [journalCategories]);

  // Sync wishlist books
  useEffect(() => {
    try {
      localStorage.setItem('nl_wishlist_books', JSON.stringify(wishlist));
    } catch {}
  }, [wishlist]);

  const isDbInitializedRef = useRef(false);

  // Load books from IndexedDB on startup (Supports 2000+ books without localStorage 5MB limit)
  useEffect(() => {
    let isMounted = true;
    getBooksFromDB()
      .then((stored) => {
        if (isMounted && stored && stored.length > 0) {
          setBooks(hydrateDemoBookMetadata(stored));
        }
        isDbInitializedRef.current = true;
      })
      .catch((err) => {
        console.warn('Error loading books from IndexedDB:', err);
        isDbInitializedRef.current = true;
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const latestBooksRef = useRef<Book[]>(books);
  latestBooksRef.current = books;

  // Save books to IndexedDB only AFTER initial load completes, debounced so rapid page turns stay 60fps
  useEffect(() => {
    if (!isDbInitializedRef.current) return;

    const persistNow = (list: Book[]) => {
      saveBooksToDB(list);
      try {
        // Lightweight title index in localStorage for fast splash boot (first 40 items without heavy blobs)
        const lightCache = list.slice(0, 40).map((b) => ({
          ...b,
          content: undefined,
          coverImage: b.coverImage && b.coverImage.startsWith('data:') ? undefined : b.coverImage
        }));
        localStorage.setItem('nl_books', JSON.stringify(lightCache));
      } catch {}
    };

    const timer = window.setTimeout(() => {
      persistNow(latestBooksRef.current);
    }, 650);

    const flushOnHide = () => {
      persistNow(latestBooksRef.current);
    };
    window.addEventListener('pagehide', flushOnHide);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pagehide', flushOnHide);
    };
  }, [books]);

  // Sync state for large batch / folder sync
  const [syncState, setSyncState] = useState<{
    isSyncing: boolean;
    phase: 'scanning' | 'importing';
    current: number;
    total: number;
    currentFile: string;
  }>({
    isSyncing: false,
    phase: 'scanning',
    current: 0,
    total: 0,
    currentFile: ''
  });
  const syncCancelledRef = useRef(false);
  const [folderFallbackPrompt, setFolderFallbackPrompt] = useState<string | null>(null);
  const [linkedFolderHandle, setLinkedFolderHandle] = useState<any | null>(null);
  const [linkedFolderNeedsPermission, setLinkedFolderNeedsPermission] = useState(false);
  const [autoSyncFolderEnabled, setAutoSyncFolderEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('nl_auto_sync_folder');
    return saved === null ? true : saved === 'true';
  });
  const [folderOrganizeMode, setFolderOrganizeMode] = useState<FolderOrganizeMode>(() => {
    const saved = localStorage.getItem('nl_folder_organize_mode');
    return saved === 'author' || saved === 'series' || saved === 'both' || saved === 'none'
      ? saved
      : 'series';
  });
  const latestCollectionsRef = useRef<BookCollection[]>(collections);
  latestCollectionsRef.current = collections;
  const latestFolderOrganizeModeRef = useRef<FolderOrganizeMode>(folderOrganizeMode);
  latestFolderOrganizeModeRef.current = folderOrganizeMode;

  const handleSetFolderOrganizeMode = useCallback((mode: FolderOrganizeMode) => {
    setFolderOrganizeMode(mode);
    latestFolderOrganizeModeRef.current = mode;
    try {
      localStorage.setItem('nl_folder_organize_mode', mode);
    } catch {}
  }, []);
  const [isLinkedFolderModalOpen, setIsLinkedFolderModalOpen] = useState(false);

  // Native Android APK Storage Auto-Sync Bridge (when packaged as Android app)
  const nativeStorageApi =
    typeof window !== 'undefined' ? (window as any).NekoAndroidStorage : undefined;
  const nativeStorageAvailable =
    Boolean(nativeStorageApi) && typeof nativeStorageApi.isAvailable === 'function' && Boolean(nativeStorageApi.isAvailable());
  const [nativeStorageGranted, setNativeStorageGranted] = useState<boolean>(() => {
    try {
      return nativeStorageAvailable && typeof nativeStorageApi.hasStoragePermission === 'function'
        ? Boolean(nativeStorageApi.hasStoragePermission())
        : false;
    } catch {
      return false;
    }
  });
  const [isNativeStorageModalOpen, setIsNativeStorageModalOpen] = useState(false);
  const lastAutoSyncTimestampRef = useRef(0);

  const formatBookFileSize = (bytes: number): string => {
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  };

  // Batch process files into bookshelf (Capacity up to 2000 books)
  const processBatchBooks = async (
    fileList: File[],
    options: {
      autoOpenFirst?: boolean;
      folderPathMap?: WeakMap<File, string>;
      organizeMode?: FolderOrganizeMode;
    } = {}
  ) => {
    const {
      autoOpenFirst = false,
      folderPathMap,
      organizeMode = latestFolderOrganizeModeRef.current
    } = options;
    setFolderFallbackPrompt(null);

    const resolveFileFolderPath = (file: File): string | undefined => {
      const raw = folderPathMap?.get(file) || ((file as any).webkitRelativePath as string) || '';
      return extractFolderHierarchy(raw, file.name).folderPath;
    };

    const validFiles = fileList.filter((f) => {
      const lower = f.name.toLowerCase();
      const mime = (f.type || '').toLowerCase();
      return (
        lower.endsWith('.pdf') ||
        lower.endsWith('.epub') ||
        lower.endsWith('.txt') ||
        lower.endsWith('.md') ||
        mime === 'application/pdf' ||
        mime === 'application/epub+zip' ||
        mime === 'text/plain' ||
        mime === 'text/markdown'
      );
    });

    if (validFiles.length === 0) {
      setSyncState({ isSyncing: false, phase: 'scanning', current: 0, total: 0, currentFile: '' });
      showToast('No se encontraron libros (.epub, .pdf, .txt, .md) en la selección.');
      return;
    }

    const MAX_BOOKS = 2000;
    const currentBooksSnapshot = latestBooksRef.current;
    if (currentBooksSnapshot.length >= MAX_BOOKS) {
      setSyncState({ isSyncing: false, phase: 'scanning', current: 0, total: 0, currentFile: '' });
      showToast('⚠️ Capacidad máxima alcanzada (2000 libros).');
      return;
    }

    // Deduplicate against already-imported files (name + formatted size) & within batch
    const existingBookByKey = new Map<string, Book>();
    currentBooksSnapshot.forEach((b) => {
      if (b.fileName) {
        existingBookByKey.set(`${b.fileName.toLowerCase()}|${b.fileSize || ''}`, b);
      }
    });
    const existingKeys = new Set(existingBookByKey.keys());
    const filesToImport: File[] = [];
    const matchedExistingIds = new Set<string>();
    const existingFolderUpdates = new Map<string, string>();
    let skippedDuplicates = 0;

    for (const f of validFiles) {
      const sizeStr = formatBookFileSize(f.size);
      const key = `${f.name.toLowerCase()}|${sizeStr}`;
      if (existingKeys.has(key)) {
        skippedDuplicates += 1;
        const existingBook = existingBookByKey.get(key);
        if (existingBook) {
          matchedExistingIds.add(existingBook.id);
          const detectedFolder = resolveFileFolderPath(f);
          if (detectedFolder && detectedFolder !== existingBook.folderPath) {
            existingFolderUpdates.set(existingBook.id, detectedFolder);
          }
        }
        continue;
      }
      existingKeys.add(key);
      filesToImport.push(f);
    }

    // Backfill folderPath & auto-organize existing books if re-scanning a folder
    let organizedExistingCount = 0;
    let createdExistingCols = 0;
    if (existingFolderUpdates.size > 0 || (filesToImport.length === 0 && matchedExistingIds.size > 0 && organizeMode !== 'none')) {
      let workingExisting = currentBooksSnapshot.map((b) => {
        const nextFolder = existingFolderUpdates.get(b.id);
        return nextFolder ? { ...b, folderPath: nextFolder } : b;
      });
      if (organizeMode !== 'none' && matchedExistingIds.size > 0) {
        const orgExisting = organizeBooksByMode({
          books: workingExisting,
          existingCollections: latestCollectionsRef.current,
          mode: organizeMode,
          targetBookIds: matchedExistingIds
        });
        workingExisting = orgExisting.updatedBooks;
        organizedExistingCount = orgExisting.assignedBooksCount;
        createdExistingCols = orgExisting.createdCollectionsCount;
        if (orgExisting.createdCollectionsCount > 0) {
          latestCollectionsRef.current = orgExisting.updatedCollections;
          setCollections(orgExisting.updatedCollections);
        }
      }
      if (existingFolderUpdates.size > 0 || organizedExistingCount > 0 || createdExistingCols > 0) {
        setBooks(workingExisting);
        void saveBooksToDB(workingExisting);
      }
    }

    if (filesToImport.length === 0) {
      setSyncState({ isSyncing: false, phase: 'scanning', current: 0, total: 0, currentFile: '' });
      if (autoOpenFirst && validFiles[0]) {
        const firstKey = `${validFiles[0].name.toLowerCase()}|${formatBookFileSize(validFiles[0].size)}`;
        const matchedExisting = existingBookByKey.get(firstKey);
        if (matchedExisting) {
          setPreviewBookId(null);
          setActiveBook(matchedExisting);
          setCurrentView('reader');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          showToast(`📖 Abriendo "${matchedExisting.title}"...`);
          return;
        }
      }
      if (organizedExistingCount > 0 || createdExistingCols > 0) {
        showToast(
          `📁 Carpeta escaneada: ${organizedExistingCount} libro(s) organizados en ${
            createdExistingCols > 0 ? `${createdExistingCols} nueva(s) estantería(s)` : 'tus estanterías'
          }.`
        );
      } else {
        showToast(`📚 Esos ${skippedDuplicates} libro(s) ya estaban en tu estantería.`);
      }
      return;
    }

    syncCancelledRef.current = false;
    setSyncState({
      isSyncing: true,
      phase: 'importing',
      current: 0,
      total: filesToImport.length,
      currentFile: filesToImport[0]?.name || ''
    });

    const newBooksToAdd: Book[] = [];
    const committedBooks: Book[] = [];
    let failedCount = 0;

    try {
      const hasEpub = filesToImport.some(
        (f) => f.name.toLowerCase().endsWith('.epub') || (f.type || '').toLowerCase() === 'application/epub+zip'
      );
      const parseEpubMetaFn = hasEpub
        ? (await import('./utils/epubParser')).parseEpubMetadataOnly
        : null;

      for (let i = 0; i < filesToImport.length; i++) {
        if (syncCancelledRef.current) {
          break;
        }
        if (currentBooksSnapshot.length + committedBooks.length + newBooksToAdd.length >= MAX_BOOKS) {
          showToast('⚠️ Se alcanzó el límite de 2000 libros.');
          break;
        }

        const file = filesToImport[i];
        setSyncState({
          isSyncing: true,
          phase: 'importing',
          current: i + 1,
          total: filesToImport.length,
          currentFile: file.name
        });

        if (i > 0) {
          await new Promise((r) => setTimeout(r, 0));
        }

        const bookId = `book-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 6)}`;
        const fileNameLower = file.name.toLowerCase();
        const fileMime = (file.type || '').toLowerCase();
        const fileSizeStr = formatBookFileSize(file.size);
        const fileFolderPath = resolveFileFolderPath(file);
        const isTextFile =
          fileNameLower.endsWith('.txt') ||
          fileNameLower.endsWith('.md') ||
          fileMime === 'text/plain' ||
          fileMime === 'text/markdown';
        const maxAllowedSize = isTextFile ? MAX_TEXT_FILE_BYTES : MAX_BOOK_FILE_BYTES;
        if (file.size > maxAllowedSize) {
          failedCount += 1;
          showToast(`⚠️ "${file.name}" supera el límite (${isTextFile ? '20 MB' : '100 MB'}).`);
          continue;
        }

        const rawTitle = file.name.replace(/\.[^/.]+$/, '') || 'Libro sin título';
        const smartEmoji = getSmartEmojiForTitle(rawTitle);
        const gradient = getRandomGothicGradient(currentBooksSnapshot.length + i);
        const isEpubFile =
          fileNameLower.endsWith('.epub') || fileMime === 'application/epub+zip';
        const isPdfFile =
          fileNameLower.endsWith('.pdf') || fileMime === 'application/pdf';

        // Case 1: EPUB
        if (isEpubFile) {
          let detectedTitle = rawTitle;
          let detectedAuthor = 'Autor EPUB';
          let detectedCover: string | undefined;
          let detectedDescription: string | undefined;
          let detectedGenres: string[] | undefined;
          let detectedPublisher: string | undefined;
          let detectedYear: string | undefined;
          let detectedLang: string | undefined;
          let detectedSeries: string | undefined;
          let detectedSeriesIndex: number | undefined;
          let estimatedPages = 1;

          let savedOk = false;
          try {
            const arrayBuffer = await file.arrayBuffer();
            await saveFileToDB(bookId, arrayBuffer);
            savedOk = true;
            if (parseEpubMetaFn) {
              const parsed = await parseEpubMetaFn(arrayBuffer);
              if (parsed.title) detectedTitle = parsed.title;
              if (parsed.author) detectedAuthor = parsed.author;
              if (parsed.description) detectedDescription = parsed.description;
              if (parsed.genres) detectedGenres = parsed.genres;
              if (parsed.publisher) detectedPublisher = parsed.publisher;
              if (parsed.publishedYear) detectedYear = parsed.publishedYear;
              if (parsed.language) detectedLang = parsed.language;
              if (parsed.series) detectedSeries = parsed.series;
              if (parsed.seriesIndex !== undefined) detectedSeriesIndex = parsed.seriesIndex;
              if (parsed.spineCount) estimatedPages = Math.max(1, parsed.spineCount);
              if (parsed.coverImage) {
                const compressed = await compressCoverImage(parsed.coverImage, 320);
                if (compressed) detectedCover = compressed;
              }
            }
          } catch {
            if (!savedOk) {
              try {
                await saveFileToDB(bookId, file);
                savedOk = true;
              } catch {
                savedOk = false;
              }
            }
          }

          if (!savedOk) {
            failedCount += 1;
            continue;
          }

          const inferredSeries = !detectedSeries
            ? inferSeriesFromTitleOrFilename(detectedTitle, file.name)
            : undefined;

          newBooksToAdd.push({
            id: bookId,
            title: detectedTitle,
            author: detectedAuthor,
            category: 'unread',
            favorite: false,
            emoji: smartEmoji,
            type: 'epub',
            coverGradient: gradient,
            coverImage: detectedCover,
            description: detectedDescription,
            genres: detectedGenres,
            publisher: detectedPublisher,
            publishedYear: detectedYear,
            language: detectedLang,
            series: detectedSeries || (inferredSeries?.explicitMarker ? inferredSeries.series : undefined),
            seriesIndex: detectedSeriesIndex ?? inferredSeries?.seriesIndex,
            folderPath: fileFolderPath,
            metadataSource:
              detectedCover || detectedDescription || detectedGenres || detectedSeries ? 'epub' : undefined,
            fileName: file.name,
            fileSize: fileSizeStr,
            currentPage: 1,
            totalPages: estimatedPages,
            progressPercent: 0,
            addedAt: Date.now()
          });
        } else if (!isPdfFile && isTextFile) {
          // Case 2: Plain Text / Markdown
          try {
            const fullText = await file.text();
            const pageSize = 1200;
            const pageChunks: string[] = [];
            for (let p = 0; p < fullText.length; p += pageSize) {
              pageChunks.push(fullText.slice(p, p + pageSize));
            }

            const txtDesc = extractTxtDescription(pageChunks);
            const inferredSeries = inferSeriesFromTitleOrFilename(rawTitle, file.name);

            newBooksToAdd.push({
              id: bookId,
              title: rawTitle,
              author: 'Archivo Local',
              category: 'unread',
              favorite: false,
              emoji: smartEmoji,
              type: 'text',
              coverGradient: gradient,
              content: pageChunks.length > 0 ? pageChunks : ['Documento sin texto legible.'],
              description: txtDesc,
              series: inferredSeries.explicitMarker ? inferredSeries.series : undefined,
              seriesIndex: inferredSeries.seriesIndex,
              folderPath: fileFolderPath,
              metadataSource: txtDesc ? 'text' : undefined,
              fileName: file.name,
              fileSize: fileSizeStr,
              currentPage: 1,
              totalPages: Math.max(1, pageChunks.length),
              progressPercent: 0,
              addedAt: Date.now()
            });
          } catch {
            failedCount += 1;
          }
        } else {
          // Case 3: PDF
          let pdfSaved = false;
          try {
            const pdfBuffer = await file.arrayBuffer();
            await saveFileToDB(bookId, pdfBuffer);
            pdfSaved = true;
          } catch {
            try {
              await saveFileToDB(bookId, file);
              pdfSaved = true;
            } catch {
              pdfSaved = false;
            }
          }

          if (!pdfSaved) {
            failedCount += 1;
            continue;
          }

          const inferredSeries = inferSeriesFromTitleOrFilename(rawTitle, file.name);

          newBooksToAdd.push({
            id: bookId,
            title: rawTitle,
            author: 'Documento PDF',
            category: 'unread',
            favorite: false,
            emoji: smartEmoji,
            type: 'pdf',
            coverGradient: gradient,
            series: inferredSeries.explicitMarker ? inferredSeries.series : undefined,
            seriesIndex: inferredSeries.seriesIndex,
            folderPath: fileFolderPath,
            fileName: file.name,
            fileSize: fileSizeStr,
            currentPage: 1,
            totalPages: 1,
            progressPercent: 0,
            addedAt: Date.now()
          });
        }

        // Flush incrementally every 10 books so large batches don't lose progress if interrupted
        if (newBooksToAdd.length >= 10) {
          const chunk = newBooksToAdd.splice(0, newBooksToAdd.length);
          committedBooks.push(...chunk);
          setBooks((prev) => [...chunk, ...prev].slice(0, MAX_BOOKS));
        }
      }
    } finally {
      if (newBooksToAdd.length > 0) {
        committedBooks.push(...newBooksToAdd);
        setBooks((prev) => [...newBooksToAdd, ...prev].slice(0, MAX_BOOKS));
      }
      setSyncState({ isSyncing: false, phase: 'scanning', current: 0, total: 0, currentFile: '' });
    }

    // Auto-organize newly imported books by Author / Series / Folder
    let organizedCount = organizedExistingCount;
    let createdColsCount = createdExistingCols;
    if (committedBooks.length > 0 && organizeMode !== 'none') {
      const organizedRes = organizeBooksByMode({
        books: committedBooks,
        existingCollections: latestCollectionsRef.current,
        mode: organizeMode
      });
      if (organizedRes.changed) {
        if (organizedRes.createdCollectionsCount > 0) {
          latestCollectionsRef.current = organizedRes.updatedCollections;
          setCollections(organizedRes.updatedCollections);
        }
        const organizedById = new Map(organizedRes.updatedBooks.map((b) => [b.id, b]));
        for (let idx = 0; idx < committedBooks.length; idx++) {
          const updatedItem = organizedById.get(committedBooks[idx].id);
          if (updatedItem) committedBooks[idx] = updatedItem;
        }
        setBooks((prev) => prev.map((b) => organizedById.get(b.id) || b));
        organizedCount += organizedRes.assignedBooksCount;
        createdColsCount += organizedRes.createdCollectionsCount;
      }
    }

    const wasCancelled = syncCancelledRef.current;
    const totalAdded = committedBooks.length;
    const orgSuffix =
      organizedCount > 0
        ? ` y organizados en ${
            createdColsCount > 0 ? `${createdColsCount} estantería(s)` : 'tus estanterías'
          }`
        : '';

    if (wasCancelled) {
      showToast(
        totalAdded > 0
          ? `⏹️ Escaneo detenido. Se guardaron ${totalAdded} libro(s)${orgSuffix}.`
          : '⏹️ Escaneo cancelado.'
      );
    } else if (totalAdded === 0 && failedCount > 0) {
      showToast(`⚠️ No se pudieron leer ${failedCount} archivo(s) por permisos o almacenamiento.`);
    } else if (skippedDuplicates > 0 || failedCount > 0) {
      const parts = [`${totalAdded} libro(s) nuevos añadidos${orgSuffix}`];
      if (skippedDuplicates > 0) parts.push(`${skippedDuplicates} ya estaban`);
      if (failedCount > 0) parts.push(`${failedCount} con error`);
      showToast(`🐾 ¡Listo! ${parts.join(', ')}.`);
    } else {
      showToast(`🐾 ¡Escaneo completado! ${totalAdded} libro(s) añadidos${orgSuffix}.`);
    }

    // Extract cover & synopsis locally first, then enrich missing cover/synopsis from Internet if online
    const booksToExtract = committedBooks
      .filter((b) => b.type !== 'demo' && (!b.coverImage || !b.description))
      .slice(0, 15);

    if (booksToExtract.length > 0) {
      void (async () => {
        for (const item of booksToExtract) {
          try {
            const { updated, extracted } = await extractMetadataFromBookFile(item);
            let finalBook = updated;
            if (
              (!finalBook.coverImage || !finalBook.description) &&
              typeof navigator !== 'undefined' &&
              navigator.onLine !== false
            ) {
              const webRes = await autoEnrichBookFromNetwork(finalBook);
              if (webRes.matched) {
                finalBook = webRes.updated;
              }
            }
            if (organizeMode !== 'none') {
              const postOrg = organizeBooksByMode({
                books: [finalBook],
                existingCollections: latestCollectionsRef.current,
                mode: organizeMode
              });
              if (postOrg.changed) {
                if (postOrg.createdCollectionsCount > 0) {
                  latestCollectionsRef.current = postOrg.updatedCollections;
                  setCollections(postOrg.updatedCollections);
                }
                finalBook = postOrg.updatedBooks[0];
              }
            }
            if (extracted || finalBook.coverImage || finalBook.description || finalBook.author !== item.author) {
              setBooks((prev) => prev.map((b) => (b.id === finalBook.id ? { ...b, ...finalBook } : b)));
            }
          } catch {
            // Ignore local/network extraction errors for single files
          }
        }
      })();
    }

    if (autoOpenFirst && committedBooks.length > 0) {
      const firstImported = committedBooks[0];
      setPreviewBookId(null);
      setActiveBook(firstImported);
      setCurrentView('reader');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const processBatchBooksRef = useRef(processBatchBooks);
  processBatchBooksRef.current = processBatchBooks;

  // PWA File Handler launchQueue integration (open .epub/.pdf/.txt/.md directly with NekoRead)
  useEffect(() => {
    const win = window as any;
    if (!win.launchQueue || typeof win.launchQueue.setConsumer !== 'function') return;
    win.launchQueue.setConsumer(async (launchParams: { files?: Array<{ getFile: () => Promise<File> }> }) => {
      if (!launchParams?.files?.length) return;
      const files: File[] = [];
      for (const handle of launchParams.files) {
        try {
          if (typeof handle.getFile === 'function') {
            files.push(await handle.getFile());
          }
        } catch {}
      }
      if (files.length > 0) {
        await processBatchBooksRef.current(files, { autoOpenFirst: true });
      }
    });
  }, []);

  const syncFromDirectoryHandle = async (
    dirHandle: any,
    options: { silent?: boolean } = {}
  ) => {
    const { silent = false } = options;
    const MAX_BOOKS = 2000;
    const remainingSlots = Math.max(0, MAX_BOOKS - latestBooksRef.current.length);
    if (remainingSlots === 0) {
      if (!silent) showToast('⚠️ Capacidad máxima alcanzada (2000 libros).');
      return;
    }

    if (!silent) {
      syncCancelledRef.current = false;
      setSyncState({
        isSyncing: true,
        phase: 'scanning',
        current: 0,
        total: 0,
        currentFile: dirHandle.name || 'Escaneando carpeta...'
      });
    }

    const gatheredFiles: File[] = [];
    const folderPathMap = new WeakMap<File, string>();
    const SKIP_DIRS = new Set([
      'node_modules',
      'android',
      '$recycle.bin',
      'system volume information',
      '__macosx'
    ]);
    const SCAN_ENTRY_YIELD_INTERVAL = 50;
    const FILE_HANDLE_BATCH_SIZE = 8;
    const UI_PROGRESS_BATCH_SIZE = 10;
    const yieldToMain = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

    const isSupportedBookName = (nameLower: string) =>
      nameLower.endsWith('.pdf') ||
      nameLower.endsWith('.epub') ||
      nameLower.endsWith('.txt') ||
      nameLower.endsWith('.md');

    let scannedEntries = 0;

    async function* flushFileHandleBatch(
      handles: any[],
      currentRelDir: string
    ): AsyncGenerator<{ file: File; relDir: string }> {
      if (handles.length === 0 || (!silent && syncCancelledRef.current)) return;
      const settled = await Promise.allSettled(
        handles.map((fileHandle) => fileHandle.getFile() as Promise<File>)
      );
      for (const res of settled) {
        if (!silent && syncCancelledRef.current) return;
        if (res.status === 'fulfilled' && res.value) {
          yield { file: res.value, relDir: currentRelDir };
        }
      }
    }

    async function* readDirectoryRecursive(
      handle: any,
      depth = 0,
      currentRelDir = ''
    ): AsyncGenerator<{ file: File; relDir: string }> {
      if ((!silent && syncCancelledRef.current) || depth > 12) {
        return;
      }

      let pendingFileHandles: any[] = [];
      const childDirectories: any[] = [];

      try {
        for await (const entry of handle.values()) {
          if (!silent && syncCancelledRef.current) {
            return;
          }
          scannedEntries += 1;
          if (scannedEntries % SCAN_ENTRY_YIELD_INTERVAL === 0) {
            await yieldToMain();
          }

          const nameLower = String(entry.name || '').toLowerCase();
          if (entry.kind === 'file') {
            if (isSupportedBookName(nameLower)) {
              pendingFileHandles.push(entry);
              if (pendingFileHandles.length >= FILE_HANDLE_BATCH_SIZE) {
                const batch = pendingFileHandles;
                pendingFileHandles = [];
                yield* flushFileHandleBatch(batch, currentRelDir);
                await yieldToMain();
              }
            }
          } else if (entry.kind === 'directory') {
            if (!nameLower.startsWith('.') && !SKIP_DIRS.has(nameLower)) {
              childDirectories.push(entry);
            }
          }
        }
      } catch (err: any) {
        // Re-throw top-level permission/missing errors so caller can prompt properly; skip inaccessible subfolders
        if (depth === 0) throw err;
      }

      if (pendingFileHandles.length > 0 && (silent || !syncCancelledRef.current)) {
        yield* flushFileHandleBatch(pendingFileHandles, currentRelDir);
      }

      for (const subDir of childDirectories) {
        if (!silent && syncCancelledRef.current) {
          return;
        }
        try {
          const nextRel = currentRelDir ? `${currentRelDir}/${subDir.name}` : subDir.name;
          yield* readDirectoryRecursive(subDir, depth + 1, nextRel);
        } catch {
          // Skip unreadable subdirectories without aborting the batch scan
        }
      }
    }

    try {
      const rootRel = dirHandle?.name ? String(dirHandle.name) : '';
      for await (const { file, relDir } of readDirectoryRecursive(dirHandle, 0, rootRel)) {
        if (!silent && syncCancelledRef.current) {
          break;
        }
        if (relDir) {
          folderPathMap.set(file, relDir);
        }
        gatheredFiles.push(file);

        if (
          !silent &&
          (gatheredFiles.length === 1 ||
            gatheredFiles.length % UI_PROGRESS_BATCH_SIZE === 0 ||
            gatheredFiles.length >= remainingSlots)
        ) {
          setSyncState({
            isSyncing: true,
            phase: 'scanning',
            current: gatheredFiles.length,
            total: 0,
            currentFile: file.name
          });
          await yieldToMain();
        }

        if (gatheredFiles.length >= remainingSlots) {
          break;
        }
      }

      if (!silent && syncCancelledRef.current) {
        setSyncState({ isSyncing: false, phase: 'scanning', current: 0, total: 0, currentFile: '' });
        showToast('⏹️ Escaneo de carpeta cancelado.');
        return;
      }

      if (gatheredFiles.length === 0) {
        if (!silent) {
          setSyncState({ isSyncing: false, phase: 'scanning', current: 0, total: 0, currentFile: '' });
          showToast('No se encontraron libros (.epub, .pdf, .txt, .md) en esa carpeta.');
        }
        return;
      }

      if (silent) {
        const existingKeys = new Set(
          latestBooksRef.current
            .filter((b) => b.fileName)
            .map((b) => `${b.fileName!.toLowerCase()}|${b.fileSize || ''}`)
        );
        const hasNewBooks = gatheredFiles.some(
          (f) => !existingKeys.has(`${f.name.toLowerCase()}|${formatBookFileSize(f.size)}`)
        );
        if (!hasNewBooks) return;
      }

      await processBatchBooks(gatheredFiles, { folderPathMap });
    } catch (err: any) {
      if (!silent) {
        setSyncState({ isSyncing: false, phase: 'scanning', current: 0, total: 0, currentFile: '' });
      }
      throw err;
    }
  };

  const syncFromDirectoryHandleRef = useRef(syncFromDirectoryHandle);
  syncFromDirectoryHandleRef.current = syncFromDirectoryHandle;

  // Native Android APK: Scan & auto-import all PDF/EPUB/TXT/MD files from device storage
  const syncFromNativeAndroidStorage = useCallback(
    async (options: { silent?: boolean } = {}) => {
      const { silent = false } = options;
      const bridge = typeof window !== 'undefined' ? (window as any).NekoAndroidStorage : undefined;
      if (!bridge || typeof bridge.scanBooks !== 'function') return;

      const hasPerm = typeof bridge.hasStoragePermission === 'function' && Boolean(bridge.hasStoragePermission());
      setNativeStorageGranted(hasPerm);
      if (!hasPerm) {
        if (!silent) setIsNativeStorageModalOpen(true);
        return;
      }

      const MAX_BOOKS = 2000;
      const remainingSlots = Math.max(0, MAX_BOOKS - latestBooksRef.current.length);
      if (remainingSlots === 0) {
        if (!silent) showToast('⚠️ Capacidad máxima alcanzada (2000 libros).');
        return;
      }

      if (!silent) {
        syncCancelledRef.current = false;
        setSyncState({
          isSyncing: true,
          phase: 'scanning',
          current: 0,
          total: 0,
          currentFile: 'Escaneando almacenamiento del dispositivo...'
        });
      }

      try {
        const rawJson = String(bridge.scanBooks() || '[]');
        const scanned: Array<{ name: string; path: string; size: number; lastModified?: number }> = JSON.parse(rawJson);

        const existingByKey = new Map<string, Book>();
        latestBooksRef.current.forEach((b) => {
          if (b.fileName) {
            existingByKey.set(`${b.fileName.toLowerCase()}|${b.fileSize || ''}`, b);
          }
        });
        const existingKeys = new Set(existingByKey.keys());

        const existingFolderUpdates = new Map<string, string>();
        const matchedExistingIds = new Set<string>();

        const pendingItems = scanned
          .filter((item) => {
            if (!item || typeof item.name !== 'string' || typeof item.path !== 'string') return false;
            const nameLower = item.name.toLowerCase();
            if (
              !nameLower.endsWith('.pdf') &&
              !nameLower.endsWith('.epub') &&
              !nameLower.endsWith('.txt') &&
              !nameLower.endsWith('.md')
            ) {
              return false;
            }
            if (item.path.includes('\0') || item.path.length > 2048) return false;
            const key = `${nameLower}|${formatBookFileSize(Number(item.size) || 0)}`;
            if (existingKeys.has(key)) {
              const existingBook = existingByKey.get(key);
              if (existingBook) {
                matchedExistingIds.add(existingBook.id);
                const folderFromAndroidPath = extractFolderHierarchy(item.path, item.name).folderPath;
                if (folderFromAndroidPath && folderFromAndroidPath !== existingBook.folderPath) {
                  existingFolderUpdates.set(existingBook.id, folderFromAndroidPath);
                }
              }
              return false;
            }
            existingKeys.add(key);
            return true;
          })
          .slice(0, remainingSlots);

        if (pendingItems.length === 0) {
          let organizedExistingCount = 0;
          let createdExistingCols = 0;
          if (!silent && (existingFolderUpdates.size > 0 || (matchedExistingIds.size > 0 && latestFolderOrganizeModeRef.current !== 'none'))) {
            let working = latestBooksRef.current.map((b) => {
              const nextPath = existingFolderUpdates.get(b.id);
              return nextPath ? { ...b, folderPath: nextPath } : b;
            });
            if (latestFolderOrganizeModeRef.current !== 'none' && matchedExistingIds.size > 0) {
              const orgRes = organizeBooksByMode({
                books: working,
                existingCollections: latestCollectionsRef.current,
                mode: latestFolderOrganizeModeRef.current,
                targetBookIds: matchedExistingIds
              });
              working = orgRes.updatedBooks;
              organizedExistingCount = orgRes.assignedBooksCount;
              createdExistingCols = orgRes.createdCollectionsCount;
              if (orgRes.createdCollectionsCount > 0) {
                latestCollectionsRef.current = orgRes.updatedCollections;
                setCollections(orgRes.updatedCollections);
              }
            }
            if (existingFolderUpdates.size > 0 || organizedExistingCount > 0 || createdExistingCols > 0) {
              setBooks(working);
              void saveBooksToDB(working);
            }
          }

          if (!silent) {
            setSyncState({ isSyncing: false, phase: 'scanning', current: 0, total: 0, currentFile: '' });
            if (organizedExistingCount > 0 || createdExistingCols > 0) {
              showToast(
                `📁 Escaneo listo: ${organizedExistingCount} libro(s) organizados en ${
                  createdExistingCols > 0 ? `${createdExistingCols} nueva(s) estantería(s)` : 'tus estanterías'
                }.`
              );
            } else {
              showToast(
                scanned.length > 0
                  ? `📚 Todos tus ${scanned.length} documentos ya están en la estantería.`
                  : 'No se encontraron documentos (.pdf, .epub, .txt) en el almacenamiento.'
              );
            }
          }
          return;
        }

        const filesToImport: File[] = [];
        const folderPathMap = new WeakMap<File, string>();
        for (let i = 0; i < pendingItems.length; i++) {
          if (!silent && syncCancelledRef.current) break;
          const entry = pendingItems[i];
          if (!silent) {
            setSyncState({
              isSyncing: true,
              phase: 'scanning',
              current: i + 1,
              total: pendingItems.length,
              currentFile: entry.name
            });
          }
          try {
            const resp = await fetch(`https://neko-local.book/file?path=${encodeURIComponent(entry.path)}`);
            if (!resp.ok) continue;
            const blob = await resp.blob();
            const lower = entry.name.toLowerCase();
            const mime = lower.endsWith('.pdf')
              ? 'application/pdf'
              : lower.endsWith('.epub')
                ? 'application/epub+zip'
                : 'text/plain';
            const fObj = new File([blob], entry.name, {
              type: mime,
              lastModified: entry.lastModified || Date.now()
            });
            if (entry.path) {
              folderPathMap.set(fObj, entry.path);
            }
            filesToImport.push(fObj);
          } catch {
            // Skip unreadable entry and continue syncing remaining books
          }
        }

        if (filesToImport.length > 0) {
          await processBatchBooksRef.current(filesToImport, { folderPathMap });
        } else if (!silent) {
          setSyncState({ isSyncing: false, phase: 'scanning', current: 0, total: 0, currentFile: '' });
        }
      } catch {
        if (!silent) {
          setSyncState({ isSyncing: false, phase: 'scanning', current: 0, total: 0, currentFile: '' });
          showToast('⚠️ No se pudo completar el escaneo del almacenamiento.');
        }
      }
    },
    [showToast]
  );

  const syncFromNativeAndroidStorageRef = useRef(syncFromNativeAndroidStorage);
  syncFromNativeAndroidStorageRef.current = syncFromNativeAndroidStorage;

  const handledIncomingFilesRef = useRef<Set<string>>(new Set());

  // Listen for native Android storage permission grant, incoming "Abrir con" books, shortcuts & auto-scan
  useEffect(() => {
    if (!nativeStorageAvailable) return;
    const bridge = (window as any).NekoAndroidStorage;

    const handlePermissionEvent = (ev: Event) => {
      const granted = Boolean((ev as CustomEvent)?.detail?.granted);
      setNativeStorageGranted(granted);
      setIsNativeStorageModalOpen(false);
      if (granted) {
        showToast('✅ Permiso concedido. Buscando todos tus PDF y EPUB...');
        void syncFromNativeAndroidStorageRef.current({ silent: false });
      } else {
        showToast('⚠️ Sin permiso de almacenamiento no se pueden escanear automáticamente.');
      }
    };

    const importIncomingAndroidBook = async (rawPayload: unknown) => {
      try {
        const parsed =
          typeof rawPayload === 'string'
            ? (JSON.parse(rawPayload) as { file?: string; name?: string; mime?: string; size?: number })
            : (rawPayload as { file?: string; name?: string; mime?: string; size?: number } | null);
        if (!parsed || typeof parsed.file !== 'string' || !parsed.file) return;
        if (handledIncomingFilesRef.current.has(parsed.file)) return;
        handledIncomingFilesRef.current.add(parsed.file);

        const safeName = typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name.trim() : parsed.file;
        const mime =
          typeof parsed.mime === 'string' && parsed.mime ? parsed.mime : 'application/octet-stream';
        const resp = await fetch(
          `https://neko-local.book/incoming?file=${encodeURIComponent(parsed.file)}`
        );
        if (!resp.ok) {
          showToast('⚠️ No se pudo abrir el archivo compartido.');
          return;
        }
        const blob = await resp.blob();
        const incomingFile = new File([blob], safeName, {
          type: mime,
          lastModified: Date.now()
        });
        await processBatchBooksRef.current([incomingFile], { autoOpenFirst: true });
      } catch {
        showToast('⚠️ No se pudo importar el libro abierto.');
      }
    };

    const handleIncomingBookEvent = (ev: Event) => {
      const detail = (ev as CustomEvent)?.detail;
      if (detail) {
        try {
          bridge?.consumePendingOpenedBook?.();
        } catch {}
        void importIncomingAndroidBook(detail);
      }
    };

    const runShortcutAction = (actionName: string) => {
      if (actionName === 'scan') {
        setCurrentView('library');
        setActiveBook(null);
        void syncFromNativeAndroidStorageRef.current({ silent: false });
      } else if (actionName === 'import') {
        setCurrentView('library');
        setActiveBook(null);
        window.setTimeout(() => {
          const input = document.getElementById('global-file-input') as HTMLInputElement | null;
          input?.click();
        }, 180);
      } else if (actionName === 'library') {
        setCurrentView('library');
        setActiveBook(null);
      }
    };

    const handleShortcutEvent = (ev: Event) => {
      const act = String((ev as CustomEvent)?.detail?.action || '');
      if (act) {
        try {
          bridge?.consumePendingShortcutAction?.();
        } catch {}
        runShortcutAction(act);
      }
    };

    window.addEventListener('neko-android-storage-permission', handlePermissionEvent);
    window.addEventListener('neko-android-open-book', handleIncomingBookEvent);
    window.addEventListener('neko-android-action', handleShortcutEvent);

    // Check if Android launched the app with an incoming book or launcher shortcut
    try {
      const pendingBook = bridge?.consumePendingOpenedBook?.();
      if (pendingBook) {
        void importIncomingAndroidBook(pendingBook);
      }
      const pendingAction = bridge?.consumePendingShortcutAction?.();
      if (pendingAction) {
        window.setTimeout(() => runShortcutAction(String(pendingAction)), 250);
      }
    } catch {}

    if (autoSyncFolderEnabled && nativeStorageGranted) {
      const timer = window.setTimeout(() => {
        lastAutoSyncTimestampRef.current = Date.now();
        void syncFromNativeAndroidStorageRef.current({ silent: true });
      }, 900);
      return () => {
        window.clearTimeout(timer);
        window.removeEventListener('neko-android-storage-permission', handlePermissionEvent);
        window.removeEventListener('neko-android-open-book', handleIncomingBookEvent);
        window.removeEventListener('neko-android-action', handleShortcutEvent);
      };
    }

    return () => {
      window.removeEventListener('neko-android-storage-permission', handlePermissionEvent);
      window.removeEventListener('neko-android-open-book', handleIncomingBookEvent);
      window.removeEventListener('neko-android-action', handleShortcutEvent);
    };
  }, [nativeStorageAvailable, nativeStorageGranted, autoSyncFolderEnabled, showToast]);

  // Restore saved linked folder handle and auto-sync new books on startup & when returning to app
  useEffect(() => {
    if (typeof window === 'undefined' || !('showDirectoryPicker' in window)) return;
    let active = true;

    const tryAutoSync = async (handle: any, delayMs = 0) => {
      if (!active || !handle || !autoSyncFolderEnabled) return;
      const now = Date.now();
      if (now - lastAutoSyncTimestampRef.current < 15000) return;

      try {
        if (typeof handle.queryPermission === 'function') {
          const perm = await handle.queryPermission({ mode: 'read' });
          if (!active) return;
          setLinkedFolderNeedsPermission(perm !== 'granted');
          if (perm === 'granted') {
            lastAutoSyncTimestampRef.current = Date.now();
            window.setTimeout(() => {
              if (active) {
                void syncFromDirectoryHandleRef.current(handle, { silent: true }).catch((err: any) => {
                  if (err?.name === 'NotFoundError') {
                    setLinkedFolderHandle(null);
                    setLinkedFolderNeedsPermission(false);
                    void clearLinkedFolderHandle();
                  }
                });
              }
            }, delayMs);
          }
        }
      } catch {}
    };

    void (async () => {
      const savedHandle = await getLinkedFolderHandle();
      if (!active || !savedHandle) return;
      setLinkedFolderHandle(savedHandle);
      await tryAutoSync(savedHandle, 900);
    })();

    const handleResumeSync = () => {
      if (document.visibilityState === 'hidden') return;
      if (linkedFolderHandle && autoSyncFolderEnabled) {
        void tryAutoSync(linkedFolderHandle, 250);
      } else if (nativeStorageAvailable && nativeStorageGranted && autoSyncFolderEnabled) {
        const now = Date.now();
        if (now - lastAutoSyncTimestampRef.current >= 15000) {
          lastAutoSyncTimestampRef.current = now;
          void syncFromNativeAndroidStorageRef.current({ silent: true });
        }
      }
    };

    window.addEventListener('focus', handleResumeSync);
    document.addEventListener('visibilitychange', handleResumeSync);

    return () => {
      active = false;
      window.removeEventListener('focus', handleResumeSync);
      document.removeEventListener('visibilitychange', handleResumeSync);
    };
  }, [linkedFolderHandle, autoSyncFolderEnabled, nativeStorageAvailable, nativeStorageGranted]);

  const handlePickAndLinkFolder = async () => {
    try {
      const dirHandle = await (window as any).showDirectoryPicker({
        id: 'neko-reader-storage-sync',
        mode: 'read'
      });
      setLinkedFolderHandle(dirHandle);
      setLinkedFolderNeedsPermission(false);
      await saveLinkedFolderHandle(dirHandle);
      await syncFromDirectoryHandle(dirHandle, { silent: false });
    } catch (err: any) {
      setSyncState({ isSyncing: false, phase: 'scanning', current: 0, total: 0, currentFile: '' });
      if (err?.name === 'AbortError') {
        return;
      }
      const isSecurityOrIframe =
        err?.name === 'SecurityError' || err?.name === 'NotAllowedError';
      setFolderFallbackPrompt(
        isSecurityOrIframe
          ? 'El navegador bloqueó el acceso directo a esa carpeta raíz del sistema (como Descargas o Documentos). Crea una subcarpeta como "Descargas/MisLibros" para auto-sincronizarla o selecciona varios libros directamente:'
          : 'No se pudo leer esa carpeta automáticamente. Selecciona varios libros a la vez o arrastra tu carpeta aquí:'
      );
    }
  };

  const handleSyncLinkedFolderNow = async () => {
    if (!linkedFolderHandle) return;
    setIsLinkedFolderModalOpen(false);
    try {
      if (typeof linkedFolderHandle.queryPermission === 'function') {
        let perm = await linkedFolderHandle.queryPermission({ mode: 'read' });
        if (perm !== 'granted' && typeof linkedFolderHandle.requestPermission === 'function') {
          perm = await linkedFolderHandle.requestPermission({ mode: 'read' });
        }
        if (perm !== 'granted') {
          setLinkedFolderNeedsPermission(true);
          showToast('⚠️ Se necesita permiso de lectura para sincronizar esa carpeta.');
          return;
        }
      }
      setLinkedFolderNeedsPermission(false);
      lastAutoSyncTimestampRef.current = Date.now();
      await syncFromDirectoryHandle(linkedFolderHandle, { silent: false });
    } catch (err: any) {
      setSyncState({ isSyncing: false, phase: 'scanning', current: 0, total: 0, currentFile: '' });
      if (err?.name === 'NotFoundError') {
        setLinkedFolderHandle(null);
        setLinkedFolderNeedsPermission(false);
        void clearLinkedFolderHandle();
        showToast('⚠️ Esa carpeta ya no existe o se movió. Selecciónala de nuevo.');
      } else {
        setFolderFallbackPrompt(
          'No se pudo acceder a la carpeta vinculada por permisos del navegador. Puedes seleccionar tus libros directamente:'
        );
      }
    }
  };

  const isRunningInIframe = () => {
    try {
      return typeof window !== 'undefined' && window.self !== window.top;
    } catch {
      return true;
    }
  };

  // Recursively extract files from dropped folders / files (works even inside iframes!)
  const extractFilesFromDataTransfer = async (
    dataTransfer: DataTransfer
  ): Promise<{ files: File[]; folderPathMap: WeakMap<File, string> }> => {
    const collected: File[] = [];
    const folderPathMap = new WeakMap<File, string>();
    const seen = new Set<string>();
    const pushUnique = (f: File, relDir?: string) => {
      const k = `${f.name}|${f.size}|${f.lastModified}`;
      if (!seen.has(k)) {
        seen.add(k);
        if (relDir) folderPathMap.set(f, relDir);
        collected.push(f);
      }
    };

    const readEntryRecursive = async (entry: any, depth = 0, parentDir = ''): Promise<void> => {
      if (!entry || depth > 12) return;
      if (entry.isFile) {
        await new Promise<void>((resolve) => {
          entry.file(
            (file: File) => {
              const pathHint = parentDir || (typeof entry.fullPath === 'string' ? entry.fullPath : '');
              pushUnique(file, pathHint);
              resolve();
            },
            () => resolve()
          );
        });
      } else if (entry.isDirectory) {
        const nextDir = parentDir ? `${parentDir}/${entry.name}` : String(entry.name || '');
        const reader = entry.createReader();
        const readAllBatch = async (): Promise<any[]> => {
          const all: any[] = [];
          while (true) {
            const batch: any[] = await new Promise((resolve) => {
              reader.readEntries(
                (entries: any[]) => resolve(entries || []),
                () => resolve([])
              );
            });
            if (!batch || batch.length === 0) break;
            all.push(...batch);
          }
          return all;
        };
        const entries = await readAllBatch();
        for (const child of entries) {
          await readEntryRecursive(child, depth + 1, nextDir);
        }
      }
    };

    const items = Array.from(dataTransfer.items || []);
    let usedEntryScanner = false;
    for (const item of items) {
      if (item.kind !== 'file') continue;
      const entry = (item as any).webkitGetAsEntry?.();
      if (entry) {
        usedEntryScanner = true;
        await readEntryRecursive(entry, 0, '');
      }
    }

    if (!usedEntryScanner || collected.length === 0) {
      for (const f of Array.from(dataTransfer.files || [])) {
        pushUnique(f);
      }
    }

    return { files: collected, folderPathMap };
  };

  // Internal Storage Directory Sync (Supports 2000 books automatic scanning on desktop, iframe & Android PWA)
  const isMobileSyncEnv =
    typeof navigator !== 'undefined' && /android|iphone|ipad|ipod/i.test(navigator.userAgent);

  const handleSyncInternalStorage = async () => {
    if (nativeStorageAvailable) {
      setIsNativeStorageModalOpen(true);
      return;
    }

    const inIframe = isRunningInIframe();

    if ('showDirectoryPicker' in window && !inIframe) {
      if (linkedFolderHandle) {
        setIsLinkedFolderModalOpen(true);
        return;
      }
      await handlePickAndLinkFolder();
      return;
    }

    if (inIframe) {
      setFolderFallbackPrompt(
        'En esta vista previa el navegador restringe el acceso automático a carpetas. Puedes seleccionar varios libros de golpe o arrastrar tu carpeta desde el explorador:'
      );
      return;
    }

    if (isMobileSyncEnv) {
      setFolderFallbackPrompt(
        'En navegador móvil Chrome/Safari el sistema no permite a páginas web escanear todo el almacenamiento automáticamente (solo la app Android APK tiene ese permiso global). Aquí puedes usar "Seleccionar Varios Libros" → entra a tu carpeta → mantén pulsado un libro → "Seleccionar todo" → Abrir.'
      );
      return;
    }

    setFolderFallbackPrompt(
      'Elige tu carpeta de libros o selecciona varios archivos (.epub, .pdf, .txt) de una sola vez:'
    );
  };

  const handlePickMultipleBooksFast = async () => {
    const win = window as any;
    const inIframe = isRunningInIframe();
    if (!inIframe && typeof win.showOpenFilePicker === 'function') {
      try {
        const handles = await win.showOpenFilePicker({
          multiple: true,
          types: [
            {
              description: 'Libros (.epub, .pdf, .txt, .md)',
              accept: {
                'application/epub+zip': ['.epub'],
                'application/pdf': ['.pdf'],
                'text/plain': ['.txt', '.md']
              }
            }
          ]
        });
        const files: File[] = [];
        for (const h of handles) {
          try {
            files.push(await h.getFile());
          } catch {}
        }
        if (files.length > 0) {
          await processBatchBooks(files);
        }
        return;
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
      }
    }
    const input = document.getElementById('global-file-input') as HTMLInputElement | null;
    input?.click();
  };

  const handleReorderBooks = (newBooks: Book[]) => {
    const ordered = newBooks.map((b, idx) => ({ ...b, shelfOrder: idx }));
    setBooks(ordered);
    void saveBooksToDB(ordered);
    showToast('✨ Orden guardado en la base de datos.');
  };

  // Open Book Biography / Detail Preview before entering Reader
  const handleOpenBook = (book: Book) => {
    setPreviewBookId(book.id);
  };

  // Enter Reader directly from BookDetailModal
  const handleEnterReaderFromPreview = (book: Book) => {
    setPreviewBookId(null);
    setActiveBook(book);
    setCurrentView('reader');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Update Book Metadata (Public API / PDF / Manual bio or cover edits)
  const handleUpdateBookMetadata = useCallback((updatedBook: Book, toastMsg?: string) => {
    setBooks((prev) => prev.map((b) => (b.id === updatedBook.id ? updatedBook : b)));
    setActiveBook((prev) => (prev && prev.id === updatedBook.id ? updatedBook : prev));
    if (toastMsg) showToast(toastMsg);
  }, [showToast]);

  // Favorite toggle
  const handleToggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setBooks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, favorite: !b.favorite } : b))
    );
  };

  // Delete Book
  const handleDeleteBook = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const target = books.find((b) => b.id === id);
    if (target) {
      setBookToDelete(target);
    }
  };

  const handleConfirmDeleteBook = async () => {
    if (!bookToDelete) return;
    const id = bookToDelete.id;
    await deleteFileFromDB(id);
    setBooks((prev) => prev.filter((b) => b.id !== id));
    if (activeBook?.id === id) {
      setActiveBook(null);
      setCurrentView('library');
    }
    setBookToDelete(null);
    showToast('Tomo eliminado de la biblioteca.');
  };

  // Change Category
  const handleChangeCategory = (
    id: string,
    cat: 'reading' | 'unread' | 'completed' | 'abandoned',
    e?: React.MouseEvent
  ) => {
    if (e) e.stopPropagation();
    setBooks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, category: cat } : b))
    );
  };

  // Add a quick manual book into Leído / Leyendo / Por leer
  const handleAddManualStatusBook = useCallback(
    (data: {
      title: string;
      author?: string;
      notes?: string;
      category: 'reading' | 'unread' | 'completed';
    }) => {
      const cleanTitle = data.title.trim();
      if (!cleanTitle) return;
      const cleanAuthor = data.author?.trim() || 'Autor desconocido';
      const cleanNotes = data.notes?.trim();
      const catLabel =
        data.category === 'completed'
          ? 'Leído'
          : data.category === 'reading'
            ? 'Leyendo'
            : 'Por leer';
      const newBook: Book = {
        id: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: cleanTitle,
        author: cleanAuthor,
        category: data.category,
        favorite: false,
        emoji: getSmartEmojiForTitle(cleanTitle),
        type: 'text',
        content: [
          `${cleanTitle}\nAutor: ${cleanAuthor}\nEstado: ${catLabel}${cleanNotes ? `\n\nNotas:\n${cleanNotes}` : ''}`
        ],
        coverGradient: getRandomGothicGradient(books.length),
        description: cleanNotes || undefined,
        metadataSource: 'manual',
        currentPage: 1,
        totalPages: 1,
        progressPercent: data.category === 'completed' ? 100 : 0,
        addedAt: Date.now()
      };
      setBooks((prev) => [newBook, ...prev]);
      showToast(`📚 "${cleanTitle}" añadido a ${catLabel}.`);
    },
    [books.length, showToast]
  );

  // Update Reading Progress (memoized so Reader doesn't re-bind handlers on every turn)
  const handleUpdateBookProgress = useCallback((
    bookId: string,
    curPage: number,
    totPages: number
  ) => {
    const safeTotal = Math.max(1, totPages);
    const percent = Math.min(100, Math.round((curPage / safeTotal) * 100));
    setBooks((prev) =>
      prev.map((b) => {
        if (b.id === bookId) {
          return {
            ...b,
            currentPage: curPage,
            totalPages: safeTotal,
            progressPercent: percent,
            category: percent === 100 ? 'completed' : b.category === 'unread' ? 'reading' : b.category,
            lastReadAt: Date.now()
          };
        }
        return b;
      })
    );
  }, []);

  // Record reading session duration and pages to statistics
  const handleRecordReadingSession = useCallback((minutes: number, pagesRead: number) => {
    if (!activeBook) return;
    const updated = logReadingSession(activeBook.id, activeBook.title, minutes, pagesRead);
    setReadingStats({ ...updated });
  }, [activeBook]);

  // Save Stickers for a page
  const handleSaveStickers = (pageKey: string, nextStickers: PageSticker[]) => {
    setStickers((prev) => ({
      ...prev,
      [pageKey]: nextStickers
    }));
  };

  // Save Highlights for a page
  const handleSaveHighlights = (pageKey: string, nextHighlights: TextHighlight[]) => {
    setHighlights((prev) => ({
      ...prev,
      [pageKey]: nextHighlights
    }));
  };

  // Save Inline Page Notes (💬 al lado de la línea)
  const handleSavePageNotes = useCallback((pageKey: string, nextNotes: PageNote[]) => {
    setPageNotes((prev) => {
      if (nextNotes.length === 0) {
        const copy = { ...prev };
        delete copy[pageKey];
        return copy;
      }
      return { ...prev, [pageKey]: nextNotes };
    });
  }, []);

  // Collections / Sagas handlers
  const handleCreateCollection = useCallback((name: string, emoji: string): BookCollection => {
    const newCol: BookCollection = {
      id: `col-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim(),
      emoji: emoji || '📚',
      createdAt: Date.now()
    };
    setCollections((prev) => [...prev, newCol]);
    showToast(`Colección "${newCol.name}" creada.`);
    return newCol;
  }, [showToast]);

  const handleDeleteCollection = useCallback((collectionId: string) => {
    setCollections((prev) => prev.filter((c) => c.id !== collectionId));
    setBooks((prev) =>
      prev.map((b) =>
        b.collectionIds?.includes(collectionId)
          ? { ...b, collectionIds: b.collectionIds.filter((id) => id !== collectionId) }
          : b
      )
    );
    showToast('Colección eliminada.');
  }, [showToast]);

  const handleToggleBookCollection = useCallback((bookId: string, collectionId: string) => {
    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== bookId) return b;
        const currentIds = b.collectionIds || [];
        const exists = currentIds.includes(collectionId);
        const nextIds = exists
          ? currentIds.filter((id) => id !== collectionId)
          : [...currentIds, collectionId];
        return { ...b, collectionIds: nextIds };
      })
    );
  }, []);

  const handleAssignBookToCollection = useCallback(
    (bookId: string, collectionId: string) => {
      const targetBook = latestBooksRef.current.find((b) => b.id === bookId);
      const targetCol = collections.find((c) => c.id === collectionId);
      if (!targetBook || !targetCol) return;

      const currentIds = targetBook.collectionIds || [];
      if (currentIds.includes(collectionId)) {
        showToast(`${targetCol.emoji} "${targetBook.title}" ya está en ${targetCol.name}.`);
        return;
      }

      const nextList = latestBooksRef.current.map((b) =>
        b.id === bookId
          ? { ...b, collectionIds: [...(b.collectionIds || []), collectionId] }
          : b
      );
      setBooks(nextList);
      void saveBooksToDB(nextList);
      showToast(`${targetCol.emoji} "${targetBook.title}" añadido a ${targetCol.name}.`);
    },
    [collections, showToast]
  );

  // Retroactively scan embedded EPUB series/author tags & organize existing library by Author or Series
  const handleOrganizeLibrary = useCallback(
    async (modeOverride?: FolderOrganizeMode) => {
      const mode = modeOverride ?? latestFolderOrganizeModeRef.current;
      if (modeOverride) {
        handleSetFolderOrganizeMode(modeOverride);
      }

      if (mode === 'none') {
        showToast('ℹ️ Auto-organización desactivada. Puedes elegir "Por Serie" o "Por Autor".');
        return;
      }

      const snapshot = [...latestBooksRef.current];
      if (snapshot.length === 0) {
        showToast('📚 Añade libros o escanea una carpeta para organizarlos.');
        return;
      }

      // Inspect local EPUB OPF metadata for books missing series or real author
      const epubsNeedingMeta = snapshot.filter(
        (b) => b.type === 'epub' && (!b.series || isGenericAuthor(b.author))
      );

      let workingBooks = snapshot;
      if (epubsNeedingMeta.length > 0) {
        try {
          const { parseEpubMetadataOnly } = await import('./utils/epubParser');
          const enrichedById = new Map<string, Book>();
          for (let i = 0; i < epubsNeedingMeta.length; i++) {
            const b = epubsNeedingMeta[i];
            try {
              const stored = await getFileFromDB(b.id);
              if (!stored) continue;
              const parsed = await parseEpubMetadataOnly(stored);
              const nextAuthor =
                isGenericAuthor(b.author) && parsed.author && !isGenericAuthor(parsed.author)
                  ? parsed.author
                  : b.author;
              const nextSeries = b.series || parsed.series;
              const nextSeriesIdx = b.seriesIndex ?? parsed.seriesIndex;
              if (
                nextAuthor !== b.author ||
                nextSeries !== b.series ||
                nextSeriesIdx !== b.seriesIndex
              ) {
                enrichedById.set(b.id, {
                  ...b,
                  author: nextAuthor,
                  series: nextSeries,
                  seriesIndex: nextSeriesIdx
                });
              }
            } catch {
              // Skip unreadable EPUB
            }
          }
          if (enrichedById.size > 0) {
            workingBooks = workingBooks.map((b) => enrichedById.get(b.id) || b);
          }
        } catch {
          // Ignore lazy parser load issues
        }
      }

      const res = organizeBooksByMode({
        books: workingBooks,
        existingCollections: latestCollectionsRef.current,
        mode
      });

      const modeLabel =
        mode === 'author' ? 'Autor' : mode === 'both' ? 'Autor y Serie' : 'Serie / Carpeta';

      if (!res.changed && workingBooks === snapshot) {
        showToast(`📚 Todos tus libros con datos de ${modeLabel} ya están organizados.`);
        return;
      }

      if (res.createdCollectionsCount > 0) {
        latestCollectionsRef.current = res.updatedCollections;
        setCollections(res.updatedCollections);
      }
      setBooks(res.updatedBooks);
      void saveBooksToDB(res.updatedBooks);

      if (res.assignedBooksCount > 0 || res.createdCollectionsCount > 0) {
        showToast(
          `✨ Organizado por ${modeLabel}: ${res.assignedBooksCount} libro(s) agrupados en ${
            res.createdCollectionsCount > 0
              ? `${res.createdCollectionsCount} nueva(s) estantería(s)`
              : 'tus estanterías'
          }.`
        );
      } else {
        showToast(`📚 Metadatos de ${modeLabel} actualizados en tu biblioteca.`);
      }
    },
    [handleSetFolderOrganizeMode, showToast]
  );

  // Export & Import JSON Backup (Copia de seguridad completa)
  const handleExportBackup = useCallback(() => {
    try {
      const payload = {
        app: 'NekoLover Read',
        version: 1,
        exportedAt: new Date().toISOString(),
        collections,
        quotes,
        highlights,
        bookmarks,
        savedBookmarkDesigns,
        stickers,
        pageNotes,
        journalEntries,
        journalCategories,
        wishlist,
        readingStats,
        booksMeta: books.map((b) => ({
          id: b.id,
          title: b.title,
          author: b.author,
          type: b.type,
          fileName: b.fileName,
          fileSize: b.fileSize,
          category: b.category,
          favorite: b.favorite,
          collectionIds: b.collectionIds || [],
          currentPage: b.currentPage,
          totalPages: b.totalPages,
          progressPercent: b.progressPercent,
          genres: b.genres,
          description: b.description,
          publisher: b.publisher,
          publishedYear: b.publishedYear
        })),
        preferences: {
          theme: currentTheme,
          font: currentFont,
          isNightMode,
          readerMode,
          containerWidth,
          lineHeight,
          fontSize,
          shelfStyle,
          viewMode,
          headerConfig,
          shelfBgConfig,
          shelfDecorConfig
        }
      };
      const json = JSON.stringify(payload, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `nekolover-read-backup-${dateStamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('✨ Respaldo exportado correctamente (.json).');
    } catch {
      showToast('⚠️ No se pudo generar el archivo de respaldo.');
    }
  }, [
    collections,
    quotes,
    highlights,
    bookmarks,
    savedBookmarkDesigns,
    stickers,
    pageNotes,
    journalEntries,
    journalCategories,
    wishlist,
    readingStats,
    books,
    currentTheme,
    currentFont,
    isNightMode,
    readerMode,
    containerWidth,
    lineHeight,
    fontSize,
    shelfStyle,
    viewMode,
    headerConfig,
    shelfBgConfig,
    shelfDecorConfig,
    showToast
  ]);

  const handleImportBackup = useCallback(async (file: File) => {
    try {
      const MAX_BACKUP_BYTES = 25 * 1024 * 1024;
      if (file.size > MAX_BACKUP_BYTES) {
        showToast('⚠️ El archivo de respaldo supera el tamaño máximo seguro (25 MB).');
        return;
      }
      const text = await file.text();
      const parsed = safeJsonParse<Record<string, any> | null>(text, null, isPlainRecord);
      if (!parsed || (!Array.isArray(parsed.quotes) && !Array.isArray(parsed.collections) && !isPlainRecord(parsed.pageNotes) && !Array.isArray(parsed.journalEntries) && !Array.isArray(parsed.journalCategories) && !Array.isArray(parsed.wishlist))) {
        showToast('⚠️ El archivo no es un respaldo válido de NekoLover Read.');
        return;
      }

      if (Array.isArray(parsed.collections)) {
        const cleanCols: BookCollection[] = parsed.collections
          .filter((c: any) => isPlainRecord(c) && typeof c.id === 'string' && typeof c.name === 'string')
          .slice(0, 200)
          .map((c: any) => ({
            id: String(c.id).slice(0, 80),
            name: String(c.name).trim().slice(0, 80),
            emoji: typeof c.emoji === 'string' ? c.emoji.slice(0, 12) : '📚',
            createdAt: typeof c.createdAt === 'number' && Number.isFinite(c.createdAt) ? c.createdAt : Date.now()
          }));
        setCollections(cleanCols);
      }

      if (Array.isArray(parsed.quotes)) {
        const cleanQuotes: Quote[] = parsed.quotes
          .filter((q: any) => isPlainRecord(q) && typeof q.id === 'string' && typeof q.text === 'string')
          .slice(0, 5000)
          .map((q: any) => ({
            id: String(q.id).slice(0, 80),
            bookId: typeof q.bookId === 'string' ? q.bookId.slice(0, 80) : '',
            bookTitle: typeof q.bookTitle === 'string' ? q.bookTitle.slice(0, 200) : 'Libro',
            chapter: typeof q.chapter === 'string' ? q.chapter.slice(0, 140) : '',
            page: typeof q.page === 'number' && Number.isFinite(q.page) ? Math.max(1, q.page) : undefined,
            emotion: typeof q.emotion === 'string' ? q.emotion.slice(0, 40) : '✨',
            text: String(q.text).slice(0, 4000),
            comment: typeof q.comment === 'string' ? q.comment.slice(0, 2000) : undefined,
            createdAt: typeof q.createdAt === 'number' && Number.isFinite(q.createdAt) ? q.createdAt : Date.now()
          }));
        setQuotes(cleanQuotes);
      }

      if (isPlainRecord(parsed.highlights)) {
        const cleanHighlights: Record<string, TextHighlight[]> = {};
        const validColors = new Set(['pink', 'purple', 'lila', 'gris', 'rosa-pastel', 'rojo', 'gold', 'emerald']);
        for (const [k, list] of Object.entries(parsed.highlights).slice(0, 5000)) {
          if (!Array.isArray(list)) continue;
          const items: TextHighlight[] = list
            .filter((h: any) => isPlainRecord(h) && typeof h.id === 'string' && typeof h.text === 'string')
            .slice(0, 200)
            .map((h: any) => ({
              id: String(h.id).slice(0, 80),
              bookId: typeof h.bookId === 'string' ? h.bookId.slice(0, 80) : '',
              page: typeof h.page === 'number' && Number.isFinite(h.page) ? Math.max(1, Math.round(h.page)) : 1,
              text: String(h.text).slice(0, 1500),
              color: (validColors.has(String(h.color)) ? String(h.color) : 'gold') as TextHighlight['color'],
              createdAt: typeof h.createdAt === 'number' && Number.isFinite(h.createdAt) ? h.createdAt : Date.now()
            }));
          if (items.length > 0) cleanHighlights[String(k).slice(0, 120)] = items;
        }
        setHighlights(cleanHighlights);
      }

      const validBookmarkStyles = new Set<BookmarkStyleId>([
        'dark-romance-art',
        'fantasia-art',
        'kawaii-dark-art',
        'pergamino-antiguo',
        'fantasia-celestial',
        'obsidiana-gotica',
        'vainilla-fresa',
        'dark-reborn',
        'lila-pastel',
        'azul-cielo',
        'fantasia-dorada'
      ]);

      if (Array.isArray(parsed.bookmarks)) {
        const cleanBookmarks: Bookmark[] = parsed.bookmarks
          .filter((b: any) => isPlainRecord(b) && typeof b.id === 'string' && typeof b.bookId === 'string')
          .slice(0, 3000)
          .map((b: any) => ({
            id: String(b.id).slice(0, 80),
            bookId: String(b.bookId).slice(0, 80),
            bookTitle: typeof b.bookTitle === 'string' ? b.bookTitle.slice(0, 200) : 'Libro',
            page: typeof b.page === 'number' && Number.isFinite(b.page) ? Math.max(1, b.page) : 1,
            note: typeof b.note === 'string' ? b.note.slice(0, 500) : undefined,
            styleId:
              typeof b.styleId === 'string' && validBookmarkStyles.has(b.styleId as BookmarkStyleId)
                ? (b.styleId as BookmarkStyleId)
                : undefined,
            customDesignId: typeof b.customDesignId === 'string' ? b.customDesignId.slice(0, 80) : undefined,
            quoteText: typeof b.quoteText === 'string' ? b.quoteText.slice(0, 500) : undefined,
            label: typeof b.label === 'string' ? b.label.slice(0, 120) : undefined,
            createdAt: typeof b.createdAt === 'number' && Number.isFinite(b.createdAt) ? b.createdAt : Date.now()
          }));
        setBookmarks(cleanBookmarks);
      }

      if (Array.isArray(parsed.savedBookmarkDesigns)) {
        const cleanDesigns: SavedBookmarkDesign[] = parsed.savedBookmarkDesigns
          .filter((d: any) => isPlainRecord(d) && typeof d.id === 'string' && typeof d.styleId === 'string')
          .slice(0, 200)
          .map((d: any) => ({
            id: String(d.id).slice(0, 80),
            title: typeof d.title === 'string' ? d.title.slice(0, 100) : typeof d.name === 'string' ? d.name.slice(0, 100) : 'Diseño',
            quoteText: typeof d.quoteText === 'string' ? d.quoteText.slice(0, 500) : '',
            author: typeof d.author === 'string' ? d.author.slice(0, 120) : undefined,
            referenceLabel: typeof d.referenceLabel === 'string' ? d.referenceLabel.slice(0, 120) : undefined,
            comment: typeof d.comment === 'string' ? d.comment.slice(0, 500) : undefined,
            styleId: validBookmarkStyles.has(d.styleId as BookmarkStyleId)
              ? (d.styleId as BookmarkStyleId)
              : 'dark-reborn',
            includeComment: Boolean(d.includeComment),
            createdAt: typeof d.createdAt === 'number' && Number.isFinite(d.createdAt) ? d.createdAt : Date.now()
          }));
        setSavedBookmarkDesigns(cleanDesigns);
      }

      if (isPlainRecord(parsed.stickers)) {
        const cleanStickers: Record<string, PageSticker[]> = {};
        for (const [k, list] of Object.entries(parsed.stickers).slice(0, 3000)) {
          if (!Array.isArray(list)) continue;
          const items: PageSticker[] = list
            .filter((s: any) => isPlainRecord(s) && typeof s.id === 'string' && typeof s.emoji === 'string')
            .slice(0, 60)
            .map((s: any) => ({
              id: String(s.id).slice(0, 80),
              emoji: String(s.emoji).slice(0, 16),
              x: typeof s.x === 'number' && Number.isFinite(s.x) ? Math.max(0, Math.min(100, s.x)) : 50,
              y: typeof s.y === 'number' && Number.isFinite(s.y) ? Math.max(0, Math.min(100, s.y)) : 50,
              scale: typeof s.scale === 'number' && Number.isFinite(s.scale) ? Math.max(0.3, Math.min(3.5, s.scale)) : 1,
              rotation: typeof s.rotation === 'number' && Number.isFinite(s.rotation) ? Math.max(-360, Math.min(360, s.rotation)) : undefined,
              isLocked: Boolean(s.isLocked ?? s.locked)
            }));
          if (items.length > 0) cleanStickers[String(k).slice(0, 120)] = items;
        }
        setStickers(cleanStickers);
      }

      if (isPlainRecord(parsed.pageNotes)) {
        const cleanNotes: Record<string, PageNote[]> = {};
        for (const [k, list] of Object.entries(parsed.pageNotes).slice(0, 5000)) {
          if (!Array.isArray(list)) continue;
          const items: PageNote[] = list
            .filter((n: any) => isPlainRecord(n) && typeof n.id === 'string' && typeof n.note === 'string')
            .slice(0, 100)
            .map((n: any) => ({
              id: String(n.id).slice(0, 80),
              bookId: typeof n.bookId === 'string' ? n.bookId.slice(0, 80) : '',
              page: typeof n.page === 'number' && Number.isFinite(n.page) ? Math.max(1, Math.round(n.page)) : 1,
              lineText: typeof n.lineText === 'string' ? n.lineText.slice(0, 500) : '',
              note: String(n.note).slice(0, 4000),
              createdAt: typeof n.createdAt === 'number' && Number.isFinite(n.createdAt) ? n.createdAt : Date.now(),
              updatedAt: typeof n.updatedAt === 'number' && Number.isFinite(n.updatedAt) ? n.updatedAt : undefined
            }));
          if (items.length > 0) cleanNotes[String(k).slice(0, 120)] = items;
        }
        setPageNotes(cleanNotes);
      }

      if (Array.isArray(parsed.journalEntries)) {
        const validMoods = new Set<JournalMoodId>([
          'enamorada',
          'intrigada',
          'destrozada',
          'inspirada',
          'relajada',
          'emocionada'
        ]);
        const cleanJournal: JournalEntry[] = parsed.journalEntries
          .filter((j: any) => isPlainRecord(j) && typeof j.id === 'string' && (typeof j.content === 'string' || typeof j.title === 'string' || typeof j.bookTitle === 'string'))
          .slice(0, 3000)
          .map((j: any) => ({
            id: String(j.id).slice(0, 80),
            categoryId: typeof j.categoryId === 'string' ? j.categoryId.slice(0, 80) : undefined,
            date: typeof j.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(j.date) ? j.date : new Date().toISOString().slice(0, 10),
            title: typeof j.title === 'string' ? j.title.slice(0, 200) : 'Entrada',
            content: typeof j.content === 'string' ? j.content.slice(0, 10000) : '',
            bookId: typeof j.bookId === 'string' ? j.bookId.slice(0, 80) : undefined,
            bookTitle: typeof j.bookTitle === 'string' ? j.bookTitle.slice(0, 200) : undefined,
            bookAuthor: typeof j.bookAuthor === 'string' ? j.bookAuthor.slice(0, 140) : undefined,
            bookCover: typeof j.bookCover === 'string' ? sanitizeImageUrl(j.bookCover) || undefined : undefined,
            bookColor: typeof j.bookColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(j.bookColor) ? j.bookColor : undefined,
            mood: typeof j.mood === 'string' && validMoods.has(j.mood as JournalMoodId) ? (j.mood as JournalMoodId) : undefined,
            rating: typeof j.rating === 'number' && Number.isFinite(j.rating) ? Math.max(1, Math.min(5, Math.round(j.rating))) : undefined,
            pagesRead: typeof j.pagesRead === 'number' && Number.isFinite(j.pagesRead) && j.pagesRead > 0 ? Math.min(20000, Math.round(j.pagesRead)) : undefined,
            prompt: typeof j.prompt === 'string' ? j.prompt.slice(0, 300) : undefined,
            favoriteQuote: typeof j.favoriteQuote === 'string' ? j.favoriteQuote.slice(0, 2000) : undefined,
            createdAt: typeof j.createdAt === 'number' && Number.isFinite(j.createdAt) ? j.createdAt : Date.now(),
            updatedAt: typeof j.updatedAt === 'number' && Number.isFinite(j.updatedAt) ? j.updatedAt : undefined
          }));
        setJournalEntries(cleanJournal);
      }

      if (Array.isArray(parsed.journalCategories)) {
        const validMotifs = new Set<JournalCategoryMotif>([
          'dagger-roses',
          'mafia-crown',
          'moon-crystal',
          'rose-ribbon',
          'raven-key',
          'skull-candle',
          'stars-compass',
          'cat-quill'
        ]);
        const cleanCats: JournalCategory[] = parsed.journalCategories
          .filter((c: any) => isPlainRecord(c) && typeof c.id === 'string' && typeof c.name === 'string')
          .slice(0, 80)
          .map((c: any) => ({
            id: String(c.id).slice(0, 80),
            name: String(c.name).trim().slice(0, 60),
            subtitle: typeof c.subtitle === 'string' ? c.subtitle.slice(0, 120) : '',
            coverImage: typeof c.coverImage === 'string' ? sanitizeImageUrl(c.coverImage) || undefined : undefined,
            accentHex: typeof c.accentHex === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(c.accentHex.trim()) ? c.accentHex.trim() : '#d4af7a',
            bgFromHex: typeof c.bgFromHex === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(c.bgFromHex.trim()) ? c.bgFromHex.trim() : '#4c0519',
            bgToHex: typeof c.bgToHex === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(c.bgToHex.trim()) ? c.bgToHex.trim() : '#1b040b',
            motif: validMotifs.has(c.motif as JournalCategoryMotif) ? (c.motif as JournalCategoryMotif) : 'cat-quill',
            isCustom: Boolean(c.isCustom),
            createdAt: typeof c.createdAt === 'number' && Number.isFinite(c.createdAt) ? c.createdAt : undefined
          }));
        setJournalCategories(mergeJournalCategories(cleanCats));
      }

      if (Array.isArray(parsed.wishlist)) {
        const validPriorities = new Set<WishlistPriority>(['alta', 'media', 'baja']);
        const validFormats = new Set<WishlistFormat>(['cualquiera', 'epub', 'pdf', 'fisico']);
        const cleanWishlist: WishlistItem[] = parsed.wishlist
          .filter((w: any) => isPlainRecord(w) && typeof w.id === 'string' && typeof w.title === 'string')
          .slice(0, 2000)
          .map((w: any) => ({
            id: String(w.id).slice(0, 80),
            title: String(w.title).trim().slice(0, 180) || 'Libro deseado',
            author: typeof w.author === 'string' && w.author.trim() ? w.author.trim().slice(0, 120) : undefined,
            series: typeof w.series === 'string' && w.series.trim() ? w.series.trim().slice(0, 120) : undefined,
            format: typeof w.format === 'string' && validFormats.has(w.format as WishlistFormat)
              ? (w.format as WishlistFormat)
              : 'cualquiera',
            priority: typeof w.priority === 'string' && validPriorities.has(w.priority as WishlistPriority)
              ? (w.priority as WishlistPriority)
              : 'media',
            notes: typeof w.notes === 'string' && w.notes.trim() ? w.notes.trim().slice(0, 600) : undefined,
            acquired: Boolean(w.acquired),
            createdAt: typeof w.createdAt === 'number' && Number.isFinite(w.createdAt) ? w.createdAt : Date.now(),
            updatedAt: typeof w.updatedAt === 'number' && Number.isFinite(w.updatedAt) ? w.updatedAt : undefined
          }));
        setWishlist(cleanWishlist);
      }

      if (isPlainRecord(parsed.readingStats) && isPlainRecord(parsed.readingStats.dailyRecords) && Array.isArray(parsed.readingStats.sessions)) {
        const cleanDaily: ReadingStatsData['dailyRecords'] = {};
        for (const [dateKey, rec] of Object.entries(parsed.readingStats.dailyRecords).slice(0, 2000)) {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || !isPlainRecord(rec)) continue;
          const mins = typeof rec.minutes === 'number' && Number.isFinite(rec.minutes) ? Math.max(0, Math.min(1440 * 3, Math.round(rec.minutes))) : 0;
          const pgs = typeof rec.pages === 'number' && Number.isFinite(rec.pages) ? Math.max(0, Math.min(50000, Math.round(rec.pages))) : 0;
          const bookIds = Array.isArray(rec.bookIds)
            ? rec.bookIds.filter((id: unknown): id is string => typeof id === 'string').slice(0, 100).map((id) => id.slice(0, 80))
            : [];
          cleanDaily[dateKey] = { minutes: mins, pages: pgs, bookIds };
        }
        const cleanSessions: ReadingStatsData['sessions'] = parsed.readingStats.sessions
          .filter((s: unknown): s is Record<string, any> => isPlainRecord(s) && typeof s.id === 'string')
          .slice(0, 5000)
          .map((s) => ({
            id: String(s.id).slice(0, 80),
            bookId: typeof s.bookId === 'string' ? s.bookId.slice(0, 80) : '',
            bookTitle: typeof s.bookTitle === 'string' ? s.bookTitle.slice(0, 200) : 'Libro',
            minutes: typeof s.minutes === 'number' && Number.isFinite(s.minutes) ? Math.max(0, Math.min(1440 * 3, Math.round(s.minutes))) : 0,
            pagesRead: typeof s.pagesRead === 'number' && Number.isFinite(s.pagesRead) ? Math.max(0, Math.min(50000, Math.round(s.pagesRead))) : 0,
            timestamp: typeof s.timestamp === 'number' && Number.isFinite(s.timestamp) ? s.timestamp : Date.now()
          }));
        const rawStreak = parsed.readingStats.currentStreak;
        const rawLongest = parsed.readingStats.longestStreak;
        const rawLast = parsed.readingStats.lastActiveDate;
        const importedStats: ReadingStatsData = {
          dailyRecords: cleanDaily,
          sessions: cleanSessions,
          currentStreak: typeof rawStreak === 'number' && Number.isFinite(rawStreak) ? Math.max(0, Math.min(3650, Math.round(rawStreak))) : 0,
          longestStreak: typeof rawLongest === 'number' && Number.isFinite(rawLongest) ? Math.max(0, Math.min(3650, Math.round(rawLongest))) : 0,
          lastActiveDate: typeof rawLast === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rawLast) ? rawLast : ''
        };
        saveReadingStats(importedStats);
        setReadingStats(importedStats);
      }

      if (isPlainRecord(parsed.preferences)) {
        const p = parsed.preferences;
        const validThemes: ThemeId[] = [
          'kawaii-dark',
          'vanilla-fresa',
          'vanilla-fresa-claro',
          'azul-cielo-claro',
          'lila-claro',
          'nocturno',
          'brujita-lavanda',
          'carmesi-vampiro',
          'aventura-bosque',
          'galaxia-junior',
          'comic-pop',
          'hadas-rosa',
        ];
        if (typeof p.theme === 'string' && validThemes.includes(p.theme as ThemeId)) {
          setCurrentTheme(p.theme as ThemeId);
        }
        if (typeof p.font === 'string') {
          setCurrentFont(sanitizeFontFamily(p.font, "'Quicksand', sans-serif"));
        }
        if (typeof p.isNightMode === 'boolean') setIsNightMode(p.isNightMode);
        const validReaderModes: ReaderModeId[] = ['dark-oled', 'vanilla-fresa', 'sepia-pergamino', 'azul-abisal', 'papel-dia'];
        if (typeof p.readerMode === 'string' && validReaderModes.includes(p.readerMode as ReaderModeId)) {
          setReaderMode(p.readerMode as ReaderModeId);
          localStorage.setItem('nl_reader_mode', p.readerMode);
        }
        if (p.containerWidth === 'normal' || p.containerWidth === 'wide' || p.containerWidth === 'narrow') {
          setContainerWidth(p.containerWidth);
          localStorage.setItem('nl_container_width', p.containerWidth);
        }
        if (typeof p.lineHeight === 'number' && Number.isFinite(p.lineHeight)) {
          const clampedLh = Math.max(1.1, Math.min(3.0, p.lineHeight));
          setLineHeight(clampedLh);
          localStorage.setItem('nl_line_height', String(clampedLh));
        }
        if (typeof p.fontSize === 'number' && Number.isFinite(p.fontSize)) {
          const clampedFs = Math.max(12, Math.min(36, Math.round(p.fontSize)));
          setFontSize(clampedFs);
          localStorage.setItem('nl_font_size', String(clampedFs));
        }
        if (typeof p.shelfStyle === 'string') {
          const validStyles: ShelfStyle[] = [
            'kawaii-bat',
            'fantasy-gold',
            'dark-gothic',
            'wood-oak',
            'digital-neon',
            'kids-treehouse',
            'kids-galaxy',
            'kids-arcade',
            'kids-fairy',
          ];
          const rawImported: ShelfStyle = validStyles.includes(p.shelfStyle as ShelfStyle)
            ? (p.shelfStyle as ShelfStyle)
            : 'kawaii-bat';
          const nextStyle: ShelfStyle = !kidsMode.enabled && isKidsShelfStyle(rawImported)
            ? 'kawaii-bat'
            : kidsMode.enabled && !isKidsShelfStyle(rawImported)
            ? 'kids-fairy'
            : rawImported;
          setShelfStyle(nextStyle);
          localStorage.setItem('nl_shelf_style', nextStyle);
        }
        if (typeof p.viewMode === 'string') {
          const validModes: ShelfViewMode[] = ['mixed', 'covers', 'spines', 'stacks'];
          const nextMode: ShelfViewMode = validModes.includes(p.viewMode as ShelfViewMode)
            ? (p.viewMode as ShelfViewMode)
            : 'mixed';
          setViewMode(nextMode);
          localStorage.setItem('nl_shelf_view_mode', nextMode);
        }
        if (isPlainRecord(p.headerConfig)) {
          setHeaderConfig((prev) => {
            const hc = p.headerConfig;
            const next: HeaderButtonsConfig = {
              showNightMode: typeof hc.showNightMode === 'boolean' ? hc.showNightMode : prev.showNightMode,
              showMusic: typeof hc.showMusic === 'boolean' ? hc.showMusic : prev.showMusic,
              showTheme: typeof hc.showTheme === 'boolean' ? hc.showTheme : prev.showTheme,
              showStats: typeof hc.showStats === 'boolean' ? hc.showStats : prev.showStats,
              showQuotes: typeof hc.showQuotes === 'boolean' ? hc.showQuotes : prev.showQuotes,
              showBookmarks: typeof hc.showBookmarks === 'boolean' ? hc.showBookmarks : prev.showBookmarks
            };
            localStorage.setItem('nl_header_config', JSON.stringify(next));
            return next;
          });
        }
        if (isPlainRecord(p.shelfBgConfig)) {
          handleUpdateShelfBgConfig(p.shelfBgConfig as ShelfBackgroundConfig);
        }
        if (isPlainRecord(p.shelfDecorConfig)) {
          handleUpdateShelfDecorConfig(p.shelfDecorConfig as ShelfDecorConfig);
        }
      }

      // Merge reading progress, favorites, categories & collections onto matching books
      if (Array.isArray(parsed.booksMeta)) {
        const validCats = new Set(['reading', 'unread', 'completed', 'abandoned']);
        const metaById = new Map<string, any>();
        const metaByFileKey = new Map<string, any>();
        parsed.booksMeta.slice(0, 5000).forEach((m: any) => {
          if (!isPlainRecord(m)) return;
          if (m.id) metaById.set(String(m.id), m);
          if (m.fileName) {
            metaByFileKey.set(`${String(m.fileName).toLowerCase()}|${m.fileSize || ''}`, m);
          }
        });

        setBooks((prev) => {
          const updated = prev.map((b) => {
            const m =
              metaById.get(b.id) ||
              (b.fileName ? metaByFileKey.get(`${b.fileName.toLowerCase()}|${b.fileSize || ''}`) : undefined);
            if (!m) return b;
            return {
              ...b,
              category: typeof m.category === 'string' && validCats.has(m.category) ? (m.category as Book['category']) : b.category,
              favorite: typeof m.favorite === 'boolean' ? m.favorite : b.favorite,
              collectionIds: Array.isArray(m.collectionIds)
                ? m.collectionIds.filter((cid: unknown): cid is string => typeof cid === 'string').slice(0, 50)
                : b.collectionIds,
              currentPage:
                typeof m.currentPage === 'number' && Number.isFinite(m.currentPage)
                  ? Math.max(1, Math.round(m.currentPage))
                  : b.currentPage,
              totalPages:
                typeof m.totalPages === 'number' && Number.isFinite(m.totalPages)
                  ? Math.max(1, Math.round(m.totalPages))
                  : b.totalPages,
              progressPercent:
                typeof m.progressPercent === 'number' && Number.isFinite(m.progressPercent)
                  ? Math.max(0, Math.min(100, Math.round(m.progressPercent)))
                  : b.progressPercent,
              genres: Array.isArray(m.genres)
                ? m.genres.filter((g: unknown): g is string => typeof g === 'string').map((g: string) => g.slice(0, 48)).slice(0, 10)
                : b.genres,
              description: typeof m.description === 'string' ? sanitizeEpubHtml(m.description).slice(0, 4000) : b.description,
              publisher: typeof m.publisher === 'string' ? m.publisher.slice(0, 120) : b.publisher,
              publishedYear: typeof m.publishedYear === 'string' ? m.publishedYear.slice(0, 12) : b.publishedYear
            };
          });
          saveBooksToDB(updated);
          return updated;
        });
      }

      showToast('✨ Respaldo restaurado con éxito (notas, citas, colecciones y progreso).');
    } catch {
      showToast('⚠️ Error al leer el archivo de respaldo.');
    }
  }, [showToast]);

  // Save a custom created bookmark design for use inside Reader
  const handleSaveBookmarkDesign = useCallback((design: Omit<SavedBookmarkDesign, 'id' | 'createdAt'>) => {
    const newDesign: SavedBookmarkDesign = {
      ...design,
      id: `bmd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: Date.now()
    };
    setSavedBookmarkDesigns((prev) => [newDesign, ...prev]);
    showToast('🔖 Marcalibros guardado en tus diseños del lector.');
  }, [showToast]);

  // Place or update a visual Bookmark for current page
  const handlePlaceBookmark = useCallback((
    page: number,
    options?: {
      styleId?: BookmarkStyleId;
      customDesignId?: string;
      quoteText?: string;
      label?: string;
    }
  ) => {
    if (!activeBook) return;
    setBookmarks((prev) => {
      const existing = prev.find((bm) => bm.bookId === activeBook.id && bm.page === page);
      if (existing) {
        return prev.map((bm) =>
          bm.id === existing.id
            ? {
                ...bm,
                styleId: options?.styleId ?? bm.styleId,
                customDesignId: options?.customDesignId,
                quoteText: options?.quoteText,
                label: options?.label ?? bm.label
              }
            : bm
        );
      }
      const newBm: Bookmark = {
        id: `bm-${Date.now()}`,
        bookId: activeBook.id,
        bookTitle: activeBook.title,
        page,
        styleId: options?.styleId,
        customDesignId: options?.customDesignId,
        quoteText: options?.quoteText,
        label: options?.label,
        createdAt: Date.now()
      };
      return [newBm, ...prev];
    });
    showToast(`🔖 Marcalibros colocado en la página ${page}`);
  }, [activeBook, showToast]);

  // Remove bookmark from a page
  const handleRemoveBookmark = useCallback((page: number) => {
    if (!activeBook) return;
    setBookmarks((prev) => prev.filter((bm) => !(bm.bookId === activeBook.id && bm.page === page)));
    showToast(`Marcalibros de la página ${page} quitado.`);
  }, [activeBook, showToast]);

  // Toggle Bookmark for current page (fallback compatibility)
  const handleToggleBookmark = (page: number) => {
    if (!activeBook) return;
    const exists = bookmarks.find((bm) => bm.bookId === activeBook.id && bm.page === page);

    if (exists) {
      handleRemoveBookmark(page);
    } else {
      handlePlaceBookmark(page);
    }
  };

  // Select bookmark from drawer
  const handleSelectBookmark = (bookId: string, page: number) => {
    const targetBook = books.find((b) => b.id === bookId);
    if (targetBook) {
      setActiveBook({ ...targetBook, currentPage: page });
      setCurrentView('reader');
    }
  };

  // Save Quote
  const handleSaveQuote = (quoteData: Omit<Quote, 'id' | 'createdAt'>) => {
    const newQuote: Quote = {
      ...quoteData,
      id: `q-${Date.now()}`,
      createdAt: Date.now()
    };
    setQuotes((prev) => [newQuote, ...prev]);
    showToast('✨ Cita guardada en tu Baúl Literario.');
  };

  // Delete Quote
  const handleDeleteQuote = (id: string) => {
    setQuotes((prev) => prev.filter((q) => q.id !== id));
    showToast('Cita eliminada.');
  };

  // Reading Journal CRUD
  const handleCreateJournalEntry = useCallback(
    (entryData: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>) => {
      const nextEntry: JournalEntry = {
        ...entryData,
        id: `jrn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: Date.now()
      };
      setJournalEntries((prev) => [nextEntry, ...prev]);
      showToast('📔 Entrada guardada en tu Diario de Lectura.');
    },
    [showToast]
  );

  const handleUpdateJournalEntry = useCallback(
    (updated: JournalEntry) => {
      setJournalEntries((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
      showToast('✨ Entrada del diario actualizada.');
    },
    [showToast]
  );

  const handleDeleteJournalEntry = useCallback(
    (id: string) => {
      setJournalEntries((prev) => prev.filter((e) => e.id !== id));
      showToast('Entrada del diario eliminada.');
    },
    [showToast]
  );

  const handleCreateJournalCategory = useCallback(
    (catData: Omit<JournalCategory, 'id' | 'createdAt' | 'isCustom'>): JournalCategory => {
      const nextCat: JournalCategory = {
        ...catData,
        id: `jcat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        isCustom: true,
        createdAt: Date.now()
      };
      setJournalCategories((prev) => [...prev, nextCat]);
      showToast(`📔 Categoría "${nextCat.name}" creada.`);
      return nextCat;
    },
    [showToast]
  );

  const handleUpdateJournalCategory = useCallback(
    (updated: JournalCategory) => {
      setJournalCategories((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      showToast('🖼️ Portada de categoría actualizada.');
    },
    [showToast]
  );

  const handleDeleteJournalCategory = useCallback(
    (id: string) => {
      setJournalCategories((prev) => prev.filter((c) => c.id !== id));
      setJournalEntries((prev) =>
        prev.map((e) => (e.categoryId === id ? { ...e, categoryId: 'general' } : e))
      );
      showToast('Categoría eliminada.');
    },
    [showToast]
  );

  // Wishlist CRUD
  const handleCreateWishlistItem = useCallback(
    (itemData: Omit<WishlistItem, 'id' | 'createdAt' | 'updatedAt'>) => {
      const nextItem: WishlistItem = {
        ...itemData,
        id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: Date.now()
      };
      setWishlist((prev) => [nextItem, ...prev]);
      showToast('💫 Libro guardado en tu Lista de Deseos.');
    },
    [showToast]
  );

  const handleUpdateWishlistItem = useCallback(
    (updated: WishlistItem) => {
      setWishlist((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      showToast('✨ Lista de Deseos actualizada.');
    },
    [showToast]
  );

  const handleDeleteWishlistItem = useCallback(
    (id: string) => {
      setWishlist((prev) => prev.filter((item) => item.id !== id));
      showToast('Libro eliminado de la Lista de Deseos.');
    },
    [showToast]
  );

  const handleToggleWishlistAcquired = useCallback(
    (id: string) => {
      setWishlist((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const nextAcquired = !item.acquired;
          showToast(nextAcquired ? '✅ ¡Marcado como conseguido!' : '💫 Devuelto a libros por conseguir.');
          return { ...item, acquired: nextAcquired, updatedAt: Date.now() };
        })
      );
    },
    [showToast]
  );

  // Delete Bookmark
  const handleDeleteBookmark = (id: string) => {
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
    showToast('Marcador eliminado.');
  };

  // Restore Default Demo Books
  const handleRestoreDefaults = () => {
    setBooks(DEFAULT_BOOKS);
    setQuotes(DEFAULT_QUOTES);
    setStickers(DEFAULT_STICKERS);
    showToast('🐾 Clásicos Neko restaurados con éxito.');
  };

  // Trigger manual file scan from bookshelf
  const handleTriggerUpload = () => {
    void handlePickMultipleBooksFast();
  };

  // Check if active book's page is bookmarked
  const isCurrentPageBookmarked =
    activeBook &&
    bookmarks.some(
      (bm) => bm.bookId === activeBook.id && bm.page === (activeBook.currentPage || 1)
    );

  return (
    <div
      className="min-h-[100dvh] flex flex-col overflow-x-clip bg-[var(--bg-color)] text-[var(--text-main)] transition-colors duration-300"
      onDragOver={(e) => {
        if (e.dataTransfer?.types && Array.from(e.dataTransfer.types).includes('Files')) {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
        }
      }}
      onDrop={async (e) => {
        if (!e.dataTransfer?.types || !Array.from(e.dataTransfer.types).includes('Files')) return;
        e.preventDefault();
        const { files, folderPathMap } = await extractFilesFromDataTransfer(e.dataTransfer);
        if (files.length > 0) {
          setFolderFallbackPrompt(null);
          void processBatchBooks(files, { folderPathMap });
        }
      }}
    >
      {/* Offscreen visually-hidden file input (unrestricted accept so Android never greys out .epub files) */}
      <input
        id="global-file-input"
        type="file"
        multiple
        className="sr-only"
        onChange={(e) => {
          const picked = e.target.files ? Array.from(e.target.files) : [];
          e.target.value = '';
          if (picked.length > 0) {
            void processBatchBooks(picked);
          }
        }}
      />

      {/* Offscreen visually-hidden folder input for directory sync (desktop / iframe / compatible browsers) */}
      <input
        id="folder-sync-input"
        type="file"
        // @ts-ignore
        webkitdirectory=""
        // @ts-ignore
        directory=""
        multiple
        className="sr-only"
        onChange={(e) => {
          const picked = e.target.files ? Array.from(e.target.files) : [];
          e.target.value = '';
          if (picked.length === 0) {
            showToast('No se detectaron libros en esa carpeta. Prueba "Seleccionar Varios Libros".');
            return;
          }
          void processBatchBooks(picked);
        }}
      />

      {/* Internal Storage Sync Progress Modal */}
      {syncState.isSyncing && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#1a1726] border-2 border-purple-500/50 rounded-3xl p-6 max-w-md w-full shadow-[0_0_50px_rgba(168,85,247,0.3)] text-center space-y-4 animate-popIn">
            <div className="w-14 h-14 rounded-2xl bg-purple-500/20 text-purple-300 mx-auto flex items-center justify-center text-2xl shadow-inner animate-pulse">
              <FolderSync className="w-7 h-7 animate-spin" />
            </div>

            <div>
              <h3 className="dark-reborn-font font-bold text-lg text-white">
                {syncState.phase === 'scanning'
                  ? 'Escaneo Automático en Curso'
                  : 'Escaneando Libros a la Estantería'}
              </h3>
              <p className="text-xs text-purple-200/80 mt-1">
                {syncState.phase === 'scanning'
                  ? 'Buscando archivos .epub, .pdf, .txt y .md...'
                  : 'Guardando y organizando libros en tu biblioteca.'}
              </p>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1.5 text-left">
              <div className="flex justify-between text-xs font-mono text-[var(--accent-pink)]">
                <span>
                  {syncState.phase === 'scanning'
                    ? `${syncState.current} libro(s) encontrados`
                    : `Libro ${syncState.current} de ${syncState.total}`}
                </span>
                {syncState.phase === 'importing' && (
                  <span>{Math.round((syncState.current / Math.max(1, syncState.total)) * 100)}%</span>
                )}
              </div>
              <div className="w-full bg-black/60 h-2.5 rounded-full overflow-hidden border border-white/10">
                {syncState.phase === 'scanning' ? (
                  <div className="h-full w-1/2 bg-gradient-to-r from-purple-500 to-pink-500 animate-pulse rounded-full" />
                ) : (
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-150"
                    style={{ width: `${Math.round((syncState.current / Math.max(1, syncState.total)) * 100)}%` }}
                  />
                )}
              </div>
              <p className="text-[11px] text-[var(--text-muted)] truncate mt-1 font-mono">
                {syncState.currentFile}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                syncCancelledRef.current = true;
              }}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-red-500/30 border border-white/15 text-white transition cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Protected Folder / Installed App & Iframe Multi-File / Folder Drop Fallback Modal */}
      {folderFallbackPrompt && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#1a1726] border-2 border-purple-500/50 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 relative">
            <button
              type="button"
              onClick={() => setFolderFallbackPrompt(null)}
              className="absolute top-3.5 right-3.5 p-1.5 rounded-xl text-[var(--text-muted)] hover:text-white hover:bg-white/10 transition cursor-pointer"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-purple-500/20 text-purple-300 flex items-center justify-center shrink-0">
                <FolderSync className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-base text-white">Escaneo Automático y Manual</h3>
                <p className="text-[11px] text-[var(--text-muted)] leading-snug mt-0.5">
                  {folderFallbackPrompt}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => void handlePickMultipleBooksFast()}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition cursor-pointer"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Escaneo Manual (Elegir varios libros)</span>
              </button>

              {!isMobileSyncEnv && (
                <label
                  htmlFor="folder-sync-input"
                  className="w-full py-2.5 px-4 rounded-xl bg-black/50 border border-purple-400/40 hover:border-purple-400 text-purple-200 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <FolderSync className="w-4 h-4" />
                  <span>Escaneo Automático de Carpeta Completa</span>
                </label>
              )}

              {isMobileSyncEnv && (
                <p className="text-[11px] text-purple-200/80 bg-black/35 border border-purple-400/20 rounded-xl p-2.5 leading-relaxed">
                  📱 Consejo rápido: al tocar el botón de arriba, entra a tu carpeta, mantén pulsado un libro, elige <strong>Seleccionar todo</strong> y pulsa <strong>Abrir</strong>. Solo importaremos los libros nuevos.
                </p>
              )}

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  e.dataTransfer.dropEffect = 'copy';
                }}
                onDrop={async (e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const { files, folderPathMap } = await extractFilesFromDataTransfer(e.dataTransfer);
                  setFolderFallbackPrompt(null);
                  if (files.length > 0) {
                    void processBatchBooks(files, { folderPathMap });
                  } else {
                    showToast('No se detectaron libros en esa carpeta.');
                  }
                }}
                className="hidden sm:flex flex-col items-center justify-center gap-1 py-4 px-3 rounded-xl border-2 border-dashed border-purple-400/40 bg-black/35 text-center text-[11px] text-purple-200/85 hover:border-[var(--accent-pink)] transition"
              >
                <span className="font-semibold text-white">📁 O arrastra y suelta tu carpeta aquí</span>
                <span className="text-[10px] text-[var(--text-muted)]">
                  Escanea subcarpetas automáticamente y organiza por autor o serie
                </span>
              </div>

              {/* Organization Mode Selector */}
              <div className="rounded-xl bg-black/40 border border-white/10 p-2.5 space-y-1.5">
                <span className="block text-[11px] text-purple-200 font-semibold">
                  Organizar automáticamente al escanear:
                </span>
                <div className="grid grid-cols-4 gap-1">
                  {([
                    { id: 'series', label: '📚 Serie' },
                    { id: 'author', label: '✍️ Autor' },
                    { id: 'both', label: '✨ Ambos' },
                    { id: 'none', label: 'No' }
                  ] as const).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSetFolderOrganizeMode(opt.id)}
                      className={`py-1.5 px-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                        folderOrganizeMode === opt.id
                          ? 'bg-[var(--accent-pink)] text-black shadow-sm'
                          : 'bg-black/45 text-white/75 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Linked Folder Sync Modal (Desktop persistent directory handle) */}
      {isLinkedFolderModalOpen && linkedFolderHandle && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#1a1726] border-2 border-purple-500/50 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 relative">
            <button
              type="button"
              onClick={() => setIsLinkedFolderModalOpen(false)}
              className="absolute top-3.5 right-3.5 p-1.5 rounded-xl text-[var(--text-muted)] hover:text-white hover:bg-white/10 transition"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-purple-500/20 text-purple-300 flex items-center justify-center shrink-0">
                <FolderSync className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-base text-white">Escaneo Automático de Carpeta</h3>
                <p className="text-xs text-[var(--accent-pink)] font-mono truncate mt-0.5">
                  📁 {linkedFolderHandle.name || 'Biblioteca Local'}
                </p>
              </div>
            </div>

            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Escanea esta carpeta y subcarpetas automáticamente, guarda solo los archivos nuevos sin duplicados y organízalos por autor o serie.
            </p>

            <label className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 cursor-pointer">
              <span className="text-xs text-white font-semibold">
                Escaneo automático al abrir y volver a la app
              </span>
              <input
                type="checkbox"
                checked={autoSyncFolderEnabled}
                onChange={(e) => {
                  const next = e.target.checked;
                  setAutoSyncFolderEnabled(next);
                  try {
                    localStorage.setItem('nl_auto_sync_folder', next ? 'true' : 'false');
                  } catch {}
                }}
                className="accent-[var(--accent-pink)] w-4 h-4"
              />
            </label>

            <div className="rounded-xl bg-black/40 border border-white/10 p-2.5 space-y-1.5">
              <span className="block text-[11px] text-purple-200 font-semibold">
                Organizar automáticamente por:
              </span>
              <div className="grid grid-cols-4 gap-1">
                {([
                  { id: 'series', label: '📚 Serie' },
                  { id: 'author', label: '✍️ Autor' },
                  { id: 'both', label: '✨ Ambos' },
                  { id: 'none', label: 'No' }
                ] as const).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSetFolderOrganizeMode(opt.id)}
                    className={`py-1.5 px-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      folderOrganizeMode === opt.id
                        ? 'bg-[var(--accent-pink)] text-black shadow-sm'
                        : 'bg-black/45 text-white/75 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => void handleSyncLinkedFolderNow()}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition cursor-pointer"
              >
                <FolderSync className="w-4 h-4" />
                <span>Iniciar Escaneo Automático</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsLinkedFolderModalOpen(false);
                    void handlePickAndLinkFolder();
                  }}
                  className="py-2.5 px-3 rounded-xl bg-black/50 border border-purple-400/40 hover:border-purple-400 text-purple-200 font-bold text-xs transition cursor-pointer"
                >
                  Cambiar Carpeta
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsLinkedFolderModalOpen(false);
                    setLinkedFolderHandle(null);
                    setLinkedFolderNeedsPermission(false);
                    void clearLinkedFolderHandle();
                    showToast('Carpeta desvinculada.');
                  }}
                  className="py-2.5 px-3 rounded-xl bg-black/50 border border-rose-500/35 hover:border-rose-400 text-rose-300 font-bold text-xs transition cursor-pointer"
                >
                  Desvincular
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Native Android APK Full-Storage Auto-Sync Modal */}
      {isNativeStorageModalOpen && nativeStorageAvailable && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#1a1726] border-2 border-purple-500/50 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 relative">
            <button
              type="button"
              onClick={() => setIsNativeStorageModalOpen(false)}
              className="absolute top-3.5 right-3.5 p-1.5 rounded-xl text-[var(--text-muted)] hover:text-white hover:bg-white/10 transition"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-purple-500/20 text-purple-300 flex items-center justify-center shrink-0">
                <FolderSync className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-base text-white">
                  {nativeStorageGranted
                    ? 'Escaneo Automático Activo'
                    : 'Permiso de Escaneo Automático'}
                </h3>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                  {nativeStorageGranted
                    ? 'Escanea tus carpetas de PDF y EPUB y organízalos automáticamente por autor o serie.'
                    : 'Concede permiso una vez para que NekoLover Read detecte y organice todos los PDF y EPUB de tu almacenamiento.'}
                </p>
              </div>
            </div>

            {nativeStorageGranted && (
              <label className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 cursor-pointer">
                <span className="text-xs text-white font-semibold">
                  Escaneo automático al abrir la app
                </span>
                <input
                  type="checkbox"
                  checked={autoSyncFolderEnabled}
                  onChange={(e) => {
                    const next = e.target.checked;
                    setAutoSyncFolderEnabled(next);
                    try {
                      localStorage.setItem('nl_auto_sync_folder', next ? 'true' : 'false');
                    } catch {}
                  }}
                  className="accent-[var(--accent-pink)] w-4 h-4"
                />
              </label>
            )}

            <div className="rounded-xl bg-black/40 border border-white/10 p-2.5 space-y-1.5">
              <span className="block text-[11px] text-purple-200 font-semibold">
                Organizar automáticamente por:
              </span>
              <div className="grid grid-cols-4 gap-1">
                {([
                  { id: 'series', label: '📚 Serie' },
                  { id: 'author', label: '✍️ Autor' },
                  { id: 'both', label: '✨ Ambos' },
                  { id: 'none', label: 'No' }
                ] as const).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSetFolderOrganizeMode(opt.id)}
                    className={`py-1.5 px-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      folderOrganizeMode === opt.id
                        ? 'bg-[var(--accent-pink)] text-black shadow-sm'
                        : 'bg-black/45 text-white/75 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              {nativeStorageGranted ? (
                <button
                  type="button"
                  onClick={() => {
                    setIsNativeStorageModalOpen(false);
                    void syncFromNativeAndroidStorage({ silent: false });
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition cursor-pointer"
                >
                  <FolderSync className="w-4 h-4" />
                  <span>Iniciar Escaneo Automático</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (nativeStorageApi && typeof nativeStorageApi.requestStoragePermission === 'function') {
                      nativeStorageApi.requestStoragePermission();
                    }
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition cursor-pointer"
                >
                  <FolderSync className="w-4 h-4" />
                  <span>Conceder Permiso y Escanear PDF/EPUB</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setIsNativeStorageModalOpen(false);
                  void handlePickMultipleBooksFast();
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-black/50 border border-purple-400/40 hover:border-purple-400 text-purple-200 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Escaneo Manual (Elegir archivos)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Header - Ajustes, Tres Puntitos y Menú Escondido de Filtros arriba */}
      <Header
        currentView={currentView === 'reader' ? 'library' : currentView}
        onSwitchView={(view) => {
          if (view === 'bookmarks') {
            setIsBookmarksOpen(true);
          } else if (view === 'journal' && !isVip) {
            openVipModal('journal');
          } else {
            setCurrentView(view);
          }
        }}
        isVip={isVip}
        onOpenVipModal={(reason) => openVipModal(reason)}
        isLibraryFiltersOpen={isLibraryFiltersOpen}
        onToggleLibraryFilters={() => setIsLibraryFiltersOpen((prev) => !prev)}
        hasActiveLibraryFilters={hasActiveLibraryFilters}
        onSyncFolder={handleSyncInternalStorage}
        onTriggerUpload={handleTriggerUpload}
        onOpenAutoOrganize={() => {
          setCurrentView('library');
          setOpenAutoOrganizeTick((n) => n + 1);
        }}
        folderOrganizeMode={folderOrganizeMode}
        linkedFolderName={linkedFolderHandle?.name || null}
        linkedFolderNeedsPermission={linkedFolderNeedsPermission}
        nativeStorageGranted={nativeStorageGranted}
        quotesCount={quotes.length}
        journalCount={journalEntries.length}
        bookmarksCount={bookmarks.length}
        wishlistCount={wishlist.filter((w) => !w.acquired).length}
        isNightMode={isNightMode}
        onToggleNightMode={handleToggleNightMode}
        onOpenAudioModal={() => {
          if (!isVip) {
            openVipModal('music');
          } else {
            setIsAudioModalOpen(true);
          }
        }}
        isAudioPlaying={isAudioPlaying}
        onOpenThemeModal={() => setIsThemeModalOpen(true)}
        kidsModeEnabled={kidsMode.enabled}
        onOpenKidsModal={() => setIsKidsModalOpen(true)}
      />

      {/* 24-hour Christmas Open VIP Banner (automatically hides when window expires) */}
      {currentView !== 'reader' && <VipOpenPromoBanner />}

      {/* Main Content View Switcher */}
      <main className="flex-1 flex flex-col">
        {currentView === 'library' && (
          <Bookshelf
            books={books}
            collections={collections}
            onCreateCollection={handleCreateCollection}
            onDeleteCollection={handleDeleteCollection}
            onToggleBookCollection={handleToggleBookCollection}
            onAssignBookToCollection={handleAssignBookToCollection}
            onOpenBook={handleOpenBook}
            onToggleFavorite={handleToggleFavorite}
            onDeleteBook={handleDeleteBook}
            onChangeCategory={handleChangeCategory}
            onRestoreDefaults={handleRestoreDefaults}
            onTriggerUpload={handleTriggerUpload}
            onSyncFolder={handleSyncInternalStorage}
            folderOrganizeMode={folderOrganizeMode}
            onFolderOrganizeModeChange={handleSetFolderOrganizeMode}
            onOrganizeLibrary={handleOrganizeLibrary}
            linkedFolderName={linkedFolderHandle?.name || null}
            linkedFolderNeedsPermission={linkedFolderNeedsPermission}
            onResumeLinkedFolderSync={handleSyncLinkedFolderNow}
            nativeStorageAvailable={nativeStorageAvailable}
            nativeStorageGranted={nativeStorageGranted}
            onReorderBooks={handleReorderBooks}
            onNavigateToStats={() => setCurrentView('stats')}
            onOpenSettings={() => setCurrentView('settings')}
            onSwitchView={(view) => {
              if (view === 'bookmarks') {
                setIsBookmarksOpen(true);
              } else if (view === 'journal' && !isVip) {
                openVipModal('journal');
              } else {
                setCurrentView(view);
              }
            }}
            quotesCount={quotes.length}
            journalCount={journalEntries.length}
            bookmarksCount={bookmarks.length}
            wishlistCount={wishlist.filter((w) => !w.acquired).length}
            onOpenWishlist={() => setCurrentView('wishlist')}
            isNightMode={isNightMode}
            onToggleNightMode={handleToggleNightMode}
            onOpenThemeModal={() => setIsThemeModalOpen(true)}
            onOpenAudioModal={() => {
              if (!isVip) {
                openVipModal('music');
              } else {
                setIsAudioModalOpen(true);
              }
            }}
            isAudioPlaying={isAudioPlaying}
            headerConfig={headerConfig}
            shelfStyle={shelfStyle}
            onShelfStyleChange={(s) => {
              setShelfStyle(s);
              localStorage.setItem('nl_shelf_style', s);
            }}
            viewMode={viewMode}
            onViewModeChange={(m) => {
              setViewMode(m);
              localStorage.setItem('nl_shelf_view_mode', m);
            }}
            shelfBgConfig={shelfBgConfig}
            onUpdateShelfBgConfig={handleUpdateShelfBgConfig}
            shelfDecorConfig={shelfDecorConfig}
            onUpdateShelfDecorConfig={handleUpdateShelfDecorConfig}
            isVip={isVip}
            onOpenVipModal={() => openVipModal('shelf_bg')}
            onOpenVipPage={() => setCurrentView('vip')}
            christmasMode={false}
            filtersOpen={isLibraryFiltersOpen}
            onCloseFilters={() => setIsLibraryFiltersOpen(false)}
            onActiveFiltersChange={setHasActiveLibraryFilters}
            openAutoOrganizeTick={openAutoOrganizeTick}
            kidsMode={kidsMode}
            readingStats={readingStats}
            onOpenKidsModal={() => setIsKidsModalOpen(true)}
          />
        )}

        {currentView === 'reader' && activeBook && (
          <Suspense fallback={<div className="flex items-center justify-center py-24"><Loader2 className="w-7 h-7 animate-spin text-[var(--accent-pink)]" /></div>}>
            <Reader
              book={activeBook}
            onBackToLibrary={() => setCurrentView('library')}
            onOpenFontModal={() => setIsFontModalOpen(true)}
            onOpenThemeModal={() => setIsThemeModalOpen(true)}
            onOpenAddQuote={(selText) => {
              if (!isVip && quotes.length >= 3) {
                openVipModal('notes');
                showToast('👑 Límite de 3 notas alcanzado. Pásate a VIP ($2/mes) para notas infinitas.');
                return;
              }
              setQuoteSelectedText(selText);
              setIsAddQuoteOpen(true);
            }}
            onToggleBookmark={handleToggleBookmark}
            isBookmarked={!!isCurrentPageBookmarked}
            stickers={stickers}
            onSaveStickers={handleSaveStickers}
            highlights={highlights}
            onSaveHighlights={handleSaveHighlights}
            onUpdateBookProgress={handleUpdateBookProgress}
            currentFont={currentFont}
            onSelectFont={setCurrentFont}
            onOpenMusicShelf={() => {
              if (!isVip) {
                openVipModal('music');
              } else {
                setIsAudioModalOpen(true);
              }
            }}
            onRecordReadingSession={handleRecordReadingSession}
            readerMode={readerMode}
            onSelectReaderMode={(mode) => {
              setReaderMode(mode);
              localStorage.setItem('nl_reader_mode', mode);
            }}
            containerWidth={containerWidth}
            onSelectContainerWidth={(w) => {
              setContainerWidth(w);
              localStorage.setItem('nl_container_width', w);
            }}
            lineHeight={lineHeight}
            onSelectLineHeight={(lh) => {
              setLineHeight(lh);
              localStorage.setItem('nl_line_height', String(lh));
            }}
            fontSize={fontSize}
            onSelectFontSize={(fs) => {
              setFontSize(fs);
              localStorage.setItem('nl_font_size', String(fs));
            }}
              isVip={isVip}
              onOpenVipModal={openVipModal}
              quotesCount={quotes.length}
              pageNotes={pageNotes}
              onSavePageNotes={handleSavePageNotes}
              bookQuotes={quotes.filter((q) => q.bookId === activeBook.id)}
              bookBookmarks={bookmarks.filter((bm) => bm.bookId === activeBook.id)}
              savedBookmarkDesigns={savedBookmarkDesigns}
              onPlaceBookmark={handlePlaceBookmark}
              onRemoveBookmark={handleRemoveBookmark}
              onSaveBookmarkDesign={handleSaveBookmarkDesign}
              kidsModeEnabled={kidsMode.enabled}
            />
          </Suspense>
        )}

        {currentView === 'quotes' && (
          <Suspense fallback={<div className="flex items-center justify-center py-24"><Loader2 className="w-7 h-7 animate-spin text-[var(--accent-pink)]" /></div>}>
            <QuotesVault
              quotes={quotes}
              highlights={highlights}
              books={books}
              onOpenAddQuote={(defaultText?: string) => {
                if (!isVip && quotes.length >= 3) {
                  openVipModal('notes');
                  showToast('👑 Límite de 3 notas alcanzado. Pásate a VIP ($2/mes) para notas infinitas.');
                  return;
                }
                setQuoteSelectedText(defaultText);
                setIsAddQuoteOpen(true);
              }}
              onDeleteQuote={handleDeleteQuote}
              onDeleteHighlight={(pageKey, id) => {
                setHighlights((prev) => {
                  const next = (prev[pageKey] || []).filter((h) => h.id !== id);
                  if (next.length === 0) {
                    const copy = { ...prev };
                    delete copy[pageKey];
                    return copy;
                  }
                  return { ...prev, [pageKey]: next };
                });
                showToast('Subrayado eliminado.');
              }}
              onSaveBookmarkDesign={handleSaveBookmarkDesign}
              isVip={isVip}
              onOpenVipModal={() => openVipModal('notes')}
            />
          </Suspense>
        )}

        {currentView === 'journal' && (
          isVip ? (
            <Suspense fallback={<div className="flex items-center justify-center py-24"><Loader2 className="w-7 h-7 animate-spin text-[var(--accent-pink)]" /></div>}>
              <JournalView
                entries={journalEntries}
                categories={journalCategories}
                books={books}
                quotes={quotes}
                initialBookId={journalInitialBookId}
                onClearInitialBook={() => setJournalInitialBookId(null)}
                onCreateEntry={handleCreateJournalEntry}
                onUpdateEntry={handleUpdateJournalEntry}
                onDeleteEntry={handleDeleteJournalEntry}
                onCreateCategory={handleCreateJournalCategory}
                onUpdateCategory={handleUpdateJournalCategory}
                onDeleteCategory={handleDeleteJournalCategory}
                onOpenBook={(targetBook) => setPreviewBookId(targetBook.id)}
              />
            </Suspense>
          ) : (
            <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
              <div className="max-w-md w-full bg-[var(--card-bg)] border-2 border-amber-400/50 rounded-3xl p-6 text-center space-y-4 shadow-2xl">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-amber-500 to-pink-500 text-black flex items-center justify-center shadow-lg">
                  <Crown className="w-7 h-7 fill-black" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="dark-reborn-title text-xl font-bold text-amber-300">
                    Diario de Lectura VIP 👑
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    El Reading Journal con categorías personalizadas, registro manual y portadas/lomos a color es exclusivo para miembros del Club VIP ($2/mes).
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => openVipModal('journal')}
                    className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-pink-500 text-black font-extrabold text-xs cursor-pointer hover:opacity-95 transition"
                  >
                    Desbloquear VIP 👑
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentView('library')}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs cursor-pointer transition"
                  >
                    Volver a estantería
                  </button>
                </div>
              </div>
            </div>
          )
        )}

        {currentView === 'stats' && (
          <Suspense fallback={<div className="flex items-center justify-center py-24"><Loader2 className="w-7 h-7 animate-spin text-[var(--accent-pink)]" /></div>}>
            <StatsPanel
              stats={readingStats}
              books={books}
              wishlist={wishlist}
              onUpdateStats={setReadingStats}
              onNavigateToLibrary={() => setCurrentView('library')}
              onOpenBook={handleOpenBook}
              onChangeBookCategory={(id, category) => handleChangeCategory(id, category)}
              onAddManualBook={handleAddManualStatusBook}
              onCreateWishlistItem={handleCreateWishlistItem}
              onOpenWishlist={() => setCurrentView('wishlist')}
              onToggleWishlistAcquired={handleToggleWishlistAcquired}
              isVip={isVip}
              onOpenVipModal={openVipModal}
              kidsMode={kidsMode}
            />
          </Suspense>
        )}

        {currentView === 'wishlist' && (
          <Suspense fallback={<div className="flex items-center justify-center py-24"><Loader2 className="w-7 h-7 animate-spin text-[var(--accent-pink)]" /></div>}>
            <WishlistView
              items={wishlist}
              onCreateItem={handleCreateWishlistItem}
              onUpdateItem={handleUpdateWishlistItem}
              onDeleteItem={handleDeleteWishlistItem}
              onToggleAcquired={handleToggleWishlistAcquired}
              onOpenStats={() => setCurrentView('stats')}
            />
          </Suspense>
        )}

        {currentView === 'settings' && (
          <Suspense fallback={<div className="flex items-center justify-center py-24"><Loader2 className="w-7 h-7 animate-spin text-[var(--accent-pink)]" /></div>}>
            <SettingsView
              currentTheme={currentTheme}
              onSelectTheme={setCurrentTheme}
              currentFont={currentFont}
              onSelectFont={setCurrentFont}
              isNightMode={isNightMode}
              onToggleNightMode={handleToggleNightMode}
              readerMode={readerMode}
              onSelectReaderMode={(mode) => {
                setReaderMode(mode);
                localStorage.setItem('nl_reader_mode', mode);
              }}
              containerWidth={containerWidth}
              onChangeContainerWidth={(w: 'narrow' | 'normal' | 'wide') => {
                setContainerWidth(w);
                localStorage.setItem('nl_container_width', w);
              }}
              lineHeight={lineHeight}
              onChangeLineHeight={(lh: number) => {
                setLineHeight(lh);
                localStorage.setItem('nl_line_height', String(lh));
              }}
              fontSize={fontSize}
              onChangeFontSize={(fs: number) => {
                setFontSize(fs);
                localStorage.setItem('nl_font_size', String(fs));
              }}
              headerConfig={headerConfig}
              onUpdateHeaderConfig={(key: keyof HeaderButtonsConfig, value: boolean) => {
                setHeaderConfig((prev) => {
                  const updated = { ...prev, [key]: value };
                  localStorage.setItem('nl_header_config', JSON.stringify(updated));
                  return updated;
                });
              }}
              shelfStyle={shelfStyle}
              onChangeShelfStyle={(style: ShelfStyle) => {
                setShelfStyle(style);
                localStorage.setItem('nl_shelf_style', style);
              }}
              viewMode={viewMode}
              onChangeViewMode={(mode: ShelfViewMode) => {
                setViewMode(mode);
                localStorage.setItem('nl_shelf_view_mode', mode);
              }}
              shelfBgConfig={shelfBgConfig}
              onUpdateShelfBgConfig={handleUpdateShelfBgConfig}
              shelfDecorConfig={shelfDecorConfig}
              onUpdateShelfDecorConfig={handleUpdateShelfDecorConfig}
              onBack={() => setCurrentView('library')}
              onOpenLegalModal={handleOpenLegalModal}
              onOpenStats={() => setCurrentView('stats')}
              onOpenQuotes={() => setCurrentView('quotes')}
              quotesCount={quotes.length}
              highlightsCount={Object.values(highlights).reduce((acc, list) => acc + (list?.length || 0), 0)}
              pageNotesCount={Object.values(pageNotes).reduce((acc, list) => acc + (list?.length || 0), 0)}
              collectionsCount={collections.length}
              onExportBackup={handleExportBackup}
              onImportBackup={handleImportBackup}
              isVip={isVip}
              onOpenVipModal={openVipModal}
              kidsMode={kidsMode}
              onOpenKidsModal={() => setIsKidsModalOpen(true)}
            />
          </Suspense>
        )}

        {currentView === 'vip' && (
          <Suspense fallback={<div className="flex items-center justify-center py-24"><Loader2 className="w-7 h-7 animate-spin text-[var(--accent-pink)]" /></div>}>
            <VipClubPage
              onBack={() => setCurrentView('library')}
              onOpenLegalModal={handleOpenLegalModal}
              onSubscribed={() => {
                setIsVip(true);
                showToast('👑 ¡Membresía VIP Activada! Disfruta de música, fotos, tipografías y notas ilimitadas.');
              }}
            />
          </Suspense>
        )}
      </main>

      {/* Modals & Overlays */}
      <ThemeModal
        isOpen={isThemeModalOpen}
        onClose={() => setIsThemeModalOpen(false)}
        currentTheme={currentTheme}
        onSelectTheme={setCurrentTheme}
      />

      <FontModal
        isOpen={isFontModalOpen}
        onClose={() => setIsFontModalOpen(false)}
        currentFont={currentFont}
        onSelectFont={setCurrentFont}
        isVip={isVip}
        onOpenVipModal={() => openVipModal('fonts')}
      />

      <AddQuoteModal
        isOpen={isAddQuoteOpen}
        onClose={() => {
          setIsAddQuoteOpen(false);
          setQuoteSelectedText(undefined);
        }}
        onSaveQuote={handleSaveQuote}
        activeBook={activeBook}
        defaultText={quoteSelectedText}
        currentPage={activeBook?.currentPage || 1}
      />

      {isAudioModalOpen && (
        <Suspense fallback={null}>
          <MusicShelfModal
            isOpen={isAudioModalOpen}
            onClose={() => setIsAudioModalOpen(false)}
            onToast={showToast}
          />
        </Suspense>
      )}

      <BookmarksDrawer
        isOpen={isBookmarksOpen}
        onClose={() => setIsBookmarksOpen(false)}
        bookmarks={bookmarks}
        books={books}
        onSelectBookmark={handleSelectBookmark}
        onDeleteBookmark={handleDeleteBookmark}
      />

      {/* NekoLover VIP Club Subscription Modal ($2.00 USD/month - Solo PayPal) */}
      {isVipModalOpen && (
        <Suspense fallback={null}>
          <VipSubscriptionModal
            isOpen={isVipModalOpen}
            onClose={() => setIsVipModalOpen(false)}
            onSubscribed={() => {
              setIsVip(true);
              showToast('👑 ¡Membresía VIP Activada! Disfruta de música, fotos, tipografías y notas ilimitadas.');
            }}
            onOpenLegalModal={handleOpenLegalModal}
            featureReason={vipFeatureReason}
          />
        </Suspense>
      )}

      {/* Centro Legal y Transparencia Modal (Términos, Privacidad, Cookies, Reembolso, Auditoría) */}
      {isLegalModalOpen && (
        <Suspense fallback={null}>
          <LegalModal
            isOpen={isLegalModalOpen}
            onClose={() => setIsLegalModalOpen(false)}
            initialTab={legalModalTab}
          />
        </Suspense>
      )}

      {/* Banner de Consentimiento de Almacenamiento Local y Cookies */}
      <CookieConsentBanner
        onOpenLegalModal={handleOpenLegalModal}
      />

      {/* Pre-Reader Book Biography / Profile Modal */}
      {(() => {
        const previewBook = previewBookId ? books.find((b) => b.id === previewBookId) : null;
        if (!previewBook) return null;
        return (
          <Suspense fallback={null}>
            <BookDetailModal
              book={previewBook}
              collections={collections}
              onToggleBookCollection={handleToggleBookCollection}
              onCreateCollection={handleCreateCollection}
              quotesCountForBook={quotes.filter((q) => q.bookId === previewBook.id).length}
              bookmarksCountForBook={bookmarks.filter((bm) => bm.bookId === previewBook.id).length}
              journalCountForBook={journalEntries.filter((j) => j.bookId === previewBook.id).length}
              onClose={() => setPreviewBookId(null)}
              onEnterReader={handleEnterReaderFromPreview}
              isVip={isVip}
              onOpenJournalForBook={(targetBook) => {
                setPreviewBookId(null);
                if (!isVip) {
                  openVipModal('journal');
                  return;
                }
                setJournalInitialBookId(targetBook.id);
                setCurrentView('journal');
              }}
              onUpdateBook={handleUpdateBookMetadata}
              onToggleFavorite={handleToggleFavorite}
              onChangeCategory={handleChangeCategory}
            />
          </Suspense>
        );
      })()}

      {/* In-App Gothic Delete Book Confirmation Modal */}
      {bookToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm modal-animate">
          <div className="bg-[var(--card-bg)] border border-red-500/60 rounded-2xl p-6 max-w-sm w-full shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-500/20 border border-red-500/40 text-red-400 flex items-center justify-center mx-auto text-xl shadow-lg">
              🥀
            </div>
            <div>
              <h3 className="text-base font-bold text-white">¿Eliminar tomo de la estantería?</h3>
              <p className="text-xs text-[var(--text-muted)] mt-1.5 leading-relaxed">
                ¿Seguro que deseas eliminar <span className="text-[var(--accent-pink)] font-semibold font-cute">"{bookToDelete.title}"</span>? Se borrará de tus lecturas.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2.5 pt-2">
              <button
                onClick={() => setBookToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-white transition active:scale-95"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmDeleteBook}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-red-500 hover:bg-red-600 text-white transition shadow-lg flex items-center gap-1.5 active:scale-95"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Eliminar Definitivamente</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-sm z-50 bg-[var(--card-bg)] border border-[var(--accent-pink)] text-white px-4 py-3 rounded-2xl shadow-2xl modal-animate flex items-center space-x-2.5">
          <span className="text-lg shrink-0">🐾</span>
          <span className="text-xs font-semibold leading-snug">{toastMessage}</span>
        </div>
      )}

      <NewYear2027Modal
        isOpen={isNewYearModalOpen}
        onClose={handleCloseNewYearModal}
        onOpenStats={() => setCurrentView('stats')}
      />

      <KidsModeModal
        isOpen={isKidsModalOpen}
        onClose={() => setIsKidsModalOpen(false)}
        config={kidsMode}
        currentShelfStyle={shelfStyle}
        onApply={handleApplyKidsMode}
        onDisable={handleDisableKidsMode}
      />

      <OfflineIndicator />
    </div>
  );
}

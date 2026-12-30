import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { 
  ArrowLeft, 
  ChevronLeft, 
  ChevronRight, 
  Smile, 
  Feather, 
  Bookmark as BookmarkIcon, 
  Maximize2, 
  Minimize2, 
  ZoomIn, 
  ZoomOut, 
  X,
  Trash2,
  RotateCw,
  Sparkles,
  Headphones,
  Highlighter,
  Copy,
  Check,
  Pin,
  Unlock,
  Lightbulb,
  Plus,
  Minus,
  List,
  Search,
  MessageSquare,
  Moon,
  Edit3,
  BookOpen,
  MoreHorizontal,
  Upload,
  Volume2,
  VolumeX,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  LocateFixed
} from 'lucide-react';
import { Book, PageSticker, TextHighlight, HighlightColor, ReaderModeId, PageNote, Quote, Bookmark, BookmarkStyleId, SavedBookmarkDesign } from '../types';
import { KAWAII_STICKERS, FREE_CAT_STICKERS, KIDS_STICKER_PACKS, ALL_KIDS_STICKERS, READER_MODES } from '../data/defaultBooks';
import { getFileFromDB, saveFileToDB } from '../utils/db';
import { parseEpubFile, ParsedEpubChapter } from '../utils/epubParser';
import { ReadingSettingsModal, TtsVoiceOption } from './ReadingSettingsModal';
import { MusicShelfModal } from './MusicShelfModal';
import { musicPlayer } from '../utils/musicManager';
import { highlightHtmlSafely } from '../utils/sanitizeHtml';
import { BOOKMARK_THEMES, BookmarkModal, BookmarkPayload, getBookmarkThemeById } from './BookmarkModal';

interface TtsSegment {
  index: number;
  start: number;
  end: number;
  text: string;
}

const splitTextIntoTtsSegments = (rawText: string): TtsSegment[] => {
  if (!rawText) return [];
  const results: TtsSegment[] = [];
  const len = rawText.length;

  const pushSlice = (rawStart: number, rawEnd: number) => {
    let s = rawStart;
    let e = rawEnd;
    while (s < e && /\s/.test(rawText[s])) s++;
    while (e > s && /\s/.test(rawText[e - 1])) e--;
    if (e <= s) return;
    const spoken = rawText.slice(s, e).replace(/\s+/g, ' ').trim();
    if (!spoken) return;
    if (!/[A-Za-z0-9\u00C0-\u024F]/.test(spoken) && spoken.length < 4) return;
    results.push({
      index: results.length,
      start: s,
      end: e,
      text: spoken
    });
  };

  const splitLongRange = (rangeStart: number, rangeEnd: number) => {
    let cursor = rangeStart;
    const maxChunk = 145;
    while (cursor < rangeEnd) {
      while (cursor < rangeEnd && /\s/.test(rawText[cursor])) cursor++;
      if (cursor >= rangeEnd) break;
      if (rangeEnd - cursor <= maxChunk) {
        pushSlice(cursor, rangeEnd);
        break;
      }
      const windowEnd = Math.min(rangeEnd, cursor + maxChunk);
      const sub = rawText.slice(cursor, windowEnd);
      let splitRel = -1;
      const punctMatch = /[,;:—–](?=\s|$)/g;
      let m: RegExpExecArray | null;
      while ((m = punctMatch.exec(sub)) !== null) {
        if (m.index >= 45) splitRel = m.index + 1;
      }
      if (splitRel === -1) {
        const lastSpace = sub.lastIndexOf(' ');
        if (lastSpace >= 40) splitRel = lastSpace;
      }
      const cutAt = splitRel > 0 ? cursor + splitRel : windowEnd;
      pushSlice(cursor, cutAt);
      cursor = cutAt;
    }
  };

  let segStart = 0;
  for (let i = 0; i < len; i++) {
    const ch = rawText[i];
    if (ch === '\n') {
      splitLongRange(segStart, i);
      segStart = i + 1;
      continue;
    }
    if (ch === '.' || ch === '!' || ch === '?' || ch === '…') {
      let endPunct = i + 1;
      while (
        endPunct < len &&
        (rawText[endPunct] === '.' ||
          rawText[endPunct] === '!' ||
          rawText[endPunct] === '?' ||
          rawText[endPunct] === '…' ||
          rawText[endPunct] === '"' ||
          rawText[endPunct] === '»' ||
          rawText[endPunct] === '”' ||
          rawText[endPunct] === "'" ||
          rawText[endPunct] === ')' ||
          rawText[endPunct] === ']')
      ) {
        endPunct++;
      }
      const nextCh = rawText[endPunct];
      if (endPunct >= len || /\s/.test(nextCh)) {
        splitLongRange(segStart, endPunct);
        segStart = endPunct;
        i = endPunct - 1;
      }
    }
  }
  if (segStart < len) {
    splitLongRange(segStart, len);
  }

  if (results.length === 0 && rawText.trim().length > 0) {
    let s = 0;
    let e = rawText.length;
    while (s < e && /\s/.test(rawText[s])) s++;
    while (e > s && /\s/.test(rawText[e - 1])) e--;
    if (e > s) {
      results.push({
        index: 0,
        start: s,
        end: e,
        text: rawText.slice(s, e).replace(/\s+/g, ' ').trim()
      });
    }
  }

  return results;
};

interface EpubTextChunk {
  node?: Text;
  text: string;
  start: number;
  end: number;
}

const EPUB_BLOCK_TAGS = new Set([
  'P', 'DIV', 'SECTION', 'ARTICLE', 'HEADER', 'FOOTER', 'ASIDE', 'BLOCKQUOTE',
  'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI', 'TR', 'DT', 'DD', 'PRE', 'FIGCAPTION'
]);

const collectEpubTextMap = (root: HTMLElement): { rawText: string; chunks: EpubTextChunk[] } => {
  const chunks: EpubTextChunk[] = [];
  let cursor = 0;

  const appendBreakIfNeeded = () => {
    if (chunks.length === 0) return;
    const prev = chunks[chunks.length - 1];
    if (!prev.text.endsWith('\n')) {
      chunks.push({ text: '\n', start: cursor, end: cursor + 1 });
      cursor += 1;
    }
  };

  const walk = (node: Node) => {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      if (
        el.classList.contains('nl-inline-note-icon') ||
        el.hasAttribute('data-note-id') ||
        el.tagName === 'SCRIPT' ||
        el.tagName === 'STYLE'
      ) {
        return;
      }
      if (el.tagName === 'BR') {
        appendBreakIfNeeded();
        return;
      }
      const isBlock = EPUB_BLOCK_TAGS.has(el.tagName);
      if (isBlock) appendBreakIfNeeded();
      node.childNodes.forEach((child) => walk(child));
      if (isBlock) appendBreakIfNeeded();
    } else if (node.nodeType === Node.TEXT_NODE) {
      const textNode = node as Text;
      const val = textNode.nodeValue || '';
      if (val.length > 0) {
        chunks.push({ node: textNode, text: val, start: cursor, end: cursor + val.length });
        cursor += val.length;
      }
    }
  };

  walk(root);
  return { rawText: chunks.map((c) => c.text).join(''), chunks };
};

const sortTtsVoicesList = (voices: TtsVoiceOption[]): TtsVoiceOption[] => {
  const seen = new Set<string>();
  const deduped: TtsVoiceOption[] = [];
  for (const v of voices) {
    if (!v.id || seen.has(v.id)) continue;
    seen.add(v.id);
    deduped.push(v);
  }
  return deduped.sort((a, b) => {
    const aEs = a.lang.toLowerCase().startsWith('es') ? 0 : 1;
    const bEs = b.lang.toLowerCase().startsWith('es') ? 0 : 1;
    if (aEs !== bEs) return aEs - bEs;
    if (a.localService !== b.localService) return a.localService ? -1 : 1;
    return a.name.localeCompare(b.name, 'es');
  });
};

interface PdfTextItem {
  str: string;
  left: number;
  top: number;
  width: number;
  height: number;
  fontSize: number;
}

const extractPdfText = (textContent: any): string => {
  if (!textContent || !textContent.items || textContent.items.length === 0) return '';
  const items = textContent.items as any[];

  let result = '';
  let lastY: number | null = null;
  let lastX = 0;
  let lastWidth = 0;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const str = item.str || '';
    if (!str && !item.hasEOL) continue;

    const transform = item.transform || [];
    const currentY = transform[5] !== undefined ? Math.round(transform[5]) : null;
    const currentX = transform[4] !== undefined ? transform[4] : 0;

    if (lastY !== null && currentY !== null) {
      const yDiff = Math.abs(currentY - lastY);
      if (yDiff > 6) {
        if (yDiff > 16) {
          result += '\n\n';
        } else {
          result += '\n';
        }
      } else {
        const xGap = currentX - (lastX + lastWidth);
        if (xGap > 3 && !result.endsWith(' ') && !str.startsWith(' ')) {
          result += ' ';
        }
      }
    }

    result += str;
    lastY = currentY;
    lastX = currentX;
    lastWidth = item.width || 0;
  }

  return result.trim();
};

interface ReaderProps {
  book: Book;
  onBackToLibrary: () => void;
  onOpenFontModal?: () => void;
  onOpenThemeModal?: () => void;
  onOpenAddQuote: (selectedText?: string) => void;
  onToggleBookmark: (page: number) => void;
  isBookmarked: boolean;
  stickers: Record<string, PageSticker[]>;
  onSaveStickers: (pageKey: string, stickers: PageSticker[]) => void;
  highlights: Record<string, TextHighlight[]>;
  onSaveHighlights: (pageKey: string, highlights: TextHighlight[]) => void;
  onUpdateBookProgress: (bookId: string, currentPage: number, totalPages: number) => void;
  currentFont: string;
  onSelectFont?: (font: string) => void;
  onOpenMusicShelf?: () => void;
  onRecordReadingSession?: (minutes: number, pagesRead: number) => void;
  readerMode?: ReaderModeId;
  onSelectReaderMode?: (mode: ReaderModeId) => void;
  containerWidth?: 'normal' | 'wide' | 'narrow';
  onSelectContainerWidth?: (w: 'normal' | 'wide' | 'narrow') => void;
  lineHeight?: number;
  onSelectLineHeight?: (lh: number) => void;
  fontSize?: number;
  onSelectFontSize?: (fs: number) => void;
  isVip?: boolean;
  onOpenVipModal?: (reason?: 'music' | 'fonts' | 'shelf_bg' | 'stickers' | 'highlights' | 'notes') => void;
  quotesCount?: number;
  pageNotes?: Record<string, PageNote[]>;
  onSavePageNotes?: (pageKey: string, notes: PageNote[]) => void;
  bookQuotes?: Quote[];
  bookBookmarks?: Bookmark[];
  savedBookmarkDesigns?: SavedBookmarkDesign[];
  onPlaceBookmark?: (
    page: number,
    options?: {
      styleId?: BookmarkStyleId;
      customDesignId?: string;
      quoteText?: string;
      label?: string;
    }
  ) => void;
  onRemoveBookmark?: (page: number) => void;
  onSaveBookmarkDesign?: (design: Omit<SavedBookmarkDesign, 'id' | 'createdAt'>) => void;
  kidsModeEnabled?: boolean;
}

export const Reader: React.FC<ReaderProps> = ({
  book,
  onBackToLibrary,
  onOpenFontModal,
  onOpenThemeModal,
  onOpenAddQuote,
  onToggleBookmark,
  isBookmarked,
  stickers,
  onSaveStickers,
  highlights,
  onSaveHighlights,
  onUpdateBookProgress,
  currentFont,
  onSelectFont,
  onOpenMusicShelf,
  onRecordReadingSession,
  readerMode: propReaderMode,
  onSelectReaderMode,
  containerWidth: propContainerWidth,
  onSelectContainerWidth,
  lineHeight: propLineHeight,
  onSelectLineHeight,
  fontSize: propFontSize,
  onSelectFontSize,
  isVip,
  onOpenVipModal,
  quotesCount,
  pageNotes = {},
  onSavePageNotes,
  bookQuotes = [],
  bookBookmarks = [],
  savedBookmarkDesigns = [],
  onPlaceBookmark,
  onRemoveBookmark,
  onSaveBookmarkDesign,
  kidsModeEnabled = false,
}) => {
  const [currentPage, setCurrentPage] = useState<number>(book.currentPage || 1);
  const [totalPages, setTotalPages] = useState<number>(book.totalPages || 1);

  // Modals for Unified Kawaii Reading Settings & Music Shelf
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState<boolean>(false);
  const [isMusicModalOpen, setIsMusicModalOpen] = useState<boolean>(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(() => musicPlayer.isPlaying);
  const [isBookmarkPickerOpen, setIsBookmarkPickerOpen] = useState<boolean>(false);
  const [isChangingBookmarkStyle, setIsChangingBookmarkStyle] = useState<boolean>(false);
  const [selectedBookmarkStyleId, setSelectedBookmarkStyleId] = useState<BookmarkStyleId>('dark-romance-art');
  const [selectedCustomDesignId, setSelectedCustomDesignId] = useState<string | null>(null);
  const [readerBookmarkStudioPayload, setReaderBookmarkStudioPayload] = useState<BookmarkPayload | null>(null);
  const [readerBookmarkStudioStyleId, setReaderBookmarkStudioStyleId] = useState<BookmarkStyleId | undefined>(undefined);

  useEffect(() => {
    const unsub = musicPlayer.subscribe(() => {
      setIsMusicPlaying(musicPlayer.isPlaying);
    });
    return () => unsub();
  }, []);

  // Synchronized font size
  const [internalFontSize, setInternalFontSize] = useState<number>(() => {
    const saved = localStorage.getItem('nl_font_size');
    return saved ? Number(saved) : 18;
  });
  const fontSize = propFontSize ?? internalFontSize;
  const setFontSize = (sizeOrUpdater: any) => {
    const next = typeof sizeOrUpdater === 'function' ? sizeOrUpdater(fontSize) : sizeOrUpdater;
    setInternalFontSize(next);
    onSelectFontSize?.(next);
    localStorage.setItem('nl_font_size', String(next));
  };

  const [zoomLevel, setZoomLevel] = useState<number>(1.0);
  const [epubPages, setEpubPages] = useState<string[]>(book.content || []);

  const sessionStartRef = useRef<number>(Date.now());
  const pagesVisitedRef = useRef<Set<number>>(new Set([book.currentPage || 1]));
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isStickerDrawerOpen, setIsStickerDrawerOpen] = useState<boolean>(false);
  const [stickerMenuPosition, setStickerMenuPosition] = useState<{ left: number; top: number } | null>(null);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [activeStickerPack, setActiveStickerPack] = useState<string>('hadas');
  const [defaultStickerScale, setDefaultStickerScale] = useState<number>(() => {
    const saved = localStorage.getItem('nl_default_sticker_scale');
    return saved ? Number(saved) : 1.0;
  });
  const [loadingFile, setLoadingFile] = useState<boolean>(false);
  const [pdfPageLoading, setPdfPageLoading] = useState<boolean>(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isMissingFileError, setIsMissingFileError] = useState<boolean>(false);
  const [reloadNonce, setReloadNonce] = useState<number>(0);
  const relinkFileInputRef = useRef<HTMLInputElement | null>(null);

  // PDF Text Reflow (acomodar letras al ampliar) & Text Layer para selección y marcado directo
  const [pdfReflowMode, setPdfReflowMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('nl_pdf_reflow_mode');
    return saved !== null ? saved === 'true' : true;
  });
  const [pdfPageText, setPdfPageText] = useState<string>('');
  const [pdfRenderedTextPage, setPdfRenderedTextPage] = useState<number>(0);
  const [pdfTextItems, setPdfTextItems] = useState<PdfTextItem[]>([]);
  const [pdfViewportDim, setPdfViewportDim] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  // Synchronized contrast reading mode
  const [internalReaderMode, setInternalReaderMode] = useState<ReaderModeId>(() => {
    return (localStorage.getItem('nl_reader_mode') as ReaderModeId) || 'dark-oled';
  });
  const readerMode = propReaderMode ?? internalReaderMode;
  const setReaderMode = (mode: ReaderModeId) => {
    setInternalReaderMode(mode);
    onSelectReaderMode?.(mode);
    localStorage.setItem('nl_reader_mode', mode);
  };

  // Synchronized line height
  const [internalLineHeight, setInternalLineHeight] = useState<number>(() => {
    const saved = localStorage.getItem('nl_line_height');
    return saved ? Number(saved) : 1.8;
  });
  const lineHeight = propLineHeight ?? internalLineHeight;
  const setLineHeight = (lh: number) => {
    setInternalLineHeight(lh);
    onSelectLineHeight?.(lh);
    localStorage.setItem('nl_line_height', String(lh));
  };

  // Synchronized container width / margins
  const [internalContainerWidth, setInternalContainerWidth] = useState<'normal' | 'wide' | 'narrow'>(() => {
    return (localStorage.getItem('nl_container_width') as any) || 'normal';
  });
  const containerWidth = propContainerWidth ?? internalContainerWidth;
  const setContainerWidth = (w: 'normal' | 'wide' | 'narrow') => {
    setInternalContainerWidth(w);
    onSelectContainerWidth?.(w);
    localStorage.setItem('nl_container_width', w);
  };

  // Floating text selection toolbar
  const [selectedText, setSelectedText] = useState<string>('');
  const [selectionPos, setSelectionPos] = useState<{ x: number; y: number } | null>(null);
  const [showColorPicker, setShowColorPicker] = useState<boolean>(false);
  const [toastHighlight, setToastHighlight] = useState<string | null>(null);
  const toastHighlightTimerRef = useRef<number | null>(null);
  useEffect(() => {
    if (!toastHighlight) return;
    if (toastHighlightTimerRef.current !== null) {
      window.clearTimeout(toastHighlightTimerRef.current);
    }
    toastHighlightTimerRef.current = window.setTimeout(() => {
      toastHighlightTimerRef.current = null;
      setToastHighlight(null);
    }, 3200);
    return () => {
      if (toastHighlightTimerRef.current !== null) {
        window.clearTimeout(toastHighlightTimerRef.current);
        toastHighlightTimerRef.current = null;
      }
    };
  }, [toastHighlight]);
  const [isPdfQuoteInputOpen, setIsPdfQuoteInputOpen] = useState(false);
  const [pdfQuoteDraft, setPdfQuoteDraft] = useState('');

  // Real book page flip animation direction
  const [flipDirection, setFlipDirection] = useState<'forward' | 'backward' | null>(null);

  // Screen WakeLock illumination
  const [isWakeLockActive, setIsWakeLockActive] = useState<boolean>(false);
  const wakeLockRef = useRef<any>(null);

  // Native Android APK Hardware Controls & Offline Voice Narration (TextToSpeech)
  const nativeAndroidBridge =
    typeof window !== 'undefined' ? (window as any).NekoAndroidStorage : undefined;
  const isAndroidNative =
    Boolean(nativeAndroidBridge) &&
    typeof nativeAndroidBridge.isAvailable === 'function' &&
    Boolean(nativeAndroidBridge.isAvailable());
  const [isReadingAloud, setIsReadingAloud] = useState<boolean>(false);
  const [isTtsPaused, setIsTtsPaused] = useState<boolean>(false);
  const [activeTtsSegment, setActiveTtsSegment] = useState<{
    page: number;
    index: number;
    start: number;
    end: number;
    text: string;
  } | null>(null);
  const [ttsSegmentTotal, setTtsSegmentTotal] = useState<number>(0);
  const [ttsVoices, setTtsVoices] = useState<TtsVoiceOption[]>([]);
  const [selectedTtsVoiceId, setSelectedTtsVoiceId] = useState<string>(() => {
    return localStorage.getItem('nl_tts_voice') || '';
  });
  const [ttsRate, setTtsRate] = useState<number>(() => {
    const saved = Number(localStorage.getItem('nl_tts_rate'));
    return Number.isFinite(saved) && saved >= 0.5 && saved <= 2.0 ? saved : 1.0;
  });
  const [ttsAutoFollow, setTtsAutoFollow] = useState<boolean>(() => {
    const saved = localStorage.getItem('nl_tts_auto_follow');
    return saved === null ? true : saved === 'true';
  });
  const [volumePageTurn, setVolumePageTurn] = useState<boolean>(() => {
    const saved = localStorage.getItem('nl_volume_page_turn');
    return saved === null ? true : saved === 'true';
  });
  const [androidBrightness, setAndroidBrightness] = useState<number>(() => {
    const saved = Number(localStorage.getItem('nl_android_brightness'));
    return Number.isFinite(saved) && (saved < 0 || (saved >= 0.05 && saved <= 1.0)) ? saved : -1;
  });

  // References
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const epubContainerRef = useRef<HTMLDivElement>(null);
  const pdfDocRef = useRef<any>(null);
  const pdfRenderSeqRef = useRef<number>(0);
  const pdfRenderTaskRef = useRef<any>(null);
  const pdfTextCacheRef = useRef<Map<number, string>>(new Map());
  const flipTimeoutRef = useRef<number | null>(null);
  const progressSyncTimerRef = useRef<number | null>(null);
  const latestProgressRef = useRef<{ bookId: string; page: number; total: number } | null>(null);
  const epubRenditionRef = useRef<any>(null);
  const epubBookRef = useRef<any>(null);
  const pageSwipeStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const pendingStickerSpotRef = useRef<{ x: number; y: number } | null>(null);
  const tapStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const lastTapRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const lastDoubleTapAtRef = useRef<number>(0);

  // 1. Índice de Capítulos & Buscador dentro del libro
  const [epubChapters, setEpubChapters] = useState<ParsedEpubChapter[]>([]);
  const [pdfOutline, setPdfOutline] = useState<{ title: string; page: number }[]>([]);
  const [isIndexDrawerOpen, setIsIndexDrawerOpen] = useState<boolean>(false);
  const [indexDrawerTab, setIndexDrawerTab] = useState<'chapters' | 'search' | 'notes'>('chapters');
  const [jumpPageInput, setJumpPageInput] = useState<string>('');
  const [bookSearchQuery, setBookSearchQuery] = useState<string>('');
  const [bookSearchResults, setBookSearchResults] = useState<{ page: number; snippet: string }[]>([]);
  const [isSearchingBook, setIsSearchingBook] = useState<boolean>(false);
  const [searchProgress, setSearchProgress] = useState<{ current: number; total: number } | null>(null);
  const searchSeqRef = useRef<number>(0);

  // 4. Notas inline con icono de mensaje pequeño (💬) al lado de la línea
  const [noteComposer, setNoteComposer] = useState<{ lineText: string; noteText: string; page: number } | null>(null);
  const [viewingNote, setViewingNote] = useState<PageNote | null>(null);
  const [editingNoteText, setEditingNoteText] = useState<string>('');
  const [isEditingViewingNote, setIsEditingViewingNote] = useState<boolean>(false);

  // 5. Temporizador de lectura / Modo Descanso Nocturno & Menú compacto de herramientas
  const [isMoreToolsOpen, setIsMoreToolsOpen] = useState<boolean>(false);
  const [sleepTimerRemainingSec, setSleepTimerRemainingSec] = useState<number | null>(null);
  const [sleepTimerStopMusic, setSleepTimerStopMusic] = useState<boolean>(true);
  const [isRestReminderOpen, setIsRestReminderOpen] = useState<boolean>(false);

  const pageKey = `${book.id}-p${currentPage}`;
  const currentPageStickers = stickers[pageKey] || [];
  const currentPageHighlights = highlights[pageKey] || [];
  const currentPageNotes = pageNotes[pageKey] || [];
  const currentPageBookmark = useMemo(
    () => bookBookmarks.find((bm) => bm.page === currentPage) || null,
    [bookBookmarks, currentPage]
  );
  const isPageMarked = isBookmarked || Boolean(currentPageBookmark);
  const currentReaderModeConfig = READER_MODES.find(m => m.id === readerMode) || READER_MODES[0];

  // Collect all inline notes belonging to the current book across all pages
  const allBookPageNotes = useMemo(() => {
    const prefix = `${book.id}-p`;
    const list: PageNote[] = [];
    Object.entries(pageNotes).forEach(([key, items]) => {
      if (key.startsWith(prefix) && Array.isArray(items)) {
        list.push(...items);
      }
    });
    return list.sort((a, b) => a.page - b.page || a.createdAt - b.createdAt);
  }, [pageNotes, book.id]);

  // Text selection handler
  const handleTextSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.toString().trim().length > 0) {
      const text = sel.toString().trim();
      setSelectedText(text);
      try {
        const range = sel.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        setSelectionPos({
          x: Math.max(12, Math.min(window.innerWidth - 240, rect.left + rect.width / 2 - 110)),
          y: Math.max(68, rect.top - 52)
        });
      } catch {
        setSelectionPos(null);
      }
    } else {
      setTimeout(() => {
        const active = window.getSelection();
        if (!active || active.toString().trim().length === 0) {
          setSelectionPos(null);
          setShowColorPicker(false);
        }
      }, 300);
    }
  };

  const handleAddHighlight = (color: HighlightColor) => {
    const isFreeColor = color === 'gold' || color === 'gris';
    if (!isFreeColor && !isVip) {
      onOpenVipModal?.('highlights');
      setToastHighlight('👑 Este color es exclusivo VIP ($2/mes). En el plan gratuito tienes amarillo y gris.');
      return;
    }
    if (!selectedText) return;
    const cleanText = selectedText.trim();
    if (!cleanText) return;

    const newHl: TextHighlight = {
      id: `hl-${Date.now()}`,
      bookId: book.id,
      page: currentPage,
      text: cleanText,
      color,
      createdAt: Date.now()
    };
    const nextList = [...(highlights[pageKey] || []), newHl];
    onSaveHighlights(pageKey, nextList);
    setSelectionPos(null);
    setShowColorPicker(false);
    setSelectedText('');
    window.getSelection()?.removeAllRanges();
    setToastHighlight('Frase subrayada directamente en el texto 🖍️');
    setTimeout(() => setToastHighlight(null), 2500);
  };


  // Inline Note composer & actions (💬 al lado de la línea)
  const handleOpenNoteComposer = (lineTextArg?: string) => {
    const clean = (lineTextArg || selectedText || '').trim();
    if (!clean) {
      setToastHighlight('Selecciona primero una línea o frase para colocar la nota 💬');
      setTimeout(() => setToastHighlight(null), 2400);
      return;
    }
    setNoteComposer({ lineText: clean, noteText: '', page: currentPage });
    setSelectionPos(null);
    setShowColorPicker(false);
    setSelectedText('');
    window.getSelection()?.removeAllRanges();
  };

  const handleSaveInlineNote = () => {
    if (!noteComposer) return;
    const trimmed = noteComposer.noteText.trim();
    if (!trimmed) {
      setToastHighlight('Escribe el texto de tu nota antes de finalizar ✍️');
      setTimeout(() => setToastHighlight(null), 2200);
      return;
    }
    const targetKey = `${book.id}-p${noteComposer.page}`;
    const newNote: PageNote = {
      id: `pnote-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      bookId: book.id,
      page: noteComposer.page,
      lineText: noteComposer.lineText,
      note: trimmed,
      createdAt: Date.now()
    };
    const nextList = [...(pageNotes[targetKey] || []), newNote];
    onSavePageNotes?.(targetKey, nextList);
    setNoteComposer(null);
    setToastHighlight('Nota guardada como 💬 al lado de la línea');
    setTimeout(() => setToastHighlight(null), 2600);
  };

  const handleUpdateViewingNote = () => {
    if (!viewingNote) return;
    const trimmed = editingNoteText.trim();
    if (!trimmed) return;
    const targetKey = `${book.id}-p${viewingNote.page}`;
    const updatedList = (pageNotes[targetKey] || []).map((n) =>
      n.id === viewingNote.id ? { ...n, note: trimmed, updatedAt: Date.now() } : n
    );
    onSavePageNotes?.(targetKey, updatedList);
    setViewingNote({ ...viewingNote, note: trimmed, updatedAt: Date.now() });
    setIsEditingViewingNote(false);
    setToastHighlight('Nota actualizada 💬');
    setTimeout(() => setToastHighlight(null), 2200);
  };

  const handleDeleteInlineNote = (note: PageNote) => {
    const targetKey = `${book.id}-p${note.page}`;
    const nextList = (pageNotes[targetKey] || []).filter((n) => n.id !== note.id);
    onSavePageNotes?.(targetKey, nextList);
    setViewingNote(null);
    setIsEditingViewingNote(false);
    setToastHighlight('Nota eliminada 🗑️');
    setTimeout(() => setToastHighlight(null), 2200);
  };

  // Subrayar citas, colocar íconos de nota (💬) y marcar texto en lectura por voz
  const renderPageTextContent = (
    rawText: string,
    pageHighlights: TextHighlight[],
    notesForPage: PageNote[],
    activeTtsRange?: { start: number; end: number } | null
  ): { nodes: React.ReactNode; unmatchedNotes: PageNote[] } => {
    if (!rawText) {
      return { nodes: rawText, unmatchedNotes: notesForPage };
    }

    const lowerRaw = rawText.toLowerCase();

    // 1. Locate inline note anchor end-offsets (attach 💬 cleanly beside the line)
    const noteMarkersByOffset = new Map<number, PageNote[]>();
    const matchedNoteIds = new Set<string>();

    (notesForPage || []).forEach((note) => {
      const rawLine = note.lineText?.trim();
      if (!rawLine || rawLine.length < 2) return;
      const firstLine = rawLine.split(/\r?\n/)[0]?.trim() || rawLine;
      const candidates = [
        rawLine.toLowerCase(),
        firstLine.toLowerCase(),
        firstLine.slice(0, 32).trim().toLowerCase()
      ].filter((c) => c.length >= 2);

      for (const candidate of candidates) {
        const idx = lowerRaw.indexOf(candidate);
        if (idx !== -1) {
          const endPos = idx + candidate.length;
          const existing = noteMarkersByOffset.get(endPos) || [];
          existing.push(note);
          noteMarkersByOffset.set(endPos, existing);
          matchedNoteIds.add(note.id);
          break;
        }
      }
    });

    const unmatchedNotes = (notesForPage || []).filter((n) => !matchedNoteIds.has(n.id));

    // 2. Build non-overlapping highlight spans
    interface MatchRange {
      start: number;
      end: number;
      color: HighlightColor;
      id: string;
      text: string;
    }

    const matches: MatchRange[] = [];
    (pageHighlights || []).forEach((hl) => {
      if (!hl.text || hl.text.trim().length === 0) return;
      const cleanSearch = hl.text.trim();
      const lowerSearch = cleanSearch.toLowerCase();
      let idx = lowerRaw.indexOf(lowerSearch);
      while (idx !== -1) {
        matches.push({
          start: idx,
          end: idx + cleanSearch.length,
          color: hl.color,
          id: hl.id,
          text: rawText.slice(idx, idx + cleanSearch.length)
        });
        idx = lowerRaw.indexOf(lowerSearch, idx + 1);
      }
    });

    matches.sort((a, b) => a.start - b.start);
    const nonOverlapping: MatchRange[] = [];
    let currentEnd = 0;
    for (const m of matches) {
      if (m.start >= currentEnd) {
        nonOverlapping.push(m);
        currentEnd = m.end;
      }
    }

    if (nonOverlapping.length === 0 && noteMarkersByOffset.size === 0 && !activeTtsRange) {
      return { nodes: rawText, unmatchedNotes };
    }

    const colorClasses: Record<HighlightColor, string> = {
      pink: 'bg-pink-500/40 border-b-2 border-pink-400 text-pink-100 px-1 py-0.5 rounded shadow-[0_0_10px_rgba(255,105,180,0.4)] font-medium',
      purple: 'bg-purple-500/40 border-b-2 border-purple-400 text-purple-100 px-1 py-0.5 rounded shadow-[0_0_10px_rgba(168,85,247,0.4)] font-medium',
      lila: 'bg-purple-300/40 border-b-2 border-purple-300 text-purple-100 px-1 py-0.5 rounded shadow-[0_0_10px_rgba(216,180,254,0.4)] font-medium',
      gris: 'bg-slate-400/40 border-b-2 border-slate-300 text-slate-100 px-1 py-0.5 rounded shadow-[0_0_10px_rgba(148,163,184,0.4)] font-medium',
      'rosa-pastel': 'bg-pink-300/40 border-b-2 border-pink-300 text-pink-50 px-1 py-0.5 rounded shadow-[0_0_10px_rgba(244,114,182,0.4)] font-medium',
      rojo: 'bg-red-500/40 border-b-2 border-red-500 text-red-100 px-1 py-0.5 rounded shadow-[0_0_10px_rgba(239,68,68,0.4)] font-medium',
      gold: 'bg-amber-500/40 border-b-2 border-amber-400 text-amber-100 px-1 py-0.5 rounded shadow-[0_0_10px_rgba(245,158,11,0.4)] font-medium',
      emerald: 'bg-emerald-500/40 border-b-2 border-emerald-400 text-emerald-100 px-1 py-0.5 rounded shadow-[0_0_10px_rgba(16,185,129,0.4)] font-medium'
    };

    const noteOffsets = Array.from(noteMarkersByOffset.keys()).sort((a, b) => a - b);

    const renderTextWithActiveTts = (
      segStart: number,
      segEnd: number,
      keyPrefix: string
    ): React.ReactNode => {
      if (segEnd <= segStart) return null;
      if (
        !activeTtsRange ||
        activeTtsRange.end <= segStart ||
        activeTtsRange.start >= segEnd
      ) {
        return rawText.slice(segStart, segEnd);
      }
      const overlapStart = Math.max(segStart, activeTtsRange.start);
      const overlapEnd = Math.min(segEnd, activeTtsRange.end);
      const parts: React.ReactNode[] = [];
      if (overlapStart > segStart) {
        parts.push(
          <React.Fragment key={`${keyPrefix}-pre-${segStart}`}>
            {rawText.slice(segStart, overlapStart)}
          </React.Fragment>
        );
      }
      parts.push(
        <span
          key={`${keyPrefix}-tts-${overlapStart}`}
          data-tts-active="true"
          className="nl-tts-active-span bg-amber-300/45 text-inherit rounded px-0.5 ring-2 ring-[var(--accent-pink)] shadow-[0_0_10px_rgba(255,105,180,0.45)] transition-colors duration-150"
        >
          {rawText.slice(overlapStart, overlapEnd)}
        </span>
      );
      if (overlapEnd < segEnd) {
        parts.push(
          <React.Fragment key={`${keyPrefix}-post-${overlapEnd}`}>
            {rawText.slice(overlapEnd, segEnd)}
          </React.Fragment>
        );
      }
      return parts;
    };

    const renderNoteBadge = (note: PageNote) => (
      <button
        key={`inline-note-${note.id}`}
        type="button"
        data-note-id={note.id}
        onClick={(e) => {
          e.stopPropagation();
          setViewingNote(note);
          setEditingNoteText(note.note);
          setIsEditingViewingNote(false);
        }}
        className="nl-inline-note-icon"
        title={`Nota: ${note.note.slice(0, 100)}`}
        aria-label="Ver nota de línea"
      >
        <span>💬</span>
      </button>
    );

    const emitPlainSegmentWithNotes = (segStart: number, segEnd: number, keyPrefix: string): React.ReactNode[] => {
      const out: React.ReactNode[] = [];
      let cursor = segStart;
      for (const offset of noteOffsets) {
        if (offset > segStart && offset <= segEnd) {
          if (offset > cursor) {
            out.push(
              <React.Fragment key={`${keyPrefix}-chunk-${cursor}`}>
                {renderTextWithActiveTts(cursor, offset, `${keyPrefix}-${cursor}`)}
              </React.Fragment>
            );
          }
          const notesHere = noteMarkersByOffset.get(offset) || [];
          notesHere.forEach((n) => out.push(renderNoteBadge(n)));
          cursor = offset;
        }
      }
      if (cursor < segEnd) {
        out.push(
          <React.Fragment key={`${keyPrefix}-tail-${cursor}`}>
            {renderTextWithActiveTts(cursor, segEnd, `${keyPrefix}-tail-${cursor}`)}
          </React.Fragment>
        );
      }
      return out;
    };

    const elements: React.ReactNode[] = [];
    let lastIndex = 0;

    // Emit any note anchored at offset 0 (rare)
    if (noteMarkersByOffset.has(0)) {
      (noteMarkersByOffset.get(0) || []).forEach((n) => elements.push(renderNoteBadge(n)));
    }

    nonOverlapping.forEach((range, i) => {
      if (range.start > lastIndex) {
        elements.push(...emitPlainSegmentWithNotes(lastIndex, range.start, `seg-${i}`));
      }
      const notesInsideEnd = noteOffsets.filter((off) => off > range.start && off <= range.end);
      elements.push(
        <mark
          key={`hl-${range.id}-${i}`}
          className={`${colorClasses[range.color] || colorClasses.pink} cursor-pointer transition-all inline mx-0.5 select-text hover:brightness-125`}
          title={`Frase subrayada en ${range.color}. Clic para guardar en Baúl de Citas.`}
          onClick={(e) => {
            e.stopPropagation();
            onOpenAddQuote(range.text);
          }}
        >
          {renderTextWithActiveTts(range.start, range.end, `hl-${i}`)}
        </mark>
      );
      notesInsideEnd.forEach((off) => {
        (noteMarkersByOffset.get(off) || []).forEach((n) => elements.push(renderNoteBadge(n)));
      });
      lastIndex = range.end;
    });

    if (lastIndex < rawText.length) {
      elements.push(...emitPlainSegmentWithNotes(lastIndex, rawText.length, 'seg-end'));
    }

    return { nodes: elements, unmatchedNotes };
  };

  // Memoize sanitized + highlighted EPUB HTML + inline note message bubbles
  const rawCurrentEpubHtml =
    book.type === 'epub'
      ? epubPages[currentPage - 1] ||
        (book.content && book.content[currentPage - 1]) ||
        '<p class="text-center py-12 opacity-60">Cargando página de lectura...</p>'
      : '';

  const renderedEpubHtml = useMemo(() => {
    if (book.type !== 'epub') return '';
    return highlightHtmlSafely(rawCurrentEpubHtml, currentPageHighlights, currentPageNotes);
  }, [book.type, rawCurrentEpubHtml, currentPageHighlights, currentPageNotes]);

  // Flush any pending progress update on unmount
  useEffect(() => {
    return () => {
      if (progressSyncTimerRef.current !== null) {
        window.clearTimeout(progressSyncTimerRef.current);
        progressSyncTimerRef.current = null;
      }
      if (flipTimeoutRef.current !== null) {
        window.clearTimeout(flipTimeoutRef.current);
        flipTimeoutRef.current = null;
      }
      const pending = latestProgressRef.current;
      if (pending) {
        onUpdateBookProgress(pending.bookId, pending.page, pending.total);
        latestProgressRef.current = null;
      }
    };
  }, [onUpdateBookProgress]);

  // Update progress to parent (debounced) & reset scroll to top instantaneously
  const handlePageChange = useCallback(
    (newPage: number, total?: number) => {
      const finalTotal = Math.max(1, total || totalPages);
      const clampedPage = Math.max(1, Math.min(newPage, finalTotal));
      setCurrentPage(clampedPage);
      pagesVisitedRef.current.add(clampedPage);

      // Clear active text selection toolbar when turning page
      setSelectedText('');
      setSelectionPos(null);
      setShowColorPicker(false);

      // Debounce parent book list state update so rapid page turns stay instantaneous
      latestProgressRef.current = { bookId: book.id, page: clampedPage, total: finalTotal };
      if (progressSyncTimerRef.current !== null) {
        window.clearTimeout(progressSyncTimerRef.current);
      }
      progressSyncTimerRef.current = window.setTimeout(() => {
        const pending = latestProgressRef.current;
        if (pending) {
          onUpdateBookProgress(pending.bookId, pending.page, pending.total);
          latestProgressRef.current = null;
        }
        progressSyncTimerRef.current = null;
      }, 320);

      // Instant scroll reset (smooth scrolling across 3 elements stalls mobile page turns)
      requestAnimationFrame(() => {
        if (containerRef.current) containerRef.current.scrollTop = 0;
        const pageCard = document.getElementById('page-container');
        if (pageCard) pageCard.scrollTop = 0;
        if (window.scrollY > 0) window.scrollTo(0, 0);
      });
    },
    [book.id, totalPages, onUpdateBookProgress]
  );

  // Track session reading time on mount/unmount
  useEffect(() => {
    sessionStartRef.current = Date.now();
    pagesVisitedRef.current = new Set([book.currentPage || 1]);

    return () => {
      const elapsedSeconds = Math.round((Date.now() - sessionStartRef.current) / 1000);
      if (elapsedSeconds >= 2 && onRecordReadingSession) {
        const elapsedMinutes = Math.max(1, Math.round(elapsedSeconds / 60));
        const pagesRead = Math.max(1, pagesVisitedRef.current.size);
        onRecordReadingSession(elapsedMinutes, pagesRead);
      }
    };
  }, [book.id, onRecordReadingSession]);

  // Load book based on type (demo, pdf, epub)
  useEffect(() => {
    let isCancelled = false;
    pdfDocRef.current = null;
    pdfTextCacheRef.current.clear();
    setPdfRenderedTextPage(0);
    if (pdfRenderTaskRef.current) {
      try { pdfRenderTaskRef.current.cancel(); } catch {}
      pdfRenderTaskRef.current = null;
    }

    const loadContent = async () => {
      setFileError(null);
      setIsMissingFileError(false);
      setEpubChapters([]);
      setPdfOutline([]);

      if (book.type === 'demo' || book.type === 'text') {
        const pages = book.content?.length || 1;
        setTotalPages(pages);
        if (currentPage > pages) setCurrentPage(1);
        const derivedSections: ParsedEpubChapter[] = (book.content || []).map((pageTxt, idx) => {
          const firstLine = pageTxt.split(/\r?\n/).find((l) => l.trim().length > 0)?.trim() || `Página ${idx + 1}`;
          return {
            id: `sec-${idx}`,
            title: firstLine.slice(0, 65),
            html: '',
            text: pageTxt,
            pageStart: idx + 1
          };
        });
        setEpubChapters(derivedSections);
        return;
      }

      if (book.type === 'epub' && book.content && book.content.length > 0) {
        setEpubPages(book.content);
        setTotalPages(book.content.length);
        const fallbackChapters: ParsedEpubChapter[] = [];
        book.content.forEach((html, idx) => {
          const headingMatch = html.match(/<h[1-3][^>]*>(.*?)<\/h[1-3]>/i);
          const title = headingMatch
            ? headingMatch[1].replace(/<[^>]+>/g, '').trim()
            : '';
          if (title) {
            fallbackChapters.push({
              id: `epub-ch-${idx}`,
              title: title.slice(0, 80),
              html: '',
              text: '',
              pageStart: idx + 1
            });
          }
        });
        setEpubChapters(fallbackChapters);
        return;
      }

      setLoadingFile(true);
      try {
        const fileData = await getFileFromDB(book.id);
        if (!fileData) {
          if (!isCancelled) {
            setIsMissingFileError(true);
            setFileError(
              'El archivo local de este libro no está guardado en este navegador (por ejemplo, si restauraste una copia de seguridad o se limpió el almacenamiento). Selecciónalo de nuevo para abrirlo.'
            );
          }
          return;
        }

        const arrayBuffer = fileData instanceof ArrayBuffer 
          ? fileData 
          : await (fileData as Blob).arrayBuffer();

        if (isCancelled) return;

        if (book.type === 'pdf') {
          let pdfjs = (window as any).pdfjsLib;
          if (!pdfjs) {
            for (let i = 0; i < 15; i++) {
              await new Promise((r) => setTimeout(r, 100));
              if (isCancelled) return;
              pdfjs = (window as any).pdfjsLib;
              if (pdfjs) break;
            }
          }
          if (!pdfjs) throw new Error('Librería PDF.js no disponible. Por favor recarga la página.');

          if (pdfjs.GlobalWorkerOptions && !pdfjs.GlobalWorkerOptions.workerSrc) {
            pdfjs.GlobalWorkerOptions.workerSrc = '/vendor/pdfjs/pdf.worker.min.js';
          }

          const pdf = await pdfjs.getDocument({ data: arrayBuffer, isEvalSupported: false }).promise;
          if (isCancelled) return;
          pdfDocRef.current = pdf;
          const totalPgs = Math.max(1, pdf.numPages);
          setTotalPages(totalPgs);
          const safeInitialPage = Math.max(1, Math.min(currentPage, totalPgs));
          if (safeInitialPage !== currentPage) setCurrentPage(safeInitialPage);
          renderPdfPage(safeInitialPage, pdf);

          // Load PDF outline / bookmarks asynchronously without blocking first paint
          void (async () => {
            try {
              const outline = await pdf.getOutline();
              if (!outline || !Array.isArray(outline) || isCancelled) return;
              const resolved: { title: string; page: number }[] = [];
              const walk = async (nodes: any[], depth = 0) => {
                for (const node of nodes) {
                  if (resolved.length >= 180 || isCancelled) break;
                  let pageNum: number | null = null;
                  try {
                    let dest = node.dest;
                    if (typeof dest === 'string') dest = await pdf.getDestination(dest);
                    if (Array.isArray(dest) && dest[0]) {
                      const pageIndex = await pdf.getPageIndex(dest[0]);
                      pageNum = pageIndex + 1;
                    }
                  } catch {}
                  if (node.title && pageNum && pageNum >= 1 && pageNum <= totalPgs) {
                    const indent = depth > 0 ? `${'· '.repeat(Math.min(depth, 3))}` : '';
                    resolved.push({ title: `${indent}${String(node.title).trim()}`, page: pageNum });
                  }
                  if (Array.isArray(node.items) && node.items.length > 0) {
                    await walk(node.items, depth + 1);
                  }
                }
              };
              await walk(outline);
              if (!isCancelled) setPdfOutline(resolved);
            } catch {}
          })();
        } else if (book.type === 'epub') {
          if (book.content && book.content.length > 0) {
            setEpubPages(book.content);
            setTotalPages(book.content.length);
            const fallbackChapters: ParsedEpubChapter[] = [];
            book.content.forEach((html, idx) => {
              const headingMatch = html.match(/<h[1-3][^>]*>(.*?)<\/h[1-3]>/i);
              const title = headingMatch
                ? headingMatch[1].replace(/<[^>]+>/g, '').trim()
                : '';
              if (title) {
                fallbackChapters.push({
                  id: `epub-ch-${idx}`,
                  title: title.slice(0, 80),
                  html: '',
                  text: '',
                  pageStart: idx + 1
                });
              }
            });
            setEpubChapters(fallbackChapters);
            return;
          }

          const parsed = await parseEpubFile(arrayBuffer);
          if (isCancelled) return;

          setEpubPages(parsed.pages);
          setEpubChapters(parsed.chapters || []);
          const totalPgs = Math.max(1, parsed.pages.length);
          setTotalPages(totalPgs);
          onUpdateBookProgress(book.id, Math.min(currentPage, totalPgs), totalPgs);
        }
      } catch (err: any) {
        if (!isCancelled) {
          console.warn('Error al abrir el libro:', err?.message || err);
          setFileError(err?.message || 'Error al abrir el libro.');
        }
      } finally {
        if (!isCancelled) setLoadingFile(false);
      }
    };

    loadContent();

    return () => {
      isCancelled = true;
      pdfRenderSeqRef.current += 1;
      if (pdfRenderTaskRef.current) {
        try { pdfRenderTaskRef.current.cancel(); } catch {}
        pdfRenderTaskRef.current = null;
      }
      if (epubRenditionRef.current) {
        try { epubRenditionRef.current.destroy(); } catch {}
      }
    };
  }, [book.id, book.type, reloadNonce]);

  // Sleep Timer countdown (Modo Descanso Nocturno)
  useEffect(() => {
    if (sleepTimerRemainingSec === null) return;
    if (sleepTimerRemainingSec <= 0) {
      setSleepTimerRemainingSec(null);
      if (sleepTimerStopMusic) {
        musicPlayer.stop();
      }
      setIsRestReminderOpen(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setSleepTimerRemainingSec((prev) => (prev !== null ? Math.max(0, prev - 1) : null));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [sleepTimerRemainingSec, sleepTimerStopMusic]);

  // Book-wide Search (EPUB / TXT / Demo / PDF progressive scan)
  useEffect(() => {
    const seq = ++searchSeqRef.current;
    const query = bookSearchQuery.trim().toLowerCase();
    if (!isIndexDrawerOpen || indexDrawerTab !== 'search' || query.length < 2) {
      setBookSearchResults([]);
      setIsSearchingBook(false);
      setSearchProgress(null);
      return;
    }

    const extractSnippet = (plainText: string, hitIndex: number, qLen: number) => {
      const start = Math.max(0, hitIndex - 38);
      const end = Math.min(plainText.length, hitIndex + qLen + 62);
      return `${start > 0 ? '…' : ''}${plainText.slice(start, end).replace(/\s+/g, ' ').trim()}${end < plainText.length ? '…' : ''}`;
    };

    const runSearch = async () => {
      setIsSearchingBook(true);
      const hits: { page: number; snippet: string }[] = [];

      if (book.type === 'epub') {
        const sourcePages = epubPages.length > 0 ? epubPages : book.content || [];
        for (let i = 0; i < sourcePages.length; i++) {
          if (searchSeqRef.current !== seq) return;
          const plain = sourcePages[i].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
          const idx = plain.toLowerCase().indexOf(query);
          if (idx !== -1) {
            hits.push({ page: i + 1, snippet: extractSnippet(plain, idx, query.length) });
            if (hits.length >= 120) break;
          }
        }
        if (searchSeqRef.current === seq) {
          setBookSearchResults(hits);
          setIsSearchingBook(false);
          setSearchProgress(null);
        }
        return;
      }

      if (book.type === 'demo' || book.type === 'text') {
        const sourcePages = book.content || [];
        for (let i = 0; i < sourcePages.length; i++) {
          if (searchSeqRef.current !== seq) return;
          const plain = sourcePages[i];
          const idx = plain.toLowerCase().indexOf(query);
          if (idx !== -1) {
            hits.push({ page: i + 1, snippet: extractSnippet(plain, idx, query.length) });
            if (hits.length >= 120) break;
          }
        }
        if (searchSeqRef.current === seq) {
          setBookSearchResults(hits);
          setIsSearchingBook(false);
          setSearchProgress(null);
        }
        return;
      }

      if (book.type === 'pdf' && pdfDocRef.current) {
        const pdf = pdfDocRef.current;
        const total = Math.max(1, pdf.numPages || totalPages);
        for (let p = 1; p <= total; p++) {
          if (searchSeqRef.current !== seq) return;
          setSearchProgress({ current: p, total });
          let pageTxt = pdfTextCacheRef.current.get(p);
          if (pageTxt === undefined) {
            try {
              const pg = await pdf.getPage(p);
              if (searchSeqRef.current !== seq) return;
              const tc = await pg.getTextContent();
              pageTxt = extractPdfText(tc);
              pdfTextCacheRef.current.set(p, pageTxt);
            } catch {
              pageTxt = '';
            }
          }
          const idx = pageTxt.toLowerCase().indexOf(query);
          if (idx !== -1) {
            hits.push({ page: p, snippet: extractSnippet(pageTxt, idx, query.length) });
            setBookSearchResults([...hits]);
            if (hits.length >= 100) break;
          }
          if (p % 10 === 0) {
            await new Promise((r) => setTimeout(r, 0));
          }
        }
        if (searchSeqRef.current === seq) {
          setBookSearchResults(hits);
          setIsSearchingBook(false);
          setSearchProgress(null);
        }
      } else {
        setIsSearchingBook(false);
      }
    };

    const debounce = window.setTimeout(() => {
      void runSearch();
    }, 260);
    return () => window.clearTimeout(debounce);
  }, [bookSearchQuery, isIndexDrawerOpen, indexDrawerTab, book.type, book.content, epubPages, totalPages]);

  // Render PDF page with cancellation token, text cache, and next-page prefetch
  const renderPdfPage = async (pageNum: number, pdfInstance?: any) => {
    const pdf = pdfInstance || pdfDocRef.current;
    if (!pdf) return;

    const seq = ++pdfRenderSeqRef.current;

    // Cancel any in-flight canvas render before starting a new one
    if (pdfRenderTaskRef.current) {
      try {
        pdfRenderTaskRef.current.cancel();
      } catch {}
      pdfRenderTaskRef.current = null;
    }

    // Fast path for reflow mode when page text is already cached
    const cachedText = pdfTextCacheRef.current.get(pageNum);
    if (pdfReflowMode && cachedText !== undefined) {
      setPdfPageText(cachedText);
      setPdfRenderedTextPage(pageNum);
      setPdfPageLoading(false);
    } else if (pdfReflowMode) {
      setPdfPageLoading(true);
    }

    try {
      const page = await pdf.getPage(pageNum);
      if (seq !== pdfRenderSeqRef.current) return;

      // 1. Extraer texto para modo lectura acomodada y citas directas
      let extracted = cachedText;
      let textContent: any = null;
      if (extracted === undefined || !pdfReflowMode) {
        textContent = await page.getTextContent();
        if (seq !== pdfRenderSeqRef.current) return;
        extracted = extractPdfText(textContent);
        pdfTextCacheRef.current.set(pageNum, extracted);
      }
      setPdfPageText(extracted);
      setPdfRenderedTextPage(pageNum);
      setPdfPageLoading(false);

      // Prefetch next page text silently in reflow mode so next turn is instant
      if (pdfReflowMode && pageNum < pdf.numPages && !pdfTextCacheRef.current.has(pageNum + 1)) {
        pdf.getPage(pageNum + 1)
          .then((nextPg: any) => nextPg.getTextContent())
          .then((tc: any) => {
            pdfTextCacheRef.current.set(pageNum + 1, extractPdfText(tc));
          })
          .catch(() => {});
      }

      // 2. Renderizar Canvas y capa de texto interactiva solo en modo Página Fija
      if (!pdfReflowMode) {
        const canvas = canvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            const viewportWidth = containerRef.current?.clientWidth || window.innerWidth || 750;
            const unscaledViewport = page.getViewport({ scale: 1.0 });

            const fitScale = Math.max(240, viewportWidth - 28) / unscaledViewport.width;
            const baseScale = Math.max(0.55, fitScale);
            const finalScale = baseScale * zoomLevel;

            const pixelRatio = Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2.0);
            const viewport = page.getViewport({ scale: finalScale });

            canvas.width = Math.floor(viewport.width * pixelRatio);
            canvas.height = Math.floor(viewport.height * pixelRatio);

            canvas.style.width = `${Math.floor(viewport.width)}px`;
            canvas.style.height = `${Math.floor(viewport.height)}px`;

            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';

            const transform = pixelRatio !== 1 ? [pixelRatio, 0, 0, pixelRatio, 0, 0] : null;
            const renderTask = page.render({
              canvasContext: ctx,
              viewport,
              transform
            });
            pdfRenderTaskRef.current = renderTask;

            await renderTask.promise;
            if (seq !== pdfRenderSeqRef.current) return;
            pdfRenderTaskRef.current = null;

            setPdfViewportDim({
              width: Math.floor(viewport.width),
              height: Math.floor(viewport.height)
            });

            if (!textContent) {
              textContent = await page.getTextContent();
              if (seq !== pdfRenderSeqRef.current) return;
            }

            const items: any[] = textContent.items || [];
            const overlayItems: PdfTextItem[] = items
              .map((item: any) => {
                const tx = item.transform[4] || 0;
                const ty = item.transform[5] || 0;
                const [vx, vy] = viewport.convertToViewportPoint(tx, ty);
                const fontSizeVal = Math.hypot(item.transform[0] || 0, item.transform[1] || 0);
                const scaledWidth = (item.width || 0) * (viewport.width / unscaledViewport.width);
                const scaledHeight = (item.height || fontSizeVal) * (viewport.height / unscaledViewport.height);
                return {
                  str: item.str,
                  left: Math.round(vx),
                  top: Math.round(vy - scaledHeight),
                  width: Math.max(2, Math.ceil(scaledWidth)),
                  height: Math.max(8, Math.ceil(scaledHeight)),
                  fontSize: Math.max(8, Math.round(fontSizeVal * (viewport.height / unscaledViewport.height)))
                };
              })
              .filter((it) => it.str && it.str.trim().length > 0);

            setPdfTextItems(overlayItems);
          }
        }
      }
    } catch (err: any) {
      if (err?.name === 'RenderingCancelledException') return;
      if (seq === pdfRenderSeqRef.current) {
        setPdfPageLoading(false);
        console.warn('PDF page rendering error:', err);
      }
    }
  };

  // Re-render PDF if page or zoom or mode changes
  useEffect(() => {
    if (book.type === 'pdf' && pdfDocRef.current) {
      renderPdfPage(currentPage);
    }
  }, [currentPage, zoomLevel, book.type, pdfReflowMode]);

  // Update EPUB font when currentFont changes
  useEffect(() => {
    if (epubRenditionRef.current && currentFont) {
      epubRenditionRef.current.themes.font(currentFont);
    }
  }, [currentFont]);

  const changePage = useCallback((delta: number) => {
    const next = currentPage + delta;
    if (next >= 1 && next <= totalPages) {
      if (flipTimeoutRef.current !== null) {
        window.clearTimeout(flipTimeoutRef.current);
      }
      setFlipDirection(delta > 0 ? 'forward' : 'backward');
      flipTimeoutRef.current = window.setTimeout(() => {
        setFlipDirection(null);
        flipTimeoutRef.current = null;
      }, 220);
      handlePageChange(next);
    }
  }, [currentPage, totalPages, handlePageChange]);

  const changePageRef = useRef(changePage);
  changePageRef.current = changePage;

  // Keyboard navigation (stable listener via ref so it doesn't re-attach every render)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        changePageRef.current(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        changePageRef.current(-1);
      } else if (e.key === 'Escape') {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
          setIsFullscreen(false);
        }
      } else if (e.key === '+' || e.key === '=') {
        if (book.type === 'pdf') {
          e.preventDefault();
          setZoomLevel((z) => Math.min(3.5, Number((z + 0.25).toFixed(2))));
        }
      } else if (e.key === '-' || e.key === '_') {
        if (book.type === 'pdf') {
          e.preventDefault();
          setZoomLevel((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))));
        }
      } else if (e.key === '0') {
        if (book.type === 'pdf') {
          e.preventDefault();
          setZoomLevel(1.0);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [book.type]);

  // Fullscreen toggle
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Movable Stickers logic with stick / unstick (pegar y volver a mover)
  const handleAddSticker = (emoji: string, _stickerIndex?: number) => {
    // En Modo Niños los 6 packs juveniles están desbloqueados gratis; fuera de ese modo solo gatitos son gratis sin VIP
    const isCatSticker = FREE_CAT_STICKERS.includes(emoji);
    const isKidsUnlocked = kidsModeEnabled && ALL_KIDS_STICKERS.includes(emoji);
    if (!isVip && !isCatSticker && !isKidsUnlocked) {
      onOpenVipModal?.('stickers');
      setToastHighlight('👑 Este sticker es exclusivo para miembros VIP ($2/mes). ¡Los stickers de gatitos son gratis!');
      return;
    }

    const spot = pendingStickerSpotRef.current;
    const viewportScrollTop = containerRef.current?.scrollTop || 0;
    const pageEl = document.getElementById('page-container');
    const maxStickerY = pageEl ? Math.max(60, pageEl.clientHeight - 60) : viewportScrollTop + 140;
    const targetX = spot ? spot.x : 60 + Math.random() * 80;
    const targetY = spot
      ? Math.min(maxStickerY, spot.y)
      : Math.min(maxStickerY, viewportScrollTop + 60 + Math.random() * 80);

    if (spot) {
      pendingStickerSpotRef.current = {
        x: Math.min((pageEl?.clientWidth || 320) - 48, spot.x + 24),
        y: Math.min(maxStickerY, spot.y + 18)
      };
    }

    const newSticker: PageSticker = {
      id: `stk-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      emoji,
      x: targetX,
      y: targetY,
      scale: defaultStickerScale || 1.0,
      rotation: (Math.random() - 0.5) * 20,
      isLocked: false // Starts unlocked so user can position it
    };

    const updated = [...currentPageStickers, newSticker];
    onSaveStickers(pageKey, updated);
    setSelectedStickerId(newSticker.id);
    setToastHighlight('🖐️ Sticker colocado. Puedes cambiar su tamaño con los botones o la esquina.');
  };

  const handleToggleLockSticker = (stkId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = currentPageStickers.map((s) => {
      if (s.id === stkId) {
        const next = !s.isLocked;
        setToastHighlight(next ? '📌 Sticker pegado fijo' : '🔓 Sticker desbloqueado para mover');
        return { ...s, isLocked: next };
      }
      return s;
    });
    onSaveStickers(pageKey, updated);
  };

  const handleDeleteSticker = (stkId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = currentPageStickers.filter((s) => s.id !== stkId);
    onSaveStickers(pageKey, updated);
    if (selectedStickerId === stkId) setSelectedStickerId(null);
  };

  const handleRotateSticker = (stkId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = currentPageStickers.map((s) => {
      if (s.id === stkId) {
        return { ...s, rotation: ((s.rotation || 0) + 15) % 360 };
      }
      return s;
    });
    onSaveStickers(pageKey, updated);
  };

  // Sticker size controls (hacer pequeño o grande)
  const handleResizeSticker = (stkId: string, delta: number, e?: React.MouseEvent | React.PointerEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    const updated = currentPageStickers.map((s) => {
      if (s.id === stkId) {
        const currentScale = s.scale ?? 1.0;
        const nextScale = Math.max(0.4, Math.min(3.5, Number((currentScale + delta).toFixed(2))));
        setToastHighlight(`Tamaño: ${Math.round(nextScale * 100)}% 📏`);
        return { ...s, scale: nextScale };
      }
      return s;
    });
    onSaveStickers(pageKey, updated);
  };

  const handleSetStickerScale = (stkId: string, scale: number, e?: React.MouseEvent | React.PointerEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    const updated = currentPageStickers.map((s) => {
      if (s.id === stkId) {
        setToastHighlight(`Tamaño: ${Math.round(scale * 100)}% 📏`);
        return { ...s, scale };
      }
      return s;
    });
    onSaveStickers(pageKey, updated);
  };

  // Dragging logic for stickers
  const activeDragRef = useRef<{
    stickerId: string;
    startX: number;
    startY: number;
    initX: number;
    initY: number;
  } | null>(null);

  // Resizing logic via corner drag handle
  const activeResizeRef = useRef<{
    stickerId: string;
    startX: number;
    startY: number;
    initScale: number;
  } | null>(null);

  const startDrag = (
    stickerId: string,
    clientX: number,
    clientY: number
  ) => {
    const current = currentPageStickers.find((s) => s.id === stickerId);
    if (!current) return;
    setSelectedStickerId(stickerId);
    activeDragRef.current = {
      stickerId,
      startX: clientX,
      startY: clientY,
      initX: current.x,
      initY: current.y
    };
  };

  const onPointerDownSticker = (stickerId: string, e: React.PointerEvent) => {
    // Si se hizo click en los controles internos (toolbar o handle), no iniciar drag del cuerpo
    if ((e.target as HTMLElement).closest('.sticker-toolbar') || (e.target as HTMLElement).closest('.sticker-resize-handle')) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    const current = currentPageStickers.find((s) => s.id === stickerId);
    if (!current) return;

    // Si estaba pegado fijo, tocarlo lo desbloquea para poder moverlo
    if (current.isLocked) {
      const updated = currentPageStickers.map((s) => s.id === stickerId ? { ...s, isLocked: false } : s);
      onSaveStickers(pageKey, updated);
      setSelectedStickerId(stickerId);
      setToastHighlight('🔓 Sticker desbloqueado: Muévelo o cambia su tamaño.');
    }

    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    startDrag(stickerId, e.clientX, e.clientY);
  };

  const onPointerDownResizeHandle = (stickerId: string, e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const current = currentPageStickers.find((s) => s.id === stickerId);
    if (!current) return;
    setSelectedStickerId(stickerId);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    activeResizeRef.current = {
      stickerId,
      startX: e.clientX,
      startY: e.clientY,
      initScale: current.scale ?? 1.0
    };
  };

  const onPointerMoveContainer = (e: React.PointerEvent) => {
    // 1. Redimensionado mediante arrastre de esquina
    if (activeResizeRef.current) {
      const { stickerId, startX, startY, initScale } = activeResizeRef.current;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      // Arrastrar hacia afuera agranda, hacia adentro reduce
      const deltaScale = (dx + dy) / 120;
      const nextScale = Math.max(0.4, Math.min(3.5, Number((initScale + deltaScale).toFixed(2))));

      const nextStickers = currentPageStickers.map((s) => {
        if (s.id === stickerId) {
          return { ...s, scale: nextScale };
        }
        return s;
      });
      onSaveStickers(pageKey, nextStickers);
      return;
    }

    // 2. Movimiento de posición del sticker
    if (!activeDragRef.current) return;
    const { stickerId, startX, startY, initX, initY } = activeDragRef.current;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    const nextStickers = currentPageStickers.map((s) => {
      if (s.id === stickerId) {
        return {
          ...s,
          x: Math.max(0, initX + dx),
          y: Math.max(0, initY + dy)
        };
      }
      return s;
    });
    onSaveStickers(pageKey, nextStickers);
  };

  const onPointerUpContainer = (e: React.PointerEvent) => {
    // Finalizar redimensionado
    if (activeResizeRef.current) {
      const resizedId = activeResizeRef.current.stickerId;
      activeResizeRef.current = null;
      const cur = currentPageStickers.find((s) => s.id === resizedId);
      if (cur) {
        setToastHighlight(`Tamaño fijado: ${Math.round((cur.scale ?? 1) * 100)}% 📏`);
      }
      return;
    }

    // Finalizar arrastre de posición
    if (activeDragRef.current) {
      const draggedId = activeDragRef.current.stickerId;
      activeDragRef.current = null;
      // Queda pegado fijo al soltarlo ("se podrán quedar pegado")
      const updated = currentPageStickers.map((s) => {
        if (s.id === draggedId) {
          return { ...s, isLocked: true };
        }
        return s;
      });
      onSaveStickers(pageKey, updated);
      setToastHighlight('📌 Sticker pegado fijo. Toca para volver a mover o redimensionar.');
    }
  };

  // Screen WakeLock illumination (Browser WakeLock + Native Android FLAG_KEEP_SCREEN_ON)
  useEffect(() => {
    let active = true;
    if (isAndroidNative && typeof nativeAndroidBridge?.setKeepScreenOn === 'function') {
      try {
        nativeAndroidBridge.setKeepScreenOn(true);
        setIsWakeLockActive(true);
      } catch {}
    }
    const requestWakeLock = async () => {
      try {
        if ('wakeLock' in navigator) {
          const lock = await (navigator as any).wakeLock.request('screen');
          if (active) {
            wakeLockRef.current = lock;
            setIsWakeLockActive(true);
            lock.addEventListener('release', () => {
              if (active && !isAndroidNative) setIsWakeLockActive(false);
            });
          }
        }
      } catch (err) {
        if (!isAndroidNative) {
          console.warn('WakeLock not granted or supported:', err);
        }
      }
    };
    requestWakeLock();

    return () => {
      active = false;
      if (isAndroidNative && typeof nativeAndroidBridge?.setKeepScreenOn === 'function') {
        try {
          nativeAndroidBridge.setKeepScreenOn(false);
        } catch {}
      }
      if (wakeLockRef.current) {
        try { wakeLockRef.current.release(); } catch {}
        wakeLockRef.current = null;
      }
    };
  }, [isAndroidNative, nativeAndroidBridge]);

  const toggleWakeLock = async () => {
    if (isAndroidNative && typeof nativeAndroidBridge?.setKeepScreenOn === 'function') {
      const next = !isWakeLockActive;
      try {
        nativeAndroidBridge.setKeepScreenOn(next);
        setIsWakeLockActive(next);
        setToastHighlight(next ? '💡 Iluminación fija activa: Pantalla encendida' : '🌙 Iluminación fija desactivada');
      } catch {}
      return;
    }
    try {
      if (isWakeLockActive && wakeLockRef.current) {
        await wakeLockRef.current.release();
        wakeLockRef.current = null;
        setIsWakeLockActive(false);
        setToastHighlight('🌙 Iluminación fija desactivada');
      } else if ('wakeLock' in navigator) {
        const lock = await (navigator as any).wakeLock.request('screen');
        wakeLockRef.current = lock;
        setIsWakeLockActive(true);
        setToastHighlight('💡 Iluminación fija activa: Pantalla encendida');
      }
    } catch {
      setToastHighlight('Iluminación fija no disponible en este navegador');
    }
  };

  // Native Android hardware controls: volume button page turn + reading brightness
  useEffect(() => {
    if (!isAndroidNative) return;
    try {
      nativeAndroidBridge?.setVolumePageTurnEnabled?.(volumePageTurn);
    } catch {}
    const handleVolumeNav = (ev: Event) => {
      const dir = (ev as CustomEvent)?.detail?.direction;
      if (dir === 'next') changePageRef.current(1);
      else if (dir === 'prev') changePageRef.current(-1);
    };
    window.addEventListener('neko-android-volume-nav', handleVolumeNav);
    return () => {
      window.removeEventListener('neko-android-volume-nav', handleVolumeNav);
      try {
        nativeAndroidBridge?.setVolumePageTurnEnabled?.(false);
      } catch {}
    };
  }, [isAndroidNative, nativeAndroidBridge, volumePageTurn]);

  useEffect(() => {
    if (!isAndroidNative) return;
    try {
      nativeAndroidBridge?.setScreenBrightness?.(androidBrightness);
    } catch {}
    return () => {
      try {
        nativeAndroidBridge?.setScreenBrightness?.(-1);
      } catch {}
    };
  }, [isAndroidNative, nativeAndroidBridge, androidBrightness]);

  // Offline Sequential Voice Narration (Native Android TextToSpeech + Web SpeechSynthesis)
  // Supports continuous reading across page turns, live phrase highlighting, and voice selection.
  const ttsSessionTokenRef = useRef<number>(0);
  const ttsActiveFlagRef = useRef<boolean>(false);
  const ttsPausedRef = useRef<boolean>(false);
  const ttsRateRef = useRef<number>(ttsRate);
  ttsRateRef.current = ttsRate;
  const ttsAutoFollowRef = useRef<boolean>(ttsAutoFollow);
  ttsAutoFollowRef.current = ttsAutoFollow;
  const selectedVoiceIdRef = useRef<string>(selectedTtsVoiceId);
  selectedVoiceIdRef.current = selectedTtsVoiceId;
  const currentPageRef = useRef<number>(currentPage);
  currentPageRef.current = currentPage;
  const totalPagesRef = useRef<number>(totalPages);
  totalPagesRef.current = totalPages;
  const currentSegmentsRef = useRef<TtsSegment[]>([]);
  const activeSegmentIdxRef = useRef<number>(0);
  const emptyPagesSkippedRef = useRef<number>(0);
  const ttsPendingPageStartRef = useRef<boolean>(false);
  const expectedAndroidUttIdRef = useRef<string | null>(null);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const ttsSpeakDelayTimerRef = useRef<number | null>(null);

  const clearPendingTtsTimer = useCallback(() => {
    if (ttsSpeakDelayTimerRef.current !== null) {
      window.clearTimeout(ttsSpeakDelayTimerRef.current);
      ttsSpeakDelayTimerRef.current = null;
    }
  }, []);

  const resolveWebSpeechVoice = useCallback(
    (voices: SpeechSynthesisVoice[], requestedId: string): SpeechSynthesisVoice | undefined => {
      if (!voices || voices.length === 0) return undefined;
      if (requestedId) {
        const exact = voices.find((v) => (v.voiceURI || v.name) === requestedId);
        if (exact) return exact;
      }
      const esLocal = voices.find((v) => v.lang?.toLowerCase().startsWith('es') && v.localService);
      if (esLocal) return esLocal;
      const esAny = voices.find((v) => v.lang?.toLowerCase().startsWith('es'));
      if (esAny) return esAny;
      return voices.find((v) => v.default) || voices[0];
    },
    []
  );

  const refreshTtsVoices = useCallback(() => {
    const collected: TtsVoiceOption[] = [];
    if (isAndroidNative && typeof nativeAndroidBridge?.getTtsVoices === 'function') {
      try {
        const raw = nativeAndroidBridge.getTtsVoices();
        const parsed = JSON.parse(raw || '[]');
        if (Array.isArray(parsed)) {
          parsed.forEach((v: any) => {
            if (v && v.id) {
              collected.push({
                id: String(v.id),
                name: String(v.name || v.id),
                lang: String(v.lang || ''),
                localService: Boolean(v.localService)
              });
            }
          });
        }
      } catch {}
    }
    if (collected.length === 0 && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const webVoices = window.speechSynthesis.getVoices() || [];
        webVoices.forEach((v) => {
          collected.push({
            id: v.voiceURI || v.name,
            name: v.name,
            lang: v.lang || '',
            localService: Boolean(v.localService)
          });
        });
      } catch {}
    }
    setTtsVoices(sortTtsVoicesList(collected));
  }, [isAndroidNative, nativeAndroidBridge]);

  useEffect(() => {
    refreshTtsVoices();
    const t1 = window.setTimeout(refreshTtsVoices, 500);
    const t2 = window.setTimeout(refreshTtsVoices, 1800);
    const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
    if (synth) {
      try {
        synth.addEventListener?.('voiceschanged', refreshTtsVoices);
      } catch {}
    }
    window.addEventListener('neko-android-tts-ready', refreshTtsVoices);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      if (synth) {
        try {
          synth.removeEventListener?.('voiceschanged', refreshTtsVoices);
        } catch {}
      }
      window.removeEventListener('neko-android-tts-ready', refreshTtsVoices);
    };
  }, [refreshTtsVoices]);

  const scrollActiveTtsIntoView = useCallback((el?: HTMLElement | null, force = false) => {
    if (!force && !ttsAutoFollowRef.current) return;

    const allMarked = Array.from(
      document.querySelectorAll('#page-container [data-tts-active="true"]')
    ) as HTMLElement[];
    const targets = el
      ? [el, ...allMarked.filter((node) => node !== el)]
      : allMarked;
    if (targets.length === 0) return;

    let minTop = Infinity;
    let maxBottom = -Infinity;
    let minLeft = Infinity;
    let maxRight = -Infinity;
    let hasValidRect = false;

    for (const node of targets) {
      const rect = node.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      hasValidRect = true;
      if (rect.top < minTop) minTop = rect.top;
      if (rect.bottom > maxBottom) maxBottom = rect.bottom;
      if (rect.left < minLeft) minLeft = rect.left;
      if (rect.right > maxRight) maxRight = rect.right;
    }
    if (!hasValidRect) return;

    const targetHeight = maxBottom - minTop;
    const targetWidth = maxRight - minLeft;

    // 1) Keep zoomed horizontal PDF wrapper centered on the highlighted words
    const pdfHorizScroller = targets[0].closest('[data-pdf-scroll-wrapper="true"]') as HTMLElement | null;
    if (pdfHorizScroller && pdfHorizScroller.scrollWidth > pdfHorizScroller.clientWidth + 4) {
      const hRect = pdfHorizScroller.getBoundingClientRect();
      const targetCenterX = minLeft + targetWidth / 2;
      const desiredX = hRect.left + hRect.width / 2;
      const deltaX = targetCenterX - desiredX;
      if (Math.abs(deltaX) > 16) {
        const nextLeft = Math.max(
          0,
          Math.min(
            pdfHorizScroller.scrollWidth - pdfHorizScroller.clientWidth,
            pdfHorizScroller.scrollLeft + deltaX
          )
        );
        try {
          pdfHorizScroller.scrollTo({ left: nextLeft, behavior: 'smooth' });
        } catch {
          pdfHorizScroller.scrollLeft = nextLeft;
        }
      }
    }

    // 2) Smoothly glide #reader-viewport so the active highlighted sentence stays in the reading focus band (~36% from top)
    const scrollContainer = containerRef.current;
    if (scrollContainer && scrollContainer.scrollHeight > scrollContainer.clientHeight + 4) {
      const cRect = scrollContainer.getBoundingClientRect();
      const isTallSegment = targetHeight > cRect.height * 0.36;
      const desiredTop = isTallSegment
        ? cRect.top + cRect.height * 0.2
        : cRect.top + cRect.height * 0.36 - targetHeight / 2;
      const deltaY = minTop - desiredTop;

      const maxScrollTop = Math.max(0, scrollContainer.scrollHeight - scrollContainer.clientHeight);
      const nextTop = Math.max(0, Math.min(maxScrollTop, scrollContainer.scrollTop + deltaY));

      let nextLeft = scrollContainer.scrollLeft;
      if (scrollContainer.scrollWidth > scrollContainer.clientWidth + 4) {
        const targetCenterX = minLeft + targetWidth / 2;
        const desiredX = cRect.left + cRect.width / 2;
        const deltaX = targetCenterX - desiredX;
        if (Math.abs(deltaX) > 16) {
          const maxScrollLeft = Math.max(0, scrollContainer.scrollWidth - scrollContainer.clientWidth);
          nextLeft = Math.max(0, Math.min(maxScrollLeft, scrollContainer.scrollLeft + deltaX));
        }
      }

      const movedY = Math.abs(nextTop - scrollContainer.scrollTop);
      const movedX = Math.abs(nextLeft - scrollContainer.scrollLeft);
      if (force || movedY > 12 || movedX > 16) {
        try {
          scrollContainer.scrollTo({
            top: nextTop,
            left: nextLeft,
            behavior: 'smooth'
          });
        } catch {
          scrollContainer.scrollTop = nextTop;
          scrollContainer.scrollLeft = nextLeft;
        }
      }
      return;
    }

    // 3) Fallback if outer document window is the scroll container
    const desiredWindowTop =
      targetHeight > window.innerHeight * 0.36
        ? window.innerHeight * 0.2
        : window.innerHeight * 0.36 - targetHeight / 2;
    const windowDeltaY = minTop - desiredWindowTop;
    if (force || Math.abs(windowDeltaY) > 12) {
      try {
        window.scrollTo({
          top: Math.max(0, window.scrollY + windowDeltaY),
          behavior: 'smooth'
        });
      } catch {
        targets[0].scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      }
    }
  }, []);

  const stopReadAloud = useCallback(() => {
    clearPendingTtsTimer();
    ttsSessionTokenRef.current += 1;
    ttsActiveFlagRef.current = false;
    ttsPausedRef.current = false;
    ttsPendingPageStartRef.current = false;
    expectedAndroidUttIdRef.current = null;
    activeUtteranceRef.current = null;
    emptyPagesSkippedRef.current = 0;
    currentSegmentsRef.current = [];
    if (isAndroidNative && typeof nativeAndroidBridge?.stopSpeaking === 'function') {
      try {
        nativeAndroidBridge.stopSpeaking();
      } catch {}
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    setActiveTtsSegment(null);
    setTtsSegmentTotal(0);
    setIsTtsPaused(false);
    setIsReadingAloud(false);
  }, [clearPendingTtsTimer, isAndroidNative, nativeAndroidBridge]);

  const speakSegmentAt = useCallback(
    (pageNum: number, segments: TtsSegment[], segIdx: number) => {
      if (!ttsActiveFlagRef.current || ttsPausedRef.current) return;

      if (segIdx >= segments.length) {
        if (pageNum < totalPagesRef.current) {
          setActiveTtsSegment(null);
          ttsPendingPageStartRef.current = true;
          changePageRef.current(1);
        } else {
          stopReadAloud();
          setToastHighlight('✨ Lectura por voz completada hasta el final del libro');
        }
        return;
      }

      const safeIdx = Math.max(0, segIdx);
      const seg = segments[safeIdx];
      clearPendingTtsTimer();
      const token = ++ttsSessionTokenRef.current;
      currentSegmentsRef.current = segments;
      activeSegmentIdxRef.current = safeIdx;
      setTtsSegmentTotal(segments.length);
      setActiveTtsSegment({
        page: pageNum,
        index: safeIdx,
        start: seg.start,
        end: seg.end,
        text: seg.text
      });

      const rate = ttsRateRef.current;
      const voiceId = selectedVoiceIdRef.current;

      if (
        isAndroidNative &&
        typeof nativeAndroidBridge?.isTtsAvailable === 'function' &&
        nativeAndroidBridge.isTtsAvailable() &&
        typeof nativeAndroidBridge?.speakSegment === 'function'
      ) {
        try {
          const uttId = `neko_seg_${token}_${safeIdx}`;
          expectedAndroidUttIdRef.current = uttId;
          const started = Boolean(
            nativeAndroidBridge.speakSegment(seg.text, rate, voiceId || '', uttId)
          );
          if (started) return;
        } catch {}
        expectedAndroidUttIdRef.current = null;
      }

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          const synth = window.speechSynthesis;
          const dispatchUtterance = (allowCustomVoice: boolean) => {
            if (ttsSessionTokenRef.current !== token || !ttsActiveFlagRef.current || ttsPausedRef.current) {
              return;
            }
            const utterance = new SpeechSynthesisUtterance(seg.text);
            activeUtteranceRef.current = utterance;
            const voices = synth.getVoices() || [];
            const chosenVoice = allowCustomVoice
              ? resolveWebSpeechVoice(voices, voiceId)
              : resolveWebSpeechVoice(voices, '');
            if (chosenVoice) {
              utterance.voice = chosenVoice;
              utterance.lang = chosenVoice.lang || 'es-ES';
            } else {
              utterance.lang = 'es-ES';
            }
            utterance.rate = rate;
            utterance.onend = () => {
              if (activeUtteranceRef.current === utterance) {
                activeUtteranceRef.current = null;
              }
              if (ttsSessionTokenRef.current !== token || !ttsActiveFlagRef.current || ttsPausedRef.current) {
                return;
              }
              speakSegmentAt(pageNum, segments, safeIdx + 1);
            };
            utterance.onerror = (ev: any) => {
              if (activeUtteranceRef.current === utterance) {
                activeUtteranceRef.current = null;
              }
              if (ttsSessionTokenRef.current !== token || !ttsActiveFlagRef.current || ttsPausedRef.current) {
                return;
              }
              const errType = ev?.error;
              if (errType === 'interrupted' || errType === 'canceled') return;
              if (
                allowCustomVoice &&
                (errType === 'voice-unavailable' || errType === 'language-unavailable')
              ) {
                dispatchUtterance(false);
                return;
              }
              stopReadAloud();
              setToastHighlight('⚠️ No se pudo reproducir el audio de lectura en este dispositivo.');
            };
            if (synth.paused) {
              try {
                synth.resume();
              } catch {}
            }
            synth.speak(utterance);
          };

          // Avoid calling cancel() synchronously before speak() when idle: Chromium cancels the new utterance on the same tick.
          if (synth.speaking || synth.pending) {
            synth.cancel();
            ttsSpeakDelayTimerRef.current = window.setTimeout(() => {
              ttsSpeakDelayTimerRef.current = null;
              dispatchUtterance(true);
            }, 65);
          } else {
            dispatchUtterance(true);
          }
          return;
        } catch {}
      }

      stopReadAloud();
      setToastHighlight('⚠️ El motor de voz del dispositivo no está disponible.');
    },
    [clearPendingTtsTimer, isAndroidNative, nativeAndroidBridge, resolveWebSpeechVoice, stopReadAloud]
  );

  const extractCurrentPageSegments = useCallback((): TtsSegment[] => {
    if (book.type === 'pdf') {
      return splitTextIntoTtsSegments(pdfPageText || '');
    }
    if (book.type === 'epub') {
      if (epubContainerRef.current) {
        const { rawText } = collectEpubTextMap(epubContainerRef.current);
        if (rawText.trim()) return splitTextIntoTtsSegments(rawText);
      }
      const rawHtml =
        epubPages[currentPage - 1] || (book.content && book.content[currentPage - 1]) || '';
      if (!rawHtml) return [];
      try {
        const doc = new DOMParser().parseFromString(rawHtml, 'text/html');
        return splitTextIntoTtsSegments(doc.body?.textContent || '');
      } catch {
        return splitTextIntoTtsSegments(rawHtml.replace(/<[^>]+>/g, ' '));
      }
    }
    return splitTextIntoTtsSegments((book.content && book.content[currentPage - 1]) || '');
  }, [book.type, book.content, pdfPageText, epubPages, currentPage]);

  useEffect(() => {
    const handleTtsState = (ev: Event) => {
      const detail = (ev as CustomEvent)?.detail || {};
      const uttId = typeof detail.utteranceId === 'string' ? detail.utteranceId : '';
      if (!expectedAndroidUttIdRef.current || uttId !== expectedAndroidUttIdRef.current) return;
      if (detail.completed && ttsActiveFlagRef.current && !ttsPausedRef.current) {
        expectedAndroidUttIdRef.current = null;
        speakSegmentAt(
          currentPageRef.current,
          currentSegmentsRef.current,
          activeSegmentIdxRef.current + 1
        );
      } else if (detail.error) {
        expectedAndroidUttIdRef.current = null;
        stopReadAloud();
        setToastHighlight('⚠️ Error en el motor de voz del dispositivo.');
      }
    };
    window.addEventListener('neko-android-tts-state', handleTtsState);
    return () => {
      window.removeEventListener('neko-android-tts-state', handleTtsState);
      stopReadAloud();
    };
  }, [speakSegmentAt, stopReadAloud]);

  // Stop narration when switching books; on page change keep continuous narration queued
  const prevBookIdRef = useRef<string>(book.id);
  useEffect(() => {
    if (prevBookIdRef.current !== book.id) {
      prevBookIdRef.current = book.id;
      if (ttsActiveFlagRef.current) stopReadAloud();
      return;
    }
    if (ttsActiveFlagRef.current) {
      clearPendingTtsTimer();
      ttsSessionTokenRef.current += 1;
      expectedAndroidUttIdRef.current = null;
      activeUtteranceRef.current = null;
      if (isAndroidNative && typeof nativeAndroidBridge?.stopSpeaking === 'function') {
        try {
          nativeAndroidBridge.stopSpeaking();
        } catch {}
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {}
      }
      setActiveTtsSegment(null);
      currentSegmentsRef.current = [];
      activeSegmentIdxRef.current = 0;
      if (!ttsPausedRef.current) {
        ttsPendingPageStartRef.current = true;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, book.id]);

  // Resume reading automatically once the newly flipped page finishes rendering
  useEffect(() => {
    if (!isReadingAloud || isTtsPaused || !ttsPendingPageStartRef.current) return;
    if (book.type === 'pdf' && (pdfPageLoading || pdfRenderedTextPage !== currentPage)) return;
    if (book.type === 'epub' && epubPages.length === 0 && !(book.content && book.content.length > 0)) {
      return;
    }

    ttsPendingPageStartRef.current = false;
    const scheduledPage = currentPage;
    const rafId = window.requestAnimationFrame(() => {
      if (!ttsActiveFlagRef.current || ttsPausedRef.current || currentPageRef.current !== scheduledPage) {
        return;
      }
      const segments = extractCurrentPageSegments();
      if (segments.length === 0) {
        if (scheduledPage < totalPagesRef.current && emptyPagesSkippedRef.current < 5) {
          emptyPagesSkippedRef.current += 1;
          ttsPendingPageStartRef.current = true;
          changePageRef.current(1);
        } else {
          stopReadAloud();
          setToastHighlight('⚠️ Página sin texto legible para continuar narrando.');
        }
        return;
      }
      emptyPagesSkippedRef.current = 0;
      speakSegmentAt(scheduledPage, segments, 0);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [
    isReadingAloud,
    isTtsPaused,
    currentPage,
    book.id,
    book.type,
    book.content,
    pdfPageLoading,
    pdfRenderedTextPage,
    epubPages,
    extractCurrentPageSegments,
    speakSegmentAt,
    stopReadAloud
  ]);

  // Apply and clean up live TTS highlighting inside EPUB DOM container
  useEffect(() => {
    const root = epubContainerRef.current;
    if (!root) return;

    const unwrapExisting = () => {
      const existing = root.querySelectorAll('span[data-tts-active="true"]');
      if (existing.length === 0) return;
      existing.forEach((span) => {
        const parent = span.parentNode;
        if (!parent) return;
        while (span.firstChild) {
          parent.insertBefore(span.firstChild, span);
        }
        parent.removeChild(span);
        parent.normalize();
      });
    };

    unwrapExisting();

    if (
      book.type !== 'epub' ||
      !activeTtsSegment ||
      activeTtsSegment.page !== currentPage
    ) {
      return;
    }

    const { chunks } = collectEpubTextMap(root);
    const segStart = activeTtsSegment.start;
    const segEnd = activeTtsSegment.end;
    const targets: { node: Text; localStart: number; localEnd: number }[] = [];

    for (const c of chunks) {
      if (!c.node) continue;
      if (c.end <= segStart || c.start >= segEnd) continue;
      const localStart = Math.max(0, segStart - c.start);
      const localEnd = Math.min(c.text.length, segEnd - c.start);
      if (localEnd > localStart) {
        targets.push({ node: c.node, localStart, localEnd });
      }
    }

    let firstMarked: HTMLElement | null = null;
    for (const t of targets) {
      try {
        const range = document.createRange();
        range.setStart(t.node, t.localStart);
        range.setEnd(t.node, t.localEnd);
        const markSpan = document.createElement('span');
        markSpan.setAttribute('data-tts-active', 'true');
        markSpan.className =
          'nl-tts-active-span bg-amber-300/45 text-inherit rounded px-0.5 ring-2 ring-[var(--accent-pink)] shadow-[0_0_10px_rgba(255,105,180,0.45)]';
        range.surroundContents(markSpan);
        if (!firstMarked) firstMarked = markSpan;
      } catch {}
    }

    let rafId: number | null = null;
    let settleTimer: number | null = null;
    if (firstMarked) {
      const targetEl = firstMarked;
      rafId = window.requestAnimationFrame(() => {
        scrollActiveTtsIntoView(targetEl);
      });
      settleTimer = window.setTimeout(() => {
        scrollActiveTtsIntoView(targetEl);
      }, 120);
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      unwrapExisting();
    };
  }, [activeTtsSegment, currentPage, book.type, renderedEpubHtml, fontSize, lineHeight, scrollActiveTtsIntoView]);

  // Auto-scroll active TTS highlight into view for TXT, Demo & PDF modes
  useEffect(() => {
    if (book.type === 'epub' || !activeTtsSegment || activeTtsSegment.page !== currentPage) return;
    let raf2: number | null = null;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        scrollActiveTtsIntoView();
      });
    });
    const settleTimer = window.setTimeout(() => {
      scrollActiveTtsIntoView();
    }, 140);
    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2 !== null) window.cancelAnimationFrame(raf2);
      window.clearTimeout(settleTimer);
    };
  }, [
    activeTtsSegment,
    currentPage,
    book.type,
    pdfReflowMode,
    pdfTextItems.length,
    pdfViewportDim.height,
    fontSize,
    lineHeight,
    zoomLevel,
    scrollActiveTtsIntoView
  ]);

  // Precompute PDF text item indices matching active TTS segment on Fixed Canvas
  const activePdfTtsIndices = useMemo(() => {
    if (
      book.type !== 'pdf' ||
      pdfReflowMode ||
      !activeTtsSegment ||
      activeTtsSegment.page !== currentPage ||
      !pdfPageText ||
      pdfTextItems.length === 0
    ) {
      return new Set<number>();
    }
    const nonWsStart = pdfPageText.slice(0, activeTtsSegment.start).replace(/\s+/g, '').length;
    const nonWsEnd = pdfPageText.slice(0, activeTtsSegment.end).replace(/\s+/g, '').length;
    if (nonWsEnd <= nonWsStart) return new Set<number>();

    const matched = new Set<number>();
    let wsCursor = 0;
    for (let idx = 0; idx < pdfTextItems.length; idx++) {
      const cleanLen = pdfTextItems[idx].str.replace(/\s+/g, '').length;
      const itemStart = wsCursor;
      const itemEnd = wsCursor + cleanLen;
      wsCursor = itemEnd;
      if (cleanLen > 0 && itemEnd > nonWsStart && itemStart < nonWsEnd) {
        matched.add(idx);
      }
    }
    return matched;
  }, [book.type, pdfReflowMode, activeTtsSegment, currentPage, pdfPageText, pdfTextItems]);

  const toggleReadAloud = () => {
    if (isReadingAloud) {
      stopReadAloud();
      setToastHighlight('🔇 Lectura por voz detenida');
      return;
    }

    refreshTtsVoices();

    if (loadingFile || (book.type === 'pdf' && pdfPageLoading)) {
      ttsActiveFlagRef.current = true;
      ttsPausedRef.current = false;
      ttsPendingPageStartRef.current = true;
      emptyPagesSkippedRef.current = 0;
      setIsTtsPaused(false);
      setIsReadingAloud(true);
      setToastHighlight('🔊 Preparando lectura por voz...');
      return;
    }

    const segments = extractCurrentPageSegments();
    if (segments.length === 0) {
      if (currentPage < totalPages) {
        ttsActiveFlagRef.current = true;
        ttsPausedRef.current = false;
        ttsPendingPageStartRef.current = true;
        emptyPagesSkippedRef.current = 1;
        setIsTtsPaused(false);
        setIsReadingAloud(true);
        setToastHighlight('🔊 Avanzando a la siguiente página con texto...');
        changePageRef.current(1);
        return;
      }
      setToastHighlight('⚠️ No hay texto legible en esta página para narrar.');
      return;
    }

    // If user currently selected text on the page, start narrating from that matching segment
    let startIdx = 0;
    const currentSel = (selectedText || window.getSelection()?.toString() || '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
    if (currentSel.length >= 3) {
      const needle = currentSel.slice(0, 48);
      const foundIdx = segments.findIndex((seg) => {
        const lowerSeg = seg.text.toLowerCase();
        return lowerSeg.includes(needle) || currentSel.includes(lowerSeg.slice(0, Math.min(36, lowerSeg.length)));
      });
      if (foundIdx >= 0) {
        startIdx = foundIdx;
      }
    }

    ttsActiveFlagRef.current = true;
    ttsPausedRef.current = false;
    ttsPendingPageStartRef.current = false;
    emptyPagesSkippedRef.current = 0;
    setIsTtsPaused(false);
    setIsReadingAloud(true);
    setToastHighlight(`🔊 Leyendo página ${currentPage} en voz alta (${ttsRate}x)`);
    speakSegmentAt(currentPage, segments, startIdx);
  };

  const handleToggleTtsPause = () => {
    if (!isReadingAloud) return;
    if (isTtsPaused) {
      ttsPausedRef.current = false;
      setIsTtsPaused(false);
      if (currentSegmentsRef.current.length > 0) {
        speakSegmentAt(currentPage, currentSegmentsRef.current, activeSegmentIdxRef.current);
      } else {
        const segs = extractCurrentPageSegments();
        if (segs.length > 0) {
          speakSegmentAt(currentPage, segs, 0);
        } else {
          ttsPendingPageStartRef.current = true;
        }
      }
    } else {
      clearPendingTtsTimer();
      ttsPausedRef.current = true;
      ttsSessionTokenRef.current += 1;
      expectedAndroidUttIdRef.current = null;
      activeUtteranceRef.current = null;
      if (isAndroidNative && typeof nativeAndroidBridge?.stopSpeaking === 'function') {
        try {
          nativeAndroidBridge.stopSpeaking();
        } catch {}
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {}
      }
      setIsTtsPaused(true);
    }
  };

  const handleStepTtsSegment = (delta: -1 | 1) => {
    if (!isReadingAloud) return;
    const segs =
      currentSegmentsRef.current.length > 0 ? currentSegmentsRef.current : extractCurrentPageSegments();
    if (segs.length === 0) return;
    const targetIdx = activeSegmentIdxRef.current + delta;
    if (targetIdx < 0) {
      if (currentPage > 1) {
        changePage(-1);
      } else {
        activeSegmentIdxRef.current = 0;
        if (!isTtsPaused) speakSegmentAt(currentPage, segs, 0);
      }
      return;
    }
    if (targetIdx >= segs.length) {
      if (currentPage < totalPages) {
        changePage(1);
      } else {
        stopReadAloud();
      }
      return;
    }
    activeSegmentIdxRef.current = targetIdx;
    if (isTtsPaused) {
      const seg = segs[targetIdx];
      setActiveTtsSegment({
        page: currentPage,
        index: targetIdx,
        start: seg.start,
        end: seg.end,
        text: seg.text
      });
    } else {
      speakSegmentAt(currentPage, segs, targetIdx);
    }
  };

  const handleSelectTtsVoice = (voiceId: string) => {
    setSelectedTtsVoiceId(voiceId);
    selectedVoiceIdRef.current = voiceId;
    localStorage.setItem('nl_tts_voice', voiceId);
    const matched = ttsVoices.find((v) => v.id === voiceId);
    setToastHighlight(
      matched ? `🗣️ Voz seleccionada: ${matched.name}` : '✨ Voz automática activada'
    );
    if (ttsActiveFlagRef.current && !ttsPausedRef.current && currentSegmentsRef.current.length > 0) {
      speakSegmentAt(currentPageRef.current, currentSegmentsRef.current, activeSegmentIdxRef.current);
    }
  };

  const handleChangeTtsRate = (rate: number) => {
    setTtsRate(rate);
    ttsRateRef.current = rate;
    localStorage.setItem('nl_tts_rate', String(rate));
    setToastHighlight(`🔊 Velocidad de voz ajustada a ${rate}x`);
    if (ttsActiveFlagRef.current && !ttsPausedRef.current && currentSegmentsRef.current.length > 0) {
      speakSegmentAt(currentPageRef.current, currentSegmentsRef.current, activeSegmentIdxRef.current);
    }
  };

  const handlePreviewTtsVoice = (voiceId: string) => {
    const sample = 'Hola, así suena mi voz leyendo tus libros en NekoLover Read.';
    if (ttsActiveFlagRef.current && !ttsPausedRef.current && currentSegmentsRef.current.length > 0) {
      handleSelectTtsVoice(voiceId);
      return;
    }
    if (
      isAndroidNative &&
      typeof nativeAndroidBridge?.isTtsAvailable === 'function' &&
      nativeAndroidBridge.isTtsAvailable() &&
      typeof nativeAndroidBridge?.speakSegment === 'function'
    ) {
      try {
        const ok = Boolean(
          nativeAndroidBridge.speakSegment(sample, ttsRateRef.current, voiceId || '', 'neko_preview_voice')
        );
        if (ok) {
          setToastHighlight('🔊 Reproduciendo muestra de voz...');
          return;
        }
      } catch {}
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        clearPendingTtsTimer();
        const synth = window.speechSynthesis;
        const dispatchPreview = () => {
          const u = new SpeechSynthesisUtterance(sample);
          activeUtteranceRef.current = u;
          const voices = synth.getVoices() || [];
          const chosen = resolveWebSpeechVoice(voices, voiceId);
          if (chosen) {
            u.voice = chosen;
            u.lang = chosen.lang || 'es-ES';
          } else {
            u.lang = 'es-ES';
          }
          u.rate = ttsRateRef.current;
          u.onend = () => {
            if (activeUtteranceRef.current === u) {
              activeUtteranceRef.current = null;
            }
          };
          u.onerror = () => {
            if (activeUtteranceRef.current === u) {
              activeUtteranceRef.current = null;
            }
          };
          if (synth.paused) {
            try {
              synth.resume();
            } catch {}
          }
          synth.speak(u);
          setToastHighlight('🔊 Reproduciendo muestra de voz...');
        };

        if (synth.speaking || synth.pending) {
          synth.cancel();
          ttsSpeakDelayTimerRef.current = window.setTimeout(() => {
            ttsSpeakDelayTimerRef.current = null;
            dispatchPreview();
          }, 65);
        } else {
          dispatchPreview();
        }
        return;
      } catch {}
    }
    setToastHighlight('⚠️ El motor de voz del dispositivo no está disponible.');
  };

  // Get selected text for quoting
  const handleCaptureSelection = () => {
    if (!isVip && quotesCount !== undefined && quotesCount >= 3) {
      onOpenVipModal?.('notes');
      setToastHighlight('👑 Límite de 3 notas alcanzado. Pásate a VIP ($2/mes) para notas y citas infinitas.');
      return;
    }
    const sel = window.getSelection()?.toString().trim();
    onOpenAddQuote(sel || undefined);
  };

  // Excluir controles interactivos para que el doble toque/clic abra los stickers en la lectura
  const isExcludedStickerMenuTarget = (target: EventTarget | null) => {
    const el = target as HTMLElement | null;
    if (!el) return false;
    return Boolean(
      el.closest(
        '.movable-sticker, .sticker-drawer, .sticker-toolbar, .sticker-resize-handle, .nl-inline-note-icon, [data-note-id], button, a, input, textarea, select, [role="button"], mark'
      )
    );
  };

  const openStickerMenuAtPoint = (clientX: number, clientY: number) => {
    window.getSelection()?.removeAllRanges();
    requestAnimationFrame(() => window.getSelection()?.removeAllRanges());
    setSelectedText('');
    setSelectionPos(null);
    setShowColorPicker(false);

    const pageEl = document.getElementById('page-container');
    if (pageEl) {
      const rect = pageEl.getBoundingClientRect();
      const relX = Math.max(12, Math.min(rect.width - 48, clientX - rect.left - 18));
      const relY = Math.max(12, Math.min(rect.height - 48, clientY - rect.top - 18));
      pendingStickerSpotRef.current = { x: Math.round(relX), y: Math.round(relY) };
    } else {
      pendingStickerSpotRef.current = null;
    }

    const drawerWidth = window.innerWidth < 640 ? 288 : 320;
    const approxDrawerHeight = 320;
    const left = Math.max(8, Math.min(window.innerWidth - drawerWidth - 8, clientX - drawerWidth / 2));
    const top = Math.max(64, Math.min(window.innerHeight - approxDrawerHeight - 16, clientY + 14));
    setStickerMenuPosition({ left: Math.round(left), top: Math.round(top) });
    setIsStickerDrawerOpen(true);
  };

  return (
    <div 
      className="flex-1 flex flex-col h-[calc(100dvh-62px)] min-h-0 bg-black/95 relative overflow-hidden select-none"
      onPointerMove={onPointerMoveContainer}
      onPointerUp={onPointerUpContainer}
    >
      {/* Top Reader Navbar (Espacioso y organizado) */}
      <div className="bg-[var(--card-bg)] border-b border-[var(--border-color)] px-2 sm:px-5 py-2 flex items-center justify-between gap-1.5 sm:gap-2 z-30 shadow-lg">
        {/* Left: Back button & Title */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1 overflow-hidden">
          <button
            onClick={onBackToLibrary}
            className="px-2 sm:px-3 py-1.5 rounded-xl text-xs font-cute font-bold bg-gradient-to-r from-pink-500/20 to-purple-500/20 border border-[var(--accent-pink)]/60 text-[var(--accent-pink)] hover:bg-[var(--accent-pink)] hover:text-black transition flex items-center gap-1.5 shadow-md active:scale-95 group shrink-0"
            title="Regresar a la Estantería (Esc)"
            aria-label="Regresar a la Estantería"
          >
            <ArrowLeft className="w-4 h-4 stroke-[2.5] transform group-hover:-translate-x-0.5 transition-transform" />
            <span className="hidden lg:inline font-bold">Estantería</span>
          </button>
          <div className="min-w-0 flex-1">
            <span className="dark-reborn-font font-bold text-xs sm:text-sm text-[var(--accent-pink)] truncate block">
              {book.title}
            </span>
            <span className="text-[10px] text-[var(--text-muted)] truncate block">
              {book.author}
            </span>
          </div>
        </div>

        {/* Right: Clean Primary Controls + Overflow Tools Menu */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {/* Índice de Capítulos, Buscador y Notas del Libro */}
          <button
            type="button"
            onClick={() => {
              setIsMoreToolsOpen(false);
              setIndexDrawerTab('chapters');
              setIsIndexDrawerOpen(true);
            }}
            className="px-2 sm:px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-black/40 border border-[var(--border-color)] text-[var(--text-main)] hover:text-[var(--accent-pink)] hover:border-[var(--accent-pink)] transition flex items-center gap-1 sm:gap-1.5"
            title="Índice de capítulos, buscar en el libro y notas/marcadores"
          >
            <List className="w-3.5 h-3.5 text-[var(--accent-pink)] shrink-0" />
            <span className="hidden md:inline">Índice</span>
            {allBookPageNotes.length > 0 && (
              <span className="text-[10px] px-1 rounded bg-pink-500/20 text-[var(--accent-pink)] font-bold">
                💬{allBookPageNotes.length}
              </span>
            )}
          </button>

          {/* Place / Remove Bookmark Button */}
          <button
            type="button"
            onClick={() => {
              setIsMoreToolsOpen(false);
              setIsChangingBookmarkStyle(false);
              if (currentPageBookmark?.styleId) {
                setSelectedBookmarkStyleId(currentPageBookmark.styleId);
                setSelectedCustomDesignId(currentPageBookmark.customDesignId || null);
              } else if (savedBookmarkDesigns.length > 0 && !selectedCustomDesignId) {
                setSelectedBookmarkStyleId(savedBookmarkDesigns[0].styleId);
                setSelectedCustomDesignId(savedBookmarkDesigns[0].id);
              }
              setIsBookmarkPickerOpen(true);
            }}
            className={`px-2 sm:px-2.5 py-1.5 rounded-xl text-xs transition border flex items-center gap-1 sm:gap-1.5 cursor-pointer ${
              isPageMarked
                ? 'bg-[var(--accent-pink)] text-black border-[var(--accent-pink)] font-bold shadow-sm'
                : 'bg-black/40 border-[var(--border-color)] text-[var(--text-muted)] hover:text-white hover:border-[var(--accent-pink)]'
            }`}
            title={
              isPageMarked
                ? 'Marcalibros colocado en esta página (toca para ver o quitar)'
                : 'Poner marcalibros en esta página para pausar lectura'
            }
            aria-label="Marcalibros de lectura"
          >
            <BookmarkIcon className={`w-3.5 h-3.5 shrink-0 ${isPageMarked ? 'fill-current' : ''}`} />
            <span className="hidden sm:inline">
              {isPageMarked ? 'Con marcador' : 'Marcar'}
            </span>
          </button>

          {/* Lectura en Voz Alta Offline (Android TTS nativo / Web Speech) */}
          <button
            type="button"
            onClick={() => {
              setIsMoreToolsOpen(false);
              toggleReadAloud();
            }}
            className={`px-2 sm:px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition flex items-center gap-1 sm:gap-1.5 cursor-pointer ${
              isReadingAloud
                ? 'bg-[var(--accent-purple)] text-white border-[var(--accent-purple)] shadow-md animate-pulse'
                : 'bg-black/40 border-[var(--border-color)] text-[var(--text-muted)] hover:text-white hover:border-[var(--accent-pink)]'
            }`}
            title={isReadingAloud ? 'Detener narración por voz' : 'Leer esta página en voz alta (sin internet)'}
            aria-label={isReadingAloud ? 'Detener narración por voz' : 'Leer en voz alta'}
          >
            {isReadingAloud ? (
              <VolumeX className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-[var(--accent-purple)] shrink-0" />
            )}
            <span className="hidden sm:inline">{isReadingAloud ? 'Parar' : 'Voz'}</span>
          </button>

          {/* Unico Icono Kawaii de Configuración de Lectura */}
          <button
            type="button"
            onClick={() => {
              setIsMoreToolsOpen(false);
              setIsSettingsModalOpen(true);
            }}
            className="px-2 sm:px-2.5 py-1.5 rounded-xl text-xs font-cute font-bold bg-gradient-to-r from-pink-500/20 via-purple-500/20 to-pink-500/10 border border-[var(--accent-pink)] text-[var(--accent-pink)] hover:bg-[var(--accent-pink)] hover:text-black transition flex items-center gap-1 sm:gap-1.5 shadow-md active:scale-95"
            title="Ajustes Kawaii de Lectura: Fuente, tamaño, márgenes, contraste, iluminación y modo PDF"
          >
            <span className="text-sm leading-none">🌸</span>
            <span className="hidden md:inline">Ajustes</span>
          </button>

          {/* Más Herramientas (Música, Stickers, Cita, Temporizador, Pantalla completa) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsMoreToolsOpen((v) => !v)}
              className={`px-2 sm:px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition flex items-center gap-1 sm:gap-1.5 ${
                isMoreToolsOpen || sleepTimerRemainingSec !== null || isMusicPlaying
                  ? 'bg-purple-500/20 border-[var(--accent-purple)] text-white shadow-sm'
                  : 'bg-black/40 border-[var(--border-color)] text-[var(--text-muted)] hover:text-white hover:border-[var(--accent-pink)]'
              }`}
              title="Más herramientas: Música, Stickers, Cita, Temporizador y Pantalla completa"
              aria-label="Más herramientas de lectura"
            >
              <MoreHorizontal className="w-4 h-4 shrink-0" />
              {sleepTimerRemainingSec !== null && (
                <span className="font-mono text-[10px] font-bold text-indigo-300">
                  {Math.floor(sleepTimerRemainingSec / 60)}:{String(sleepTimerRemainingSec % 60).padStart(2, '0')}
                </span>
              )}
              {isMusicPlaying && sleepTimerRemainingSec === null && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              )}
            </button>

            {isMoreToolsOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsMoreToolsOpen(false)}
                />
                <div className="absolute right-0 top-11 z-50 w-64 max-w-[calc(100vw-1rem)] bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-2.5 shadow-2xl modal-animate space-y-1.5">
                  {/* Música */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreToolsOpen(false);
                      if (!isVip) {
                        onOpenVipModal?.('music');
                        return;
                      }
                      if (onOpenMusicShelf) {
                        onOpenMusicShelf();
                      } else {
                        setIsMusicModalOpen(true);
                      }
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition ${
                      isMusicPlaying
                        ? 'bg-[var(--accent-purple)]/20 text-[var(--accent-purple)] border border-[var(--accent-purple)]/40'
                        : 'hover:bg-white/10 text-[var(--text-main)]'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{isMusicPlaying ? '🎶' : '🎵'}</span>
                      <span>Música ambiental</span>
                    </span>
                    {!isVip ? (
                      <span className="text-[10px] text-amber-300 font-bold">VIP 👑</span>
                    ) : isMusicPlaying ? (
                      <span className="text-[10px] text-emerald-400 font-bold">Sonando</span>
                    ) : null}
                  </button>

                  {/* Stickers */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreToolsOpen(false);
                      setStickerMenuPosition(null);
                      pendingStickerSpotRef.current = null;
                      setIsStickerDrawerOpen(!isStickerDrawerOpen);
                    }}
                    className="w-full px-3 py-2 rounded-xl text-xs font-semibold hover:bg-white/10 text-[var(--text-main)] flex items-center justify-between transition"
                  >
                    <span className="flex items-center gap-2">
                      <span>🎀</span>
                      <span>Stickers kawaii</span>
                    </span>
                    {currentPageStickers.length > 0 && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-pink-500/20 text-[var(--accent-pink)] font-bold">
                        {currentPageStickers.length}
                      </span>
                    )}
                  </button>

                  {/* Guardar Cita */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreToolsOpen(false);
                      handleCaptureSelection();
                    }}
                    className="w-full px-3 py-2 rounded-xl text-xs font-semibold hover:bg-white/10 text-[var(--text-main)] flex items-center justify-between transition"
                  >
                    <span className="flex items-center gap-2">
                      <Feather className="w-3.5 h-3.5 text-[var(--accent-purple)]" />
                      <span>Guardar cita en Baúl</span>
                    </span>
                  </button>

                  {/* Pantalla completa */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreToolsOpen(false);
                      toggleFullscreen();
                    }}
                    className="w-full px-3 py-2 rounded-xl text-xs font-semibold hover:bg-white/10 text-[var(--text-main)] flex items-center justify-between transition"
                  >
                    <span className="flex items-center gap-2">
                      {isFullscreen ? (
                        <Minimize2 className="w-3.5 h-3.5 text-[var(--accent-pink)]" />
                      ) : (
                        <Maximize2 className="w-3.5 h-3.5 text-[var(--accent-pink)]" />
                      )}
                      <span>{isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}</span>
                    </span>
                  </button>

                  {/* Temporizador de Descanso Nocturno integrado */}
                  <div className="pt-2 mt-1 border-t border-[var(--border-color)] space-y-2 px-1">
                    <div className="flex items-center justify-between text-[11px] font-bold text-indigo-300">
                      <span className="flex items-center gap-1.5">
                        <Moon className="w-3.5 h-3.5" />
                        <span>Temporizador descanso</span>
                      </span>
                      {sleepTimerRemainingSec !== null && (
                        <span className="font-mono text-[10px] text-white bg-indigo-500/30 px-1.5 py-0.5 rounded">
                          {Math.floor(sleepTimerRemainingSec / 60)}:{String(sleepTimerRemainingSec % 60).padStart(2, '0')}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-4 gap-1">
                      {[15, 30, 45, 60].map((mins) => (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => {
                            setSleepTimerRemainingSec(mins * 60);
                            setIsMoreToolsOpen(false);
                            setToastHighlight(`🌙 Temporizador activado: ${mins} min`);
                            setTimeout(() => setToastHighlight(null), 2400);
                          }}
                          className="py-1 rounded-lg bg-indigo-500/15 hover:bg-indigo-500 hover:text-black border border-indigo-400/30 text-[11px] font-bold text-indigo-200 transition"
                        >
                          {mins}m
                        </button>
                      ))}
                    </div>

                    <label className="flex items-center gap-2 text-[11px] text-[var(--text-muted)] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={sleepTimerStopMusic}
                        onChange={(e) => setSleepTimerStopMusic(e.target.checked)}
                        className="accent-indigo-400 rounded"
                      />
                      <span>Pausar música al terminar</span>
                    </label>

                    {sleepTimerRemainingSec !== null && (
                      <button
                        type="button"
                        onClick={() => {
                          setSleepTimerRemainingSec(null);
                          setIsMoreToolsOpen(false);
                          setToastHighlight('Temporizador detenido.');
                          setTimeout(() => setToastHighlight(null), 2000);
                        }}
                        className="w-full py-1.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-[11px] font-bold hover:bg-rose-500/30 transition"
                      >
                        Detener temporizador
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Movable Sticker Floating Palette Drawer */}
      {isStickerDrawerOpen && (
        <div
          className={`sticker-drawer ${
            stickerMenuPosition ? 'fixed z-50' : 'absolute top-14 right-2 sm:right-6 z-40'
          } bg-[var(--card-bg)] border border-[var(--border-color)] p-3 rounded-2xl shadow-2xl w-72 sm:w-80 modal-animate backdrop-blur-md`}
          style={
            stickerMenuPosition
              ? { left: `${stickerMenuPosition.left}px`, top: `${stickerMenuPosition.top}px` }
              : undefined
          }
        >
          <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2 mb-2">
            <div className="flex items-center gap-1.5">
              <span className="text-base">🐾</span>
              <span className="font-cute text-xs text-[var(--accent-pink)] font-bold">
                Stickers Movibles
              </span>
            </div>
            <button
              onClick={() => {
                setIsStickerDrawerOpen(false);
                setStickerMenuPosition(null);
              }}
              className="text-xs text-[var(--text-muted)] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Selector de tamaño para nuevos stickers */}
          <div className="mb-2.5 bg-black/50 border border-white/10 p-2 rounded-xl flex items-center justify-between gap-1.5">
            <span className="text-[11px] font-bold text-[var(--accent-pink)]">
              Tamaño:
            </span>
            <div className="flex items-center gap-1">
              {[
                { label: 'Pqño', scale: 0.65, title: 'Pequeño (65%)' },
                { label: 'Med', scale: 1.0, title: 'Mediano (100%)' },
                { label: 'Gde', scale: 1.6, title: 'Grande (160%)' },
                { label: 'XL', scale: 2.3, title: 'Extra Grande (230%)' }
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setDefaultStickerScale(preset.scale);
                    localStorage.setItem('nl_default_sticker_scale', String(preset.scale));
                    setToastHighlight(`Tamaño por defecto: ${preset.title} 📏`);
                  }}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold transition active:scale-95 ${
                    Math.abs(defaultStickerScale - preset.scale) < 0.1
                      ? 'bg-[var(--accent-pink)] text-black shadow'
                      : 'bg-black/40 text-[var(--text-muted)] hover:text-white border border-white/5'
                  }`}
                  title={preset.title}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {kidsModeEnabled ? (
            <>
              <div className="flex items-center gap-1 mb-2 overflow-x-auto pb-1 scrollbar-none">
                {KIDS_STICKER_PACKS.map((pack) => (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={() => setActiveStickerPack(pack.id)}
                    className={`min-h-[30px] px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap shrink-0 transition flex items-center gap-1 ${
                      activeStickerPack === pack.id
                        ? 'bg-[var(--accent-pink)] text-black shadow-sm'
                        : 'bg-black/40 text-[var(--text-muted)] hover:text-white border border-white/10'
                    }`}
                  >
                    <span>{pack.emoji}</span>
                    <span>{pack.label}</span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-6 gap-2 max-h-48 overflow-y-auto p-1 scrollbar-none">
                {(
                  KIDS_STICKER_PACKS.find((p) => p.id === activeStickerPack)?.stickers ||
                  KIDS_STICKER_PACKS[0].stickers
                ).map((emoji, idx) => (
                  <button
                    key={`${activeStickerPack}-${idx}`}
                    type="button"
                    onClick={() => handleAddSticker(emoji, idx)}
                    className="text-2xl p-1.5 rounded-xl transition transform hover:scale-125 flex items-center justify-center border active:scale-95 bg-black/40 hover:bg-white/15 border-transparent hover:border-[var(--accent-pink)]"
                    title="Pegar sticker"
                  >
                    <span>{emoji}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              {!isVip && (
                <p className="text-[10px] text-amber-300 font-semibold mb-2 flex items-center justify-between bg-amber-400/10 px-2 py-1 rounded-lg border border-amber-400/20">
                  <span>Gratis: Stickers de gatitos 😸</span>
                  <button
                    type="button"
                    onClick={() => onOpenVipModal?.('stickers')}
                    className="underline hover:text-white flex items-center gap-1"
                  >
                    <span>VIP: Todos los stickers</span>
                    <span>👑</span>
                  </button>
                </p>
              )}

              <div className="grid grid-cols-6 gap-2 max-h-48 overflow-y-auto p-1 scrollbar-none">
                {KAWAII_STICKERS.map((emoji, idx) => {
                  const isCat = FREE_CAT_STICKERS.includes(emoji);
                  const isLocked = !isVip && !isCat;
                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        if (isLocked) {
                          onOpenVipModal?.('stickers');
                          return;
                        }
                        handleAddSticker(emoji, idx);
                      }}
                      className={`text-2xl p-1.5 rounded-xl transition transform hover:scale-125 flex items-center justify-center border relative active:scale-95 ${
                        isLocked
                          ? 'bg-black/50 border-amber-400/30 opacity-75 hover:border-amber-400'
                          : 'bg-black/40 hover:bg-white/15 border-transparent hover:border-[var(--accent-pink)]'
                      }`}
                      title={isLocked ? 'Sticker Exclusivo VIP ($2/mes) 👑 (Solo gatitos son gratis)' : 'Pegar sticker'}
                    >
                      <span>{emoji}</span>
                      {isLocked && (
                        <span className="absolute -top-1 -right-1 text-[9px] leading-none">
                          👑
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {currentPageStickers.length > 0 && (
            <div className="mt-2.5 pt-2 border-t border-[var(--border-color)] flex justify-between items-center text-[10px]">
              <span className="text-[var(--text-muted)]">
                {currentPageStickers.length} sticker{currentPageStickers.length > 1 ? 's' : ''} en esta pág.
              </span>
              <button
                onClick={() => onSaveStickers(pageKey, [])}
                className="text-red-400 hover:underline flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" />
                Limpiar página
              </button>
            </div>
          )}
        </div>
      )}

      {/* Floating Text Selection Menu (Desktop only; mobile uses dedicated bottom bar so Android/iOS handles don't collide) */}
      {selectionPos && selectedText && (
        <div
          className="hidden md:flex fixed z-50 bg-[var(--card-bg)] border border-[var(--accent-pink)] rounded-2xl p-1.5 shadow-2xl items-center gap-1 modal-animate backdrop-blur-md"
          style={{ left: `${selectionPos.x}px`, top: `${selectionPos.y}px` }}
        >
          {showColorPicker ? (
            <div className="flex items-center gap-1.5 px-1 py-0.5">
              {/* Gratis: Amarillo */}
              <button
                onClick={() => handleAddHighlight('gold')}
                className="w-5 h-5 rounded-full bg-amber-400 hover:scale-125 transition border border-white/40 shadow-sm"
                title="Amarillo / Dorado Sepia (Gratis)"
              />
              {/* Gratis: Gris */}
              <button
                onClick={() => handleAddHighlight('gris')}
                className="w-5 h-5 rounded-full bg-[#94a3b8] hover:scale-125 transition border border-white/40 shadow-sm"
                title="Gris Plata (Gratis)"
              />

              {/* Separador */}
              <div className="h-3.5 w-px bg-white/20 mx-0.5" />

              {/* VIP: Rosa Neón */}
              <button
                onClick={() => handleAddHighlight('pink')}
                className={`w-5 h-5 rounded-full bg-pink-400 hover:scale-125 transition border border-white/20 relative flex items-center justify-center ${!isVip ? 'opacity-80' : ''}`}
                title={!isVip ? 'Rosa Neón (👑 Exclusivo VIP $2/mes)' : 'Rosa Neón'}
              >
                {!isVip && <span className="text-[8px] leading-none">👑</span>}
              </button>

              {/* VIP: Rosa Pastel */}
              <button
                onClick={() => handleAddHighlight('rosa-pastel')}
                className={`w-5 h-5 rounded-full bg-[#fbcfe8] hover:scale-125 transition border border-pink-300 relative flex items-center justify-center ${!isVip ? 'opacity-80' : ''}`}
                title={!isVip ? 'Rosa Pastel (👑 Exclusivo VIP $2/mes)' : 'Rosa Pastel'}
              >
                {!isVip && <span className="text-[8px] leading-none">👑</span>}
              </button>

              {/* VIP: Púrpura */}
              <button
                onClick={() => handleAddHighlight('purple')}
                className={`w-5 h-5 rounded-full bg-purple-400 hover:scale-125 transition border border-white/20 relative flex items-center justify-center ${!isVip ? 'opacity-80' : ''}`}
                title={!isVip ? 'Púrpura Amatista (👑 Exclusivo VIP $2/mes)' : 'Púrpura Amatista'}
              >
                {!isVip && <span className="text-[8px] leading-none">👑</span>}
              </button>

              {/* VIP: Lila */}
              <button
                onClick={() => handleAddHighlight('lila')}
                className={`w-5 h-5 rounded-full bg-[#d8b4fe] hover:scale-125 transition border border-purple-300 relative flex items-center justify-center ${!isVip ? 'opacity-80' : ''}`}
                title={!isVip ? 'Lila Mágico (👑 Exclusivo VIP $2/mes)' : 'Lila Mágico'}
              >
                {!isVip && <span className="text-[8px] leading-none">👑</span>}
              </button>

              {/* VIP: Rojo */}
              <button
                onClick={() => handleAddHighlight('rojo')}
                className={`w-5 h-5 rounded-full bg-red-500 hover:scale-125 transition border border-white/20 relative flex items-center justify-center ${!isVip ? 'opacity-80' : ''}`}
                title={!isVip ? 'Rojo Carmesí (👑 Exclusivo VIP $2/mes)' : 'Rojo Carmesí'}
              >
                {!isVip && <span className="text-[8px] leading-none">👑</span>}
              </button>

              {/* VIP: Esmeralda */}
              <button
                onClick={() => handleAddHighlight('emerald')}
                className={`w-5 h-5 rounded-full bg-emerald-400 hover:scale-125 transition border border-white/20 relative flex items-center justify-center ${!isVip ? 'opacity-80' : ''}`}
                title={!isVip ? 'Esmeralda Místico (👑 Exclusivo VIP $2/mes)' : 'Esmeralda'}
              >
                {!isVip && <span className="text-[8px] leading-none">👑</span>}
              </button>
              <button
                onClick={() => setShowColorPicker(false)}
                className="p-1 text-xs text-[var(--text-muted)] hover:text-white"
              >
                ✕
              </button>
            </div>
          ) : (
            <>
              <button
                onClick={() => setShowColorPicker(true)}
                className="px-2 py-1 rounded-xl bg-pink-500/20 text-[var(--accent-pink)] hover:bg-pink-500 hover:text-black transition text-xs font-semibold flex items-center gap-1"
                title="Subrayar texto (Amarillo y Gris gratis, 6 colores VIP 👑)"
              >
                <Highlighter className="w-3.5 h-3.5" />
                <span>Subrayar</span>
              </button>
              <button
                onClick={() => handleOpenNoteComposer(selectedText)}
                className="px-2 py-1 rounded-xl bg-pink-500/20 border border-pink-400/40 text-pink-200 hover:bg-[var(--accent-pink)] hover:text-black transition text-xs font-semibold flex items-center gap-1"
                title="Colocar nota pequeña 💬 al lado de esta línea"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Nota 💬</span>
              </button>
              <button
                onClick={() => {
                  if (!isVip && quotesCount !== undefined && quotesCount >= 3) {
                    onOpenVipModal?.('notes');
                    setToastHighlight('👑 Límite de 3 notas alcanzado. Pásate a VIP ($2/mes) para notas infinitas.');
                    return;
                  }
                  onOpenAddQuote(selectedText);
                  setSelectionPos(null);
                }}
                className="px-2 py-1 rounded-xl bg-purple-500/20 text-[var(--accent-purple)] hover:bg-purple-500 hover:text-black transition text-xs font-semibold flex items-center gap-1"
                title="Guardar como Cita"
              >
                <Feather className="w-3.5 h-3.5" />
                <span>Cita</span>
                {!isVip && quotesCount !== undefined && quotesCount >= 3 && (
                  <span className="text-[9px] text-amber-300 font-bold">👑</span>
                )}
              </button>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(selectedText);
                  setSelectionPos(null);
                  setToastHighlight('Copiado al portapapeles 📋');
                  setTimeout(() => setToastHighlight(null), 2000);
                }}
                className="p-1.5 rounded-xl hover:bg-white/10 text-[var(--text-main)] transition text-xs"
                title="Copiar texto"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      )}

      {/* Menú de Copiar del Móvil y Acciones Rápidas Literarias */}
      {selectedText && (
        <div className="fixed bottom-16 left-1/2 -translate-x-1/2 z-50 w-[94%] max-w-md bg-[var(--card-bg)]/95 backdrop-blur-xl border-2 border-[var(--accent-pink)] rounded-2xl p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_10px_35px_rgba(0,0,0,0.85)] flex flex-col gap-2.5 modal-animate">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border-color)] pb-1.5">
            <span className="text-[11px] font-bold text-[var(--accent-pink)] flex items-center gap-1.5 truncate">
              <span>✍️</span> Copiar y Subrayar ({selectedText.length})
            </span>
            <button
              onClick={() => {
                setSelectedText('');
                setSelectionPos(null);
                window.getSelection()?.removeAllRanges();
              }}
              className="p-1.5 rounded-lg text-xs text-[var(--text-muted)] hover:text-white hover:bg-white/10"
              title="Cerrar selección"
            >
              ✕
            </button>
          </div>

          <div className="text-xs italic text-[var(--text-main)] bg-black/50 p-2 rounded-xl border border-white/5 line-clamp-2 select-text">
            "{selectedText}"
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            {/* Botón Copiar al Portapapeles (Estilo Móvil) */}
            <button
              onClick={() => {
                navigator.clipboard.writeText(selectedText);
                setToastHighlight('Copiado al portapapeles 📋');
                setTimeout(() => setToastHighlight(null), 2500);
              }}
              className="px-3 py-2 bg-black/60 border border-[var(--border-color)] hover:border-[var(--accent-pink)] rounded-xl text-xs font-bold text-[var(--text-main)] flex items-center gap-1.5 transition shrink-0 active:scale-95"
              title="Copiar texto al portapapeles"
            >
              <Copy className="w-3.5 h-3.5 text-[var(--accent-pink)]" />
              <span>Copiar</span>
            </button>

            {/* Subrayadores de Colores */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 bg-black/50 p-1.5 rounded-xl border border-white/10">
              {/* Gratis: Amarillo */}
              <button
                onClick={() => handleAddHighlight('gold')}
                className="w-6 h-6 sm:w-5 sm:h-5 rounded-full bg-amber-400 hover:scale-125 active:scale-95 transition border border-white/40 shadow-sm"
                title="Amarillo / Dorado Sepia (Gratis)"
              />
              {/* Gratis: Gris */}
              <button
                onClick={() => handleAddHighlight('gris')}
                className="w-6 h-6 sm:w-5 sm:h-5 rounded-full bg-[#94a3b8] hover:scale-125 active:scale-95 transition border border-white/40 shadow-sm"
                title="Gris Plata (Gratis)"
              />

              {/* Separador */}
              <div className="h-4 w-px bg-white/20 mx-0.5" />

              {/* VIP: Rosa Neón */}
              <button
                onClick={() => handleAddHighlight('pink')}
                className={`w-6 h-6 sm:w-5 sm:h-5 rounded-full bg-pink-400 hover:scale-125 active:scale-95 transition border border-white/30 relative flex items-center justify-center ${!isVip ? 'opacity-80' : ''}`}
                title={!isVip ? 'Rosa Neón (👑 Exclusivo VIP $2/mes)' : 'Rosa Neón'}
              >
                {!isVip && <span className="text-[9px] leading-none">👑</span>}
              </button>

              {/* VIP: Rosa Pastel */}
              <button
                onClick={() => handleAddHighlight('rosa-pastel')}
                className={`w-6 h-6 sm:w-5 sm:h-5 rounded-full bg-[#fbcfe8] hover:scale-125 active:scale-95 transition border border-pink-300 relative flex items-center justify-center ${!isVip ? 'opacity-80' : ''}`}
                title={!isVip ? 'Rosa Pastel (👑 Exclusivo VIP $2/mes)' : 'Rosa Pastel'}
              >
                {!isVip && <span className="text-[9px] leading-none">👑</span>}
              </button>

              {/* VIP: Púrpura */}
              <button
                onClick={() => handleAddHighlight('purple')}
                className={`w-6 h-6 sm:w-5 sm:h-5 rounded-full bg-purple-400 hover:scale-125 active:scale-95 transition border border-white/30 relative flex items-center justify-center ${!isVip ? 'opacity-80' : ''}`}
                title={!isVip ? 'Púrpura Amatista (👑 Exclusivo VIP $2/mes)' : 'Púrpura Amatista'}
              >
                {!isVip && <span className="text-[9px] leading-none">👑</span>}
              </button>

              {/* VIP: Lila */}
              <button
                onClick={() => handleAddHighlight('lila')}
                className={`w-6 h-6 sm:w-5 sm:h-5 rounded-full bg-[#d8b4fe] hover:scale-125 active:scale-95 transition border border-purple-300 relative flex items-center justify-center ${!isVip ? 'opacity-80' : ''}`}
                title={!isVip ? 'Lila Mágico (👑 Exclusivo VIP $2/mes)' : 'Lila Mágico'}
              >
                {!isVip && <span className="text-[9px] leading-none">👑</span>}
              </button>

              {/* VIP: Rojo */}
              <button
                onClick={() => handleAddHighlight('rojo')}
                className={`w-6 h-6 sm:w-5 sm:h-5 rounded-full bg-red-500 hover:scale-125 active:scale-95 transition border border-white/30 relative flex items-center justify-center ${!isVip ? 'opacity-80' : ''}`}
                title={!isVip ? 'Rojo Carmesí (👑 Exclusivo VIP $2/mes)' : 'Rojo Carmesí'}
              >
                {!isVip && <span className="text-[9px] leading-none">👑</span>}
              </button>

              {/* VIP: Esmeralda */}
              <button
                onClick={() => handleAddHighlight('emerald')}
                className={`w-6 h-6 sm:w-5 sm:h-5 rounded-full bg-emerald-400 hover:scale-125 active:scale-95 transition border border-white/30 relative flex items-center justify-center ${!isVip ? 'opacity-80' : ''}`}
                title={!isVip ? 'Esmeralda Místico (👑 Exclusivo VIP $2/mes)' : 'Esmeralda'}
              >
                {!isVip && <span className="text-[9px] leading-none">👑</span>}
              </button>
            </div>

            {/* Colocar Nota 💬 en la línea */}
            <button
              onClick={() => handleOpenNoteComposer(selectedText)}
              className="px-3 py-2 bg-pink-500/25 border border-pink-400/50 hover:bg-[var(--accent-pink)] hover:text-black rounded-xl text-xs font-bold text-pink-200 flex items-center gap-1 transition shrink-0 active:scale-95"
              title="Colocar nota pequeña 💬 al lado de la línea"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Nota 💬</span>
            </button>

            {/* Crear Cita */}
            <button
              onClick={() => {
                if (!isVip && quotesCount !== undefined && quotesCount >= 3) {
                  onOpenVipModal?.('notes');
                  setToastHighlight('👑 Límite de 3 notas alcanzado. Pásate a VIP ($2/mes) para notas infinitas.');
                  return;
                }
                onOpenAddQuote(selectedText);
                setSelectedText('');
                setSelectionPos(null);
              }}
              className="px-3 py-2 bg-purple-500/30 border border-purple-500/50 hover:bg-purple-500 hover:text-black rounded-xl text-xs font-bold text-[var(--accent-purple)] flex items-center gap-1 transition shrink-0 active:scale-95"
              title="Guardar como Cita en el Baúl"
            >
              <Feather className="w-3.5 h-3.5" />
              <span>Cita</span>
              {!isVip && quotesCount !== undefined && quotesCount >= 3 && (
                <span className="text-[9px] text-amber-300 font-bold">👑</span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Main Viewport Container */}
      <div 
        ref={containerRef}
        id="reader-viewport"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('.movable-sticker') || (e.target as HTMLElement).closest('.sticker-drawer')) return;
          if (selectedStickerId) setSelectedStickerId(null);
        }}
        onDoubleClick={(e) => {
          if (loadingFile || fileError) return;
          if (Date.now() - lastDoubleTapAtRef.current < 550) return;
          if (isExcludedStickerMenuTarget(e.target)) return;
          openStickerMenuAtPoint(e.clientX, e.clientY);
        }}
        onTouchStart={(e) => {
          if (loadingFile || fileError) return;
          if (e.touches.length === 1 && !activeDragRef.current && !activeResizeRef.current && !isExcludedStickerMenuTarget(e.target)) {
            tapStartRef.current = {
              x: e.touches[0].clientX,
              y: e.touches[0].clientY,
              time: Date.now()
            };
          } else {
            tapStartRef.current = null;
          }
        }}
        onTouchEnd={(e) => {
          const tapStart = tapStartRef.current;
          tapStartRef.current = null;
          if (!tapStart || loadingFile || fileError || activeDragRef.current || activeResizeRef.current) return;
          if (isExcludedStickerMenuTarget(e.target)) return;
          const touch = e.changedTouches[0];
          if (!touch) return;
          const now = Date.now();
          const elapsed = now - tapStart.time;
          const moveDist = Math.hypot(touch.clientX - tapStart.x, touch.clientY - tapStart.y);
          if (elapsed > 320 || moveDist > 24) {
            lastTapRef.current = null;
            return;
          }
          const prevTap = lastTapRef.current;
          if (prevTap && now - prevTap.time <= 450 && Math.hypot(touch.clientX - prevTap.x, touch.clientY - prevTap.y) <= 60) {
            lastTapRef.current = null;
            lastDoubleTapAtRef.current = now;
            openStickerMenuAtPoint(touch.clientX, touch.clientY);
          } else {
            lastTapRef.current = { x: touch.clientX, y: touch.clientY, time: now };
          }
        }}
        className={`flex-1 relative overflow-auto flex justify-center items-start p-2 sm:p-5 touch-manipulation ${
          isReadingAloud ? 'pb-32 sm:pb-40' : ''
        }`}
      >
        {loadingFile ? (
          <div className="my-auto text-center py-20">
            <div className="text-4xl animate-bounce mb-3">🐾</div>
            <p className="font-cute text-sm text-[var(--accent-pink)]">
              Cargando tomo literario...
            </p>
          </div>
        ) : fileError ? (
          <div className="my-auto max-w-md bg-red-950/40 border border-red-500/50 rounded-2xl p-6 text-center space-y-4">
            <div>
              <p className="text-3xl mb-2">🦇</p>
              <h4 className="font-bold text-sm text-red-300 mb-1">
                No se pudo abrir el libro
              </h4>
              <p className="text-xs text-red-200/85 leading-relaxed">{fileError}</p>
            </div>

            {isMissingFileError && (book.type === 'epub' || book.type === 'pdf') && (
              <>
                <input
                  ref={relinkFileInputRef}
                  type="file"
                  accept={book.type === 'pdf' ? '.pdf,application/pdf' : '.epub,application/epub+zip'}
                  className="hidden"
                  onChange={async (e) => {
                    const picked = e.target.files?.[0];
                    e.target.value = '';
                    if (!picked) return;
                    try {
                      setLoadingFile(true);
                      setFileError(null);
                      setIsMissingFileError(false);
                      const buf = await picked.arrayBuffer();
                      await saveFileToDB(book.id, buf);
                      setReloadNonce((n) => n + 1);
                    } catch {
                      setLoadingFile(false);
                      setIsMissingFileError(true);
                      setFileError('No se pudo guardar el archivo seleccionado en este navegador.');
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => relinkFileInputRef.current?.click()}
                  className="w-full px-4 py-2.5 bg-[var(--accent-pink)] hover:brightness-110 text-black font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>
                    Seleccionar {book.fileName ? `"${book.fileName}"` : `archivo .${book.type}`}
                  </span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onBackToLibrary}
              className="w-full px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-xl transition cursor-pointer"
            >
              Volver a la Biblioteca
            </button>
          </div>
        ) : (
          /* Book Page Card with Readers, Swipe Turn & Movable Stickers Layer */
          <div
            id="page-container"
            onMouseUp={handleTextSelection}
            onTouchStart={(e) => {
              if (
                e.touches.length === 1 &&
                !activeDragRef.current &&
                !activeResizeRef.current &&
                !isExcludedStickerMenuTarget(e.target)
              ) {
                pageSwipeStartRef.current = {
                  x: e.touches[0].clientX,
                  y: e.touches[0].clientY,
                  time: Date.now()
                };
              } else {
                pageSwipeStartRef.current = null;
              }
            }}
            onTouchEnd={(e) => {
              if (!isExcludedStickerMenuTarget(e.target)) {
                handleTextSelection();
              }
              const start = pageSwipeStartRef.current;
              pageSwipeStartRef.current = null;
              if (!start || activeDragRef.current || activeResizeRef.current) return;
              if (book.type === 'pdf' && !pdfReflowMode && zoomLevel > 1.05) return;
              const sel = window.getSelection()?.toString().trim();
              if (sel) return;
              const touch = e.changedTouches[0];
              if (!touch) return;
              const dx = touch.clientX - start.x;
              const dy = touch.clientY - start.y;
              const elapsed = Date.now() - start.time;
              if (elapsed < 450 && Math.abs(dx) > 65 && Math.abs(dy) < 45 && Math.abs(dx) > Math.abs(dy) * 1.8) {
                if (dx < 0 && currentPage < totalPages) {
                  changePage(1);
                } else if (dx > 0 && currentPage > 1) {
                  changePage(-1);
                }
              }
            }}
            className={`relative shadow-2xl min-h-[60dvh] sm:min-h-[540px] ${
              book.type === 'pdf'
                ? zoomLevel > 1.0 && !pdfReflowMode
                  ? 'w-auto max-w-none'
                  : containerWidth === 'narrow'
                  ? 'w-full max-w-xl'
                  : containerWidth === 'wide'
                  ? 'w-full max-w-4xl'
                  : 'w-full max-w-3xl'
                : containerWidth === 'narrow'
                ? 'w-full max-w-xl'
                : containerWidth === 'wide'
                ? 'w-full max-w-4xl'
                : 'w-full max-w-3xl'
            } rounded-2xl overflow-x-clip transition-colors my-auto px-5 py-3 sm:p-6 border border-[var(--border-color)] ${
              flipDirection === 'forward' ? 'page-flip-forward' : flipDirection === 'backward' ? 'page-flip-backward' : ''
            }`}
            style={{
              backgroundColor: currentReaderModeConfig.bg,
              color: currentReaderModeConfig.text,
              fontFamily: currentFont
            }}
          >
            {/* Hanging Visual Bookmark Ribbon on Bookmarked Pages */}
            {currentPageBookmark && (() => {
              const bmTheme = getBookmarkThemeById(currentPageBookmark.styleId);
              return (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsChangingBookmarkStyle(false);
                    setIsBookmarkPickerOpen(true);
                  }}
                  className="absolute top-0 right-9 sm:right-16 z-40 group/bm flex flex-col items-center cursor-pointer focus:outline-none"
                  title="Toca para ver o quitar tu marcalibros"
                  aria-label="Marcalibros colocado en esta página"
                >
                  <div
                    className="w-11 sm:w-14 h-24 sm:h-28 shadow-[0_8px_20px_rgba(0,0,0,0.5)] border-x border-b border-white/25 overflow-hidden relative transition-transform duration-200 group-hover/bm:translate-y-1"
                    style={{
                      background: bmTheme.imageSrc ? undefined : bmTheme.swatch,
                      clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 84%, 0 100%)'
                    }}
                  >
                    {bmTheme.imageSrc ? (
                      <img
                        src={bmTheme.imageSrc}
                        alt={bmTheme.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className="w-full h-full flex flex-col items-center justify-center p-1"
                        style={{
                          background: `linear-gradient(180deg, ${bmTheme.bgTop}, ${bmTheme.bgBottom})`,
                          color: bmTheme.accent
                        }}
                      >
                        <BookmarkIcon className="w-4 h-4 fill-current mb-0.5" />
                        <span className="text-[8px] font-bold leading-tight text-center line-clamp-2">
                          {bmTheme.label}
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-x-0 top-0 h-2 bg-black/25" />
                  </div>
                  <span className="mt-1 px-2 py-0.5 rounded-full bg-black/80 text-[9px] font-bold text-[var(--accent-pink)] border border-[var(--accent-pink)]/40 opacity-0 group-hover/bm:opacity-100 transition-opacity whitespace-nowrap shadow-md">
                    Quitar / Ver
                  </span>
                </button>
              );
            })()}

            {/* LADO IZQUIERDO: Pasar página anterior encima del lector */}
            <button
              type="button"
              onTouchStart={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                if (currentPage > 1) changePage(-1);
              }}
              disabled={currentPage <= 1}
              className={`absolute left-0 top-0 bottom-0 w-7 sm:w-14 z-30 flex items-start justify-start pl-0.5 sm:pl-2 group/prev transition-opacity cursor-pointer select-none ${
                currentPage <= 1 ? 'opacity-0 pointer-events-none' : 'opacity-40 hover:opacity-100'
              }`}
              title="Página Anterior (Lado izquierdo) [←]"
              aria-label="Página anterior"
            >
              <div className="sticky top-[42vh] w-6 sm:w-9 h-14 sm:h-20 rounded-r-2xl bg-black/70 backdrop-blur-md border border-l-0 border-[var(--border-color)] group-hover/prev:border-[var(--accent-pink)] group-hover/prev:bg-[var(--accent-pink)]/25 flex items-center justify-center text-[var(--text-muted)] group-hover/prev:text-[var(--accent-pink)] transition shadow-2xl transform group-hover/prev:-translate-x-0.5">
                <ChevronLeft className="w-4 h-4 sm:w-6 sm:h-6 stroke-[2.5]" />
              </div>
            </button>

            {/* LADO DERECHO: Pasar página adelante encima del lector */}
            <button
              type="button"
              onTouchStart={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                if (currentPage < totalPages) changePage(1);
              }}
              disabled={currentPage >= totalPages}
              className={`absolute right-0 top-0 bottom-0 w-7 sm:w-14 z-30 flex items-start justify-end pr-0.5 sm:pr-2 group/next transition-opacity cursor-pointer select-none ${
                currentPage >= totalPages ? 'opacity-0 pointer-events-none' : 'opacity-40 hover:opacity-100'
              }`}
              title="Página Siguiente (Lado derecho) [→]"
              aria-label="Página siguiente"
            >
              <div className="sticky top-[42vh] w-6 sm:w-9 h-14 sm:h-20 rounded-l-2xl bg-black/70 backdrop-blur-md border border-r-0 border-[var(--border-color)] group-hover/next:border-[var(--accent-pink)] group-hover/next:bg-[var(--accent-pink)]/25 flex items-center justify-center text-[var(--text-muted)] group-hover/next:text-[var(--accent-pink)] transition shadow-2xl transform group-hover/next:translate-x-0.5">
                <ChevronRight className="w-4 h-4 sm:w-6 sm:h-6 stroke-[2.5]" />
              </div>
            </button>

            {/* 1. PDF Canvas & Reflow Adaptable (Sin barras estorbosas en la página) */}
            {book.type === 'pdf' && (
              <div className="w-full flex flex-col items-center">
                {/* VISTA 1: Modo Acomodar Letras (Reflow Adaptable sin desbordamiento horizontal) */}
                {pdfReflowMode ? (
                  <div className="w-full">
                    {pdfPageLoading ? (
                      <div className="text-center py-16 px-4 space-y-2 opacity-75">
                        <div className="text-2xl animate-pulse">📖</div>
                        <p className="text-xs text-[var(--text-muted)]">
                          Cargando página {currentPage}...
                        </p>
                      </div>
                    ) : pdfPageText ? (
                      (() => {
                        const { nodes, unmatchedNotes } = renderPageTextContent(
                          pdfPageText,
                          currentPageHighlights,
                          currentPageNotes,
                          activeTtsSegment && activeTtsSegment.page === currentPage
                            ? { start: activeTtsSegment.start, end: activeTtsSegment.end }
                            : null
                        );
                        return (
                          <div className="space-y-2">
                            {unmatchedNotes.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5 px-2 sm:px-4 pt-1">
                                {unmatchedNotes.map((n) => (
                                  <button
                                    key={`unmatched-pdf-${n.id}`}
                                    type="button"
                                    data-note-id={n.id}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setViewingNote(n);
                                      setEditingNoteText(n.note);
                                      setIsEditingViewingNote(false);
                                    }}
                                    className="nl-inline-note-icon text-[11px]"
                                    title={`Nota: ${n.note}`}
                                  >
                                    <span>💬</span>
                                    <span className="max-w-[110px] truncate">{n.lineText}</span>
                                  </button>
                                ))}
                              </div>
                            )}
                            <div
                              className="prose max-w-none transition-all whitespace-pre-line select-text break-words px-1 sm:px-4 py-2"
                              style={{
                                fontSize: `${fontSize}px`,
                                lineHeight: lineHeight,
                                color: currentReaderModeConfig.text,
                                fontFamily: currentFont
                              }}
                            >
                              {nodes}
                            </div>
                          </div>
                        );
                      })()
                    ) : (
                      <div className="text-center py-12 px-4 space-y-3 bg-black/30 rounded-2xl border border-white/5">
                        <div className="text-3xl animate-bounce">📜</div>
                        <h4 className="font-bold text-sm text-[var(--accent-pink)]">
                          Modo Lectura Adaptable
                        </h4>
                        <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
                          Si esta página contiene texto, se extraerá automáticamente. Si es un documento escaneado como imagen, cambia al modo "Página Fija".
                        </p>
                        <button
                          type="button"
                          onClick={() => setPdfReflowMode(false)}
                          className="px-3 py-1.5 bg-[var(--accent-pink)] text-black font-bold text-xs rounded-xl"
                        >
                          Ver en Página Fija
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  /* VISTA 2: Vista Página Fija (Canvas con Capa de Selección Directa y Subrayados Visuales) */
                  <div
                    data-pdf-scroll-wrapper="true"
                    className="w-full flex justify-center items-center overflow-x-auto overflow-y-visible p-1"
                  >
                    <div 
                      className="relative mx-auto shadow-2xl rounded-lg overflow-hidden select-text"
                      style={{
                        width: pdfViewportDim.width > 0 ? `${pdfViewportDim.width}px` : 'auto',
                        height: pdfViewportDim.height > 0 ? `${pdfViewportDim.height}px` : 'auto'
                      }}
                    >
                      <canvas
                        ref={canvasRef}
                        className="block mx-auto rounded-lg transition-all duration-150"
                        style={{
                          width: pdfViewportDim.width > 0 ? `${pdfViewportDim.width}px` : '100%',
                          height: pdfViewportDim.height > 0 ? `${pdfViewportDim.height}px` : 'auto'
                        }}
                      />

                      {/* Capa de texto activo en lectura por voz sobre el lienzo del PDF */}
                      {Array.from(activePdfTtsIndices).map((itemIdx) => {
                        const item = pdfTextItems[itemIdx];
                        if (!item) return null;
                        return (
                          <div
                            key={`pdf-tts-${itemIdx}`}
                            data-tts-active="true"
                            className="absolute rounded bg-amber-300/40 ring-2 ring-[var(--accent-pink)] shadow-[0_0_10px_rgba(255,105,180,0.45)] pointer-events-none z-15 transition-all"
                            style={{
                              left: `${item.left}px`,
                              top: `${item.top}px`,
                              width: `${item.width}px`,
                              height: `${item.height}px`
                            }}
                          />
                        );
                      })}

                      {/* Capa de subrayados y citas marcadas directamente sobre el lienzo del PDF */}
                      {currentPageHighlights.map((hl) => {
                        const cleanQuote = hl.text.toLowerCase().trim();
                        const matchingItems = pdfTextItems.filter((item) => {
                          const itemStr = item.str.toLowerCase();
                          return cleanQuote.includes(itemStr) || itemStr.includes(cleanQuote);
                        });

                        const highlightColors: Record<HighlightColor, string> = {
                          pink: 'bg-pink-500/35 border-b-2 border-pink-400 shadow-[0_0_8px_rgba(244,63,94,0.5)]',
                          purple: 'bg-purple-500/35 border-b-2 border-purple-400 shadow-[0_0_8px_rgba(168,85,247,0.5)]',
                          lila: 'bg-purple-300/35 border-b-2 border-purple-300 shadow-[0_0_8px_rgba(216,180,254,0.5)]',
                          gris: 'bg-slate-400/35 border-b-2 border-slate-300 shadow-[0_0_8px_rgba(148,163,184,0.5)]',
                          'rosa-pastel': 'bg-pink-300/35 border-b-2 border-pink-300 shadow-[0_0_8px_rgba(244,114,182,0.5)]',
                          rojo: 'bg-red-500/35 border-b-2 border-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]',
                          gold: 'bg-amber-500/35 border-b-2 border-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.5)]',
                          emerald: 'bg-emerald-500/35 border-b-2 border-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.5)]'
                        };

                        return matchingItems.map((item, idx) => (
                          <div
                            key={`pdf-hl-${hl.id}-${idx}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenAddQuote(hl.text);
                            }}
                            className={`absolute rounded cursor-pointer transition-all hover:brightness-125 z-10 ${highlightColors[hl.color] || highlightColors.pink}`}
                            style={{
                              left: `${item.left}px`,
                              top: `${item.top}px`,
                              width: `${item.width}px`,
                              height: `${item.height}px`
                            }}
                            title={`Cita marcada: "${hl.text}". Clic para abrir en el Baúl.`}
                          />
                        ));
                      })}

                      {/* Capa de texto seleccionable directamente sobre el lienzo del PDF */}
                      <div 
                        className="pdf-text-layer absolute inset-0 select-text pointer-events-auto z-20"
                        style={{
                          width: pdfViewportDim.width > 0 ? `${pdfViewportDim.width}px` : '100%',
                          height: pdfViewportDim.height > 0 ? `${pdfViewportDim.height}px` : 'auto'
                        }}
                      >
                        {pdfTextItems.map((item, idx) => (
                          <span
                            key={`txt-${idx}`}
                            style={{
                              position: 'absolute',
                              left: `${item.left}px`,
                              top: `${item.top}px`,
                              width: `${item.width}px`,
                              height: `${item.height}px`,
                              fontSize: `${item.fontSize}px`,
                              lineHeight: `${item.height}px`,
                              color: 'transparent',
                              backgroundColor: 'transparent',
                              userSelect: 'text',
                              cursor: 'text',
                              whiteSpace: 'pre'
                            }}
                          >
                            {item.str}
                          </span>
                        ))}
                      </div>

                      {/* Iconos pequeños 💬 de Notas inline junto a la línea en PDF Página Fija */}
                      {currentPageNotes.map((note, idx) => {
                        const cleanLine = note.lineText.toLowerCase().trim();
                        const matchingItems = pdfTextItems.filter((item) => {
                          const itemStr = item.str.toLowerCase().trim();
                          return itemStr.length >= 2 && (cleanLine.includes(itemStr) || itemStr.includes(cleanLine));
                        });
                        const anchor = matchingItems.length > 0 ? matchingItems[matchingItems.length - 1] : null;
                        const maxWidth = pdfViewportDim.width > 0 ? pdfViewportDim.width - 28 : 300;
                        const bubbleLeft = anchor ? Math.min(maxWidth, anchor.left + anchor.width + 4) : 12;
                        const bubbleTop = anchor ? Math.max(4, anchor.top - 2) : 12 + idx * 26;
                        return (
                          <button
                            key={`pdf-note-${note.id}`}
                            type="button"
                            data-note-id={note.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setViewingNote(note);
                              setEditingNoteText(note.note);
                              setIsEditingViewingNote(false);
                            }}
                            className="nl-inline-note-icon absolute z-30 pointer-events-auto shadow-md"
                            style={{
                              left: `${bubbleLeft}px`,
                              top: `${bubbleTop}px`
                            }}
                            title={`Nota: ${note.note.slice(0, 100)}`}
                          >
                            <span>💬</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 2. EPUB Render Div con Subrayado Directo e Iconos 💬 de Notas */}
            {book.type === 'epub' && (
              <div
                ref={epubContainerRef}
                className="prose max-w-none select-text leading-relaxed epub-rendered-content"
                style={{ fontSize: `${fontSize}px`, lineHeight: lineHeight }}
                onClick={(e) => {
                  const noteEl = (e.target as HTMLElement | null)?.closest('[data-note-id]') as HTMLElement | null;
                  if (noteEl) {
                    e.stopPropagation();
                    const noteId = noteEl.getAttribute('data-note-id');
                    const found = currentPageNotes.find((n) => n.id === noteId);
                    if (found) {
                      setViewingNote(found);
                      setEditingNoteText(found.note);
                      setIsEditingViewingNote(false);
                    }
                  }
                }}
                dangerouslySetInnerHTML={{
                  __html: renderedEpubHtml
                }}
              />
            )}

            {/* 3. Demo or Text Book Page con Subrayado Directo e Iconos 💬 en la línea */}
            {(book.type === 'demo' || book.type === 'text') && (
              <div 
                className="prose max-w-none transition-all whitespace-pre-line select-text"
                style={{ fontSize: `${fontSize}px`, lineHeight: lineHeight }}
              >
                {book.content && book.content[currentPage - 1] ? (
                  (() => {
                    const { nodes, unmatchedNotes } = renderPageTextContent(
                      book.content[currentPage - 1],
                      currentPageHighlights,
                      currentPageNotes,
                      activeTtsSegment && activeTtsSegment.page === currentPage
                        ? { start: activeTtsSegment.start, end: activeTtsSegment.end }
                        : null
                    );
                    return (
                      <>
                        {unmatchedNotes.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 mb-2 not-prose">
                            {unmatchedNotes.map((n) => (
                              <button
                                key={`unmatched-txt-${n.id}`}
                                type="button"
                                data-note-id={n.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setViewingNote(n);
                                  setEditingNoteText(n.note);
                                  setIsEditingViewingNote(false);
                                }}
                                className="nl-inline-note-icon text-[11px]"
                                title={`Nota: ${n.note}`}
                              >
                                <span>💬</span>
                                <span className="max-w-[120px] truncate">{n.lineText}</span>
                              </button>
                            ))}
                          </div>
                        )}
                        {nodes}
                      </>
                    );
                  })()
                ) : (
                  <p className="text-center italic text-sm opacity-60 py-10">
                    Fin de la lectura de este capítulo. 🐾
                  </p>
                )}
              </div>
            )}


            {/* 4. Movable Sticker Layer (Con tamaño pequeño/grande, fijado y desbloqueo) */}
            <div className="absolute inset-0 pointer-events-none z-20">
              {currentPageStickers.map((stk) => {
                const isSelected = selectedStickerId === stk.id;
                const scale = stk.scale ?? 1.0;
                const toolbarAbove = (stk.y || 0) >= 55;
                return (
                  <div
                    key={stk.id}
                    onPointerDown={(e) => onPointerDownSticker(stk.id, e)}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      const cur = stk.scale ?? 1.0;
                      let next = 1.0;
                      if (cur < 0.85) next = 1.0;
                      else if (cur < 1.3) next = 1.6;
                      else if (cur < 2.0) next = 2.3;
                      else next = 0.65;
                      handleSetStickerScale(stk.id, next);
                    }}
                    className={`movable-sticker absolute text-3xl select-none pointer-events-auto cursor-grab active:cursor-grabbing transition-transform ${
                      isSelected ? 'ring-2 ring-[var(--accent-pink)] rounded-xl bg-black/40 p-1 shadow-lg' : ''
                    } ${stk.isLocked ? 'drop-shadow-[0_2px_10px_rgba(255,105,180,0.5)]' : 'hover:scale-105'}`}
                    style={{
                      left: `${stk.x}px`,
                      top: `${stk.y}px`,
                      transform: `rotate(${stk.rotation || 0}deg) scale(${scale})`,
                      transformOrigin: 'center center'
                    }}
                    title={
                      stk.isLocked
                        ? 'Sticker pegado fijo 📌. Toca para moverlo o cambiar su tamaño.'
                        : 'Sticker desbloqueado 🔓. Arrastra a donde gustes o usa los botones para hacerlo pequeño/grande.'
                    }
                  >
                    <span className="relative inline-block">
                      {stk.emoji}
                      <span className="absolute -top-1.5 -right-1.5 text-[10px] pointer-events-none bg-black/80 rounded-full px-0.5">
                        {stk.isLocked ? '📌' : '🔓'}
                      </span>
                    </span>

                    {/* Manilla interactiva de redimensión en la esquina inferior derecha */}
                    {isSelected && (
                      <div
                        onPointerDown={(e) => onPointerDownResizeHandle(stk.id, e)}
                        className="sticker-resize-handle absolute -bottom-2 -right-2 w-5 h-5 rounded-full bg-[var(--accent-pink)] text-black flex items-center justify-center cursor-nwse-resize shadow-md hover:scale-125 transition-transform select-none z-30 font-bold text-[10px]"
                        title="Arrastra para agrandar o achicar el sticker"
                      >
                        ⤡
                      </div>
                    )}

                    {/* Sticker mini-toolbar on selection con controles de tamaño */}
                    {isSelected && (
                      <div
                        className={`sticker-toolbar absolute ${
                          toolbarAbove ? '-top-12' : '-bottom-12'
                        } left-1/2 -translate-x-1/2 bg-black/95 border border-[var(--border-color)] rounded-2xl px-1.5 sm:px-2 py-1 flex flex-wrap items-center justify-center gap-1 max-w-[calc(100vw-1rem)] w-max shadow-2xl pointer-events-auto z-40 backdrop-blur-md`}
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {/* Controles para poner pequeño y grande */}
                        <div className="flex items-center bg-white/10 rounded-xl p-0.5 border border-white/10 gap-0.5">
                          <button
                            type="button"
                            onClick={(e) => handleResizeSticker(stk.id, -0.25, e)}
                            className="w-6 h-6 flex items-center justify-center rounded-lg text-white hover:bg-[var(--accent-pink)] hover:text-black transition"
                            title="Hacer más pequeño (-)"
                          >
                            <Minus className="w-3 h-3 stroke-[2.5]" />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => handleSetStickerScale(stk.id, 0.65, e)}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition ${
                              Math.abs(scale - 0.65) < 0.15
                                ? 'bg-[var(--accent-pink)] text-black'
                                : 'text-[var(--text-muted)] hover:text-white'
                            }`}
                            title="Tamaño Pequeño (P)"
                          >
                            P
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleSetStickerScale(stk.id, 1.0, e)}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition ${
                              Math.abs(scale - 1.0) < 0.15
                                ? 'bg-[var(--accent-pink)] text-black'
                                : 'text-[var(--text-muted)] hover:text-white'
                            }`}
                            title="Tamaño Mediano (M)"
                          >
                            M
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleSetStickerScale(stk.id, 1.6, e)}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition ${
                              Math.abs(scale - 1.6) < 0.15
                                ? 'bg-[var(--accent-pink)] text-black'
                                : 'text-[var(--text-muted)] hover:text-white'
                            }`}
                            title="Tamaño Grande (G)"
                          >
                            G
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleSetStickerScale(stk.id, 2.3, e)}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition ${
                              Math.abs(scale - 2.3) < 0.2
                                ? 'bg-[var(--accent-pink)] text-black'
                                : 'text-[var(--text-muted)] hover:text-white'
                            }`}
                            title="Tamaño Extra Grande (XL)"
                          >
                            XL
                          </button>

                          <button
                            type="button"
                            onClick={(e) => handleResizeSticker(stk.id, 0.25, e)}
                            className="w-6 h-6 flex items-center justify-center rounded-lg text-white hover:bg-[var(--accent-pink)] hover:text-black transition"
                            title="Hacer más grande (+)"
                          >
                            <Plus className="w-3 h-3 stroke-[2.5]" />
                          </button>
                        </div>

                        <div className="h-4 w-px bg-white/20 mx-0.5" />

                        {/* Fijar o desbloquear para mover */}
                        <button
                          type="button"
                          onClick={(e) => handleToggleLockSticker(stk.id, e)}
                          className="p-1 rounded-lg text-amber-300 hover:bg-white/10 hover:scale-110 transition"
                          title={stk.isLocked ? 'Despegar sticker para moverlo' : 'Pegar fijo en la página'}
                        >
                          {stk.isLocked ? <Pin className="w-3.5 h-3.5 fill-amber-300" /> : <Unlock className="w-3.5 h-3.5 text-amber-300" />}
                        </button>

                        {/* Rotar */}
                        <button
                          type="button"
                          onClick={(e) => handleRotateSticker(stk.id, e)}
                          className="p-1 text-[var(--accent-pink)] hover:bg-white/10 hover:scale-110 transition"
                          title="Rotar sticker"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </button>

                        {/* Eliminar */}
                        <button
                          type="button"
                          onClick={(e) => handleDeleteSticker(stk.id, e)}
                          className="p-1 text-red-400 hover:bg-white/10 hover:scale-110 transition"
                          title="Eliminar sticker"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Compact Floating Voice Narration Bar (Sequential reading + Voice picker + Play/Pause) */}
      {isReadingAloud && (
        <div className="bg-black/95 border-t border-[var(--accent-pink)]/40 px-2 sm:px-4 py-1.5 flex items-center justify-between gap-1.5 sm:gap-2 z-30 shrink-0 backdrop-blur-md">
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => handleStepTtsSegment(-1)}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[var(--text-muted)] hover:text-white transition"
              title="Frase anterior"
              aria-label="Frase anterior"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleToggleTtsPause}
              className="p-1.5 rounded-lg bg-[var(--accent-pink)] text-black hover:brightness-110 transition shadow"
              title={isTtsPaused ? 'Reanudar lectura por voz' : 'Pausar lectura por voz'}
              aria-label={isTtsPaused ? 'Reanudar lectura por voz' : 'Pausar lectura por voz'}
            >
              {isTtsPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5 fill-current" />}
            </button>
            <button
              type="button"
              onClick={() => handleStepTtsSegment(1)}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[var(--text-muted)] hover:text-white transition"
              title="Frase siguiente"
              aria-label="Frase siguiente"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 flex-1 min-w-0 justify-center">
            {ttsSegmentTotal > 0 && (
              <span className="hidden sm:inline text-[10px] font-mono text-[var(--accent-pink)] bg-pink-500/10 border border-pink-500/25 px-1.5 py-0.5 rounded-md shrink-0">
                {(activeTtsSegment?.index ?? 0) + 1}/{ttsSegmentTotal}
              </span>
            )}
            <select
              value={selectedTtsVoiceId}
              onChange={(e) => handleSelectTtsVoice(e.target.value)}
              aria-label="Elegir voz del lector"
              title="Cambiar voz de lectura"
              className="w-full max-w-[210px] min-w-0 bg-black/80 border border-white/15 rounded-lg px-2 py-1 text-[11px] text-white focus:outline-none focus:border-[var(--accent-pink)] truncate"
            >
              <option value="">🗣️ Voz automática</option>
              {ttsVoices.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.lang || 'auto'})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                const next = !ttsAutoFollow;
                setTtsAutoFollow(next);
                ttsAutoFollowRef.current = next;
                localStorage.setItem('nl_tts_auto_follow', String(next));
                if (next) {
                  scrollActiveTtsIntoView(null, true);
                  setToastHighlight('🎯 Seguimiento de pantalla activado');
                } else {
                  setToastHighlight('✋ Seguimiento de pantalla pausado');
                }
              }}
              className={`p-1.5 rounded-lg border transition ${
                ttsAutoFollow
                  ? 'bg-[var(--accent-pink)]/20 border-[var(--accent-pink)]/50 text-[var(--accent-pink)]'
                  : 'bg-white/5 border-white/10 text-[var(--text-muted)] hover:text-white'
              }`}
              title={ttsAutoFollow ? 'Siguiendo texto automáticamente (toca para pausar)' : 'Activar seguimiento automático del texto'}
              aria-label="Seguimiento automático del texto"
              aria-pressed={ttsAutoFollow}
            >
              <LocateFixed className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                const rates = [0.85, 1.0, 1.25, 1.5];
                const idx = rates.findIndex((r) => Math.abs(r - ttsRate) < 0.05);
                const nextRate = rates[(idx + 1) % rates.length];
                handleChangeTtsRate(nextRate);
              }}
              className="px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-[10px] font-mono font-bold text-[var(--accent-purple)] hover:border-[var(--accent-pink)] transition"
              title="Cambiar velocidad de voz"
            >
              {ttsRate}x
            </button>
            <button
              type="button"
              onClick={stopReadAloud}
              className="p-1.5 rounded-lg bg-red-500/20 border border-red-500/35 text-red-300 hover:bg-red-500 hover:text-white transition"
              title="Detener lectura por voz"
              aria-label="Detener lectura por voz"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Bottom Floating Reading Controls Bar (Atrás, Barra de Navegación, Conteo Pequeño y Adelante) */}
      <div className="bg-[var(--card-bg)]/95 backdrop-blur-md border-t border-[var(--border-color)] px-2 sm:px-4 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-1.5 sm:gap-3 z-30 shrink-0">
        {/* Left: Previous page button (Atrás) */}
        <button
          type="button"
          onClick={() => changePage(-1)}
          disabled={currentPage <= 1}
          className="px-2 sm:px-3.5 py-2 sm:py-1.5 bg-black/40 border border-[var(--border-color)] rounded-xl text-xs font-semibold text-[var(--text-main)] hover:border-[var(--accent-pink)] disabled:opacity-30 disabled:hover:border-transparent transition flex items-center gap-1 shrink-0"
          title="Página anterior (Atrás)"
        >
          <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">Anterior</span>
        </button>

        {/* Center: Conteo de página más pequeño y barra de adelante/atrás (deslizador) */}
        <div className="flex items-center gap-1.5 sm:gap-3 max-w-sm sm:max-w-md flex-1 mx-0.5 sm:mx-1 min-w-0">
          {/* Conteo de página más pequeño junto a la barra */}
          <span 
            className="text-[10px] font-mono text-[var(--text-muted)] shrink-0 whitespace-nowrap bg-black/50 px-1.5 sm:px-2 py-0.5 rounded-md border border-white/5 select-none"
            title="Página actual y total"
          >
            <span className="text-[var(--accent-pink)] font-bold">{currentPage}</span> / {totalPages}
          </span>

          {/* Barra de adelante y atrás (deslizador de páginas) */}
          <input
            type="range"
            min="1"
            max={totalPages || 1}
            value={currentPage}
            onChange={(e) => handlePageChange(parseInt(e.target.value, 10))}
            className="w-full min-w-[40px] accent-[var(--accent-pink)] cursor-pointer h-2 sm:h-1.5 bg-black/60 rounded-lg"
            title={`Deslizar entre páginas (Pág. ${currentPage} de ${totalPages})`}
          />

          {/* Controles de Zoom para PDF (visibles también en móvil) */}
          {book.type === 'pdf' && (
            <div className="flex items-center gap-0.5 sm:gap-1 border-l border-[var(--border-color)] pl-1 sm:pl-2 shrink-0">
              <button
                onClick={() => setZoomLevel((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
                className="p-1 bg-black/40 border border-[var(--border-color)] rounded-md text-[11px] hover:border-[var(--accent-pink)] text-[var(--text-main)] transition flex items-center justify-center"
                title="Reducir zoom (-)"
              >
                <ZoomOut className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>
              <button
                onClick={() => setZoomLevel(1.0)}
                className="text-[10px] font-mono text-[var(--accent-pink)] font-bold min-w-7 sm:min-w-8 text-center hover:underline cursor-pointer"
                title="Restablecer a 100%"
              >
                {Math.round(zoomLevel * 100)}%
              </button>
              <button
                onClick={() => setZoomLevel((z) => Math.min(3.5, Number((z + 0.25).toFixed(2))))}
                className="p-1 bg-black/40 border border-[var(--border-color)] rounded-md text-[11px] hover:border-[var(--accent-pink)] text-[var(--text-main)] transition flex items-center justify-center"
                title="Ampliar zoom (+)"
              >
                <ZoomIn className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Right: Next page button (Adelante) */}
        <button
          type="button"
          onClick={() => changePage(1)}
          disabled={currentPage >= totalPages}
          className="px-2 sm:px-3.5 py-2 sm:py-1.5 bg-[var(--accent-pink)] text-black rounded-xl text-xs font-bold hover:opacity-90 disabled:opacity-30 disabled:bg-black/40 disabled:text-gray-500 transition flex items-center gap-1 shadow-md shrink-0"
          title="Página siguiente (Adelante)"
        >
          <span className="hidden sm:inline">Siguiente</span>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        </button>
      </div>

      {/* Kawaii Reading Settings Modal (Ajustes de Lectura unificados) */}
      <ReadingSettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        bookType={book.type}
        pdfReflowMode={pdfReflowMode}
        onTogglePdfReflow={(reflow) => {
          setPdfReflowMode(reflow);
          localStorage.setItem('nl_pdf_reflow_mode', String(reflow));
          setToastHighlight(reflow ? '📖 Modo Acomodar Letras: Las palabras se ajustan al ancho' : '📄 Modo Página Fija: Vista original');
        }}
        currentFont={currentFont}
        onSelectFont={(font) => {
          onSelectFont?.(font);
          localStorage.setItem('nl_font', font);
        }}
        fontSize={fontSize}
        onSelectFontSize={(size) => setFontSize(size)}
        lineHeight={lineHeight}
        onSelectLineHeight={(lh) => setLineHeight(lh)}
        containerWidth={containerWidth}
        onSelectContainerWidth={(w) => setContainerWidth(w)}
        readerMode={readerMode}
        onSelectReaderMode={(m) => setReaderMode(m)}
        isWakeLockActive={isWakeLockActive}
        onToggleWakeLock={toggleWakeLock}
        isAndroidNative={isAndroidNative}
        volumePageTurn={volumePageTurn}
        onToggleVolumePageTurn={(enabled) => {
          setVolumePageTurn(enabled);
          localStorage.setItem('nl_volume_page_turn', String(enabled));
          setToastHighlight(
            enabled
              ? '📖 Botones de volumen activados para pasar páginas'
              : '🔊 Botones de volumen devueltos a control de audio'
          );
        }}
        androidBrightness={androidBrightness}
        onChangeAndroidBrightness={(val) => {
          setAndroidBrightness(val);
          localStorage.setItem('nl_android_brightness', String(val));
        }}
        ttsRate={ttsRate}
        onChangeTtsRate={handleChangeTtsRate}
        ttsVoices={ttsVoices}
        selectedTtsVoiceId={selectedTtsVoiceId}
        onSelectTtsVoice={handleSelectTtsVoice}
        onPreviewTtsVoice={handlePreviewTtsVoice}
        onRefreshTtsVoices={refreshTtsVoices}
        zoomLevel={zoomLevel}
        onSetZoomLevel={(z) => setZoomLevel(z)}
        isVip={isVip}
        onOpenVipModal={() => onOpenVipModal?.('fonts')}
      />

      {/* Music Shelf Modal (Estantería de Música - Subir archivos y sonar de fondo) */}
      <MusicShelfModal
        isOpen={isMusicModalOpen}
        onClose={() => setIsMusicModalOpen(false)}
        onToast={(msg) => {
          setToastHighlight(msg);
        }}
      />

      {/* Reader Feedback Toast */}
      {toastHighlight && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 max-w-[92vw] sm:max-w-md bg-[var(--card-bg)]/95 border border-[var(--accent-pink)] text-white px-3.5 py-2 rounded-2xl shadow-2xl modal-animate pointer-events-none backdrop-blur-md flex items-center gap-2">
          <span className="text-xs font-semibold leading-snug text-center">{toastHighlight}</span>
        </div>
      )}

      {/* Drawer de Índice de Capítulos, Buscador y Notas/Marcadores del Libro */}
      {isIndexDrawerOpen && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex justify-end"
          onClick={() => setIsIndexDrawerOpen(false)}
        >
          <div
            className="w-full max-w-sm h-full bg-[var(--card-bg)] border-l border-[var(--border-color)] shadow-2xl flex flex-col modal-animate"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-[var(--border-color)] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-bold text-sm text-[var(--accent-pink)] flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span className="truncate">{book.title}</span>
                </h3>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Página {currentPage} de {totalPages}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsIndexDrawerOpen(false)}
                className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-[var(--text-muted)] hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Ir directo a página */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const target = parseInt(jumpPageInput, 10);
                if (!Number.isNaN(target) && target >= 1 && target <= totalPages) {
                  handlePageChange(target);
                  setJumpPageInput('');
                  setIsIndexDrawerOpen(false);
                }
              }}
              className="px-4 py-2.5 border-b border-[var(--border-color)] bg-black/25 flex items-center gap-2"
            >
              <input
                type="number"
                min={1}
                max={totalPages}
                value={jumpPageInput}
                onChange={(e) => setJumpPageInput(e.target.value)}
                placeholder={`Ir a pág. (1-${totalPages})`}
                className="flex-1 bg-black/50 border border-[var(--border-color)] rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[var(--accent-pink)]"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-[var(--accent-pink)] text-black text-xs font-bold hover:opacity-90 transition"
              >
                Ir
              </button>
            </form>

            {/* Tabs */}
            <div className="px-4 pt-2.5 flex items-center gap-1.5 border-b border-[var(--border-color)] pb-2">
              {[
                { id: 'chapters' as const, label: 'Índice', icon: <List className="w-3.5 h-3.5" /> },
                { id: 'search' as const, label: 'Buscar', icon: <Search className="w-3.5 h-3.5" /> },
                { id: 'notes' as const, label: `Notas (${allBookPageNotes.length + bookBookmarks.length})`, icon: <MessageSquare className="w-3.5 h-3.5" /> }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setIndexDrawerTab(tab.id)}
                  className={`flex-1 py-1.5 px-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition ${
                    indexDrawerTab === tab.id
                      ? 'bg-[var(--accent-pink)] text-black shadow'
                      : 'bg-black/40 text-[var(--text-muted)] hover:text-white border border-white/5'
                  }`}
                >
                  {tab.icon}
                  <span className="truncate">{tab.label}</span>
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-3.5 space-y-2">
              {indexDrawerTab === 'chapters' && (
                <>
                  {book.type === 'pdf' ? (
                    pdfOutline.length > 0 ? (
                      pdfOutline.map((item, idx) => (
                        <button
                          key={`pdf-out-${idx}`}
                          type="button"
                          onClick={() => {
                            handlePageChange(item.page);
                            setIsIndexDrawerOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl border text-xs flex items-center justify-between gap-2 transition ${
                            currentPage === item.page
                              ? 'bg-[var(--accent-pink)]/15 border-[var(--accent-pink)] text-[var(--accent-pink)] font-bold'
                              : 'bg-black/35 border-white/5 text-[var(--text-main)] hover:border-[var(--accent-pink)]/50'
                          }`}
                        >
                          <span className="truncate">{item.title}</span>
                          <span className="text-[10px] font-mono text-[var(--text-muted)] shrink-0">p.{item.page}</span>
                        </button>
                      ))
                    ) : (
                      <div className="text-center py-8 text-xs text-[var(--text-muted)] space-y-2">
                        <p>Este PDF no incluye tabla de capítulos interna.</p>
                        <p className="text-[11px] opacity-80">Usa el cuadro "Ir a pág." arriba o la pestaña "Buscar" para saltar a cualquier escena.</p>
                      </div>
                    )
                  ) : epubChapters.length > 0 ? (
                    epubChapters.map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          handlePageChange(ch.pageStart);
                          setIsIndexDrawerOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl border text-xs flex items-center justify-between gap-2 transition ${
                          currentPage === ch.pageStart
                            ? 'bg-[var(--accent-pink)]/15 border-[var(--accent-pink)] text-[var(--accent-pink)] font-bold'
                            : 'bg-black/35 border-white/5 text-[var(--text-main)] hover:border-[var(--accent-pink)]/50'
                        }`}
                      >
                        <span className="truncate">{ch.title}</span>
                        <span className="text-[10px] font-mono text-[var(--text-muted)] shrink-0">p.{ch.pageStart}</span>
                      </button>
                    ))
                  ) : (
                    <div className="text-center py-8 text-xs text-[var(--text-muted)]">
                      No se detectaron títulos de capítulo. Usa "Ir a pág." o "Buscar".
                    </div>
                  )}
                </>
              )}

              {indexDrawerTab === 'search' && (
                <div className="space-y-2.5">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[var(--text-muted)]" />
                    <input
                      type="text"
                      value={bookSearchQuery}
                      onChange={(e) => setBookSearchQuery(e.target.value)}
                      placeholder="Buscar palabra o frase en el libro..."
                      autoFocus
                      className="w-full bg-black/50 border border-[var(--border-color)] rounded-xl pl-8 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[var(--accent-pink)]"
                    />
                  </div>

                  {isSearchingBook && (
                    <p className="text-[11px] text-[var(--accent-pink)] flex items-center gap-1.5 px-1">
                      <Sparkles className="w-3 h-3 animate-spin" />
                      {searchProgress
                        ? `Escaneando página ${searchProgress.current} de ${searchProgress.total}...`
                        : 'Buscando coincidencias...'}
                    </p>
                  )}

                  {bookSearchQuery.trim().length < 2 ? (
                    <p className="text-center py-8 text-xs text-[var(--text-muted)]">
                      Escribe al menos 2 letras para buscar en todo el libro.
                    </p>
                  ) : !isSearchingBook && bookSearchResults.length === 0 ? (
                    <p className="text-center py-8 text-xs text-[var(--text-muted)]">
                      No se encontraron coincidencias para "{bookSearchQuery}".
                    </p>
                  ) : (
                    bookSearchResults.map((hit, i) => (
                      <button
                        key={`search-hit-${hit.page}-${i}`}
                        type="button"
                        onClick={() => {
                          handlePageChange(hit.page);
                          setIsIndexDrawerOpen(false);
                        }}
                        className="w-full text-left p-2.5 rounded-xl bg-black/40 border border-white/10 hover:border-[var(--accent-pink)] transition space-y-1"
                      >
                        <div className="flex items-center justify-between text-[10px] font-bold text-[var(--accent-pink)]">
                          <span>Página {hit.page}</span>
                          <span>Ir →</span>
                        </div>
                        <p className="text-[11px] text-[var(--text-main)] line-clamp-2 leading-relaxed">
                          {hit.snippet}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              )}

              {indexDrawerTab === 'notes' && (
                <div className="space-y-3">
                  <div>
                    <h4 className="text-[11px] font-bold text-[var(--accent-pink)] uppercase tracking-wider mb-1.5">
                      💬 Notas en Líneas ({allBookPageNotes.length})
                    </h4>
                    {allBookPageNotes.length === 0 ? (
                      <p className="text-xs text-[var(--text-muted)] bg-black/25 rounded-xl p-3 border border-white/5">
                        Aún no hay notas inline en este libro. Selecciona una frase mientras lees y pulsa "Nota 💬".
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {allBookPageNotes.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              handlePageChange(n.page);
                              setIsIndexDrawerOpen(false);
                              setViewingNote(n);
                              setEditingNoteText(n.note);
                              setIsEditingViewingNote(false);
                            }}
                            className="w-full text-left p-2.5 rounded-xl bg-black/40 border border-pink-400/25 hover:border-[var(--accent-pink)] transition space-y-1"
                          >
                            <div className="flex items-center justify-between text-[10px] font-bold text-[var(--accent-pink)]">
                              <span>💬 Página {n.page}</span>
                              <span>Abrir</span>
                            </div>
                            <p className="text-[11px] italic text-[var(--text-muted)] truncate">
                              "{n.lineText}"
                            </p>
                            <p className="text-xs text-white line-clamp-2">
                              {n.note}
                            </p>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 className="text-[11px] font-bold text-[var(--accent-purple)] uppercase tracking-wider mb-1.5">
                      🔖 Marcadores ({bookBookmarks.length})
                    </h4>
                    {bookBookmarks.length === 0 ? (
                      <p className="text-xs text-[var(--text-muted)] bg-black/25 rounded-xl p-3 border border-white/5">
                        Sin marcadores guardados en este libro.
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {bookBookmarks.map((bm) => (
                          <button
                            key={bm.id}
                            type="button"
                            onClick={() => {
                              handlePageChange(bm.page);
                              setIsIndexDrawerOpen(false);
                            }}
                            className="w-full text-left px-3 py-2 rounded-xl bg-black/40 border border-white/10 hover:border-[var(--accent-purple)] text-xs flex items-center justify-between transition"
                          >
                            <span className="font-semibold text-[var(--text-main)]">🔖 Página {bm.page}</span>
                            <span className="text-[10px] text-[var(--accent-purple)]">Ir →</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {bookQuotes.length > 0 && (
                    <div>
                      <h4 className="text-[11px] font-bold text-amber-300 uppercase tracking-wider mb-1.5">
                        🖋️ Citas del Baúl ({bookQuotes.length})
                      </h4>
                      <div className="space-y-1.5">
                        {bookQuotes.map((q) => (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => {
                              if (q.page) handlePageChange(q.page);
                              setIsIndexDrawerOpen(false);
                            }}
                            className="w-full text-left p-2.5 rounded-xl bg-black/40 border border-white/10 hover:border-amber-400/50 transition space-y-1"
                          >
                            <p className="text-xs italic text-[var(--text-main)] line-clamp-2">"{q.text}"</p>
                            {q.page && (
                              <span className="text-[10px] text-amber-300 block">Página {q.page}</span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Compositor de Nota Inline (se convierte en 💬 junto a la línea al finalizar) */}
      {noteComposer && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setNoteComposer(null)}
        >
          <div
            className="w-full max-w-md bg-[var(--card-bg)] border-2 border-[var(--accent-pink)] rounded-2xl p-5 shadow-2xl modal-animate space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--accent-pink)] flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4" />
                <span>Nueva Nota junto a la línea</span>
              </h3>
              <button
                type="button"
                onClick={() => setNoteComposer(null)}
                className="p-1 rounded-lg text-[var(--text-muted)] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-black/45 border border-white/10 rounded-xl p-2.5 text-xs italic text-[var(--text-muted)] line-clamp-2">
              "{noteComposer.lineText}"
            </div>

            <textarea
              rows={3}
              autoFocus
              value={noteComposer.noteText}
              onChange={(e) => setNoteComposer({ ...noteComposer, noteText: e.target.value })}
              placeholder="Escribe tu pensamiento o recordatorio sobre esta línea..."
              className="w-full bg-black/50 border border-[var(--border-color)] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[var(--accent-pink)] resize-none"
            />

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setNoteComposer(null)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-white transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveInlineNote}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[var(--accent-pink)] text-black hover:opacity-90 transition flex items-center gap-1.5 shadow-lg"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Finalizar y colocar 💬</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Visor / Editor al tocar el ícono pequeño 💬 junto a una línea */}
      {viewingNote && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => {
            setViewingNote(null);
            setIsEditingViewingNote(false);
          }}
        >
          <div
            className="w-full max-w-md bg-[var(--card-bg)] border-2 border-[var(--accent-pink)] rounded-2xl p-5 shadow-2xl modal-animate space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--accent-pink)] flex items-center gap-1.5">
                <span>💬 Nota de línea · Pág. {viewingNote.page}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setViewingNote(null);
                  setIsEditingViewingNote(false);
                }}
                className="p-1 rounded-lg text-[var(--text-muted)] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-black/45 border border-white/10 rounded-xl p-2.5 text-xs italic text-[var(--text-muted)]">
              "{viewingNote.lineText}"
            </div>

            {isEditingViewingNote ? (
              <textarea
                rows={3}
                autoFocus
                value={editingNoteText}
                onChange={(e) => setEditingNoteText(e.target.value)}
                className="w-full bg-black/50 border border-[var(--border-color)] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[var(--accent-pink)] resize-none"
              />
            ) : (
              <p className="text-sm text-white leading-relaxed bg-black/30 rounded-xl p-3 border border-pink-400/20 whitespace-pre-wrap">
                {viewingNote.note}
              </p>
            )}

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleDeleteInlineNote(viewingNote)}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-500/15 border border-rose-500/35 text-rose-300 hover:bg-rose-500/30 transition flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Eliminar</span>
              </button>

              {isEditingViewingNote ? (
                <button
                  type="button"
                  onClick={handleUpdateViewingNote}
                  className="px-4 py-1.5 rounded-xl text-xs font-bold bg-[var(--accent-pink)] text-black hover:opacity-90 transition flex items-center gap-1"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Guardar cambios</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setEditingNoteText(viewingNote.note);
                    setIsEditingViewingNote(true);
                  }}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white transition flex items-center gap-1"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Editar</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal de Marcalibros en el Lector (Poner, Quitar y Pausar hasta mañana) */}
      {isBookmarkPickerOpen && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
          onClick={() => setIsBookmarkPickerOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-[var(--card-bg)] border border-[var(--border-color)] rounded-3xl p-4 sm:p-6 shadow-2xl modal-animate my-auto max-h-[90dvh] flex flex-col space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-2 border-b border-[var(--border-color)]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[var(--accent-pink)]/15 border border-[var(--accent-pink)]/40 text-[var(--accent-pink)] flex items-center justify-center shrink-0">
                  <BookmarkIcon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="dark-reborn-font font-bold text-base text-[var(--accent-pink)] truncate">
                    Marcalibros de Lectura · Pág. {currentPage}
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)] truncate">
                    {currentPageBookmark
                      ? 'Tienes un marcalibros puesto en esta página'
                      : 'Elige un marcalibros para pausar tu lectura y retomarla mañana'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsBookmarkPickerOpen(false)}
                className="p-1.5 rounded-xl text-[var(--text-muted)] hover:text-white hover:bg-white/10 transition cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-none">
              {/* Active bookmark view on this page */}
              {currentPageBookmark && !isChangingBookmarkStyle ? (() => {
                const placedTheme = getBookmarkThemeById(currentPageBookmark.styleId);
                return (
                  <div className="space-y-4">
                    <div className="bg-black/35 border border-[var(--accent-pink)]/35 rounded-2xl p-4 flex items-center gap-4">
                      <div
                        className="w-16 h-32 rounded-xl border border-white/25 shrink-0 overflow-hidden shadow-lg relative flex flex-col items-center justify-center"
                        style={{
                          background: placedTheme.imageSrc ? undefined : placedTheme.swatch,
                          clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 88%, 0 100%)'
                        }}
                      >
                        {placedTheme.imageSrc ? (
                          <img
                            src={placedTheme.imageSrc}
                            alt={placedTheme.label}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div
                            className="w-full h-full flex flex-col items-center justify-center p-1.5 text-center"
                            style={{
                              background: `linear-gradient(180deg, ${placedTheme.bgTop}, ${placedTheme.bgBottom})`,
                              color: placedTheme.accent
                            }}
                          >
                            <BookmarkIcon className="w-5 h-5 fill-current mb-1" />
                            <span className="text-[9px] font-bold leading-tight">{placedTheme.label}</span>
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--accent-pink)]/15 text-[var(--accent-pink)] border border-[var(--accent-pink)]/30">
                          {currentPageBookmark.label || placedTheme.label}
                        </span>
                        <h4 className="text-sm font-bold text-[var(--text-main)] truncate">
                          {book.title}
                        </h4>
                        {currentPageBookmark.quoteText ? (
                          <p className="text-xs italic text-white/85 line-clamp-3 font-lora">
                            “{currentPageBookmark.quoteText}”
                          </p>
                        ) : (
                          <p className="text-xs text-[var(--text-muted)]">
                            Marcado en la página {currentPage} de {totalPages}.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (onRemoveBookmark) {
                            onRemoveBookmark(currentPage);
                          } else {
                            onToggleBookmark(currentPage);
                          }
                          setIsBookmarkPickerOpen(false);
                        }}
                        className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-rose-500/20 border border-rose-400/50 hover:bg-rose-500/30 text-rose-200 font-bold text-xs sm:text-sm transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Quitar marcalibros de esta página</span>
                      </button>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setIsChangingBookmarkStyle(true)}
                          className="min-h-[42px] px-3 py-2 rounded-xl bg-black/35 border border-[var(--border-color)] hover:border-[var(--accent-pink)] text-[var(--text-main)] text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[var(--accent-pink)]" />
                          <span>Cambiar diseño</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const quoteForStudio =
                              currentPageBookmark.quoteText ||
                              bookQuotes[0]?.text ||
                              'Lectura pausada aquí para continuar mañana.';
                            setReaderBookmarkStudioStyleId(currentPageBookmark.styleId);
                            setReaderBookmarkStudioPayload({
                              text: quoteForStudio,
                              bookTitle: book.title,
                              author: book.author,
                              referenceLabel: `Pág. ${currentPage}`
                            });
                            setIsBookmarkPickerOpen(false);
                          }}
                          className="min-h-[42px] px-3 py-2 rounded-xl bg-black/35 border border-[var(--border-color)] hover:border-[var(--accent-purple)] text-[var(--text-main)] text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5 text-[var(--accent-purple)]" />
                          <span>Ver / Descargar PNG</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })() : (
                /* Picker for placing or swapping a bookmark */
                <div className="space-y-4">
                  {/* Saved custom quote bookmarks */}
                  {savedBookmarkDesigns.length > 0 && (
                    <div>
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-pink)] mb-2">
                        ✨ Tus marcalibros creados ({savedBookmarkDesigns.length})
                      </h4>
                      <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto pr-1">
                        {savedBookmarkDesigns.map((design) => {
                          const dTheme = getBookmarkThemeById(design.styleId);
                          const isSelected = selectedCustomDesignId === design.id;
                          return (
                            <button
                              key={design.id}
                              type="button"
                              onClick={() => {
                                setSelectedCustomDesignId(design.id);
                                setSelectedBookmarkStyleId(design.styleId);
                              }}
                              className={`p-2.5 rounded-xl border text-left transition flex items-center gap-3 cursor-pointer ${
                                isSelected
                                  ? 'border-[var(--accent-pink)] bg-[var(--accent-pink)]/15 text-[var(--text-main)]'
                                  : 'border-[var(--border-color)] bg-black/25 text-[var(--text-muted)] hover:border-[var(--accent-purple)]'
                              }`}
                            >
                              {dTheme.imageSrc ? (
                                <img
                                  src={dTheme.imageSrc}
                                  alt={dTheme.label}
                                  referrerPolicy="no-referrer"
                                  className="w-6 h-10 rounded-md object-cover border border-white/25 shrink-0"
                                />
                              ) : (
                                <span
                                  className="w-6 h-10 rounded-md border border-white/25 shrink-0"
                                  style={{ background: dTheme.swatch }}
                                />
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-[var(--text-main)] truncate">
                                    {design.title}
                                  </span>
                                  <span className="text-[10px] text-[var(--accent-pink)] shrink-0">
                                    {dTheme.label}
                                  </span>
                                </div>
                                <p className="text-[11px] italic opacity-80 truncate font-lora">
                                  “{design.quoteText}”
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Quick Bookmark Styles */}
                  <div>
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-purple)] mb-2">
                      🔖 Estilos de marcalibros
                    </h4>
                    <div className="grid grid-cols-2 gap-2">
                      {BOOKMARK_THEMES.map((theme) => {
                        const isSelected =
                          !selectedCustomDesignId && selectedBookmarkStyleId === theme.id;
                        return (
                          <button
                            key={theme.id}
                            type="button"
                            onClick={() => {
                              setSelectedCustomDesignId(null);
                              setSelectedBookmarkStyleId(theme.id);
                            }}
                            className={`min-h-[50px] px-2.5 py-2 rounded-xl border text-left transition flex items-center gap-2.5 cursor-pointer ${
                              isSelected
                                ? 'border-[var(--accent-pink)] bg-[var(--accent-pink)]/15 text-[var(--text-main)] shadow-sm'
                                : 'border-[var(--border-color)] bg-black/25 text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--accent-purple)]'
                            }`}
                          >
                            {theme.imageSrc ? (
                              <img
                                src={theme.imageSrc}
                                alt=""
                                referrerPolicy="no-referrer"
                                className="w-6 h-10 rounded-md object-cover border border-white/25 shrink-0"
                              />
                            ) : (
                              <span
                                className="w-6 h-6 rounded-full border border-white/25 shrink-0"
                                style={{ background: theme.swatch }}
                              />
                            )}
                            <div className="min-w-0 flex-1">
                              <span className="text-xs font-bold block truncate">{theme.label}</span>
                              <span className="text-[10px] opacity-75 block truncate">{theme.tagline}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Other active bookmark shortcut if placed on another page */}
                  {bookBookmarks.some((bm) => bm.page !== currentPage) && (
                    <div className="bg-black/30 border border-white/10 rounded-xl p-2.5 space-y-1.5">
                      <p className="text-[11px] text-[var(--text-muted)] font-semibold">
                        Ya tienes marcador en otra página de este libro:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {bookBookmarks
                          .filter((bm) => bm.page !== currentPage)
                          .slice(0, 3)
                          .map((bm) => (
                            <button
                              key={bm.id}
                              type="button"
                              onClick={() => {
                                handlePageChange(bm.page);
                                setIsBookmarkPickerOpen(false);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-[var(--accent-purple)]/20 border border-[var(--accent-purple)]/40 text-[11px] text-[var(--text-main)] hover:border-[var(--accent-pink)] transition cursor-pointer"
                            >
                              Ir a Pág. {bm.page} →
                            </button>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* Placement Actions */}
                  <div className="space-y-2 pt-1">
                    {(() => {
                      const activeCustom = selectedCustomDesignId
                        ? savedBookmarkDesigns.find((d) => d.id === selectedCustomDesignId)
                        : null;
                      const chosenTheme = getBookmarkThemeById(
                        activeCustom?.styleId || selectedBookmarkStyleId
                      );
                      const placePayload = {
                        styleId: chosenTheme.id,
                        customDesignId: activeCustom?.id,
                        quoteText: activeCustom?.quoteText,
                        label: activeCustom ? `${chosenTheme.label} · Cita` : chosenTheme.label
                      };

                      return (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              if (onPlaceBookmark) {
                                onPlaceBookmark(currentPage, placePayload);
                              } else {
                                onToggleBookmark(currentPage);
                              }
                              setIsChangingBookmarkStyle(false);
                              setIsBookmarkPickerOpen(false);
                            }}
                            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-[var(--accent-pink)] to-[var(--accent-purple)] text-black font-cute font-bold text-xs sm:text-sm shadow-lg hover:brightness-105 transition flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <BookmarkIcon className="w-4 h-4 fill-current" />
                            <span>
                              {currentPageBookmark
                                ? `Usar "${chosenTheme.label}" en Pág. ${currentPage}`
                                : `Poner marcalibros aquí (Pág. ${currentPage})`}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              if (onPlaceBookmark) {
                                onPlaceBookmark(currentPage, placePayload);
                              } else if (!isPageMarked) {
                                onToggleBookmark(currentPage);
                              }
                              onUpdateBookProgress(book.id, currentPage, totalPages);
                              setIsChangingBookmarkStyle(false);
                              setIsBookmarkPickerOpen(false);
                              onBackToLibrary();
                            }}
                            className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-black/40 border border-[var(--accent-pink)]/50 hover:bg-[var(--accent-pink)]/15 text-[var(--accent-pink)] text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <Moon className="w-3.5 h-3.5" />
                            <span>Poner marcalibros y pausar hasta mañana</span>
                          </button>
                        </>
                      );
                    })()}

                    <button
                      type="button"
                      onClick={() => {
                        const snippet =
                          selectedText?.trim() ||
                          pdfPageText?.trim().slice(0, 160) ||
                          bookQuotes[0]?.text ||
                          `Lectura guardada en la página ${currentPage} de ${book.title}.`;
                        setReaderBookmarkStudioStyleId(selectedBookmarkStyleId);
                        setReaderBookmarkStudioPayload({
                          text: snippet,
                          bookTitle: book.title,
                          author: book.author,
                          referenceLabel: `Pág. ${currentPage}`
                        });
                        setIsBookmarkPickerOpen(false);
                      }}
                      className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-[var(--text-muted)] hover:text-white text-[11px] font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[var(--accent-purple)]" />
                      <span>Personalizar / crear nuevo marcalibros desde esta página</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Studio de Marcalibros directo desde el Lector */}
      <BookmarkModal
        isOpen={Boolean(readerBookmarkStudioPayload)}
        payload={readerBookmarkStudioPayload}
        initialStyleId={readerBookmarkStudioStyleId}
        onClose={() => setReaderBookmarkStudioPayload(null)}
        onSaveToReader={onSaveBookmarkDesign}
      />

      {/* Modal Modo Descanso Nocturno al terminar el temporizador */}
      {isRestReminderOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[var(--card-bg)] border-2 border-indigo-400/60 rounded-3xl p-6 text-center shadow-2xl modal-animate space-y-4">
            <div className="w-12 h-12 rounded-full bg-indigo-500/20 border border-indigo-400/40 text-indigo-300 mx-auto flex items-center justify-center text-2xl">
              🌙
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Hora de descansar tus ojos</h3>
              <p className="text-xs text-[var(--text-muted)] mt-1.5 leading-relaxed">
                Tu sesión de lectura programada ha finalizado. {sleepTimerStopMusic ? 'La música ambiental se pausó suavemente.' : ''}
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setIsRestReminderOpen(false);
                  setSleepTimerRemainingSec(15 * 60);
                }}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-white transition"
              >
                Seguir 15 min
              </button>
              <button
                type="button"
                onClick={() => setIsRestReminderOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-400 text-black hover:opacity-90 transition"
              >
                Aceptar 🐾
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

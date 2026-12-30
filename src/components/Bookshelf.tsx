import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  Search, 
  Heart,
  Trash2, 
  SlidersHorizontal,
  CheckCircle2,
  Layers,
  LayoutGrid,
  Library,
  HardDrive,
  ArrowLeft,
  ArrowRight,
  MoveHorizontal,
  FolderSync,
  Check,
  ChevronsLeft,
  ChevronsRight,
  ArrowUpDown,
  GripVertical,
  X,
  FolderHeart,
  Plus,
  RotateCw,
  Sparkles,
  BookPlus,
} from 'lucide-react';
import {
  BookcaseChristmasGarland,
  BookcasePillarLights,
  ShelfPlankLights,
  ChristmasHolidayShelfLedge,
} from './ChristmasDecorations';
import { Book, BookCategory, BookCollection, BookShelfOrientation, FolderOrganizeMode, KidsModeConfig, ReadingStatsData, ShelfStyle, ShelfViewMode, ShelfBackgroundConfig, ShelfDecorConfig, ShelfDecorPropId, ShelfBookendId } from '../types';
import {
  ShelfDecoration,
  ShelfBookend,
  ShelfAtmosphereBackwall,
  getLedGlowClass,
} from './ShelfDecoration';
import {
  KawaiiBatCrownCompanion,
  KawaiiBatHangingPlanter,
  KawaiiBatCabinetFeet,
} from './KawaiiBatBookcaseOrnaments';
import {
  WoodOakCrownCrest,
  WoodOakBottomApron,
  DigitalNeonCrownCrest,
  DigitalNeonBottomApron,
  FantasyGoldCrownCrest,
  FantasyGoldBotanicalVine,
  FantasyGoldBottomApron,
  DarkGothicCrownCrest,
  DarkGothicRoseVines,
  DarkGothicBottomApron,
  ShelfFrontCenterInlay,
  SimplePilasterAccents,
} from './BookcaseThemeOrnaments';
import {
  DarkGothicCoverOverlay,
  DarkGothicFlatOverlay,
  DarkGothicOrnamentIcon,
  DarkGothicSpineOverlay,
  getDarkGothicBookFinish,
} from './DarkGothicBookParts';
import {
  FantasyGoldCoverOverlay,
  FantasyGoldFlatOverlay,
  FantasyGoldOrnamentIcon,
  FantasyGoldSpineOverlay,
  getFantasyGoldBookFinish,
} from './FantasyGoldBookParts';
import {
  KawaiiBatCoverOverlay,
  KawaiiBatFlatOverlay,
  KawaiiBatOrnamentIcon,
  KawaiiBatSpineOverlay,
  getKawaiiBatBookFinish,
} from './KawaiiBatBookParts';
import {
  ClassicNeonCoverOverlay,
  ClassicNeonFlatOverlay,
  ClassicNeonOrnamentIcon,
  ClassicNeonSpineOverlay,
  getDigitalNeonBookFinish,
  getWoodOakBookFinish,
} from './ClassicNeonBookParts';
import {
  DEFAULT_SHELF_DECOR,
  DARK_BOOKEND_ROTATION,
  SHELF_DECOR_CATALOG,
  SHELF_BOOKEND_CATALOG,
  isShelfPropVip,
  isShelfBookendVip,
} from '../data/shelfDecorCatalog';
import {
  KidsTreehouseCrownCrest,
  KidsTreehousePilasters,
  KidsTreehouseBottomApron,
  KidsGalaxyCrownCrest,
  KidsGalaxyPilasters,
  KidsGalaxyBottomApron,
  KidsArcadeCrownCrest,
  KidsArcadePilasters,
  KidsArcadeBottomApron,
  KidsFairyCrownCrest,
  KidsFairyPilasters,
  KidsFairyBottomApron,
} from './KidsBookcaseOrnaments';
import {
  getKidsBookFinish,
  KidsBookSpineOverlay,
  KidsBookFlatOverlay,
  KidsBookCoverOverlay,
  KidsBookOrnamentIcon,
} from './KidsBookParts';
import { KidsBookCoverArt } from './KidsBookCoverArt';
import { KidsMotivationBar } from './KidsMotivationBar';
import { isKidsShelfStyle } from '../utils/kidsMode';
import { HeaderButtonsConfig } from './SettingsView';
import { resolveCoverGradient, normalizeBookEmoji } from '../utils/db';
import { sanitizeImageUrl } from '../utils/sanitizeHtml';

interface BookshelfProps {
  books: Book[];
  collections?: BookCollection[];
  onCreateCollection?: (name: string, emoji: string) => BookCollection | void;
  onDeleteCollection?: (collectionId: string) => void;
  onToggleBookCollection?: (bookId: string, collectionId: string) => void;
  onAssignBookToCollection?: (bookId: string, collectionId: string) => void;
  onOpenBook: (book: Book) => void;
  onToggleFavorite: (id: string, e: React.MouseEvent) => void;
  onDeleteBook: (id: string, e?: React.MouseEvent) => void;
  onChangeCategory: (id: string, category: 'reading' | 'unread' | 'completed' | 'abandoned', e: React.MouseEvent) => void;
  onRestoreDefaults: () => void;
  onTriggerUpload: () => void;
  onSyncFolder?: () => void;
  folderOrganizeMode?: FolderOrganizeMode;
  onFolderOrganizeModeChange?: (mode: FolderOrganizeMode) => void;
  onOrganizeLibrary?: (mode?: FolderOrganizeMode) => Promise<void> | void;
  linkedFolderName?: string | null;
  linkedFolderNeedsPermission?: boolean;
  onResumeLinkedFolderSync?: () => void;
  nativeStorageAvailable?: boolean;
  nativeStorageGranted?: boolean;
  onReorderBooks?: (newBooks: Book[]) => void;
  onNavigateToStats?: () => void;
  onOpenSettings?: () => void;
  onOpenWishlist?: () => void;
  // Header Action Buttons Props moved beside Search Bar
  onSwitchView?: (view: 'library' | 'quotes' | 'journal' | 'bookmarks' | 'stats' | 'wishlist' | 'settings' | 'vip') => void;
  quotesCount?: number;
  journalCount?: number;
  bookmarksCount?: number;
  wishlistCount?: number;
  isNightMode?: boolean;
  onToggleNightMode?: () => void;
  onOpenThemeModal?: () => void;
  onOpenAudioModal?: () => void;
  isAudioPlaying?: boolean;
  headerConfig?: HeaderButtonsConfig;
  // Shelf config
  shelfStyle?: ShelfStyle;
  onShelfStyleChange?: (style: ShelfStyle) => void;
  viewMode?: ShelfViewMode;
  onViewModeChange?: (mode: ShelfViewMode) => void;
  shelfBgConfig?: ShelfBackgroundConfig;
  onUpdateShelfBgConfig?: (config: ShelfBackgroundConfig) => void;
  shelfDecorConfig?: ShelfDecorConfig;
  onUpdateShelfDecorConfig?: (config: ShelfDecorConfig) => void;
  isVip?: boolean;
  onOpenVipModal?: () => void;
  onOpenVipPage?: () => void;
  christmasMode?: boolean;
  onToggleChristmasMode?: () => void;
  filtersOpen?: boolean;
  onCloseFilters?: () => void;
  onActiveFiltersChange?: (hasActive: boolean) => void;
  openAutoOrganizeTick?: number;
  kidsMode?: KidsModeConfig;
  readingStats?: ReadingStatsData;
  onOpenKidsModal?: () => void;
}

export const Bookshelf: React.FC<BookshelfProps> = ({
  books,
  collections = [],
  onCreateCollection,
  onDeleteCollection,
  onToggleBookCollection,
  onAssignBookToCollection,
  onOpenBook,
  onToggleFavorite,
  onDeleteBook,
  onChangeCategory,
  onRestoreDefaults,
  onTriggerUpload,
  onSyncFolder,
  folderOrganizeMode = 'series',
  onFolderOrganizeModeChange,
  onOrganizeLibrary,
  linkedFolderName,
  linkedFolderNeedsPermission = false,
  onResumeLinkedFolderSync,
  nativeStorageAvailable = false,
  nativeStorageGranted = false,
  onReorderBooks,
  shelfStyle: propShelfStyle,
  onShelfStyleChange,
  viewMode: propViewMode,
  onViewModeChange,
  shelfBgConfig,
  shelfDecorConfig: propShelfDecorConfig,
  onUpdateShelfDecorConfig,
  isVip,
  onOpenWishlist,
  wishlistCount = 0,
  christmasMode = true,
  filtersOpen,
  onCloseFilters,
  onActiveFiltersChange,
  openAutoOrganizeTick = 0,
  onNavigateToStats,
  kidsMode,
  readingStats,
  onOpenKidsModal,
}) => {
  const [activeCategory, setActiveCategory] = useState<BookCategory>('all');
  const [activeCollectionId, setActiveCollectionId] = useState<string>('all');
  const [isCreatingCollection, setIsCreatingCollection] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [newCollectionEmoji, setNewCollectionEmoji] = useState('📚');
  const [isAutoOrganizeOpen, setIsAutoOrganizeOpen] = useState(false);
  const [isOrganizingBusy, setIsOrganizingBusy] = useState(false);
  const [internalFiltersOpen, setInternalFiltersOpen] = useState(false);
  const effectiveFiltersOpen = filtersOpen !== undefined ? filtersOpen : internalFiltersOpen;
  const closeFiltersDrawer = () => {
    if (onCloseFilters) {
      onCloseFilters();
    } else {
      setInternalFiltersOpen(false);
    }
  };
  const [searchQuery, setSearchQuery] = useState('');
  
  // Sorting options: 'custom' preserves the exact user-defined arrangement
  type SortOption = 
    | 'custom'
    | 'recent'
    | 'series-asc'
    | 'title-asc'
    | 'title-desc'
    | 'author-asc'
    | 'progress-desc'
    | 'progress-asc'
    | 'favorites'
    | 'newest'
    | 'oldest';

  const [sortBy, setSortBy] = useState<SortOption>(() => {
    return (localStorage.getItem('nl_shelf_sort_by') as SortOption) || 'custom';
  });

  const handleSetSortBy = (val: SortOption) => {
    setSortBy(val);
    localStorage.setItem('nl_shelf_sort_by', val);
  };

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    activeCategory !== 'all' ||
    activeCollectionId !== 'all' ||
    sortBy !== 'custom';

  useEffect(() => {
    onActiveFiltersChange?.(hasActiveFilters);
  }, [hasActiveFilters, onActiveFiltersChange]);

  useEffect(() => {
    if (openAutoOrganizeTick > 0) {
      setIsAutoOrganizeOpen(true);
    }
  }, [openAutoOrganizeTick]);

  const rawDecorConfig = propShelfDecorConfig ?? DEFAULT_SHELF_DECOR;
  const effectiveDecorConfig = useMemo<ShelfDecorConfig>(() => {
    if (isVip) return rawDecorConfig;
    const filteredProps = rawDecorConfig.enabledProps.filter((id) => !isShelfPropVip(id));
    const safeBookend =
      rawDecorConfig.bookend && isShelfBookendVip(rawDecorConfig.bookend)
        ? rawDecorConfig.theme === 'dark'
          ? 'gothic-raven-skull'
          : 'readers-silhouette'
        : rawDecorConfig.bookend;
    return {
      ...rawDecorConfig,
      enabledProps: filteredProps,
      bookend: safeBookend,
    };
  }, [rawDecorConfig, isVip]);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(24);

  // Modo de eliminación por mantener presionado (Long-Press to Mark for Deletion)
  const [markedForDeleteIds, setMarkedForDeleteIds] = useState<string[]>([]);
  const [selectedDecorSlotId, setSelectedDecorSlotId] = useState<string | null>(null);
  const [brokenCoverIds, setBrokenCoverIds] = useState<Record<string, boolean>>({});
  const [customSlotOrder, setCustomSlotOrder] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('nl_shelf_slot_order_v1');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });
  const saveCustomSlotOrder = (nextOrder: string[]) => {
    setCustomSlotOrder(nextOrder);
    try {
      localStorage.setItem('nl_shelf_slot_order_v1', JSON.stringify(nextOrder));
    } catch {
      // Ignore storage quota errors
    }
  };
  const [draggedSlotId, setDraggedSlotId] = useState<string | null>(null);
  const [dragOverSlotId, setDragOverSlotId] = useState<string | null>(null);
  const [dragOverShelfRow, setDragOverShelfRow] = useState<number | null>(null);
  const [dragOverCollectionId, setDragOverCollectionId] = useState<string | null>(null);
  const [isSagaPickerOpen, setIsSagaPickerOpen] = useState(false);
  const [sagaPickerQuery, setSagaPickerQuery] = useState('');
  const closeSagaPicker = () => {
    setIsSagaPickerOpen(false);
    setSagaPickerQuery('');
  };
  const longPressTimerRef = useRef<any>(null);
  const suppressClickRef = useRef<boolean>(false);

  const isBookMarked = (id: string) => markedForDeleteIds.includes(id);

  const toggleMarkForDelete = (id: string) => {
    setMarkedForDeleteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleClearMarked = () => {
    setMarkedForDeleteIds([]);
  };

  const handleDeleteMarkedBooks = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (markedForDeleteIds.length === 0) return;
    markedForDeleteIds.forEach((id) => {
      onDeleteBook(id);
    });
    setMarkedForDeleteIds([]);
  };

  // Shelf Appearance & View Mode Customization (Conventional Shelf)
  const [internalShelfStyle, setInternalShelfStyle] = useState<ShelfStyle>(() => {
    const saved = localStorage.getItem('nl_shelf_style') as ShelfStyle;
    const valid: ShelfStyle[] = [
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
    return valid.includes(saved) ? saved : 'kawaii-bat';
  });

  const [internalViewMode, setInternalViewMode] = useState<ShelfViewMode>(() => {
    const validModes: ShelfViewMode[] = ['mixed', 'covers', 'spines', 'stacks'];
    const saved = localStorage.getItem('nl_shelf_view_mode') as ShelfViewMode;
    return validModes.includes(saved) ? saved : 'mixed';
  });

  const [bookOrientations, setBookOrientations] = useState<Record<string, BookShelfOrientation>>(() => {
    try {
      const raw = localStorage.getItem('nl_book_orientations_v1');
      const parsed = raw ? JSON.parse(raw) : {};
      if (!parsed || typeof parsed !== 'object') return {};
      const clean: Record<string, BookShelfOrientation> = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (v === 'spine' || v === 'flat' || v === 'cover') {
          clean[k] = v;
        }
      }
      return clean;
    } catch {
      return {};
    }
  });

  const validShelfStyles: ShelfStyle[] = [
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
  const validViewModes: ShelfViewMode[] = ['mixed', 'covers', 'spines', 'stacks'];
  const rawShelfStyle = propShelfStyle ?? internalShelfStyle;
  const candidateShelfStyle: ShelfStyle = validShelfStyles.includes(rawShelfStyle)
    ? rawShelfStyle
    : 'kawaii-bat';
  const shelfStyle: ShelfStyle =
    !kidsMode?.enabled && isKidsShelfStyle(candidateShelfStyle)
      ? 'kawaii-bat'
      : kidsMode?.enabled && !isKidsShelfStyle(candidateShelfStyle)
      ? 'kids-fairy'
      : candidateShelfStyle;
  const rawViewMode = propViewMode ?? internalViewMode;
  const viewMode: ShelfViewMode = validViewModes.includes(rawViewMode) ? rawViewMode : 'mixed';
  const isKawaiiBatBookStyle = shelfStyle === 'kawaii-bat';
  const isDarkBookStyle =
    shelfStyle === 'dark-gothic' ||
    (!isKawaiiBatBookStyle && shelfStyle !== 'fantasy-gold' && effectiveDecorConfig.theme === 'dark');
  const isFantasyBookStyle =
    shelfStyle === 'fantasy-gold' ||
    (!isKawaiiBatBookStyle && shelfStyle !== 'dark-gothic' && effectiveDecorConfig.theme === 'fantasy');
  const isBoundSpineOnlyStyle = false;
  const effectiveViewMode: ShelfViewMode = kidsMode?.enabled ? 'covers' : viewMode;
  const [failedCoverUrls, setFailedCoverUrls] = useState<Record<string, string>>({});

  const handleSetShelfStyle = (nextStyle: ShelfStyle) => {
    if (onShelfStyleChange) {
      onShelfStyleChange(nextStyle);
    } else {
      setInternalShelfStyle(nextStyle);
      try {
        localStorage.setItem('nl_shelf_style', nextStyle);
      } catch (e) {
        console.warn('Error saving shelf style:', e);
      }
    }
  };

  const bookcaseRef = useRef<HTMLDivElement | null>(null);
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );

  useEffect(() => {
    const handleResize = () => {
      setViewportWidth(window.innerWidth);
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleSetViewMode = (mode: ShelfViewMode) => {
    const safeMode: ShelfViewMode = isBoundSpineOnlyStyle && mode === 'covers' ? 'mixed' : mode;
    setInternalViewMode(safeMode);
    onViewModeChange?.(safeMode);
    localStorage.setItem('nl_shelf_view_mode', safeMode);
  };

  const getBookPose = (bookId: string, fallbackIdx = 0): BookShelfOrientation => {
    if (effectiveViewMode === 'covers') return 'cover';
    if (effectiveViewMode === 'spines') return 'spine';
    if (effectiveViewMode === 'stacks') return 'flat';
    const savedPose = bookOrientations[bookId];
    if (isBoundSpineOnlyStyle && savedPose === 'cover') {
      return fallbackIdx % 6 >= 4 ? 'flat' : 'spine';
    }
    return savedPose ?? (fallbackIdx % 6 >= 4 ? 'flat' : 'spine');
  };

  const handleSetBooksOrientation = (bookIds: string[], targetPose: BookShelfOrientation) => {
    if (bookIds.length === 0) return;
    const safeTargetPose: BookShelfOrientation =
      isBoundSpineOnlyStyle && targetPose === 'cover' ? 'spine' : targetPose;
    const nextMap: Record<string, BookShelfOrientation> = { ...bookOrientations };

    if (effectiveViewMode !== 'mixed') {
      const basePose: BookShelfOrientation =
        effectiveViewMode === 'covers' ? 'cover' : effectiveViewMode === 'stacks' ? 'flat' : 'spine';
      books.forEach((b) => {
        nextMap[b.id] = basePose;
      });
    }

    bookIds.forEach((id) => {
      nextMap[id] = safeTargetPose;
    });

    setBookOrientations(nextMap);
    try {
      localStorage.setItem('nl_book_orientations_v1', JSON.stringify(nextMap));
    } catch {
      // Ignore storage quota errors
    }

    if (effectiveViewMode !== 'mixed') {
      handleSetViewMode('mixed');
    }
  };

  const handleCycleBookOrientation = (
    bookId: string,
    currentPose: BookShelfOrientation,
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    const nextPose: BookShelfOrientation = isBoundSpineOnlyStyle
      ? currentPose === 'spine'
        ? 'flat'
        : 'spine'
      : currentPose === 'spine'
      ? 'flat'
      : currentPose === 'flat'
      ? 'cover'
      : 'spine';
    handleSetBooksOrientation([bookId], nextPose);
  };

  // Mantener presionado (long-press) marca el libro o la decoración para opciones/quitar
  const handlePressStart = (targetId: string, kind: 'book' | 'decor' = 'book') => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
    }
    longPressTimerRef.current = setTimeout(() => {
      suppressClickRef.current = true;
      if (kind === 'book') {
        toggleMarkForDelete(targetId);
        setSelectedDecorSlotId(null);
      } else {
        setSelectedDecorSlotId((prev) => (prev === targetId ? null : targetId));
      }
      setTimeout(() => {
        suppressClickRef.current = false;
      }, 450);
    }, 450);
  };

  const handlePressEnd = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleRemoveSingleDecorSlot = (slotId: string) => {
    const existingHidden = rawDecorConfig.hiddenSlotIds || [];
    if (existingHidden.includes(slotId)) {
      setSelectedDecorSlotId(null);
      return;
    }
    onUpdateShelfDecorConfig?.({
      ...rawDecorConfig,
      hiddenSlotIds: [...existingHidden, slotId],
    });
    setSelectedDecorSlotId(null);
  };

  const handleRemoveDecorProp = (propId: ShelfDecorPropId) => {
    const nextProps = rawDecorConfig.enabledProps.filter((id) => id !== propId);
    const nextHidden = (rawDecorConfig.hiddenSlotIds || []).filter(
      (s) => !s.startsWith(`decor:${propId}:`)
    );
    const hasBookend = Boolean(rawDecorConfig.bookend && rawDecorConfig.bookend !== 'none');
    onUpdateShelfDecorConfig?.({
      ...rawDecorConfig,
      enabledProps: nextProps,
      hiddenSlotIds: nextHidden,
      theme: nextProps.length === 0 && !hasBookend ? 'none' : rawDecorConfig.theme,
    });
    setSelectedDecorSlotId(null);
  };

  const handleRemoveBookend = () => {
    const nextHidden = (rawDecorConfig.hiddenSlotIds || []).filter(
      (s) => !s.startsWith('bookend:')
    );
    onUpdateShelfDecorConfig?.({
      ...rawDecorConfig,
      bookend: 'none',
      hiddenSlotIds: nextHidden,
      theme: rawDecorConfig.enabledProps.length === 0 ? 'none' : rawDecorConfig.theme,
    });
    setSelectedDecorSlotId(null);
  };

  // Desmarcar libros o decoraciones al presionar la tecla Escape
  useEffect(() => {
    if (markedForDeleteIds.length === 0 && !selectedDecorSlotId) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMarkedForDeleteIds([]);
        setSelectedDecorSlotId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [markedForDeleteIds.length, selectedDecorSlotId]);

  const syncBookOrderInCustomSlots = (reorderedBooks: Book[]) => {
    if (customSlotOrder.length === 0) return;
    const reorderedBookSlotIds = reorderedBooks.map((b) => `book:${b.id}`);
    const bookSlotSet = new Set(reorderedBookSlotIds);
    let cursor = 0;
    const nextOrder = customSlotOrder.map((id) => {
      if (bookSlotSet.has(id) && cursor < reorderedBookSlotIds.length) {
        return reorderedBookSlotIds[cursor++];
      }
      return id;
    });
    saveCustomSlotOrder(nextOrder);
  };

  // Move book: left, right, first, or last in bookshelf array
  const handleMoveBook = (
    bookId: string, 
    direction: 'left' | 'right' | 'first' | 'last', 
    e?: React.MouseEvent
  ) => {
    if (e) e.stopPropagation();
    const index = books.findIndex((b) => b.id === bookId);
    if (index === -1) return;

    let targetIndex = index;
    if (direction === 'left') targetIndex = index - 1;
    else if (direction === 'right') targetIndex = index + 1;
    else if (direction === 'first') targetIndex = 0;
    else if (direction === 'last') targetIndex = books.length - 1;

    if (targetIndex < 0 || targetIndex >= books.length || targetIndex === index) return;

    const newBooks = [...books];
    const [moved] = newBooks.splice(index, 1);
    newBooks.splice(targetIndex, 0, moved);

    syncBookOrderInCustomSlots(newBooks);
    handleSetSortBy('custom');
    if (onReorderBooks) {
      onReorderBooks(newBooks);
    }
  };

  // Unified Drag & Drop + Cross-Shelf Touch Drag Reorder state (Books, Decorations, Bookends, Sagas)
  const [touchActiveSlotId, setTouchActiveSlotId] = useState<string | null>(null);
  const [touchOverSlotId, setTouchOverSlotId] = useState<string | null>(null);
  const [touchOverShelfRow, setTouchOverShelfRow] = useState<number | null>(null);
  const [touchOverCollectionId, setTouchOverCollectionId] = useState<string | null>(null);
  const touchStartPos = useRef<{ x: number; y: number } | null>(null);
  const isTouchDragging = useRef<boolean>(false);
  const touchDragArmedRef = useRef<boolean>(false);
  const touchDragArmTimerRef = useRef<any>(null);
  const activeTouchElRef = useRef<HTMLElement | null>(null);
  const activeTouchBaseTransformRef = useRef<string>('');
  const touchActiveSlotIdRef = useRef<string | null>(null);
  const touchOverSlotIdRef = useRef<string | null>(null);
  const touchOverShelfRowRef = useRef<number | null>(null);
  const touchOverCollectionIdRef = useRef<string | null>(null);

  const resetTouchDragState = () => {
    if (touchDragArmTimerRef.current) {
      clearTimeout(touchDragArmTimerRef.current);
      touchDragArmTimerRef.current = null;
    }
    if (activeTouchElRef.current) {
      activeTouchElRef.current.style.transform = activeTouchBaseTransformRef.current;
      activeTouchElRef.current.style.zIndex = '';
      activeTouchElRef.current.style.pointerEvents = '';
      activeTouchElRef.current = null;
    }
    activeTouchBaseTransformRef.current = '';
    isTouchDragging.current = false;
    touchDragArmedRef.current = false;
    touchStartPos.current = null;
    touchActiveSlotIdRef.current = null;
    touchOverSlotIdRef.current = null;
    touchOverShelfRowRef.current = null;
    touchOverCollectionIdRef.current = null;
    setTouchActiveSlotId(null);
    setTouchOverSlotId(null);
    setTouchOverShelfRow(null);
    setTouchOverCollectionId(null);
  };

  useEffect(() => {
    const handleWindowBlur = () => {
      handlePressEnd();
      resetTouchDragState();
      setDraggedSlotId(null);
      setDragOverSlotId(null);
      setDragOverShelfRow(null);
      setDragOverCollectionId(null);
    };
    window.addEventListener('blur', handleWindowBlur);
    return () => {
      window.removeEventListener('blur', handleWindowBlur);
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
      }
      if (touchDragArmTimerRef.current) {
        clearTimeout(touchDragArmTimerRef.current);
      }
    };
  }, []);

  // Quick batch sort helpers
  const handleQuickSort = (preset: 'title-asc' | 'author-asc' | 'progress-desc' | 'reverse' | 'favorites') => {
    const sorted = [...books];
    if (preset === 'title-asc') {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else if (preset === 'author-asc') {
      sorted.sort((a, b) => a.author.localeCompare(b.author));
    } else if (preset === 'progress-desc') {
      sorted.sort((a, b) => (b.progressPercent || 0) - (a.progressPercent || 0));
    } else if (preset === 'reverse') {
      sorted.reverse();
    } else if (preset === 'favorites') {
      sorted.sort((a, b) => (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0));
    }

    syncBookOrderInCustomSlots(sorted);
    handleSetSortBy('custom');
    if (onReorderBooks) {
      onReorderBooks(sorted);
    }
  };

  // Filter books across whole collection (Capacity up to 2000 books)
  const filteredBooks = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return books.filter((book) => {
      if (activeCollectionId !== 'all') {
        if (!(book.collectionIds || []).includes(activeCollectionId)) {
          return false;
        }
      }

      const matchesSearch =
        query === '' ||
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query) ||
        (book.series || '').toLowerCase().includes(query) ||
        (book.folderPath || '').toLowerCase().includes(query) ||
        (book.genres || []).some((g) => g.toLowerCase().includes(query));

      if (!matchesSearch) return false;

      if (activeCategory === 'all') return true;
      if (activeCategory === 'favorites') return book.favorite;
      return book.category === activeCategory;
    });
  }, [books, searchQuery, activeCategory, activeCollectionId]);

  // Sort books: 'custom' preserves the user's manual arrangement perfectly
  const sortedBooks = useMemo(() => {
    if (sortBy === 'custom') return filteredBooks;
    return [...filteredBooks].sort((a, b) => {
      if (sortBy === 'series-asc') {
        const sA = (a.series || a.folderPath || a.title || '').toLowerCase();
        const sB = (b.series || b.folderPath || b.title || '').toLowerCase();
        const cmpSeries = sA.localeCompare(sB);
        if (cmpSeries !== 0) return cmpSeries;
        const idxA = a.seriesIndex ?? Number.MAX_SAFE_INTEGER;
        const idxB = b.seriesIndex ?? Number.MAX_SAFE_INTEGER;
        if (idxA !== idxB) return idxA - idxB;
        return a.title.localeCompare(b.title);
      }
      if (sortBy === 'progress-desc') {
        return (b.progressPercent || 0) - (a.progressPercent || 0);
      }
      if (sortBy === 'progress-asc') {
        return (a.progressPercent || 0) - (b.progressPercent || 0);
      }
      if (sortBy === 'title-asc') {
        return a.title.localeCompare(b.title);
      }
      if (sortBy === 'title-desc') {
        return b.title.localeCompare(a.title);
      }
      if (sortBy === 'author-asc') {
        return a.author.localeCompare(b.author);
      }
      if (sortBy === 'favorites') {
        return (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0);
      }
      if (sortBy === 'newest') {
        return (b.addedAt || 0) - (a.addedAt || 0);
      }
      if (sortBy === 'oldest') {
        return (a.addedAt || 0) - (b.addedAt || 0);
      }
      // Default fallback: 'recent'
      return (b.lastReadAt || b.addedAt || 0) - (a.lastReadAt || a.addedAt || 0);
    });
  }, [filteredBooks, sortBy]);

  // Pagination for high capacity (2000 books)
  const totalPages = Math.max(1, Math.ceil(sortedBooks.length / pageSize));
  const effectivePage = Math.min(currentPage, totalPages);
  const paginatedBooks = useMemo(
    () => sortedBooks.slice((effectivePage - 1) * pageSize, effectivePage * pageSize),
    [sortedBooks, effectivePage, pageSize]
  );



  // Stats
  const totalBooks = books.length;
  const { readingCount, unreadCount, completedCount, abandonedCount, favoritesCount } = useMemo(() => {
    let reading = 0;
    let unread = 0;
    let completed = 0;
    let abandoned = 0;
    let favorites = 0;
    for (const b of books) {
      if (b.category === 'reading') reading++;
      else if (b.category === 'unread') unread++;
      else if (b.category === 'completed') completed++;
      else if (b.category === 'abandoned') abandoned++;
      if (b.favorite) favorites++;
    }
    return {
      readingCount: reading,
      unreadCount: unread,
      completedCount: completed,
      abandonedCount: abandoned,
      favoritesCount: favorites,
    };
  }, [books]);

  // Active shelf decorations & bookends calculation
  const activeDecorProps = useMemo(
    () => (effectiveDecorConfig.theme !== 'none' ? effectiveDecorConfig.enabledProps : []),
    [effectiveDecorConfig]
  );
  const hasDecorOnShelves = activeDecorProps.length > 0;
  const activeBookend =
    effectiveDecorConfig.theme !== 'none' &&
    effectiveDecorConfig.bookend &&
    effectiveDecorConfig.bookend !== 'none'
      ? effectiveDecorConfig.bookend
      : null;

  type ShelfSlotItem =
    | { slotId: string; kind: 'book'; book: Book }
    | { slotId: string; kind: 'decor'; propId: ShelfDecorPropId }
    | { slotId: string; kind: 'bookend'; bookendId: Exclude<ShelfBookendId, 'none'>; side: 'left' | 'right' };

  // Map bookId -> current rendered orientation (used cleanly across 'mixed' & uniform modes)
  const bookPoseMap = useMemo(() => {
    const map = new Map<string, BookShelfOrientation>();
    paginatedBooks.forEach((b, idx) => {
      map.set(b.id, getBookPose(b.id, idx));
    });
    return map;
  }, [paginatedBooks, effectiveViewMode, isBoundSpineOnlyStyle, bookOrientations]);

  // Build balanced default shelf slot stream (books + decors + bookends)
  const defaultSlots: ShelfSlotItem[] = useMemo(() => {
    const decorPerRow =
      effectiveViewMode === 'covers'
        ? viewportWidth >= 1024 && activeDecorProps.length >= 4
          ? 2
          : 1
        : effectiveViewMode === 'spines' || effectiveViewMode === 'mixed'
        ? viewportWidth >= 768 && activeDecorProps.length >= 4
          ? 2
          : 1
        : activeDecorProps.length > 1
        ? 2
        : 1;

    const defaultBookChunkSize = (() => {
      if (effectiveViewMode === 'covers') {
        const cols = activeBookend
          ? viewportWidth < 640
            ? 3
            : viewportWidth < 768
            ? 4
            : viewportWidth < 1024
            ? 5
            : 6
          : viewportWidth < 640
          ? 4
          : viewportWidth < 768
          ? 5
          : viewportWidth < 1024
          ? 6
          : 7;
        if (!hasDecorOnShelves) return cols;
        return Math.max(2, cols - decorPerRow);
      }
      if (effectiveViewMode === 'spines' || effectiveViewMode === 'mixed') {
        const cols = activeBookend
          ? viewportWidth < 420
            ? 4
            : viewportWidth < 640
            ? 5
            : viewportWidth < 768
            ? 7
            : viewportWidth < 1024
            ? 9
            : 11
          : viewportWidth < 420
          ? 5
          : viewportWidth < 640
          ? 6
          : viewportWidth < 768
          ? 8
          : viewportWidth < 1024
          ? 10
          : 12;
        if (!hasDecorOnShelves) return cols;
        return Math.max(2, cols - decorPerRow);
      }
      const maxPiles = viewportWidth < 640 ? 2 : viewportWidth < 1024 ? 3 : 4;
      const bookPiles = hasDecorOnShelves ? Math.max(1, maxPiles - 1) : maxPiles;
      return bookPiles * 4;
    })();

    const result: ShelfSlotItem[] = [];
    const decorOccCounter: Record<string, number> = {};

    for (let i = 0, shelfIdx = 0; i < paginatedBooks.length; i += defaultBookChunkSize, shelfIdx++) {
      const bChunk = paginatedBooks.slice(i, i + defaultBookChunkSize);
      const rowItems: ShelfSlotItem[] = bChunk.map((book) => ({
        slotId: `book:${book.id}`,
        kind: 'book',
        book,
      }));

      if (hasDecorOnShelves) {
        const firstProp = activeDecorProps[(shelfIdx * decorPerRow) % activeDecorProps.length];
        const occ1 = decorOccCounter[firstProp] || 0;
        decorOccCounter[firstProp] = occ1 + 1;
        const firstSlot: ShelfSlotItem = {
          slotId: `decor:${firstProp}:${occ1}`,
          kind: 'decor',
          propId: firstProp,
        };

        if (effectiveViewMode === 'stacks') {
          rowItems.push(firstSlot);
        } else {
          const firstPosOptions = [
            Math.min(bChunk.length, 2),
            0,
            Math.min(bChunk.length, 3),
            bChunk.length,
          ];
          const pos1 = firstPosOptions[shelfIdx % firstPosOptions.length];
          rowItems.splice(pos1, 0, firstSlot);
        }

        if (decorPerRow > 1 && (effectiveViewMode !== 'stacks' || activeDecorProps.length > 1)) {
          const secondProp =
            activeDecorProps[(shelfIdx * decorPerRow + 1) % activeDecorProps.length];
          const occ2 = decorOccCounter[secondProp] || 0;
          decorOccCounter[secondProp] = occ2 + 1;
          const secondSlot: ShelfSlotItem = {
            slotId: `decor:${secondProp}:${occ2}`,
            kind: 'decor',
            propId: secondProp,
          };

          if (effectiveViewMode === 'stacks') {
            rowItems.push(secondSlot);
          } else {
            const pos2 = shelfIdx % 2 === 0 ? rowItems.length : Math.min(rowItems.length, 1);
            rowItems.splice(pos2, 0, secondSlot);
          }
        }
      }

      const resolvedRowBookend =
        activeBookend === 'dark-dynamic'
          ? DARK_BOOKEND_ROTATION[shelfIdx % DARK_BOOKEND_ROTATION.length]
          : activeBookend;

      if (activeBookend && resolvedRowBookend) {
        result.push({
          slotId: `bookend:${activeBookend}:left:${shelfIdx}`,
          kind: 'bookend',
          bookendId: resolvedRowBookend,
          side: 'left',
        });
      }
      result.push(...rowItems);
      if (activeBookend && resolvedRowBookend) {
        result.push({
          slotId: `bookend:${activeBookend}:right:${shelfIdx}`,
          kind: 'bookend',
          bookendId: resolvedRowBookend,
          side: 'right',
        });
      }
    }

    const hiddenSlotSet = new Set(effectiveDecorConfig.hiddenSlotIds || []);
    if (hiddenSlotSet.size === 0) return result;
    return result.filter((slot) => slot.kind === 'book' || !hiddenSlotSet.has(slot.slotId));
  }, [
    paginatedBooks,
    effectiveViewMode,
    viewportWidth,
    activeDecorProps,
    hasDecorOnShelves,
    activeBookend,
    effectiveDecorConfig.hiddenSlotIds,
  ]);

  // Apply user's persisted custom arrangement across books, decorations & bookends
  const orderedSlots: ShelfSlotItem[] = useMemo(() => {
    if (sortBy !== 'custom' || customSlotOrder.length === 0) {
      return defaultSlots;
    }

    const slotMap = new Map<string, ShelfSlotItem>(defaultSlots.map((s) => [s.slotId, s]));
    const knownSet = new Set<string>();
    const mergedIds: string[] = [];

    for (const id of customSlotOrder) {
      if (slotMap.has(id) && !knownSet.has(id)) {
        knownSet.add(id);
        mergedIds.push(id);
      }
    }

    for (let i = 0; i < defaultSlots.length; i++) {
      const id = defaultSlots[i].slotId;
      if (knownSet.has(id)) continue;

      let insertAt = 0;
      for (let j = i - 1; j >= 0; j--) {
        const prevId = defaultSlots[j].slotId;
        const posInMerged = mergedIds.indexOf(prevId);
        if (posInMerged !== -1) {
          insertAt = posInMerged + 1;
          break;
        }
      }
      mergedIds.splice(insertAt, 0, id);
      knownSet.add(id);
    }

    return mergedIds.map((id) => slotMap.get(id)!);
  }, [defaultSlots, sortBy, customSlotOrder]);

  // Map each rendered book to its displayed left-to-right shelf index (respects sorting & drag-and-drop order)
  const bookOrderIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    let bookIdx = 0;
    for (const slot of orderedSlots) {
      if (slot.kind === 'book') {
        map.set(slot.book.id, bookIdx);
        bookIdx += 1;
      }
    }
    return map;
  }, [orderedSlots]);

  // Resolve cohesive embossed hardcover styling for every bookcase style using displayed shelf order
  const getShelfBookVisual = (bookId: string, fallbackIndex: number) => {
    const orderIndex = bookOrderIndexMap.get(bookId) ?? fallbackIndex;

    if (isKidsShelfStyle(shelfStyle)) {
      const f = getKidsBookFinish(shelfStyle, bookId, orderIndex);
      const isLightSurface = shelfStyle === 'kids-treehouse' && f.titleColor === '#451a03';
      return {
        isLightSurface,
        isCuteFont: true,
        spineBackground: f.spineBackground,
        flatBackground: f.flatBackground,
        coverBackground: f.coverBackground,
        spineEdgeBorder: f.spineEdgeBorder,
        titleColor: f.titleColor,
        titleShadow: f.titleShadow,
        percentColor: f.percentColor,
        accentColor: f.accentColor,
        chipIconColor: f.accentColor,
        ribbonGradient: f.ribbonGradient,
        renderSpineOverlay: () => <KidsBookSpineOverlay accentColor={f.accentColor} />,
        renderFlatOverlay: () => <KidsBookFlatOverlay accentColor={f.accentColor} />,
        renderCoverOverlay: () => <KidsBookCoverOverlay accentColor={f.accentColor} />,
        renderOrnament: (className: string) => (
          <KidsBookOrnamentIcon motif={f.motif} fill={f.iconFill} stroke={f.iconStroke} className={className} />
        ),
      };
    }

    if (isKawaiiBatBookStyle) {
      const f = getKawaiiBatBookFinish(bookId, orderIndex);
      return {
        isLightSurface: true,
        isCuteFont: true,
        spineBackground: f.spineBackground,
        flatBackground: f.flatBackground,
        coverBackground: f.coverBackground,
        spineEdgeBorder: f.spineEdgeBorder,
        titleColor: f.titleColor,
        titleShadow: f.titleShadow,
        percentColor: f.percentColor,
        accentColor: f.iconStroke,
        chipIconColor: f.iconStroke,
        ribbonGradient: `linear-gradient(180deg, ${f.iconStroke} 0%, ${f.titleColor} 100%)`,
        renderSpineOverlay: () => (
          <KawaiiBatSpineOverlay frameBorderClass={f.frameBorderClass} dotColor={f.dotColor} />
        ),
        renderFlatOverlay: () => <KawaiiBatFlatOverlay frameBorderClass={f.frameBorderClass} />,
        renderCoverOverlay: () => (
          <KawaiiBatCoverOverlay frameBorderClass={f.frameBorderClass} dotColor={f.dotColor} />
        ),
        renderOrnament: (className: string) => (
          <KawaiiBatOrnamentIcon motif={f.motif} fill={f.iconFill} stroke={f.iconStroke} className={className} />
        ),
      };
    }

    if (isDarkBookStyle) {
      const f = getDarkGothicBookFinish(bookId, orderIndex);
      return {
        isLightSurface: false,
        isCuteFont: false,
        spineBackground: f.spineBackground,
        flatBackground: f.flatBackground,
        coverBackground: f.coverBackground,
        spineEdgeBorder: f.spineEdgeBorder,
        titleColor: '#f6e3ba',
        titleShadow: '0 1px 2px rgba(0,0,0,0.95)',
        percentColor: '#e3c07b',
        accentColor: f.isCrimson ? '#ecc87e' : '#d4a259',
        chipIconColor: '#ecc87e',
        ribbonGradient: f.isCrimson
          ? 'linear-gradient(180deg, #d4a259 0%, #784b14 100%)'
          : 'linear-gradient(180deg, #9f1239 0%, #4c0519 100%)',
        renderSpineOverlay: () => <DarkGothicSpineOverlay isCrimson={f.isCrimson} />,
        renderFlatOverlay: () => <DarkGothicFlatOverlay isCrimson={f.isCrimson} />,
        renderCoverOverlay: () => <DarkGothicCoverOverlay isCrimson={f.isCrimson} />,
        renderOrnament: (className: string) => (
          <DarkGothicOrnamentIcon motif={f.motif} className={className} />
        ),
      };
    }

    if (isFantasyBookStyle) {
      const f = getFantasyGoldBookFinish(bookId, orderIndex);
      return {
        isLightSurface: f.isLightParchment,
        isCuteFont: false,
        spineBackground: f.spineBackground,
        flatBackground: f.flatBackground,
        coverBackground: f.coverBackground,
        spineEdgeBorder: f.spineEdgeBorder,
        titleColor: f.titleColor,
        titleShadow: f.titleShadow,
        percentColor: f.percentColor,
        accentColor: f.accentColor,
        chipIconColor: f.isLightParchment ? '#92400e' : '#fef08a',
        ribbonGradient: f.isLightParchment
          ? 'linear-gradient(180deg, #b45309 0%, #78350f 100%)'
          : 'linear-gradient(180deg, #f59e0b 0%, #92400e 100%)',
        renderSpineOverlay: () => <FantasyGoldSpineOverlay isLightParchment={f.isLightParchment} />,
        renderFlatOverlay: () => <FantasyGoldFlatOverlay isLightParchment={f.isLightParchment} />,
        renderCoverOverlay: () => <FantasyGoldCoverOverlay isLightParchment={f.isLightParchment} />,
        renderOrnament: (className: string) => (
          <FantasyGoldOrnamentIcon motif={f.motif} className={className} />
        ),
      };
    }

    const f =
      shelfStyle === 'wood-oak'
        ? getWoodOakBookFinish(bookId, orderIndex)
        : getDigitalNeonBookFinish(bookId, orderIndex);
    return {
      isLightSurface: false,
      isCuteFont: f.mode === 'neon',
      spineBackground: f.spineBackground,
      flatBackground: f.flatBackground,
      coverBackground: f.coverBackground,
      spineEdgeBorder: f.spineEdgeBorder,
      titleColor: f.titleColor,
      titleShadow: f.titleShadow,
      percentColor: f.percentColor,
      accentColor: f.accentColor,
      chipIconColor: f.percentColor,
      ribbonGradient: f.ribbonGradient,
      renderSpineOverlay: () => <ClassicNeonSpineOverlay finish={f} />,
      renderFlatOverlay: () => <ClassicNeonFlatOverlay finish={f} />,
      renderCoverOverlay: () => <ClassicNeonCoverOverlay finish={f} />,
      renderOrnament: (className: string) => (
        <ClassicNeonOrnamentIcon motif={f.motif} fill={f.iconFill} stroke={f.iconStroke} className={className} />
      ),
    };
  };

  // Pack orderedSlots into shelf rows matching exact mobile/desktop width capacity
  const shelfRows: ShelfSlotItem[][] = useMemo(() => {
    if (orderedSlots.length === 0) return [];

    if (effectiveViewMode === 'mixed') {
      const maxWeight =
        viewportWidth < 420
          ? 6.4
          : viewportWidth < 640
          ? 7.8
          : viewportWidth < 768
          ? 10.0
          : viewportWidth < 1024
          ? 12.6
          : 15.2;

      const rows: ShelfSlotItem[][] = [];
      let currentRow: ShelfSlotItem[] = [];
      let currentWeight = 0;
      let consecutiveFlatInPile = 0;

      for (const slot of orderedSlots) {
        let w = 0;
        let nextFlatCount = 0;

        if (slot.kind === 'bookend') {
          w = 1.05;
        } else if (slot.kind === 'decor') {
          w = 1.55;
        } else {
          const pose = bookPoseMap.get(slot.book.id) || 'spine';
          if (pose === 'flat') {
            if (consecutiveFlatInPile === 0 || consecutiveFlatInPile >= 4) {
              w = 3.2;
              nextFlatCount = 1;
            } else {
              w = 0;
              nextFlatCount = consecutiveFlatInPile + 1;
            }
          } else if (pose === 'cover') {
            w = 2.25;
          } else {
            w = 1.0;
          }
        }

        if (currentRow.length > 0 && currentWeight + w > maxWeight) {
          rows.push(currentRow);
          currentRow = [slot];
          if (slot.kind === 'book' && (bookPoseMap.get(slot.book.id) || 'spine') === 'flat') {
            currentWeight = 3.2;
            consecutiveFlatInPile = 1;
          } else {
            currentWeight = w;
            consecutiveFlatInPile = 0;
          }
        } else {
          currentRow.push(slot);
          currentWeight += w;
          consecutiveFlatInPile = nextFlatCount;
        }
      }
      if (currentRow.length > 0) rows.push(currentRow);
      return rows;
    }

    if (effectiveViewMode === 'covers') {
      const maxWeight =
        viewportWidth < 640
          ? 4.25
          : viewportWidth < 768
          ? 5.25
          : viewportWidth < 1024
          ? 6.25
          : 7.45;
      const getWeight = (slot: ShelfSlotItem) =>
        slot.kind === 'bookend' ? 0.58 : slot.kind === 'decor' ? 0.98 : 1.0;

      const rows: ShelfSlotItem[][] = [];
      let currentRow: ShelfSlotItem[] = [];
      let currentWeight = 0;

      for (const slot of orderedSlots) {
        const w = getWeight(slot);
        if (currentRow.length > 0 && currentWeight + w > maxWeight) {
          rows.push(currentRow);
          currentRow = [slot];
          currentWeight = w;
        } else {
          currentRow.push(slot);
          currentWeight += w;
        }
      }
      if (currentRow.length > 0) rows.push(currentRow);
      return rows;
    }

    if (effectiveViewMode === 'spines') {
      const maxWeight =
        viewportWidth < 420
          ? 5.45
          : viewportWidth < 640
          ? 6.45
          : viewportWidth < 768
          ? 8.45
          : viewportWidth < 1024
          ? 10.45
          : 12.45;
      const getWeight = (slot: ShelfSlotItem) =>
        slot.kind === 'bookend' ? 1.05 : slot.kind === 'decor' ? 1.45 : 1.0;

      const rows: ShelfSlotItem[][] = [];
      let currentRow: ShelfSlotItem[] = [];
      let currentWeight = 0;

      for (const slot of orderedSlots) {
        const w = getWeight(slot);
        if (currentRow.length > 0 && currentWeight + w > maxWeight) {
          rows.push(currentRow);
          currentRow = [slot];
          currentWeight = w;
        } else {
          currentRow.push(slot);
          currentWeight += w;
        }
      }
      if (currentRow.length > 0) rows.push(currentRow);
      return rows;
    }

    // viewMode === 'stacks': group up to 4 consecutive books per pile while respecting orderedSlots positions
    const maxPiles = viewportWidth < 640 ? 2 : viewportWidth < 1024 ? 3 : 4;
    const maxColBudget = maxPiles + (activeBookend ? 1.15 : 0.2);
    const rows: ShelfSlotItem[][] = [];
    let currentRow: ShelfSlotItem[] = [];
    let currentColWeight = 0;
    let consecutiveBooksInPile = 0;

    for (const slot of orderedSlots) {
      let addedWeight = 0;
      if (slot.kind === 'book') {
        if (consecutiveBooksInPile === 0 || consecutiveBooksInPile >= 4) {
          addedWeight = 1.0;
          consecutiveBooksInPile = 1;
        } else {
          addedWeight = 0;
          consecutiveBooksInPile += 1;
        }
      } else {
        consecutiveBooksInPile = 0;
        addedWeight = slot.kind === 'bookend' ? 0.55 : 0.85;
      }

      if (currentRow.length > 0 && currentColWeight + addedWeight > maxColBudget) {
        rows.push(currentRow);
        currentRow = [slot];
        if (slot.kind === 'book') {
          currentColWeight = 1.0;
          consecutiveBooksInPile = 1;
        } else {
          currentColWeight = addedWeight;
          consecutiveBooksInPile = 0;
        }
      } else {
        currentRow.push(slot);
        currentColWeight += addedWeight;
      }
    }
    if (currentRow.length > 0) rows.push(currentRow);
    return rows;
  }, [orderedSlots, effectiveViewMode, viewportWidth, activeBookend, bookPoseMap]);

  // Unified slot move & drag/touch handlers (works identically for books, decorations & bookends)
  const handleSlotMove = (sourceSlotId: string, targetSlotId: string) => {
    if (!sourceSlotId || !targetSlotId || sourceSlotId === targetSlotId) return;

    const currentIds = orderedSlots.map((s) => s.slotId);
    const fromIndex = currentIds.indexOf(sourceSlotId);
    const toIndex = currentIds.indexOf(targetSlotId);
    if (fromIndex === -1 || toIndex === -1) return;

    const nextVisibleIds = [...currentIds];
    const [movedId] = nextVisibleIds.splice(fromIndex, 1);
    nextVisibleIds.splice(toIndex, 0, movedId);

    const visibleSet = new Set(currentIds);
    const mergedOrder: string[] = [];
    let visibleCursor = 0;

    for (const existingId of customSlotOrder) {
      if (visibleSet.has(existingId)) {
        if (visibleCursor < nextVisibleIds.length) {
          mergedOrder.push(nextVisibleIds[visibleCursor++]);
        }
      } else {
        mergedOrder.push(existingId);
      }
    }
    while (visibleCursor < nextVisibleIds.length) {
      mergedOrder.push(nextVisibleIds[visibleCursor++]);
    }

    saveCustomSlotOrder(mergedOrder);
    handleSetSortBy('custom');

    if (sourceSlotId.startsWith('book:') && onReorderBooks) {
      const visibleBookIdsInOrder = nextVisibleIds
        .filter((id) => id.startsWith('book:'))
        .map((id) => id.slice('book:'.length));
      const visibleBookSet = new Set(visibleBookIdsInOrder);
      const bookMap = new Map(books.map((b) => [b.id, b]));
      const nextBooks: Book[] = [];
      let bCursor = 0;

      for (const b of books) {
        if (visibleBookSet.has(b.id)) {
          const nextId = visibleBookIdsInOrder[bCursor++];
          if (nextId && bookMap.has(nextId)) {
            nextBooks.push(bookMap.get(nextId)!);
          }
        } else {
          nextBooks.push(b);
        }
      }
      onReorderBooks(nextBooks);
    }
  };

  const handleSlotDragStart = (e: React.DragEvent, slotId: string) => {
    e.dataTransfer.setData('text/plain', slotId);
    e.dataTransfer.effectAllowed = 'move';
    setDraggedSlotId(slotId);
  };

  const handleSlotDragOver = (e: React.DragEvent, slotId: string) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverSlotId !== slotId) {
      setDragOverSlotId(slotId);
    }
    if (dragOverShelfRow !== null) {
      setDragOverShelfRow(null);
    }
  };

  const handleSlotDragLeave = (e: React.DragEvent, slotId: string) => {
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    if (dragOverSlotId === slotId) {
      setDragOverSlotId(null);
    }
  };

  const handleSlotDrop = (e: React.DragEvent, targetSlotId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverSlotId(null);
    setDragOverShelfRow(null);
    setDragOverCollectionId(null);
    const sourceSlotId = e.dataTransfer.getData('text/plain') || draggedSlotId;
    setDraggedSlotId(null);
    if (!sourceSlotId || sourceSlotId === targetSlotId) return;
    handleSlotMove(sourceSlotId, targetSlotId);
  };

  const handleMoveSlotToShelfRow = (sourceSlotId: string, targetShelfIndex: number) => {
    const targetRow = shelfRows[targetShelfIndex];
    if (!targetRow || targetRow.length === 0) return;

    const currentIds = orderedSlots.map((s) => s.slotId);
    const sourceIdx = currentIds.indexOf(sourceSlotId);
    if (sourceIdx === -1) return;

    const rowSlotIds = targetRow.map((s) => s.slotId).filter((id) => id !== sourceSlotId);
    if (rowSlotIds.length === 0) return;

    const preferredTargetId =
      rowSlotIds.findLast?.((id) => !id.startsWith('bookend:')) ||
      rowSlotIds[rowSlotIds.length - 1];

    if (!preferredTargetId || preferredTargetId === sourceSlotId) return;
    handleSlotMove(sourceSlotId, preferredTargetId);
  };

  const handleShelfRowDragOver = (e: React.DragEvent, shelfIndex: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverShelfRow !== shelfIndex) {
      setDragOverShelfRow(shelfIndex);
    }
  };

  const handleShelfRowDragLeave = (e: React.DragEvent, shelfIndex: number) => {
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    if (dragOverShelfRow === shelfIndex) {
      setDragOverShelfRow(null);
    }
  };

  const handleShelfRowDrop = (e: React.DragEvent, shelfIndex: number) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverSlotId(null);
    setDragOverShelfRow(null);
    setDragOverCollectionId(null);
    const sourceSlotId = e.dataTransfer.getData('text/plain') || draggedSlotId;
    setDraggedSlotId(null);
    if (!sourceSlotId) return;
    handleMoveSlotToShelfRow(sourceSlotId, shelfIndex);
  };

  const handleDropSlotOnCollection = (sourceSlotId: string, collectionId: string) => {
    if (!sourceSlotId.startsWith('book:')) return;
    const bookId = sourceSlotId.slice('book:'.length);
    if (onAssignBookToCollection) {
      onAssignBookToCollection(bookId, collectionId);
    } else if (onToggleBookCollection) {
      onToggleBookCollection(bookId, collectionId);
    }
  };

  const handleSlotDragEnd = () => {
    setDraggedSlotId(null);
    setDragOverSlotId(null);
    setDragOverShelfRow(null);
    setDragOverCollectionId(null);
  };

  const handleSlotTouchStart = (
    slotId: string,
    e: React.TouchEvent,
    bookId?: string,
    pressKind: 'book' | 'decor' = 'book'
  ) => {
    if (e.touches.length > 1) {
      resetTouchDragState();
      return;
    }
    const touch = e.touches[0];
    const targetEl = e.currentTarget as HTMLElement;
    if (activeTouchElRef.current && activeTouchElRef.current !== targetEl) {
      activeTouchElRef.current.style.transform = activeTouchBaseTransformRef.current;
      activeTouchElRef.current.style.zIndex = '';
      activeTouchElRef.current.style.pointerEvents = '';
    }
    activeTouchElRef.current = targetEl;
    activeTouchBaseTransformRef.current = targetEl.style.transform || '';
    touchStartPos.current = { x: touch.clientX, y: touch.clientY };
    isTouchDragging.current = false;
    touchDragArmedRef.current = false;

    if (touchDragArmTimerRef.current) {
      clearTimeout(touchDragArmTimerRef.current);
    }
    touchDragArmTimerRef.current = setTimeout(() => {
      touchDragArmedRef.current = true;
    }, 180);

    if (pressKind === 'book' && bookId) {
      handlePressStart(bookId, 'book');
    } else if (pressKind === 'decor') {
      handlePressStart(slotId, 'decor');
    }
  };

  const handleSlotTouchMove = (slotId: string, e: React.TouchEvent) => {
    if (!touchStartPos.current || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const dx = touch.clientX - touchStartPos.current.x;
    const dy = touch.clientY - touchStartPos.current.y;
    const distance = Math.hypot(dx, dy);

    if (!isTouchDragging.current && distance > 8) {
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = null;
      }

      const canDragAnyDirection = touchDragArmedRef.current;
      const isHorizontalSlide = Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.15;

      if (!canDragAnyDirection && !isHorizontalSlide && Math.abs(dy) >= Math.abs(dx)) {
        if (touchDragArmTimerRef.current) {
          clearTimeout(touchDragArmTimerRef.current);
          touchDragArmTimerRef.current = null;
        }
        touchStartPos.current = null;
        activeTouchElRef.current = null;
        return;
      }

      if (canDragAnyDirection || isHorizontalSlide) {
        if (touchDragArmTimerRef.current) {
          clearTimeout(touchDragArmTimerRef.current);
          touchDragArmTimerRef.current = null;
        }
        isTouchDragging.current = true;
        touchActiveSlotIdRef.current = slotId;
        setTouchActiveSlotId(slotId);
      } else {
        return;
      }
    }

    if (isTouchDragging.current) {
      if (e.cancelable) {
        e.preventDefault();
      }

      // Smooth viewport auto-scroll when dragging across upper/lower shelves
      if (touch.clientY < 84) {
        window.scrollBy({ top: -10, behavior: 'auto' });
      } else if (touch.clientY > window.innerHeight - 84) {
        window.scrollBy({ top: 10, behavior: 'auto' });
      }

      if (activeTouchElRef.current) {
        activeTouchElRef.current.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.06)`;
        activeTouchElRef.current.style.zIndex = '60';
        activeTouchElRef.current.style.pointerEvents = 'none';
      }

      const elem = document.elementFromPoint(touch.clientX, touch.clientY);
      const collectionTarget = elem?.closest('[data-collection-drop-id]');
      const colId = collectionTarget?.getAttribute('data-collection-drop-id') || null;

      if (colId && slotId.startsWith('book:')) {
        if (touchOverCollectionIdRef.current !== colId) {
          touchOverCollectionIdRef.current = colId;
          setTouchOverCollectionId(colId);
        }
        if (touchOverSlotIdRef.current !== null) {
          touchOverSlotIdRef.current = null;
          setTouchOverSlotId(null);
        }
        if (touchOverShelfRowRef.current !== null) {
          touchOverShelfRowRef.current = null;
          setTouchOverShelfRow(null);
        }
        return;
      }

      if (touchOverCollectionIdRef.current !== null) {
        touchOverCollectionIdRef.current = null;
        setTouchOverCollectionId(null);
      }

      const targetSlot = elem?.closest('[data-slot-id]');
      const targetId = targetSlot?.getAttribute('data-slot-id') || null;
      const nextOver = targetId && targetId !== slotId ? targetId : null;

      if (touchOverSlotIdRef.current !== nextOver) {
        touchOverSlotIdRef.current = nextOver;
        setTouchOverSlotId(nextOver);
      }

      if (!nextOver) {
        const shelfTarget = elem?.closest('[data-shelf-drop-row]');
        const shelfIdxRaw = shelfTarget?.getAttribute('data-shelf-drop-row');
        const nextRow = shelfIdxRaw !== null && shelfIdxRaw !== undefined ? Number(shelfIdxRaw) : null;
        if (touchOverShelfRowRef.current !== nextRow) {
          touchOverShelfRowRef.current = nextRow;
          setTouchOverShelfRow(nextRow);
        }
      } else if (touchOverShelfRowRef.current !== null) {
        touchOverShelfRowRef.current = null;
        setTouchOverShelfRow(null);
      }
    }
  };

  const handleSlotTouchEnd = () => {
    handlePressEnd();

    const wasDragging = isTouchDragging.current;
    const activeId = touchActiveSlotIdRef.current;
    const overId = touchOverSlotIdRef.current;
    const overRow = touchOverShelfRowRef.current;
    const overCol = touchOverCollectionIdRef.current;

    if (wasDragging) {
      suppressClickRef.current = true;
      setTimeout(() => {
        suppressClickRef.current = false;
      }, 350);
    }

    resetTouchDragState();

    if (wasDragging && activeId) {
      if (overCol) {
        handleDropSlotOnCollection(activeId, overCol);
      } else if (overId && activeId !== overId) {
        handleSlotMove(activeId, overId);
      } else if (overRow !== null) {
        handleMoveSlotToShelfRow(activeId, overRow);
      }
    }
  };

  const handleSlotTouchCancel = () => {
    handlePressEnd();
    if (isTouchDragging.current) {
      suppressClickRef.current = true;
      setTimeout(() => {
        suppressClickRef.current = false;
      }, 350);
    }
    resetTouchDragState();
  };

  // Shelf CSS class based on style
  const shelfClassMap: Record<ShelfStyle, string> = {
    'kawaii-bat': 'shelf-kawaii-bat',
    'fantasy-gold': 'shelf-fantasy-gold',
    'dark-gothic': 'shelf-dark-gothic',
    'wood-oak': 'shelf-wood-oak',
    'digital-neon': 'shelf-digital-neon',
    'kids-treehouse': 'shelf-kids-treehouse',
    'kids-galaxy': 'shelf-kids-galaxy',
    'kids-arcade': 'shelf-kids-arcade',
    'kids-fairy': 'shelf-kids-fairy',
  };

  const selectedDecorSlot = useMemo(
    () => (selectedDecorSlotId ? orderedSlots.find((s) => s.slotId === selectedDecorSlotId) : undefined),
    [orderedSlots, selectedDecorSlotId]
  );

  return (
    <div className="p-2 sm:p-6 max-w-7xl mx-auto w-full flex-1 flex flex-col select-none">
      {/* Barra flotante para quitar una decoración o sujetalibros seleccionado (long-press) */}
      {selectedDecorSlot && selectedDecorSlot.kind !== 'book' && markedForDeleteIds.length === 0 && (() => {
        const decorLabel =
          selectedDecorSlot.kind === 'decor'
            ? SHELF_DECOR_CATALOG.find((c) => c.id === selectedDecorSlot.propId)?.name || 'Decoración'
            : `Sujetalibros ${
                SHELF_BOOKEND_CATALOG.find((b) => b.id === selectedDecorSlot.bookendId)?.name || ''
              }`.trim();
        return (
          <div className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[94vw] max-w-md flex flex-wrap items-center justify-center gap-2.5 bg-[#1a0a10]/95 border-2 border-[var(--accent-pink)]/70 px-4 py-2.5 rounded-2xl shadow-[0_10px_35px_rgba(0,0,0,0.85)] animate-popIn">
            <span className="text-pink-200 text-xs sm:text-sm font-cute font-medium truncate max-w-[200px]">
              ✨ {decorLabel}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleRemoveSingleDecorSlot(selectedDecorSlot.slotId);
              }}
              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs shadow-md transition active:scale-95 flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Quitar de esta repisa</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (selectedDecorSlot.kind === 'decor') {
                  handleRemoveDecorProp(selectedDecorSlot.propId);
                } else {
                  handleRemoveBookend();
                }
              }}
              className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-rose-950/90 hover:bg-rose-900 text-rose-200 border border-rose-400/40 font-bold text-xs transition active:scale-95 cursor-pointer"
              title="Quitar todas las copias iguales en todas las repisas"
            >
              Quitar todos
            </button>
            <button
              type="button"
              onClick={() => setSelectedDecorSlotId(null)}
              className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-black/60 hover:bg-white/10 text-gray-300 hover:text-white text-xs border border-white/20 transition active:scale-95 cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        );
      })()}

      {/* Barra de acción flotante cuando hay libros seleccionados al mantener presionado */}
      {markedForDeleteIds.length > 0 && (
        <div className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[95vw] max-w-2xl flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 bg-[#1a0a10]/95 border-2 border-[var(--accent-pink)]/70 px-3 py-2.5 sm:px-4 sm:py-3 rounded-2xl shadow-[0_10px_35px_rgba(0,0,0,0.85)] backdrop-blur-md animate-popIn">
          <div className="flex items-center gap-1.5 text-pink-200 text-xs sm:text-sm font-cute font-medium mr-1">
            <span>📚</span>
            <span>
              {markedForDeleteIds.length} {markedForDeleteIds.length === 1 ? 'seleccionado' : 'seleccionados'}
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleSetBooksOrientation(markedForDeleteIds, 'spine');
              setMarkedForDeleteIds([]);
            }}
            className="min-h-[34px] px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs transition active:scale-95 flex items-center gap-1 cursor-pointer"
            title="Colocar de pie mostrando el lomo"
          >
            <Library className="w-3.5 h-3.5 text-[var(--accent-pink)]" />
            <span>Lomo</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleSetBooksOrientation(markedForDeleteIds, 'flat');
              setMarkedForDeleteIds([]);
            }}
            className="min-h-[34px] px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs transition active:scale-95 flex items-center gap-1 cursor-pointer"
            title="Acostar horizontalmente sobre la repisa"
          >
            <Layers className="w-3.5 h-3.5 text-amber-300" />
            <span>Acostar</span>
          </button>

          {!isBoundSpineOnlyStyle && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleSetBooksOrientation(markedForDeleteIds, 'cover');
                setMarkedForDeleteIds([]);
              }}
              className="min-h-[34px] px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs transition active:scale-95 flex items-center gap-1 cursor-pointer"
              title="Mostrar portada frontal"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-sky-300" />
              <span>Portada</span>
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              markedForDeleteIds.forEach((id) => {
                const target = books.find((b) => b.id === id);
                if (target) {
                  onChangeCategory(id, target.category === 'completed' ? 'reading' : 'completed', e);
                }
              });
              setMarkedForDeleteIds([]);
            }}
            className="min-h-[34px] px-2.5 py-1 rounded-xl bg-purple-600/80 hover:bg-purple-600 text-white font-bold text-xs shadow-sm transition active:scale-95 flex items-center gap-1 cursor-pointer"
            title="Marcar como leído / en lectura"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Leído</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              markedForDeleteIds.forEach((id) => {
                const target = books.find((b) => b.id === id);
                if (target) {
                  onChangeCategory(id, target.category === 'abandoned' ? 'reading' : 'abandoned', e);
                }
              });
              setMarkedForDeleteIds([]);
            }}
            className="min-h-[34px] px-2.5 py-1 rounded-xl bg-rose-950/90 hover:bg-rose-900 text-rose-200 border border-rose-400/40 font-bold text-xs shadow-sm transition active:scale-95 flex items-center gap-1 cursor-pointer"
            title="Marcar como pausado / reanudar"
          >
            <span>🥀</span>
            <span>Pausar</span>
          </button>

          <button
            type="button"
            onClick={handleDeleteMarkedBooks}
            className="min-h-[34px] px-2.5 py-1 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs shadow-md transition active:scale-95 flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Eliminar {markedForDeleteIds.length === 1 ? '' : `(${markedForDeleteIds.length})`}</span>
          </button>

          <button
            type="button"
            onClick={handleClearMarked}
            className="min-h-[34px] px-2.5 py-1 rounded-xl bg-black/60 hover:bg-white/10 text-gray-300 hover:text-white text-xs border border-white/20 transition active:scale-95 cursor-pointer"
            title="Desmarcar todos y cancelar (o pulsa Escape)"
          >
            Cancelar
          </button>
        </div>
      )}

      {/* Hidden Collapsible Search, Filters, Sagas, View & Sort Drawer (toggled from Header) */}
      {effectiveFiltersOpen && (
        <div className="flex flex-col gap-2.5 mb-4 sm:mb-5 bg-[var(--card-bg)] p-2.5 sm:p-4 rounded-2xl sm:rounded-3xl border border-[var(--border-color)] shadow-xl transition-colors relative modal-animate">
          {/* Drawer Header */}
          <div className="flex items-center justify-between gap-2 pb-1 border-b border-white/10">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--accent-pink)]" />
              <span>Buscar, Filtros y Sagas</span>
            </span>
            <div className="flex items-center gap-1.5">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('all');
                    setActiveCollectionId('all');
                    handleSetSortBy('custom');
                    setCurrentPage(1);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-[var(--accent-pink)] transition cursor-pointer"
                >
                  Restablecer
                </button>
              )}
              <button
                type="button"
                onClick={closeFiltersDrawer}
                className="min-h-[32px] px-2.5 py-1 rounded-lg bg-black/40 hover:bg-white/15 border border-white/10 text-[11px] font-semibold text-white flex items-center gap-1 transition cursor-pointer"
                aria-label="Ocultar menú de filtros"
              >
                <X className="w-3.5 h-3.5" />
                <span>Ocultar</span>
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--accent-pink)]/75 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Buscar título, autor o género..."
              className="w-full h-9 bg-black/50 border border-[var(--border-color)] rounded-xl pl-8 pr-7 py-1.5 text-xs leading-normal text-white placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-pink)] transition shadow-inner font-sans"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-[var(--text-muted)] hover:text-white p-1 cursor-pointer"
                aria-label="Limpiar búsqueda"
              >
                ✕
              </button>
            )}
          </div>

          {/* Slim Scrollable Category Filter Strip */}
          <div className="flex items-center justify-between gap-2 overflow-x-auto scrollbar-none pt-0.5">
            <div className="flex items-center space-x-1.5 shrink-0">
              <button
                onClick={() => { setActiveCategory('all'); setCurrentPage(1); }}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition flex items-center gap-1 shrink-0 cursor-pointer ${
                  activeCategory === 'all'
                    ? 'bg-[var(--accent-pink)] text-black shadow-sm'
                    : 'bg-black/40 text-white/90 hover:text-white hover:bg-black/60'
                }`}
              >
                <span>Todos</span>
                <span className="text-[10px] opacity-85">({totalBooks})</span>
              </button>

              <button
                onClick={() => { setActiveCategory('reading'); setCurrentPage(1); }}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition flex items-center gap-1 shrink-0 cursor-pointer ${
                  activeCategory === 'reading'
                    ? 'bg-[var(--accent-pink)] text-black shadow-sm'
                    : 'bg-black/40 text-white/90 hover:text-white hover:bg-black/60'
                }`}
              >
                <span>Leyendo</span>
                <span className="text-[10px] opacity-85">({readingCount})</span>
              </button>

              <button
                onClick={() => { setActiveCategory('unread'); setCurrentPage(1); }}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition flex items-center gap-1 shrink-0 cursor-pointer ${
                  activeCategory === 'unread'
                    ? 'bg-[var(--accent-pink)] text-black shadow-sm'
                    : 'bg-black/40 text-white/90 hover:text-white hover:bg-black/60'
                }`}
              >
                <span>Por Leer</span>
                <span className="text-[10px] opacity-85">({unreadCount})</span>
              </button>

              <button
                onClick={() => { setActiveCategory('completed'); setCurrentPage(1); }}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition flex items-center gap-1 shrink-0 cursor-pointer ${
                  activeCategory === 'completed'
                    ? 'bg-emerald-500 text-black shadow-sm'
                    : 'bg-black/40 text-white/90 hover:text-white hover:bg-black/60'
                }`}
              >
                <span>Completados</span>
                <span className="text-[10px] opacity-85">({completedCount})</span>
              </button>

              <button
                onClick={() => { setActiveCategory('abandoned'); setCurrentPage(1); }}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition flex items-center gap-1 shrink-0 cursor-pointer ${
                  activeCategory === 'abandoned'
                    ? 'bg-rose-500 text-white shadow-sm'
                    : 'bg-black/40 text-white/90 hover:text-white hover:bg-black/60'
                }`}
              >
                <span>🥀 Pausados</span>
                <span className="text-[10px] opacity-85">({abandonedCount})</span>
              </button>

              <button
                onClick={() => { setActiveCategory('favorites'); setCurrentPage(1); }}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition flex items-center gap-1 shrink-0 cursor-pointer ${
                  activeCategory === 'favorites'
                    ? 'bg-[var(--accent-pink)] text-black shadow-sm'
                    : 'bg-black/40 text-white/90 hover:text-white hover:bg-black/60'
                }`}
              >
                <span>🖤 Favoritos</span>
                <span className="text-[10px] opacity-85">({favoritesCount})</span>
              </button>
            </div>

            {markedForDeleteIds.length > 0 && (
              <button
                type="button"
                onClick={handleClearMarked}
                className="px-2.5 py-1 rounded-full border text-[11px] font-cute flex items-center gap-1 transition shrink-0 bg-rose-600/30 text-rose-300 border-rose-500/60 hover:bg-rose-600 hover:text-white cursor-pointer"
                title="Desmarcar todos los libros seleccionados"
              >
                <Trash2 className="w-3 h-3" />
                <span className="font-bold">{markedForDeleteIds.length} (✕)</span>
              </button>
            )}
          </div>

          {/* Sagas & Collections Bar */}
          {(collections.length > 0 || isCreatingCollection) && (
            <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
                <span className="text-[11px] font-semibold text-[var(--accent-purple)] flex items-center gap-1 shrink-0 mr-1">
                  <FolderHeart className="w-3.5 h-3.5" />
                  <span>Sagas:</span>
                </span>

                <button
                  type="button"
                  onClick={() => { setActiveCollectionId('all'); setCurrentPage(1); }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition shrink-0 cursor-pointer ${
                    activeCollectionId === 'all'
                      ? 'bg-[var(--accent-purple)] text-black font-bold shadow-sm'
                      : 'bg-black/35 text-[var(--text-muted)] hover:text-white'
                  }`}
                >
                  Todas
                </button>

                {collections.map((col) => {
                  const count = books.filter((b) => (b.collectionIds || []).includes(col.id)).length;
                  const isSelected = activeCollectionId === col.id;
                  const isDropOverSaga = dragOverCollectionId === col.id || touchOverCollectionId === col.id;
                  return (
                    <div
                      key={col.id}
                      data-collection-drop-id={col.id}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                        if (dragOverCollectionId !== col.id) {
                          setDragOverCollectionId(col.id);
                        }
                      }}
                      onDragLeave={(e) => {
                        if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
                        if (dragOverCollectionId === col.id) {
                          setDragOverCollectionId(null);
                        }
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        const sourceSlotId = e.dataTransfer.getData('text/plain') || draggedSlotId;
                        setDragOverCollectionId(null);
                        setDragOverSlotId(null);
                        setDragOverShelfRow(null);
                        setDraggedSlotId(null);
                        if (sourceSlotId) {
                          handleDropSlotOnCollection(sourceSlotId, col.id);
                        }
                      }}
                      className={`inline-flex items-center rounded-full border transition shrink-0 ${
                        isDropOverSaga
                          ? 'bg-[var(--accent-pink)] text-black border-white font-bold scale-105 shadow-[0_0_16px_rgba(255,105,180,0.6)]'
                          : isSelected
                          ? 'bg-[var(--accent-purple)] text-black border-[var(--accent-purple)] font-bold shadow-sm'
                          : 'bg-black/35 text-white/85 border-white/15 hover:text-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setActiveCollectionId(isSelected ? 'all' : col.id);
                          setCurrentPage(1);
                        }}
                        className="px-2.5 py-1 text-[11px] flex items-center gap-1 cursor-pointer"
                      >
                        <span>{col.emoji}</span>
                        <span>{col.name}</span>
                        <span className="text-[10px] opacity-80">({count})</span>
                      </button>
                      {onDeleteCollection && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (activeCollectionId === col.id) setActiveCollectionId('all');
                            onDeleteCollection(col.id);
                          }}
                          className={`pr-2 pl-0.5 py-1 text-[10px] hover:text-red-400 cursor-pointer ${
                            isSelected || isDropOverSaga ? 'text-black/70' : 'text-white/45'
                          }`}
                          title={`Eliminar colección "${col.name}"`}
                          aria-label={`Eliminar colección ${col.name}`}
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  );
                })}

                {onCreateCollection && (
                  <button
                    type="button"
                    onClick={() => setIsCreatingCollection((p) => !p)}
                    className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-black/40 border border-dashed border-[var(--accent-purple)]/50 text-[var(--accent-purple)] hover:bg-[var(--accent-purple)]/15 transition flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Nueva Saga</span>
                  </button>
                )}

                {onOrganizeLibrary && (
                  <button
                    type="button"
                    onClick={() => setIsAutoOrganizeOpen(true)}
                    className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-black/40 border border-[var(--accent-pink)]/45 text-[var(--accent-pink)] hover:bg-[var(--accent-pink)]/15 transition flex items-center gap-1 shrink-0 cursor-pointer"
                    title="Escanear carpetas u organizar tus libros automáticamente por Autor o Serie"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Auto-organizar</span>
                  </button>
                )}
              </div>

              {isCreatingCollection && onCreateCollection && (
                <div className="flex flex-wrap items-center gap-2 bg-black/45 border border-[var(--accent-purple)]/35 rounded-xl p-2">
                  <div className="flex items-center gap-1">
                    {['📚', '🖤', '🦇', '🔮', '🥀', '⚔️', '🌙'].map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setNewCollectionEmoji(em)}
                        className={`w-7 h-7 rounded-lg text-sm flex items-center justify-center cursor-pointer transition ${
                          newCollectionEmoji === em
                            ? 'bg-[var(--accent-purple)]/30 border border-[var(--accent-purple)]'
                            : 'hover:bg-white/10'
                        }`}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={newCollectionName}
                    onChange={(e) => setNewCollectionName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const clean = newCollectionName.trim();
                        if (!clean) return;
                        const created = onCreateCollection(clean, newCollectionEmoji);
                        if (created && typeof created === 'object' && 'id' in created) {
                          setActiveCollectionId(created.id);
                          setCurrentPage(1);
                        }
                        setNewCollectionName('');
                        setIsCreatingCollection(false);
                      }
                    }}
                    placeholder="Nombre de la colección o saga..."
                    className="flex-1 min-w-[160px] h-8 px-2.5 rounded-lg bg-black/60 border border-[var(--border-color)] text-xs text-white focus:outline-none focus:border-[var(--accent-pink)]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const clean = newCollectionName.trim();
                      if (!clean) return;
                      const created = onCreateCollection(clean, newCollectionEmoji);
                      if (created && typeof created === 'object' && 'id' in created) {
                        setActiveCollectionId(created.id);
                        setCurrentPage(1);
                      }
                      setNewCollectionName('');
                      setIsCreatingCollection(false);
                    }}
                    className="h-8 px-3 rounded-lg bg-[var(--accent-pink)] text-black text-xs font-bold cursor-pointer"
                  >
                    Crear
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCreatingCollection(false)}
                    className="h-8 px-2 text-xs text-[var(--text-muted)] hover:text-white cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Vista, Orden y Capacidad */}
          <div className="flex flex-col gap-2.5 pt-2 border-t border-white/10">
            {collections.length === 0 && !isCreatingCollection && (onCreateCollection || onOrganizeLibrary) && (
              <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                <span className="text-[11px] font-semibold text-[var(--accent-purple)] flex items-center gap-1">
                  <FolderHeart className="w-3.5 h-3.5" />
                  <span>Estanterías de Sagas / Autores:</span>
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  {onOrganizeLibrary && (
                    <button
                      type="button"
                      onClick={() => setIsAutoOrganizeOpen(true)}
                      className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-black/40 border border-[var(--accent-pink)]/50 text-[var(--accent-pink)] hover:bg-[var(--accent-pink)]/15 transition flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Auto-organizar</span>
                    </button>
                  )}
                  {onCreateCollection && (
                    <button
                      type="button"
                      onClick={() => setIsCreatingCollection(true)}
                      className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-black/40 border border-dashed border-[var(--accent-purple)]/50 text-[var(--accent-purple)] hover:bg-[var(--accent-purple)]/15 transition flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Nueva Saga</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                {kidsMode?.enabled ? (
                  <div
                    className="flex items-center gap-1.5 bg-black/40 border border-[var(--border-color)] rounded-xl px-2.5 h-[38px] text-[11px] font-bold text-white"
                    title="En Modo Niños todos los libros muestran su portada ilustrativa"
                  >
                    <LayoutGrid className="w-3.5 h-3.5 text-[var(--accent-pink)]" />
                    <span>Portadas ilustrativas</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-0.5 bg-black/40 border border-[var(--border-color)] rounded-xl p-0.5">
                    <button
                      type="button"
                      onClick={() => handleSetViewMode('mixed')}
                      className={`min-h-[34px] px-2 py-1 rounded-lg flex items-center justify-center gap-1 text-[11px] font-bold transition ${
                        effectiveViewMode === 'mixed'
                          ? 'bg-[var(--accent-pink)] text-black shadow-sm'
                          : 'text-[var(--text-muted)] hover:text-white'
                      }`}
                      title="Mixto: combina lomos y libros acostados en la misma repisa"
                      aria-label="Vista mixta libre"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Mixto</span>
                    </button>

                    {!isBoundSpineOnlyStyle && (
                      <button
                        type="button"
                        onClick={() => handleSetViewMode('covers')}
                        className={`min-h-[34px] min-w-[36px] px-2 py-1 rounded-lg flex items-center justify-center transition ${
                          effectiveViewMode === 'covers'
                            ? 'bg-[var(--accent-pink)] text-black shadow-sm'
                            : 'text-[var(--text-muted)] hover:text-white'
                        }`}
                        title="Portadas"
                        aria-label="Vista de portadas frontales"
                      >
                        <LayoutGrid className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleSetViewMode('spines')}
                      className={`min-h-[34px] min-w-[36px] px-2 py-1 rounded-lg flex items-center justify-center transition ${
                        effectiveViewMode === 'spines'
                          ? 'bg-[var(--accent-pink)] text-black shadow-sm'
                          : 'text-[var(--text-muted)] hover:text-white'
                      }`}
                      title="Todos en lomos"
                      aria-label="Vista de lomos verticales"
                    >
                      <Library className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSetViewMode('stacks')}
                      className={`min-h-[34px] min-w-[36px] px-2 py-1 rounded-lg flex items-center justify-center transition ${
                        effectiveViewMode === 'stacks'
                          ? 'bg-[var(--accent-pink)] text-black shadow-sm'
                          : 'text-[var(--text-muted)] hover:text-white'
                      }`}
                      title="Todos acostados"
                      aria-label="Vista de libros acostados"
                    >
                      <Layers className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-full bg-purple-950/40 border border-purple-500/30 text-purple-200 shrink-0">
                  <HardDrive className="w-3 h-3 text-purple-400" />
                  <span>{totalBooks} / 2000</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 bg-black/40 border border-[var(--border-color)] rounded-xl px-2.5 h-9 text-xs text-[var(--text-main)] shadow-sm min-w-0 flex-1 sm:flex-initial">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--accent-pink)] shrink-0" />
                <select
                  value={sortBy}
                  onChange={(e) => handleSetSortBy(e.target.value as any)}
                  aria-label="Ordenar libros por"
                  className="w-full min-w-0 bg-transparent text-[11px] sm:text-xs leading-normal py-0.5 focus:outline-none cursor-pointer text-[var(--text-main)] font-medium truncate"
                >
                  <option value="custom" className="bg-[#1a1726]">✨ Mi Orden</option>
                  <option value="series-asc" className="bg-[#1a1726]">📚 Serie y Orden</option>
                  <option value="recent" className="bg-[#1a1726]">🕒 Recientes</option>
                  <option value="title-asc" className="bg-[#1a1726]">🔤 Título (A → Z)</option>
                  <option value="title-desc" className="bg-[#1a1726]">🔤 Título (Z → A)</option>
                  <option value="author-asc" className="bg-[#1a1726]">✍️ Autor (A → Z)</option>
                  <option value="progress-desc" className="bg-[#1a1726]">📊 Mayor %</option>
                  <option value="progress-asc" className="bg-[#1a1726]">📖 Menor %</option>
                  <option value="favorites" className="bg-[#1a1726]">🖤 Favoritos</option>
                  <option value="newest" className="bg-[#1a1726]">🆕 Nuevos</option>
                  <option value="oldest" className="bg-[#1a1726]">⏳ Antiguos</option>
                </select>
              </div>
            </div>
          </div>

          {/* Re-authorize Linked Folder Auto-Scan Bar */}
          {linkedFolderName && linkedFolderNeedsPermission && onResumeLinkedFolderSync && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-purple-950/45 border border-purple-400/35 text-xs">
              <span className="text-purple-100/90 flex items-center gap-2 min-w-0">
                <FolderSync className="w-3.5 h-3.5 text-[var(--accent-pink)] shrink-0" />
                <span className="truncate">
                  Carpeta <strong className="text-white">{linkedFolderName}</strong> lista para escanear nuevos libros
                </span>
              </span>
              <button
                type="button"
                onClick={onResumeLinkedFolderSync}
                className="px-3 py-1 rounded-lg bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white font-bold text-[11px] shrink-0 transition cursor-pointer"
              >
                Escanear ahora
              </button>
            </div>
          )}
        </div>
      )}

      {/* Main Bookshelf Display: only show empty screen when library has 0 books */}
      {books.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-20 text-center bg-[var(--card-bg)]/40 border border-[var(--border-color)] rounded-3xl p-6">
          <span className="text-6xl mb-4 block animate-bounce">📚</span>
          <h3 className="dark-reborn-font text-lg font-bold text-white mb-1">
            {searchQuery ? 'No se encontraron libros' : 'Tu Estantería está lista'}
          </h3>
          <p className="text-xs text-[var(--text-muted)] max-w-sm mb-4">
            {searchQuery
              ? `No hay tomos que coincidan con "${searchQuery}".`
              : nativeStorageAvailable
                ? 'Usa el escaneo automático para leer todas tus carpetas y organizar tus PDF y EPUB, o selecciona tus libros con el escaneo manual.'
                : 'Usa el escaneo automático para leer tus carpetas y organizarlas por autor o serie, o elige tus libros con el escaneo manual.'}
          </p>
          <div className="flex flex-wrap gap-2.5 justify-center">
            {onSyncFolder && (
              <button
                onClick={onSyncFolder}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-purple-600 text-white shadow-md hover:bg-purple-700 transition flex items-center gap-1.5 active:scale-95 cursor-pointer"
              >
                <FolderSync className="w-4 h-4" />
                <span>Escaneo Automático</span>
              </button>
            )}
            <button
              onClick={onTriggerUpload}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[var(--accent-pink)] text-black shadow-md hover:opacity-90 transition flex items-center gap-1.5 active:scale-95 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>Escaneo Manual</span>
            </button>
            <button
              onClick={onRestoreDefaults}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-black/60 border border-[var(--border-color)] hover:border-white text-[var(--text-muted)] hover:text-white transition flex items-center gap-1.5 cursor-pointer"
            >
              <span>Restaurar Clásicos Neko</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col">
          {kidsMode?.enabled && readingStats && (
            <KidsMotivationBar
              kidsMode={kidsMode}
              stats={readingStats}
              currentShelfStyle={shelfStyle}
              onSelectShelfStyle={handleSetShelfStyle}
              onOpenStats={() => onNavigateToStats?.()}
              onOpenKidsModal={() => onOpenKidsModal?.()}
            />
          )}
          <div
            className={`flex-1 flex flex-col relative ${
              shelfStyle === 'kawaii-bat' ||
              shelfStyle === 'fantasy-gold' ||
              shelfStyle === 'dark-gothic' ||
              isKidsShelfStyle(shelfStyle)
                ? 'pt-[22px] sm:pt-[28px] pb-3 px-2 sm:px-4'
                : 'pt-[18px] sm:pt-[22px] pb-3 px-1.5 sm:px-3'
            }`}
          >
            {shelfStyle === 'wood-oak' && <WoodOakCrownCrest />}
            {shelfStyle === 'digital-neon' && <DigitalNeonCrownCrest />}
            <SimplePilasterAccents style={shelfStyle} />
            {shelfStyle === 'kawaii-bat' && (
              <>
                <KawaiiBatCrownCompanion />
                <KawaiiBatHangingPlanter />
              </>
            )}
            {shelfStyle === 'fantasy-gold' && (
              <>
                <FantasyGoldCrownCrest />
                <FantasyGoldBotanicalVine />
              </>
            )}
            {shelfStyle === 'dark-gothic' && (
              <>
                <DarkGothicCrownCrest />
                <DarkGothicRoseVines />
              </>
            )}
            {shelfStyle === 'kids-treehouse' && (
              <>
                <KidsTreehouseCrownCrest />
                <KidsTreehousePilasters />
              </>
            )}
            {shelfStyle === 'kids-galaxy' && (
              <>
                <KidsGalaxyCrownCrest />
                <KidsGalaxyPilasters />
              </>
            )}
            {shelfStyle === 'kids-arcade' && (
              <>
                <KidsArcadeCrownCrest />
                <KidsArcadePilasters />
              </>
            )}
            {shelfStyle === 'kids-fairy' && (
              <>
                <KidsFairyCrownCrest />
                <KidsFairyPilasters />
              </>
            )}
          <div
            ref={bookcaseRef}
            data-shelf-style={shelfStyle}
            className={`flex-1 bookcase-cabinet relative transition-colors duration-200 ${
              shelfClassMap[shelfStyle]
            } ${getLedGlowClass(effectiveDecorConfig.theme, effectiveDecorConfig.ledGlow)}`}
          >
            {/* Top Bookcase Crown Molding / Cornice */}
            <div className="bookcase-crown">
              <div className="bookcase-crown-ornament" />
              {christmasMode && <BookcaseChristmasGarland />}
            </div>

            {/* Bookcase Body: Left Upright Pillar + Recessed Interior + Right Upright Pillar */}
            <div className="bookcase-body">
              {/* Left Vertical Bookcase Frame Pillar */}
              <div className="bookcase-pillar" aria-hidden="true">
                {christmasMode && <BookcasePillarLights side="left" />}
              </div>

              {/* Recessed Library Interior */}
              <div
                className={`bookcase-interior pt-3 pb-4 ${
                  shelfStyle === 'kawaii-bat' || shelfStyle === 'fantasy-gold' || shelfStyle === 'dark-gothic'
                    ? 'px-3.5 sm:px-7'
                    : 'px-2 sm:px-5'
                }`}
              >
                {/* Architectural Backwall Parallax Layer */}
                <div
                  className="bookcase-backwall-layer"
                  style={
                    !kidsMode?.enabled &&
                    shelfBgConfig?.presetId === 'fairy-kawaii' &&
                    !shelfBgConfig?.customImage
                      ? {
                          background: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='168' height='168' viewBox='0 0 168 168'%3E%3Cg fill='none'%3E%3Cpath d='M26 28 L28.4 33.6 L34 36 L28.4 38.4 L26 44 L23.6 38.4 L18 36 L23.6 33.6 Z' fill='%23eab308' fill-opacity='0.48'/%3E%3Cpath d='M132 108 L134 112.5 L138.5 114.5 L134 116.5 L132 121 L130 116.5 L125.5 114.5 L130 112.5 Z' fill='%23eab308' fill-opacity='0.42'/%3E%3Cpath d='M98 34 C98 28 106 25 110 29 C114 24 123 27 124 33 C129 34 131 39 127 42 H99 C94 42 93 37 98 34 Z' fill='%23ffffff' fill-opacity='0.88'/%3E%3Cpath d='M20 124 C20 119 27 117 30 120 C34 116 42 118 43 123 C47 124 49 128 45 131 H21 C17 131 16 127 20 124 Z' fill='%23ffffff' fill-opacity='0.8'/%3E%3Cg transform='translate(78 88)'%3E%3Ccircle cx='0' cy='-5' r='3.6' fill='%23f9a8d4' fill-opacity='0.6'/%3E%3Ccircle cx='4.8' cy='-1.5' r='3.6' fill='%23f9a8d4' fill-opacity='0.6'/%3E%3Ccircle cx='3' cy='4' r='3.6' fill='%23f9a8d4' fill-opacity='0.6'/%3E%3Ccircle cx='-3' cy='4' r='3.6' fill='%23f9a8d4' fill-opacity='0.6'/%3E%3Ccircle cx='-4.8' cy='-1.5' r='3.6' fill='%23f9a8d4' fill-opacity='0.6'/%3E%3Ccircle cx='0' cy='0' r='2.3' fill='%23facc15' fill-opacity='0.8'/%3E%3C/g%3E%3Cpath d='M140 50 C140 46 145 45 147 48.5 C149 45 154 46 154 50 C154 54.5 147 58 147 58 C147 58 140 54.5 140 50 Z' fill='%23f472b6' fill-opacity='0.36'/%3E%3Ccircle cx='66' cy='22' r='2.2' fill='%23ffffff' fill-opacity='0.92'/%3E%3Ccircle cx='120' cy='146' r='2.2' fill='%23f9a8d4' fill-opacity='0.52'/%3E%3Ccircle cx='54' cy='150' r='1.8' fill='%23eab308' fill-opacity='0.44'/%3E%3Ccircle cx='14' cy='76' r='2' fill='%23fde047' fill-opacity='0.5'/%3E%3C/g%3E%3C/svg%3E"), linear-gradient(180deg, #fffafd 0%, #ffe6f2 54%, #fbcfe8 100%)`,
                          backgroundSize: '168px 168px, auto',
                        }
                      : undefined
                  }
                  aria-hidden="true"
                />

                {/* Custom user background image locked to viewport height (disabled in Kids Mode so only built-in library art displays) */}
                {(() => {
                  if (kidsMode?.enabled) return null;
                  const safeShelfBgImage = sanitizeImageUrl(shelfBgConfig?.customImage);
                  if (!safeShelfBgImage) return null;
                  const fit = shelfBgConfig?.fit ?? 'cover';
                  const blurPx = Math.max(0, Math.min(20, shelfBgConfig?.blur ?? 0));
                  const posX = Math.max(0, Math.min(100, shelfBgConfig?.positionX ?? 50));
                  const posY = Math.max(0, Math.min(100, shelfBgConfig?.positionY ?? 50));
                  const focalPos = `${posX}% ${posY}%`;
                  const blurScale = blurPx > 0 ? `scale(${(1 + blurPx * 0.012).toFixed(3)})` : undefined;

                  return (
                    <>
                      <div className="bookcase-backwall-layer overflow-clip" aria-hidden="true">
                        {fit === 'pattern' ? (
                          <div
                            className="w-full h-full"
                            style={{
                              backgroundImage: `url(${safeShelfBgImage})`,
                              backgroundSize: 'clamp(150px, 48vw, 300px) auto',
                              backgroundRepeat: 'repeat',
                              backgroundPosition: focalPos,
                              filter: blurPx > 0 ? `blur(${blurPx}px)` : undefined,
                            }}
                          />
                        ) : (
                          <div className="sticky top-0 w-full h-[100lvh] max-h-full overflow-hidden">
                            {fit === 'contain' && (
                              <img
                                src={safeShelfBgImage}
                                alt=""
                                decoding="async"
                                className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-55"
                                style={{ objectPosition: focalPos }}
                              />
                            )}
                            <img
                              src={safeShelfBgImage}
                              alt=""
                              decoding="async"
                              className={`relative w-full h-full ${
                                fit === 'contain' ? 'object-contain' : 'object-cover'
                              }`}
                              style={{
                                objectPosition: focalPos,
                                filter: blurPx > 0 ? `blur(${blurPx}px)` : undefined,
                                transform: blurScale,
                              }}
                            />
                          </div>
                        )}
                      </div>
                      <div
                        className="absolute inset-0 z-0 bg-black pointer-events-none transition-opacity duration-300"
                        style={{ opacity: Math.max(0, Math.min(100, shelfBgConfig?.overlayDarkness ?? 65)) / 100 }}
                      />
                    </>
                  );
                })()}

                {/* Atmospheric Theme Overlay (Vines, Starry Moon Sky, Obsidian Vignette) */}
                <ShelfAtmosphereBackwall config={effectiveDecorConfig} isFairy={shelfStyle === 'kids-fairy'} />

                {/* Top Library Shelf Header - Clean & Spacious on Mobile with Scrim Contrast */}
                {(() => {
                  const activeCol =
                    activeCollectionId !== 'all'
                      ? collections.find((c) => c.id === activeCollectionId) || null
                      : null;
                  const isAnyDragging = Boolean(draggedSlotId || touchActiveSlotId);
                  const kidsChromeMap: Partial<
                    Record<
                      ShelfStyle,
                      {
                        bar: string;
                        title: string;
                        btn: string;
                        icon: string;
                        select: string;
                        option: string;
                        count: string;
                        emptyCard: string;
                        emptyTitle: string;
                        emptyDesc: string;
                        emptyBtn: string;
                        addBtn: string;
                      }
                    >
                  > = {
                    'kids-fairy': {
                      bar: 'bg-gradient-to-r from-white/94 via-[#fff0f6]/94 to-[#fef9e7]/94 border-[#eab308] text-[#5c1937]',
                      title: 'text-[#5c1937]',
                      btn: 'bg-white/95 border-[#eab308] hover:bg-[#fff0f6] text-[#5c1937]',
                      icon: 'text-[#d4a017]',
                      select: 'bg-white/95 border-[#eab308] hover:bg-[#fff0f6] text-[#5c1937] focus:border-[#ca8a04]',
                      option: 'bg-[#fffafd] text-[#5c1937]',
                      count: 'text-[#831843]',
                      emptyCard: 'bg-white/94 border-[#eab308]',
                      emptyTitle: 'text-[#5c1937]',
                      emptyDesc: 'text-[#831843]',
                      emptyBtn: 'bg-[#fce7f3] hover:bg-[#f9a8d4]/70 border border-[#eab308] text-[#5c1937]',
                      addBtn: 'bg-gradient-to-r from-[#f472b6] to-[#ec4899] text-white',
                    },
                    'kids-treehouse': {
                      bar: 'bg-gradient-to-r from-[#f59e0b]/95 via-[#16a34a]/92 to-[#15803d]/95 border-[#fde047] text-white',
                      title: 'text-[#fefce8] drop-shadow-[0_1px_2px_rgba(20,83,45,0.75)]',
                      btn: 'bg-[#fef9c3]/95 border-[#f59e0b] hover:bg-white text-[#14532d]',
                      icon: 'text-[#d97706]',
                      select: 'bg-[#fef9c3]/95 border-[#f59e0b] hover:bg-white text-[#14532d] focus:border-[#b45309]',
                      option: 'bg-[#fefce8] text-[#14532d]',
                      count: 'text-[#fef08a] drop-shadow-[0_1px_2px_rgba(20,83,45,0.75)]',
                      emptyCard: 'bg-gradient-to-b from-[#15803d]/95 to-[#166534]/95 border-[#fde047]',
                      emptyTitle: 'text-[#fefce8]',
                      emptyDesc: 'text-[#dcfce7]',
                      emptyBtn: 'bg-[#fde047] hover:bg-[#fef08a] border border-[#f59e0b] text-[#14532d]',
                      addBtn: 'bg-[#fde047] text-[#14532d]',
                    },
                    'kids-arcade': {
                      bar: 'bg-gradient-to-r from-[#f97316]/95 via-[#2563eb]/92 to-[#1d4ed8]/95 border-[#fde047] text-white',
                      title: 'text-white drop-shadow-[0_1px_2px_rgba(23,37,84,0.8)]',
                      btn: 'bg-[#fde047] border-[#fef9c3] hover:bg-[#fef08a] text-[#1e3a8a]',
                      icon: 'text-[#ea580c]',
                      select: 'bg-[#fde047] border-[#fef9c3] hover:bg-[#fef08a] text-[#1e3a8a] focus:border-[#f97316]',
                      option: 'bg-[#eff6ff] text-[#1e3a8a]',
                      count: 'text-[#fef08a] drop-shadow-[0_1px_2px_rgba(23,37,84,0.8)]',
                      emptyCard: 'bg-gradient-to-b from-[#2563eb]/95 to-[#1d4ed8]/95 border-[#fde047]',
                      emptyTitle: 'text-white',
                      emptyDesc: 'text-[#dbeafe]',
                      emptyBtn: 'bg-[#fb923c] hover:bg-[#fdba74] border border-[#fef08a] text-[#1e3a8a]',
                      addBtn: 'bg-[#fde047] text-[#1e3a8a]',
                    },
                    'kids-galaxy': {
                      bar: 'bg-gradient-to-r from-[#7c3aed]/95 via-[#4f46e5]/92 to-[#0284c7]/95 border-[#22d3ee] text-white',
                      title: 'text-white drop-shadow-[0_1px_2px_rgba(30,27,75,0.85)]',
                      btn: 'bg-[#22d3ee] border-[#fef08a] hover:bg-[#67e8f9] text-[#1e1b4b]',
                      icon: 'text-[#6d28d9]',
                      select: 'bg-[#22d3ee] border-[#fef08a] hover:bg-[#67e8f9] text-[#1e1b4b] focus:border-[#fde047]',
                      option: 'bg-[#eef2ff] text-[#1e1b4b]',
                      count: 'text-[#fef08a] drop-shadow-[0_1px_2px_rgba(30,27,75,0.85)]',
                      emptyCard: 'bg-gradient-to-b from-[#4f46e5]/95 to-[#1d4ed8]/95 border-[#22d3ee]',
                      emptyTitle: 'text-white',
                      emptyDesc: 'text-[#e0f2fe]',
                      emptyBtn: 'bg-[#22d3ee] hover:bg-[#67e8f9] border border-[#fef08a] text-[#1e1b4b]',
                      addBtn: 'bg-[#fde047] text-[#1e1b4b]',
                    },
                  };
                  const activeKidsChrome = kidsChromeMap[shelfStyle] || null;
                  return (
                    <div
                      className={`relative z-10 py-1.5 flex items-center justify-between gap-2 backdrop-blur-xs rounded-xl text-xs shadow-sm border ${
                        activeKidsChrome
                          ? activeKidsChrome.bar
                          : 'border-white/20 bg-black/50 text-white'
                      } ${
                        shelfStyle === 'kawaii-bat' ||
                        shelfStyle === 'fantasy-gold' ||
                        shelfStyle === 'dark-gothic' ||
                        activeKidsChrome
                          ? 'mx-1 sm:mx-2 px-3 sm:px-4'
                          : 'px-2.5 sm:px-3'
                      }`}
                    >
                      <span
                        className={`font-bold flex items-center gap-2 min-w-0 ${
                          activeKidsChrome
                            ? activeKidsChrome.title
                            : 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]'
                        }`}
                      >
                        <span>{activeCol ? activeCol.emoji : '📚'}</span>
                        <span className="truncate uppercase">
                          {isAnyDragging
                            ? 'Suelta en otro estante o saga'
                            : activeCol
                            ? activeCol.name
                            : 'MI ESTANTERÍA'}
                        </span>
                        {markedForDeleteIds.length > 0 && (
                          <span className="text-[10px] bg-rose-600 text-white px-2 py-0.5 rounded-full font-bold animate-pulse shrink-0">
                            {markedForDeleteIds.length} marcado{markedForDeleteIds.length === 1 ? '' : 's'}
                          </span>
                        )}
                      </span>

                      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                        {activeCol && onToggleBookCollection && (
                          <button
                            type="button"
                            onClick={() => setIsSagaPickerOpen(true)}
                            className={`h-8 px-2.5 rounded-lg font-bold text-[11px] flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 hover:opacity-90 transition ${
                              activeKidsChrome
                                ? activeKidsChrome.addBtn
                                : 'bg-[var(--accent-purple)] text-black'
                            }`}
                            title={`Añadir o quitar libros de ${activeCol.name}`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Libros</span>
                          </button>
                        )}
                        {kidsMode?.enabled ? (
                          <span
                            title="En Modo Niños todos los libros muestran su portada ilustrativa"
                            className={`h-8 px-2 rounded-lg border text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 ${
                              activeKidsChrome
                                ? activeKidsChrome.btn
                                : 'bg-black/55 border-white/25 text-white'
                            }`}
                          >
                            <LayoutGrid
                              className={`w-3 h-3 ${
                                activeKidsChrome ? activeKidsChrome.icon : 'text-[var(--accent-pink)]'
                              }`}
                            />
                            <span>Portadas</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              if (isBoundSpineOnlyStyle) {
                                handleSetViewMode(
                                  effectiveViewMode === 'mixed'
                                    ? 'spines'
                                    : effectiveViewMode === 'spines'
                                    ? 'stacks'
                                    : 'mixed'
                                );
                              } else {
                                handleSetViewMode(
                                  effectiveViewMode === 'mixed'
                                    ? 'covers'
                                    : effectiveViewMode === 'covers'
                                    ? 'spines'
                                    : effectiveViewMode === 'spines'
                                    ? 'stacks'
                                    : 'mixed'
                                );
                              }
                            }}
                            title={
                              isBoundSpineOnlyStyle
                                ? 'Cambiar organización de libros (Mixto: Lomo + Acostado / Lomos / Acostados)'
                                : 'Cambiar organización de libros (Mixto: Lomo + Acostado / Portadas / Lomos / Acostados)'
                            }
                            className={`h-8 px-2 rounded-lg border text-[11px] font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 transition ${
                              activeKidsChrome
                                ? activeKidsChrome.btn
                                : 'bg-black/55 border-white/25 hover:border-white text-white'
                            }`}
                          >
                            <RotateCw
                              className={`w-3 h-3 ${
                                activeKidsChrome ? activeKidsChrome.icon : 'text-[var(--accent-pink)]'
                              }`}
                            />
                            <span>
                              {effectiveViewMode === 'mixed'
                                ? 'Mixto'
                                : effectiveViewMode === 'covers'
                                ? 'Portadas'
                                : effectiveViewMode === 'spines'
                                ? 'Lomos'
                                : 'Acostados'}
                            </span>
                          </button>
                        )}
                        <select
                          value={shelfStyle}
                          onChange={(e) => handleSetShelfStyle(e.target.value as ShelfStyle)}
                          aria-label="Cambiar acabado de estantería"
                          title={
                            kidsMode?.enabled
                              ? 'Cambiar biblioteca del Modo Niños'
                              : 'Cambiar estilo de mueble de estantería'
                          }
                          className={`h-8 max-w-[138px] sm:max-w-none px-2 rounded-lg border text-[11px] font-semibold focus:outline-none cursor-pointer truncate ${
                            activeKidsChrome
                              ? activeKidsChrome.select
                              : 'bg-black/55 border-white/25 hover:border-white text-white focus:border-white'
                          }`}
                        >
                          {kidsMode?.enabled ? (
                            <optgroup label="Bibliotecas del Modo Niños">
                              <option value="kids-fairy" className={activeKidsChrome ? activeKidsChrome.option : 'bg-[#fffafd] text-[#5c1937]'}>🧚‍♀️ Jardín de Hadas</option>
                              <option value="kids-treehouse" className={activeKidsChrome ? activeKidsChrome.option : 'bg-[#fefce8] text-[#14532d]'}>🌲 Casa del Árbol</option>
                              <option value="kids-arcade" className={activeKidsChrome ? activeKidsChrome.option : 'bg-[#eff6ff] text-[#1e3a8a]'}>⚡ Estudio Cómic</option>
                              <option value="kids-galaxy" className={activeKidsChrome ? activeKidsChrome.option : 'bg-[#eef2ff] text-[#1e1b4b]'}>🚀 Estación Galaxia</option>
                            </optgroup>
                          ) : (
                            <>
                              <option value="kawaii-bat" className="bg-[#1a1726] text-white">🦇 Murci-Gato</option>
                              <option value="fantasy-gold" className="bg-[#1a1726] text-white">✨ Fantasía Dorado</option>
                              <option value="dark-gothic" className="bg-[#1a1726] text-white">🥀 Dark Gótico</option>
                              <option value="wood-oak" className="bg-[#1a1726] text-white">🪵 Roble Natural</option>
                              <option value="digital-neon" className="bg-[#1a1726] text-white">⚡ Cristal Neón</option>
                            </>
                          )}
                        </select>
                        <span
                          className={`hidden sm:inline text-[11px] font-mono font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                            activeKidsChrome ? activeKidsChrome.count : 'text-white'
                          }`}
                        >
                          {sortedBooks.length} {sortedBooks.length === 1 ? 'TOMO' : 'TOMOS'}
                        </span>
                      </div>
                    </div>
                  );
                })()}

              {/* Empty Saga / Filter Showcase directly inside the Bookcase */}
              {sortedBooks.length === 0 ? (() => {
                const activeCol =
                  activeCollectionId !== 'all'
                    ? collections.find((c) => c.id === activeCollectionId) || null
                    : null;
                const emptyChromeMap: Partial<
                  Record<ShelfStyle, { card: string; title: string; desc: string; btn: string; addBtn: string }>
                > = {
                  'kids-fairy': {
                    card: 'bg-white/94 border-[#eab308]',
                    title: 'text-[#5c1937]',
                    desc: 'text-[#831843]',
                    btn: 'bg-[#fce7f3] hover:bg-[#f9a8d4]/70 border border-[#eab308] text-[#5c1937]',
                    addBtn: 'bg-gradient-to-r from-[#f472b6] to-[#ec4899] text-white',
                  },
                  'kids-treehouse': {
                    card: 'bg-gradient-to-b from-[#15803d]/95 to-[#166534]/95 border-[#fde047]',
                    title: 'text-[#fefce8]',
                    desc: 'text-[#dcfce7]',
                    btn: 'bg-[#fde047] hover:bg-[#fef08a] border border-[#f59e0b] text-[#14532d]',
                    addBtn: 'bg-[#fde047] text-[#14532d]',
                  },
                  'kids-arcade': {
                    card: 'bg-gradient-to-b from-[#2563eb]/95 to-[#1d4ed8]/95 border-[#fde047]',
                    title: 'text-white',
                    desc: 'text-[#dbeafe]',
                    btn: 'bg-[#fb923c] hover:bg-[#fdba74] border border-[#fef08a] text-[#1e3a8a]',
                    addBtn: 'bg-[#fde047] text-[#1e3a8a]',
                  },
                  'kids-galaxy': {
                    card: 'bg-gradient-to-b from-[#4f46e5]/95 to-[#1d4ed8]/95 border-[#22d3ee]',
                    title: 'text-white',
                    desc: 'text-[#e0f2fe]',
                    btn: 'bg-[#22d3ee] hover:bg-[#67e8f9] border border-[#fef08a] text-[#1e1b4b]',
                    addBtn: 'bg-[#fde047] text-[#1e1b4b]',
                  },
                };
                const emptyKidsChrome = emptyChromeMap[shelfStyle] || null;
                return (
                  <div className="space-y-4 sm:space-y-5 relative z-10 mt-2">
                    {[0, 1].map((emptyShelfIdx) => (
                      <div key={`empty-shelf-${emptyShelfIdx}`} className="conventional-shelf-row">
                        <div className="bookcase-books-layer">
                          <div className="min-h-[168px] sm:min-h-[184px] flex items-end justify-center gap-4 px-3 sm:px-6 pt-3 pb-0">
                            {emptyShelfIdx === 0 ? (
                              <div
                                className={`flex flex-col items-center justify-center text-center gap-2.5 backdrop-blur-sm border-2 rounded-2xl px-4 py-4 mb-2 max-w-md shadow-xl ${
                                  emptyKidsChrome
                                    ? emptyKidsChrome.card
                                    : 'bg-black/55 border-white/20'
                                }`}
                              >
                                <span className="text-3xl leading-none">
                                  {activeCol ? activeCol.emoji : '🔍'}
                                </span>
                                <p
                                  className={`text-xs sm:text-sm font-bold ${
                                    emptyKidsChrome ? emptyKidsChrome.title : 'text-white'
                                  }`}
                                >
                                  {activeCol
                                    ? `Estantería "${activeCol.name}" lista`
                                    : 'Sin tomos en este filtro'}
                                </p>
                                <p
                                  className={`text-[11px] leading-relaxed ${
                                    emptyKidsChrome ? emptyKidsChrome.desc : 'text-white/80'
                                  }`}
                                >
                                  {activeCol
                                    ? 'Este estante de saga aún no tiene libros. Añade tus favoritos desde la biblioteca o arrastra libros sobre la pestaña de esta saga.'
                                    : 'Prueba con otro filtro o limpia la búsqueda para volver a ver toda tu biblioteca.'}
                                </p>
                                <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5">
                                  {activeCol && onToggleBookCollection && (
                                    <button
                                      type="button"
                                      onClick={() => setIsSagaPickerOpen(true)}
                                      className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md hover:opacity-90 transition cursor-pointer ${
                                        emptyKidsChrome
                                          ? emptyKidsChrome.addBtn
                                          : 'bg-[var(--accent-pink)] text-black'
                                      }`}
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                      <span>Añadir libros a {activeCol.name}</span>
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveCollectionId('all');
                                      setActiveCategory('all');
                                      setSearchQuery('');
                                    }}
                                    className={`px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                                      emptyKidsChrome
                                        ? emptyKidsChrome.btn
                                        : 'bg-white/10 hover:bg-white/20 text-white'
                                    }`}
                                  >
                                    Ver toda la biblioteca
                                  </button>
                                </div>
                              </div>
                            ) : (
                              hasDecorOnShelves &&
                              activeDecorProps.slice(0, 3).map((propId, dIdx) => (
                                <ShelfDecoration
                                  key={`empty-decor-${dIdx}`}
                                  type={propId}
                                  compact={effectiveViewMode !== 'covers'}
                                />
                              ))
                            )}
                          </div>
                        </div>

                        <div className="bookcase-plank-wrap" aria-hidden="true">
                          <div className="bookcase-plank-top" />
                          <div className="bookcase-plank-front">
                            <span className="bookcase-plank-pin" />
                            <ShelfFrontCenterInlay style={shelfStyle} />
                            <span className="bookcase-plank-pin" />
                          </div>
                          <div className="bookcase-plank-brackets relative">
                            <div className="bookcase-plank-shadow" />
                            {christmasMode && <ShelfPlankLights />}
                            <div className="bookcase-bracket-left" />
                            <div className="bookcase-bracket-right" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })() : (
              /* Shelves rows */
              <div
                onContextMenu={(e) => {
                  if (isTouchDragging.current) e.preventDefault();
                }}
                className="space-y-4 sm:space-y-5 relative z-10 mt-2"
              >
                {shelfRows.map((rowSlots, shelfIndex) => {
                  const isRowDropTarget =
                    (dragOverShelfRow === shelfIndex || touchOverShelfRow === shelfIndex) &&
                    Boolean(draggedSlotId || touchActiveSlotId);
                  return (
              <div
                key={shelfIndex}
                data-shelf-drop-row={shelfIndex}
                onDragOver={(e) => handleShelfRowDragOver(e, shelfIndex)}
                onDragLeave={(e) => handleShelfRowDragLeave(e, shelfIndex)}
                onDrop={(e) => handleShelfRowDrop(e, shelfIndex)}
                className={`conventional-shelf-row transition-colors ${
                  isRowDropTarget
                    ? 'ring-2 ring-[var(--accent-pink)]/80 bg-[var(--accent-pink)]/10 rounded-xl'
                    : ''
                }`}
              >
                <div className="bookcase-books-layer">
                {/* MODE 0: MIXED FREE VIEW (Lomos de pie, pilas de libros acostados, portadas y decoraciones juntos en cada balda) */}
                {effectiveViewMode === 'mixed' && (() => {
                  type MixedSegment =
                    | { kind: 'pile'; key: string; books: Book[] }
                    | { kind: 'book'; slot: Extract<ShelfSlotItem, { kind: 'book' }>; pose: 'spine' | 'cover' }
                    | { kind: 'slot'; slot: Exclude<ShelfSlotItem, { kind: 'book' }> };

                  const segments: MixedSegment[] = [];
                  let currentPile: Book[] = [];

                  const flushPile = (suffix: string | number) => {
                    if (currentPile.length > 0) {
                      segments.push({ kind: 'pile', key: `mix-pile-${shelfIndex}-${suffix}`, books: currentPile });
                      currentPile = [];
                    }
                  };

                  rowSlots.forEach((slot, idx) => {
                    if (slot.kind === 'book') {
                      const pose = bookPoseMap.get(slot.book.id) || 'spine';
                      if (pose === 'flat') {
                        currentPile.push(slot.book);
                        if (currentPile.length === 4) {
                          flushPile(idx);
                        }
                      } else {
                        flushPile(idx);
                        segments.push({ kind: 'book', slot, pose });
                      }
                    } else {
                      flushPile(idx);
                      segments.push({ kind: 'slot', slot });
                    }
                  });
                  flushPile('end');

                  return (
                    <div className="flex items-end justify-center gap-1.5 sm:gap-2.5 px-1 sm:px-3 pt-2 pb-0 overflow-visible min-h-[172px] sm:min-h-[188px]">
                      {segments.map((seg, segIdx) => {
                        if (seg.kind === 'slot') {
                          const slot = seg.slot;
                          const isTouchingCurrent = touchActiveSlotId === slot.slotId;
                          const isDraggingCurrent = draggedSlotId === slot.slotId || isTouchingCurrent;
                          const isDropTarget = (dragOverSlotId === slot.slotId || touchOverSlotId === slot.slotId) && !isDraggingCurrent;
                          const isDecorSelected = selectedDecorSlotId === slot.slotId;

                          return (
                            <div
                              key={slot.slotId}
                              data-slot-id={slot.slotId}
                              draggable={true}
                              onDragStart={(e) => {
                                setSelectedDecorSlotId(null);
                                handleSlotDragStart(e, slot.slotId);
                              }}
                              onDragOver={(e) => handleSlotDragOver(e, slot.slotId)}
                              onDragLeave={(e) => handleSlotDragLeave(e, slot.slotId)}
                              onDrop={(e) => handleSlotDrop(e, slot.slotId)}
                              onDragEnd={handleSlotDragEnd}
                              onMouseDown={() => handlePressStart(slot.slotId, 'decor')}
                              onMouseUp={handlePressEnd}
                              onMouseLeave={handlePressEnd}
                              onTouchStart={(e) => handleSlotTouchStart(slot.slotId, e, undefined, 'decor')}
                              onTouchMove={(e) => handleSlotTouchMove(slot.slotId, e)}
                              onTouchEnd={handleSlotTouchEnd}
                              onTouchCancel={handleSlotTouchCancel}
                              style={{
                                touchAction: 'pan-y',
                                zIndex: isTouchingCurrent ? 60 : isDecorSelected ? 35 : undefined,
                                pointerEvents: isTouchingCurrent ? 'none' : 'auto',
                              }}
                              className={`group relative self-end mb-0 shrink-0 cursor-grab active:cursor-grabbing flex items-end justify-center transition-all duration-200 select-none ${
                                slot.kind === 'bookend'
                                  ? 'w-[54px] sm:w-[70px] h-[92px] sm:h-[120px]'
                                  : 'w-[54px] sm:w-[68px] h-[86px] sm:h-[108px]'
                              } ${
                                isTouchingCurrent
                                  ? 'scale-105 shadow-[0_20px_45px_rgba(255,121,198,0.7)] ring-2 ring-[var(--accent-pink)] transition-none rounded-lg'
                                  : ''
                              } ${
                                isDecorSelected
                                  ? 'ring-2 ring-rose-400 bg-rose-500/10 rounded-lg scale-[1.03]'
                                  : ''
                              } ${
                                draggedSlotId === slot.slotId ? 'opacity-40 scale-95' : ''
                              } ${
                                isDropTarget
                                  ? 'ring-4 ring-[var(--accent-pink)] scale-105 shadow-[0_0_20px_rgba(255,121,198,0.8)] z-30 rounded-lg'
                                  : ''
                              }`}
                            >
                              {onUpdateShelfDecorConfig && !isTouchingCurrent && (
                                <button
                                  type="button"
                                  onMouseDown={(e) => e.stopPropagation()}
                                  onTouchStart={(e) => e.stopPropagation()}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleRemoveSingleDecorSlot(slot.slotId);
                                  }}
                                  className={`absolute -top-2 -right-1.5 z-50 w-5 h-5 rounded-full text-white border flex items-center justify-center shadow-lg transition active:scale-90 cursor-pointer ${
                                    isDecorSelected
                                      ? 'opacity-100 bg-rose-600 border-white'
                                      : 'opacity-0 group-hover:opacity-100 focus:opacity-100 bg-black/85 hover:bg-rose-600 border-white/40'
                                  }`}
                                  title={slot.kind === 'decor' ? 'Quitar esta decoración' : 'Quitar sujetalibros'}
                                  aria-label={slot.kind === 'decor' ? 'Quitar esta decoración' : 'Quitar sujetalibros'}
                                >
                                  <X className="w-3 h-3 stroke-[2.75]" />
                                </button>
                              )}
                              {isDropTarget && (
                                <div className="absolute inset-0 z-40 bg-[var(--accent-pink)]/20 rounded-lg flex items-center justify-center pointer-events-none border border-[var(--accent-pink)]">
                                  <span className="text-[8px] font-bold text-white bg-black/90 px-1 py-0.5 rounded shadow">
                                    ✨
                                  </span>
                                </div>
                              )}
                              {slot.kind === 'decor' ? (
                                <ShelfDecoration
                                  type={slot.propId}
                                  compact
                                  inSlot
                                  onBeforeClick={() => !suppressClickRef.current && !isTouchDragging.current}
                                />
                              ) : (
                                <ShelfBookend
                                  id={slot.bookendId}
                                  side={slot.side}
                                  compact
                                  inSlot
                                  onBeforeClick={() => !suppressClickRef.current && !isTouchDragging.current}
                                />
                              )}
                            </div>
                          );
                        }

                        if (seg.kind === 'pile') {
                          return (
                            <div
                              key={seg.key}
                              className="flex-1 min-w-[112px] max-w-[175px] sm:max-w-[215px] flex flex-col-reverse gap-[2px] items-stretch justify-start self-end"
                            >
                              {seg.books.map((book, stackIdx) => {
                                const slotId = `book:${book.id}`;
                                const isMarked = isBookMarked(book.id);
                                const isTouchingCurrent = touchActiveSlotId === slotId;
                                const isDraggingCurrent = draggedSlotId === slotId || isTouchingCurrent;
                                const isDropTarget = (dragOverSlotId === slotId || touchOverSlotId === slotId) && !isDraggingCurrent;
                                const stackOffsetPx = stackIdx === 1 ? 2 : stackIdx === 2 ? -2 : stackIdx === 3 ? 1 : 0;
                                const bookVisual = getShelfBookVisual(book.id, stackIdx + segIdx);

                                return (
                                  <div
                                    key={book.id}
                                    data-slot-id={slotId}
                                    data-book-id={book.id}
                                    draggable={true}
                                    onDragStart={(e) => handleSlotDragStart(e, slotId)}
                                    onDragOver={(e) => handleSlotDragOver(e, slotId)}
                                    onDragLeave={(e) => handleSlotDragLeave(e, slotId)}
                                    onDrop={(e) => handleSlotDrop(e, slotId)}
                                    onDragEnd={handleSlotDragEnd}
                                    onTouchStart={(e) => handleSlotTouchStart(slotId, e, book.id)}
                                    onTouchMove={(e) => handleSlotTouchMove(slotId, e)}
                                    onTouchEnd={handleSlotTouchEnd}
                                    onTouchCancel={handleSlotTouchCancel}
                                    onMouseDown={() => handlePressStart(book.id)}
                                    onMouseUp={handlePressEnd}
                                    onMouseLeave={handlePressEnd}
                                    onClick={() => {
                                      if (suppressClickRef.current) return;
                                      if (markedForDeleteIds.length > 0) {
                                        toggleMarkForDelete(book.id);
                                      } else if (!isTouchDragging.current) {
                                        onOpenBook(book);
                                      }
                                    }}
                                    style={{
                                      background: bookVisual.flatBackground,
                                      borderColor: bookVisual.spineEdgeBorder,
                                      touchAction: 'pan-y',
                                      transform: stackOffsetPx !== 0 ? `translateX(${stackOffsetPx}px)` : undefined,
                                      zIndex: isTouchingCurrent ? 60 : stackIdx + 1,
                                      pointerEvents: isTouchingCurrent ? 'none' : 'auto'
                                    }}
                                    className={`relative group cursor-grab active:cursor-grabbing px-5 py-1.5 sm:px-6 sm:py-2 rounded-[5px] border border-b-2 min-h-[32px] sm:min-h-[36px] transition-all duration-200 flex items-center justify-between gap-1.5 shadow-[0_3px_8px_rgba(0,0,0,0.75)] select-none ${
                                      isTouchingCurrent
                                        ? 'scale-105 shadow-[0_14px_30px_rgba(255,121,198,0.7)] ring-2 ring-[var(--accent-pink)] transition-none'
                                        : ''
                                    } ${
                                      draggedSlotId === slotId ? 'opacity-40 scale-95' : ''
                                    } ${
                                      isDropTarget ? 'ring-2 ring-[var(--accent-pink)] scale-[1.03] shadow-[0_0_16px_rgba(255,121,198,0.8)] z-30' : ''
                                    } ${
                                      isMarked
                                        ? 'ring-2 ring-rose-500 scale-[1.02] shadow-[0_0_16px_rgba(244,63,94,0.75)] z-20'
                                        : 'hover:-translate-y-0.5'
                                    }`}
                                    title={`${book.title} — ${book.author} (Mantén presionado para cambiar posición / opciones, o desliza para mover)`}
                                  >
                                    {bookVisual.renderFlatOverlay()}

                                    {!isTouchingCurrent && (
                                      <button
                                        type="button"
                                        onMouseDown={(e) => e.stopPropagation()}
                                        onTouchStart={(e) => e.stopPropagation()}
                                        onClick={(e) => handleCycleBookOrientation(book.id, 'flat', e)}
                                        className="opacity-0 group-hover:opacity-100 focus:opacity-100 absolute -top-2 -right-1.5 z-50 w-5 h-5 rounded-full bg-black/90 hover:bg-[var(--accent-pink)] text-white hover:text-black border border-white/35 flex items-center justify-center shadow transition cursor-pointer"
                                        title={isBoundSpineOnlyStyle ? 'Poner este libro de pie (lomo)' : 'Cambiar a Portada / Lomo'}
                                        aria-label="Cambiar orientación del libro"
                                      >
                                        <RotateCw className="w-2.5 h-2.5" />
                                      </button>
                                    )}

                                    {isDropTarget && (
                                      <div className="absolute inset-0 z-40 bg-[var(--accent-pink)]/25 rounded-md flex items-center justify-center pointer-events-none border border-[var(--accent-pink)]">
                                        <span className="text-[9px] font-bold text-white bg-black/90 px-1.5 py-0.5 rounded-full shadow">
                                          ✨
                                        </span>
                                      </div>
                                    )}

                                    {isMarked && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          onDeleteBook(book.id, e);
                                          setMarkedForDeleteIds((prev) => prev.filter((id) => id !== book.id));
                                        }}
                                        className="absolute -top-2 -left-1.5 z-50 w-5 h-5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] flex items-center justify-center shadow border border-white cursor-pointer active:scale-90 animate-popIn"
                                        title="Eliminar de la estantería ahora"
                                      >
                                        ✕
                                      </button>
                                    )}

                                    <div className="relative z-10 flex items-center gap-1.5 overflow-hidden min-w-0">
                                      {bookVisual.renderOrnament('w-3.5 h-3.5 shrink-0')}
                                      <h4
                                        className={`text-[10px] sm:text-[11px] truncate leading-tight ${
                                          bookVisual.isCuteFont
                                            ? 'font-cute font-bold tracking-wide'
                                            : 'font-serif font-semibold tracking-wide'
                                        }`}
                                        style={{ color: bookVisual.titleColor, textShadow: bookVisual.titleShadow }}
                                      >
                                        {book.title}
                                      </h4>
                                    </div>
                                    <span
                                      className="relative z-10 text-[9px] font-mono font-bold shrink-0"
                                      style={{ color: bookVisual.percentColor, textShadow: bookVisual.titleShadow }}
                                    >
                                      {book.progressPercent || 0}%
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          );
                        }

                        // Standing book ('spine' or 'cover') inside mixed mode
                        const slot = seg.slot;
                        const book = slot.book;
                        const pose = seg.pose;
                        const percent = book.progressPercent || 0;
                        const isMarked = isBookMarked(book.id);
                        const isTouchingCurrent = touchActiveSlotId === slot.slotId;
                        const isDraggingCurrent = draggedSlotId === slot.slotId || isTouchingCurrent;
                        const isDropTarget = (dragOverSlotId === slot.slotId || touchOverSlotId === slot.slotId) && !isDraggingCurrent;

                        if (pose === 'cover') {
                          const coverVisual = getShelfBookVisual(book.id, segIdx);
                          return (
                            <div
                              key={book.id}
                              data-slot-id={slot.slotId}
                              data-book-id={book.id}
                              draggable={true}
                              onDragStart={(e) => handleSlotDragStart(e, slot.slotId)}
                              onDragOver={(e) => handleSlotDragOver(e, slot.slotId)}
                              onDragLeave={(e) => handleSlotDragLeave(e, slot.slotId)}
                              onDrop={(e) => handleSlotDrop(e, slot.slotId)}
                              onDragEnd={handleSlotDragEnd}
                              onTouchStart={(e) => handleSlotTouchStart(slot.slotId, e, book.id)}
                              onTouchMove={(e) => handleSlotTouchMove(slot.slotId, e)}
                              onTouchEnd={handleSlotTouchEnd}
                              onTouchCancel={handleSlotTouchCancel}
                              onMouseDown={() => handlePressStart(book.id)}
                              onMouseUp={handlePressEnd}
                              onMouseLeave={handlePressEnd}
                              onClick={() => {
                                if (suppressClickRef.current) return;
                                if (markedForDeleteIds.length > 0) {
                                  toggleMarkForDelete(book.id);
                                } else if (!isTouchDragging.current) {
                                  onOpenBook(book);
                                }
                              }}
                              style={{
                                touchAction: 'pan-y',
                                zIndex: isTouchingCurrent ? 60 : undefined,
                                pointerEvents: isTouchingCurrent ? 'none' : 'auto'
                              }}
                              className={`group shrink-0 w-[64px] sm:w-[86px] md:w-[94px] cursor-grab active:cursor-grabbing flex flex-col items-center transition-all duration-200 relative select-none self-end ${
                                isTouchingCurrent
                                  ? 'scale-105 shadow-[0_20px_45px_rgba(255,121,198,0.7)] ring-2 ring-[var(--accent-pink)] transition-none rounded-xl'
                                  : ''
                              } ${draggedSlotId === slot.slotId ? 'opacity-40 scale-95' : ''} ${
                                isDropTarget ? 'ring-4 ring-[var(--accent-pink)] scale-105 shadow-[0_0_25px_rgba(255,121,198,0.8)] z-30 rounded-xl' : ''
                              } ${
                                isMarked ? 'ring-4 ring-rose-500 rounded-xl scale-[1.03] shadow-[0_0_25px_rgba(244,63,94,0.6)] z-20' : 'hover:-translate-y-1.5'
                              }`}
                              title={`${book.title} — ${book.author} (Mantén presionado para cambiar a lomo / acostar, o desliza)`}
                            >
                              {!isTouchingCurrent && (
                                <button
                                  type="button"
                                  onMouseDown={(e) => e.stopPropagation()}
                                  onTouchStart={(e) => e.stopPropagation()}
                                  onClick={(e) => handleCycleBookOrientation(book.id, 'cover', e)}
                                  className="opacity-0 group-hover:opacity-100 focus:opacity-100 absolute -top-2 -right-1.5 z-50 w-5 h-5 rounded-full bg-black/90 hover:bg-[var(--accent-pink)] text-white hover:text-black border border-white/35 flex items-center justify-center shadow transition cursor-pointer"
                                  title="Cambiar a Lomo / Acostado"
                                  aria-label="Cambiar orientación del libro"
                                >
                                  <RotateCw className="w-2.5 h-2.5" />
                                </button>
                              )}
                              <div
                                className="relative w-full aspect-[2/3] rounded-r-md rounded-l-sm shadow-[0_4px_10px_rgba(0,0,0,0.85)] overflow-hidden border group-hover:border-[var(--accent-pink)]/65 flex flex-col justify-between p-1.5 pl-2.5 text-left book-cover-shadow"
                                style={{ borderColor: coverVisual.spineEdgeBorder }}
                              >
                                <div
                                  className="absolute inset-0 opacity-95"
                                  style={{ background: coverVisual.coverBackground }}
                                />
                                {coverVisual.renderCoverOverlay()}
                                <div className="relative z-10 flex items-center justify-between gap-0.5">
                                  <button
                                    onClick={(e) => onToggleFavorite(book.id, e)}
                                    className={`p-0.5 rounded-full border transition ${
                                      coverVisual.isLightSurface
                                        ? 'bg-white/65 border-white/80 hover:bg-white/90'
                                        : 'bg-black/45 hover:bg-black/65'
                                    }`}
                                    style={{
                                      color: coverVisual.chipIconColor,
                                      ...(!coverVisual.isLightSurface
                                        ? { borderColor: coverVisual.spineEdgeBorder }
                                        : {}),
                                    }}
                                    title={book.favorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
                                  >
                                    <Heart
                                      className={`w-2.5 h-2.5 ${
                                        book.favorite ? 'fill-rose-500 text-rose-500' : ''
                                      }`}
                                    />
                                  </button>
                                  <span
                                    className={`text-[7px] font-mono font-bold uppercase px-1 rounded border ${
                                      coverVisual.isLightSurface
                                        ? 'bg-white/65 border-white/80'
                                        : 'bg-black/45'
                                    }`}
                                    style={{
                                      color: coverVisual.titleColor,
                                      ...(!coverVisual.isLightSurface
                                        ? { borderColor: coverVisual.spineEdgeBorder }
                                        : {}),
                                    }}
                                  >
                                    {book.type === 'epub' ? 'EPUB' : book.type === 'pdf' ? 'PDF' : 'NEKO'}
                                  </span>
                                </div>
                                <div className="relative z-10 flex flex-col items-center text-center my-auto py-0.5 px-0.5">
                                  <span
                                    className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full border flex items-center justify-center shadow-inner mb-1 ${
                                      coverVisual.isLightSurface
                                        ? 'bg-white/55 border-white/75'
                                        : 'bg-black/30'
                                    }`}
                                    style={
                                      !coverVisual.isLightSurface
                                        ? { borderColor: coverVisual.spineEdgeBorder }
                                        : undefined
                                    }
                                  >
                                    {coverVisual.renderOrnament('w-3.5 h-3.5 sm:w-4 sm:h-4')}
                                  </span>
                                  <h4
                                    className={`${
                                      coverVisual.isCuteFont
                                        ? 'font-cute font-bold'
                                        : 'font-serif font-semibold tracking-wide'
                                    } text-[8px] sm:text-[9.5px] line-clamp-2 leading-tight`}
                                    style={{
                                      color: coverVisual.titleColor,
                                      textShadow: coverVisual.titleShadow,
                                    }}
                                  >
                                    {book.title}
                                  </h4>
                                </div>
                                <div className="relative z-10">
                                  <div
                                    className="text-[7px] font-mono font-bold mb-0.5 leading-none"
                                    style={{
                                      color: coverVisual.percentColor,
                                      textShadow: coverVisual.titleShadow,
                                    }}
                                  >
                                    {percent}%
                                  </div>
                                  <div
                                    className={`w-full h-[3px] rounded-full overflow-hidden border ${
                                      coverVisual.isLightSurface
                                        ? 'bg-black/20 border-white/40'
                                        : 'bg-black/45 border-white/20'
                                    }`}
                                  >
                                    <div
                                      className="h-full rounded-full"
                                      style={{
                                        width: `${percent}%`,
                                        backgroundColor: coverVisual.accentColor,
                                      }}
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        }

                        // Standing spine in mixed mode
                        const spineWidth = viewportWidth < 420 ? '36px' : '38px';
                        const spineHeight = viewportWidth < 640 ? '164px' : '175px';
                        const bookVisual = getShelfBookVisual(book.id, segIdx);

                        return (
                          <div
                            key={book.id}
                            data-slot-id={slot.slotId}
                            data-book-id={book.id}
                            draggable={true}
                            onDragStart={(e) => handleSlotDragStart(e, slot.slotId)}
                            onDragOver={(e) => handleSlotDragOver(e, slot.slotId)}
                            onDragLeave={(e) => handleSlotDragLeave(e, slot.slotId)}
                            onDrop={(e) => handleSlotDrop(e, slot.slotId)}
                            onDragEnd={handleSlotDragEnd}
                            onTouchStart={(e) => handleSlotTouchStart(slot.slotId, e, book.id)}
                            onTouchMove={(e) => handleSlotTouchMove(slot.slotId, e)}
                            onTouchEnd={handleSlotTouchEnd}
                            onTouchCancel={handleSlotTouchCancel}
                            onMouseDown={() => handlePressStart(book.id)}
                            onMouseUp={handlePressEnd}
                            onMouseLeave={handlePressEnd}
                            onClick={() => {
                              if (suppressClickRef.current) return;
                              if (markedForDeleteIds.length > 0) {
                                toggleMarkForDelete(book.id);
                              } else if (!isTouchDragging.current) {
                                onOpenBook(book);
                              }
                            }}
                            style={{
                              background: bookVisual.spineBackground,
                              borderColor: bookVisual.spineEdgeBorder,
                              width: spineWidth,
                              height: spineHeight,
                              boxShadow: '4px 2px 12px rgba(0,0,0,0.72)',
                              touchAction: 'pan-y',
                              zIndex: isTouchingCurrent ? 60 : undefined,
                              pointerEvents: isTouchingCurrent ? 'none' : 'auto'
                            }}
                            className={`relative group cursor-grab active:cursor-grabbing flex flex-col justify-between px-1 py-1.5 rounded-t-[5px] transition-all duration-200 border-x border-t select-none self-end ${
                              isTouchingCurrent
                                ? 'scale-105 shadow-[0_20px_45px_rgba(255,121,198,0.7)] ring-2 ring-[var(--accent-pink)] transition-none'
                                : ''
                            } ${draggedSlotId === slot.slotId ? 'opacity-40 scale-95' : ''} ${
                              isDropTarget ? 'ring-4 ring-[var(--accent-pink)] scale-105 shadow-[0_0_20px_rgba(255,121,198,0.8)] z-30' : ''
                            } ${
                              isMarked
                                ? 'ring-4 ring-rose-500 rounded-t-md scale-105 shadow-[0_0_25px_rgba(244,63,94,0.7)] z-20'
                                : 'hover:-translate-y-2'
                            }`}
                            title={`${book.title} — ${book.author} (Mantén presionado para acostar / opciones, o desliza para mover)`}
                          >
                            {bookVisual.renderSpineOverlay()}

                            {!isTouchingCurrent && (
                              <button
                                type="button"
                                onMouseDown={(e) => e.stopPropagation()}
                                onTouchStart={(e) => e.stopPropagation()}
                                onClick={(e) => handleCycleBookOrientation(book.id, 'spine', e)}
                                className="opacity-0 group-hover:opacity-100 focus:opacity-100 absolute -top-2 -right-1.5 z-50 w-5 h-5 rounded-full bg-black/90 hover:bg-[var(--accent-pink)] text-white hover:text-black border border-white/35 flex items-center justify-center shadow transition cursor-pointer"
                                title={isBoundSpineOnlyStyle ? 'Acostar este libro' : 'Acostar libro o mostrar portada'}
                                aria-label="Cambiar orientación del libro"
                              >
                                <RotateCw className="w-2.5 h-2.5" />
                              </button>
                            )}

                            {isDropTarget && (
                              <div className="absolute inset-0 z-40 bg-[var(--accent-pink)]/20 rounded-t-md flex items-center justify-center pointer-events-none border border-[var(--accent-pink)]">
                                <span className="text-[8px] font-bold text-white bg-black/90 px-1 py-0.5 rounded shadow">
                                  ✨
                                </span>
                              </div>
                            )}

                            {isMarked && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDeleteBook(book.id, e);
                                  setMarkedForDeleteIds((prev) => prev.filter((id) => id !== book.id));
                                }}
                                className="absolute -top-2.5 -left-2.5 z-50 w-5 h-5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] flex items-center justify-center shadow-md border border-white cursor-pointer active:scale-90 animate-popIn"
                                title="Eliminar de la estantería ahora"
                              >
                                ✕
                              </button>
                            )}
                            <div className="relative z-10 mt-[10px] flex justify-center shrink-0">
                              {bookVisual.renderOrnament('w-4 h-4')}
                            </div>
                            <span
                              className={`relative z-10 ${
                                bookVisual.isCuteFont
                                  ? 'font-cute font-bold text-[10.5px] tracking-[0.05em] my-1'
                                  : 'font-serif font-semibold text-[10.5px] tracking-[0.07em] my-1'
                              } whitespace-nowrap overflow-hidden text-ellipsis block text-center`}
                              style={{
                                writingMode: 'vertical-rl',
                                transform: 'rotate(180deg)',
                                color: bookVisual.titleColor,
                                textShadow: bookVisual.titleShadow,
                              }}
                            >
                              {book.title}
                            </span>
                            <span
                              className="relative z-10 text-[9px] font-mono font-bold block text-center"
                              style={{
                                color: bookVisual.percentColor,
                                textShadow: bookVisual.titleShadow,
                              }}
                            >
                              {percent}%
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}

                {/* MODE 1: COVERS VIEW (Portadas, decoraciones y sujetalibros movibles descansando sobre la repisa) */}
                {effectiveViewMode === 'covers' && (
                  <div className="flex items-end justify-center gap-1.5 sm:gap-2.5 lg:gap-3.5 px-1 sm:px-2 pb-0">
                    {rowSlots.map((slot) => {
                      const isTouchingCurrent = touchActiveSlotId === slot.slotId;
                      const isDraggingCurrent = draggedSlotId === slot.slotId || isTouchingCurrent;
                      const isDropTarget = (dragOverSlotId === slot.slotId || touchOverSlotId === slot.slotId) && !isDraggingCurrent;

                      if (slot.kind === 'decor' || slot.kind === 'bookend') {
                        const isDecorSelected = selectedDecorSlotId === slot.slotId;
                        return (
                          <div
                            key={slot.slotId}
                            data-slot-id={slot.slotId}
                            draggable={true}
                            onDragStart={(e) => {
                              setSelectedDecorSlotId(null);
                              handleSlotDragStart(e, slot.slotId);
                            }}
                            onDragOver={(e) => handleSlotDragOver(e, slot.slotId)}
                            onDragLeave={(e) => handleSlotDragLeave(e, slot.slotId)}
                            onDrop={(e) => handleSlotDrop(e, slot.slotId)}
                            onDragEnd={handleSlotDragEnd}
                            onMouseDown={() => handlePressStart(slot.slotId, 'decor')}
                            onMouseUp={handlePressEnd}
                            onMouseLeave={handlePressEnd}
                            onTouchStart={(e) => handleSlotTouchStart(slot.slotId, e, undefined, 'decor')}
                            onTouchMove={(e) => handleSlotTouchMove(slot.slotId, e)}
                            onTouchEnd={handleSlotTouchEnd}
                            onTouchCancel={handleSlotTouchCancel}
                            style={{
                              touchAction: 'pan-y',
                              zIndex: isTouchingCurrent ? 60 : isDecorSelected ? 35 : undefined,
                              pointerEvents: isTouchingCurrent ? 'none' : 'auto',
                            }}
                            className={`group relative self-end mb-0 shrink-0 cursor-grab active:cursor-grabbing flex items-end justify-center transition-all duration-200 select-none ${
                              slot.kind === 'bookend'
                                ? 'w-[34px] min-[400px]:w-[40px] sm:w-[54px] md:w-[62px] h-[86px] min-[400px]:h-[98px] sm:h-[126px] md:h-[138px]'
                                : 'w-[60px] min-[400px]:w-[68px] sm:w-[88px] md:w-[96px] lg:w-[104px] aspect-[2/3]'
                            } ${
                              isTouchingCurrent
                                ? 'scale-105 shadow-[0_20px_45px_rgba(255,121,198,0.7)] ring-2 ring-[var(--accent-pink)] transition-none rounded-xl'
                                : ''
                            } ${
                              isDecorSelected
                                ? 'ring-2 ring-rose-400 bg-rose-500/10 rounded-xl scale-[1.03]'
                                : ''
                            } ${
                              draggedSlotId === slot.slotId ? 'opacity-40 scale-95' : ''
                            } ${
                              isDropTarget
                                ? 'ring-4 ring-[var(--accent-pink)] scale-105 shadow-[0_0_25px_rgba(255,121,198,0.8)] z-30 rounded-xl'
                                : ''
                            }`}
                          >
                            {onUpdateShelfDecorConfig && !isTouchingCurrent && (
                              <button
                                type="button"
                                onMouseDown={(e) => e.stopPropagation()}
                                onTouchStart={(e) => e.stopPropagation()}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRemoveSingleDecorSlot(slot.slotId);
                                }}
                                className={`absolute -top-1.5 -right-1.5 z-50 w-6 h-6 rounded-full text-white border flex items-center justify-center shadow-lg transition active:scale-90 cursor-pointer ${
                                  isDecorSelected
                                    ? 'opacity-100 bg-rose-600 border-white'
                                    : 'opacity-0 group-hover:opacity-100 focus:opacity-100 bg-black/85 hover:bg-rose-600 border-white/40'
                                }`}
                                title={slot.kind === 'decor' ? 'Quitar esta decoración' : 'Quitar sujetalibros'}
                                aria-label={slot.kind === 'decor' ? 'Quitar esta decoración' : 'Quitar sujetalibros'}
                              >
                                <X className="w-3 h-3 stroke-[2.75]" />
                              </button>
                            )}
                            {isDropTarget && (
                              <div className="absolute inset-0 z-50 bg-[var(--accent-pink)]/25 rounded-xl flex items-center justify-center pointer-events-none border-2 border-[var(--accent-pink)]">
                                <span className="text-[9px] font-bold text-white bg-black/90 px-2 py-0.5 rounded-full shadow-lg border border-[var(--accent-pink)] animate-bounce">
                                  ✨
                                </span>
                              </div>
                            )}
                            {slot.kind === 'decor' ? (
                              <ShelfDecoration
                                type={slot.propId}
                                inSlot
                                onBeforeClick={() => !suppressClickRef.current && !isTouchDragging.current}
                              />
                            ) : (
                              <ShelfBookend
                                id={slot.bookendId}
                                side={slot.side}
                                inSlot
                                onBeforeClick={() => !suppressClickRef.current && !isTouchDragging.current}
                              />
                            )}
                          </div>
                        );
                      }

                      const book = slot.book;
                      const percent = book.progressPercent || 0;
                      const isMarked = isBookMarked(book.id);
                      const coverVisual = getShelfBookVisual(book.id, 0);

                      return (
                        <div
                          key={book.id}
                          data-slot-id={slot.slotId}
                          data-book-id={book.id}
                          draggable={true}
                          onDragStart={(e) => handleSlotDragStart(e, slot.slotId)}
                          onDragOver={(e) => handleSlotDragOver(e, slot.slotId)}
                          onDragLeave={(e) => handleSlotDragLeave(e, slot.slotId)}
                          onDrop={(e) => handleSlotDrop(e, slot.slotId)}
                          onDragEnd={handleSlotDragEnd}
                          onTouchStart={(e) => handleSlotTouchStart(slot.slotId, e, book.id)}
                          onTouchMove={(e) => handleSlotTouchMove(slot.slotId, e)}
                          onTouchEnd={handleSlotTouchEnd}
                          onTouchCancel={handleSlotTouchCancel}
                          onMouseDown={() => handlePressStart(book.id)}
                          onMouseUp={handlePressEnd}
                          onMouseLeave={handlePressEnd}
                          onClick={() => {
                            if (suppressClickRef.current) return;
                            if (markedForDeleteIds.length > 0) {
                              toggleMarkForDelete(book.id);
                            } else if (!isTouchDragging.current) {
                              onOpenBook(book);
                            }
                          }}
                          style={{
                            touchAction: 'pan-y',
                            zIndex: isTouchingCurrent ? 60 : undefined,
                            pointerEvents: isTouchingCurrent ? 'none' : 'auto'
                          }}
                          className={`group shrink-0 w-[60px] min-[400px]:w-[68px] sm:w-[88px] md:w-[96px] lg:w-[104px] cursor-grab active:cursor-grabbing flex flex-col items-center transition-all duration-200 relative select-none ${
                            isTouchingCurrent 
                              ? 'scale-105 shadow-[0_20px_45px_rgba(255,121,198,0.7)] ring-2 ring-[var(--accent-pink)] transition-none rounded-xl' 
                              : ''
                          } ${
                            draggedSlotId === slot.slotId ? 'opacity-40 scale-95' : ''
                          } ${
                            isDropTarget ? 'ring-4 ring-[var(--accent-pink)] scale-105 shadow-[0_0_25px_rgba(255,121,198,0.8)] z-30 rounded-xl' : ''
                          } ${
                            isMarked
                              ? 'ring-4 ring-rose-500 rounded-xl scale-[1.03] shadow-[0_0_25px_rgba(244,63,94,0.6)] z-20'
                              : 'hover:-translate-y-1.5'
                          }`}
                          title={isMarked ? 'Marcado para eliminar (clic para desmarcar)' : 'Mantén presionado para marcar y eliminar, o desliza para mover'}
                        >
                          {/* Drop Target Indicator when dragging or sliding with finger */}
                          {isDropTarget && (
                            <div className="absolute inset-0 z-50 bg-[var(--accent-pink)]/25 rounded-xl flex items-center justify-center pointer-events-none border-2 border-[var(--accent-pink)]">
                              <span className="text-[10px] font-bold text-white bg-black/90 px-2.5 py-1 rounded-full shadow-lg border border-[var(--accent-pink)] animate-bounce">
                                ✨ Soltar aquí
                              </span>
                            </div>
                          )}

                          {/* Quick Orientation Flip Button (Acostar / Lomo) - hidden in Kids Mode so covers stay visible */}
                          {!isTouchingCurrent && !kidsMode?.enabled && (
                            <button
                              type="button"
                              onMouseDown={(e) => e.stopPropagation()}
                              onTouchStart={(e) => e.stopPropagation()}
                              onClick={(e) => handleCycleBookOrientation(book.id, 'cover', e)}
                              className="opacity-0 group-hover:opacity-100 focus:opacity-100 absolute -top-2 -right-1.5 z-50 w-5 h-5 rounded-full bg-black/90 hover:bg-[var(--accent-pink)] text-white hover:text-black border border-white/35 flex items-center justify-center shadow transition cursor-pointer"
                              title="Cambiar a Lomo o Acostado"
                              aria-label="Cambiar orientación del libro"
                            >
                              <RotateCw className="w-2.5 h-2.5" />
                            </button>
                          )}

                          {/* Delete Badge when marked for deletion */}
                          {isMarked && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteBook(book.id, e);
                                setMarkedForDeleteIds((prev) => prev.filter((id) => id !== book.id));
                              }}
                              className="absolute -top-2.5 -left-2.5 z-50 w-7 h-7 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs flex items-center justify-center shadow-[0_2px_10px_rgba(220,38,38,0.7)] transition active:scale-90 border-2 border-white cursor-pointer animate-popIn"
                              title="Eliminar este libro de la estantería ahora"
                            >
                              ✕
                            </button>
                          )}

                          {/* Conventional Book Cover Container - 4 por estante en móvil descansando sobre la repisa */}
                          <div
                            className={`relative w-full max-w-[78px] sm:max-w-[96px] md:max-w-[106px] aspect-[2/3] rounded-r-md sm:rounded-r-lg rounded-l-sm shadow-[0_4px_10px_rgba(0,0,0,0.85)] overflow-hidden border group-hover:border-[var(--accent-pink)]/65 group-hover:shadow-[0_8px_18px_rgba(0,0,0,0.65)] transition-all flex flex-col justify-between p-1.5 sm:p-2 pl-2.5 sm:pl-3 text-left book-cover-shadow ${
                              isMarked ? 'border-rose-500' : ''
                            }`}
                            style={!isMarked ? { borderColor: coverVisual.spineEdgeBorder } : undefined}
                          >
                            {/* Marked badge inside top right */}
                            {isMarked && (
                              <div className="absolute top-1 right-1 z-30 bg-rose-600 text-white text-[7px] sm:text-[9px] font-bold px-1 py-0.5 rounded-full shadow-md border border-white flex items-center gap-0.5 animate-fadeIn">
                                <Trash2 className="w-2 h-2 sm:w-2.5 sm:h-2.5" />
                                <span className="hidden sm:inline">Opciones</span>
                              </div>
                            )}
                            {/* Background: Real illustrative coverImage or themed SVG storybook art in Kids Mode, otherwise collector finish */}
                            {(() => {
                              const isKidsBookCover = Boolean(kidsMode?.enabled && isKidsShelfStyle(shelfStyle));
                              const safeRealCover =
                                isKidsBookCover
                                  ? sanitizeImageUrl(book.coverImage)
                                  : null;
                              const showRealCover = Boolean(safeRealCover && failedCoverUrls[book.id] !== safeRealCover);
                              const bookOrderIdx = bookOrderIndexMap.get(book.id) ?? 0;

                              if (isKidsBookCover) {
                                return (
                                  <>
                                    {showRealCover && safeRealCover ? (
                                      <img
                                        src={safeRealCover}
                                        alt={`Portada de ${book.title}`}
                                        draggable={false}
                                        loading="lazy"
                                        decoding="async"
                                        onError={() =>
                                          setFailedCoverUrls((prev) =>
                                            prev[book.id] === safeRealCover
                                              ? prev
                                              : { ...prev, [book.id]: safeRealCover }
                                          )
                                        }
                                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                      />
                                    ) : (
                                      <KidsBookCoverArt
                                        style={shelfStyle}
                                        bookId={book.id}
                                        orderIndex={bookOrderIdx}
                                        className="absolute inset-0 w-full h-full group-hover:scale-105 transition-transform duration-300"
                                      />
                                    )}
                                    {/* Realistic hardcover left spine crease & soft glossy sheen */}
                                    <div
                                      aria-hidden="true"
                                      className="absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/35 via-white/18 to-transparent pointer-events-none z-[2]"
                                    />
                                    <div
                                      aria-hidden="true"
                                      className="absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-black/78 via-black/42 to-transparent pointer-events-none z-[2]"
                                    />
                                    <div
                                      className="absolute inset-[2px] rounded-[4px] border border-white/35 pointer-events-none z-[3]"
                                      aria-hidden="true"
                                    />
                                  </>
                                );
                              }

                              return (
                                <>
                                  <div
                                    className="absolute inset-0 opacity-95 group-hover:scale-105 transition-transform duration-300"
                                    style={{ background: coverVisual.coverBackground }}
                                  />
                                  {coverVisual.renderCoverOverlay()}
                                </>
                              );
                            })()}

                            {/* Bookmark Ribbon on top */}
                            <div
                              className="absolute -top-0.5 right-1 sm:right-2 z-10 w-2 h-3.5 sm:w-2.5 sm:h-5 shadow-md [clip-path:polygon(0_0,100%_0,100%_100%,50%_75%,0_100%)] opacity-90 group-hover:h-5 sm:group-hover:h-6 transition-all"
                              style={{ background: coverVisual.ribbonGradient }}
                            />

                            {/* Top Card Bar */}
                            <div className="relative z-10 flex items-center justify-between gap-0.5">
                              <button
                                onClick={(e) => onToggleFavorite(book.id, e)}
                                className={`p-0.5 sm:p-1 rounded-full border transition ${
                                  kidsMode?.enabled
                                    ? 'bg-white/85 border-white hover:bg-white text-rose-500 shadow-sm'
                                    : coverVisual.isLightSurface
                                    ? 'bg-white/65 border-white/80 hover:bg-white/90'
                                    : 'bg-black/45 hover:bg-black/65'
                                }`}
                                style={
                                  kidsMode?.enabled
                                    ? undefined
                                    : {
                                        color: coverVisual.chipIconColor,
                                        ...(!coverVisual.isLightSurface
                                          ? { borderColor: coverVisual.spineEdgeBorder }
                                          : {}),
                                      }
                                }
                                title={book.favorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
                              >
                                <Heart
                                  className={`w-2.5 h-2.5 sm:w-3 sm:h-3 ${
                                    book.favorite ? 'fill-rose-500 text-rose-500' : ''
                                  }`}
                                />
                              </button>

                              <span
                                className={`text-[6px] sm:text-[8px] font-mono font-bold uppercase px-1 sm:px-1.5 py-0.2 rounded-full border leading-tight ${
                                  kidsMode?.enabled
                                    ? 'bg-black/65 border-white/40 text-white'
                                    : coverVisual.isLightSurface
                                    ? 'bg-white/65 border-white/80'
                                    : 'bg-black/45'
                                }`}
                                style={
                                  kidsMode?.enabled
                                    ? undefined
                                    : {
                                        color: coverVisual.titleColor,
                                        ...(!coverVisual.isLightSurface
                                          ? { borderColor: coverVisual.spineEdgeBorder }
                                          : {}),
                                      }
                                }
                              >
                                {book.type === 'epub'
                                  ? 'EPUB'
                                  : book.type === 'pdf'
                                  ? 'PDF'
                                  : 'NEKO'}
                              </span>
                            </div>

                            {/* Center Cover Graphic (hidden in Kids Mode when real cover art already occupies the face) */}
                            {kidsMode?.enabled && isKidsShelfStyle(shelfStyle) ? (
                              (() => {
                                const safeCheckCover = sanitizeImageUrl(book.coverImage);
                                const hasRealCover = Boolean(
                                  safeCheckCover && failedCoverUrls[book.id] !== safeCheckCover
                                );
                                return (
                                  <div className="relative z-10 flex flex-col justify-end text-center mt-auto pt-1 pb-0.5">
                                    {!hasRealCover && (
                                      <>
                                        <h4
                                          className="font-cute font-extrabold text-[8px] sm:text-[9.5px] md:text-[10.5px] line-clamp-2 px-0.5 leading-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]"
                                        >
                                          {book.title}
                                        </h4>
                                        {book.author && (
                                          <p className="hidden sm:block text-[7.5px] md:text-[8.5px] font-medium line-clamp-1 mt-0.5 px-0.5 text-white/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                                            {book.author}
                                          </p>
                                        )}
                                      </>
                                    )}
                                  </div>
                                );
                              })()
                            ) : (
                              <div className="relative z-10 flex flex-col items-center text-center my-auto py-0.5">
                                <span
                                  className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full border flex items-center justify-center shadow-inner mb-1 group-hover:scale-105 transition-transform ${
                                    coverVisual.isLightSurface
                                      ? 'bg-white/55 border-white/75'
                                      : 'bg-black/30'
                                  }`}
                                  style={
                                    !coverVisual.isLightSurface
                                      ? { borderColor: coverVisual.spineEdgeBorder }
                                      : undefined
                                  }
                                >
                                  {coverVisual.renderOrnament('w-3.5 h-3.5 sm:w-4 sm:h-4')}
                                </span>
                                <h4
                                  className={`${
                                    coverVisual.isCuteFont
                                      ? 'font-cute font-bold'
                                      : 'font-serif font-semibold tracking-wide'
                                  } text-[8px] sm:text-[10px] md:text-[11px] line-clamp-2 px-0.5 leading-tight`}
                                  style={{
                                    color: coverVisual.titleColor,
                                    textShadow: coverVisual.titleShadow,
                                  }}
                                >
                                  {book.title}
                                </h4>
                                {book.author && (
                                  <p
                                    className="hidden sm:block text-[8px] md:text-[9px] font-medium line-clamp-1 mt-0.5 px-0.5"
                                    style={{
                                      color: coverVisual.percentColor,
                                      textShadow: coverVisual.titleShadow,
                                    }}
                                  >
                                    {book.author}
                                  </p>
                                )}
                              </div>
                            )}

                            {/* Bottom: Reading Progress Indicator */}
                            <div className="relative z-10">
                              <div
                                className={`flex items-center justify-between text-[7px] sm:text-[8px] font-mono font-bold mb-0.5 leading-none ${
                                  kidsMode?.enabled ? 'text-[#fef08a] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]' : ''
                                }`}
                                style={
                                  kidsMode?.enabled
                                    ? undefined
                                    : {
                                        color: coverVisual.percentColor,
                                        textShadow: coverVisual.titleShadow,
                                      }
                                }
                              >
                                <span>{percent}%</span>
                                <span className="hidden sm:inline">Pág. {book.currentPage || 1}</span>
                              </div>
                              <div
                                className={`w-full h-[3px] sm:h-1 rounded-full overflow-hidden border ${
                                  kidsMode?.enabled
                                    ? 'bg-black/50 border-white/40'
                                    : coverVisual.isLightSurface
                                    ? 'bg-black/20 border-white/40'
                                    : 'bg-black/45 border-white/20'
                                }`}
                              >
                                <div
                                  className="h-full rounded-full transition-all duration-300"
                                  style={{
                                    width: `${percent}%`,
                                    backgroundColor: kidsMode?.enabled ? '#fde047' : coverVisual.accentColor,
                                  }}
                                />
                              </div>
                            </div>

                            {/* Quick Action Overlay - Solo aparece al mantener presionado el libro */}
                            {isMarked && (
                              <div
                                onClick={(e) => e.stopPropagation()}
                                className="absolute bottom-1 inset-x-0.5 sm:inset-x-1.5 z-40 flex items-center justify-around gap-0.5 sm:gap-1 bg-black/95 border border-[var(--accent-pink)]/60 rounded-md sm:rounded-lg py-0.5 sm:py-1 px-0.5 sm:px-1 shadow-xl animate-popIn"
                              >
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    onChangeCategory(
                                      book.id,
                                      book.category === 'completed' ? 'reading' : 'completed',
                                      e
                                    );
                                    setMarkedForDeleteIds((prev) => prev.filter((id) => id !== book.id));
                                  }}
                                  className="p-1 rounded-md bg-white/5 hover:bg-white/15 text-xs text-[var(--accent-purple)] transition"
                                  title={
                                    book.category === 'completed'
                                      ? 'Marcar como en lectura'
                                      : 'Marcar como leído'
                                  }
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                </button>

                                <button
                                  type="button"
                                  onClick={(e) => {
                                    onChangeCategory(
                                      book.id,
                                      book.category === 'abandoned' ? 'reading' : 'abandoned',
                                      e
                                    );
                                    setMarkedForDeleteIds((prev) => prev.filter((id) => id !== book.id));
                                  }}
                                  className="p-1 rounded-md bg-white/5 hover:bg-white/15 text-xs text-rose-300 transition"
                                  title={
                                    book.category === 'abandoned'
                                      ? 'Reanudar lectura'
                                      : 'Marcar como pausado'
                                  }
                                >
                                  🥀
                                </button>

                                <button
                                  type="button"
                                  onClick={(e) => {
                                    onDeleteBook(book.id, e);
                                    setMarkedForDeleteIds((prev) => prev.filter((id) => id !== book.id));
                                  }}
                                  className="p-1 rounded-md bg-rose-600/20 hover:bg-rose-600 text-xs text-rose-300 hover:text-white transition"
                                  title="Eliminar libro"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* MODE 2: SPINES VIEW (Lomos verticales, decoraciones y sujetalibros movibles) */}
                {effectiveViewMode === 'spines' && (
                  <div className="flex items-end justify-center gap-1.5 sm:gap-2 px-1 sm:px-3 pt-2 pb-0 overflow-visible min-h-[172px] sm:min-h-[188px]">
                    {rowSlots.map((slot, slotIdx) => {
                      const isTouchingCurrent = touchActiveSlotId === slot.slotId;
                      const isDraggingCurrent = draggedSlotId === slot.slotId || isTouchingCurrent;
                      const isDropTarget = (dragOverSlotId === slot.slotId || touchOverSlotId === slot.slotId) && !isDraggingCurrent;

                      if (slot.kind === 'decor' || slot.kind === 'bookend') {
                        const isDecorSelected = selectedDecorSlotId === slot.slotId;
                        return (
                          <div
                            key={slot.slotId}
                            data-slot-id={slot.slotId}
                            draggable={true}
                            onDragStart={(e) => {
                              setSelectedDecorSlotId(null);
                              handleSlotDragStart(e, slot.slotId);
                            }}
                            onDragOver={(e) => handleSlotDragOver(e, slot.slotId)}
                            onDragLeave={(e) => handleSlotDragLeave(e, slot.slotId)}
                            onDrop={(e) => handleSlotDrop(e, slot.slotId)}
                            onDragEnd={handleSlotDragEnd}
                            onMouseDown={() => handlePressStart(slot.slotId, 'decor')}
                            onMouseUp={handlePressEnd}
                            onMouseLeave={handlePressEnd}
                            onTouchStart={(e) => handleSlotTouchStart(slot.slotId, e, undefined, 'decor')}
                            onTouchMove={(e) => handleSlotTouchMove(slot.slotId, e)}
                            onTouchEnd={handleSlotTouchEnd}
                            onTouchCancel={handleSlotTouchCancel}
                            style={{
                              touchAction: 'pan-y',
                              zIndex: isTouchingCurrent ? 60 : isDecorSelected ? 35 : undefined,
                              pointerEvents: isTouchingCurrent ? 'none' : 'auto',
                            }}
                            className={`group relative self-end mb-0 shrink-0 cursor-grab active:cursor-grabbing flex items-end justify-center transition-all duration-200 select-none ${
                              slot.kind === 'bookend'
                                ? 'w-[54px] sm:w-[70px] h-[92px] sm:h-[120px]'
                                : 'w-[54px] sm:w-[66px] h-[84px] sm:h-[104px]'
                            } ${
                              isTouchingCurrent
                                ? 'scale-105 shadow-[0_20px_45px_rgba(255,121,198,0.7)] ring-2 ring-[var(--accent-pink)] transition-none rounded-lg'
                                : ''
                            } ${
                              isDecorSelected
                                ? 'ring-2 ring-rose-400 bg-rose-500/10 rounded-lg scale-[1.03]'
                                : ''
                            } ${
                              draggedSlotId === slot.slotId ? 'opacity-40 scale-95' : ''
                            } ${
                              isDropTarget
                                ? 'ring-4 ring-[var(--accent-pink)] scale-105 shadow-[0_0_20px_rgba(255,121,198,0.8)] z-30 rounded-lg'
                                : ''
                            }`}
                          >
                            {onUpdateShelfDecorConfig && !isTouchingCurrent && (
                              <button
                                type="button"
                                onMouseDown={(e) => e.stopPropagation()}
                                onTouchStart={(e) => e.stopPropagation()}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRemoveSingleDecorSlot(slot.slotId);
                                }}
                                className={`absolute -top-2 -right-1.5 z-50 w-5 h-5 rounded-full text-white border flex items-center justify-center shadow-lg transition active:scale-90 cursor-pointer ${
                                  isDecorSelected
                                    ? 'opacity-100 bg-rose-600 border-white'
                                    : 'opacity-0 group-hover:opacity-100 focus:opacity-100 bg-black/85 hover:bg-rose-600 border-white/40'
                                }`}
                                title={slot.kind === 'decor' ? 'Quitar esta decoración' : 'Quitar sujetalibros'}
                                aria-label={slot.kind === 'decor' ? 'Quitar esta decoración' : 'Quitar sujetalibros'}
                              >
                                <X className="w-3 h-3 stroke-[2.75]" />
                              </button>
                            )}
                            {isDropTarget && (
                              <div className="absolute inset-0 z-40 bg-[var(--accent-pink)]/20 rounded-lg flex items-center justify-center pointer-events-none border border-[var(--accent-pink)]">
                                <span className="text-[8px] font-bold text-white bg-black/90 px-1 py-0.5 rounded shadow">
                                  ✨
                                </span>
                              </div>
                            )}
                            {slot.kind === 'decor' ? (
                              <ShelfDecoration
                                type={slot.propId}
                                compact
                                inSlot
                                onBeforeClick={() => !suppressClickRef.current && !isTouchDragging.current}
                              />
                            ) : (
                              <ShelfBookend
                                id={slot.bookendId}
                                side={slot.side}
                                compact
                                inSlot
                                onBeforeClick={() => !suppressClickRef.current && !isTouchDragging.current}
                              />
                            )}
                          </div>
                        );
                      }

                      const book = slot.book;
                      const isMarked = isBookMarked(book.id);
                      const spineWidth = viewportWidth < 420 ? '36px' : viewportWidth < 640 ? '38px' : '38px';
                      const spineHeight = viewportWidth < 640 ? '164px' : '175px';
                      const bookVisual = getShelfBookVisual(book.id, slotIdx);

                      return (
                        <div
                          key={book.id}
                          data-slot-id={slot.slotId}
                          data-book-id={book.id}
                          draggable={true}
                          onDragStart={(e) => handleSlotDragStart(e, slot.slotId)}
                          onDragOver={(e) => handleSlotDragOver(e, slot.slotId)}
                          onDragLeave={(e) => handleSlotDragLeave(e, slot.slotId)}
                          onDrop={(e) => handleSlotDrop(e, slot.slotId)}
                          onDragEnd={handleSlotDragEnd}
                          onTouchStart={(e) => handleSlotTouchStart(slot.slotId, e, book.id)}
                          onTouchMove={(e) => handleSlotTouchMove(slot.slotId, e)}
                          onTouchEnd={handleSlotTouchEnd}
                          onTouchCancel={handleSlotTouchCancel}
                          onMouseDown={() => handlePressStart(book.id)}
                          onMouseUp={handlePressEnd}
                          onMouseLeave={handlePressEnd}
                          onClick={() => {
                            if (suppressClickRef.current) return;
                            if (markedForDeleteIds.length > 0) {
                              toggleMarkForDelete(book.id);
                            } else if (!isTouchDragging.current) {
                              onOpenBook(book);
                            }
                          }}
                          style={{
                            background: bookVisual.spineBackground,
                            borderColor: bookVisual.spineEdgeBorder,
                            width: spineWidth,
                            height: spineHeight,
                            boxShadow: '4px 2px 12px rgba(0,0,0,0.72)',
                            touchAction: 'pan-y',
                            zIndex: isTouchingCurrent ? 60 : undefined,
                            pointerEvents: isTouchingCurrent ? 'none' : 'auto'
                          }}
                          className={`relative group cursor-grab active:cursor-grabbing flex flex-col justify-between px-1 py-1.5 rounded-t-[5px] transition-all duration-200 border-x border-t select-none ${
                            isTouchingCurrent 
                              ? 'scale-105 shadow-[0_20px_45px_rgba(255,121,198,0.7)] ring-2 ring-[var(--accent-pink)] transition-none' 
                              : ''
                          } ${
                            draggedSlotId === slot.slotId ? 'opacity-40 scale-95' : ''
                          } ${
                            isDropTarget ? 'ring-4 ring-[var(--accent-pink)] scale-105 shadow-[0_0_20px_rgba(255,121,198,0.8)] z-30' : ''
                          } ${
                            isMarked
                              ? 'ring-4 ring-rose-500 rounded-t-md scale-105 shadow-[0_0_25px_rgba(244,63,94,0.7)] z-20'
                              : 'hover:-translate-y-2'
                          }`}
                          title={`${book.title} - ${book.author} (${isMarked ? 'Marcado para eliminar' : 'Mantén presionado para marcar y eliminar, o desliza para mover'})`}
                        >
                          {bookVisual.renderSpineOverlay()}

                          {!isTouchingCurrent && (
                            <button
                              type="button"
                              onMouseDown={(e) => e.stopPropagation()}
                              onTouchStart={(e) => e.stopPropagation()}
                              onClick={(e) => handleCycleBookOrientation(book.id, 'spine', e)}
                              className="opacity-0 group-hover:opacity-100 focus:opacity-100 absolute -top-2 -right-1.5 z-50 w-5 h-5 rounded-full bg-black/90 hover:bg-[var(--accent-pink)] text-white hover:text-black border border-white/35 flex items-center justify-center shadow transition cursor-pointer"
                              title="Acostar este libro en la misma estantería"
                              aria-label="Cambiar orientación del libro"
                            >
                              <RotateCw className="w-2.5 h-2.5" />
                            </button>
                          )}

                          {/* Drop target indicator */}
                          {isDropTarget && (
                            <div className="absolute inset-0 z-40 bg-[var(--accent-pink)]/20 rounded-t-md flex items-center justify-center pointer-events-none border border-[var(--accent-pink)]">
                              <span className="text-[8px] font-bold text-white bg-black/90 px-1 py-0.5 rounded shadow">
                                ✨
                              </span>
                            </div>
                          )}

                          {isMarked && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteBook(book.id, e);
                                setMarkedForDeleteIds((prev) => prev.filter((id) => id !== book.id));
                              }}
                              className="absolute -top-2.5 -left-2.5 z-50 w-5 h-5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] flex items-center justify-center shadow-md border border-white cursor-pointer active:scale-90 animate-popIn"
                              title="Eliminar de la estantería ahora"
                            >
                              ✕
                            </button>
                          )}
                          <div className="relative z-10 mt-[10px] flex justify-center shrink-0">
                            {bookVisual.renderOrnament('w-4 h-4')}
                          </div>
                          <span
                            className={`relative z-10 ${
                              bookVisual.isCuteFont
                                ? 'font-cute font-bold text-[10.5px] tracking-[0.05em] my-1'
                                : 'font-serif font-semibold text-[10.5px] tracking-[0.07em] my-1'
                            } whitespace-nowrap overflow-hidden text-ellipsis block text-center`}
                            style={{
                              writingMode: 'vertical-rl',
                              transform: 'rotate(180deg)',
                              color: bookVisual.titleColor,
                              textShadow: bookVisual.titleShadow,
                            }}
                          >
                            {book.title}
                          </span>
                          <span
                            className="relative z-10 text-[9px] font-mono font-bold block text-center"
                            style={{
                              color: bookVisual.percentColor,
                              textShadow: bookVisual.titleShadow,
                            }}
                          >
                            {book.progressPercent || 0}%
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* MODE 3: STACKS VIEW (Pilas de libros acostados + decoraciones y sujetalibros movibles) */}
                {effectiveViewMode === 'stacks' && (() => {
                  type StackSegment =
                    | { kind: 'pile'; key: string; books: Book[] }
                    | { kind: 'slot'; slot: Exclude<ShelfSlotItem, { kind: 'book' }> };

                  const segments: StackSegment[] = [];
                  let currentPile: Book[] = [];

                  rowSlots.forEach((slot, idx) => {
                    if (slot.kind === 'book') {
                      currentPile.push(slot.book);
                      if (currentPile.length === 4) {
                        segments.push({ kind: 'pile', key: `pile-${shelfIndex}-${idx}`, books: currentPile });
                        currentPile = [];
                      }
                    } else {
                      if (currentPile.length > 0) {
                        segments.push({ kind: 'pile', key: `pile-${shelfIndex}-${idx}`, books: currentPile });
                        currentPile = [];
                      }
                      segments.push({ kind: 'slot', slot });
                    }
                  });
                  if (currentPile.length > 0) {
                    segments.push({ kind: 'pile', key: `pile-${shelfIndex}-end`, books: currentPile });
                  }

                  return (
                    <div className="flex flex-wrap sm:flex-nowrap items-end justify-center gap-2 sm:gap-3 px-1 sm:px-3 pt-2 pb-0">
                      {segments.map((seg, segIdx) => {
                        if (seg.kind === 'slot') {
                          const slot = seg.slot;
                          const isTouchingCurrent = touchActiveSlotId === slot.slotId;
                          const isDraggingCurrent = draggedSlotId === slot.slotId || isTouchingCurrent;
                          const isDropTarget = (dragOverSlotId === slot.slotId || touchOverSlotId === slot.slotId) && !isDraggingCurrent;
                          const isDecorSelected = selectedDecorSlotId === slot.slotId;

                          return (
                            <div
                              key={slot.slotId}
                              data-slot-id={slot.slotId}
                              draggable={true}
                              onDragStart={(e) => {
                                setSelectedDecorSlotId(null);
                                handleSlotDragStart(e, slot.slotId);
                              }}
                              onDragOver={(e) => handleSlotDragOver(e, slot.slotId)}
                              onDragLeave={(e) => handleSlotDragLeave(e, slot.slotId)}
                              onDrop={(e) => handleSlotDrop(e, slot.slotId)}
                              onDragEnd={handleSlotDragEnd}
                              onMouseDown={() => handlePressStart(slot.slotId, 'decor')}
                              onMouseUp={handlePressEnd}
                              onMouseLeave={handlePressEnd}
                              onTouchStart={(e) => handleSlotTouchStart(slot.slotId, e, undefined, 'decor')}
                              onTouchMove={(e) => handleSlotTouchMove(slot.slotId, e)}
                              onTouchEnd={handleSlotTouchEnd}
                              onTouchCancel={handleSlotTouchCancel}
                              style={{
                                touchAction: 'pan-y',
                                zIndex: isTouchingCurrent ? 60 : isDecorSelected ? 35 : undefined,
                                pointerEvents: isTouchingCurrent ? 'none' : 'auto',
                              }}
                              className={`group relative self-end mb-0 shrink-0 cursor-grab active:cursor-grabbing flex items-end justify-center transition-all duration-200 select-none ${
                                slot.kind === 'bookend'
                                  ? 'w-[54px] sm:w-[70px] h-[92px] sm:h-[120px]'
                                  : 'w-[54px] sm:w-[66px] h-[84px] sm:h-[104px]'
                              } ${
                                isTouchingCurrent
                                  ? 'scale-105 shadow-[0_20px_45px_rgba(255,121,198,0.7)] ring-2 ring-[var(--accent-pink)] transition-none rounded-lg'
                                  : ''
                              } ${
                                isDecorSelected
                                  ? 'ring-2 ring-rose-400 bg-rose-500/10 rounded-lg scale-[1.03]'
                                  : ''
                              } ${
                                draggedSlotId === slot.slotId ? 'opacity-40 scale-95' : ''
                              } ${
                                isDropTarget
                                  ? 'ring-4 ring-[var(--accent-pink)] scale-105 shadow-[0_0_20px_rgba(255,121,198,0.8)] z-30 rounded-lg'
                                  : ''
                              }`}
                            >
                              {onUpdateShelfDecorConfig && !isTouchingCurrent && (
                                <button
                                  type="button"
                                  onMouseDown={(e) => e.stopPropagation()}
                                  onTouchStart={(e) => e.stopPropagation()}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleRemoveSingleDecorSlot(slot.slotId);
                                  }}
                                  className={`absolute -top-2 -right-1.5 z-50 w-5 h-5 rounded-full text-white border flex items-center justify-center shadow-lg transition active:scale-90 cursor-pointer ${
                                    isDecorSelected
                                      ? 'opacity-100 bg-rose-600 border-white'
                                      : 'opacity-0 group-hover:opacity-100 focus:opacity-100 bg-black/85 hover:bg-rose-600 border-white/40'
                                  }`}
                                  title={slot.kind === 'decor' ? 'Quitar esta decoración' : 'Quitar sujetalibros'}
                                  aria-label={slot.kind === 'decor' ? 'Quitar esta decoración' : 'Quitar sujetalibros'}
                                >
                                  <X className="w-3 h-3 stroke-[2.75]" />
                                </button>
                              )}
                              {isDropTarget && (
                                <div className="absolute inset-0 z-40 bg-[var(--accent-pink)]/20 rounded-lg flex items-center justify-center pointer-events-none border border-[var(--accent-pink)]">
                                  <span className="text-[8px] font-bold text-white bg-black/90 px-1 py-0.5 rounded shadow">
                                    ✨
                                  </span>
                                </div>
                              )}
                              {slot.kind === 'decor' ? (
                                <ShelfDecoration
                                  type={slot.propId}
                                  compact
                                  inSlot
                                  onBeforeClick={() => !suppressClickRef.current && !isTouchDragging.current}
                                />
                              ) : (
                                <ShelfBookend
                                  id={slot.bookendId}
                                  side={slot.side}
                                  compact
                                  inSlot
                                  onBeforeClick={() => !suppressClickRef.current && !isTouchDragging.current}
                                />
                              )}
                            </div>
                          );
                        }

                        return (
                          <div
                            key={seg.key}
                            className="flex-1 min-w-[110px] max-w-[230px] flex flex-col-reverse gap-[2px] items-stretch justify-start"
                          >
                            {seg.books.map((book, stackIdx) => {
                              const slotId = `book:${book.id}`;
                              const isMarked = isBookMarked(book.id);
                              const isTouchingCurrent = touchActiveSlotId === slotId;
                              const isDraggingCurrent = draggedSlotId === slotId || isTouchingCurrent;
                              const isDropTarget = (dragOverSlotId === slotId || touchOverSlotId === slotId) && !isDraggingCurrent;
                              const stackOffsetPx = stackIdx === 1 ? 2 : stackIdx === 2 ? -2 : stackIdx === 3 ? 1 : 0;
                              const bookVisual = getShelfBookVisual(book.id, stackIdx + segIdx);

                              return (
                                <div
                                  key={book.id}
                                  data-slot-id={slotId}
                                  data-book-id={book.id}
                                  draggable={true}
                                  onDragStart={(e) => handleSlotDragStart(e, slotId)}
                                  onDragOver={(e) => handleSlotDragOver(e, slotId)}
                                  onDragLeave={(e) => handleSlotDragLeave(e, slotId)}
                                  onDrop={(e) => handleSlotDrop(e, slotId)}
                                  onDragEnd={handleSlotDragEnd}
                                  onTouchStart={(e) => handleSlotTouchStart(slotId, e, book.id)}
                                  onTouchMove={(e) => handleSlotTouchMove(slotId, e)}
                                  onTouchEnd={handleSlotTouchEnd}
                                  onTouchCancel={handleSlotTouchCancel}
                                  onMouseDown={() => handlePressStart(book.id)}
                                  onMouseUp={handlePressEnd}
                                  onMouseLeave={handlePressEnd}
                                  onClick={() => {
                                    if (suppressClickRef.current) return;
                                    if (markedForDeleteIds.length > 0) {
                                      toggleMarkForDelete(book.id);
                                    } else if (!isTouchDragging.current) {
                                      onOpenBook(book);
                                    }
                                  }}
                                  style={{
                                    background: bookVisual.flatBackground,
                                    borderColor: bookVisual.spineEdgeBorder,
                                    touchAction: 'pan-y',
                                    transform: stackOffsetPx !== 0 ? `translateX(${stackOffsetPx}px)` : undefined,
                                    zIndex: isTouchingCurrent ? 60 : stackIdx + 1,
                                    pointerEvents: isTouchingCurrent ? 'none' : 'auto'
                                  }}
                                  className={`relative group cursor-grab active:cursor-grabbing px-5 py-1.5 sm:px-6 sm:py-2 rounded-[5px] border border-b-2 min-h-[32px] sm:min-h-[36px] transition-all duration-200 flex items-center justify-between gap-1.5 shadow-[0_3px_8px_rgba(0,0,0,0.75)] select-none ${
                                    isTouchingCurrent
                                      ? 'scale-105 shadow-[0_14px_30px_rgba(255,121,198,0.7)] ring-2 ring-[var(--accent-pink)] transition-none'
                                      : ''
                                  } ${
                                    draggedSlotId === slotId ? 'opacity-40 scale-95' : ''
                                  } ${
                                    isDropTarget ? 'ring-2 ring-[var(--accent-pink)] scale-[1.03] shadow-[0_0_16px_rgba(255,121,198,0.8)] z-30' : ''
                                  } ${
                                    isMarked
                                      ? 'ring-2 ring-rose-500 scale-[1.02] shadow-[0_0_16px_rgba(244,63,94,0.75)] z-20'
                                      : 'hover:-translate-y-0.5'
                                  }`}
                                  title={`${book.title} — ${book.author} (${isMarked ? 'Marcado para eliminar' : 'Mantén presionado para opciones o desliza para mover'})`}
                                >
                                  {bookVisual.renderFlatOverlay()}

                                  {!isTouchingCurrent && (
                                    <button
                                      type="button"
                                      onMouseDown={(e) => e.stopPropagation()}
                                      onTouchStart={(e) => e.stopPropagation()}
                                      onClick={(e) => handleCycleBookOrientation(book.id, 'flat', e)}
                                      className="opacity-0 group-hover:opacity-100 focus:opacity-100 absolute -top-2 -right-1.5 z-50 w-5 h-5 rounded-full bg-black/90 hover:bg-[var(--accent-pink)] text-white hover:text-black border border-white/35 flex items-center justify-center shadow transition cursor-pointer"
                                      title={isBoundSpineOnlyStyle ? 'Poner este libro de pie (lomo)' : 'Poner este libro de pie (lomo / portada)'}
                                      aria-label="Cambiar orientación del libro"
                                    >
                                      <RotateCw className="w-2.5 h-2.5" />
                                    </button>
                                  )}

                                  {isDropTarget && (
                                    <div className="absolute inset-0 z-40 bg-[var(--accent-pink)]/25 rounded-md flex items-center justify-center pointer-events-none border border-[var(--accent-pink)]">
                                      <span className="text-[9px] font-bold text-white bg-black/90 px-1.5 py-0.5 rounded-full shadow">
                                        ✨ Soltar aquí
                                      </span>
                                    </div>
                                  )}

                                  {isMarked && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onDeleteBook(book.id, e);
                                        setMarkedForDeleteIds((prev) => prev.filter((id) => id !== book.id));
                                      }}
                                      className="absolute -top-2 -left-1.5 z-50 w-5 h-5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] flex items-center justify-center shadow border border-white cursor-pointer active:scale-90 animate-popIn"
                                      title="Eliminar de la estantería ahora"
                                    >
                                      ✕
                                    </button>
                                  )}

                                  <div className="relative z-10 flex items-center gap-1.5 overflow-hidden min-w-0">
                                    {bookVisual.renderOrnament('w-3.5 h-3.5 shrink-0')}
                                    <h4
                                      className={`text-[10px] sm:text-[11px] truncate leading-tight ${
                                        bookVisual.isCuteFont
                                          ? 'font-cute font-bold tracking-wide'
                                          : 'font-serif font-semibold tracking-wide'
                                      }`}
                                      style={{ color: bookVisual.titleColor, textShadow: bookVisual.titleShadow }}
                                    >
                                      {book.title}
                                    </h4>
                                  </div>
                                  <span
                                    className="relative z-10 text-[9px] font-mono font-bold shrink-0"
                                    style={{ color: bookVisual.percentColor, textShadow: bookVisual.titleShadow }}
                                  >
                                    {book.progressPercent || 0}%
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
                </div>

                {/* Shelf Ledge / Plank */}
                <div
                  className="bookcase-plank-wrap"
                  aria-hidden="true"
                >
                  <div className="bookcase-plank-top" />
                  <div className="bookcase-plank-front">
                    <span className="bookcase-plank-pin" />
                    <ShelfFrontCenterInlay style={shelfStyle} />
                    <span className="bookcase-plank-pin" />
                  </div>
                  <div className="bookcase-plank-brackets relative">
                    <div className="bookcase-plank-shadow" />
                    {christmasMode && <ShelfPlankLights />}
                    <div className="bookcase-bracket-left" />
                    <div className="bookcase-bracket-right" />
                  </div>
                </div>
              </div>
                  );
                })}
          </div>
              )}

          {/* Pagination Controls for Large Libraries (Supports up to 2000 books smoothly) */}
          {sortedBooks.length > 0 && totalPages > 1 && (
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-5 mt-3 border-t border-white/15 text-xs">
              <div className="text-[11px] text-white/95 font-mono">
                Mostrando {((effectivePage - 1) * pageSize) + 1} - {Math.min(effectivePage * pageSize, sortedBooks.length)} de {sortedBooks.length} tomos
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  disabled={effectivePage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-xl bg-black/50 border border-[var(--border-color)] hover:border-[var(--accent-pink)] text-white text-xs font-cute transition disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1"
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span>Anterior</span>
                </button>

                <div className="px-3 py-1 rounded-xl bg-black/60 border border-white/20 font-mono text-xs text-white font-bold">
                  Pág. {effectivePage} / {totalPages}
                </div>

                <button
                  disabled={effectivePage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 rounded-xl bg-black/50 border border-[var(--border-color)] hover:border-[var(--accent-pink)] text-white text-xs font-cute transition disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1"
                >
                  <span>Siguiente</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              <div className="flex items-center gap-1 text-[11px] text-white/95">
                <span>Por página:</span>
                {[24, 48, 96].map((size) => (
                  <button
                    key={size}
                    onClick={() => { setPageSize(size); setCurrentPage(1); }}
                    className={`px-2 py-0.5 rounded-md font-mono text-[10px] ${
                      pageSize === size 
                        ? 'bg-[var(--accent-pink)] text-black font-bold' 
                        : 'bg-black/40 text-white hover:bg-black/60'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}
          {/* Holiday Mantel Ledge: Interactive Snow Globes, Mini Tree, Krampus & Stockings */}
          {christmasMode && <ChristmasHolidayShelfLedge />}
            </div>

            {/* Right Vertical Bookcase Frame Pillar */}
            <div className="bookcase-pillar" aria-hidden="true">
              {christmasMode && <BookcasePillarLights side="right" />}
            </div>
          </div>

          {/* Bottom Bookcase Plinth / Base */}
          <div className="bookcase-base" aria-hidden="true" />
          </div>
          {shelfStyle === 'wood-oak' && <WoodOakBottomApron />}
          {shelfStyle === 'digital-neon' && <DigitalNeonBottomApron />}
          {shelfStyle === 'kawaii-bat' && <KawaiiBatCabinetFeet />}
          {shelfStyle === 'fantasy-gold' && <FantasyGoldBottomApron />}
          {shelfStyle === 'dark-gothic' && <DarkGothicBottomApron />}
          {shelfStyle === 'kids-treehouse' && <KidsTreehouseBottomApron />}
          {shelfStyle === 'kids-galaxy' && <KidsGalaxyBottomApron />}
          {shelfStyle === 'kids-arcade' && <KidsArcadeBottomApron />}
          {shelfStyle === 'kids-fairy' && <KidsFairyBottomApron />}
          </div>
        </div>
      )}

      {/* Modal para elegir libros de la biblioteca y guardarlos en la Saga seleccionada */}
      {isSagaPickerOpen && activeCollectionId !== 'all' && onToggleBookCollection && (() => {
        const targetCol = collections.find((c) => c.id === activeCollectionId);
        if (!targetCol) return null;
        const normalizeText = (value: string) =>
          value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        const normalizedQuery = normalizeText(sagaPickerQuery.trim());
        const filteredPickerBooks = normalizedQuery
          ? books.filter((b) => {
              const title = normalizeText(b.title || '');
              const author = normalizeText(b.author || '');
              const genres = normalizeText((b.genres || []).join(' '));
              return (
                title.includes(normalizedQuery) ||
                author.includes(normalizedQuery) ||
                genres.includes(normalizedQuery)
              );
            })
          : books;
        const selectedCount = books.reduce(
          (acc, b) => acc + ((b.collectionIds || []).includes(targetCol.id) ? 1 : 0),
          0
        );
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm modal-animate"
            onClick={closeSagaPicker}
          >
            <div
              className="w-full max-w-lg max-h-[82vh] flex flex-col bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2 bg-black/35">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-lg">{targetCol.emoji}</span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-white truncate">
                      Libros en "{targetCol.name}"
                    </h3>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Toca cualquier libro para añadirlo o quitarlo de esta estantería
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeSagaPicker}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
                  aria-label="Cerrar selector de saga"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="px-3 py-2.5 border-b border-white/10 bg-black/30">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--accent-pink)]/80 pointer-events-none" />
                  <input
                    type="text"
                    value={sagaPickerQuery}
                    onChange={(e) => setSagaPickerQuery(e.target.value)}
                    placeholder="Buscar por título, autor o género..."
                    aria-label="Buscar libros para añadir a la saga"
                    autoComplete="off"
                    className="w-full h-9 bg-black/50 border border-[var(--border-color)] rounded-xl pl-8 pr-8 py-1.5 text-xs text-white placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-pink)] transition shadow-inner font-sans"
                  />
                  {sagaPickerQuery && (
                    <button
                      type="button"
                      onClick={() => setSagaPickerQuery('')}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md text-[var(--text-muted)] hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer transition"
                      aria-label="Limpiar búsqueda de libros"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="p-3 overflow-y-auto space-y-1.5 flex-1">
                {filteredPickerBooks.length === 0 ? (
                  <div className="py-10 px-4 text-center space-y-2.5">
                    <p className="text-xs font-semibold text-white">
                      No se encontraron libros para "{sagaPickerQuery.trim()}"
                    </p>
                    <button
                      type="button"
                      onClick={() => setSagaPickerQuery('')}
                      className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[11px] font-semibold transition cursor-pointer"
                    >
                      Limpiar búsqueda
                    </button>
                  </div>
                ) : (
                  filteredPickerBooks.map((b) => {
                    const inSaga = (b.collectionIds || []).includes(targetCol.id);
                    const thumb = sanitizeImageUrl(b.coverImage);
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => onToggleBookCollection(b.id, targetCol.id)}
                        className={`w-full p-2.5 rounded-xl border text-left flex items-center gap-3 transition cursor-pointer ${
                          inSaga
                            ? 'bg-[var(--accent-purple)]/20 border-[var(--accent-purple)] text-white'
                            : 'bg-black/35 border-white/10 text-white/85 hover:bg-white/10'
                        }`}
                      >
                        <div className="w-9 h-12 rounded-md overflow-hidden bg-black/50 border border-white/15 shrink-0 flex items-center justify-center">
                          {thumb ? (
                            <img src={thumb} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-base">{normalizeBookEmoji(b.emoji)}</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold truncate">{b.title}</p>
                          <p className="text-[11px] text-[var(--text-muted)] truncate">{b.author}</p>
                        </div>
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                            inSaga
                              ? 'bg-[var(--accent-pink)] text-black'
                              : 'bg-white/10 text-white/50'
                          }`}
                        >
                          {inSaga ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="px-4 py-3 border-t border-white/10 bg-black/35 flex items-center justify-between gap-2">
                <span className="text-[11px] text-[var(--text-muted)] font-medium tabular-nums">
                  {normalizedQuery
                    ? `${filteredPickerBooks.length} de ${books.length} libros`
                    : `${selectedCount} ${selectedCount === 1 ? 'libro en la saga' : 'libros en la saga'}`}
                </span>
                <button
                  type="button"
                  onClick={closeSagaPicker}
                  className="px-4 py-2 rounded-xl bg-[var(--accent-pink)] text-black text-xs font-bold cursor-pointer"
                >
                  Listo
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Modal de Auto-Organización por Carpetas, Autor o Serie */}
      {isAutoOrganizeOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm modal-animate"
          onClick={() => setIsAutoOrganizeOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#1a1726] border-2 border-purple-500/45 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsAutoOrganizeOpen(false)}
              className="absolute top-3.5 right-3.5 p-1.5 rounded-xl text-[var(--text-muted)] hover:text-white hover:bg-white/10 transition cursor-pointer"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 pr-6">
              <div className="w-11 h-11 rounded-2xl bg-[var(--accent-pink)]/15 border border-[var(--accent-pink)]/40 text-[var(--accent-pink)] flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-white">Organizar Carpetas y Libros</h3>
                <p className="text-[11px] text-[var(--text-muted)] leading-snug mt-0.5">
                  Agrupa automáticamente al escanear carpetas o desde los metadatos de tu biblioteca.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {([
                {
                  id: 'series',
                  icon: '📚',
                  title: 'Por Serie o Subcarpeta',
                  desc: 'Detecta sagas EPUB/Calibre, numeración en el título y nombres de subcarpetas.'
                },
                {
                  id: 'author',
                  icon: '✍️',
                  title: 'Por Autor',
                  desc: 'Crea una estantería por cada escritor usando sus metadatos o carpeta padre.'
                },
                {
                  id: 'both',
                  icon: '✨',
                  title: 'Autor y Serie juntos',
                  desc: 'Genera colecciones tanto para el autor como para la serie o carpeta.'
                },
                {
                  id: 'none',
                  icon: '🚫',
                  title: 'No agrupar automáticamente',
                  desc: 'Importa los archivos sin crear colecciones nuevas.'
                }
              ] as const).map((opt) => {
                const selected = folderOrganizeMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onFolderOrganizeModeChange?.(opt.id)}
                    className={`w-full p-3 rounded-2xl border text-left flex items-start gap-3 transition cursor-pointer ${
                      selected
                        ? 'bg-[var(--accent-purple)]/20 border-[var(--accent-pink)] text-white shadow-sm'
                        : 'bg-black/40 border-white/10 text-white/80 hover:bg-white/5 hover:border-white/25'
                    }`}
                  >
                    <span className="text-lg leading-none mt-0.5 shrink-0">{opt.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-white">{opt.title}</p>
                      <p className="text-[11px] text-[var(--text-muted)] leading-snug mt-0.5">{opt.desc}</p>
                    </div>
                    {selected && (
                      <span className="w-5 h-5 rounded-full bg-[var(--accent-pink)] text-black flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2 pt-1">
              {onOrganizeLibrary && folderOrganizeMode !== 'none' && (
                <button
                  type="button"
                  disabled={isOrganizingBusy}
                  onClick={async () => {
                    setIsOrganizingBusy(true);
                    try {
                      await onOrganizeLibrary(folderOrganizeMode);
                    } finally {
                      setIsOrganizingBusy(false);
                      setIsAutoOrganizeOpen(false);
                    }
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition cursor-pointer disabled:opacity-60"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {isOrganizingBusy ? 'Analizando biblioteca...' : 'Organizar Biblioteca Actual'}
                  </span>
                </button>
              )}

              <div className="grid grid-cols-2 gap-2">
                {onSyncFolder && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsAutoOrganizeOpen(false);
                      onSyncFolder();
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-black/50 border border-purple-400/40 hover:border-purple-400 text-purple-200 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <FolderSync className="w-3.5 h-3.5 shrink-0" />
                    <span>Escaneo Automático</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setIsAutoOrganizeOpen(false);
                    onTriggerUpload();
                  }}
                  className={`w-full py-2.5 px-3 rounded-xl bg-black/50 border border-[var(--accent-pink)]/40 hover:border-[var(--accent-pink)] text-pink-200 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    !onSyncFolder ? 'col-span-2' : ''
                  }`}
                >
                  <Search className="w-3.5 h-3.5 shrink-0" />
                  <span>Escaneo Manual</span>
                </button>
              </div>

              {onOpenWishlist && (
                <button
                  type="button"
                  onClick={() => {
                    setIsAutoOrganizeOpen(false);
                    onOpenWishlist();
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-black/50 border border-pink-400/40 hover:border-[var(--accent-pink)] text-white font-bold text-xs flex items-center justify-between gap-2 transition cursor-pointer"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <BookPlus className="w-4 h-4 text-[var(--accent-pink)] shrink-0" />
                    <span className="truncate">Lista de Deseos (Por conseguir)</span>
                  </span>
                  {wishlistCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[var(--accent-pink)]/20 text-[var(--accent-pink)] text-[10px] font-mono font-bold shrink-0">
                      {wishlistCount}
                    </span>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

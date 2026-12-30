import React, { useState, useMemo } from 'react';
import {
  Clock,
  BookOpen,
  Flame,
  Award,
  BarChart3,
  Sparkles,
  Plus,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  X,
  ArrowRight,
  BookMarked,
  BookPlus,
  Heart,
  Check,
  Search,
  Crown,
} from 'lucide-react';
import { ReadingAreaChart, ReadingBarChart } from './CustomReadingCharts';
import { ReadingStatusBookShelf } from './ReadingStatusBookShelf';
import { ReadingStatsData, Book, WishlistItem, VipFeatureReason, KidsModeConfig } from '../types';
import {
  getChartDataForDays,
  formatMinutes,
  generateDefaultStats,
  saveReadingStats,
  logReadingSession,
  resetReadingStatsToZero,
} from '../utils/stats';
import { computeKidsProgress, getKidsAgeGroupMeta } from '../utils/kidsMode';
import { resolveCoverGradient } from '../utils/db';
import { sanitizeImageUrl } from '../utils/sanitizeHtml';

interface StatsPanelProps {
  stats: ReadingStatsData;
  books: Book[];
  wishlist?: WishlistItem[];
  onUpdateStats: (newStats: ReadingStatsData) => void;
  onNavigateToLibrary: () => void;
  onOpenBook?: (book: Book) => void;
  onChangeBookCategory?: (id: string, category: Book['category']) => void;
  onAddManualBook?: (data: {
    title: string;
    author?: string;
    notes?: string;
    category: 'reading' | 'unread' | 'completed';
  }) => void;
  onCreateWishlistItem?: (item: Omit<WishlistItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onOpenWishlist?: () => void;
  onToggleWishlistAcquired?: (id: string) => void;
  isVip?: boolean;
  onOpenVipModal?: (reason?: VipFeatureReason) => void;
  kidsMode?: KidsModeConfig;
}

type StatsScreenTab = 'overview' | 'reading-status';
type ModalBookCategory = 'completed' | 'reading' | 'want-to-read';

const MODAL_CATEGORY_META: Record<
  ModalBookCategory,
  {
    title: string;
    subtitle: string;
    targetBookCategory: 'completed' | 'reading' | 'unread';
    headerBg: string;
    accentBorder: string;
    badgeText: string;
    emptyText: string;
  }
> = {
  completed: {
    title: 'LEÍDO',
    subtitle: 'El camino recorrido · Libros terminados',
    targetBookCategory: 'completed',
    headerBg: 'linear-gradient(135deg, #2b6770 0%, #173d44 100%)',
    accentBorder: 'border-[#5aa7b3]/50',
    badgeText: 'text-[#8ae0ec]',
    emptyText: 'Aún no tienes libros marcados como Leído.',
  },
  reading: {
    title: 'LEYENDO',
    subtitle: 'En el presente · Páginas en curso',
    targetBookCategory: 'reading',
    headerBg: 'linear-gradient(135deg, #ab5a42 0%, #713524 100%)',
    accentBorder: 'border-[#d6856c]/50',
    badgeText: 'text-[#f7c59f]',
    emptyText: 'Aún no tienes libros marcados como Leyendo.',
  },
  'want-to-read': {
    title: 'POR LEER',
    subtitle: 'Próximos destinos · Pendientes por descubrir',
    targetBookCategory: 'unread',
    headerBg: 'linear-gradient(135deg, #213757 0%, #0f1c2e 100%)',
    accentBorder: 'border-[#7c9fd4]/50',
    badgeText: 'text-[#b7d1f7]',
    emptyText: 'Aún no tienes libros pendientes en Por leer.',
  },
};

export const StatsPanel: React.FC<StatsPanelProps> = ({
  stats,
  books,
  wishlist = [],
  onUpdateStats,
  onNavigateToLibrary,
  onOpenBook,
  onChangeBookCategory,
  onAddManualBook,
  onCreateWishlistItem,
  onOpenWishlist,
  onToggleWishlistAcquired,
  isVip = false,
  onOpenVipModal,
  kidsMode,
}) => {
  const kidsProgress = useMemo(() => computeKidsProgress(stats), [stats]);
  const [activeScreen, setActiveScreen] = useState<StatsScreenTab>(
    isVip && !kidsMode?.enabled ? 'reading-status' : 'overview'
  );
  const [modalCategory, setModalCategory] = useState<ModalBookCategory | null>(null);
  const [timeframe, setTimeframe] = useState<7 | 14 | 30>(14);
  const [showResetModal, setShowResetModal] = useState<boolean>(false);
  const [showSampleModal, setShowSampleModal] = useState<boolean>(false);
  const [resetNotice, setResetNotice] = useState<string | null>(null);

  // Add/Manage modal form state
  const [manualTitle, setManualTitle] = useState('');
  const [manualAuthor, setManualAuthor] = useState('');
  const [manualNotes, setManualNotes] = useState('');
  const [wantDestination, setWantDestination] = useState<'shelf' | 'wishlist'>('shelf');
  const [libraryFilterQuery, setLibraryFilterQuery] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Chart data for selected timeframe
  const chartData = useMemo(() => {
    return getChartDataForDays(stats, timeframe);
  }, [stats, timeframe]);

  // Aggregate metrics
  const totalMinutes = useMemo(() => {
    return Object.values(stats.dailyRecords || {}).reduce((acc, curr) => acc + (curr?.minutes || 0), 0);
  }, [stats]);

  const totalPages = useMemo(() => {
    return Object.values(stats.dailyRecords || {}).reduce((acc, curr) => acc + (curr?.pages || 0), 0);
  }, [stats]);

  const timeframeMinutes = useMemo(() => {
    return chartData.reduce((acc, curr) => acc + curr.minutes, 0);
  }, [chartData]);

  const timeframePages = useMemo(() => {
    return chartData.reduce((acc, curr) => acc + curr.pages, 0);
  }, [chartData]);

  const dailyAverageMinutes = Math.round(timeframeMinutes / timeframe);
  const dailyAveragePages = Math.round((timeframePages / timeframe) * 10) / 10;

  const completedBooks = useMemo(
    () => books.filter((b) => b.category === 'completed'),
    [books]
  );
  const readingBooks = useMemo(
    () => books.filter((b) => b.category === 'reading'),
    [books]
  );
  const unreadBooks = useMemo(
    () => books.filter((b) => b.category === 'unread'),
    [books]
  );
  const pendingWishlist = useMemo(
    () => wishlist.filter((w) => !w.acquired),
    [wishlist]
  );

  const completedBooksCount = completedBooks.length;
  const readingBooksCount = readingBooks.length;
  const wantToReadCount = unreadBooks.length + pendingWishlist.length;
  const hasHistory = (stats.sessions && stats.sessions.length > 0) || totalMinutes > 0;

  const openCategoryModal = (cat: ModalBookCategory) => {
    if (!isVip && onOpenVipModal) {
      onOpenVipModal('reading_tracker');
      return;
    }
    setManualTitle('');
    setManualAuthor('');
    setManualNotes('');
    setLibraryFilterQuery('');
    setFormError(null);
    setWantDestination('shelf');
    setModalCategory(cat);
  };

  // Books currently in the selected modal category vs candidate books from shelf to move into it
  const currentModalBooks = useMemo(() => {
    if (!modalCategory) return [];
    if (modalCategory === 'completed') return completedBooks;
    if (modalCategory === 'reading') return readingBooks;
    return unreadBooks;
  }, [modalCategory, completedBooks, readingBooks, unreadBooks]);

  const candidateLibraryBooks = useMemo(() => {
    if (!modalCategory) return [];
    const targetCat = MODAL_CATEGORY_META[modalCategory].targetBookCategory;
    const q = libraryFilterQuery.trim().toLowerCase();
    return books
      .filter((b) => b.category !== targetCat)
      .filter((b) => {
        if (!q) return true;
        return (
          b.title.toLowerCase().includes(q) ||
          (b.author || '').toLowerCase().includes(q) ||
          (b.series || '').toLowerCase().includes(q)
        );
      });
  }, [books, modalCategory, libraryFilterQuery]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalCategory) return;
    const trimmedTitle = manualTitle.trim();
    if (!trimmedTitle) {
      setFormError('Escribe el título del libro que quieres añadir.');
      return;
    }

    if (modalCategory === 'want-to-read' && wantDestination === 'wishlist' && onCreateWishlistItem) {
      onCreateWishlistItem({
        title: trimmedTitle,
        author: manualAuthor.trim() || undefined,
        notes: manualNotes.trim() || undefined,
        priority: 'alta',
        format: 'cualquiera',
        acquired: false,
      });
      setResetNotice(`💫 "${trimmedTitle}" guardado en tu Lista de Deseos.`);
    } else if (onAddManualBook) {
      const targetCat = MODAL_CATEGORY_META[modalCategory].targetBookCategory;
      onAddManualBook({
        title: trimmedTitle,
        author: manualAuthor.trim() || undefined,
        notes: manualNotes.trim() || undefined,
        category: targetCat,
      });
      setResetNotice(`📚 "${trimmedTitle}" añadido a ${MODAL_CATEGORY_META[modalCategory].title}.`);
    }

    setManualTitle('');
    setManualAuthor('');
    setManualNotes('');
    setFormError(null);
    setTimeout(() => setResetNotice(null), 3500);
  };

  // Add a quick sample session
  const handleAddQuickSession = (mins: number, pgs: number) => {
    const targetBook = books[0] || { id: 'demo-neko-1', title: 'El Gato Negro' };
    const updated = logReadingSession(targetBook.id, targetBook.title, mins, pgs);
    onUpdateStats({ ...updated });
    setResetNotice(`Sesión registrada: +${mins} min y +${pgs} págs 📖`);
    setTimeout(() => setResetNotice(null), 3500);
  };

  // Reset all stats completely to zero (in-app modal confirmed)
  const handleConfirmResetStatsToZero = () => {
    const fresh = resetReadingStatsToZero();
    onUpdateStats(fresh);
    setShowResetModal(false);
    setResetNotice('✨ Todas las estadísticas se han borrado a cero. Se iniciarán automáticamente con tu primera lectura en la estantería.');
    setTimeout(() => setResetNotice(null), 6000);
  };

  // Reset to default sample history (in-app modal confirmed)
  const handleConfirmResetStatsDefault = () => {
    const def = generateDefaultStats();
    saveReadingStats(def);
    onUpdateStats(def);
    setShowSampleModal(false);
    setResetNotice('Historial de muestra de 14 días restaurado correctamente.');
    setTimeout(() => setResetNotice(null), 3500);
  };

  const renderShelfBookCard = (book: Book, mode: 'completed' | 'reading' | 'unread', index = 0) => {
    const safeCover = sanitizeImageUrl(book.coverImage);
    const gradient = resolveCoverGradient(book.coverGradient, index);
    const pct = Math.max(0, Math.min(100, Math.round(book.progressPercent || 0)));

    return (
      <div
        key={book.id}
        className="bg-black/40 border border-[var(--border-color)] hover:border-[var(--accent-pink)]/50 rounded-2xl p-2.5 sm:p-3 flex items-center gap-3 transition"
      >
        {/* Book Mini Cover */}
        <button
          type="button"
          onClick={() => {
            setModalCategory(null);
            onOpenBook?.(book);
          }}
          className="w-10 h-14 rounded-xl overflow-hidden shrink-0 border border-white/15 shadow-md flex items-center justify-center cursor-pointer active:scale-95 transition"
          style={
            safeCover
              ? { backgroundColor: '#12101a' }
              : { background: gradient }
          }
          title={`Abrir ${book.title}`}
        >
          {safeCover ? (
            <img
              src={safeCover}
              alt={book.title}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <span className="text-base drop-shadow">{book.emoji || '📖'}</span>
          )}
        </button>

        {/* Details */}
        <div className="flex-1 min-w-0">
          <button
            type="button"
            onClick={() => {
              setModalCategory(null);
              onOpenBook?.(book);
            }}
            className="text-left w-full cursor-pointer group"
          >
            <p className="font-bold text-xs sm:text-sm text-white group-hover:text-[var(--accent-pink)] truncate transition">
              {book.title}
            </p>
            <p className="text-[11px] text-[var(--text-muted)] truncate">
              {book.author || 'Autor desconocido'}
            </p>
          </button>

          {mode === 'reading' && (
            <div className="mt-1 space-y-1">
              <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)]">
                <span>Pág {book.currentPage || 1} de {book.totalPages || 1}</span>
                <span className="font-mono font-bold text-[var(--accent-pink)]">{pct}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[var(--accent-pink)] to-[var(--accent-purple)] transition-all"
                  style={{ width: `${Math.max(4, pct)}%` }}
                />
              </div>
            </div>
          )}

          {mode === 'completed' && (
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/35 text-[10px] font-bold text-emerald-200">
                <CheckCircle2 className="w-3 h-3" />
                <span>Leído 100%</span>
              </span>
              {book.favorite && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-lg bg-pink-500/20 text-[10px] text-pink-200">
                  <Heart className="w-2.5 h-2.5 fill-pink-400 text-pink-400" />
                </span>
              )}
            </div>
          )}

          {mode === 'unread' && (
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-purple-500/20 border border-purple-400/35 text-[10px] font-bold text-purple-200">
                <BookMarked className="w-3 h-3" />
                <span>Por leer</span>
              </span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-1 shrink-0">
          {onOpenBook && (
            <button
              type="button"
              onClick={() => {
                setModalCategory(null);
                onOpenBook(book);
              }}
              className="min-h-[30px] px-2.5 py-1 rounded-xl text-[11px] font-bold bg-[var(--accent-pink)]/20 border border-[var(--accent-pink)]/40 text-[var(--accent-pink)] hover:bg-[var(--accent-pink)] hover:text-black transition cursor-pointer"
            >
              {mode === 'reading' ? 'Seguir' : mode === 'unread' ? 'Leer' : 'Abrir'}
            </button>
          )}
          {onChangeBookCategory && (
            <button
              type="button"
              onClick={() => {
                if (mode === 'completed') onChangeBookCategory(book.id, 'reading');
                else if (mode === 'reading') onChangeBookCategory(book.id, 'completed');
                else onChangeBookCategory(book.id, 'reading');
              }}
              className="min-h-[26px] px-2 py-0.5 rounded-xl text-[10px] font-semibold bg-white/5 hover:bg-white/15 border border-white/10 text-[var(--text-muted)] hover:text-white transition cursor-pointer"
            >
              {mode === 'completed'
                ? 'Releer'
                : mode === 'reading'
                  ? '✓ Leído'
                  : 'Empezar'}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="p-3 sm:p-6 max-w-7xl mx-auto w-full flex-1 flex flex-col space-y-5">
      {/* Header Banner */}
      <div className="flex flex-col gap-4 bg-[var(--card-bg)] p-4 sm:p-6 rounded-3xl border border-[var(--border-color)] shadow-2xl relative overflow-hidden">
        {/* Glow ambient decoration */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--accent-pink)]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="cat-ears-badge w-8 h-8 rounded-xl bg-gradient-to-tr from-[var(--accent-pink)] to-[var(--accent-purple)] flex items-center justify-center text-sm shadow-md shrink-0">
                📊
              </span>
              <h2 className="dark-reborn-title text-xl sm:text-2xl font-bold text-[var(--accent-pink)]">
                Estadísticas de Lectura
              </h2>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Tu progreso de leído, leyendo, por leer y hábitos diarios de lectura
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2 z-10">
            {activeScreen === 'overview' && (
              <>
                <div className="flex bg-black/50 p-1 rounded-xl border border-[var(--border-color)]">
                  <button
                    type="button"
                    onClick={() => setTimeframe(7)}
                    className={`px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                      timeframe === 7
                        ? 'bg-[var(--accent-pink)] text-black shadow-sm'
                        : 'text-[var(--text-muted)] hover:text-white'
                    }`}
                  >
                    7 Días
                  </button>
                  <button
                    type="button"
                    onClick={() => setTimeframe(14)}
                    className={`px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                      timeframe === 14
                        ? 'bg-[var(--accent-pink)] text-black shadow-sm'
                        : 'text-[var(--text-muted)] hover:text-white'
                    }`}
                  >
                    14 Días
                  </button>
                  <button
                    type="button"
                    onClick={() => setTimeframe(30)}
                    className={`px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                      timeframe === 30
                        ? 'bg-[var(--accent-pink)] text-black shadow-sm'
                        : 'text-[var(--text-muted)] hover:text-white'
                    }`}
                  >
                    30 Días
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleAddQuickSession(20, 10)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--accent-purple)]/20 border border-[var(--accent-purple)]/40 text-[var(--accent-purple)] hover:bg-[var(--accent-purple)] hover:text-black transition flex items-center gap-1.5 cursor-pointer"
                  title="Registrar una sesión de lectura rápida de 20 min"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+20 min</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowResetModal(true)}
                  className="px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-950/40 border border-red-500/40 text-red-300 hover:bg-red-900/60 hover:text-white transition flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
                  title="Reiniciar a cero todas las estadísticas y registros de lectura"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reiniciar a Cero</span>
                </button>
              </>
            )}

            {activeScreen === 'reading-status' && onOpenWishlist && (
              <button
                type="button"
                onClick={onOpenWishlist}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-cute font-bold bg-gradient-to-r from-[var(--accent-pink)] to-[var(--accent-purple)] text-black shadow-lg hover:opacity-95 transition flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <BookPlus className="w-3.5 h-3.5 shrink-0" />
                <span>Lista de Deseos ({pendingWishlist.length})</span>
              </button>
            )}
          </div>
        </div>

        {/* Dedicated Screen Switcher Tabs (Mobile-Friendly) */}
        <div className="z-10 grid grid-cols-1 sm:grid-cols-2 gap-2 bg-black/45 p-1.5 rounded-2xl border border-[var(--border-color)]">
          <button
            type="button"
            onClick={() => setActiveScreen('reading-status')}
            className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
              activeScreen === 'reading-status'
                ? 'bg-[var(--accent-purple)] text-black shadow-md'
                : 'text-[var(--text-muted)] hover:text-white hover:bg-white/5'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span className="truncate">Leído · Leyendo · Por Leer</span>
            {!isVip ? (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                  activeScreen === 'reading-status'
                    ? 'bg-black/25 text-black'
                    : 'bg-amber-400/20 border border-amber-400/40 text-amber-300'
                }`}
              >
                VIP 👑
              </span>
            ) : (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                  activeScreen === 'reading-status'
                    ? 'bg-black/20 text-black'
                    : 'bg-white/10 text-white'
                }`}
              >
                {completedBooksCount + readingBooksCount + wantToReadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveScreen('overview')}
            className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
              activeScreen === 'overview'
                ? 'bg-[var(--accent-pink)] text-black shadow-md'
                : 'text-[var(--text-muted)] hover:text-white hover:bg-white/5'
            }`}
          >
            <BarChart3 className="w-4 h-4 shrink-0" />
            <span>Gráficos, Tiempo y Racha</span>
          </button>
        </div>
      </div>

      {/* Reset notification toast/banner */}
      {resetNotice && (
        <div className="bg-gradient-to-r from-pink-950/60 via-purple-950/60 to-pink-950/60 border border-[var(--accent-pink)]/40 text-pink-200 px-4 py-3 rounded-2xl flex items-center justify-between text-xs animate-popIn shadow-xl">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--accent-pink)] shrink-0" />
            <span className="font-medium">{resetNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setResetNotice(null)}
            className="text-pink-300 hover:text-white p-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {activeScreen === 'reading-status' ? (
        /* SCREEN 1: ONLY the 3 Illustrated Hardcover Books on Sunlit Wooden Desk (Click any book to add/manage - VIP) */
        <div className="space-y-4">
          {!isVip && (
            <div className="bg-[var(--card-bg)] border-2 border-amber-400/50 rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xl">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-pink-500 text-black flex items-center justify-center shrink-0 shadow">
                  <Crown className="w-5 h-5 fill-black" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-amber-300 truncate">
                    Control Visual Leído · Leyendo · Por Leer (VIP 👑)
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] leading-snug">
                    Función exclusiva para miembros del Club VIP ($2/mes). Toca cualquier libro para desbloquear.
                  </p>
                </div>
              </div>
              {onOpenVipModal && (
                <button
                  type="button"
                  onClick={() => onOpenVipModal('reading_tracker')}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-pink-500 text-black font-extrabold text-xs shrink-0 cursor-pointer hover:opacity-95 active:scale-95 transition"
                >
                  Desbloquear VIP 👑
                </button>
              )}
            </div>
          )}

          <ReadingStatusBookShelf
            completedCount={completedBooksCount}
            readingCount={readingBooksCount}
            wantToReadCount={wantToReadCount}
            selectedStatus={modalCategory || 'all'}
            isVip={isVip}
            onSelectStatus={(status) => {
              if (status !== 'all') {
                openCategoryModal(status);
              }
            }}
          />
        </div>
      ) : (
        /* SCREEN 2: Overview, Charts & Recent Sessions */
        <>
          {/* Clean Install / Zero State Banner */}
          {!hasHistory && (
            <div className="bg-gradient-to-br from-[var(--card-bg)] via-black/60 to-[var(--card-bg)] border border-[var(--accent-pink)]/40 rounded-3xl p-5 sm:p-6 shadow-2xl relative overflow-hidden">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4 text-center sm:text-left">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[var(--accent-pink)] to-[var(--accent-purple)] text-black flex items-center justify-center text-2xl shadow-lg shrink-0">
                    ✨
                  </div>
                  <div>
                    <h3 className="dark-reborn-font font-bold text-base text-[var(--accent-pink)]">
                      Estadísticas en Blanco
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] mt-1 max-w-xl">
                      Aún no hay lecturas registradas. Tan pronto abras cualquier libro de tu estantería y leas tus primeras páginas, aquí comenzarán a guardarse tu tiempo, páginas y racha diaria.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onNavigateToLibrary}
                  className="px-4 py-2.5 rounded-xl bg-[var(--accent-pink)] text-black font-cute font-bold text-xs shadow-lg hover:opacity-90 active:scale-95 transition flex items-center gap-2 shrink-0 cursor-pointer"
                >
                  <span>Abrir Mi Estantería</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>
              </div>
            </div>
          )}

          {/* Kids/Teen Badges Shelf (computed purely from real readingStats) */}
          {kidsMode?.enabled && (
            <section className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-3xl p-4 sm:p-6 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold text-base text-white flex items-center gap-2">
                    <span>{getKidsAgeGroupMeta(kidsMode.ageGroup).emoji}</span>
                    <span>Tus Insignias y Stickers de Lectura</span>
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5 tabular-nums">
                    Nivel {kidsProgress.level} · {kidsProgress.levelTitle} · {kidsProgress.xp} pts · {kidsProgress.unlockedCount}/{kidsProgress.badges.length} insignias desbloqueadas
                  </p>
                </div>
                <div className="w-full sm:w-44 h-2.5 rounded-full bg-black/25 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(4, Math.round((kidsProgress.xpInLevel / kidsProgress.xpForNextLevel) * 100))}%`,
                      background: 'linear-gradient(90deg, var(--accent-pink), var(--accent-purple))',
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {kidsProgress.badges.map((badge) => (
                  <div
                    key={badge.id}
                    className={`rounded-2xl border p-3 flex flex-col gap-1.5 transition ${
                      badge.unlocked
                        ? 'border-[var(--accent-pink)]/60 bg-[var(--accent-pink)]/10'
                        : 'border-[var(--border-color)] bg-black/20 opacity-80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-2xl leading-none ${badge.unlocked ? '' : 'grayscale opacity-50'}`}
                        aria-hidden="true"
                      >
                        {badge.emoji}
                      </span>
                      <span
                        className={`text-[10px] font-bold tabular-nums ${
                          badge.unlocked ? 'text-emerald-300' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {badge.unlocked ? 'Lista' : `${badge.progress}%`}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-white leading-tight">{badge.title}</div>
                    <div className="text-[11px] text-[var(--text-muted)] leading-snug">{badge.goal}</div>
                    <div className="mt-1 h-1.5 w-full rounded-full bg-black/25 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${badge.progress}%`,
                          background: badge.unlocked
                            ? '#22c55e'
                            : 'var(--accent-purple)',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 4 Summary Metric Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* Card 1: Total Reading Time */}
            <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-4 shadow-xl flex flex-col justify-between hover:border-[var(--accent-pink)] transition group">
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-2">
                <span className="font-cute">Tiempo Total</span>
                <div className="w-8 h-8 rounded-xl bg-[var(--accent-pink)]/15 border border-[var(--accent-pink)]/30 flex items-center justify-center text-[var(--accent-pink)]">
                  <Clock className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className="dark-reborn-font text-xl sm:text-2xl font-bold text-white group-hover:text-[var(--accent-pink)] transition">
                  {formatMinutes(totalMinutes)}
                </div>
                <p className="text-[11px] text-[var(--accent-purple)] mt-1 flex items-center gap-1">
                  <span>Promedio:</span>
                  <span className="font-mono font-bold">{dailyAverageMinutes} min/día</span>
                </p>
              </div>
            </div>

            {/* Card 2: Total Pages Read */}
            <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-4 shadow-xl flex flex-col justify-between hover:border-[var(--accent-purple)] transition group">
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-2">
                <span className="font-cute">Páginas Leídas</span>
                <div className="w-8 h-8 rounded-xl bg-[var(--accent-purple)]/15 border border-[var(--accent-purple)]/30 flex items-center justify-center text-[var(--accent-purple)]">
                  <BookOpen className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className="dark-reborn-font text-xl sm:text-2xl font-bold text-white group-hover:text-[var(--accent-purple)] transition">
                  {totalPages} <span className="text-xs font-normal opacity-80">págs</span>
                </div>
                <p className="text-[11px] text-[var(--accent-pink)] mt-1 flex items-center gap-1">
                  <span>Ritmo:</span>
                  <span className="font-mono font-bold">{dailyAveragePages} págs/día</span>
                </p>
              </div>
            </div>

            {/* Card 3: Reading Streak */}
            <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-4 shadow-xl flex flex-col justify-between hover:border-amber-400 transition group">
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-2">
                <span className="font-cute">Racha de Lectura</span>
                <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Flame className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className="dark-reborn-font text-xl sm:text-2xl font-bold text-amber-300 flex items-center gap-1.5">
                  <span>{stats.currentStreak} días</span>
                  <span className="text-base">🔥🐾</span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)] mt-1">
                  Récord histórico: <strong className="text-white">{stats.longestStreak} días</strong>
                </p>
              </div>
            </div>

            {/* Card 4: Books Progress (Clickable to switch to the 3 books) */}
            <button
              type="button"
              onClick={() => setActiveScreen('reading-status')}
              className="text-left bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-4 shadow-xl flex flex-col justify-between hover:border-emerald-400 transition group cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)] mb-2 w-full">
                <span className="font-cute">Progreso de Biblioteca</span>
                <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Award className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className="dark-reborn-font text-xl sm:text-2xl font-bold text-emerald-300">
                  {completedBooksCount} <span className="text-xs font-normal text-[var(--text-muted)]">leídos</span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)] mt-1">
                  {readingBooksCount} leyendo · {wantToReadCount} por leer
                </p>
              </div>
            </button>
          </div>

          {/* Main Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 1: Daily Reading Time (AreaChart) */}
            <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-3xl p-4 sm:p-5 shadow-2xl flex flex-col">
              <div className="flex items-center justify-between mb-4 gap-2">
                <div className="min-w-0">
                  <h3 className="dark-reborn-font text-sm sm:text-base font-bold text-[var(--accent-pink)] flex items-center gap-2">
                    <span>⏱️</span> Tiempo de Lectura Diario
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Minutos invertidos por día en los últimos {timeframe} días
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-[var(--accent-pink)] bg-black/40 px-2.5 py-1 rounded-xl border border-[var(--border-color)] shrink-0">
                  Total: {formatMinutes(timeframeMinutes)}
                </span>
              </div>

              <div className="w-full pt-2">
                <ReadingAreaChart data={chartData} height={240} />
              </div>
            </div>

            {/* Chart 2: Pages Read per Day (BarChart) */}
            <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-3xl p-4 sm:p-5 shadow-2xl flex flex-col">
              <div className="flex items-center justify-between mb-4 gap-2">
                <div className="min-w-0">
                  <h3 className="dark-reborn-font text-sm sm:text-base font-bold text-[var(--accent-purple)] flex items-center gap-2">
                    <span>📖</span> Páginas Leídas por Día
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Cantidad de páginas completadas cada jornada
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-[var(--accent-purple)] bg-black/40 px-2.5 py-1 rounded-xl border border-[var(--border-color)] shrink-0">
                  Total: {timeframePages} págs
                </span>
              </div>

              <div className="w-full pt-2">
                <ReadingBarChart data={chartData} height={240} />
              </div>
            </div>
          </div>

          {/* Recent Reading Sessions Log Table */}
          <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-3xl p-4 sm:p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="text-lg">🐾</span>
                <h3 className="dark-reborn-font font-bold text-sm sm:text-base text-[var(--accent-pink)]">
                  Sesiones de Lectura Recientes
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setShowSampleModal(true)}
                className="text-[11px] text-[var(--text-muted)] hover:text-white flex items-center gap-1 transition cursor-pointer"
                title="Restaurar historial de muestra de 14 días"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Restaurar muestra</span>
              </button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {!stats.sessions || stats.sessions.length === 0 ? (
                <div className="p-8 text-center bg-black/20 rounded-2xl border border-white/5 flex flex-col items-center justify-center">
                  <span className="text-3xl mb-2">🐾</span>
                  <p className="font-cute font-bold text-sm text-[var(--accent-pink)]">
                    Sin lecturas registradas aún
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-1 max-w-sm">
                    Tu historial está en blanco. Abre cualquier libro de tu estantería y lee unas páginas: tu primera sesión se registrará aquí automáticamente.
                  </p>
                </div>
              ) : (
                stats.sessions.slice(0, 10).map((sess) => {
                  const dateStr = new Date(sess.timestamp).toLocaleDateString('es-ES', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  });

                  return (
                    <div
                      key={sess.id}
                      className="bg-black/35 border border-[var(--border-color)] hover:border-[var(--accent-pink)]/40 rounded-xl p-3 flex items-center justify-between gap-3 transition text-xs"
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <span className="text-base">📖</span>
                        <div className="truncate">
                          <p className="font-bold text-white truncate max-w-xs sm:max-w-md">
                            {sess.bookTitle}
                          </p>
                          <p className="text-[10px] text-[var(--text-muted)]">{dateStr}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="bg-[var(--accent-purple)]/15 border border-[var(--accent-purple)]/30 text-[var(--accent-purple)] px-2.5 py-0.5 rounded-lg text-[11px] font-mono font-bold">
                          {sess.pagesRead} págs
                        </span>
                        <span className="bg-[var(--accent-pink)]/15 border border-[var(--accent-pink)]/30 text-[var(--accent-pink)] px-2.5 py-0.5 rounded-lg text-[11px] font-mono font-bold">
                          {sess.minutes} min
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}

      {/* MODAL: Add & Manage Books for LEÍDO / LEYENDO / POR LEER */}
      {modalCategory && (() => {
        const meta = MODAL_CATEGORY_META[modalCategory];
        return (
          <div
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 modal-animate"
            onClick={() => setModalCategory(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-lg max-h-[90dvh] overflow-y-auto bg-[var(--card-bg)] border-2 ${meta.accentBorder} rounded-3xl shadow-2xl overflow-hidden flex flex-col`}
            >
              {/* Colored Hardcover Header */}
              <div
                className="p-4 sm:p-5 flex items-center justify-between gap-3 relative"
                style={{ background: meta.headerBg }}
              >
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-widest text-[#f7ebd4]/80 font-bold">
                    Añadir o gestionar libros
                  </p>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold tracking-wider text-[#f7ebd4]">
                    {meta.title}
                  </h3>
                  <p className="text-[11px] text-[#f7ebd4]/85 truncate">{meta.subtitle}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setModalCategory(null)}
                  className="p-2 rounded-xl bg-black/25 hover:bg-black/45 text-[#f7ebd4] transition cursor-pointer shrink-0"
                  aria-label="Cerrar"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 sm:p-5 space-y-5 overflow-y-auto">
                {/* 1. Manual Add Form */}
                <form
                  onSubmit={handleManualSubmit}
                  className="bg-black/35 border border-white/10 rounded-2xl p-3.5 sm:p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Plus className="w-3.5 h-3.5 text-[var(--accent-pink)]" />
                      <span>Añadir libro manualmente a {meta.title}</span>
                    </p>
                  </div>

                  {formError && (
                    <div className="bg-red-950/50 border border-red-500/40 text-red-200 text-xs rounded-xl px-3 py-2">
                      {formError}
                    </div>
                  )}

                  {modalCategory === 'want-to-read' && onCreateWishlistItem && (
                    <div className="grid grid-cols-2 gap-1.5 bg-black/45 p-1 rounded-xl border border-white/10">
                      <button
                        type="button"
                        onClick={() => setWantDestination('shelf')}
                        className={`min-h-[34px] px-2 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                          wantDestination === 'shelf'
                            ? 'bg-[var(--accent-purple)] text-black'
                            : 'text-[var(--text-muted)] hover:text-white'
                        }`}
                      >
                        📚 En estantería (Por leer)
                      </button>
                      <button
                        type="button"
                        onClick={() => setWantDestination('wishlist')}
                        className={`min-h-[34px] px-2 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                          wantDestination === 'wishlist'
                            ? 'bg-[var(--accent-pink)] text-black'
                            : 'text-[var(--text-muted)] hover:text-white'
                        }`}
                      >
                        💫 En Lista de Deseos
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={manualTitle}
                      onChange={(e) => {
                        setManualTitle(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      placeholder="Título del libro *"
                      maxLength={180}
                      className="w-full min-h-[40px] bg-black/50 border border-[var(--border-color)] focus:border-[var(--accent-pink)] rounded-xl px-3 py-2 text-xs text-white placeholder:text-[var(--text-muted)] outline-none transition"
                    />
                    <input
                      type="text"
                      value={manualAuthor}
                      onChange={(e) => setManualAuthor(e.target.value)}
                      placeholder="Autor/a (opcional)"
                      maxLength={120}
                      className="w-full min-h-[40px] bg-black/50 border border-[var(--border-color)] focus:border-[var(--accent-pink)] rounded-xl px-3 py-2 text-xs text-white placeholder:text-[var(--text-muted)] outline-none transition"
                    />
                  </div>

                  <input
                    type="text"
                    value={manualNotes}
                    onChange={(e) => setManualNotes(e.target.value)}
                    placeholder="Notas o saga (opcional)"
                    maxLength={400}
                    className="w-full min-h-[38px] bg-black/50 border border-[var(--border-color)] focus:border-[var(--accent-pink)] rounded-xl px-3 py-2 text-xs text-white placeholder:text-[var(--text-muted)] outline-none transition"
                  />

                  <button
                    type="submit"
                    className="w-full min-h-[40px] px-4 py-2 rounded-xl text-xs font-cute font-bold bg-gradient-to-r from-[var(--accent-pink)] to-[var(--accent-purple)] text-black shadow-lg hover:opacity-95 active:scale-95 transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    <span>Añadir a {meta.title}</span>
                  </button>
                </form>

                {/* 2. Quick-Assign from Existing Library Books */}
                {candidateLibraryBooks.length > 0 && onChangeBookCategory && (
                  <div className="space-y-2.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <p className="text-xs font-bold text-white">
                        O elige uno de tu estantería ({candidateLibraryBooks.length})
                      </p>
                      <div className="relative w-full sm:w-48">
                        <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={libraryFilterQuery}
                          onChange={(e) => setLibraryFilterQuery(e.target.value)}
                          placeholder="Filtrar libros..."
                          className="w-full min-h-[34px] bg-black/45 border border-white/10 focus:border-[var(--accent-pink)] rounded-xl pl-8 pr-3 py-1 text-[11px] text-white placeholder:text-[var(--text-muted)] outline-none transition"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                      {candidateLibraryBooks.map((b) => (
                        <div
                          key={b.id}
                          className="bg-black/30 border border-white/10 rounded-xl px-3 py-2 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-white truncate">{b.title}</p>
                            <p className="text-[10px] text-[var(--text-muted)] truncate">
                              {b.author || 'Autor desconocido'}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              onChangeBookCategory(b.id, meta.targetBookCategory);
                              setResetNotice(`✨ "${b.title}" movido a ${meta.title}.`);
                              setTimeout(() => setResetNotice(null), 3000);
                            }}
                            className="min-h-[30px] px-2.5 py-1 rounded-lg bg-[var(--accent-pink)]/20 hover:bg-[var(--accent-pink)] border border-[var(--accent-pink)]/40 text-[var(--accent-pink)] hover:text-black text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer transition"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Añadir</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. Current Books in this Category */}
                <div className="space-y-2.5 pt-2 border-t border-white/10">
                  <div className="flex items-center justify-between">
                    <p className={`text-xs font-bold ${meta.badgeText}`}>
                      Guardados en {meta.title} ({modalCategory === 'want-to-read' ? wantToReadCount : currentModalBooks.length})
                    </p>
                    {modalCategory === 'want-to-read' && onOpenWishlist && (
                      <button
                        type="button"
                        onClick={() => {
                          setModalCategory(null);
                          onOpenWishlist();
                        }}
                        className="text-[11px] text-[var(--accent-pink)] hover:underline font-semibold cursor-pointer"
                      >
                        Abrir Lista de Deseos
                      </button>
                    )}
                  </div>

                  {currentModalBooks.length === 0 && (modalCategory !== 'want-to-read' || pendingWishlist.length === 0) ? (
                    <p className="text-xs text-[var(--text-muted)] bg-black/25 rounded-xl p-4 text-center border border-white/5">
                      {meta.emptyText}
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {currentModalBooks.map((b, idx) =>
                        renderShelfBookCard(b, meta.targetBookCategory, idx)
                      )}

                      {modalCategory === 'want-to-read' &&
                        pendingWishlist.map((item) => (
                          <div
                            key={item.id}
                            className="bg-black/35 border border-pink-500/25 rounded-2xl p-2.5 flex items-center justify-between gap-2.5"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="font-bold text-xs text-white truncate">{item.title}</p>
                              <p className="text-[11px] text-[var(--text-muted)] truncate">
                                {[item.author, 'Lista de deseos'].filter(Boolean).join(' · ')}
                              </p>
                            </div>
                            {onToggleWishlistAcquired && (
                              <button
                                type="button"
                                onClick={() => onToggleWishlistAcquired(item.id)}
                                className="min-h-[30px] px-2.5 py-1 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-200 text-[10px] font-bold flex items-center gap-1 shrink-0 cursor-pointer transition"
                              >
                                <Check className="w-3 h-3" />
                                <span>Conseguido</span>
                              </button>
                            )}
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL 1: In-App Confirmation to Reset Stats to Zero */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[var(--card-bg)] border border-red-500/40 rounded-3xl max-w-md w-full shadow-2xl p-6 animate-popIn">
            <div className="flex items-center gap-3 text-red-400 mb-4">
              <div className="w-10 h-10 rounded-2xl bg-red-950/60 border border-red-500/50 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="dark-reborn-font font-bold text-base sm:text-lg text-white">
                  ¿Reiniciar Estadísticas a Cero?
                </h3>
                <p className="text-xs text-red-300">
                  Borrado de datos e inicio limpio
                </p>
              </div>
            </div>

            <p className="text-xs text-[var(--text-main)] mb-3 leading-relaxed">
              Esta acción borrará <strong className="text-white">todos los minutos leídos, páginas acumuladas, rachas y sesiones previas</strong>.
            </p>
            <p className="text-xs text-[var(--text-muted)] mb-6 bg-black/40 p-3 rounded-xl border border-white/5">
              ✨ <strong>Comportamiento como al instalar:</strong> Los datos quedarán en blanco y comenzarán a computarse automáticamente desde el <span className="text-[var(--accent-pink)]">Día 1</span> en cuanto abras un libro y comiences tu primera lectura.
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[var(--text-muted)] hover:text-white bg-black/40 border border-[var(--border-color)] transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmResetStatsToZero}
                className="px-4 py-2 rounded-xl text-xs font-cute font-bold bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white shadow-lg active:scale-95 transition flex items-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Sí, Borrar y Reiniciar a 0</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: In-App Confirmation to Restore Sample History */}
      {showSampleModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[var(--card-bg)] border border-[var(--accent-purple)]/40 rounded-3xl max-w-md w-full shadow-2xl p-6 animate-popIn">
            <div className="flex items-center gap-3 text-[var(--accent-purple)] mb-4">
              <div className="w-10 h-10 rounded-2xl bg-[var(--accent-purple)]/20 border border-[var(--accent-purple)]/40 flex items-center justify-center shrink-0">
                <RotateCcw className="w-5 h-5 text-[var(--accent-purple)]" />
              </div>
              <div>
                <h3 className="dark-reborn-font font-bold text-base sm:text-lg text-white">
                  Restaurar Muestra de 14 Días
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Carga datos de demostración
                </p>
              </div>
            </div>

            <p className="text-xs text-[var(--text-main)] mb-6 leading-relaxed">
              ¿Deseas restaurar las estadísticas con el historial de muestra de 14 días para visualizar gráficos y rachas completas?
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowSampleModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[var(--text-muted)] hover:text-white bg-black/40 border border-[var(--border-color)] transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmResetStatsDefault}
                className="px-4 py-2 rounded-xl text-xs font-cute font-bold bg-[var(--accent-purple)] text-black shadow-lg hover:opacity-90 active:scale-95 transition flex items-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Restaurar Muestra</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

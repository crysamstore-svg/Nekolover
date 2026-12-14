import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Heart,
  Edit3,
  Check,
  X,
  RefreshCw,
  Loader2,
  Bookmark as BookmarkIcon,
  Quote as QuoteIcon,
  FolderHeart,
  Plus,
  Globe,
  Search,
  NotebookPen
} from 'lucide-react';
import { Book, BookCollection } from '../types';
import { resolveCoverGradient, normalizeBookEmoji } from '../utils/db';
import { sanitizeImageUrl } from '../utils/sanitizeHtml';
import {
  PublicBookCandidate,
  applyCandidateToBook,
  cleanBookSearchParts,
  extractMetadataFromBookFile,
  isGenericAuthor,
  searchPublicBookCatalogWithStatus
} from '../utils/bookMetadata';

interface BookDetailModalProps {
  book: Book;
  collections?: BookCollection[];
  onToggleBookCollection?: (bookId: string, collectionId: string) => void;
  onCreateCollection?: (name: string, emoji: string) => BookCollection | void;
  quotesCountForBook: number;
  bookmarksCountForBook: number;
  journalCountForBook?: number;
  onClose: () => void;
  onEnterReader: (book: Book) => void;
  onOpenJournalForBook?: (book: Book) => void;
  isVip?: boolean;
  onUpdateBook: (updated: Book, toastMsg?: string) => void;
  onToggleFavorite: (id: string, e: React.MouseEvent) => void;
  onChangeCategory: (id: string, category: 'reading' | 'unread' | 'completed' | 'abandoned', e?: React.MouseEvent) => void;
}

export const BookDetailModal: React.FC<BookDetailModalProps> = ({
  book,
  collections = [],
  onToggleBookCollection,
  onCreateCollection,
  quotesCountForBook,
  bookmarksCountForBook,
  journalCountForBook = 0,
  onClose,
  onEnterReader,
  onOpenJournalForBook,
  isVip = false,
  onUpdateBook,
  onToggleFavorite,
  onChangeCategory
}) => {
  const [imgError, setImgError] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractAttemptedEmpty, setExtractAttemptedEmpty] = useState(false);

  // Manual edit state
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(book.title);
  const [editAuthor, setEditAuthor] = useState(book.author);
  const [editGenres, setEditGenres] = useState((book.genres || []).join(', '));
  const [editYear, setEditYear] = useState(book.publishedYear || '');
  const [editPublisher, setEditPublisher] = useState(book.publisher || '');
  const [editSeries, setEditSeries] = useState(book.series || '');
  const [editDescription, setEditDescription] = useState(book.description || '');
  const [expandBio, setExpandBio] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [showNewCollectionInput, setShowNewCollectionInput] = useState(false);

  // Internet catalog search state (Portada y Sinopsis desde Internet)
  const initialCleanParts = cleanBookSearchParts(book.title, book.author);
  const defaultInternetQuery = [initialCleanParts.title, initialCleanParts.author].filter(Boolean).join(' ');
  const [isWebSearchOpen, setIsWebSearchOpen] = useState(false);
  const [webQuery, setWebQuery] = useState(defaultInternetQuery);
  const [isSearchingWeb, setIsSearchingWeb] = useState(false);
  const [webCandidates, setWebCandidates] = useState<PublicBookCandidate[]>([]);
  const [webSearchDone, setWebSearchDone] = useState(false);
  const [webNetworkError, setWebNetworkError] = useState(false);

  const autoExtractedIdRef = useRef<string | null>(null);

  useEffect(() => {
    setImgError(false);
    setEditTitle(book.title);
    setEditAuthor(book.author);
    setEditGenres((book.genres || []).join(', '));
    setEditYear(book.publishedYear || '');
    setEditPublisher(book.publishedYear ? book.publisher || '' : book.publisher || '');
    setEditSeries(book.series || '');
    setEditDescription(book.description || '');
    const parts = cleanBookSearchParts(book.title, book.author);
    setWebQuery([parts.title, parts.author].filter(Boolean).join(' '));
  }, [book]);

  // Escape key closes modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  // Extract cover, synopsis and metadata from local book file and/or internet when missing
  useEffect(() => {
    if (book.type === 'demo') return;
    if (book.metadataSource === 'manual') return;
    if (autoExtractedIdRef.current === book.id) return;

    const needsExtraction =
      !book.description ||
      !book.coverImage ||
      isGenericAuthor(book.author);

    if (!needsExtraction) return;

    autoExtractedIdRef.current = book.id;
    let cancelled = false;

    const runExtract = async () => {
      setIsExtracting(true);
      setExtractAttemptedEmpty(false);

      const { updated } = await extractMetadataFromBookFile(book);
      if (cancelled) return;

      let workingBook = updated;
      if (
        (!workingBook.coverImage || !workingBook.description) &&
        typeof navigator !== 'undefined' &&
        navigator.onLine !== false
      ) {
        try {
          const { candidates } = await searchPublicBookCatalogWithStatus(
            workingBook.title,
            workingBook.author
          );
          if (!cancelled && candidates.length > 0) {
            workingBook = applyCandidateToBook(workingBook, candidates[0], false);
          }
        } catch {
          // Optional internet fallback
        }
      }

      if (cancelled) return;
      if (!workingBook.description) {
        setExtractAttemptedEmpty(true);
      }

      onUpdateBook(workingBook);
      setIsExtracting(false);
    };

    void runExtract();

    return () => {
      cancelled = true;
    };
  }, [book, onUpdateBook]);

  const handleReextractFromBook = async () => {
    if (book.type === 'demo') return;
    setIsExtracting(true);
    setExtractAttemptedEmpty(false);
    const { updated, extracted } = await extractMetadataFromBookFile(book, { force: true });
    setImgError(false);
    if (!updated.description) {
      setExtractAttemptedEmpty(true);
    }
    onUpdateBook(
      updated,
      extracted
        ? '📚 Portada y sinopsis actualizadas desde el libro.'
        : 'Este archivo no contiene más datos incrustados.'
    );
    setIsExtracting(false);
  };

  const handleSearchInternet = async (overrideQuery?: string) => {
    const q = (overrideQuery ?? webQuery).trim();
    if (q.length < 2) return;
    setIsWebSearchOpen(true);
    setIsSearchingWeb(true);
    setWebSearchDone(false);
    setWebNetworkError(false);

    const { candidates, networkError } = await searchPublicBookCatalogWithStatus(
      book.title,
      book.author,
      q
    );
    setWebCandidates(candidates);
    setWebNetworkError(networkError);
    setWebSearchDone(true);
    setIsSearchingWeb(false);
  };

  const handleApplyInternetCandidate = (
    cand: PublicBookCandidate,
    mode: 'both' | 'cover' | 'synopsis'
  ) => {
    let nextBook: Book;
    let toast = '';

    if (mode === 'cover') {
      nextBook = {
        ...book,
        coverImage: cand.coverImage || book.coverImage,
        metadataSource: 'public_api',
        metadataFetchedAt: Date.now()
      };
      toast = cand.coverImage
        ? '🖼️ Portada actualizada desde Internet.'
        : 'Este resultado no tiene imagen de portada disponible.';
    } else if (mode === 'synopsis') {
      nextBook = {
        ...book,
        description: cand.description || book.description,
        genres: cand.genres.length > 0 ? cand.genres : book.genres,
        publisher: cand.publisher || book.publisher,
        publishedYear: cand.publishedYear || book.publishedYear,
        metadataSource: 'public_api',
        metadataFetchedAt: Date.now()
      };
      toast = cand.description
        ? '📝 Sinopsis actualizada desde Internet.'
        : 'Este resultado no incluye sinopsis.';
    } else {
      nextBook = applyCandidateToBook(book, cand, true);
      toast = '🌐 Portada y sinopsis actualizadas desde Internet.';
    }

    setImgError(false);
    setExtractAttemptedEmpty(false);
    onUpdateBook(nextBook, toast);
    if (mode === 'both') {
      setIsWebSearchOpen(false);
    }
  };

  const handleSaveManualEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedGenres = editGenres
      .split(',')
      .map((g) => g.trim())
      .filter((g) => g.length > 0)
      .slice(0, 6);

    onUpdateBook(
      {
        ...book,
        title: editTitle.trim() || book.title,
        author: editAuthor.trim() || book.author,
        genres: parsedGenres,
        publishedYear: editYear.trim() || undefined,
        publisher: editPublisher.trim() || undefined,
        series: editSeries.trim() || undefined,
        description: editDescription.trim() || undefined,
        metadataSource: 'manual',
        metadataFetchedAt: Date.now()
      },
      '✨ Biografía y ficha del libro guardadas.'
    );
    setIsEditing(false);
  };

  const safeCover = !imgError ? sanitizeImageUrl(book.coverImage) : null;
  const percent = book.progressPercent || 0;
  const bioText = book.description?.trim() || '';
  const isLongBio = bioText.length > 420;
  const displayedBio = isLongBio && !expandBio ? `${bioText.slice(0, 420).trim()}...` : bioText;

  const metadataParts: string[] = [];
  if (book.series) {
    metadataParts.push(
      book.seriesIndex !== undefined ? `${book.series} #${book.seriesIndex}` : book.series
    );
  }
  if (book.genres && book.genres.length > 0) {
    metadataParts.push(book.genres.slice(0, 3).join(' / '));
  }
  if (book.publishedYear) {
    metadataParts.push(book.publishedYear);
  }
  if (book.publisher) {
    metadataParts.push(book.publisher);
  }
  metadataParts.push(book.type === 'epub' ? 'EPUB' : book.type === 'pdf' ? 'PDF' : book.type === 'text' ? 'Texto' : 'Edición Neko');
  if (book.totalPages > 1) {
    metadataParts.push(`${book.totalPages} págs.`);
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md overflow-y-auto p-3 sm:p-6 flex items-start sm:items-center justify-center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-detail-title"
    >
      <div
        className="relative w-full max-w-4xl bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl sm:rounded-3xl shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden my-auto modal-animate"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Navigation Bar */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-white/10 bg-black/30">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-[var(--text-muted)] hover:text-white hover:bg-white/10 transition flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Estantería</span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={(e) => onToggleFavorite(book.id, e)}
              className={`min-h-[44px] min-w-[44px] px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition cursor-pointer ${
                book.favorite
                  ? 'bg-[var(--accent-pink)]/20 border-[var(--accent-pink)]/60 text-[var(--accent-pink)]'
                  : 'bg-white/5 border-white/10 text-[var(--text-muted)] hover:text-white'
              }`}
              title={book.favorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
            >
              <Heart className={`w-4 h-4 ${book.favorite ? 'fill-[var(--accent-pink)]' : ''}`} />
              <span className="hidden sm:inline whitespace-nowrap">Favorito</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsEditing((prev) => !prev);
              }}
              className={`min-h-[44px] min-w-[44px] px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition cursor-pointer ${
                isEditing
                  ? 'bg-[var(--accent-purple)] text-black border-[var(--accent-purple)] font-bold'
                  : 'bg-white/5 border-white/10 text-[var(--text-muted)] hover:text-white'
              }`}
              title="Editar datos manualmente"
            >
              <Edit3 className="w-4 h-4" />
              <span className="hidden sm:inline whitespace-nowrap">{isEditing ? 'Editando' : 'Editar ficha'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] min-w-[44px] rounded-xl bg-white/5 hover:bg-white/15 text-[var(--text-muted)] hover:text-white flex items-center justify-center transition cursor-pointer"
              aria-label="Cerrar ficha del libro"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main 2-Column Editorial Content */}
        <div className="p-4 sm:p-7 grid grid-cols-1 md:grid-cols-[220px_1fr] gap-6 sm:gap-8 items-start">
          {/* Left Column: Cover Showcase & Progress */}
          <div className="flex flex-col items-center md:items-stretch gap-3.5 max-w-[220px] mx-auto w-full">
            <button
              type="button"
              onClick={() => onEnterReader(book)}
              aria-label={`Entrar al libro ${book.title} para leer`}
              title="Tocar la portada para entrar al libro"
              className="book-cover-artwork group relative block w-full aspect-[2/3] rounded-r-xl rounded-l-sm overflow-hidden shadow-[0_16px_40px_rgba(0,0,0,0.8)] border border-white/15 hover:border-[var(--accent-pink)]/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-pink)] transition-all duration-200 active:scale-[0.98] cursor-pointer text-left"
            >
              {safeCover ? (
                <img
                  src={safeCover}
                  alt={`Portada de ${book.title}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              ) : (
                <div
                  className="w-full h-full flex flex-col items-center justify-center p-4 text-center group-hover:scale-[1.03] transition-transform duration-300"
                  style={{ background: resolveCoverGradient(book.coverGradient) }}
                >
                  <span className="text-5xl mb-3 filter drop-shadow-md">
                    {normalizeBookEmoji(book.emoji)}
                  </span>
                  <p className="dark-reborn-font font-bold text-sm text-white line-clamp-3 leading-snug">
                    {book.title}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-1.5 line-clamp-1">
                    {book.author}
                  </p>
                </div>
              )}

              {/* Subtle Book Spine Shading */}
              <div className="absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/55 to-transparent pointer-events-none" />
              <div className="absolute inset-y-0 left-2 w-px bg-white/15 pointer-events-none" />

              {/* Tap-cover-to-read visual hint */}
              <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-black/80 backdrop-blur-sm border border-white/20 text-[11px] font-bold text-white flex items-center gap-1.5 shadow-lg group-hover:bg-[var(--accent-pink)] group-hover:text-black group-hover:border-[var(--accent-pink)] transition-colors pointer-events-none">
                <BookOpen className="w-3 h-3" />
                <span>{(book.currentPage || 1) > 1 ? 'Continuar' : 'Leer'}</span>
              </span>
            </button>

            {/* Quick Internet Cover Update Button */}
            <button
              type="button"
              onClick={() => void handleSearchInternet()}
              disabled={isSearchingWeb}
              className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-purple-950/60 hover:bg-purple-900/70 border border-[var(--accent-purple)]/45 text-[11px] font-semibold text-white flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
              title="Buscar y actualizar portada y sinopsis desde Internet (Google Books, Apple Books, Open Library)"
            >
              {isSearchingWeb ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--accent-pink)]" />
              ) : (
                <Globe className="w-3.5 h-3.5 text-[var(--accent-pink)]" />
              )}
              <span>{isSearchingWeb ? 'Buscando en Internet...' : 'Actualizar portada de Internet'}</span>
            </button>

            {/* Reading Progress Summary */}
            <div className="w-full pt-2 border-t border-white/10 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)] font-mono tabular-nums">
                <span>Progreso</span>
                <span>
                  Pág. {book.currentPage || 1} / {Math.max(1, book.totalPages)} ({percent}%)
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-black/60 overflow-hidden border border-white/5">
                <div
                  className="h-full bg-gradient-to-r from-[var(--accent-pink)] to-[var(--accent-purple)] transition-all duration-300"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Right Column: Biography, Metadata & Actions */}
          <div className="flex flex-col gap-5 min-w-0">
            {isEditing ? (
              <form onSubmit={handleSaveManualEdit} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">Título del libro</label>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      required
                      className="w-full h-10 px-3 rounded-xl bg-black/50 border border-[var(--border-color)] text-sm text-white focus:outline-none focus:border-[var(--accent-pink)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">Autor / Autora</label>
                    <input
                      type="text"
                      value={editAuthor}
                      onChange={(e) => setEditAuthor(e.target.value)}
                      required
                      className="w-full h-10 px-3 rounded-xl bg-black/50 border border-[var(--border-color)] text-sm text-white focus:outline-none focus:border-[var(--accent-pink)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-[var(--text-muted)] mb-1">Géneros (separados por coma)</label>
                    <input
                      type="text"
                      value={editGenres}
                      onChange={(e) => setEditGenres(e.target.value)}
                      placeholder="Romance Oscuro, Fantasía, Misterio"
                      className="w-full h-10 px-3 rounded-xl bg-black/50 border border-[var(--border-color)] text-sm text-white focus:outline-none focus:border-[var(--accent-pink)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">Año</label>
                    <input
                      type="text"
                      value={editYear}
                      onChange={(e) => setEditYear(e.target.value)}
                      placeholder="2024"
                      className="w-full h-10 px-3 rounded-xl bg-black/50 border border-[var(--border-color)] text-sm text-white focus:outline-none focus:border-[var(--accent-pink)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">Serie / Saga</label>
                    <input
                      type="text"
                      value={editSeries}
                      onChange={(e) => setEditSeries(e.target.value)}
                      placeholder="Nombre de la saga"
                      className="w-full h-10 px-3 rounded-xl bg-black/50 border border-[var(--border-color)] text-sm text-white focus:outline-none focus:border-[var(--accent-pink)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1">Editorial / Colección</label>
                    <input
                      type="text"
                      value={editPublisher}
                      onChange={(e) => setEditPublisher(e.target.value)}
                      placeholder="Editorial opcional"
                      className="w-full h-10 px-3 rounded-xl bg-black/50 border border-[var(--border-color)] text-sm text-white focus:outline-none focus:border-[var(--accent-pink)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[var(--text-muted)] mb-1">Biografía / Sinopsis del libro</label>
                  <textarea
                    rows={5}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    placeholder="Escribe o pega la sinopsis del libro..."
                    className="w-full p-3 rounded-xl bg-black/50 border border-[var(--border-color)] text-sm text-white leading-relaxed focus:outline-none focus:border-[var(--accent-pink)] resize-y"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="min-h-[44px] px-5 py-2 rounded-xl bg-[var(--accent-pink)] text-black text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Guardar Ficha</span>
                  </button>
                </div>
              </form>
            ) : (
              <>
                {/* Title, Author & Clean Unboxed Metadata */}
                <div className="space-y-2">
                  <h2
                    id="book-detail-title"
                    className="dark-reborn-font text-2xl sm:text-3xl font-bold text-white leading-tight [text-wrap:balance]"
                  >
                    {book.title}
                  </h2>

                  <p className="text-sm sm:text-base font-semibold text-[var(--accent-pink)]">
                    {book.author || 'Autor Desconocido'}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-[var(--text-muted)] pt-0.5">
                    {metadataParts.map((part, idx) => (
                      <React.Fragment key={`${part}-${idx}`}>
                        {idx > 0 && <span aria-hidden="true">·</span>}
                        <span>{part}</span>
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                {/* Reading Status Segmented Control */}
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 p-1 bg-black/40 border border-white/10 rounded-xl w-full sm:w-fit">
                  {(
                    [
                      { id: 'unread', label: 'Por leer' },
                      { id: 'reading', label: 'Leyendo' },
                      { id: 'completed', label: 'Completado' },
                      { id: 'abandoned', label: 'Pausado' }
                    ] as const
                  ).map((st) => {
                    const active = book.category === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={(e) => onChangeCategory(book.id, st.id, e)}
                        className={`min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center justify-center text-center cursor-pointer ${
                          active
                            ? st.id === 'completed'
                              ? 'bg-emerald-500 text-black shadow-sm'
                              : st.id === 'abandoned'
                              ? 'bg-rose-500 text-white shadow-sm'
                              : 'bg-[var(--accent-pink)] text-black shadow-sm'
                            : 'text-[var(--text-muted)] hover:text-white'
                        }`}
                      >
                        {st.label}
                      </button>
                    );
                  })}
                </div>

                {/* Collections / Sagas assignment */}
                {(collections.length > 0 || onCreateCollection) && (
                  <div className="space-y-2 border-t border-white/10 pt-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
                        <FolderHeart className="w-3.5 h-3.5 text-[var(--accent-pink)]" />
                        <span>Colección / Saga</span>
                      </span>
                      {onCreateCollection && (
                        <button
                          type="button"
                          onClick={() => setShowNewCollectionInput((p) => !p)}
                          className="text-[11px] font-semibold text-[var(--accent-purple)] hover:text-white flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Nueva saga</span>
                        </button>
                      )}
                    </div>

                    {showNewCollectionInput && onCreateCollection && (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={newCollectionName}
                          onChange={(e) => setNewCollectionName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const clean = newCollectionName.trim();
                              if (!clean) return;
                              const created = onCreateCollection(clean, '📚');
                              if (created && onToggleBookCollection) {
                                onToggleBookCollection(book.id, created.id);
                              }
                              setNewCollectionName('');
                              setShowNewCollectionInput(false);
                            }
                          }}
                          placeholder="Ej: Trilogía Oscura..."
                          className="flex-1 h-9 px-3 rounded-xl bg-black/50 border border-[var(--border-color)] text-xs text-white focus:outline-none focus:border-[var(--accent-pink)]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const clean = newCollectionName.trim();
                            if (!clean) return;
                            const created = onCreateCollection(clean, '📚');
                            if (created && onToggleBookCollection) {
                              onToggleBookCollection(book.id, created.id);
                            }
                            setNewCollectionName('');
                            setShowNewCollectionInput(false);
                          }}
                          className="h-9 px-3 rounded-xl bg-[var(--accent-pink)] text-black text-xs font-bold cursor-pointer"
                        >
                          Añadir
                        </button>
                      </div>
                    )}

                    {collections.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {collections.map((col) => {
                          const assigned = (book.collectionIds || []).includes(col.id);
                          return (
                            <button
                              key={col.id}
                              type="button"
                              onClick={() => onToggleBookCollection?.(book.id, col.id)}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition flex items-center gap-1 cursor-pointer ${
                                assigned
                                  ? 'bg-[var(--accent-purple)] text-black border-[var(--accent-purple)] font-bold shadow-sm'
                                  : 'bg-black/40 text-[var(--text-muted)] border-white/10 hover:text-white hover:border-white/25'
                              }`}
                            >
                              <span>{col.emoji}</span>
                              <span>{col.name}</span>
                              {assigned && <Check className="w-3 h-3" />}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Agrupa tus sagas o series literarias creando una nueva colección.
                      </p>
                    )}
                  </div>
                )}

                {/* Synopsis / Book Biography & Internet Cover/Synopsis Search */}
                <div className="space-y-3 border-t border-white/10 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold tracking-wide text-[var(--text-muted)]">
                      Sinopsis del libro
                    </h3>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (!isWebSearchOpen) {
                            void handleSearchInternet();
                          } else {
                            setIsWebSearchOpen(false);
                          }
                        }}
                        disabled={isSearchingWeb}
                        className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer border ${
                          isWebSearchOpen
                            ? 'bg-[var(--accent-purple)] text-black border-[var(--accent-purple)]'
                            : 'bg-purple-950/50 text-purple-200 border-[var(--accent-purple)]/40 hover:text-white hover:border-[var(--accent-pink)]'
                        }`}
                        title="Buscar portada y sinopsis en Internet"
                      >
                        {isSearchingWeb ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Globe className="w-3.5 h-3.5" />
                        )}
                        <span>{isWebSearchOpen ? 'Cerrar búsqueda web' : 'Buscar en Internet'}</span>
                      </button>

                      {book.type !== 'demo' && (
                        <button
                          type="button"
                          onClick={() => void handleReextractFromBook()}
                          disabled={isExtracting}
                          className="min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium text-[var(--text-muted)] hover:text-white hover:bg-white/5 flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer disabled:opacity-50"
                          title="Volver a leer portada y sinopsis incrustadas en el archivo"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${isExtracting ? 'animate-spin' : ''}`} />
                          <span>{isExtracting ? 'Leyendo libro...' : 'Extraer del archivo'}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Interactive Internet Cover & Synopsis Search Panel */}
                  {isWebSearchOpen && (
                    <div className="p-3 sm:p-3.5 rounded-2xl bg-black/55 border border-[var(--accent-purple)]/40 space-y-3 modal-animate">
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          void handleSearchInternet();
                        }}
                        className="flex items-center gap-2"
                      >
                        <div className="relative flex-1 min-w-0">
                          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--accent-pink)] pointer-events-none" />
                          <input
                            type="text"
                            value={webQuery}
                            onChange={(e) => setWebQuery(e.target.value)}
                            placeholder="Título y autor del libro..."
                            className="w-full h-9 pl-8 pr-3 rounded-xl bg-black/70 border border-[var(--border-color)] text-xs text-white focus:outline-none focus:border-[var(--accent-pink)]"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={isSearchingWeb || webQuery.trim().length < 2}
                          className="h-9 px-3.5 rounded-xl bg-[var(--accent-pink)] text-black text-xs font-bold hover:opacity-90 transition cursor-pointer disabled:opacity-50 shrink-0"
                        >
                          {isSearchingWeb ? 'Buscando...' : 'Buscar'}
                        </button>
                      </form>

                      {isSearchingWeb ? (
                        <div className="py-4 flex items-center justify-center gap-2 text-xs text-[var(--text-muted)]">
                          <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-pink)]" />
                          <span>Buscando portadas y sinopsis en Apple Books, Google Books y Open Library...</span>
                        </div>
                      ) : webNetworkError && webCandidates.length === 0 ? (
                        <p className="text-xs text-amber-300 py-2">
                          Sin conexión o los catálogos públicos no respondieron. Intenta de nuevo en unos segundos.
                        </p>
                      ) : webSearchDone && webCandidates.length === 0 ? (
                        <p className="text-xs text-[var(--text-muted)] py-2">
                          No se encontraron resultados para "{webQuery}". Prueba quitando subtítulos o escribiendo solo el título y autor.
                        </p>
                      ) : (
                        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                          {webCandidates.map((cand) => {
                            const candCover = sanitizeImageUrl(cand.coverImage);
                            const sourceLabel =
                              cand.source === 'apple_books'
                                ? 'Apple Books'
                                : cand.source === 'google_books'
                                ? 'Google Books'
                                : 'Open Library';
                            return (
                              <div
                                key={cand.id}
                                className="flex gap-3 p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-[var(--accent-pink)]/50 transition"
                              >
                                <div className="w-12 h-18 rounded-lg overflow-hidden bg-black/60 border border-white/15 shrink-0 flex items-center justify-center">
                                  {candCover ? (
                                    <img
                                      src={candCover}
                                      alt={cand.title}
                                      referrerPolicy="no-referrer"
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <span className="text-lg opacity-50">📘</span>
                                  )}
                                </div>

                                <div className="flex-1 min-w-0 space-y-1">
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                      <p className="text-xs font-bold text-white truncate">{cand.title}</p>
                                      <p className="text-[11px] text-[var(--accent-pink)] truncate">
                                        {cand.author}
                                        {cand.publishedYear ? ` · ${cand.publishedYear}` : ''}
                                      </p>
                                    </div>
                                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-black/60 text-[var(--text-muted)] border border-white/10 shrink-0">
                                      {sourceLabel}
                                    </span>
                                  </div>

                                  {cand.description ? (
                                    <p className="text-[11px] text-[var(--text-muted)] line-clamp-2 leading-snug">
                                      {cand.description}
                                    </p>
                                  ) : (
                                    <p className="text-[10px] text-white/40 italic">Sin sinopsis disponible en esta edición</p>
                                  )}

                                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                    <button
                                      type="button"
                                      onClick={() => handleApplyInternetCandidate(cand, 'both')}
                                      className="px-2.5 py-1 rounded-lg bg-[var(--accent-pink)] text-black text-[10px] font-bold hover:opacity-90 transition cursor-pointer"
                                    >
                                      Aplicar portada y sinopsis
                                    </button>
                                    {candCover && (
                                      <button
                                        type="button"
                                        onClick={() => handleApplyInternetCandidate(cand, 'cover')}
                                        className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[10px] font-semibold transition cursor-pointer"
                                      >
                                        Solo portada
                                      </button>
                                    )}
                                    {cand.description && (
                                      <button
                                        type="button"
                                        onClick={() => handleApplyInternetCandidate(cand, 'synopsis')}
                                        className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[10px] font-semibold transition cursor-pointer"
                                      >
                                        Solo sinopsis
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {isExtracting && !bioText ? (
                    <div className="py-4 text-xs sm:text-sm text-[var(--text-muted)] flex items-center gap-2.5">
                      <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-pink)] shrink-0" />
                      <span>Extrayendo portada y sinopsis del libro...</span>
                    </div>
                  ) : bioText ? (
                    <div className="space-y-2">
                      <p className="text-sm leading-relaxed text-[var(--text-main)]/95 whitespace-pre-line">
                        {displayedBio}
                      </p>
                      {isLongBio && (
                        <button
                          type="button"
                          onClick={() => setExpandBio((prev) => !prev)}
                          className="text-xs font-semibold text-[var(--accent-pink)] hover:underline cursor-pointer"
                        >
                          {expandBio ? 'Ver menos' : 'Leer sinopsis completa'}
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="py-3 space-y-3">
                      <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                        {extractAttemptedEmpty
                          ? 'Este archivo no contiene sinopsis incrustada. Puedes buscar la sinopsis y portada directamente en Internet.'
                          : 'Este tomo todavía no tiene sinopsis extraída.'}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleSearchInternet()}
                          disabled={isSearchingWeb}
                          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[var(--accent-purple)] text-black text-xs font-bold flex items-center gap-1.5 transition cursor-pointer hover:opacity-90"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          <span>Buscar portada y sinopsis en Internet</span>
                        </button>
                        {book.type !== 'demo' && (
                          <button
                            type="button"
                            onClick={() => void handleReextractFromBook()}
                            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-semibold text-white flex items-center gap-1.5 transition cursor-pointer"
                          >
                            <RefreshCw className="w-3.5 h-3.5 text-[var(--accent-purple)]" />
                            <span>Reintentar archivo</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setIsEditing(true)}
                          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-[var(--accent-pink)] flex items-center gap-1.5 transition cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Escribir sinopsis manual</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* User's Saved Notes, Bookmarks & Journal Summary */}
                {(quotesCountForBook > 0 || bookmarksCountForBook > 0 || journalCountForBook > 0) && (
                  <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-muted)] border-t border-white/10 pt-3">
                    {quotesCountForBook > 0 && (
                      <span className="flex items-center gap-1.5">
                        <QuoteIcon className="w-3.5 h-3.5 text-[var(--accent-pink)]" />
                        <span>{quotesCountForBook} {quotesCountForBook === 1 ? 'cita guardada' : 'citas guardadas'}</span>
                      </span>
                    )}
                    {bookmarksCountForBook > 0 && (
                      <span className="flex items-center gap-1.5">
                        <BookmarkIcon className="w-3.5 h-3.5 text-amber-300" />
                        <span>{bookmarksCountForBook} {bookmarksCountForBook === 1 ? 'marcador' : 'marcadores'}</span>
                      </span>
                    )}
                    {journalCountForBook > 0 && (
                      <span className="flex items-center gap-1.5">
                        <NotebookPen className="w-3.5 h-3.5 text-[var(--accent-purple)]" />
                        <span>{journalCountForBook} {journalCountForBook === 1 ? 'entrada en el diario' : 'entradas en el diario'}</span>
                      </span>
                    )}
                  </div>
                )}

                {/* Primary CTA: Enter Reader + Quick Journal Link */}
                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onEnterReader(book)}
                    className="flex-1 min-h-[48px] px-4 sm:px-6 py-3 rounded-xl bg-gradient-to-r from-[var(--accent-pink)] to-[var(--accent-purple)] hover:opacity-95 text-black font-extrabold text-xs sm:text-sm shadow-lg transition active:scale-[0.99] flex items-center justify-center gap-2 text-center leading-tight cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span>
                      {(book.currentPage || 1) > 1
                        ? `Continuar · Pág. ${book.currentPage}`
                        : 'Entrar al lector'}
                    </span>
                  </button>

                  {onOpenJournalForBook && (
                    <button
                      type="button"
                      onClick={() => onOpenJournalForBook(book)}
                      className="min-h-[48px] px-4 py-3 rounded-xl bg-black/45 hover:bg-white/10 border border-[var(--border-color)] hover:border-[var(--accent-pink)] text-[var(--text-main)] font-bold text-xs sm:text-sm transition active:scale-[0.99] flex items-center justify-center gap-2 text-center leading-tight cursor-pointer"
                      title={
                        isVip
                          ? 'Escribir una reflexión sobre este libro en tu Diario de Lectura'
                          : 'Función VIP: Suscríbete para usar el Diario de Lectura (Journal)'
                      }
                    >
                      <NotebookPen className="w-4 h-4 text-[var(--accent-pink)] shrink-0" />
                      <span>Escribir en el Journal</span>
                      {!isVip && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 font-bold shrink-0">
                          VIP 👑
                        </span>
                      )}
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

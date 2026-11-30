import React from 'react';
import { X, Bookmark, BookOpen, Trash2, ArrowRight } from 'lucide-react';
import { Bookmark as BookmarkType, Book } from '../types';
import { getBookmarkThemeById } from './BookmarkModal';

interface BookmarksDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  bookmarks: BookmarkType[];
  books: Book[];
  onSelectBookmark: (bookId: string, page: number) => void;
  onDeleteBookmark: (id: string) => void;
}

export const BookmarksDrawer: React.FC<BookmarksDrawerProps> = ({
  isOpen,
  onClose,
  bookmarks,
  books,
  onSelectBookmark,
  onDeleteBookmark
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-3xl p-5 sm:p-6 max-w-md w-full shadow-2xl relative modal-animate max-h-[85vh] flex flex-col">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--accent-pink)] transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="mb-4">
          <h3 className="dark-reborn-font font-bold text-lg text-[var(--accent-pink)] flex items-center gap-2">
            <Bookmark className="w-5 h-5 fill-current text-[var(--accent-pink)]" />
            <span>Marcadores Literarios</span>
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            Tus puntos de lectura guardados en cada tomo
          </p>
        </div>

        {/* Bookmarks List */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          {bookmarks.length === 0 ? (
            <div className="text-center py-12 text-[var(--text-muted)]">
              <p className="text-3xl mb-2">🔖</p>
              <p className="font-cute text-xs">No tienes marcadores guardados aún.</p>
              <p className="text-[10px] mt-1 opacity-70">
                Toca el icono de marcador en la barra del lector para guardar cualquier página.
              </p>
            </div>
          ) : (
            bookmarks.map((bm) => {
              const book = books.find((b) => b.id === bm.bookId);
              const theme = getBookmarkThemeById(bm.styleId);
              return (
                <div
                  key={bm.id}
                  className="bg-black/40 border border-[var(--border-color)] hover:border-[var(--accent-pink)] rounded-2xl p-3 flex items-center justify-between gap-3 transition group"
                >
                  <div
                    onClick={() => {
                      onSelectBookmark(bm.bookId, bm.page);
                      onClose();
                    }}
                    className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer"
                  >
                    {/* Visual mini bookmark strip */}
                    <div
                      className="w-8 h-14 rounded-md border border-white/20 shrink-0 overflow-hidden shadow-md relative flex items-center justify-center"
                      style={{
                        background: theme.imageSrc ? undefined : theme.swatch,
                        clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 86%, 0 100%)'
                      }}
                      title={theme.label}
                    >
                      {theme.imageSrc ? (
                        <img
                          src={theme.imageSrc}
                          alt={theme.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Bookmark className="w-3.5 h-3.5 text-white drop-shadow" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--accent-pink)] truncate">
                        <BookOpen className="w-3.5 h-3.5 text-[var(--accent-purple)] shrink-0" />
                        <span className="truncate">{bm.bookTitle || book?.title}</span>
                      </div>
                      {bm.quoteText && (
                        <p className="text-[11px] italic text-white/80 truncate mt-0.5 font-lora">
                          “{bm.quoteText}”
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[10px] text-[var(--text-muted)]">
                        <span className="bg-black/60 px-2 py-0.5 rounded-md font-mono text-[var(--accent-purple)] border border-white/5">
                          Página {bm.page}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10">
                          {bm.label || theme.label}
                        </span>
                        <span>
                          {new Date(bm.createdAt).toLocaleDateString('es-ES', {
                            month: 'short',
                            day: 'numeric'
                          })}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1 shrink-0">
                    <button
                      onClick={() => {
                        onSelectBookmark(bm.bookId, bm.page);
                        onClose();
                      }}
                      className="p-1.5 bg-[var(--accent-pink)]/20 text-[var(--accent-pink)] hover:bg-[var(--accent-pink)] hover:text-black rounded-lg transition cursor-pointer"
                      title="Ir a esta página"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteBookmark(bm.id)}
                      className="p-1.5 text-red-400/80 hover:text-red-400 hover:bg-white/10 rounded-lg transition cursor-pointer"
                      title="Quitar marcador"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

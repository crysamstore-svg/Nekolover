import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  Plus,
  Search,
  CheckCircle2,
  Circle,
  Trash2,
  Edit3,
  BarChart3,
  BookPlus,
  X,
  Check,
  Flame,
  Moon,
  Star,
} from 'lucide-react';
import { WishlistFormat, WishlistItem, WishlistPriority } from '../types';

interface WishlistViewProps {
  items: WishlistItem[];
  onCreateItem: (item: Omit<WishlistItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateItem: (item: WishlistItem) => void;
  onDeleteItem: (id: string) => void;
  onToggleAcquired: (id: string) => void;
  onOpenStats?: () => void;
}

const PRIORITY_META: Record<
  WishlistPriority,
  { label: string; badgeClass: string; icon: React.ReactNode }
> = {
  alta: {
    label: 'Alta',
    badgeClass: 'bg-rose-500/20 border-rose-400/40 text-rose-200',
    icon: <Flame className="w-3 h-3 text-rose-300 shrink-0" />,
  },
  media: {
    label: 'Media',
    badgeClass: 'bg-amber-500/20 border-amber-400/40 text-amber-200',
    icon: <Star className="w-3 h-3 text-amber-300 shrink-0" />,
  },
  baja: {
    label: 'Baja',
    badgeClass: 'bg-purple-500/20 border-purple-400/40 text-purple-200',
    icon: <Moon className="w-3 h-3 text-purple-300 shrink-0" />,
  },
};

const FORMAT_LABELS: Record<WishlistFormat, string> = {
  cualquiera: 'Cualquier formato',
  epub: 'EPUB',
  pdf: 'PDF',
  fisico: 'Libro físico',
};

export const WishlistView: React.FC<WishlistViewProps> = ({
  items,
  onCreateItem,
  onUpdateItem,
  onDeleteItem,
  onToggleAcquired,
  onOpenStats,
}) => {
  const [filterStatus, setFilterStatus] = useState<'pending' | 'acquired' | 'all'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<WishlistItem | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [series, setSeries] = useState('');
  const [format, setFormat] = useState<WishlistFormat>('cualquiera');
  const [priority, setPriority] = useState<WishlistPriority>('alta');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const pendingCount = useMemo(() => items.filter((i) => !i.acquired).length, [items]);
  const acquiredCount = useMemo(() => items.filter((i) => i.acquired).length, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const priorityRank: Record<WishlistPriority, number> = { alta: 0, media: 1, baja: 2 };
    return items
      .filter((item) => {
        if (filterStatus === 'pending' && item.acquired) return false;
        if (filterStatus === 'acquired' && !item.acquired) return false;
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          (item.author || '').toLowerCase().includes(q) ||
          (item.series || '').toLowerCase().includes(q) ||
          (item.notes || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.acquired !== b.acquired) return a.acquired ? 1 : -1;
        const pDiff = priorityRank[a.priority] - priorityRank[b.priority];
        if (pDiff !== 0) return pDiff;
        return b.createdAt - a.createdAt;
      });
  }, [items, filterStatus, searchQuery]);

  const openCreateForm = () => {
    setEditingItem(null);
    setTitle('');
    setAuthor('');
    setSeries('');
    setFormat('cualquiera');
    setPriority('alta');
    setNotes('');
    setFormError(null);
    setIsFormOpen(true);
  };

  const openEditForm = (item: WishlistItem) => {
    setEditingItem(item);
    setTitle(item.title);
    setAuthor(item.author || '');
    setSeries(item.series || '');
    setFormat(item.format || 'cualquiera');
    setPriority(item.priority || 'media');
    setNotes(item.notes || '');
    setFormError(null);
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setFormError('Escribe el título del libro que quieres conseguir.');
      return;
    }

    if (editingItem) {
      onUpdateItem({
        ...editingItem,
        title: trimmedTitle,
        author: author.trim() || undefined,
        series: series.trim() || undefined,
        format,
        priority,
        notes: notes.trim() || undefined,
        updatedAt: Date.now(),
      });
    } else {
      onCreateItem({
        title: trimmedTitle,
        author: author.trim() || undefined,
        series: series.trim() || undefined,
        format,
        priority,
        notes: notes.trim() || undefined,
        acquired: false,
      });
    }

    setIsFormOpen(false);
    setEditingItem(null);
  };

  return (
    <div className="p-3 sm:p-6 max-w-5xl mx-auto w-full flex-1 flex flex-col space-y-5">
      {/* Header Banner */}
      <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-3xl p-4 sm:p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-56 h-56 bg-[var(--accent-pink)]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 mb-1">
              <span className="cat-ears-badge w-9 h-9 rounded-xl bg-gradient-to-tr from-[var(--accent-pink)] to-[var(--accent-purple)] text-black flex items-center justify-center shadow-md shrink-0">
                <BookPlus className="w-4 h-4" />
              </span>
              <h2 className="dark-reborn-title text-xl sm:text-2xl font-bold text-[var(--accent-pink)] truncate">
                Lista de Deseos
              </h2>
            </div>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Anota los libros, sagas o ediciones que quieres conseguir y márcalos cuando ya los tengas.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenStats && (
              <button
                type="button"
                onClick={onOpenStats}
                className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold bg-black/45 border border-[var(--border-color)] hover:border-[var(--accent-purple)] text-[var(--text-main)] hover:text-white transition flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <BarChart3 className="w-3.5 h-3.5 text-[var(--accent-purple)] shrink-0" />
                <span>Ver en Estadísticas</span>
              </button>
            )}

            <button
              type="button"
              onClick={openCreateForm}
              className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-cute font-bold bg-gradient-to-r from-[var(--accent-pink)] to-[var(--accent-purple)] text-black shadow-lg hover:opacity-95 transition flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4 stroke-[2.5] shrink-0" />
              <span>Anotar Libro</span>
            </button>
          </div>
        </div>

        {/* Counters + Filter Bar */}
        <div className="relative z-10 mt-5 pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="grid grid-cols-3 gap-1.5 bg-black/45 p-1 rounded-2xl border border-[var(--border-color)] w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setFilterStatus('pending')}
              className={`min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                filterStatus === 'pending'
                  ? 'bg-[var(--accent-pink)] text-black shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-white'
              }`}
            >
              <span>Por conseguir</span>
              <span className="text-[10px] font-mono opacity-85">({pendingCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setFilterStatus('acquired')}
              className={`min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                filterStatus === 'acquired'
                  ? 'bg-emerald-400 text-black shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-white'
              }`}
            >
              <span>Conseguidos</span>
              <span className="text-[10px] font-mono opacity-85">({acquiredCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setFilterStatus('all')}
              className={`min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                filterStatus === 'all'
                  ? 'bg-[var(--accent-purple)] text-black shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-white'
              }`}
            >
              <span>Todos</span>
              <span className="text-[10px] font-mono opacity-85">({items.length})</span>
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar título, autor o saga..."
              className="w-full min-h-[38px] bg-black/45 border border-[var(--border-color)] focus:border-[var(--accent-pink)] rounded-xl pl-8 pr-8 py-1.5 text-xs text-white placeholder:text-[var(--text-muted)] outline-none transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-white cursor-pointer"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Wishlist Items List */}
      {filteredItems.length === 0 ? (
        <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-3xl p-8 sm:p-10 text-center flex flex-col items-center justify-center space-y-3 shadow-xl">
          <div className="w-14 h-14 rounded-2xl bg-[var(--accent-pink)]/15 border border-[var(--accent-pink)]/35 flex items-center justify-center text-2xl">
            {filterStatus === 'acquired' ? '✅' : '💫'}
          </div>
          <div className="space-y-1 max-w-md">
            <h3 className="dark-reborn-font font-bold text-base text-white">
              {searchQuery
                ? 'Sin coincidencias en tu lista'
                : filterStatus === 'acquired'
                  ? 'Aún no has marcado libros como conseguidos'
                  : 'Tu Lista de Deseos está vacía'}
            </h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              {searchQuery
                ? 'Prueba con otro título, autor o borra el filtro de búsqueda.'
                : 'Escribe los títulos que quieras leer o conseguir próximamente para tenerlos siempre a mano.'}
            </p>
          </div>
          {!searchQuery && filterStatus !== 'acquired' && (
            <button
              type="button"
              onClick={openCreateForm}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[var(--accent-pink)] text-black font-cute font-bold text-xs shadow-lg hover:opacity-90 active:scale-95 transition flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Escribir mi primer libro deseado</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {filteredItems.map((item) => {
            const pMeta = PRIORITY_META[item.priority || 'media'];
            const fmtLabel = FORMAT_LABELS[item.format || 'cualquiera'];
            return (
              <div
                key={item.id}
                className={`bg-[var(--card-bg)] border rounded-2xl p-4 shadow-xl transition flex flex-col justify-between gap-3 ${
                  item.acquired
                    ? 'border-emerald-500/35 opacity-85'
                    : 'border-[var(--border-color)] hover:border-[var(--accent-pink)]/60'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleAcquired(item.id)}
                    aria-label={item.acquired ? 'Marcar como pendiente' : 'Marcar como conseguido'}
                    title={item.acquired ? 'Marcar como pendiente' : 'Marcar como conseguido'}
                    className={`mt-0.5 w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 transition cursor-pointer active:scale-95 ${
                      item.acquired
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                        : 'bg-black/40 border-white/15 text-[var(--text-muted)] hover:border-[var(--accent-pink)] hover:text-[var(--accent-pink)]'
                    }`}
                  >
                    {item.acquired ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Circle className="w-4 h-4" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10px] font-bold ${pMeta.badgeClass}`}
                      >
                        {pMeta.icon}
                        <span>Prioridad {pMeta.label}</span>
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-white/5 border border-white/10 text-[10px] text-[var(--text-muted)] font-medium">
                        {fmtLabel}
                      </span>
                      {item.acquired && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-bold text-emerald-200">
                          <Check className="w-3 h-3" />
                          <span>Conseguido</span>
                        </span>
                      )}
                    </div>

                    <h3
                      className={`font-bold text-sm sm:text-base leading-snug break-words ${
                        item.acquired ? 'line-through text-white/65' : 'text-white'
                      }`}
                    >
                      {item.title}
                    </h3>

                    {(item.author || item.series) && (
                      <p className="text-xs text-[var(--text-muted)] truncate">
                        {item.author ? `✍️ ${item.author}` : ''}
                        {item.author && item.series ? ' · ' : ''}
                        {item.series ? `📚 ${item.series}` : ''}
                      </p>
                    )}

                    {item.notes && (
                      <p className="text-xs text-[var(--text-main)]/85 bg-black/30 border border-white/5 rounded-xl px-2.5 py-2 leading-relaxed break-words">
                        {item.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => onToggleAcquired(item.id)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer flex items-center gap-1.5 active:scale-95 ${
                      item.acquired
                        ? 'bg-white/10 hover:bg-white/15 text-white/80'
                        : 'bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>{item.acquired ? 'Volver a pendiente' : '¡Ya lo conseguí!'}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditForm(item)}
                      className="min-h-[36px] min-w-[36px] px-2.5 py-1.5 rounded-xl bg-black/40 border border-white/10 hover:border-[var(--accent-pink)] text-[var(--text-muted)] hover:text-white transition flex items-center justify-center cursor-pointer"
                      aria-label="Editar libro"
                      title="Editar libro"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteItem(item.id)}
                      className="min-h-[36px] min-w-[36px] px-2.5 py-1.5 rounded-xl bg-red-950/35 border border-red-500/30 hover:bg-red-900/50 text-red-300 hover:text-white transition flex items-center justify-center cursor-pointer"
                      aria-label="Eliminar de lista de deseos"
                      title="Eliminar"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Add / Edit Wishlist Item */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 modal-animate"
          onClick={() => setIsFormOpen(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-[var(--card-bg)] border-2 border-[var(--accent-pink)]/50 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 relative"
          >
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="absolute top-3.5 right-3.5 p-2 rounded-xl text-[var(--text-muted)] hover:text-white hover:bg-white/10 transition cursor-pointer"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5 pr-8">
              <div className="w-10 h-10 rounded-2xl bg-[var(--accent-pink)]/15 border border-[var(--accent-pink)]/40 text-[var(--accent-pink)] flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-white">
                  {editingItem ? 'Editar Libro Deseado' : 'Añadir a Lista de Deseos'}
                </h3>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Guarda títulos que quieras leer o conseguir más adelante.
                </p>
              </div>
            </div>

            {formError && (
              <div className="bg-red-950/50 border border-red-500/40 text-red-200 text-xs rounded-xl px-3 py-2">
                {formError}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-white mb-1">
                  Título del libro <span className="text-[var(--accent-pink)]">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="Ej. Haunting Adeline, Alas de Sangre..."
                  maxLength={180}
                  autoFocus
                  className="w-full min-h-[42px] bg-black/50 border border-[var(--border-color)] focus:border-[var(--accent-pink)] rounded-xl px-3 py-2 text-xs text-white placeholder:text-[var(--text-muted)] outline-none transition"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-white mb-1">
                    Autor/a (opcional)
                  </label>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="Nombre del autor"
                    maxLength={120}
                    className="w-full min-h-[40px] bg-black/50 border border-[var(--border-color)] focus:border-[var(--accent-pink)] rounded-xl px-3 py-2 text-xs text-white placeholder:text-[var(--text-muted)] outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-white mb-1">
                    Saga / Serie (opcional)
                  </label>
                  <input
                    type="text"
                    value={series}
                    onChange={(e) => setSeries(e.target.value)}
                    placeholder="Ej. Libro #1, Bilogía..."
                    maxLength={120}
                    className="w-full min-h-[40px] bg-black/50 border border-[var(--border-color)] focus:border-[var(--accent-pink)] rounded-xl px-3 py-2 text-xs text-white placeholder:text-[var(--text-muted)] outline-none transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-white mb-1">Prioridad</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['alta', 'media', 'baja'] as WishlistPriority[]).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPriority(p)}
                        className={`min-h-[38px] px-2 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                          priority === p
                            ? 'bg-[var(--accent-pink)] text-black border-[var(--accent-pink)]'
                            : 'bg-black/45 border-[var(--border-color)] text-[var(--text-muted)] hover:text-white'
                        }`}
                      >
                        {PRIORITY_META[p].label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-white mb-1">Formato deseado</label>
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value as WishlistFormat)}
                    className="w-full min-h-[38px] bg-black/50 border border-[var(--border-color)] focus:border-[var(--accent-pink)] rounded-xl px-3 py-2 text-xs text-white outline-none transition"
                  >
                    <option value="cualquiera">Cualquier formato</option>
                    <option value="epub">EPUB</option>
                    <option value="pdf">PDF</option>
                    <option value="fisico">Libro físico</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-white mb-1">
                  Notas / Dónde conseguirlo (opcional)
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ej. Edición especial, tienda, recomendación, siguiente tomo de la saga..."
                  maxLength={600}
                  className="w-full bg-black/50 border border-[var(--border-color)] focus:border-[var(--accent-pink)] rounded-xl px-3 py-2 text-xs text-white placeholder:text-[var(--text-muted)] outline-none transition resize-none"
                />
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 text-white transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="min-h-[42px] px-5 py-2 rounded-xl text-xs font-cute font-bold bg-gradient-to-r from-[var(--accent-pink)] to-[var(--accent-purple)] text-black shadow-lg hover:opacity-95 active:scale-95 transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>{editingItem ? 'Guardar Cambios' : 'Guardar en Lista de Deseos'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

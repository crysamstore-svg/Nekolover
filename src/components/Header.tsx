import React, { useState } from 'react';
import {
  ArrowLeft,
  Crown,
  Settings,
  MoreVertical,
  SlidersHorizontal,
  FolderSync,
  Search,
  Sparkles,
  NotebookPen,
  Quote as QuoteIcon,
  Bookmark as BookmarkIcon,
  BarChart3,
  Moon,
  Sun,
  Music,
  Volume2,
  Palette,
  X,
  BookPlus,
} from 'lucide-react';
import { FolderOrganizeMode, VipFeatureReason } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

export type HeaderSectionView =
  | 'library'
  | 'quotes'
  | 'journal'
  | 'bookmarks'
  | 'stats'
  | 'wishlist'
  | 'settings'
  | 'vip';

interface HeaderProps {
  currentView: HeaderSectionView;
  onSwitchView: (view: HeaderSectionView) => void;
  isVip?: boolean;
  onOpenVipModal?: (reason?: VipFeatureReason) => void;
  onOpenNewYearModal?: () => void;
  // Hidden filters drawer toggle (shown in library)
  isLibraryFiltersOpen?: boolean;
  onToggleLibraryFilters?: () => void;
  hasActiveLibraryFilters?: boolean;
  // Top-bar three-dots menu actions
  onSyncFolder?: () => void;
  onTriggerUpload?: () => void;
  onOpenAutoOrganize?: () => void;
  folderOrganizeMode?: FolderOrganizeMode;
  linkedFolderName?: string | null;
  linkedFolderNeedsPermission?: boolean;
  nativeStorageGranted?: boolean;
  quotesCount?: number;
  journalCount?: number;
  bookmarksCount?: number;
  wishlistCount?: number;
  isNightMode?: boolean;
  onToggleNightMode?: () => void;
  onOpenAudioModal?: () => void;
  isAudioPlaying?: boolean;
  onOpenThemeModal?: () => void;
  kidsModeEnabled?: boolean;
  onOpenKidsModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onSwitchView,
  isVip,
  onOpenVipModal,
  onOpenNewYearModal,
  isLibraryFiltersOpen = false,
  onToggleLibraryFilters,
  hasActiveLibraryFilters = false,
  onSyncFolder,
  onTriggerUpload,
  onOpenAutoOrganize,
  folderOrganizeMode = 'series',
  linkedFolderName,
  linkedFolderNeedsPermission = false,
  nativeStorageGranted = false,
  quotesCount = 0,
  journalCount = 0,
  bookmarksCount = 0,
  wishlistCount = 0,
  isNightMode = false,
  onToggleNightMode,
  onOpenAudioModal,
  isAudioPlaying = false,
  onOpenThemeModal,
  kidsModeEnabled = false,
  onOpenKidsModal,
}) => {
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const isBooksSection = currentView === 'library';
  const hasMenuStatusDot =
    isAudioPlaying ||
    Boolean(linkedFolderName) ||
    nativeStorageGranted ||
    linkedFolderNeedsPermission;

  return (
    <header className="sticky top-0 z-40 relative bg-[var(--card-bg)] border-b border-[var(--border-color)] px-2.5 sm:px-6 py-2 flex items-center justify-between gap-1.5 sm:gap-4 shadow-xl transition-colors duration-300">
      {/* Zone 1: Brand & Logo */}
      <button
        type="button"
        onClick={() => {
          setIsMoreMenuOpen(false);
          onSwitchView('library');
        }}
        className="flex items-center gap-2 sm:gap-3 cursor-pointer group min-w-0 flex-1 text-left"
      >
        <div className="relative shrink-0">
          <img
            src="/nekolover-192x192.png"
            alt="NekoLover Read"
            className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl object-cover border border-[var(--accent-pink)]/50 shadow-lg group-hover:scale-105 transition-transform shrink-0"
          />
        </div>
        <div className="min-w-0 flex-1">
          <span className="dark-reborn-title block text-xs sm:text-lg font-bold text-white leading-tight truncate">
            NekoLover Read
          </span>
          <span className="block text-[10px] sm:text-[11px] text-amber-200/95 font-medium truncate">
            Rumbo al 2027 ✨
          </span>
        </div>
      </button>

      {/* Zone 2: Top Controls (Install, Back, Hidden Filters, Settings, Three Dots, VIP Badge) */}
      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
        <PWAInstallButton />

        {!isBooksSection && (
          <button
            type="button"
            onClick={() => {
              setIsMoreMenuOpen(false);
              onSwitchView('library');
            }}
            className="min-h-[36px] px-2 sm:px-3 py-1.5 rounded-xl text-xs font-cute font-bold bg-black/40 border border-[var(--border-color)] hover:border-[var(--accent-pink)] text-white transition flex items-center gap-1 shadow-sm active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
            title="Volver a la Biblioteca"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Estantería</span>
          </button>
        )}

        {/* Hidden Filters Toggle (in Library) */}
        {isBooksSection && onToggleLibraryFilters && (
          <button
            type="button"
            onClick={() => {
              setIsMoreMenuOpen(false);
              onToggleLibraryFilters();
            }}
            aria-expanded={isLibraryFiltersOpen}
            aria-label={isLibraryFiltersOpen ? 'Ocultar menú de filtros' : 'Mostrar menú de filtros'}
            title={isLibraryFiltersOpen ? 'Ocultar filtros y búsqueda' : 'Buscar, filtrar, ordenar y ver sagas'}
            className={`relative min-h-[36px] min-w-[36px] px-2 sm:px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 shrink-0 ${
              isLibraryFiltersOpen || hasActiveLibraryFilters
                ? 'bg-[var(--accent-purple)]/25 border-[var(--accent-purple)] text-white shadow-sm'
                : 'bg-black/40 border-[var(--border-color)] text-white/90 hover:text-white hover:border-[var(--accent-pink)]'
            }`}
          >
            {isLibraryFiltersOpen ? (
              <X className="w-4 h-4 text-[var(--accent-pink)] shrink-0" />
            ) : (
              <SlidersHorizontal className="w-4 h-4 text-[var(--accent-pink)] shrink-0" />
            )}
            <span className="hidden md:inline whitespace-nowrap">Filtros</span>
            {hasActiveLibraryFilters && !isLibraryFiltersOpen && (
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[var(--accent-pink)]" />
            )}
          </button>
        )}

        {/* Prominent Kids & Teen Mode Button */}
        {onOpenKidsModal && (
          <button
            type="button"
            onClick={() => {
              setIsMoreMenuOpen(false);
              onOpenKidsModal();
            }}
            aria-label="Abrir Modo Niños y Jóvenes"
            title="Modo Niños y Jóvenes (hasta 16 años): Hadas, flores, rosa, aventura y stickers"
            className={`min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 shrink-0 whitespace-nowrap shadow-sm ${
              kidsModeEnabled
                ? 'bg-gradient-to-r from-pink-500 via-fuchsia-500 to-rose-400 text-white border-pink-200 shadow-pink-500/30'
                : 'bg-gradient-to-r from-pink-500/20 via-fuchsia-500/20 to-amber-400/20 border-pink-400/60 text-pink-200 hover:from-pink-500/35 hover:to-amber-400/30 hover:text-white'
            }`}
          >
            <span className="text-sm leading-none shrink-0" aria-hidden="true">
              {kidsModeEnabled ? '🧚‍♀️' : '🧸'}
            </span>
            <span className="hidden min-[400px]:inline">
              {kidsModeEnabled ? 'Niños ON' : 'Modo Niños'}
            </span>
          </button>
        )}

        {/* Settings Button (moved to top header) */}
        <button
          type="button"
          onClick={() => {
            setIsMoreMenuOpen(false);
            onSwitchView(currentView === 'settings' ? 'library' : 'settings');
          }}
          aria-label="Abrir Ajustes"
          title="Ajustes de lectura, decoraciones, respaldos y temas"
          className={`min-h-[36px] min-w-[36px] px-2 sm:px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 shrink-0 ${
            currentView === 'settings'
              ? 'bg-[var(--accent-pink)] text-black border-[var(--accent-pink)] font-bold shadow-sm'
              : 'bg-black/40 border-[var(--border-color)] hover:border-[var(--accent-pink)] text-white hover:bg-[var(--accent-pink)]/10'
          }`}
        >
          <Settings className="w-4 h-4 shrink-0" />
          <span className="hidden lg:inline whitespace-nowrap">Ajustes</span>
        </button>

        {/* Three Dots Menu (⋮) */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setIsMoreMenuOpen((prev) => !prev)}
            aria-expanded={isMoreMenuOpen}
            aria-label="Más opciones"
            title="Más opciones: Escaneo, Club VIP, Journal, Citas, Música y Temas"
            className={`relative min-h-[36px] min-w-[36px] px-1.5 sm:px-2 py-1.5 rounded-xl text-xs font-semibold border transition flex items-center justify-center cursor-pointer active:scale-95 ${
              isMoreMenuOpen || hasMenuStatusDot
                ? 'bg-purple-500/20 border-[var(--accent-purple)] text-white shadow-sm'
                : 'bg-black/40 border-[var(--border-color)] text-[var(--text-muted)] hover:text-white hover:border-[var(--accent-pink)]'
            }`}
          >
            <MoreVertical className="w-4 h-4 shrink-0" />
            {isAudioPlaying && (
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            )}
            {!isAudioPlaying && (linkedFolderName || nativeStorageGranted) && (
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-emerald-400" />
            )}
          </button>

          {isMoreMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsMoreMenuOpen(false)}
              />
              <div className="absolute right-0 top-11 z-50 w-64 max-w-[calc(100vw-1rem)] max-h-[80dvh] overflow-y-auto bg-[var(--card-bg)] border border-[var(--border-color)] rounded-2xl p-2 shadow-2xl modal-animate space-y-1">
                {/* Buscar y Filtros (Hidden Drawer) */}
                {onToggleLibraryFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      if (!isBooksSection) {
                        onSwitchView('library');
                        if (!isLibraryFiltersOpen) onToggleLibraryFilters();
                      } else {
                        onToggleLibraryFilters();
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl text-xs font-semibold hover:bg-white/10 text-[var(--text-main)] flex items-center justify-between transition cursor-pointer"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--accent-pink)] shrink-0" />
                      <span className="truncate">
                        {isBooksSection && isLibraryFiltersOpen
                          ? 'Ocultar filtros y búsqueda'
                          : 'Buscar, Filtros y Sagas'}
                      </span>
                    </span>
                    {hasActiveLibraryFilters && (
                      <span className="w-2 h-2 rounded-full bg-[var(--accent-pink)] shrink-0" />
                    )}
                  </button>
                )}

                {/* Escaneo Automático */}
                {onSyncFolder && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      onSyncFolder();
                    }}
                    className="w-full px-3 py-2 rounded-xl text-xs font-semibold hover:bg-white/10 text-[var(--text-main)] flex items-center justify-between transition cursor-pointer"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <FolderSync className="w-3.5 h-3.5 text-purple-300 shrink-0" />
                      <span className="truncate">
                        {linkedFolderName
                          ? `Escaneo Auto: ${linkedFolderName}`
                          : 'Escaneo Automático'}
                      </span>
                    </span>
                    {(linkedFolderName || nativeStorageGranted) && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                    )}
                  </button>
                )}

                {/* Escaneo Manual */}
                {onTriggerUpload && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      onTriggerUpload();
                    }}
                    className="w-full px-3 py-2 rounded-xl text-xs font-semibold hover:bg-white/10 text-[var(--text-main)] flex items-center justify-between transition cursor-pointer"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Search className="w-3.5 h-3.5 text-[var(--accent-pink)] shrink-0" />
                      <span className="truncate">Escaneo Manual</span>
                    </span>
                  </button>
                )}

                {/* Organizar por Autor o Serie */}
                {onOpenAutoOrganize && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      onOpenAutoOrganize();
                    }}
                    className="w-full px-3 py-2 rounded-xl text-xs font-semibold hover:bg-white/10 text-[var(--text-main)] flex items-center justify-between transition cursor-pointer"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Sparkles className="w-3.5 h-3.5 text-[var(--accent-pink)] shrink-0" />
                      <span className="truncate">Organizar por Autor / Serie</span>
                    </span>
                    <span className="text-[10px] text-[var(--accent-pink)] font-bold shrink-0">
                      {folderOrganizeMode === 'author'
                        ? 'Autor'
                        : folderOrganizeMode === 'both'
                          ? 'Ambos'
                          : folderOrganizeMode === 'none'
                            ? 'Off'
                            : 'Serie'}
                    </span>
                  </button>
                )}

                {/* Club VIP */}
                {onOpenVipModal && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      onOpenVipModal();
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      isVip
                        ? 'bg-amber-400/15 text-amber-300 border border-amber-400/30'
                        : 'hover:bg-amber-400/10 text-amber-300'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Crown className={`w-3.5 h-3.5 ${isVip ? 'fill-amber-400 text-amber-400' : 'text-amber-400'}`} />
                      <span>{isVip ? 'Membresía VIP Activa' : 'Club VIP ($2/mes)'}</span>
                    </span>
                    <span>👑</span>
                  </button>
                )}

                <div className="my-1 border-t border-white/10" />

                {/* Diario de Lectura (Journal - VIP Exclusivo) */}
                <button
                  type="button"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    if (!isVip && onOpenVipModal) {
                      onOpenVipModal('journal');
                    } else {
                      onSwitchView('journal');
                    }
                  }}
                  className={`w-full px-3 py-2 rounded-xl text-xs font-semibold hover:bg-white/10 flex items-center justify-between transition cursor-pointer ${
                    currentView === 'journal' ? 'bg-[var(--accent-pink)]/15 text-white' : 'text-[var(--text-main)]'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <NotebookPen className="w-3.5 h-3.5 text-[var(--accent-pink)] shrink-0" />
                    <span className="truncate">Diario de Lectura (Journal)</span>
                  </span>
                  {!isVip ? (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-amber-400/20 border border-amber-400/40 text-amber-300 shrink-0">
                      VIP 👑
                    </span>
                  ) : journalCount > 0 ? (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-[var(--accent-pink)]/20 text-[var(--accent-pink)] tabular-nums shrink-0">
                      {journalCount}
                    </span>
                  ) : null}
                </button>

                {/* Baúl de Citas */}
                <button
                  type="button"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    onSwitchView('quotes');
                  }}
                  className={`w-full px-3 py-2 rounded-xl text-xs font-semibold hover:bg-white/10 flex items-center justify-between transition cursor-pointer ${
                    currentView === 'quotes' ? 'bg-[var(--accent-pink)]/15 text-white' : 'text-[var(--text-main)]'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <QuoteIcon className="w-3.5 h-3.5 text-[var(--accent-pink)] shrink-0" />
                    <span className="truncate">Baúl de Citas y Notas</span>
                  </span>
                  {quotesCount > 0 && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-[var(--accent-pink)]/20 text-[var(--accent-pink)] shrink-0">
                      {quotesCount}
                    </span>
                  )}
                </button>

                {/* Marcadores */}
                <button
                  type="button"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    onSwitchView('bookmarks');
                  }}
                  className="w-full px-3 py-2 rounded-xl text-xs font-semibold hover:bg-white/10 text-[var(--text-main)] flex items-center justify-between transition cursor-pointer"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <BookmarkIcon className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span className="truncate">Marcadores guardados</span>
                  </span>
                  {bookmarksCount > 0 && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-amber-400/20 text-amber-300 shrink-0">
                      {bookmarksCount}
                    </span>
                  )}
                </button>

                {/* Estadísticas */}
                <button
                  type="button"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    onSwitchView('stats');
                  }}
                  className={`w-full px-3 py-2 rounded-xl text-xs font-semibold hover:bg-white/10 flex items-center justify-between transition cursor-pointer ${
                    currentView === 'stats' ? 'bg-[var(--accent-purple)]/15 text-white' : 'text-[var(--text-main)]'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <BarChart3 className="w-3.5 h-3.5 text-[var(--accent-purple)] shrink-0" />
                    <span className="truncate">Estadísticas de lectura</span>
                  </span>
                </button>

                {/* Lista de Deseos */}
                <button
                  type="button"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    onSwitchView('wishlist');
                  }}
                  className={`w-full px-3 py-2 rounded-xl text-xs font-semibold hover:bg-white/10 flex items-center justify-between transition cursor-pointer ${
                    currentView === 'wishlist' ? 'bg-[var(--accent-pink)]/15 text-white' : 'text-[var(--text-main)]'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <BookPlus className="w-3.5 h-3.5 text-[var(--accent-pink)] shrink-0" />
                    <span className="truncate">Lista de deseos</span>
                  </span>
                  {wishlistCount > 0 && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-[var(--accent-pink)]/20 text-[var(--accent-pink)] tabular-nums shrink-0">
                      {wishlistCount}
                    </span>
                  )}
                </button>

                <div className="my-1 border-t border-white/10" />

                {/* Modo Noche */}
                {onToggleNightMode && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      onToggleNightMode();
                    }}
                    className="w-full px-3 py-2 rounded-xl text-xs font-semibold hover:bg-white/10 text-[var(--text-main)] flex items-center justify-between transition cursor-pointer"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {isNightMode ? (
                        <Sun className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                      ) : (
                        <Moon className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
                      )}
                      <span className="truncate">
                        {isNightMode ? 'Desactivar Modo Noche' : 'Activar Modo Noche OLED'}
                      </span>
                    </span>
                  </button>
                )}

                {/* Música Ambiental */}
                {onOpenAudioModal && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      if (!isVip && onOpenVipModal) {
                        onOpenVipModal('music');
                      } else {
                        onOpenAudioModal();
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl text-xs font-semibold hover:bg-white/10 text-[var(--text-main)] flex items-center justify-between transition cursor-pointer"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {isAudioPlaying ? (
                        <Volume2 className="w-3.5 h-3.5 text-[var(--accent-purple)] shrink-0" />
                      ) : (
                        <Music className="w-3.5 h-3.5 text-[var(--accent-purple)] shrink-0" />
                      )}
                      <span className="truncate">Música ambiental</span>
                    </span>
                    {!isVip && <span className="text-[10px] text-amber-300 font-bold shrink-0">👑</span>}
                  </button>
                )}

                {/* Temas Visuales */}
                {onOpenThemeModal && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      onOpenThemeModal();
                    }}
                    className="w-full px-3 py-2 rounded-xl text-xs font-semibold hover:bg-white/10 text-[var(--text-main)] flex items-center justify-between transition cursor-pointer"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Palette className="w-3.5 h-3.5 text-[var(--accent-pink)] shrink-0" />
                      <span className="truncate">Cambiar tema visual</span>
                    </span>
                  </button>
                )}

                {/* Modo Niños y Jóvenes (hasta 16) */}
                {onOpenKidsModal && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      onOpenKidsModal();
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-xs font-semibold hover:bg-emerald-500/15 flex items-center justify-between transition cursor-pointer ${
                      kidsModeEnabled ? 'bg-emerald-500/15 text-emerald-200' : 'text-[var(--text-main)]'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="text-sm leading-none shrink-0">🧸</span>
                      <span className="truncate">Modo Niños y Jóvenes (hasta 16)</span>
                    </span>
                    {kidsModeEnabled && (
                      <span className="text-[10px] font-bold text-emerald-300 shrink-0">Activo</span>
                    )}
                  </button>
                )}

                {/* Rumbo al 2027 */}
                {onOpenNewYearModal && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      onOpenNewYearModal();
                    }}
                    className="w-full px-3 py-2 rounded-xl text-xs font-semibold hover:bg-amber-400/10 text-amber-200 flex items-center justify-between transition cursor-pointer"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                      <span className="truncate">Rumbo al 2027</span>
                    </span>
                    <span className="text-[10px] font-mono font-bold text-amber-300/90 shrink-0">2027</span>
                  </button>
                )}

                {/* Ajustes */}
                <button
                  type="button"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    onSwitchView('settings');
                  }}
                  className="w-full px-3 py-2 rounded-xl text-xs font-semibold hover:bg-white/10 text-[var(--text-main)] flex items-center justify-between transition cursor-pointer"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Settings className="w-3.5 h-3.5 text-[var(--accent-pink)] shrink-0" />
                    <span className="truncate">Ajustes de lectura y temas</span>
                  </span>
                </button>
              </div>
            </>
          )}
        </div>

        {isVip && (
          <button
            type="button"
            onClick={() => onOpenVipModal?.()}
            className="min-h-[36px] min-w-[34px] px-1.5 sm:px-2.5 py-1 rounded-xl bg-amber-400/20 border border-amber-400/40 text-amber-300 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer shadow-sm hover:bg-amber-400/30 transition whitespace-nowrap shrink-0"
            title="Membresía VIP Activa"
          >
            <Crown className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
            <span className="hidden sm:inline font-mono">VIP</span>
          </button>
        )}
      </div>
    </header>
  );
};

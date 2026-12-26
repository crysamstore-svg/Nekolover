import React from 'react';
import oakDeskTextureImg from '../assets/images/oak_desk_texture_1798210523794.jpg';
import bookStatusLeidoImg from '../assets/images/book_status_leido_1798210522266.jpg';
import bookStatusLeyendoImg from '../assets/images/book_status_leyendo_1798210522388.jpg';
import bookStatusPorLeerImg from '../assets/images/book_status_por_leer_1798210522869.jpg';

export type BookShelfStatusSelection = 'all' | 'completed' | 'reading' | 'want-to-read';

interface ReadingStatusBookShelfProps {
  completedCount: number;
  readingCount: number;
  wantToReadCount: number;
  selectedStatus: BookShelfStatusSelection;
  onSelectStatus: (status: BookShelfStatusSelection) => void;
  isVip?: boolean;
}

export const ReadingStatusBookShelf: React.FC<ReadingStatusBookShelfProps> = ({
  completedCount,
  readingCount,
  wantToReadCount,
  selectedStatus,
  onSelectStatus,
  isVip = false,
}) => {
  const handleToggle = (status: Exclude<BookShelfStatusSelection, 'all'>) => {
    onSelectStatus(status);
  };

  return (
    <div className="relative rounded-3xl overflow-hidden border border-[#d7b589]/40 shadow-2xl p-4 sm:p-6 md:p-8 bg-[#8a5d38]">
      {/* Photorealistic Sunlit Oak Desk Backdrop */}
      <img
        src={oakDeskTextureImg}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
      />

      {/* Subtle Warm Vignette for Depth & Book Pop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(255, 240, 214, 0.06) 0%, rgba(42, 22, 9, 0.34) 100%)',
        }}
      />

      {/* Top Helper Caption */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-4 sm:mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#241307]/70 backdrop-blur-sm border border-[#f5e6cc]/30 text-[#fdf3e1] text-[11px] font-semibold shadow-md">
          <span>{isVip ? '📚' : '👑'}</span>
          <span>
            {isVip
              ? 'Toca un libro para añadir o ver libros'
              : 'Exclusivo Club VIP · Toca un libro para desbloquear'}
          </span>
        </div>
      </div>

      {/* 3 Realistic Hardcover Books */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-4 md:gap-6 items-center justify-items-center max-w-4xl mx-auto pb-2">
        {/* BOOK 1: LEÍDO (Teal Clothbound) */}
        <button
          type="button"
          onClick={() => handleToggle('completed')}
          aria-pressed={selectedStatus === 'completed'}
          className={`group relative w-full max-w-[235px] sm:max-w-[245px] aspect-[3/4.1] text-left transition-all duration-300 cursor-pointer focus:outline-none sm:-rotate-2 hover:rotate-0 hover:-translate-y-1.5 ${
            selectedStatus === 'completed'
              ? 'sm:rotate-0 -translate-y-1.5 scale-[1.02]'
              : selectedStatus !== 'all'
                ? 'opacity-85 hover:opacity-100'
                : ''
          }`}
        >
          {/* Realistic Ambient Contact Shadow */}
          <div className="absolute inset-x-1 -bottom-3 top-4 rounded-xl bg-black/55 blur-lg pointer-events-none" />

          {/* Cream Page Edges */}
          <div
            className="absolute inset-0 translate-x-[5px] translate-y-[5px] rounded-r-xl rounded-l-md border border-[#b9a487]"
            style={{
              background: 'linear-gradient(90deg, #d7c5ab 0%, #efe4d2 45%, #cbb697 100%)',
            }}
          />

          {/* Main Hardcover Board */}
          <div
            className={`relative w-full h-full rounded-r-xl rounded-l-[5px] overflow-hidden flex flex-col justify-between transition-all bg-[#153a42] ${
              selectedStatus === 'completed'
                ? 'ring-2 ring-[#fdf3e1] shadow-[0_0_26px_rgba(253,243,225,0.5)]'
                : 'shadow-xl'
            }`}
          >
            {/* Photorealistic Open Book, Tea & Glasses on Teal Cloth */}
            <img
              src={bookStatusLeidoImg}
              alt="Libro leído con taza de té y gafas"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-[56%_56%] scale-[1.18] transition-transform duration-500 group-hover:scale-[1.22] pointer-events-none select-none"
            />

            {/* Top & Bottom Teal Scrims for Crisp Text Legibility */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(11,36,42,0.88) 0%, rgba(14,44,50,0.62) 24%, rgba(14,44,50,0.06) 46%, rgba(14,44,50,0.06) 68%, rgba(9,31,36,0.78) 84%, rgba(7,26,31,0.92) 100%)',
              }}
            />

            {/* Spine Crease Shadow on Left */}
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-4 pointer-events-none"
              style={{
                background:
                  'linear-gradient(90deg, rgba(6,20,23,0.72) 0%, rgba(255,255,255,0.14) 40%, rgba(0,0,0,0.28) 76%, transparent 100%)',
              }}
            />

            {/* Delicate Gold Foil Frame */}
            <div
              aria-hidden="true"
              className="absolute inset-2.5 left-3.5 border border-[#f2e2c6]/55 rounded-md pointer-events-none"
            />

            {/* Title + Count */}
            <div className="relative z-10 pt-4 sm:pt-5 px-4 pl-5 text-center w-full">
              <div className="flex items-center justify-center gap-1.5">
                <span className="text-[10px] text-[#f2e2c6]/90 drop-shadow">✦</span>
                <h3 className="font-serif font-bold tracking-[0.12em] text-xl sm:text-2xl text-[#fdf2dc] drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
                  LEÍDO
                </h3>
                <span className="text-[10px] text-[#f2e2c6]/90 drop-shadow">✦</span>
              </div>
              <span className="inline-flex items-center gap-1.5 mt-1 px-2.5 py-0.5 rounded-full bg-black/50 backdrop-blur-[2px] border border-[#f2e2c6]/40 text-[10px] font-mono font-bold text-[#fdf2dc] shadow-sm">
                <span>
                  {completedCount} {completedCount === 1 ? 'libro' : 'libros'}
                </span>
                <span className="text-[#f5d79b]">{isVip ? '· + Añadir' : '· VIP 👑'}</span>
              </span>
            </div>

            {/* Subtitle Plate */}
            <div className="relative z-10 w-full px-5 pl-6 pb-4 sm:pb-5">
              <div className="border-t border-[#f2e2c6]/45 pt-1.5 text-center">
                <p className="text-[10px] sm:text-[10.5px] font-medium text-[#fdf2dc] leading-tight drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                  El camino recorrido -
                </p>
                <p className="text-[10px] sm:text-[10.5px] font-semibold text-[#f7e7c8] leading-tight drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                  Libros terminados
                </p>
              </div>
            </div>
          </div>
        </button>

        {/* BOOK 2: LEYENDO (Terracotta Clothbound) */}
        <button
          type="button"
          onClick={() => handleToggle('reading')}
          aria-pressed={selectedStatus === 'reading'}
          className={`group relative w-full max-w-[235px] sm:max-w-[245px] aspect-[3/4.1] text-left transition-all duration-300 cursor-pointer focus:outline-none hover:-translate-y-1.5 ${
            selectedStatus === 'reading'
              ? '-translate-y-1.5 scale-[1.03]'
              : selectedStatus !== 'all'
                ? 'opacity-85 hover:opacity-100'
                : ''
          }`}
        >
          {/* Hanging Tan Ribbon Bookmark */}
          <div
            className="absolute left-5 -bottom-5 w-3.5 h-7 rounded-b-sm shadow-md pointer-events-none"
            style={{
              background: 'linear-gradient(180deg, #b89165 0%, #dfc095 100%)',
              clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)',
            }}
          />

          {/* Realistic Ambient Contact Shadow */}
          <div className="absolute inset-x-1 -bottom-3 top-4 rounded-xl bg-black/55 blur-lg pointer-events-none" />

          {/* Cream Page Edges */}
          <div
            className="absolute inset-0 translate-x-[5px] translate-y-[5px] rounded-r-xl rounded-l-md border border-[#b9a487]"
            style={{
              background: 'linear-gradient(90deg, #d7c5ab 0%, #efe4d2 45%, #cbb697 100%)',
            }}
          />

          {/* Main Hardcover Board */}
          <div
            className={`relative w-full h-full rounded-r-xl rounded-l-[5px] overflow-hidden flex flex-col justify-between transition-all bg-[#7d3b28] ${
              selectedStatus === 'reading'
                ? 'ring-2 ring-[#fdf3e1] shadow-[0_0_26px_rgba(253,243,225,0.5)]'
                : 'shadow-xl'
            }`}
          >
            {/* Photorealistic Terracotta Hardcover with Cozy Reader Painting */}
            <img
              src={bookStatusLeyendoImg}
              alt="Persona leyendo en un sillón acogedor"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04] pointer-events-none select-none"
            />

            {/* Subtle Top & Bottom Terracotta Scrims for Contrast */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(64,24,14,0.68) 0%, rgba(78,31,18,0.28) 20%, rgba(0,0,0,0) 32%, rgba(0,0,0,0) 76%, rgba(56,21,12,0.52) 89%, rgba(44,16,9,0.78) 100%)',
              }}
            />

            {/* Title + Count */}
            <div className="relative z-10 pt-3 sm:pt-3.5 px-4 pl-6 text-center w-full">
              <h3 className="font-serif font-bold tracking-[0.11em] text-xl sm:text-2xl text-[#fcf2dd] drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)]">
                LEYENDO
              </h3>
              <span className="inline-flex items-center gap-1.5 mt-0.5 px-2.5 py-0.5 rounded-full bg-black/45 backdrop-blur-[2px] border border-[#f5e3c6]/40 text-[10px] font-mono font-bold text-[#fcf2dd] shadow-sm">
                <span>{readingCount} en curso</span>
                <span className="text-[#f7d9a4]">{isVip ? '· + Añadir' : '· VIP 👑'}</span>
              </span>
            </div>

            {/* Subtitle Plate */}
            <div className="relative z-10 w-full px-5 pl-7 pb-3 sm:pb-3.5">
              <div className="border-t border-[#f5e3c6]/40 pt-1 text-center">
                <p className="text-[10px] sm:text-[10.5px] font-medium text-[#fcf2dd] leading-tight drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                  En el presente -
                </p>
                <p className="text-[10px] sm:text-[10.5px] font-semibold text-[#f7e7c8] leading-tight drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                  Páginas en curso
                </p>
              </div>
            </div>
          </div>
        </button>

        {/* BOOK 3: POR LEER (Midnight Navy Clothbound) */}
        <button
          type="button"
          onClick={() => handleToggle('want-to-read')}
          aria-pressed={selectedStatus === 'want-to-read'}
          className={`group relative w-full max-w-[235px] sm:max-w-[245px] aspect-[3/4.1] text-left transition-all duration-300 cursor-pointer focus:outline-none sm:rotate-2 hover:rotate-0 hover:-translate-y-1.5 ${
            selectedStatus === 'want-to-read'
              ? 'sm:rotate-0 -translate-y-1.5 scale-[1.02]'
              : selectedStatus !== 'all'
                ? 'opacity-85 hover:opacity-100'
                : ''
          }`}
        >
          {/* Tasseled Beige Ribbon Bookmark */}
          <div
            className="absolute left-5 -bottom-6 w-3.5 h-8 rounded-b-sm shadow-md pointer-events-none"
            style={{
              background: 'linear-gradient(180deg, #cbb595 0%, #e5d5bc 100%)',
              clipPath: 'polygon(0 0, 100% 0, 100% 100%, 75% 78%, 50% 100%, 25% 78%, 0 100%)',
            }}
          />

          {/* Realistic Ambient Contact Shadow */}
          <div className="absolute inset-x-1 -bottom-3 top-4 rounded-xl bg-black/55 blur-lg pointer-events-none" />

          {/* Cream Page Edges */}
          <div
            className="absolute inset-0 translate-x-[5px] translate-y-[5px] rounded-r-xl rounded-l-md border border-[#b9a487]"
            style={{
              background: 'linear-gradient(90deg, #d7c5ab 0%, #efe4d2 45%, #cbb697 100%)',
            }}
          />

          {/* Main Hardcover Board */}
          <div
            className={`relative w-full h-full rounded-r-xl rounded-l-[5px] overflow-hidden flex flex-col justify-between transition-all bg-[#0f1f36] ${
              selectedStatus === 'want-to-read'
                ? 'ring-2 ring-[#fdf3e1] shadow-[0_0_26px_rgba(253,243,225,0.5)]'
                : 'shadow-xl'
            }`}
          >
            {/* Photorealistic Midnight Navy Book Art (scaled to crop thin outer margin) */}
            <img
              src={bookStatusPorLeerImg}
              alt="Libros antiguos, telescopio y brújula bajo la luna"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center scale-[1.15] transition-transform duration-500 group-hover:scale-[1.2] pointer-events-none select-none"
            />

            {/* Subtle Top & Bottom Navy Scrims */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(6,15,30,0.78) 0%, rgba(10,22,40,0.34) 22%, rgba(0,0,0,0) 36%, rgba(0,0,0,0) 76%, rgba(6,14,28,0.62) 89%, rgba(4,10,22,0.88) 100%)',
              }}
            />

            {/* Delicate Gold Foil Frame */}
            <div
              aria-hidden="true"
              className="absolute inset-2.5 left-3.5 border border-[#edd9b8]/50 rounded-md pointer-events-none"
            />

            {/* Title + Count */}
            <div className="relative z-10 pt-3.5 sm:pt-4 px-4 pl-5 text-center w-full">
              <h3 className="font-serif font-bold tracking-[0.09em] text-xl sm:text-2xl text-[#fcf2dd] drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
                POR LEER
              </h3>
              <span className="inline-flex items-center gap-1.5 mt-0.5 px-2.5 py-0.5 rounded-full bg-black/50 backdrop-blur-[2px] border border-[#edd9b8]/40 text-[10px] font-mono font-bold text-[#fcf2dd] shadow-sm">
                <span>
                  {wantToReadCount} {wantToReadCount === 1 ? 'pendiente' : 'pendientes'}
                </span>
                <span className="text-[#f1cf82]">{isVip ? '· + Añadir' : '· VIP 👑'}</span>
              </span>
            </div>

            {/* Subtitle Plate */}
            <div className="relative z-10 w-full px-5 pl-6 pb-3.5 sm:pb-4">
              <div className="border-t border-[#edd9b8]/40 pt-1.5 text-center">
                <p className="text-[10px] sm:text-[10.5px] font-medium text-[#fcf2dd] leading-tight drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                  Próximos destinos -
                </p>
                <p className="text-[10px] sm:text-[10.5px] font-semibold text-[#f7e7c8] leading-tight drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                  Pendientes por descubrir
                </p>
              </div>
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};


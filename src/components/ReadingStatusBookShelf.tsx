import React from 'react';

export type BookShelfStatusSelection = 'all' | 'completed' | 'reading' | 'want-to-read';

interface ReadingStatusBookShelfProps {
  completedCount: number;
  readingCount: number;
  wantToReadCount: number;
  selectedStatus: BookShelfStatusSelection;
  onSelectStatus: (status: BookShelfStatusSelection) => void;
  isVip?: boolean;
}

const CornerFiligree: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 24 24"
    className={`w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#f3e3c6]/85 pointer-events-none ${className}`}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
  >
    <path d="M3 14 C3 6, 6 3, 14 3" strokeLinecap="round" />
    <path d="M3 9 C6 9, 9 6, 9 3" strokeLinecap="round" />
    <circle cx="5.5" cy="5.5" r="1.2" fill="currentColor" stroke="none" />
  </svg>
);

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
    <div
      className="relative rounded-3xl overflow-hidden border border-[#d7b589]/35 shadow-2xl p-4 sm:p-6 md:p-8"
      style={{
        background:
          'radial-gradient(ellipse at 18% 12%, rgba(255, 224, 178, 0.34) 0%, rgba(255, 224, 178, 0) 54%), linear-gradient(135deg, #b8875a 0%, #9b6b41 48%, #7f532f 100%)',
      }}
    >
      {/* Subtle Wood Plank & Grain Lines */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(62, 34, 14, 0.14) 0px, rgba(62, 34, 14, 0.14) 1px, transparent 1px, transparent 84px), repeating-linear-gradient(0deg, rgba(255, 232, 200, 0.08) 0px, rgba(255, 232, 200, 0.08) 2px, transparent 2px, transparent 14px)',
        }}
      />

      {/* Warm Diagonal Sunbeam & Window Shadow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(122deg, rgba(255, 236, 204, 0.24) 0%, rgba(255, 236, 204, 0.06) 38%, rgba(42, 22, 9, 0.28) 72%, rgba(28, 14, 5, 0.42) 100%)',
        }}
      />

      {/* Subtle Botanical Dried Leaf Accent (Desktop top-right) */}
      <svg
        viewBox="0 0 80 56"
        className="hidden sm:block absolute top-4 right-5 w-16 h-12 opacity-75 pointer-events-none drop-shadow-md"
        fill="none"
      >
        <path
          d="M10 42 C24 14, 50 10, 72 16 C56 36, 36 48, 10 42 Z"
          fill="#cbb892"
          stroke="#8a7756"
          strokeWidth="1.2"
        />
        <path d="M12 41 Q40 26 68 17" stroke="#8a7756" strokeWidth="1.2" strokeLinecap="round" />
      </svg>

      {/* Top Helper Caption */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-4 sm:mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2b180b]/60 backdrop-blur-sm border border-[#f5e6cc]/25 text-[#fdf3e1] text-[11px] font-semibold shadow-sm">
          <span>{isVip ? '📚' : '👑'}</span>
          <span>
            {isVip
              ? 'Toca un libro para añadir o ver libros'
              : 'Exclusivo Club VIP · Toca un libro para desbloquear'}
          </span>
        </div>
      </div>

      {/* 3 Hardcover Illustrated Books */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-4 md:gap-6 items-center justify-items-center max-w-4xl mx-auto pb-2">
        {/* BOOK 1: LEÍDO (Teal) */}
        <button
          type="button"
          onClick={() => handleToggle('completed')}
          aria-pressed={selectedStatus === 'completed'}
          className={`group relative w-full max-w-[235px] sm:max-w-[245px] aspect-[3/4.1] text-left transition-all duration-300 cursor-pointer focus:outline-none sm:-rotate-2 hover:rotate-0 hover:-translate-y-1.5 ${
            selectedStatus === 'completed'
              ? 'sm:rotate-0 -translate-y-1.5 scale-[1.02]'
              : selectedStatus !== 'all'
                ? 'opacity-80 hover:opacity-100'
                : ''
          }`}
        >
          {/* Book Drop Shadow */}
          <div className="absolute inset-x-2 -bottom-2.5 top-3 rounded-xl bg-black/45 blur-md pointer-events-none" />

          {/* Cream Page Edges (right + bottom) */}
          <div
            className="absolute inset-0 translate-x-[5px] translate-y-[5px] rounded-r-xl rounded-l-md border border-[#b9a487]"
            style={{
              background: 'linear-gradient(90deg, #d7c5ab 0%, #efe4d2 45%, #cbb697 100%)',
            }}
          />

          {/* Main Hardcover Board */}
          <div
            className={`relative w-full h-full rounded-r-xl rounded-l-[5px] overflow-hidden flex flex-col justify-between p-3 sm:p-3.5 transition-all ${
              selectedStatus === 'completed'
                ? 'ring-2 ring-[#fdf3e1] shadow-[0_0_25px_rgba(253,243,225,0.45)]'
                : 'shadow-xl'
            }`}
            style={{
              background: 'linear-gradient(155deg, #2b6770 0%, #1f4f57 60%, #173d44 100%)',
            }}
          >
            {/* Spine Crease on Left */}
            <div
              className="absolute inset-y-0 left-0 w-3.5 pointer-events-none"
              style={{
                background:
                  'linear-gradient(90deg, rgba(10,28,31,0.55) 0%, rgba(255,255,255,0.12) 45%, rgba(0,0,0,0.22) 78%, transparent 100%)',
              }}
            />

            {/* Ornate Cream Double Border */}
            <div className="relative z-10 w-full h-full border border-[#f2e2c6]/75 rounded-lg p-2 sm:p-2.5 flex flex-col items-center justify-between">
              <div className="absolute inset-1 border border-[#f2e2c6]/35 rounded-[5px] pointer-events-none" />
              <CornerFiligree className="absolute top-1 left-1" />
              <CornerFiligree className="absolute top-1 right-1 rotate-90" />
              <CornerFiligree className="absolute bottom-1 left-1 -rotate-90" />
              <CornerFiligree className="absolute bottom-1 right-1 rotate-180" />

              {/* Title + Count */}
              <div className="pt-1 text-center w-full pl-1.5">
                <div className="flex items-center justify-center gap-1.5">
                  <span className="text-[10px] text-[#f2e2c6]/85">✦</span>
                  <h3 className="font-serif font-bold tracking-[0.12em] text-xl sm:text-2xl text-[#f7ebd4] drop-shadow-sm">
                    LEÍDO
                  </h3>
                  <span className="text-[10px] text-[#f2e2c6]/85">✦</span>
                </div>
                <span className="inline-flex items-center gap-1.5 mt-0.5 px-2.5 py-0.5 rounded-full bg-black/30 border border-[#f2e2c6]/35 text-[10px] font-mono font-bold text-[#f7ebd4]">
                  <span>{completedCount} {completedCount === 1 ? 'libro' : 'libros'}</span>
                  <span className="text-[#f3dcb2]">{isVip ? '· + Añadir' : '· VIP 👑'}</span>
                </span>
              </div>

              {/* Custom Illustration: Open Book, Coffee Cup, Glasses & Botanicals */}
              <div className="w-full flex items-center justify-center pl-1.5 my-1">
                <svg viewBox="0 0 180 120" className="w-36 sm:w-40 h-auto drop-shadow-sm" fill="none">
                  {/* Sparkles */}
                  <path d="M90 8 L92 14 L98 16 L92 18 L90 24 L88 18 L82 16 L88 14 Z" fill="#f3dcb2" />
                  <circle cx="52" cy="18" r="1.5" fill="#f3dcb2" />
                  <circle cx="128" cy="18" r="1.5" fill="#f3dcb2" />
                  <circle cx="34" cy="48" r="1.3" fill="#f3dcb2" opacity="0.8" />
                  <circle cx="146" cy="44" r="1.3" fill="#f3dcb2" opacity="0.8" />

                  {/* Botanical Left Sprig */}
                  <path d="M24 84 Q18 56 30 34" stroke="#9ac2b0" strokeWidth="1.5" strokeLinecap="round" />
                  <ellipse cx="21" cy="68" rx="4.5" ry="2.5" transform="rotate(-35 21 68)" fill="#9ac2b0" />
                  <ellipse cx="28" cy="54" rx="4.5" ry="2.5" transform="rotate(28 28 54)" fill="#9ac2b0" />
                  <ellipse cx="24" cy="43" rx="4" ry="2.2" transform="rotate(-25 24 43)" fill="#9ac2b0" />

                  {/* Botanical Right Sprig */}
                  <path d="M154 78 Q160 52 148 30" stroke="#9ac2b0" strokeWidth="1.5" strokeLinecap="round" />
                  <ellipse cx="157" cy="62" rx="4.5" ry="2.5" transform="rotate(35 157 62)" fill="#9ac2b0" />
                  <ellipse cx="150" cy="48" rx="4.5" ry="2.5" transform="rotate(-28 150 48)" fill="#9ac2b0" />
                  <ellipse cx="153" cy="36" rx="4" ry="2.2" transform="rotate(22 153 36)" fill="#9ac2b0" />

                  {/* Open Book */}
                  <path d="M38 42 L86 35 L86 78 L38 86 Z" fill="#f6ebda" stroke="#5b4332" strokeWidth="1.5" />
                  <path d="M86 35 L134 42 L134 86 L86 78 Z" fill="#efe0c8" stroke="#5b4332" strokeWidth="1.5" />
                  <path d="M44 48 L80 43 M44 55 L80 50 M44 62 L80 57 M44 69 L80 64" stroke="#9f856b" strokeWidth="1.3" strokeLinecap="round" />
                  <path d="M92 43 L128 48 M92 50 L128 55 M92 57 L128 62 M92 64 L128 69" stroke="#9f856b" strokeWidth="1.3" strokeLinecap="round" />
                  {/* Book ribbon */}
                  <path d="M84 78 L82 94 L86 90 L90 94 L88 78 Z" fill="#d98a5b" />

                  {/* Coffee Cup + Saucer */}
                  <ellipse cx="136" cy="96" rx="18" ry="4.5" fill="#d8c3a5" stroke="#5b4332" strokeWidth="1.2" />
                  <path d="M123 76 H149 C149 89, 144 95, 136 95 C128 95, 123 89, 123 76 Z" fill="#f6ebda" stroke="#5b4332" strokeWidth="1.3" />
                  <path d="M149 79 C155 79, 155 88, 148 89" stroke="#5b4332" strokeWidth="1.5" fill="none" />
                  <ellipse cx="136" cy="76" rx="11.5" ry="2.6" fill="#7a4c2d" />
                  {/* Steam */}
                  <path d="M132 71 Q129 64 134 58 M140 70 Q143 63 138 57" stroke="#f7ebd4" strokeWidth="1.3" strokeLinecap="round" opacity="0.85" />

                  {/* Reading Glasses */}
                  <circle cx="63" cy="100" r="10" stroke="#c9935b" strokeWidth="2.2" fill="#f7ebd4" fillOpacity="0.16" />
                  <circle cx="91" cy="100" r="10" stroke="#c9935b" strokeWidth="2.2" fill="#f7ebd4" fillOpacity="0.16" />
                  <path d="M73 99 Q77 96 81 99" stroke="#c9935b" strokeWidth="2" strokeLinecap="round" />
                  <path d="M53 97 L44 91 M101 97 L109 91" stroke="#c9935b" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </div>

              {/* Subtitle Plate */}
              <div className="w-full pl-1.5 pb-0.5">
                <div className="border-t border-[#f2e2c6]/35 pt-1.5 text-center">
                  <p className="text-[10px] sm:text-[10.5px] font-medium text-[#f7ebd4] leading-tight">
                    El camino recorrido -
                  </p>
                  <p className="text-[10px] sm:text-[10.5px] font-semibold text-[#f7ebd4]/90 leading-tight">
                    Libros terminados
                  </p>
                </div>
              </div>
            </div>
          </div>
        </button>

        {/* BOOK 2: LEYENDO (Terracotta) */}
        <button
          type="button"
          onClick={() => handleToggle('reading')}
          aria-pressed={selectedStatus === 'reading'}
          className={`group relative w-full max-w-[235px] sm:max-w-[245px] aspect-[3/4.1] text-left transition-all duration-300 cursor-pointer focus:outline-none hover:-translate-y-1.5 ${
            selectedStatus === 'reading'
              ? '-translate-y-1.5 scale-[1.03]'
              : selectedStatus !== 'all'
                ? 'opacity-80 hover:opacity-100'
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

          {/* Book Drop Shadow */}
          <div className="absolute inset-x-2 -bottom-2.5 top-3 rounded-xl bg-black/45 blur-md pointer-events-none" />

          {/* Cream Page Edges */}
          <div
            className="absolute inset-0 translate-x-[5px] translate-y-[5px] rounded-r-xl rounded-l-md border border-[#b9a487]"
            style={{
              background: 'linear-gradient(90deg, #d7c5ab 0%, #efe4d2 45%, #cbb697 100%)',
            }}
          />

          {/* Main Hardcover Board */}
          <div
            className={`relative w-full h-full rounded-r-xl rounded-l-[5px] overflow-hidden flex flex-col justify-between p-3 sm:p-3.5 transition-all ${
              selectedStatus === 'reading'
                ? 'ring-2 ring-[#fdf3e1] shadow-[0_0_25px_rgba(253,243,225,0.45)]'
                : 'shadow-xl'
            }`}
            style={{
              background: 'linear-gradient(155deg, #ab5a42 0%, #8e4632 60%, #713524 100%)',
            }}
          >
            {/* Spine Crease on Left */}
            <div
              className="absolute inset-y-0 left-0 w-3.5 pointer-events-none"
              style={{
                background:
                  'linear-gradient(90deg, rgba(44,18,11,0.55) 0%, rgba(255,255,255,0.12) 45%, rgba(0,0,0,0.22) 78%, transparent 100%)',
              }}
            />

            {/* Ornate Cream Double Border */}
            <div className="relative z-10 w-full h-full border border-[#f5e3c6]/75 rounded-lg p-2 sm:p-2.5 flex flex-col items-center justify-between">
              <div className="absolute inset-1 border border-[#f5e3c6]/35 rounded-[5px] pointer-events-none" />
              <CornerFiligree className="absolute top-1 left-1" />
              <CornerFiligree className="absolute top-1 right-1 rotate-90" />
              <CornerFiligree className="absolute bottom-1 left-1 -rotate-90" />
              <CornerFiligree className="absolute bottom-1 right-1 rotate-180" />

              {/* Title + Count */}
              <div className="pt-1 text-center w-full pl-1.5">
                <h3 className="font-serif font-bold tracking-[0.1em] text-xl sm:text-2xl text-[#faeed8] drop-shadow-sm">
                  LEYENDO
                </h3>
                <span className="inline-flex items-center gap-1.5 mt-0.5 px-2.5 py-0.5 rounded-full bg-black/30 border border-[#f5e3c6]/35 text-[10px] font-mono font-bold text-[#faeed8]">
                  <span>{readingCount} en curso</span>
                  <span className="text-[#f7d9a4]">{isVip ? '· + Añadir' : '· VIP 👑'}</span>
                </span>
              </div>

              {/* Custom Illustration: Cozy Reader + Warm Lamp */}
              <div className="w-full flex items-center justify-center pl-1.5 my-1">
                <svg viewBox="0 0 180 120" className="w-36 sm:w-40 h-auto drop-shadow-sm" fill="none">
                  {/* Warm Ambient Lamp Glow */}
                  <circle cx="52" cy="42" r="28" fill="#f7c979" fillOpacity="0.22" />
                  {/* Floor Lamp */}
                  <path d="M40 106 L40 42 C40 34, 48 31, 56 34" stroke="#4d261a" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M32 106 H48" stroke="#4d261a" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M48 34 L63 34 L67 45 L44 45 Z" fill="#f3c572" stroke="#4d261a" strokeWidth="1.4" />

                  {/* Shelf Silhouette on Wall */}
                  <path d="M108 32 H152" stroke="#f5e3c6" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
                  <rect x="114" y="20" width="5" height="12" rx="1" fill="#f5e3c6" fillOpacity="0.35" />
                  <rect x="121" y="22" width="4" height="10" rx="1" fill="#f5e3c6" fillOpacity="0.28" />
                  <rect x="127" y="18" width="5" height="14" rx="1" fill="#f5e3c6" fillOpacity="0.38" />

                  {/* Cozy Armchair */}
                  <rect x="64" y="48" width="66" height="54" rx="14" fill="#c77b59" stroke="#53281b" strokeWidth="1.6" />
                  <rect x="58" y="72" width="14" height="28" rx="6" fill="#b36847" stroke="#53281b" strokeWidth="1.5" />
                  <rect x="122" y="72" width="14" height="28" rx="6" fill="#b36847" stroke="#53281b" strokeWidth="1.5" />
                  {/* Chair legs */}
                  <path d="M68 102 L65 111 M126 102 L129 111" stroke="#4d261a" strokeWidth="2.8" strokeLinecap="round" />

                  {/* Cushion + Blanket */}
                  <rect x="74" y="46" width="38" height="20" rx="7" fill="#f6ead7" stroke="#53281b" strokeWidth="1.2" />
                  <path d="M98 78 L124 78 L128 102 L100 102 Z" fill="#f0c77c" stroke="#53281b" strokeWidth="1.2" />

                  {/* Reader Figure */}
                  <circle cx="96" cy="52" r="9.5" fill="#efd0b4" stroke="#4d261a" strokeWidth="1.3" />
                  {/* Hair */}
                  <path d="M86 52 C85 40, 104 39, 106 51 C107 58, 102 62, 99 61 C101 55, 98 48, 92 48 C88 49, 88 56, 87 60 Z" fill="#3a231c" />
                  {/* Cozy Sweater */}
                  <path d="M84 61 C88 58, 104 59, 108 66 L112 80 L84 82 Z" fill="#e8ae58" stroke="#4d261a" strokeWidth="1.3" />
                  {/* Jeans / Legs */}
                  <path d="M84 80 L63 87 L56 101" stroke="#36556b" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M98 81 L78 89 L68 104" stroke="#2c4659" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />

                  {/* Book in Hands */}
                  <path d="M77 63 L90 67 L98 62 L97 73 L87 76 L76 72 Z" fill="#faf0df" stroke="#4d261a" strokeWidth="1.3" />
                </svg>
              </div>

              {/* Subtitle Plate */}
              <div className="w-full pl-1.5 pb-0.5">
                <div className="border-t border-[#f5e3c6]/35 pt-1.5 text-center">
                  <p className="text-[10px] sm:text-[10.5px] font-medium text-[#faeed8] leading-tight">
                    En el presente -
                  </p>
                  <p className="text-[10px] sm:text-[10.5px] font-semibold text-[#faeed8]/90 leading-tight">
                    Páginas en curso
                  </p>
                </div>
              </div>
            </div>
          </div>
        </button>

        {/* BOOK 3: POR LEER (Midnight Navy) */}
        <button
          type="button"
          onClick={() => handleToggle('want-to-read')}
          aria-pressed={selectedStatus === 'want-to-read'}
          className={`group relative w-full max-w-[235px] sm:max-w-[245px] aspect-[3/4.1] text-left transition-all duration-300 cursor-pointer focus:outline-none sm:rotate-2 hover:rotate-0 hover:-translate-y-1.5 ${
            selectedStatus === 'want-to-read'
              ? 'sm:rotate-0 -translate-y-1.5 scale-[1.02]'
              : selectedStatus !== 'all'
                ? 'opacity-80 hover:opacity-100'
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

          {/* Book Drop Shadow */}
          <div className="absolute inset-x-2 -bottom-2.5 top-3 rounded-xl bg-black/45 blur-md pointer-events-none" />

          {/* Cream Page Edges */}
          <div
            className="absolute inset-0 translate-x-[5px] translate-y-[5px] rounded-r-xl rounded-l-md border border-[#b9a487]"
            style={{
              background: 'linear-gradient(90deg, #d7c5ab 0%, #efe4d2 45%, #cbb697 100%)',
            }}
          />

          {/* Main Hardcover Board */}
          <div
            className={`relative w-full h-full rounded-r-xl rounded-l-[5px] overflow-hidden flex flex-col justify-between p-3 sm:p-3.5 transition-all ${
              selectedStatus === 'want-to-read'
                ? 'ring-2 ring-[#fdf3e1] shadow-[0_0_25px_rgba(253,243,225,0.45)]'
                : 'shadow-xl'
            }`}
            style={{
              background: 'linear-gradient(155deg, #213757 0%, #162841 62%, #0f1c2e 100%)',
            }}
          >
            {/* Spine Crease on Left */}
            <div
              className="absolute inset-y-0 left-0 w-3.5 pointer-events-none"
              style={{
                background:
                  'linear-gradient(90deg, rgba(6,13,24,0.65) 0%, rgba(255,255,255,0.12) 45%, rgba(0,0,0,0.25) 78%, transparent 100%)',
              }}
            />

            {/* Ornate Cream Double Border */}
            <div className="relative z-10 w-full h-full border border-[#edd9b8]/75 rounded-lg p-2 sm:p-2.5 flex flex-col items-center justify-between">
              <div className="absolute inset-1 border border-[#edd9b8]/35 rounded-[5px] pointer-events-none" />
              <CornerFiligree className="absolute top-1 left-1" />
              <CornerFiligree className="absolute top-1 right-1 rotate-90" />
              <CornerFiligree className="absolute bottom-1 left-1 -rotate-90" />
              <CornerFiligree className="absolute bottom-1 right-1 rotate-180" />

              {/* Title + Count */}
              <div className="pt-1 text-center w-full pl-1.5">
                <h3 className="font-serif font-bold tracking-[0.08em] text-xl sm:text-2xl text-[#f7ebd4] drop-shadow-sm">
                  POR LEER
                </h3>
                <span className="inline-flex items-center gap-1.5 mt-0.5 px-2.5 py-0.5 rounded-full bg-black/35 border border-[#edd9b8]/35 text-[10px] font-mono font-bold text-[#f7ebd4]">
                  <span>{wantToReadCount} {wantToReadCount === 1 ? 'pendiente' : 'pendientes'}</span>
                  <span className="text-[#f1cf82]">{isVip ? '· + Añadir' : '· VIP 👑'}</span>
                </span>
              </div>

              {/* Custom Illustration: Crescent Moon, Stars, Stack of Books, Telescope & Compass */}
              <div className="w-full flex items-center justify-center pl-1.5 my-1">
                <svg viewBox="0 0 180 120" className="w-36 sm:w-40 h-auto drop-shadow-sm" fill="none">
                  {/* Crescent Moon */}
                  <path
                    d="M96 14 C87 14, 81 21, 82 29 C83 37, 90 42, 99 40 C93 38, 89 33, 89 27 C89 21, 92 16, 96 14 Z"
                    fill="#f1cf82"
                  />
                  {/* Stars */}
                  <path d="M58 20 L60 25 L65 27 L60 29 L58 34 L56 29 L51 27 L56 25 Z" fill="#f1cf82" />
                  <path d="M124 22 L126 27 L131 29 L126 31 L124 36 L122 31 L117 29 L122 27 Z" fill="#f1cf82" />
                  <circle cx="42" cy="38" r="1.4" fill="#f1cf82" />
                  <circle cx="72" cy="14" r="1.2" fill="#f1cf82" />
                  <circle cx="110" cy="15" r="1.2" fill="#f1cf82" />
                  <circle cx="142" cy="40" r="1.4" fill="#f1cf82" />

                  {/* Leaning Book on Left */}
                  <rect
                    x="32"
                    y="67"
                    width="13"
                    height="36"
                    rx="2"
                    transform="rotate(-14 32 67)"
                    fill="#8c543e"
                    stroke="#f3e2c4"
                    strokeOpacity="0.6"
                    strokeWidth="1"
                  />

                  {/* Stacked Books */}
                  <rect x="46" y="92" width="66" height="12" rx="3" fill="#4f7c80" stroke="#101d30" strokeWidth="1.2" />
                  <rect x="50" y="81" width="58" height="11" rx="3" fill="#d9b477" stroke="#101d30" strokeWidth="1.2" />
                  <rect x="48" y="70" width="60" height="11" rx="3" fill="#a85a45" stroke="#101d30" strokeWidth="1.2" />
                  <rect x="53" y="60" width="50" height="10" rx="3" fill="#d79c5b" stroke="#101d30" strokeWidth="1.2" />
                  <rect x="57" y="50" width="42" height="10" rx="3" fill="#5e8c87" stroke="#101d30" strokeWidth="1.2" />
                  {/* Page line accents */}
                  <path d="M51 98 H106 M55 86 H103 M53 75 H103" stroke="#f5e6cc" strokeOpacity="0.45" strokeWidth="1" />

                  {/* Brass Telescope */}
                  <path d="M126 74 L117 98 M126 74 L135 98 M126 74 L126 99" stroke="#9d8560" strokeWidth="1.6" strokeLinecap="round" />
                  <path d="M110 73 L144 61 L147 68 L113 79 Z" fill="#c79e5e" stroke="#3c2b17" strokeWidth="1.2" />

                  {/* Golden Compass */}
                  <circle cx="130" cy="100" r="10" fill="#f4e4c7" stroke="#c79e5e" strokeWidth="2.4" />
                  <path d="M130 93 L132.5 100 L130 107 L127.5 100 Z" fill="#a64a38" />
                  <circle cx="130" cy="100" r="1.4" fill="#3c2b17" />
                </svg>
              </div>

              {/* Subtitle Plate */}
              <div className="w-full pl-1.5 pb-0.5">
                <div className="border-t border-[#edd9b8]/35 pt-1.5 text-center">
                  <p className="text-[10px] sm:text-[10.5px] font-medium text-[#f7ebd4] leading-tight">
                    Próximos destinos -
                  </p>
                  <p className="text-[10px] sm:text-[10.5px] font-semibold text-[#f7ebd4]/90 leading-tight">
                    Pendientes por descubrir
                  </p>
                </div>
              </div>
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};

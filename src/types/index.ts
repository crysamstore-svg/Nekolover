export type BookCategory = 'all' | 'reading' | 'unread' | 'completed' | 'abandoned' | 'favorites';

export type BookType = 'demo' | 'pdf' | 'epub' | 'text';

export type ShelfStyle =
  | 'kawaii-bat'
  | 'fantasy-gold'
  | 'dark-gothic'
  | 'wood-oak'
  | 'digital-neon'
  | 'kids-treehouse'
  | 'kids-galaxy'
  | 'kids-arcade'
  | 'kids-fairy';

export type KidsAgeGroup = 'explorador' | 'aventura' | 'juvenil';

export interface KidsModeConfig {
  enabled: boolean;
  ageGroup: KidsAgeGroup;
  readerName: string;
  hideMatureDecor: boolean;
}

export type ShelfViewMode = 'mixed' | 'covers' | 'spines' | 'stacks';

export type BookShelfOrientation = 'spine' | 'flat' | 'cover';

export type FolderOrganizeMode = 'series' | 'author' | 'both' | 'none';

export interface Book {
  id: string;
  title: string;
  author: string;
  category: 'reading' | 'unread' | 'completed' | 'abandoned';
  favorite: boolean;
  emoji: string;
  type: BookType;
  content?: string[]; // Array of page texts for demo/text books
  coverGradient?: string;
  coverImage?: string; // Public HTTPS URL or compressed local Data URL cover
  genres?: string[];
  description?: string;
  publisher?: string;
  publishedYear?: string;
  language?: string;
  isbn?: string;
  series?: string;
  seriesIndex?: number;
  folderPath?: string;
  metadataSource?: 'epub' | 'pdf' | 'text' | 'public_api' | 'manual' | 'default';
  metadataFetchedAt?: number;
  fileName?: string;
  fileSize?: string;
  currentPage: number;
  totalPages: number;
  progressPercent: number;
  collectionIds?: string[];
  shelfOrder?: number;
  addedAt: number;
  lastReadAt?: number;
}

export interface BookCollection {
  id: string;
  name: string;
  emoji: string;
  kind?: 'series' | 'author' | 'folder' | 'manual';
  createdAt: number;
}

export interface Quote {
  id: string;
  bookId: string;
  bookTitle: string;
  chapter: string;
  page?: number;
  emotion: string;
  text: string;
  comment?: string;
  createdAt: number;
}

export interface PageNote {
  id: string;
  bookId: string;
  page: number;
  lineText: string;
  note: string;
  createdAt: number;
  updatedAt?: number;
}

export interface PageSticker {
  id: string;
  emoji: string;
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
  isLocked?: boolean; // When placed, locked in place; click to unlock and move
}

export type BookmarkStyleId =
  | 'dark-romance-art'
  | 'fantasia-art'
  | 'kawaii-dark-art'
  | 'pergamino-antiguo'
  | 'fantasia-celestial'
  | 'obsidiana-gotica'
  | 'vainilla-fresa'
  | 'dark-reborn'
  | 'lila-pastel'
  | 'azul-cielo'
  | 'fantasia-dorada';

export type QuoteCardFontId =
  | 'lora'
  | 'cormorant'
  | 'playfair'
  | 'cinzel'
  | 'unifraktur'
  | 'pirata'
  | 'eb-garamond';

export type QuoteCardFormat = 'bookmark' | 'post';

export interface SavedBookmarkDesign {
  id: string;
  title: string;
  quoteText: string;
  author?: string;
  referenceLabel?: string;
  comment?: string;
  styleId: BookmarkStyleId;
  fontId?: QuoteCardFontId;
  includeComment: boolean;
  createdAt: number;
}

export interface Bookmark {
  id: string;
  bookId: string;
  bookTitle: string;
  page: number;
  note?: string;
  styleId?: BookmarkStyleId;
  customDesignId?: string;
  quoteText?: string;
  label?: string;
  createdAt: number;
}

export type HighlightColor = 
  | 'pink' 
  | 'purple' 
  | 'gold' 
  | 'emerald' 
  | 'lila' 
  | 'gris' 
  | 'rosa-pastel' 
  | 'rojo';

export interface TextHighlight {
  id: string;
  bookId: string;
  page: number;
  text: string;
  color: HighlightColor;
  createdAt: number;
}

export type ReaderModeId = 'dark-oled' | 'vanilla-fresa' | 'sepia-pergamino' | 'azul-abisal' | 'papel-dia';

export interface ReaderModeOption {
  id: ReaderModeId;
  name: string;
  bg: string;
  text: string;
  accent: string;
}

export type ThemeId =
  | 'kawaii-dark'
  | 'vanilla-fresa'
  | 'vanilla-fresa-claro'
  | 'azul-cielo-claro'
  | 'lila-claro'
  | 'nocturno'
  | 'brujita-lavanda'
  | 'carmesi-vampiro'
  | 'aventura-bosque'
  | 'galaxia-junior'
  | 'comic-pop'
  | 'hadas-rosa';

export interface ThemeOption {
  id: ThemeId;
  name: string;
  subtitle: string;
  icon: string;
  primary: string;
  card: string;
  accent: string;
  isLight?: boolean;
}

export interface FontOption {
  id: string;
  name: string;
  family: string;
  category: string;
  preview: string;
}

export interface DailyReadingStat {
  date: string; // YYYY-MM-DD
  dayLabel: string; // e.g. "Lun", "Mar"
  formattedDate: string; // e.g. "20 Oct"
  minutes: number;
  pages: number;
  booksCount: number;
}

export interface ReadingSession {
  id: string;
  bookId: string;
  bookTitle: string;
  minutes: number;
  pagesRead: number;
  timestamp: number;
}

export interface ReadingStatsData {
  dailyRecords: Record<string, { minutes: number; pages: number; bookIds: string[] }>;
  sessions: ReadingSession[];
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
}

export interface ShelfBackgroundConfig {
  customImage: string | null;
  presetId?: string;
  overlayDarkness: number; // 10 to 95 (%)
  blur: number; // 0 to 12 (px)
  fit: 'cover' | 'contain' | 'pattern';
  positionX?: number; // 0 to 100 (%)
  positionY?: number; // 0 to 100 (%)
}

export type ShelfDecorTheme = 'none' | 'kawaii' | 'dark' | 'fantasy' | 'kids';

export type ShelfBookendId =
  | 'none'
  | 'readers-silhouette'
  | 'fairy-wings'
  | 'gothic-raven-skull'
  | 'dark-rose-sword'
  | 'dark-dynamic'
  | 'kids-rockets'
  | 'kids-owls'
  | 'kids-fairies';

export type ShelfDecorPropId =
  // Kawaii props (10)
  | 'kawaii-eye-left'
  | 'kawaii-eye-right'
  | 'kawaii-twin-hearts'
  | 'kawaii-bunny-couple'
  | 'kawaii-rose-vase'
  | 'kawaii-pink-rose'
  | 'kawaii-twin-daisies'
  | 'kawaii-rosebuds'
  | 'kawaii-pink-flower'
  | 'kawaii-pink-bow'
  // Fantasía props (20)
  | 'fantasy-dragon-blue'
  | 'fantasy-dragon-purple'
  | 'fantasy-dragon-orb'
  | 'fantasy-castle'
  | 'fantasy-elf-queen'
  | 'fantasy-elf-archer'
  | 'fantasy-crown-blue'
  | 'fantasy-crown-purple'
  | 'fantasy-sword-ice'
  | 'fantasy-sword-rose'
  | 'fantasy-witch-cat'
  | 'fantasy-witch-cauldron'
  | 'fantasy-fairy-blue'
  | 'fantasy-fairy-pink'
  | 'fantasy-orbs-witch'
  | 'fantasy-potion-candle'
  | 'fantasy-night-potions'
  | 'fantasy-arcane-stack'
  | 'fantasy-obsidian-tomes'
  | 'fantasy-dried-flowers'
  | 'fantasy-celestial-orb'
  | 'fantasy-armillary-sphere'
  | 'fantasy-glowing-potion'
  | 'fantasy-gold-lantern'
  | 'fantasy-daisy-vase'
  | 'fantasy-galaxy-globe'
  | 'fantasy-royal-crown'
  // Dark Romance props (19)
  | 'dark-bloody-knife'
  | 'dark-bloody-skull'
  | 'dark-broken-heart'
  | 'dark-bloody-dagger'
  | 'dark-masked-stalker'
  | 'dark-black-widow'
  | 'dark-ghost-specter'
  | 'dark-floral-skull'
  | 'dark-bat-stand'
  | 'dark-black-rose-vase'
  | 'dark-ouija-board'
  | 'dark-gothic-candle'
  | 'dark-vows-stack'
  | 'dark-raven-perch'
  | 'dark-candle-heart'
  | 'dark-crimson-roses-vase'
  | 'dark-sacred-heart'
  | 'dark-crimson-hourglass'
  | 'dark-skull-rose-candles'
  // Kids & Teen SVG props (14)
  | 'kids-rocket'
  | 'kids-dino'
  | 'kids-globe'
  | 'kids-owl'
  | 'kids-headphones'
  | 'kids-trophy'
  | 'kids-plant'
  | 'kids-telescope'
  | 'kids-gamepad'
  | 'kids-compass'
  | 'kids-fairy-house'
  | 'kids-flower-bouquet'
  | 'kids-butterfly-jar'
  | 'kids-unicorn';

export interface ShelfDecorConfig {
  theme: ShelfDecorTheme;
  enabledProps: ShelfDecorPropId[];
  hiddenSlotIds?: string[];
  bookend?: ShelfBookendId;
  ledGlow: boolean;
  hangingVines: boolean;
}

export interface MusicTrack {
  id: string;
  title: string;
  artist?: string;
  fileName?: string;
  fileSize?: string;
  duration?: number;
  isCustom: boolean;
  type?: 'soundscape-rain' | 'soundscape-purr' | 'file';
  addedAt: number;
}

export type JournalMoodId =
  | 'enamorada'
  | 'intrigada'
  | 'destrozada'
  | 'inspirada'
  | 'relajada'
  | 'emocionada';

export type JournalCategoryMotif =
  | 'dagger-roses'
  | 'mafia-crown'
  | 'moon-crystal'
  | 'rose-ribbon'
  | 'raven-key'
  | 'skull-candle'
  | 'stars-compass'
  | 'cat-quill';

export interface JournalCategory {
  id: string;
  name: string;
  subtitle: string;
  coverImage?: string;
  accentHex: string;
  bgFromHex: string;
  bgToHex: string;
  motif: JournalCategoryMotif;
  isCustom?: boolean;
  createdAt?: number;
}

export interface JournalEntry {
  id: string;
  categoryId?: string;
  date: string; // YYYY-MM-DD
  title: string;
  content: string;
  bookId?: string;
  bookTitle?: string;
  bookAuthor?: string;
  bookCover?: string;
  bookColor?: string;
  mood?: JournalMoodId;
  rating?: number; // 1 to 5
  pagesRead?: number;
  prompt?: string;
  favoriteQuote?: string;
  createdAt: number;
  updatedAt?: number;
}

export type WishlistPriority = 'alta' | 'media' | 'baja';

export type WishlistFormat = 'cualquiera' | 'epub' | 'pdf' | 'fisico';

export interface WishlistItem {
  id: string;
  title: string;
  author?: string;
  series?: string;
  format?: WishlistFormat;
  priority: WishlistPriority;
  notes?: string;
  acquired: boolean;
  createdAt: number;
  updatedAt?: number;
}

export type VipFeatureReason =
  | 'music'
  | 'fonts'
  | 'shelf_bg'
  | 'stickers'
  | 'highlights'
  | 'notes'
  | 'shelf_decor'
  | 'journal'
  | 'reading_tracker'
  | 'wishlist';


import {
  ShelfBookendId,
  ShelfDecorConfig,
  ShelfDecorPropId,
  ShelfDecorTheme,
} from '../types';

export interface ShelfDecorCatalogItem {
  id: ShelfDecorPropId;
  category: Exclude<ShelfDecorTheme, 'none'>;
  name: string;
  subtitle: string;
  reaction: string;
  accentColor: string;
  vipOnly?: boolean;
}

export interface ShelfBookendCatalogItem {
  id: Exclude<ShelfBookendId, 'none'>;
  category: Exclude<ShelfDecorTheme, 'none'>;
  name: string;
  subtitle: string;
  reaction: string;
  accentColor: string;
  vipOnly?: boolean;
}

export interface ShelfDecorPreset {
  id: Exclude<ShelfDecorTheme, 'none'>;
  name: string;
  shortLabel: string;
  subtitle: string;
  description: string;
  props: ShelfDecorPropId[];
  bookend: ShelfBookendId;
  ledGlow: boolean;
  hangingVines: boolean;
  cardAccent: string;
}

export const DARK_BOOKEND_ROTATION: Exclude<
  ShelfBookendId,
  'none' | 'dark-dynamic' | 'readers-silhouette' | 'fairy-wings'
>[] = ['gothic-raven-skull', 'dark-rose-sword', 'crimson-hands'];

export const SHELF_BOOKEND_CATALOG: ShelfBookendCatalogItem[] = [
  {
    id: 'readers-silhouette',
    category: 'kawaii',
    name: 'Lectores en Silueta',
    subtitle: 'Pareja leyendo con base negra',
    reaction: 'Dos lectores incansables sosteniendo tu fila favorita.',
    accentColor: '#f9a8d4',
  },
  {
    id: 'fairy-wings',
    category: 'fantasy',
    name: 'Alas de Hada',
    subtitle: 'Madera cálida y vitral ámbar',
    reaction: 'Alas translúcidas brillando con magia del bosque.',
    accentColor: '#fbbf24',
    vipOnly: true,
  },
  {
    id: 'gothic-raven-skull',
    category: 'dark',
    name: 'Cráneo y Cuervo',
    subtitle: 'Cuervo nocturno sobre cráneo gótico',
    reaction: 'Un cuervo vigila en silencio tus historias más oscuras.',
    accentColor: '#e2e8f0',
  },
  {
    id: 'dark-rose-sword',
    category: 'dark',
    name: 'Espada y Rosas',
    subtitle: 'Hoja de obsidiana y espinas carmesí',
    reaction: 'Acero gótico envuelto en rosas carmesí custodiando la balda.',
    accentColor: '#f43f5e',
    vipOnly: true,
  },
  {
    id: 'crimson-hands',
    category: 'dark',
    name: 'Manos Cuerda Carmesí',
    subtitle: 'Manos atadas con cuerda carmesí',
    reaction: 'Manos atadas con cuerda carmesí resguardando tus tomos oscuros.',
    accentColor: '#e11d48',
    vipOnly: true,
  },
  {
    id: 'dark-dynamic',
    category: 'dark',
    name: 'Dark Cambiante',
    subtitle: 'Alterna los sujetalibros dark en cada repisa',
    reaction: 'Cada repisa cambia entre Cráneo & Cuervo, Espada & Rosas y Cuerda Carmesí.',
    accentColor: '#fb7185',
    vipOnly: true,
  },
];

export const SHELF_DECOR_PRESETS: ShelfDecorPreset[] = [
  {
    id: 'kawaii',
    name: 'Kawaii',
    shortLabel: 'Kawaii',
    subtitle: 'Conejitos, flores pastel y lazos',
    description:
      'Conejitos Enamorados, Jarrón de Rosas, Corazones Gemelos, Ojitos Anime, Margaritas y Lazo Corazón.',
    props: [
      'kawaii-bunny-couple',
      'kawaii-rose-vase',
      'kawaii-twin-hearts',
      'kawaii-pink-rose',
      'kawaii-twin-daisies',
      'kawaii-pink-bow',
      'kawaii-eye-left',
      'kawaii-eye-right',
      'kawaii-rosebuds',
      'kawaii-pink-flower',
    ],
    bookend: 'readers-silhouette',
    ledGlow: true,
    hangingVines: true,
    cardAccent: '#f9a8d4',
  },
  {
    id: 'fantasy',
    name: 'Fantasía',
    shortLabel: 'Fantasía',
    subtitle: 'Dragones, elfos, hadas y castillo',
    description:
      'Castillo Celestial, Dragones Bebé, Realeza Elfa, Coronas Reales, Espadas Rúnicas, Brujitas y Hadas.',
    props: [
      'fantasy-castle',
      'fantasy-dragon-blue',
      'fantasy-dragon-purple',
      'fantasy-dragon-orb',
      'fantasy-elf-queen',
      'fantasy-crown-blue',
      'fantasy-witch-cat',
      'fantasy-fairy-pink',
      'fantasy-sword-ice',
    ],
    bookend: 'fairy-wings',
    ledGlow: true,
    hangingVines: true,
    cardAccent: '#fbbf24',
  },
  {
    id: 'dark',
    name: 'Dark Romance',
    shortLabel: 'Dark',
    subtitle: 'Standees góticos y misterio carmesí',
    description:
      'Encapuchado Nocturno, Viuda Negra, Daga Táctica, Corazón de Espinas, Cráneo y Cuchillo Carmesí.',
    props: [
      'dark-masked-stalker',
      'dark-black-widow',
      'dark-bloody-dagger',
      'dark-broken-heart',
      'dark-bloody-skull',
      'dark-bloody-knife',
    ],
    bookend: 'dark-dynamic',
    ledGlow: true,
    hangingVines: true,
    cardAccent: '#fb7185',
  },
];

export const SHELF_DECOR_CATALOG: ShelfDecorCatalogItem[] = [
  // 1. KAWAII (10)
  {
    id: 'kawaii-bunny-couple',
    category: 'kawaii',
    name: 'Conejitos Enamorados',
    subtitle: 'Pareja pastel con rosas y lazo',
    reaction: 'Dos conejitos enamorados cuidando tu historia romántica favorita.',
    accentColor: '#f9a8d4',
    vipOnly: true,
  },
  {
    id: 'kawaii-rose-vase',
    category: 'kawaii',
    name: 'Jarrón de Rosas',
    subtitle: 'Porcelana rosa con lazo dorado',
    reaction: 'Un ramo eterno de rosas y margaritas adornando tu estantería.',
    accentColor: '#fda4af',
    vipOnly: true,
  },
  {
    id: 'kawaii-twin-hearts',
    category: 'kawaii',
    name: 'Corazones Gemelos',
    subtitle: 'Pedestal pastel con corazoncitos',
    reaction: 'Doble dosis de romance dulce para tus lecturas cozy.',
    accentColor: '#f472b6',
  },
  {
    id: 'kawaii-pink-rose',
    category: 'kawaii',
    name: 'Rosa Pastel',
    subtitle: 'Flor en pedestal dorado',
    reaction: 'Pétalos suaves recién florecidos junto a tus libros.',
    accentColor: '#fb7185',
  },
  {
    id: 'kawaii-twin-daisies',
    category: 'kawaii',
    name: 'Margaritas Gemelas',
    subtitle: 'Dúo floral blanco y oro',
    reaction: 'Frescura primaveral iluminando cada capítulo.',
    accentColor: '#fef3c7',
  },
  {
    id: 'kawaii-pink-bow',
    category: 'kawaii',
    name: 'Lazo Corazón',
    subtitle: 'Moño satinado con gema rosa',
    reaction: 'Un toque coquette brillante para tu balda favorita.',
    accentColor: '#f9a8d4',
  },
  {
    id: 'kawaii-eye-left',
    category: 'kawaii',
    name: 'Ojito Corazón Izq.',
    subtitle: 'Figurita kawaii destello amor',
    reaction: 'Mirada enamorada lista para el próximo plot twist dulce.',
    accentColor: '#fda4af',
    vipOnly: true,
  },
  {
    id: 'kawaii-eye-right',
    category: 'kawaii',
    name: 'Ojito Corazón Der.',
    subtitle: 'Figurita kawaii par dulce',
    reaction: 'Ojitos brillantes siguiendo cada línea de tu novela.',
    accentColor: '#fda4af',
    vipOnly: true,
  },
  {
    id: 'kawaii-rosebuds',
    category: 'kawaii',
    name: 'Ramo de Capullos',
    subtitle: 'Brotes rosados en tallo',
    reaction: 'Capullos rosados listos para abrir con un nuevo romance.',
    accentColor: '#f472b6',
    vipOnly: true,
  },
  {
    id: 'kawaii-pink-flower',
    category: 'kawaii',
    name: 'Florecita Dulce',
    subtitle: 'Miniatura rosa brillante',
    reaction: 'Un detalle tierno para los rincones de tu biblioteca.',
    accentColor: '#fbcfe8',
    vipOnly: true,
  },

  // 2. FANTASÍA (14)
  {
    id: 'fantasy-dragon-blue',
    category: 'fantasy',
    name: 'Dragón Bebé Zafiro',
    subtitle: 'Peana de piedra con gema azul',
    reaction: 'Tu pequeño dragón zafiro custodia los tomos de alta fantasía.',
    accentColor: '#60a5fa',
  },
  {
    id: 'fantasy-dragon-purple',
    category: 'fantasy',
    name: 'Dragón Bebé Amatista',
    subtitle: 'Peana floral con gema rosa',
    reaction: 'Alas violetas desplegadas junto a tus sagas mágicas.',
    accentColor: '#c084fc',
    vipOnly: true,
  },
  {
    id: 'fantasy-dragon-orb',
    category: 'fantasy',
    name: 'Dragón Orbe Esmeralda',
    subtitle: 'Guardián del orbe luminoso',
    reaction: 'El orbe esmeralda destella al abrir un nuevo reino.',
    accentColor: '#34d399',
    vipOnly: true,
  },
  {
    id: 'fantasy-castle',
    category: 'fantasy',
    name: 'Castillo Celestial',
    subtitle: 'Torres reales y cascada mágica',
    reaction: 'Las torres iluminadas aguardan a tu próxima gran aventura.',
    accentColor: '#93c5fd',
    vipOnly: true,
  },
  {
    id: 'fantasy-elf-queen',
    category: 'fantasy',
    name: 'Reina Elfa del Bosque',
    subtitle: 'Túnica esmeralda y cetro',
    reaction: 'Sabiduría ancestral del bosque bendiciendo tu lectura.',
    accentColor: '#4ade80',
  },
  {
    id: 'fantasy-elf-archer',
    category: 'fantasy',
    name: 'Arquero Elfo',
    subtitle: 'Guardián élfico con arco',
    reaction: 'Siempre alerta entre los estantes de reinos lejanos.',
    accentColor: '#86efac',
    vipOnly: true,
  },
  {
    id: 'fantasy-crown-blue',
    category: 'fantasy',
    name: 'Corona Real Zafiro',
    subtitle: 'Cojín real azul y filigrana oro',
    reaction: 'Una corona digna de la realeza literaria.',
    accentColor: '#fbbf24',
  },
  {
    id: 'fantasy-crown-purple',
    category: 'fantasy',
    name: 'Tiara Real Amatista',
    subtitle: 'Cojín lila y gema violeta',
    reaction: 'Brillo real reservado para tus sagas favoritas.',
    accentColor: '#e879f9',
    vipOnly: true,
  },
  {
    id: 'fantasy-sword-ice',
    category: 'fantasy',
    name: 'Espada de Cristal',
    subtitle: 'Hoja rúnica sobre cuarzo azul',
    reaction: 'Acero arcano forjado en cristales eternos.',
    accentColor: '#38bdf8',
    vipOnly: true,
  },
  {
    id: 'fantasy-sword-rose',
    category: 'fantasy',
    name: 'Espada Floral',
    subtitle: 'Hoja dorada entre flores y zarzas',
    reaction: 'Filo encantado envuelto en magia primaveral.',
    accentColor: '#f472b6',
    vipOnly: true,
  },
  {
    id: 'fantasy-witch-cat',
    category: 'fantasy',
    name: 'Brujita Amatista',
    subtitle: 'Con gato negro, grimorios y orbe',
    reaction: 'Hechizos nocturnos y ronroneos entre libros antiguos.',
    accentColor: '#a855f7',
  },
  {
    id: 'fantasy-witch-cauldron',
    category: 'fantasy',
    name: 'Bruja del Caldero',
    subtitle: 'Caldero esmeralda y búho blanco',
    reaction: 'Poción burbujeante lista para una maratón de fantasía.',
    accentColor: '#22c55e',
    vipOnly: true,
  },
  {
    id: 'fantasy-fairy-blue',
    category: 'fantasy',
    name: 'Hada de Zafiro',
    subtitle: 'Alas iridiscentes sobre seta',
    reaction: 'Polvo de estrellas iluminando tus repisas.',
    accentColor: '#7dd3fc',
    vipOnly: true,
  },
  {
    id: 'fantasy-fairy-pink',
    category: 'fantasy',
    name: 'Hada de Pétalos',
    subtitle: 'Vestido floral con luz dorada',
    reaction: 'Magia cálida danzando entre tus libros.',
    accentColor: '#f9a8d4',
    vipOnly: true,
  },

  // 3. DARK ROMANCE (6)
  {
    id: 'dark-bloody-skull',
    category: 'dark',
    name: 'Cráneo Sangriento',
    subtitle: 'Standee acrílico carmesí',
    reaction: 'Memento mori para tus historias más intensas y oscuras.',
    accentColor: '#e11d48',
  },
  {
    id: 'dark-broken-heart',
    category: 'dark',
    name: 'Corazón de Espinas',
    subtitle: 'Corazón roto envuelto en zarzas',
    reaction: 'Amor obsesivo, espinas y promesas marcadas en rojo.',
    accentColor: '#be123c',
  },
  {
    id: 'dark-bloody-knife',
    category: 'dark',
    name: 'Cuchillo Carmesí',
    subtitle: 'Standee filo manchado',
    reaction: 'Tensión al límite en cada capítulo dark romance.',
    accentColor: '#f43f5e',
  },
  {
    id: 'dark-bloody-dagger',
    category: 'dark',
    name: 'Daga Táctica',
    subtitle: 'Hoja oscura en peana negra',
    reaction: 'Peligro y atracción letal custodiando tu estantería.',
    accentColor: '#fb7185',
    vipOnly: true,
  },
  {
    id: 'dark-masked-stalker',
    category: 'dark',
    name: 'Encapuchado Nocturno',
    subtitle: 'Busto máscara dark romance',
    reaction: 'Una presencia oculta observa desde las sombras de la repisa.',
    accentColor: '#cbd5e1',
    vipOnly: true,
  },
  {
    id: 'dark-black-widow',
    category: 'dark',
    name: 'Viuda Negra',
    subtitle: 'Standee araña obsidiana',
    reaction: 'Atrapada en la red de un romance oscuro sin escape.',
    accentColor: '#e11d48',
    vipOnly: true,
  },
];

export const DEFAULT_SHELF_DECOR: ShelfDecorConfig = {
  theme: 'kawaii',
  enabledProps: ['kawaii-twin-hearts', 'kawaii-pink-rose', 'kawaii-twin-daisies', 'kawaii-pink-bow'],
  bookend: 'readers-silhouette',
  ledGlow: true,
  hangingVines: true,
};

const LEGACY_PROP_MIGRATION: Record<string, ShelfDecorPropId> = {
  // Legacy Kawaii
  'kawaii-cloud-lamp': 'kawaii-twin-hearts',
  'kawaii-tulips-vase': 'kawaii-rose-vase',
  'kawaii-retro-radio': 'kawaii-pink-bow',
  'kawaii-bunny-bear': 'kawaii-bunny-couple',
  'kawaii-quote-frame': 'kawaii-twin-daisies',
  'kawaii-moon-lamp': 'kawaii-pink-rose',
  'kawaii-sunshine-cafe': 'kawaii-bunny-couple',
  'pink-dragon': 'kawaii-bunny-couple',
  'pink-baby-dragon': 'kawaii-bunny-couple',
  // Legacy Fantasy
  'fantasy-cat-lamp': 'fantasy-witch-cat',
  'fantasy-lantern': 'fantasy-fairy-blue',
  'fantasy-cottage': 'fantasy-castle',
  'fantasy-ghost-frame': 'fantasy-fairy-pink',
  'fantasy-black-cat': 'fantasy-witch-cat',
  'fantasy-moon-potion': 'fantasy-witch-cauldron',
  'fantasy-arch-nook': 'fantasy-castle',
  'fantasy-reading-knight': 'fantasy-elf-archer',
  'fantasy-reading-dragon': 'fantasy-dragon-blue',
  'black-cat-sleeping': 'fantasy-witch-cat',
  'black-cat-curious': 'fantasy-witch-cat',
  'black-cat-playful': 'fantasy-witch-cat',
  // Legacy Dark
  'dark-masquerade-mask': 'dark-masked-stalker',
  'dark-crimson-roses': 'dark-broken-heart',
  'dark-skull-coffin': 'dark-bloody-skull',
  'dark-crescent-moon': 'dark-black-widow',
  'dark-noir-frame': 'dark-masked-stalker',
  'dark-candles': 'dark-bloody-knife',
  'dark-skull-portal': 'dark-bloody-skull',
  'dark-dagger-roses': 'dark-bloody-dagger',
  'dark-manor-nook': 'dark-masked-stalker',
  'gothic-vase': 'dark-broken-heart',
  'rose-vase': 'dark-broken-heart',
};

export function normalizeShelfDecorPropId(id: string): ShelfDecorPropId | null {
  if (isValidShelfDecorProp(id)) return id;
  return LEGACY_PROP_MIGRATION[id] ?? null;
}

export function getPresetByTheme(theme: ShelfDecorTheme): ShelfDecorPreset | undefined {
  if (theme === 'none') return undefined;
  return SHELF_DECOR_PRESETS.find((p) => p.id === theme);
}

export function isShelfPropVip(id: ShelfDecorPropId): boolean {
  return Boolean(SHELF_DECOR_CATALOG.find((item) => item.id === id)?.vipOnly);
}

export function isShelfBookendVip(id: ShelfBookendId): boolean {
  if (id === 'none') return false;
  return Boolean(SHELF_BOOKEND_CATALOG.find((item) => item.id === id)?.vipOnly);
}

export function getPresetConfigForUser(
  theme: Exclude<ShelfDecorTheme, 'none'>,
  isVip: boolean
): ShelfDecorConfig {
  const preset = getPresetByTheme(theme) || SHELF_DECOR_PRESETS[0];
  const props = preset.props.filter((id) => isVip || !isShelfPropVip(id));
  const fallbackFreeBookend =
    SHELF_BOOKEND_CATALOG.find((b) => b.category === theme && !b.vipOnly)?.id ||
    'readers-silhouette';

  const bookend: ShelfBookendId =
    preset.bookend !== 'none' && (isVip || !isShelfBookendVip(preset.bookend))
      ? preset.bookend
      : fallbackFreeBookend;

  return {
    theme: preset.id,
    enabledProps: props.slice(0, 6),
    bookend,
    ledGlow: preset.ledGlow,
    hangingVines: preset.hangingVines,
  };
}

export function randomizeShelfDecorConfig(isVip: boolean): ShelfDecorConfig {
  const themes: Exclude<ShelfDecorTheme, 'none'>[] = ['kawaii', 'fantasy', 'dark'];
  const pickedTheme = themes[Math.floor(Math.random() * themes.length)];

  const availableProps = SHELF_DECOR_CATALOG.filter((item) => isVip || !item.vipOnly);
  const themeProps = availableProps.filter((item) => item.category === pickedTheme);
  const otherProps = availableProps.filter((item) => item.category !== pickedTheme);

  const shuffleList = <T,>(list: T[]): T[] => {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const count = 4 + Math.floor(Math.random() * 3); // 4 to 6 pieces
  const pickedThemeProps = shuffleList(themeProps).slice(0, Math.min(themeProps.length, count - 1));
  const remainingNeeded = Math.max(0, count - pickedThemeProps.length);
  const pickedAccentProps = shuffleList(otherProps).slice(0, remainingNeeded);

  const combinedProps = shuffleList([...pickedThemeProps, ...pickedAccentProps]).map(
    (p) => p.id
  );

  const eligibleBookends = SHELF_BOOKEND_CATALOG.filter((b) => isVip || !b.vipOnly);
  const themeBookends = eligibleBookends.filter((b) => b.category === pickedTheme);
  const bookendPool = themeBookends.length > 0 && Math.random() < 0.72 ? themeBookends : eligibleBookends;
  const pickedBookend =
    bookendPool[Math.floor(Math.random() * bookendPool.length)]?.id || 'readers-silhouette';

  return {
    theme: pickedTheme,
    enabledProps: combinedProps,
    bookend: pickedBookend,
    ledGlow: Math.random() > 0.2,
    hangingVines: Math.random() > 0.25,
  };
}

export function isValidShelfDecorProp(id: string): id is ShelfDecorPropId {
  return SHELF_DECOR_CATALOG.some((item) => item.id === id);
}

export function isValidShelfBookend(id: string): id is ShelfBookendId {
  return (
    id === 'none' || SHELF_BOOKEND_CATALOG.some((item) => item.id === id)
  );
}

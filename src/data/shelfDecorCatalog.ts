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
>[] = ['gothic-raven-skull', 'dark-rose-sword'];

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
    id: 'dark-dynamic',
    category: 'dark',
    name: 'Dark Cambiante',
    subtitle: 'Alterna los sujetalibros dark en cada repisa',
    reaction: 'Cada repisa cambia entre Cráneo & Cuervo y Espada & Rosas.',
    accentColor: '#fb7185',
    vipOnly: true,
  },
  {
    id: 'kids-rockets',
    category: 'kids',
    name: 'Cohetes Estelares',
    subtitle: 'Dúo espacial listo para despegar',
    reaction: '¡3, 2, 1… despegue hacia tu próximo capítulo!',
    accentColor: '#38bdf8',
  },
  {
    id: 'kids-owls',
    category: 'kids',
    name: 'Búhos Sabios',
    subtitle: 'Búhos lectores de madera y gafas',
    reaction: 'Los búhos cuidan tus libros y celebran tu racha.',
    accentColor: '#f59e0b',
  },
  {
    id: 'kids-fairies',
    category: 'kids',
    name: 'Hadas y Flores',
    subtitle: 'Alas rosas y ramillete floral encantado',
    reaction: 'Un toque de polvo de hadas y flores para tus libros favoritos.',
    accentColor: '#f472b6',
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
    subtitle: 'Orbe celestial, farol dorado, poción y corona',
    description:
      'Orbe Celestial, Esfera Armilar, Poción Luminosa, Farol Dorado, Florero de Margaritas, Globo Galáctico y Corona Real.',
    props: [
      'fantasy-celestial-orb',
      'fantasy-armillary-sphere',
      'fantasy-glowing-potion',
      'fantasy-gold-lantern',
      'fantasy-daisy-vase',
      'fantasy-galaxy-globe',
      'fantasy-royal-crown',
      'fantasy-orbs-witch',
      'fantasy-dragon-blue',
      'fantasy-castle',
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
    subtitle: 'Cuervo, rosas carmesí, reloj de arena y cráneo',
    description:
      'Cuervo de Obsidiana, Vela y Corazón Rubí, Jarrón Rosas Carmesí, Corazón Coronado, Reloj de Arena Carmesí y Cráneo con Velas.',
    props: [
      'dark-raven-perch',
      'dark-candle-heart',
      'dark-crimson-roses-vase',
      'dark-sacred-heart',
      'dark-crimson-hourglass',
      'dark-skull-rose-candles',
      'dark-black-rose-vase',
      'dark-ouija-board',
      'dark-ghost-specter',
      'dark-floral-skull',
    ],
    bookend: 'dark-dynamic',
    ledGlow: true,
    hangingVines: true,
    cardAccent: '#fb7185',
  },
  {
    id: 'kids',
    name: 'Niños & Jóvenes',
    shortLabel: 'Kids',
    subtitle: 'Hadas, flores, unicornio, cohete, dino y búho lector',
    description:
      'Casita de Hadas, Ramo de Flores, Unicornio Rosa, Cohete Espacial, Mini Dino, Búho Lector y Copa Lectora.',
    props: [
      'kids-fairy-house',
      'kids-flower-bouquet',
      'kids-unicorn',
      'kids-butterfly-jar',
      'kids-rocket',
      'kids-owl',
      'kids-dino',
      'kids-globe',
      'kids-trophy',
      'kids-gamepad',
      'kids-headphones',
      'kids-telescope',
      'kids-plant',
      'kids-compass',
    ],
    bookend: 'kids-fairies',
    ledGlow: true,
    hangingVines: true,
    cardAccent: '#f472b6',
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
  {
    id: 'fantasy-orbs-witch',
    category: 'fantasy',
    name: 'Bruja de los Orbes',
    subtitle: 'Hechicera con esferas violetas',
    reaction: 'Dos orbes arcanos iluminan tus lecturas fantásticas.',
    accentColor: '#a855f7',
  },
  {
    id: 'fantasy-potion-candle',
    category: 'fantasy',
    name: 'Vela de Poción',
    subtitle: 'Frasco de cristal con cera derretida',
    reaction: 'Una llama tenue de elixir acompaña cada capítulo nocturno.',
    accentColor: '#fde68a',
  },
  {
    id: 'fantasy-night-potions',
    category: 'fantasy',
    name: 'Set de Pociones',
    subtitle: 'Frascos de elixir sobre peana',
    reaction: 'Pociones recién destiladas para hechizar tu estantería.',
    accentColor: '#c4b5fd',
  },
  {
    id: 'fantasy-arcane-stack',
    category: 'fantasy',
    name: 'Tomos Nocturnos',
    subtitle: 'Pila inclinada con filigrana dorada',
    reaction: 'Grimorios antiguos inclinados listos para abrir otro reino.',
    accentColor: '#cbd5e1',
  },
  {
    id: 'fantasy-obsidian-tomes',
    category: 'fantasy',
    name: 'Atril de Grimorios',
    subtitle: 'Trilogía mágica con sujeta-libros',
    reaction: 'Ediciones oscuras con cantos dorados custodiando la balda.',
    accentColor: '#94a3b8',
  },
  {
    id: 'fantasy-dried-flowers',
    category: 'fantasy',
    name: 'Ramo Silvestre Nocturno',
    subtitle: 'Flores secas del bosque oscuro',
    reaction: 'Lavanda seca y pétalos encantados entre tus sagas.',
    accentColor: '#d8b4fe',
  },
  {
    id: 'fantasy-celestial-orb',
    category: 'fantasy',
    name: 'Orbe Celestial',
    subtitle: 'Esfera azul estrellada en soporte oro',
    reaction: 'Destellos de estrella iluminan la repisa superior.',
    accentColor: '#38bdf8',
  },
  {
    id: 'fantasy-armillary-sphere',
    category: 'fantasy',
    name: 'Esfera Armilar Dorada',
    subtitle: 'Astrolabio real sobre libros antiguos',
    reaction: 'Los anillos dorados marcan constelaciones de otros mundos.',
    accentColor: '#fbbf24',
  },
  {
    id: 'fantasy-glowing-potion',
    category: 'fantasy',
    name: 'Poción Luminosa',
    subtitle: 'Elixir de cristal con brillo áureo',
    reaction: 'Magia dorada destilada para acompañar tu lectura.',
    accentColor: '#fde047',
  },
  {
    id: 'fantasy-gold-lantern',
    category: 'fantasy',
    name: 'Farol Dorado',
    subtitle: 'Linterna encantada de luz cálida',
    reaction: 'Una luz mágica guía cada capítulo nocturno.',
    accentColor: '#f59e0b',
  },
  {
    id: 'fantasy-daisy-vase',
    category: 'fantasy',
    name: 'Florero de Margaritas',
    subtitle: 'Jarrón perlado sobre libros pastel',
    reaction: 'Margaritas recién cortadas del jardín encantado.',
    accentColor: '#fef3c7',
  },
  {
    id: 'fantasy-galaxy-globe',
    category: 'fantasy',
    name: 'Globo Galáctico',
    subtitle: 'Orbe violeta cósmico en pedestal',
    reaction: 'Nebulosas violetas girando junto a tus sagas favoritas.',
    accentColor: '#c084fc',
  },
  {
    id: 'fantasy-royal-crown',
    category: 'fantasy',
    name: 'Corona Real Dorada',
    subtitle: 'Corona con gema azul sobre tomos',
    reaction: 'La corona del reino reposa sobre tus libros más valiosos.',
    accentColor: '#fbbf24',
  },

  // 3. DARK ROMANCE (19)
  {
    id: 'dark-raven-perch',
    category: 'dark',
    name: 'Cuervo de Obsidiana',
    subtitle: 'Cuervo negro posado en pedestal tallado',
    reaction: 'Tu cuervo guardián vigila en silencio cada historia oscura.',
    accentColor: '#94a3b8',
  },
  {
    id: 'dark-candle-heart',
    category: 'dark',
    name: 'Vela y Corazón Rubí',
    subtitle: 'Vela negra tallada con corazón carmesí',
    reaction: 'Llama trémula junto a un corazón envuelto en metal oscuro.',
    accentColor: '#fb7185',
  },
  {
    id: 'dark-crimson-roses-vase',
    category: 'dark',
    name: 'Jarrón Rosas Carmesí',
    subtitle: 'Ramo rojo oscuro con vela encendida',
    reaction: 'Rosas carmesí iluminadas por cera negra derretida.',
    accentColor: '#e11d48',
  },
  {
    id: 'dark-sacred-heart',
    category: 'dark',
    name: 'Corazón Coronado',
    subtitle: 'Relicario de espinas sobre tomos oscuros',
    reaction: 'Pasión y espinas coronando tus novelas dark romance.',
    accentColor: '#be123c',
  },
  {
    id: 'dark-crimson-hourglass',
    category: 'dark',
    name: 'Reloj de Arena Carmesí',
    subtitle: 'Bronce oscuro con arena color sangre',
    reaction: 'Cada grano carmesí marca una noche más de lectura.',
    accentColor: '#f43f5e',
  },
  {
    id: 'dark-skull-rose-candles',
    category: 'dark',
    name: 'Cráneo, Rosa y Velas',
    subtitle: 'Calavera obsidiana con rosa roja y cirios',
    reaction: 'Elegancia macabra entre cera negra y pétalos carmesí.',
    accentColor: '#fb7185',
  },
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
  {
    id: 'dark-ghost-specter',
    category: 'dark',
    name: 'Espectro Nocturno',
    subtitle: 'Figura espectral sobre peana',
    reaction: 'Un susurro fantasmal vigila tus romances prohibidos.',
    accentColor: '#e2e8f0',
  },
  {
    id: 'dark-floral-skull',
    category: 'dark',
    name: 'Cráneo Floral',
    subtitle: 'Calavera gótica con flores oscuras',
    reaction: 'Belleza macabra y flores marchitas sobre pedestal tallado.',
    accentColor: '#fda4af',
  },
  {
    id: 'dark-bat-stand',
    category: 'dark',
    name: 'Murciélago Nocturno',
    subtitle: 'Standee alas desplegadas',
    reaction: 'El guardián de medianoche posado junto a tus libros.',
    accentColor: '#94a3b8',
  },
  {
    id: 'dark-black-rose-vase',
    category: 'dark',
    name: 'Rosa Negra Gótica',
    subtitle: 'Rosa oscura en jarrón de cráneos',
    reaction: 'Pétalos de terciopelo negro para un amor eterno y oscuro.',
    accentColor: '#cbd5e1',
  },
  {
    id: 'dark-ouija-board',
    category: 'dark',
    name: 'Tablero Ouija',
    subtitle: 'Miniatura esotérica con puntero',
    reaction: 'Mensajes del más allá en medio de tu biblioteca nocturna.',
    accentColor: '#d6d3d1',
  },
  {
    id: 'dark-gothic-candle',
    category: 'dark',
    name: 'Candelabro de Cera',
    subtitle: 'Vela negra derretida en peana',
    reaction: 'Luz sombría y cera negra para leer a medianoche.',
    accentColor: '#a8a29e',
  },
  {
    id: 'dark-vows-stack',
    category: 'dark',
    name: 'Estante Votos de Sangre',
    subtitle: 'Cuatro tomos dark en atril',
    reaction: 'Votos de sangre y noches eternas encuadernados en sombra.',
    accentColor: '#a855f7',
  },

  // 4. NIÑOS & JÓVENES (10 SVG figurines)
  {
    id: 'kids-rocket',
    category: 'kids',
    name: 'Cohete Espacial',
    subtitle: 'Nave colorida lista para explorar galaxias',
    reaction: '¡Listo para despegar hacia tu próxima historia!',
    accentColor: '#f97316',
  },
  {
    id: 'kids-dino',
    category: 'kids',
    name: 'Mini Dino Lector',
    subtitle: 'Dinosaurio verde amigable con su libro',
    reaction: '¡Rawr! ¡Un capítulo más antes de dormir!',
    accentColor: '#22c55e',
  },
  {
    id: 'kids-globe',
    category: 'kids',
    name: 'Globo Terráqueo',
    subtitle: 'Mapa giratorio de madera y cobalto',
    reaction: 'Cada libro te lleva a un nuevo rincón del planeta.',
    accentColor: '#38bdf8',
  },
  {
    id: 'kids-owl',
    category: 'kids',
    name: 'Búho Lector',
    subtitle: 'Búho con gafas y corbatín rojo',
    reaction: '¡Excelente lectura! Sigue así para subir de nivel.',
    accentColor: '#f59e0b',
  },
  {
    id: 'kids-headphones',
    category: 'kids',
    name: 'Audífonos Pop',
    subtitle: 'Auriculares gamer azul y ámbar',
    reaction: 'Modo concentración activado para tu historia favorita.',
    accentColor: '#6366f1',
  },
  {
    id: 'kids-trophy',
    category: 'kids',
    name: 'Copa Lectora',
    subtitle: 'Trofeo dorado de campeones de lectura',
    reaction: '¡Tu esfuerzo diario merece un gran trofeo!',
    accentColor: '#fbbf24',
  },
  {
    id: 'kids-plant',
    category: 'kids',
    name: 'Cactus Feliz',
    subtitle: 'Maceta terracota con florecita rosa',
    reaction: 'Tu hábito de leer crece cada día como esta plantita.',
    accentColor: '#4ade80',
  },
  {
    id: 'kids-telescope',
    category: 'kids',
    name: 'Telescopio Estelar',
    subtitle: 'Mira estrellas y planetas desde tu estante',
    reaction: '¡Descubre mundos y constelaciones en cada página!',
    accentColor: '#60a5fa',
  },
  {
    id: 'kids-gamepad',
    category: 'kids',
    name: 'Control Arcade',
    subtitle: 'Mando retro con botones de colores',
    reaction: '¡Nuevo logro desbloqueado: seguir leyendo!',
    accentColor: '#f43f5e',
  },
  {
    id: 'kids-compass',
    category: 'kids',
    name: 'Brújula Aventura',
    subtitle: 'Brújula dorada para grandes exploradores',
    reaction: 'Siempre apunta hacia una gran aventura.',
    accentColor: '#eab308',
  },
  {
    id: 'kids-fairy-house',
    category: 'kids',
    name: 'Casita de Hadas',
    subtitle: 'Seta rosa con puertita mágica y flores',
    reaction: 'Una casita rosada del bosque guarda cuentos encantados.',
    accentColor: '#f472b6',
  },
  {
    id: 'kids-flower-bouquet',
    category: 'kids',
    name: 'Ramo de Flores',
    subtitle: 'Florero pastel con rosas, margaritas y mariposa',
    reaction: '¡Flores frescas y alegría en cada repisa!',
    accentColor: '#ec4899',
  },
  {
    id: 'kids-butterfly-jar',
    category: 'kids',
    name: 'Frasco de Hadas',
    subtitle: 'Luz rosada con mariposas y destellos',
    reaction: 'Polvo de hadas brillante para iluminar tu lectura.',
    accentColor: '#e879f9',
  },
  {
    id: 'kids-unicorn',
    category: 'kids',
    name: 'Unicornio Rosa',
    subtitle: 'Unicornio dulce con crin arcoíris y estrella',
    reaction: 'Cree en la magia de imaginar mundos nuevos.',
    accentColor: '#f9a8d4',
  },
];

// Decoraciones maduras ocultas automáticamente en Modo Niños y Jóvenes
export const MATURE_DECOR_PROP_IDS: ReadonlySet<ShelfDecorPropId> = new Set([
  'dark-bloody-knife',
  'dark-bloody-skull',
  'dark-broken-heart',
  'dark-bloody-dagger',
  'dark-masked-stalker',
  'dark-black-widow',
  'dark-ouija-board',
  'dark-skull-rose-candles',
  'dark-floral-skull',
  'dark-vows-stack',
  'dark-raven-perch',
  'dark-candle-heart',
  'dark-crimson-roses-vase',
  'dark-sacred-heart',
  'dark-crimson-hourglass',
  'dark-black-rose-vase',
  'dark-ghost-specter',
  'dark-bat-stand',
  'dark-gothic-candle',
]);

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
    enabledProps: props.slice(0, 7),
    bookend,
    ledGlow: preset.ledGlow,
    hangingVines: preset.hangingVines,
  };
}

export function randomizeShelfDecorConfig(
  isVip: boolean,
  kidsSafeOnly = false
): ShelfDecorConfig {
  const themes: Exclude<ShelfDecorTheme, 'none'>[] = kidsSafeOnly
    ? ['kids', 'kawaii', 'fantasy']
    : ['kawaii', 'fantasy', 'dark', 'kids'];
  const pickedTheme = kidsSafeOnly
    ? Math.random() < 0.65
      ? 'kids'
      : themes[Math.floor(Math.random() * themes.length)]
    : themes[Math.floor(Math.random() * themes.length)];

  const availableProps = SHELF_DECOR_CATALOG.filter(
    (item) =>
      (kidsSafeOnly ? item.category !== 'dark' && !MATURE_DECOR_PROP_IDS.has(item.id) : true) &&
      (kidsSafeOnly || isVip || !item.vipOnly)
  );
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

  const eligibleBookends = SHELF_BOOKEND_CATALOG.filter(
    (b) =>
      (kidsSafeOnly ? b.category !== 'dark' : true) &&
      (kidsSafeOnly || isVip || !b.vipOnly)
  );
  const themeBookends = eligibleBookends.filter((b) => b.category === pickedTheme);
  const bookendPool = themeBookends.length > 0 && Math.random() < 0.72 ? themeBookends : eligibleBookends;
  const pickedBookend =
    bookendPool[Math.floor(Math.random() * bookendPool.length)]?.id ||
    (kidsSafeOnly ? 'kids-rockets' : 'readers-silhouette');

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

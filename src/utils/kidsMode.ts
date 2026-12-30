import { KidsAgeGroup, KidsModeConfig, ReadingStatsData, ShelfStyle, ThemeId } from '../types';
import { safeJsonParse } from './sanitizeHtml';

export const KIDS_MODE_STORAGE_KEY = 'nl_kids_mode_config';

export interface KidsAgeGroupMeta {
  id: KidsAgeGroup;
  label: string;
  range: string;
  tagline: string;
  recommendedShelf: ShelfStyle;
  recommendedTheme: ThemeId;
  recommendedFontSize: number;
  emoji: string;
}

export const KIDS_AGE_GROUPS: KidsAgeGroupMeta[] = [
  {
    id: 'explorador',
    label: 'Exploradores',
    range: '6 a 9 años',
    tagline: 'Letra cómoda, bosque mágico, dinosaurios y stickers divertidos',
    recommendedShelf: 'kids-treehouse',
    recommendedTheme: 'aventura-bosque',
    recommendedFontSize: 21,
    emoji: '🌲',
  },
  {
    id: 'aventura',
    label: 'Aventura',
    range: '10 a 12 años',
    tagline: 'Cómics, retos de lectura, arcade creativo y misiones semanales',
    recommendedShelf: 'kids-arcade',
    recommendedTheme: 'comic-pop',
    recommendedFontSize: 19,
    emoji: '⚡',
  },
  {
    id: 'juvenil',
    label: 'Juvenil',
    range: '13 a 16 años',
    tagline: 'Estación galaxia, rachas, metas literarias y estilo espacial',
    recommendedShelf: 'kids-galaxy',
    recommendedTheme: 'galaxia-junior',
    recommendedFontSize: 18,
    emoji: '🚀',
  },
];

export const DEFAULT_KIDS_MODE_CONFIG: KidsModeConfig = {
  enabled: false,
  ageGroup: 'aventura',
  readerName: '',
  hideMatureDecor: true,
};

export function loadKidsModeConfig(): KidsModeConfig {
  try {
    const raw = localStorage.getItem(KIDS_MODE_STORAGE_KEY);
    const parsed = safeJsonParse<Partial<KidsModeConfig> | null>(
      raw,
      null,
      (val): val is Partial<KidsModeConfig> =>
        Boolean(val) && typeof val === 'object' && !Array.isArray(val)
    );
    if (!parsed) return DEFAULT_KIDS_MODE_CONFIG;
    const validAge: KidsAgeGroup[] = ['explorador', 'aventura', 'juvenil'];
    const ageGroup = validAge.includes(parsed.ageGroup as KidsAgeGroup)
      ? (parsed.ageGroup as KidsAgeGroup)
      : 'aventura';
    const readerName =
      typeof parsed.readerName === 'string'
        ? parsed.readerName.trim().slice(0, 24)
        : '';
    return {
      enabled: Boolean(parsed.enabled),
      ageGroup,
      readerName,
      hideMatureDecor: parsed.hideMatureDecor !== false,
    };
  } catch {
    return DEFAULT_KIDS_MODE_CONFIG;
  }
}

export function saveKidsModeConfig(config: KidsModeConfig): void {
  try {
    const sanitized: KidsModeConfig = {
      enabled: Boolean(config.enabled),
      ageGroup: config.ageGroup,
      readerName: (config.readerName || '').trim().slice(0, 24),
      hideMatureDecor: config.hideMatureDecor !== false,
    };
    localStorage.setItem(KIDS_MODE_STORAGE_KEY, JSON.stringify(sanitized));
  } catch (err) {
    console.warn('Could not save kids mode config:', err);
  }
}

export function getKidsAgeGroupMeta(ageGroup: KidsAgeGroup): KidsAgeGroupMeta {
  return KIDS_AGE_GROUPS.find((g) => g.id === ageGroup) || KIDS_AGE_GROUPS[1];
}

export function isKidsShelfStyle(style: ShelfStyle): boolean {
  return (
    style === 'kids-treehouse' ||
    style === 'kids-galaxy' ||
    style === 'kids-arcade' ||
    style === 'kids-fairy'
  );
}

export function isKidsThemeId(themeId: ThemeId): boolean {
  return (
    themeId === 'aventura-bosque' ||
    themeId === 'galaxia-junior' ||
    themeId === 'comic-pop' ||
    themeId === 'hadas-rosa'
  );
}

export interface KidsBadge {
  id: string;
  emoji: string;
  title: string;
  goal: string;
  unlocked: boolean;
  progress: number; // 0 to 100
}

export interface KidsProgressSummary {
  totalMinutes: number;
  totalPages: number;
  sessionsCount: number;
  currentStreak: number;
  xp: number;
  level: number;
  xpInLevel: number;
  xpForNextLevel: number;
  levelTitle: string;
  badges: KidsBadge[];
  unlockedCount: number;
}

const LEVEL_TITLES = [
  'Curioso de Páginas',
  'Lector Explorador',
  'Cazador de Historias',
  'Viajero Estelar',
  'Guardián de Libros',
  'Leyenda Lectora',
];

export function computeKidsProgress(stats: ReadingStatsData): KidsProgressSummary {
  let totalMinutes = 0;
  let totalPages = 0;

  if (stats && stats.dailyRecords && typeof stats.dailyRecords === 'object') {
    Object.values(stats.dailyRecords).forEach((rec) => {
      if (!rec || typeof rec !== 'object') return;
      if (typeof rec.minutes === 'number' && Number.isFinite(rec.minutes)) {
        totalMinutes += Math.max(0, rec.minutes);
      }
      if (typeof rec.pages === 'number' && Number.isFinite(rec.pages)) {
        totalPages += Math.max(0, rec.pages);
      }
    });
  }

  const sessionsCount = Array.isArray(stats?.sessions) ? stats.sessions.length : 0;
  const currentStreak =
    typeof stats?.currentStreak === 'number' && Number.isFinite(stats.currentStreak)
      ? Math.max(0, stats.currentStreak)
      : 0;

  const xp = Math.round(totalMinutes * 2 + totalPages);
  const xpForNextLevel = 60;
  const level = Math.floor(xp / xpForNextLevel) + 1;
  const xpInLevel = xp % xpForNextLevel;
  const levelTitle = LEVEL_TITLES[Math.min(LEVEL_TITLES.length - 1, level - 1)];

  const clampPct = (val: number, target: number) =>
    Math.min(100, Math.round((val / target) * 100));

  const badges: KidsBadge[] = [
    {
      id: 'first-step',
      emoji: '🌟',
      title: 'Primera Aventura',
      goal: '1 sesión de lectura',
      unlocked: sessionsCount >= 1 || totalMinutes >= 1,
      progress: clampPct(Math.max(sessionsCount, totalMinutes > 0 ? 1 : 0), 1),
    },
    {
      id: 'mins-15',
      emoji: '⏱️',
      title: 'Chispa Lectora',
      goal: '15 min leídos',
      unlocked: totalMinutes >= 15,
      progress: clampPct(totalMinutes, 15),
    },
    {
      id: 'pages-20',
      emoji: '📖',
      title: 'Pasapáginas Pro',
      goal: '20 páginas leídas',
      unlocked: totalPages >= 20,
      progress: clampPct(totalPages, 20),
    },
    {
      id: 'streak-3',
      emoji: '🔥',
      title: 'Racha de 3 Días',
      goal: 'Leer 3 días seguidos',
      unlocked: currentStreak >= 3,
      progress: clampPct(currentStreak, 3),
    },
    {
      id: 'mins-60',
      emoji: '🚀',
      title: 'Hora Estelar',
      goal: '60 min acumulados',
      unlocked: totalMinutes >= 60,
      progress: clampPct(totalMinutes, 60),
    },
    {
      id: 'pages-100',
      emoji: '🦖',
      title: 'Explorador 100',
      goal: '100 páginas leídas',
      unlocked: totalPages >= 100,
      progress: clampPct(totalPages, 100),
    },
    {
      id: 'streak-7',
      emoji: '⚡',
      title: 'Semana Épica',
      goal: 'Racha de 7 días',
      unlocked: currentStreak >= 7,
      progress: clampPct(currentStreak, 7),
    },
    {
      id: 'trophy-250',
      emoji: '🏆',
      title: 'Maestro Lector',
      goal: '250 páginas leídas',
      unlocked: totalPages >= 250,
      progress: clampPct(totalPages, 250),
    },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return {
    totalMinutes,
    totalPages,
    sessionsCount,
    currentStreak,
    xp,
    level,
    xpInLevel,
    xpForNextLevel,
    levelTitle,
    badges,
    unlockedCount,
  };
}

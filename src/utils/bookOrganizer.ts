import { Book, BookCollection, FolderOrganizeMode } from '../types';
import { isGenericAuthor } from './bookMetadata';

const GENERIC_FOLDER_NAMES = new Set([
  'storage',
  'emulated',
  'sdcard',
  'external_sd',
  'extsdcard',
  'internal',
  'mnt',
  'media',
  'users',
  'user',
  'home',
  'downloads',
  'download',
  'descargas',
  'documents',
  'documentos',
  'books',
  'libros',
  'mis libros',
  'ebooks',
  'ebook',
  'epub',
  'epubs',
  'pdf',
  'pdfs',
  'library',
  'biblioteca',
  'lectura',
  'reading',
  'ficheros',
  'archivos',
  'files',
  'drive',
  'google drive',
  'onedrive',
  'dropbox',
  'icloud',
  'calibre',
  'calibre library',
  'biblioteca de calibre',
  'nekoread',
  'nekolover',
  'nekolover read',
  'desktop',
  'escritorio',
  'android',
  'data',
  'dcim',
  'music',
  'pictures',
  'movies',
  'whatsapp',
  'telegram',
  'bluetooth',
  'temp',
  'tmp',
  '0',
  '1',
]);

const GENERIC_TAG_REGEX =
  /^(?:z-?lib(?:\.org)?|zlib|annas?-?archive|epublibre|lectulandia|epub|pdf|mobi|azw3|fb2|txt|spanish(?:\s+edition)?|espa[ñn]ol|esp|english|ingl[eé]s|complete|completo|ilustrado|illustrated|traducido|edici[oó]n(?:\s+.*)?|\d{4})$/i;

export function normalizeGroupKey(value: string): string {
  return (value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanDisplayName(value: string): string {
  return (value || '')
    .replace(/[_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[-–—:.\s]+|[-–—:.\s]+$/g, '')
    .trim();
}

function cleanAuthorDisplay(rawAuthor: string): string {
  const firstSegment = (rawAuthor || '').split(/[;|/]+/)[0] || '';
  return cleanDisplayName(firstSegment);
}

function isMeaningfulFolderSegment(seg: string): boolean {
  const clean = cleanDisplayName(seg);
  if (!clean || clean.length < 2) return false;
  const key = normalizeGroupKey(clean);
  if (!key) return false;
  if (GENERIC_FOLDER_NAMES.has(key)) return false;
  if (/^\d+$/.test(clean)) return false;
  if (/^[0-9a-f]{4}-[0-9a-f]{4}$/i.test(clean)) return false; // Android SDCard volume ID
  return true;
}

export interface FolderHierarchyInfo {
  segments: string[];
  folderPath?: string;
  leafFolder?: string;
  parentFolder?: string;
}

/**
 * Extracts meaningful subfolder segments from a relative or absolute file/directory path.
 * Strips OS download roots, Android storage prefixes, and filename if included.
 */
export function extractFolderHierarchy(rawPath?: string, fileName?: string): FolderHierarchyInfo {
  if (!rawPath) return { segments: [] };
  const normalized = rawPath.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
  if (!normalized) return { segments: [] };

  const rawParts = normalized
    .split('/')
    .map((p) => p.trim())
    .filter(Boolean);

  if (rawParts.length === 0) return { segments: [] };

  const lastLower = rawParts[rawParts.length - 1].toLowerCase();
  const fileLower = (fileName || '').trim().toLowerCase();
  const looksLikeFileTail =
    (fileLower && lastLower === fileLower) ||
    /\.(epub|pdf|txt|md)$/i.test(lastLower);

  const dirParts = looksLikeFileTail ? rawParts.slice(0, -1) : rawParts;
  const meaningful = dirParts
    .map((p) => cleanDisplayName(p))
    .filter((p) => isMeaningfulFolderSegment(p));

  if (meaningful.length === 0) return { segments: [] };

  return {
    segments: meaningful,
    folderPath: meaningful.join(' / '),
    leafFolder: meaningful[meaningful.length - 1],
    parentFolder: meaningful.length >= 2 ? meaningful[meaningful.length - 2] : undefined,
  };
}

/**
 * Infers a series name and optional index from a book's title or filename.
 */
export function inferSeriesFromTitleOrFilename(
  rawTitle?: string,
  fileName?: string
): { series?: string; seriesIndex?: number; explicitMarker: boolean } {
  const candidates = [
    rawTitle || '',
    (fileName || '').replace(/\.[^/.]+$/, ''),
  ].filter(Boolean);

  for (const raw of candidates) {
    const normalized = raw.replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!normalized) continue;

    // Pattern 1: "... (Nombre de Serie #2)" / "... (Nombre de Serie, Libro 2)" / "... (Nombre de Serie 02)"
    const parenMatches = normalized.matchAll(/\(([^()]{2,80})\)/g);
    for (const m of parenMatches) {
      const inner = m[1].trim();
      if (!inner || GENERIC_TAG_REGEX.test(inner)) continue;

      const idxMatch = inner.match(
        /^(.+?)(?:[,;:\s-]+(?:n[°ºo.]*|#|libro|tomo|vol(?:umen)?\.?|parte|book|part)?\s*#?\s*(\d{1,3}(?:[.,]\d+)?))$/i
      );
      if (idxMatch) {
        const candSeries = cleanDisplayName(idxMatch[1]);
        const parsedIdx = Number.parseFloat(idxMatch[2].replace(',', '.'));
        if (
          candSeries.length >= 2 &&
          !GENERIC_TAG_REGEX.test(candSeries) &&
          !(parsedIdx >= 1900 && parsedIdx <= 2100)
        ) {
          return {
            series: candSeries,
            seriesIndex: Number.isFinite(parsedIdx) ? parsedIdx : undefined,
            explicitMarker: true,
          };
        }
      }
    }

    // Pattern 2: "[Saga Name #2]" or "[Saga Name 01]"
    const bracketMatches = normalized.matchAll(/\[([^\[\]]{2,80})\]/g);
    for (const m of bracketMatches) {
      const inner = m[1].trim();
      if (!inner || GENERIC_TAG_REGEX.test(inner)) continue;
      const idxMatch = inner.match(
        /^(.+?)(?:[,;:\s-]+(?:n[°ºo.]*|#|libro|tomo|vol(?:umen)?\.?|parte|book)?\s*#?\s*(\d{1,3}(?:[.,]\d+)?))$/i
      );
      if (idxMatch) {
        const candSeries = cleanDisplayName(idxMatch[1]);
        const parsedIdx = Number.parseFloat(idxMatch[2].replace(',', '.'));
        if (
          candSeries.length >= 2 &&
          !GENERIC_TAG_REGEX.test(candSeries) &&
          !(parsedIdx >= 1900 && parsedIdx <= 2100)
        ) {
          return {
            series: candSeries,
            seriesIndex: Number.isFinite(parsedIdx) ? parsedIdx : undefined,
            explicitMarker: true,
          };
        }
      }
    }

    // Pattern 3: "Saga Name #2 - Título" or "Saga Name 02 - Título" or "01 - Saga Name - Título"
    const prefixDashMatch = normalized.match(
      /^(.+?)\s+(?:#|n[°ºo.]*|libro|tomo|vol\.?|book)?\s*(\d{1,2})\s*[-–—:]\s+(.{2,})$/i
    );
    if (prefixDashMatch) {
      const candSeries = cleanDisplayName(prefixDashMatch[1]);
      const parsedIdx = Number.parseFloat(prefixDashMatch[2]);
      if (
        candSeries.length >= 3 &&
        !/^\d+$/.test(candSeries) &&
        !GENERIC_TAG_REGEX.test(candSeries)
      ) {
        return {
          series: candSeries,
          seriesIndex: Number.isFinite(parsedIdx) ? parsedIdx : undefined,
          explicitMarker: true,
        };
      }
    }
  }

  return { explicitMarker: false };
}

function splitAuthorAndSeriesFolderName(folderName: string): {
  author?: string;
  series?: string;
} {
  const clean = cleanDisplayName(folderName);
  // e.g. "Brandon Sanderson - El Archivo de las Tormentas"
  const dashSplit = clean.match(/^([^-–—]{2,48})\s+[-–—]\s+([^-–—]{2,64})$/);
  if (dashSplit) {
    const left = cleanDisplayName(dashSplit[1]);
    const right = cleanDisplayName(dashSplit[2]);
    if (left && right && !/^\d+$/.test(left)) {
      return { author: left, series: right };
    }
  }
  return {};
}

export interface BookResolvedHints {
  author?: string;
  series?: string;
  seriesIndex?: number;
  folderLeaf?: string;
}

/**
 * Combines embedded book metadata, folder hierarchy, and filename cues
 * to resolve clean Author & Series groupings for a single book.
 */
export function resolveBookOrganizationHints(book: Book): BookResolvedHints {
  const hierarchy = extractFolderHierarchy(book.folderPath, book.fileName);
  const embeddedAuthor = !isGenericAuthor(book.author) ? cleanAuthorDisplay(book.author) : undefined;
  const titleSeries = inferSeriesFromTitleOrFilename(book.title, book.fileName);

  let folderAuthor: string | undefined;
  let folderSeries: string | undefined;

  if (hierarchy.segments.length >= 2) {
    const parent = hierarchy.parentFolder!;
    const leaf = hierarchy.leafFolder!;
    const leafKey = normalizeGroupKey(leaf);
    const parentKey = normalizeGroupKey(parent);

    if (embeddedAuthor) {
      const authorKey = normalizeGroupKey(embeddedAuthor);
      if (leafKey === authorKey) {
        // Folder structure is ".../Category/Author/book.epub"
        folderAuthor = leaf;
        folderSeries = parent;
      } else {
        // Standard ".../Author/Series/book.epub"
        folderAuthor = parent;
        folderSeries = leaf;
      }
    } else if (parentKey) {
      folderAuthor = parent;
      folderSeries = leaf;
    }
  } else if (hierarchy.segments.length === 1 && hierarchy.leafFolder) {
    const leaf = hierarchy.leafFolder;
    const split = splitAuthorAndSeriesFolderName(leaf);
    if (split.author && split.series) {
      folderAuthor = split.author;
      folderSeries = split.series;
    } else if (embeddedAuthor && normalizeGroupKey(leaf) === normalizeGroupKey(embeddedAuthor)) {
      folderAuthor = leaf;
    } else {
      folderSeries = leaf;
    }
  }

  const resolvedAuthor = embeddedAuthor || folderAuthor;
  const resolvedSeries = cleanDisplayName(book.series || '') || folderSeries || (titleSeries.explicitMarker ? titleSeries.series : undefined);
  const resolvedSeriesIndex = book.seriesIndex ?? titleSeries.seriesIndex;

  return {
    author: resolvedAuthor && !isGenericAuthor(resolvedAuthor) ? resolvedAuthor : undefined,
    series: resolvedSeries || undefined,
    seriesIndex: resolvedSeriesIndex,
    folderLeaf: hierarchy.leafFolder,
  };
}

export interface OrganizeBooksResult {
  updatedBooks: Book[];
  updatedCollections: BookCollection[];
  createdCollectionsCount: number;
  assignedBooksCount: number;
  changed: boolean;
}

/**
 * Automatically groups books into BookCollections by Series/Folder, Author, or Both,
 * reusing existing collections without creating duplicates.
 */
export function organizeBooksByMode(params: {
  books: Book[];
  existingCollections: BookCollection[];
  mode: FolderOrganizeMode;
  targetBookIds?: Set<string>;
}): OrganizeBooksResult {
  const { books, existingCollections, mode, targetBookIds } = params;

  if (mode === 'none') {
    return {
      updatedBooks: books,
      updatedCollections: existingCollections,
      createdCollectionsCount: 0,
      assignedBooksCount: 0,
      changed: false,
    };
  }

  const nextCollections = [...existingCollections];
  const colByKeyAndKind = new Map<string, BookCollection>();
  const colByKeyAny = new Map<string, BookCollection>();

  for (const col of nextCollections) {
    const key = normalizeGroupKey(col.name);
    if (!key) continue;
    if (!colByKeyAny.has(key)) colByKeyAny.set(key, col);
    if (col.kind) {
      colByKeyAndKind.set(`${col.kind}:${key}`, col);
    }
  }

  let createdCollectionsCount = 0;
  let assignedBooksCount = 0;
  let anyBookChanged = false;

  const ensureCollection = (
    displayName: string,
    kind: 'series' | 'author'
  ): BookCollection => {
    const key = normalizeGroupKey(displayName);
    const kindKey = `${kind}:${key}`;
    const existing = colByKeyAndKind.get(kindKey) || colByKeyAny.get(key);
    if (existing) {
      return existing;
    }
    const created: BookCollection = {
      id: `col-${Date.now()}-${createdCollectionsCount}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanDisplayName(displayName),
      emoji: kind === 'author' ? '✍️' : '📚',
      kind,
      createdAt: Date.now() + createdCollectionsCount,
    };
    createdCollectionsCount += 1;
    nextCollections.push(created);
    colByKeyAndKind.set(kindKey, created);
    colByKeyAny.set(key, created);
    return created;
  };

  const updatedBooks = books.map((book) => {
    if (targetBookIds && !targetBookIds.has(book.id)) {
      return book;
    }

    const hints = resolveBookOrganizationHints(book);
    const desiredIds: string[] = [];

    if (mode === 'series' || mode === 'both') {
      const seriesLabel = hints.series;
      if (seriesLabel && normalizeGroupKey(seriesLabel)) {
        const col = ensureCollection(seriesLabel, 'series');
        desiredIds.push(col.id);
      }
    }

    if (mode === 'author' || mode === 'both') {
      // In explicit author mode, fallback to leaf folder if author metadata is absent
      const authorLabel =
        hints.author ||
        (mode === 'author' && hints.folderLeaf && !isGenericAuthor(hints.folderLeaf)
          ? hints.folderLeaf
          : undefined);
      if (authorLabel && normalizeGroupKey(authorLabel)) {
        const col = ensureCollection(authorLabel, 'author');
        if (!desiredIds.includes(col.id)) {
          desiredIds.push(col.id);
        }
      }
    }

    const currentIds = book.collectionIds || [];
    const mergedIds = [...currentIds];
    let addedForBook = false;

    for (const id of desiredIds) {
      if (!mergedIds.includes(id)) {
        mergedIds.push(id);
        addedForBook = true;
      }
    }

    const nextSeries = book.series || hints.series;
    const nextSeriesIndex = book.seriesIndex ?? hints.seriesIndex;
    const nextAuthor =
      isGenericAuthor(book.author) && hints.author ? hints.author : book.author;

    const metaUpdated =
      nextSeries !== book.series ||
      nextSeriesIndex !== book.seriesIndex ||
      nextAuthor !== book.author;

    if (!addedForBook && !metaUpdated) {
      return book;
    }

    if (addedForBook) assignedBooksCount += 1;
    anyBookChanged = true;

    return {
      ...book,
      author: nextAuthor,
      series: nextSeries,
      seriesIndex: nextSeriesIndex,
      collectionIds: mergedIds,
    };
  });

  return {
    updatedBooks,
    updatedCollections: nextCollections,
    createdCollectionsCount,
    assignedBooksCount,
    changed: anyBookChanged || createdCollectionsCount > 0,
  };
}

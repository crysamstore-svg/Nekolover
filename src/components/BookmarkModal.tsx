import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bookmark, BookOpen, Check, Copy, Download, ImagePlus, Sparkles, Type, X } from 'lucide-react';
import { BookmarkStyleId, QuoteCardFontId, QuoteCardFormat, SavedBookmarkDesign } from '../types';
import darkRomanceCleanImg from '../assets/images/dark_romance_clean_1796072761342.jpg';
import fantasiaCleanImg from '../assets/images/fantasia_clean_1796072762264.jpg';
import kawaiiDarkCleanImg from '../assets/images/kawaii_dark_clean_1796072763099.jpg';
import parchmentQuoteBgImg from '../assets/images/parchment_quote_bg_1797952048572.jpg';
import fantasyRealmQuoteBgImg from '../assets/images/fantasy_realm_quote_bg_1797952048394.jpg';
import gothicDarkQuoteBgImg from '../assets/images/gothic_dark_quote_bg_1797952049446.jpg';

export interface BookmarkPayload {
  text: string;
  bookTitle: string;
  author?: string;
  referenceLabel: string;
  emotion?: string;
  comment?: string;
}

export type BookmarkThemeCategory = 'fantasia' | 'pergamino' | 'oscuro' | 'pastel';

export interface QuoteCardFontOption {
  id: QuoteCardFontId;
  label: string;
  vibe: string;
  cssFamily: string;
  canvasFamily: string;
  weight: string;
  italic: boolean;
  sizeScale: number;
}

export const QUOTE_CARD_FONTS: QuoteCardFontOption[] = [
  {
    id: 'cormorant',
    label: 'Cormorant',
    vibe: 'Elegante',
    cssFamily: '"Cormorant Garamond", Georgia, serif',
    canvasFamily: '"Cormorant Garamond", Georgia, serif',
    weight: '600',
    italic: true,
    sizeScale: 1.16
  },
  {
    id: 'lora',
    label: 'Lora',
    vibe: 'Clásica',
    cssFamily: '"Lora", Georgia, serif',
    canvasFamily: '"Lora", Georgia, serif',
    weight: '500',
    italic: true,
    sizeScale: 1.0
  },
  {
    id: 'eb-garamond',
    label: 'Garamond',
    vibe: 'Pergamino',
    cssFamily: '"EB Garamond", Georgia, serif',
    canvasFamily: '"EB Garamond", Georgia, serif',
    weight: '500',
    italic: false,
    sizeScale: 1.12
  },
  {
    id: 'playfair',
    label: 'Playfair',
    vibe: 'Editorial',
    cssFamily: '"Playfair Display", Georgia, serif',
    canvasFamily: '"Playfair Display", Georgia, serif',
    weight: '600',
    italic: true,
    sizeScale: 0.98
  },
  {
    id: 'cinzel',
    label: 'Cinzel',
    vibe: 'Épica',
    cssFamily: '"Cinzel", "Lora", Georgia, serif',
    canvasFamily: '"Cinzel", "Lora", Georgia, serif',
    weight: '700',
    italic: false,
    sizeScale: 0.88
  },
  {
    id: 'unifraktur',
    label: 'Gótica',
    vibe: 'Blackletter',
    cssFamily: '"UnifrakturMaguntia", Georgia, serif',
    canvasFamily: '"UnifrakturMaguntia", Georgia, serif',
    weight: '400',
    italic: false,
    sizeScale: 1.1
  },
  {
    id: 'pirata',
    label: 'Medieval',
    vibe: 'Crónica',
    cssFamily: '"Pirata One", Georgia, serif',
    canvasFamily: '"Pirata One", Georgia, serif',
    weight: '400',
    italic: false,
    sizeScale: 1.08
  }
];

export interface BookmarkTheme {
  id: BookmarkStyleId;
  label: string;
  tagline: string;
  category: BookmarkThemeCategory;
  isLightSurface?: boolean;
  centeredArt?: boolean;
  kind?: 'vector' | 'image';
  imageSrc?: string;
  bgTop: string;
  bgMid: string;
  bgBottom: string;
  borderOuter: string;
  borderInner: string;
  textMain: string;
  textMuted: string;
  accent: string;
  secondaryAccent: string;
  ribbon: string;
  ribbonShade: string;
  eyeletBg: string;
  swatch: string;
}

export const BOOKMARK_THEMES: BookmarkTheme[] = [
  {
    id: 'obsidiana-gotica',
    label: 'Obsidiana Gótica',
    tagline: 'Filigrana dorada, rosas y velas',
    category: 'oscuro',
    centeredArt: true,
    kind: 'image',
    imageSrc: gothicDarkQuoteBgImg,
    bgTop: '#0d090f',
    bgMid: '#120b14',
    bgBottom: '#08050a',
    borderOuter: '#c9a66b',
    borderInner: 'rgba(201, 166, 107, 0.45)',
    textMain: '#f5ead6',
    textMuted: '#d4b88d',
    accent: '#dfc189',
    secondaryAccent: '#7b1e2e',
    ribbon: '#6e1928',
    ribbonShade: '#3d0b14',
    eyeletBg: '#09060b',
    swatch: 'linear-gradient(135deg, #160c19, #c9a66b)'
  },
  {
    id: 'fantasia-celestial',
    label: 'Fantasía Celestial',
    tagline: 'Castillo nocturno, luna y luciérnagas',
    category: 'fantasia',
    centeredArt: true,
    kind: 'image',
    imageSrc: fantasyRealmQuoteBgImg,
    bgTop: '#0c1b3b',
    bgMid: '#0f2347',
    bgBottom: '#091329',
    borderOuter: '#f0cc7a',
    borderInner: 'rgba(240, 204, 122, 0.45)',
    textMain: '#fdf5e1',
    textMuted: '#c9daf5',
    accent: '#f4d182',
    secondaryAccent: '#588cd4',
    ribbon: '#244d8f',
    ribbonShade: '#152e59',
    eyeletBg: '#081226',
    swatch: 'linear-gradient(135deg, #0d1f44, #f0cc7a)'
  },
  {
    id: 'pergamino-antiguo',
    label: 'Pergamino Antiguo',
    tagline: 'Papel envejecido y botánica en tinta',
    category: 'pergamino',
    isLightSurface: true,
    centeredArt: true,
    kind: 'image',
    imageSrc: parchmentQuoteBgImg,
    bgTop: '#f3e6cb',
    bgMid: '#ebd8b3',
    bgBottom: '#dec392',
    borderOuter: '#7d5630',
    borderInner: 'rgba(125, 86, 48, 0.42)',
    textMain: '#2e1d0f',
    textMuted: '#634224',
    accent: '#7a4d22',
    secondaryAccent: '#9e7543',
    ribbon: '#8c5a2b',
    ribbonShade: '#573617',
    eyeletBg: '#2b1b0d',
    swatch: 'linear-gradient(135deg, #f6ebd4, #a87b44)'
  },
  {
    id: 'dark-romance-art',
    label: 'Dark Romance',
    tagline: 'Rosa negra, vela y corona',
    category: 'oscuro',
    kind: 'image',
    imageSrc: darkRomanceCleanImg,
    bgTop: '#12090b',
    bgMid: '#0d0709',
    bgBottom: '#080406',
    borderOuter: '#d1b384',
    borderInner: 'rgba(209, 179, 132, 0.42)',
    textMain: '#f5e7d3',
    textMuted: '#cbb28f',
    accent: '#e3c391',
    secondaryAccent: '#8e1c2b',
    ribbon: '#7e1726',
    ribbonShade: '#4a0b15',
    eyeletBg: '#090506',
    swatch: 'linear-gradient(135deg, #240c12, #c29b68)'
  },
  {
    id: 'fantasia-art',
    label: 'Fantasía',
    tagline: 'Castillo, dragón y grimorio',
    category: 'fantasia',
    kind: 'image',
    imageSrc: fantasiaCleanImg,
    bgTop: '#0d2247',
    bgMid: '#0a1834',
    bgBottom: '#13243e',
    borderOuter: '#e5bc6f',
    borderInner: 'rgba(229, 188, 111, 0.45)',
    textMain: '#fdf4dc',
    textMuted: '#c5d7f0',
    accent: '#f0c775',
    secondaryAccent: '#5897d6',
    ribbon: '#2c5b9e',
    ribbonShade: '#193764',
    eyeletBg: '#09152c',
    swatch: 'linear-gradient(135deg, #102a56, #e5bc6f)'
  },
  {
    id: 'kawaii-dark-art',
    label: 'Kawaii Dark',
    tagline: 'Michi brujito, luna y libros',
    category: 'oscuro',
    kind: 'image',
    imageSrc: kawaiiDarkCleanImg,
    bgTop: '#1a0e29',
    bgMid: '#12081e',
    bgBottom: '#0b0514',
    borderOuter: '#c298e6',
    borderInner: 'rgba(194, 152, 230, 0.42)',
    textMain: '#f6e7ff',
    textMuted: '#cfaee9',
    accent: '#e2b2ff',
    secondaryAccent: '#8a56ba',
    ribbon: '#8a59bd',
    ribbonShade: '#573082',
    eyeletBg: '#12081c',
    swatch: 'linear-gradient(135deg, #26123d, #d4a6f7)'
  },
  {
    id: 'vainilla-fresa',
    label: 'Vainilla Fresa',
    tagline: 'Encaje, fresas y flores dulces',
    category: 'pastel',
    isLightSurface: true,
    bgTop: '#fffaf5',
    bgMid: '#fff1f4',
    bgBottom: '#ffe1ea',
    borderOuter: '#e4698e',
    borderInner: 'rgba(228, 105, 142, 0.48)',
    textMain: '#471a2b',
    textMuted: '#8d4c63',
    accent: '#d94878',
    secondaryAccent: '#4f9a65',
    ribbon: '#f47298',
    ribbonShade: '#c4466c',
    eyeletBg: '#3a1522',
    swatch: 'linear-gradient(135deg, #fff6f2, #f47299)'
  },
  {
    id: 'dark-reborn',
    label: 'Dark Reborn',
    tagline: 'Arco gótico, rosas y luna',
    category: 'oscuro',
    bgTop: '#1d1229',
    bgMid: '#130b1d',
    bgBottom: '#0a0611',
    borderOuter: '#e882bc',
    borderInner: 'rgba(232, 130, 188, 0.42)',
    textMain: '#faf0fb',
    textMuted: '#cda9df',
    accent: '#ff82c6',
    secondaryAccent: '#b81d4c',
    ribbon: '#9e214a',
    ribbonShade: '#62102c',
    eyeletBg: '#07040b',
    swatch: 'linear-gradient(135deg, #211230, #c8326b)'
  },
  {
    id: 'lila-pastel',
    label: 'Lila Pastel',
    tagline: 'Mariposas, guirnaldas y brillo',
    category: 'pastel',
    isLightSurface: true,
    bgTop: '#fcf9ff',
    bgMid: '#f3ebff',
    bgBottom: '#e5d8ff',
    borderOuter: '#936ce0',
    borderInner: 'rgba(147, 108, 224, 0.42)',
    textMain: '#2d1c4c',
    textMuted: '#6f559e',
    accent: '#7848cf',
    secondaryAccent: '#d988d8',
    ribbon: '#a782ed',
    ribbonShade: '#764fc9',
    eyeletBg: '#24163d',
    swatch: 'linear-gradient(135deg, #f8f3ff, #a78bfa)'
  },
  {
    id: 'azul-cielo',
    label: 'Azul Cielo',
    tagline: 'Nubes suaves y constelaciones',
    category: 'pastel',
    isLightSurface: true,
    bgTop: '#f5fbff',
    bgMid: '#e8f3ff',
    bgBottom: '#d6eaff',
    borderOuter: '#508fd4',
    borderInner: 'rgba(80, 143, 212, 0.42)',
    textMain: '#15304d',
    textMuted: '#486d95',
    accent: '#2c6eb5',
    secondaryAccent: '#8ec5fc',
    ribbon: '#5b9be2',
    ribbonShade: '#356eb0',
    eyeletBg: '#12273d',
    swatch: 'linear-gradient(135deg, #f1f8ff, #60a5fa)'
  },
  {
    id: 'fantasia-dorada',
    label: 'Pergamino Real',
    tagline: 'Filigrana real y gema arcana',
    category: 'pergamino',
    isLightSurface: true,
    bgTop: '#fdf7e7',
    bgMid: '#f7ead0',
    bgBottom: '#eed8ae',
    borderOuter: '#b88228',
    borderInner: 'rgba(184, 130, 40, 0.48)',
    textMain: '#2d1c0e',
    textMuted: '#75522f',
    accent: '#a36b15',
    secondaryAccent: '#3d99b8',
    ribbon: '#c78f32',
    ribbonShade: '#875c14',
    eyeletBg: '#24170c',
    swatch: 'linear-gradient(135deg, #fcf4df, #c79335)'
  }
];

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      if (lines.length > 0 && lines[lines.length - 1] !== '') {
        lines.push('');
      }
      continue;
    }

    const words = trimmed.split(/\s+/);
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(testLine).width <= maxWidth) {
        currentLine = testLine;
      } else {
        if (currentLine) lines.push(currentLine);
        if (ctx.measureText(word).width <= maxWidth) {
          currentLine = word;
        } else {
          let chunk = '';
          for (const ch of word) {
            if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
              lines.push(chunk);
              chunk = ch;
            } else {
              chunk += ch;
            }
          }
          currentLine = chunk;
        }
      }
    }

    if (currentLine) lines.push(currentLine);
  }

  return lines;
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  color: string
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? outerR : innerR;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTinyHeart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
  tilt = 0
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tilt);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.35);
  ctx.bezierCurveTo(-size * 0.9, -size * 0.35, -size * 0.55, -size, 0, -size * 0.35);
  ctx.bezierCurveTo(size * 0.55, -size, size * 0.9, -size * 0.35, 0, size * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawStrawberry(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  tilt = 0
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);

  // Berry body
  ctx.fillStyle = '#e84a76';
  ctx.beginPath();
  ctx.moveTo(0, 22);
  ctx.bezierCurveTo(-20, 8, -19, -14, 0, -13);
  ctx.bezierCurveTo(19, -14, 20, 8, 0, 22);
  ctx.closePath();
  ctx.fill();

  // Soft highlight
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.ellipse(-6, -3, 3.5, 6, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Seeds
  ctx.fillStyle = '#ffe5b4';
  const seeds = [
    [-7, -2], [6, -2], [-3, 5], [4, 6], [0, 12], [-8, 6], [8, 4]
  ];
  for (const [sx, sy] of seeds) {
    ctx.beginPath();
    ctx.ellipse(sx, sy, 1.3, 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Leafy calyx
  ctx.fillStyle = '#539e67';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(i * 5, -13, 5.5, 2.8, i * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#3f7f50';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.quadraticCurveTo(2, -21, 5, -23);
  ctx.stroke();

  ctx.restore();
}

function drawBlossom(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  petalColor: string,
  centerColor: string
) {
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    ctx.beginPath();
    ctx.ellipse(
      cx + Math.cos(a) * r * 0.72,
      cy + Math.sin(a) * r * 0.72,
      r * 0.48,
      r * 0.34,
      a,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = petalColor;
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.32, 0, Math.PI * 2);
  ctx.fillStyle = centerColor;
  ctx.fill();
  ctx.restore();
}

function drawRose(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  petalOuter: string,
  petalInner: string,
  leafColor: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Leaves
  ctx.fillStyle = leafColor;
  for (const angle of [-2.4, -0.7, 0.8, 2.3]) {
    ctx.beginPath();
    ctx.ellipse(
      Math.cos(angle) * 18,
      Math.sin(angle) * 18,
      10,
      4.5,
      angle,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Outer petals
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI * 2) / 6;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 8, Math.sin(a) * 8, 10, 0, Math.PI * 2);
    ctx.fillStyle = petalOuter;
    ctx.fill();
  }

  // Inner rosette swirl
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fillStyle = petalInner;
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,215,235,0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, 6.5, 0.2, Math.PI * 1.6);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 3.2, Math.PI, Math.PI * 2.4);
  ctx.stroke();

  ctx.restore();
}

function drawButterfly(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  tilt: number,
  wingColor: string,
  accentColor: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);

  // Upper wings
  ctx.fillStyle = wingColor;
  ctx.beginPath();
  ctx.ellipse(-11, -7, 13, 9, -0.45, 0, Math.PI * 2);
  ctx.ellipse(11, -7, 13, 9, 0.45, 0, Math.PI * 2);
  ctx.fill();

  // Lower wings
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.ellipse(-8, 7, 9, 7, 0.35, 0, Math.PI * 2);
  ctx.ellipse(8, 7, 9, 7, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Inner wing shimmer
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.arc(-12, -8, 3, 0, Math.PI * 2);
  ctx.arc(12, -8, 3, 0, Math.PI * 2);
  ctx.fill();

  // Body & antennae
  ctx.strokeStyle = '#3c2166';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(0, 12);
  ctx.stroke();

  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, -9);
  ctx.quadraticCurveTo(-5, -18, -9, -17);
  ctx.moveTo(0, -9);
  ctx.quadraticCurveTo(5, -18, 9, -17);
  ctx.stroke();

  ctx.restore();
}

function drawSoftCloud(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  fill: string,
  outline: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = fill;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-18, 6, 13, Math.PI * 0.5, Math.PI * 1.5);
  ctx.arc(-4, -5, 16, Math.PI * 1.0, Math.PI * 1.9);
  ctx.arc(15, 0, 13, Math.PI * 1.25, Math.PI * 0.45);
  ctx.lineTo(-18, 19);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawGoldCornerScroll(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sx: number,
  sy: number,
  color: string,
  gemColor: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';

  // Ornamental L-curl
  ctx.beginPath();
  ctx.moveTo(0, 62);
  ctx.quadraticCurveTo(0, 0, 62, 0);
  ctx.stroke();

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(14, 48);
  ctx.bezierCurveTo(10, 22, 22, 10, 48, 14);
  ctx.stroke();

  // Spiral curl
  ctx.beginPath();
  ctx.arc(22, 22, 9, 0, Math.PI * 1.65);
  ctx.stroke();

  // Accent diamond gem
  ctx.fillStyle = gemColor;
  ctx.beginPath();
  ctx.moveTo(12, 6);
  ctx.lineTo(18, 12);
  ctx.lineTo(12, 18);
  ctx.lineTo(6, 12);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawStyleArtwork(
  ctx: CanvasRenderingContext2D,
  cardX: number,
  cardY: number,
  cardW: number,
  cardH: number,
  theme: BookmarkTheme
) {
  const cx = cardX + cardW / 2;

  if (theme.id === 'vainilla-fresa') {
    // Soft gingham/polka pastel wash at top & bottom bands
    ctx.save();
    ctx.fillStyle = 'rgba(244, 114, 152, 0.08)';
    for (let x = cardX + 36; x < cardX + cardW - 30; x += 26) {
      for (let y = cardY + 38; y < cardY + 190; y += 26) {
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let y = cardY + cardH - 180; y < cardY + cardH - 36; y += 26) {
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Scalloped lace inner frame
    const lx = cardX + 34;
    const ly = cardY + 34;
    const lw = cardW - 68;
    const lh = cardH - 68;
    ctx.strokeStyle = 'rgba(228, 105, 142, 0.52)';
    ctx.lineWidth = 2;
    drawRoundedRectPath(ctx, lx, ly, lw, lh, 24);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.strokeStyle = 'rgba(228, 105, 142, 0.45)';
    ctx.lineWidth = 1.4;
    for (let x = lx + 28; x <= lx + lw - 28; x += 22) {
      ctx.beginPath();
      ctx.arc(x, ly, 6, 0, Math.PI);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, ly + lh, 6, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Corner strawberries & blossoms
    drawStrawberry(ctx, cardX + 86, cardY + 102, 0.92, -0.25);
    drawStrawberry(ctx, cardX + cardW - 86, cardY + 102, 0.92, 0.25);
    drawBlossom(ctx, cardX + 128, cardY + 78, 13, '#ffb8cf', '#ffe17d');
    drawBlossom(ctx, cardX + cardW - 128, cardY + 78, 13, '#ffb8cf', '#ffe17d');

    drawStrawberry(ctx, cardX + 86, cardY + cardH - 96, 0.88, 0.22);
    drawStrawberry(ctx, cardX + cardW - 86, cardY + cardH - 96, 0.88, -0.22);
    drawBlossom(ctx, cardX + 132, cardY + cardH - 76, 12, '#ffd0e0', '#ffe17d');
    drawBlossom(ctx, cardX + cardW - 132, cardY + cardH - 76, 12, '#ffd0e0', '#ffe17d');

    drawTinyHeart(ctx, cx - 54, cardY + 168, 11, '#f47298', -0.2);
    drawBlossom(ctx, cx, cardY + 166, 18, '#ff9ebb', '#fff2a6');
    drawTinyHeart(ctx, cx + 54, cardY + 168, 11, '#f47298', 0.2);
    ctx.restore();
  } else if (theme.id === 'dark-reborn') {
    ctx.save();
    // Velvet radial glow & starry night speckles
    const glow = ctx.createRadialGradient(cx, cardY + 210, 10, cx, cardY + 210, 290);
    glow.addColorStop(0, 'rgba(255, 130, 198, 0.14)');
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(cardX, cardY, cardW, cardH);

    // Gothic pointed arch inner frame
    const ax = cardX + 36;
    const ay = cardY + 36;
    const aw = cardW - 72;
    const ah = cardH - 72;
    ctx.strokeStyle = 'rgba(232, 130, 188, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ax, ay + 115);
    ctx.quadraticCurveTo(ax + 12, ay + 10, cx, ay);
    ctx.quadraticCurveTo(ax + aw - 12, ay + 10, ax + aw, ay + 115);
    ctx.lineTo(ax + aw, ay + ah - 22);
    ctx.quadraticCurveTo(ax + aw, ay + ah, ax + aw - 22, ay + ah);
    ctx.lineTo(ax + 22, ay + ah);
    ctx.quadraticCurveTo(ax, ay + ah, ax, ay + ah - 22);
    ctx.closePath();
    ctx.stroke();

    // Thorny rose vines in corners
    ctx.strokeStyle = 'rgba(182, 105, 152, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cardX + 44, cardY + 175);
    ctx.quadraticCurveTo(cardX + 54, cardY + 86, cardX + 148, cardY + 60);
    ctx.moveTo(cardX + cardW - 44, cardY + 175);
    ctx.quadraticCurveTo(cardX + cardW - 54, cardY + 86, cardX + cardW - 148, cardY + 60);
    ctx.stroke();

    drawRose(ctx, cardX + 84, cardY + 96, 1.0, '#9e1c47', '#dc3d71', '#2c5a46');
    drawRose(ctx, cardX + cardW - 84, cardY + 96, 1.0, '#9e1c47', '#dc3d71', '#2c5a46');
    drawRose(ctx, cardX + 84, cardY + cardH - 90, 0.92, '#9e1c47', '#dc3d71', '#2c5a46');
    drawRose(ctx, cardX + cardW - 84, cardY + cardH - 90, 0.92, '#9e1c47', '#dc3d71', '#2c5a46');

    // Crescent moon & stars emblem
    ctx.fillStyle = '#ff9cd3';
    ctx.beginPath();
    ctx.arc(cx, cardY + 168, 22, 0.32 * Math.PI, 1.86 * Math.PI);
    ctx.arc(cx + 9, cardY + 163, 17, 1.75 * Math.PI, 0.42 * Math.PI, true);
    ctx.closePath();
    ctx.fill();
    drawFourPointStar(ctx, cx - 42, cardY + 162, 10, 3, '#ffd2ec');
    drawFourPointStar(ctx, cx + 42, cardY + 172, 9, 2.6, '#ffd2ec');
    drawFourPointStar(ctx, cx - 80, cardY + 185, 5, 1.6, 'rgba(255,210,236,0.75)');
    drawFourPointStar(ctx, cx + 80, cardY + 185, 5, 1.6, 'rgba(255,210,236,0.75)');
    ctx.restore();
  } else if (theme.id === 'lila-pastel') {
    ctx.save();
    // Soft dreamy halo
    const aura = ctx.createRadialGradient(cx, cardY + 260, 20, cx, cardY + 260, 340);
    aura.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
    aura.addColorStop(1, 'transparent');
    ctx.fillStyle = aura;
    ctx.fillRect(cardX, cardY, cardW, cardH);

    // Fairy lights / hanging star garland across the top
    ctx.strokeStyle = 'rgba(147, 108, 224, 0.45)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cardX + 46, cardY + 95);
    ctx.quadraticCurveTo(cx - 120, cardY + 145, cx - 10, cardY + 115);
    ctx.quadraticCurveTo(cx + 120, cardY + 145, cardX + cardW - 46, cardY + 95);
    ctx.stroke();

    const garlandStars = [
      [cardX + 100, cardY + 114, 8],
      [cardX + 168, cardY + 126, 6],
      [cardX + 245, cardY + 124, 7],
      [cardX + cardW - 245, cardY + 124, 7],
      [cardX + cardW - 168, cardY + 126, 6],
      [cardX + cardW - 100, cardY + 114, 8]
    ];
    for (const [sx, sy, sr] of garlandStars) {
      drawFourPointStar(ctx, sx, sy, sr, sr * 0.3, '#b894ff');
    }

    // Illustrated pastel butterflies in opposite corners
    drawButterfly(ctx, cardX + 94, cardY + 92, 1.05, -0.35, '#c4a6ff', '#f3a6eb');
    drawButterfly(ctx, cardX + cardW - 94, cardY + 92, 1.05, 0.35, '#c4a6ff', '#f3a6eb');
    drawButterfly(ctx, cardX + 92, cardY + cardH - 90, 0.95, 0.3, '#d7bfff', '#f5b8ef');
    drawButterfly(ctx, cardX + cardW - 92, cardY + cardH - 90, 0.95, -0.3, '#d7bfff', '#f5b8ef');

    // Top sparkle triad
    drawFourPointStar(ctx, cx, cardY + 170, 20, 5.2, '#8658db');
    drawFourPointStar(ctx, cx - 40, cardY + 176, 9, 2.6, '#d988d8');
    drawFourPointStar(ctx, cx + 40, cardY + 176, 9, 2.6, '#d988d8');
    ctx.restore();
  } else if (theme.id === 'azul-cielo') {
    ctx.save();
    // Delicate constellation lines in top & bottom corners
    const pointsTopLeft = [
      [cardX + 75, cardY + 86],
      [cardX + 122, cardY + 112],
      [cardX + 94, cardY + 150],
      [cardX + 155, cardY + 84]
    ];
    ctx.strokeStyle = 'rgba(80, 143, 212, 0.38)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pointsTopLeft[0][0], pointsTopLeft[0][1]);
    ctx.lineTo(pointsTopLeft[1][0], pointsTopLeft[1][1]);
    ctx.lineTo(pointsTopLeft[2][0], pointsTopLeft[2][1]);
    ctx.moveTo(pointsTopLeft[1][0], pointsTopLeft[1][1]);
    ctx.lineTo(pointsTopLeft[3][0], pointsTopLeft[3][1]);
    ctx.stroke();

    for (const [px, py] of pointsTopLeft) {
      drawFourPointStar(ctx, px, py, 6, 2, '#4d8cd4');
    }

    const pointsTopRight = [
      [cardX + cardW - 75, cardY + 86],
      [cardX + cardW - 122, cardY + 112],
      [cardX + cardW - 94, cardY + 150],
      [cardX + cardW - 155, cardY + 84]
    ];
    ctx.beginPath();
    ctx.moveTo(pointsTopRight[0][0], pointsTopRight[0][1]);
    ctx.lineTo(pointsTopRight[1][0], pointsTopRight[1][1]);
    ctx.lineTo(pointsTopRight[2][0], pointsTopRight[2][1]);
    ctx.moveTo(pointsTopRight[1][0], pointsTopRight[1][1]);
    ctx.lineTo(pointsTopRight[3][0], pointsTopRight[3][1]);
    ctx.stroke();

    for (const [px, py] of pointsTopRight) {
      drawFourPointStar(ctx, px, py, 6, 2, '#4d8cd4');
    }

    // Fluffy pastel clouds
    drawSoftCloud(ctx, cardX + 98, cardY + cardH - 86, 1.05, 'rgba(255,255,255,0.9)', 'rgba(80,143,212,0.45)');
    drawSoftCloud(ctx, cardX + cardW - 98, cardY + cardH - 86, 1.05, 'rgba(255,255,255,0.9)', 'rgba(80,143,212,0.45)');

    // Center cloud + sky star emblem
    drawSoftCloud(ctx, cx, cardY + 170, 1.15, 'rgba(255,255,255,0.94)', 'rgba(80,143,212,0.55)');
    drawFourPointStar(ctx, cx - 44, cardY + 158, 7.5, 2.2, '#3d7ec7');
    drawFourPointStar(ctx, cx + 44, cardY + 158, 7.5, 2.2, '#3d7ec7');
    ctx.restore();
  } else {
    // Fantasia Dorada: Royal gold filigree, arcane gem crown & illuminated borders
    ctx.save();
    // Subtle aged parchment edge vignette
    const vig = ctx.createRadialGradient(cx, cardY + cardH / 2, 160, cx, cardY + cardH / 2, 760);
    vig.addColorStop(0, 'transparent');
    vig.addColorStop(1, 'rgba(168, 118, 42, 0.14)');
    ctx.fillStyle = vig;
    ctx.fillRect(cardX, cardY, cardW, cardH);

    // Corner gold scroll filigree
    drawGoldCornerScroll(ctx, cardX + 46, cardY + 46, 1, 1, '#b88228', '#3d99b8');
    drawGoldCornerScroll(ctx, cardX + cardW - 46, cardY + 46, -1, 1, '#b88228', '#3d99b8');
    drawGoldCornerScroll(ctx, cardX + 46, cardY + cardH - 46, 1, -1, '#b88228', '#3d99b8');
    drawGoldCornerScroll(ctx, cardX + cardW - 46, cardY + cardH - 46, -1, -1, '#b88228', '#3d99b8');

    // Arcane celestial rings & blue crystal gem at top center
    ctx.strokeStyle = 'rgba(184, 130, 40, 0.55)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, cardY + 168, 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cardY + 168, 22, 0, Math.PI * 2);
    ctx.stroke();

    drawFourPointStar(ctx, cx - 44, cardY + 168, 8, 2.4, '#b88228');
    drawFourPointStar(ctx, cx + 44, cardY + 168, 8, 2.4, '#b88228');

    // Faceted blue arcane crystal in center
    ctx.fillStyle = '#47b4d9';
    ctx.beginPath();
    ctx.moveTo(cx, cardY + 148);
    ctx.lineTo(cx + 15, cardY + 168);
    ctx.lineTo(cx, cardY + 188);
    ctx.lineTo(cx - 15, cardY + 168);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.moveTo(cx, cardY + 148);
    ctx.lineTo(cx + 7, cardY + 168);
    ctx.lineTo(cx, cardY + 168);
    ctx.lineTo(cx - 7, cardY + 168);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawStyleCharm(
  ctx: CanvasRenderingContext2D,
  holeX: number,
  holeY: number,
  theme: BookmarkTheme
) {
  ctx.save();
  // Satin ribbon bow & hanging charm from the eyelet
  ctx.beginPath();
  ctx.moveTo(holeX - 10, holeY - 4);
  ctx.quadraticCurveTo(holeX - 48, 8, holeX - 20, 12);
  ctx.quadraticCurveTo(holeX + 2, 16, holeX + 12, holeY - 4);
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.strokeStyle = theme.ribbonShade;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(holeX - 6, holeY - 4);
  ctx.quadraticCurveTo(holeX + 34, 8, holeX + 24, 16);
  ctx.quadraticCurveTo(holeX + 10, 24, holeX + 4, holeY - 4);
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.strokeStyle = theme.ribbon;
  ctx.stroke();

  // Bow loops right above the hole
  ctx.fillStyle = theme.ribbon;
  ctx.beginPath();
  ctx.ellipse(holeX - 22, holeY - 22, 16, 8, -0.35, 0, Math.PI * 2);
  ctx.ellipse(holeX + 22, holeY - 22, 16, 8, 0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = theme.ribbonShade;
  ctx.beginPath();
  ctx.arc(holeX, holeY - 20, 6.5, 0, Math.PI * 2);
  ctx.fill();

  // Delicate hanging cord + charm to the right of eyelet
  ctx.strokeStyle = theme.borderOuter;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(holeX + 10, holeY + 14);
  ctx.quadraticCurveTo(holeX + 22, holeY + 34, holeX + 18, holeY + 52);
  ctx.stroke();

  if (theme.id === 'vainilla-fresa') {
    drawTinyHeart(ctx, holeX + 18, holeY + 60, 10, '#e84a76', 0.15);
  } else if (theme.id === 'dark-reborn') {
    drawFourPointStar(ctx, holeX + 18, holeY + 60, 9, 2.8, '#ff82c6');
  } else if (theme.id === 'lila-pastel') {
    drawFourPointStar(ctx, holeX + 18, holeY + 60, 9, 2.8, '#936ce0');
  } else if (theme.id === 'azul-cielo') {
    drawFourPointStar(ctx, holeX + 18, holeY + 60, 8.5, 2.5, '#508fd4');
  } else {
    ctx.fillStyle = '#47b4d9';
    ctx.beginPath();
    ctx.moveTo(holeX + 18, holeY + 51);
    ctx.lineTo(holeX + 25, holeY + 60);
    ctx.lineTo(holeX + 18, holeY + 69);
    ctx.lineTo(holeX + 11, holeY + 60);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

const bookmarkImageCache = new Map<string, HTMLImageElement>();

function loadBookmarkImage(src: string): Promise<HTMLImageElement> {
  const cached = bookmarkImageCache.get(src);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    return Promise.resolve(cached);
  }
  return new Promise((resolve, reject) => {
    const img = cached || new Image();
    if (!cached) {
      bookmarkImageCache.set(src, img);
    }
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawTopRibbonCrest(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  topY: number,
  theme: BookmarkTheme
) {
  ctx.save();
  // Silk ribbon tails emerging cleanly from behind the top border
  ctx.fillStyle = theme.ribbonShade;
  ctx.beginPath();
  ctx.moveTo(centerX - 18, topY + 6);
  ctx.lineTo(centerX - 42, topY - 46);
  ctx.lineTo(centerX - 16, topY - 38);
  ctx.lineTo(centerX - 4, topY + 6);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(centerX + 18, topY + 6);
  ctx.lineTo(centerX + 42, topY - 46);
  ctx.lineTo(centerX + 16, topY - 38);
  ctx.lineTo(centerX + 4, topY + 6);
  ctx.closePath();
  ctx.fill();

  // Ribbon bow loops
  ctx.fillStyle = theme.ribbon;
  ctx.beginPath();
  ctx.ellipse(centerX - 24, topY - 12, 18, 9, -0.28, 0, Math.PI * 2);
  ctx.ellipse(centerX + 24, topY - 12, 18, 9, 0.28, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = theme.borderOuter;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Center silk knot
  ctx.fillStyle = theme.ribbonShade;
  ctx.beginPath();
  ctx.arc(centerX, topY - 10, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawSoftRadialVeil(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  innerColor: string,
  midColor: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / Math.max(1, rx));
  const grad = ctx.createRadialGradient(0, 0, rx * 0.15, 0, 0, rx);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.6, midColor);
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

interface RenderCustomization {
  fontId?: QuoteCardFontId;
  format?: QuoteCardFormat;
  veilOpacity?: number;
  textColorOverride?: string | null;
  customBgActive?: boolean;
}

function getQuoteFontSpec(fontId?: QuoteCardFontId): QuoteCardFontOption {
  return QUOTE_CARD_FONTS.find((f) => f.id === fontId) || QUOTE_CARD_FONTS[0];
}

function buildQuoteCanvasFont(fontSpec: QuoteCardFontOption, sizePx: number): string {
  const scaled = Math.max(12, Math.round(sizePx * fontSpec.sizeScale));
  const stylePrefix = fontSpec.italic ? 'italic ' : '';
  return `${stylePrefix}${fontSpec.weight} ${scaled}px ${fontSpec.canvasFamily}`;
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const targetRatio = dw / Math.max(1, dh);
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  if (imgRatio > targetRatio) {
    sw = img.naturalHeight * targetRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / targetRatio;
    sy = (img.naturalHeight - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function drawImageBookmarkToCanvas(
  canvas: HTMLCanvasElement,
  payload: BookmarkPayload,
  theme: BookmarkTheme,
  includeComment: boolean,
  loadedImg: HTMLImageElement | null,
  options: RenderCustomization = {}
) {
  const format: QuoteCardFormat = options.format || 'bookmark';
  const isPost = format === 'post';
  const fontSpec = getQuoteFontSpec(options.fontId);
  const veilOpacity =
    typeof options.veilOpacity === 'number'
      ? Math.max(0, Math.min(0.85, options.veilOpacity))
      : theme.centeredArt
      ? theme.isLightSurface
        ? 0.08
        : 0.34
      : 0.62;
  const resolvedTextMain = options.textColorOverride || theme.textMain;
  const isDarkText =
    resolvedTextMain.toLowerCase() === '#2e1d0f' ||
    resolvedTextMain.toLowerCase() === '#2d1c0e' ||
    resolvedTextMain.toLowerCase() === '#1d140e';
  const resolvedTextMuted = isDarkText ? '#5c3c22' : theme.isLightSurface ? '#cbd5e1' : theme.textMuted;

  const W = isPost ? 1080 : 856;
  const H = isPost ? 1350 : 1520;
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, W, H);

  const cardX = isPost ? 0 : 44;
  const cardY = isPost ? 0 : 74;
  const cardW = isPost ? W : 768;
  const cardH = isPost ? H : 1376;
  const cornerRadius = isPost ? 0 : 36;

  if (!isPost) {
    // Soft outer drop shadow for bookmark silhouette
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.44)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 12;
    drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, cornerRadius);
    ctx.fillStyle = theme.bgMid;
    ctx.fill();
    ctx.restore();

    // Satin silk ribbon crest emerging behind top border
    drawTopRibbonCrest(ctx, W / 2, cardY + 2, theme);
  }

  // Clip & draw artwork background
  ctx.save();
  if (cornerRadius > 0) {
    drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, cornerRadius);
    ctx.clip();
  }

  if (loadedImg && loadedImg.complete && loadedImg.naturalWidth > 0) {
    drawImageCover(ctx, loadedImg, cardX, cardY, cardW, cardH);
  } else {
    const grad = ctx.createLinearGradient(0, cardY, 0, cardY + cardH);
    grad.addColorStop(0, theme.bgTop);
    grad.addColorStop(0.5, theme.bgMid);
    grad.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(cardX, cardY, cardW, cardH);
  }

  // Customizable contrast veil (so uploaded photos & dark/parchment styles always stay crisp)
  if (veilOpacity > 0.01 && (theme.centeredArt || options.customBgActive || isPost)) {
    ctx.fillStyle = theme.isLightSurface && !options.customBgActive
      ? `rgba(247, 236, 212, ${veilOpacity})`
      : `rgba(8, 5, 12, ${veilOpacity})`;
    ctx.fillRect(cardX, cardY, cardW, cardH);
  }

  // Crisp subtle edge rim
  if (isPost) {
    ctx.strokeStyle = theme.borderInner;
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, cardW - 56, cardH - 56);
  } else {
    drawRoundedRectPath(ctx, cardX + 1, cardY + 1, cardW - 2, cardH - 2, cornerRadius - 1);
    ctx.lineWidth = 2;
    ctx.strokeStyle = theme.borderInner;
    ctx.stroke();
  }
  ctx.restore();

  const commentText =
    includeComment && payload.comment?.trim() ? payload.comment.trim() : '';
  const formattedQuote = `“${payload.text.trim()}”`;

  // Centered layout for new aesthetic themes (Obsidiana Gótica, Fantasía Celestial, Pergamino), custom uploads, or 4:5 post cards
  if (theme.centeredArt || options.customBgActive || isPost) {
    const centerX = W / 2;
    const textMaxW = isPost ? 800 : 570;
    const zoneTop = isPost ? 250 : cardY + 340;
    const zoneBottom = isPost ? cardH - 280 : cardY + cardH - 330;
    const availH = zoneBottom - zoneTop;

    const sizes = isPost ? [42, 38, 34, 30, 27, 24, 21] : [32, 28, 25, 22, 20, 18, 16];
    let chosenSize = sizes[sizes.length - 1];
    let quoteLines: string[] = [];
    let commentLines: string[] = [];
    let quoteLh = 26;
    let commentLh = 22;

    for (const sz of sizes) {
      ctx.font = buildQuoteCanvasFont(fontSpec, sz);
      const qLines = wrapCanvasLines(ctx, formattedQuote, textMaxW);
      const qLh = Math.round(sz * fontSpec.sizeScale * 1.38);

      let cLines: string[] = [];
      const cSize = Math.max(15, Math.round(sz * 0.56));
      const cLh = Math.round(cSize * 1.36);
      if (commentText) {
        ctx.font = `italic 500 ${cSize}px "Lora", Georgia, serif`;
        cLines = wrapCanvasLines(ctx, `— ${commentText}`, textMaxW - 28);
      }

      const totalH =
        qLines.length * qLh + (cLines.length > 0 ? 28 + cLines.length * cLh : 0);

      chosenSize = sz;
      quoteLines = qLines;
      quoteLh = qLh;
      commentLines = cLines;
      commentLh = cLh;
      if (totalH <= availH) break;
    }

    const totalBlockH =
      quoteLines.length * quoteLh +
      (commentLines.length > 0 ? 28 + commentLines.length * commentLh : 0);
    let cursorY = zoneTop + Math.max(0, (availH - totalBlockH) / 2) + quoteLh * 0.72;

    if (!isDarkText) {
      drawSoftRadialVeil(
        ctx,
        centerX,
        zoneTop + availH / 2,
        textMaxW * 0.65,
        Math.max(220, totalBlockH * 0.78),
        `rgba(8, 5, 12, ${Math.min(0.68, veilOpacity + 0.16)})`,
        `rgba(8, 5, 12, ${Math.min(0.32, veilOpacity * 0.65)})`
      );
    }

    // Subtle decorative opening mark above text
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = `700 ${isPost ? 72 : 54}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillStyle = theme.accent;
    ctx.globalAlpha = 0.78;
    ctx.fillText('“', centerX, Math.max(zoneTop - 16, cursorY - quoteLh * 0.72));
    ctx.restore();

    ctx.save();
    ctx.textAlign = 'center';
    if (!isDarkText) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
      ctx.shadowBlur = 14;
    }
    ctx.fillStyle = resolvedTextMain;
    ctx.font = buildQuoteCanvasFont(fontSpec, chosenSize);
    for (const line of quoteLines) {
      if (cursorY <= zoneBottom + 12) {
        ctx.fillText(line, centerX, cursorY);
      }
      cursorY += quoteLh;
    }

    if (commentLines.length > 0) {
      cursorY += 16;
      const cSize = Math.max(15, Math.round(chosenSize * 0.56));
      ctx.font = `italic 500 ${cSize}px "Lora", Georgia, serif`;
      ctx.fillStyle = resolvedTextMuted;
      for (const cLine of commentLines) {
        if (cursorY <= zoneBottom + 24) {
          ctx.fillText(cLine, centerX, cursorY);
        }
        cursorY += commentLh;
      }
    }
    ctx.restore();

    // Ornamental divider + book title/author metadata (NO watermark!)
    const dividerY = zoneBottom + (isPost ? 52 : 54);
    ctx.save();
    if (!isDarkText) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
      ctx.shadowBlur = 10;
    }
    ctx.strokeStyle = theme.borderInner;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(centerX - 110, dividerY);
    ctx.lineTo(centerX - 20, dividerY);
    ctx.moveTo(centerX + 20, dividerY);
    ctx.lineTo(centerX + 110, dividerY);
    ctx.stroke();
    drawFourPointStar(ctx, centerX, dividerY, 8, 2.5, theme.accent);

    ctx.textAlign = 'center';
    ctx.fillStyle = resolvedTextMain;
    ctx.font = `700 ${isPost ? 28 : 23}px "Cinzel", "Lora", Georgia, serif`;
    const titleLines = wrapCanvasLines(
      ctx,
      payload.bookTitle || 'Lectura guardada',
      textMaxW
    ).slice(0, 2);
    let metaY = dividerY + (isPost ? 48 : 42);
    for (const tLine of titleLines) {
      ctx.fillText(tLine, centerX, metaY);
      metaY += isPost ? 34 : 28;
    }

    const metaParts: string[] = [];
    if (payload.author?.trim()) metaParts.push(payload.author.trim());
    if (payload.referenceLabel?.trim()) metaParts.push(payload.referenceLabel.trim());
    if (metaParts.length > 0) {
      ctx.font = `600 ${isPost ? 21 : 17}px "Cormorant Garamond", "Quicksand", serif`;
      ctx.fillStyle = resolvedTextMuted;
      const subLines = wrapCanvasLines(ctx, metaParts.join(' · '), textMaxW).slice(0, 1);
      for (const sLine of subLines) {
        ctx.fillText(sLine, centerX, metaY + 6);
      }
    }
    ctx.restore();
    return;
  }

  if (theme.id === 'kawaii-dark-art') {
    const upperCenterX = W / 2;
    const upperTop = cardY + 322;
    const upperH = 172;
    const upperMaxW = 600;

    drawSoftRadialVeil(
      ctx,
      upperCenterX,
      upperTop + upperH / 2,
      340,
      115,
      'rgba(14, 7, 25, 0.82)',
      'rgba(14, 7, 25, 0.56)'
    );

    const sizes = [28, 25, 22, 20, 18, 16, 14.5];
    let qSize = 14.5;
    let qLines: string[] = [];
    let qLh = 20;

    for (const sz of sizes) {
      ctx.font = buildQuoteCanvasFont(fontSpec, sz);
      const lines = wrapCanvasLines(ctx, formattedQuote, upperMaxW);
      const lh = Math.round(sz * fontSpec.sizeScale * 1.32);
      qSize = sz;
      qLines = lines;
      qLh = lh;
      if (lines.length * lh <= upperH - 12) break;
    }

    const maxLines = Math.max(1, Math.floor((upperH - 10) / qLh));
    const displayLines = qLines.slice(0, maxLines);
    if (qLines.length > maxLines && displayLines.length > 0) {
      const last = displayLines[displayLines.length - 1];
      displayLines[displayLines.length - 1] = `${last.replace(/[.,;:\s]+$/, '')}…”`;
    }

    const blockH = displayLines.length * qLh;
    let qCursorY = upperTop + (upperH - blockH) / 2 + qLh * 0.74;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = resolvedTextMain;
    ctx.shadowColor = 'rgba(8, 3, 16, 0.96)';
    ctx.shadowBlur = 12;
    ctx.font = buildQuoteCanvasFont(fontSpec, qSize);
    for (const line of displayLines) {
      ctx.fillText(line, upperCenterX, qCursorY);
      qCursorY += qLh;
    }
    ctx.restore();

    const lowerY = cardY + 1142;
    const lowerH = 178;
    drawSoftRadialVeil(
      ctx,
      W / 2,
      lowerY + lowerH / 2,
      330,
      110,
      'rgba(14, 7, 25, 0.88)',
      'rgba(14, 7, 25, 0.65)'
    );

    ctx.save();
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(8, 3, 16, 0.96)';
    ctx.shadowBlur = 10;
    let metaY = lowerY + 38;

    if (commentText) {
      ctx.font = `600 15px "Quicksand", sans-serif`;
      ctx.fillStyle = resolvedTextMuted;
      const cLines = wrapCanvasLines(ctx, `“${commentText}”`, 560).slice(0, 2);
      for (const cLine of cLines) {
        ctx.fillText(cLine, W / 2, metaY);
        metaY += 20;
      }
      metaY += 6;
    }

    ctx.fillStyle = resolvedTextMain;
    ctx.font = `700 22px "Cinzel", "Lora", Georgia, serif`;
    const titleLines = wrapCanvasLines(
      ctx,
      payload.bookTitle || 'Lectura guardada',
      580
    ).slice(0, 2);
    for (const tLine of titleLines) {
      ctx.fillText(tLine, W / 2, metaY + 8);
      metaY += 27;
    }

    const metaParts: string[] = [];
    if (payload.author?.trim()) metaParts.push(payload.author.trim());
    if (payload.referenceLabel?.trim()) metaParts.push(payload.referenceLabel.trim());
    if (metaParts.length > 0) {
      ctx.font = `600 16px "Quicksand", sans-serif`;
      ctx.fillStyle = resolvedTextMuted;
      const subLines = wrapCanvasLines(ctx, metaParts.join(' · '), 560).slice(0, 1);
      for (const sLine of subLines) {
        ctx.fillText(sLine, W / 2, metaY + 12);
      }
    }
    ctx.restore();
    return;
  }

  // Dark Romance & Fantasía: Organic floating typography over clean artwork zone (NO watermark)
  const isDarkRomance = theme.id === 'dark-romance-art';
  const zoneCenterX = isDarkRomance ? cardX + 318 : cardX + 432;
  const textMaxW = isDarkRomance ? 458 : 448;
  const zoneTop = isDarkRomance ? cardY + 675 : cardY + 575;
  const zoneBottom = isDarkRomance ? cardY + 995 : cardY + 905;
  const footerH = 104;
  const quoteZoneBottom = zoneBottom - footerH;
  const availH = quoteZoneBottom - zoneTop;

  drawSoftRadialVeil(
    ctx,
    zoneCenterX,
    (zoneTop + zoneBottom) / 2,
    textMaxW * 0.65,
    (zoneBottom - zoneTop) * 0.62,
    isDarkRomance ? 'rgba(9, 5, 7, 0.72)' : 'rgba(9, 22, 48, 0.68)',
    isDarkRomance ? 'rgba(9, 5, 7, 0.42)' : 'rgba(9, 22, 48, 0.36)'
  );

  const sizes = [29, 26, 23, 20, 18, 16, 14.5];
  let chosenSize = sizes[sizes.length - 1];
  let quoteLines: string[] = [];
  let commentLines: string[] = [];
  let quoteLh = 22;
  let commentLh = 19;

  for (const sz of sizes) {
    ctx.font = buildQuoteCanvasFont(fontSpec, sz);
    const qLines = wrapCanvasLines(ctx, formattedQuote, textMaxW);
    const qLh = Math.round(sz * fontSpec.sizeScale * 1.35);

    let cLines: string[] = [];
    const cSize = Math.max(14, Math.round(sz * 0.64));
    const cLh = Math.round(cSize * 1.36);
    if (commentText) {
      ctx.font = `600 ${cSize}px "Quicksand", sans-serif`;
      cLines = wrapCanvasLines(ctx, `“${commentText}”`, textMaxW - 20);
    }

    const totalH =
      qLines.length * qLh + (cLines.length > 0 ? 18 + cLines.length * cLh : 0);

    chosenSize = sz;
    quoteLines = qLines;
    quoteLh = qLh;
    commentLines = cLines;
    commentLh = cLh;

    if (totalH <= availH) break;
  }

  const totalBlockH =
    quoteLines.length * quoteLh +
    (commentLines.length > 0 ? 18 + commentLines.length * commentLh : 0);
  let cursorY =
    zoneTop + Math.max(0, (availH - totalBlockH) / 2) + quoteLh * 0.74;

  ctx.save();
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
  ctx.shadowBlur = 12;
  ctx.fillStyle = resolvedTextMain;
  ctx.font = buildQuoteCanvasFont(fontSpec, chosenSize);
  for (const line of quoteLines) {
    if (cursorY <= quoteZoneBottom) {
      ctx.fillText(line, zoneCenterX, cursorY);
    }
    cursorY += quoteLh;
  }

  if (commentLines.length > 0) {
    cursorY += 8;
    const cSize = Math.max(14, Math.round(chosenSize * 0.64));
    ctx.font = `600 ${cSize}px "Quicksand", sans-serif`;
    ctx.fillStyle = resolvedTextMuted;
    for (const cLine of commentLines) {
      if (cursorY <= quoteZoneBottom + 12) {
        ctx.fillText(cLine, zoneCenterX, cursorY);
      }
      cursorY += commentLh;
    }
  }
  ctx.restore();

  const dividerY = quoteZoneBottom + 18;
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
  ctx.shadowBlur = 10;
  ctx.strokeStyle = theme.borderInner;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(zoneCenterX - 92, dividerY);
  ctx.lineTo(zoneCenterX - 18, dividerY);
  ctx.moveTo(zoneCenterX + 18, dividerY);
  ctx.lineTo(zoneCenterX + 92, dividerY);
  ctx.stroke();
  drawFourPointStar(ctx, zoneCenterX, dividerY, 7, 2.2, theme.accent);

  ctx.textAlign = 'center';
  ctx.fillStyle = resolvedTextMain;
  ctx.font = `700 22px "Cinzel", "Lora", Georgia, serif`;
  const titleLines = wrapCanvasLines(
    ctx,
    payload.bookTitle || 'Lectura guardada',
    textMaxW
  ).slice(0, 2);
  let metaY = dividerY + 34;
  for (const tLine of titleLines) {
    ctx.fillText(tLine, zoneCenterX, metaY);
    metaY += 26;
  }

  const metaParts: string[] = [];
  if (payload.author?.trim()) metaParts.push(payload.author.trim());
  if (payload.referenceLabel?.trim()) metaParts.push(payload.referenceLabel.trim());
  if (metaParts.length > 0) {
    ctx.font = `600 16px "Quicksand", sans-serif`;
    ctx.fillStyle = resolvedTextMuted;
    const subLines = wrapCanvasLines(ctx, metaParts.join(' · '), textMaxW).slice(0, 1);
    for (const sLine of subLines) {
      ctx.fillText(sLine, zoneCenterX, metaY + 2);
    }
  }
  ctx.restore();
}

function renderBookmarkToCanvas(
  canvas: HTMLCanvasElement,
  payload: BookmarkPayload,
  theme: BookmarkTheme,
  includeComment: boolean,
  loadedImg: HTMLImageElement | null = null,
  options: RenderCustomization = {}
) {
  if (theme.kind === 'image' || options.customBgActive || options.format === 'post') {
    drawImageBookmarkToCanvas(canvas, payload, theme, includeComment, loadedImg, options);
    return;
  }

  const fontSpec = getQuoteFontSpec(options.fontId);
  const resolvedTextMain = options.textColorOverride || theme.textMain;
  const resolvedTextMuted = theme.textMuted;

  const W = 720;
  const H = 1680;
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, W, H);

  const cardX = 36;
  const cardY = 66;
  const cardW = W - 72;
  const cardH = H - 102;

  // Soft outer drop shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 12;
  drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 46);
  ctx.fillStyle = theme.bgTop;
  ctx.fill();
  ctx.restore();

  // Main multi-stop gradient & bespoke artwork clipped inside bookmark card
  ctx.save();
  drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 46);
  ctx.clip();

  const grad = ctx.createLinearGradient(0, cardY, 0, cardY + cardH);
  grad.addColorStop(0, theme.bgTop);
  grad.addColorStop(0.5, theme.bgMid);
  grad.addColorStop(1, theme.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(cardX, cardY, cardW, cardH);

  // Outer border frame
  ctx.strokeStyle = theme.borderOuter;
  ctx.lineWidth = 3.2;
  drawRoundedRectPath(ctx, cardX + 20, cardY + 20, cardW - 40, cardH - 40, 32);
  ctx.stroke();

  // Unique bespoke style illustrations, frames & motifs
  drawStyleArtwork(ctx, cardX, cardY, cardW, cardH, theme);
  ctx.restore();

  // Punched eyelet hole near top center + bow & charm
  const holeX = W / 2;
  const holeY = cardY + 62;
  ctx.save();
  ctx.beginPath();
  ctx.arc(holeX, holeY, 17, 0, Math.PI * 2);
  ctx.fillStyle = theme.eyeletBg;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = theme.borderOuter;
  ctx.stroke();
  ctx.restore();

  drawStyleCharm(ctx, holeX, holeY, theme);

  const contentMaxW = cardW - 156;
  const quoteZoneTop = cardY + 255;
  const footerReserve = 290;
  const quoteZoneBottom = cardY + cardH - footerReserve;
  const availableH = quoteZoneBottom - quoteZoneTop;

  const commentText =
    includeComment && payload.comment?.trim() ? payload.comment.trim() : '';

  const formattedQuote = `“${payload.text.trim()}”`;
  const candidateSizes = [38, 34, 30, 27, 24, 21, 19];
  let chosenSize = 19;
  let quoteLines: string[] = [];
  let commentLines: string[] = [];
  let quoteLineHeight = 28;
  let commentLineHeight = 26;

  for (const size of candidateSizes) {
    ctx.font = buildQuoteCanvasFont(fontSpec, size);
    const qLines = wrapCanvasLines(ctx, formattedQuote, contentMaxW);
    const qLh = Math.round(size * fontSpec.sizeScale * 1.44);

    let cLines: string[] = [];
    const cSize = Math.max(17, Math.round(size * 0.62));
    const cLh = Math.round(cSize * 1.42);
    if (commentText) {
      ctx.font = `600 ${cSize}px "Quicksand", sans-serif`;
      cLines = wrapCanvasLines(ctx, `“${commentText}”`, contentMaxW - 36);
    }

    const totalBlockH =
      qLines.length * qLh +
      (cLines.length > 0 ? 44 + cLines.length * cLh : 0);

    chosenSize = size;
    quoteLines = qLines;
    quoteLineHeight = qLh;
    commentLines = cLines;
    commentLineHeight = cLh;

    if (totalBlockH <= availableH) {
      break;
    }
  }

  const totalBlockH =
    quoteLines.length * quoteLineHeight +
    (commentLines.length > 0 ? 44 + commentLines.length * commentLineHeight : 0);
  let cursorY =
    quoteZoneTop + Math.max(0, (availableH - totalBlockH) / 2) + quoteLineHeight * 0.72;

  ctx.save();
  ctx.font = `italic 700 84px "Cormorant Garamond", "Lora", Georgia, serif`;
  ctx.fillStyle = theme.borderInner;
  ctx.textAlign = 'center';
  ctx.fillText('“', W / 2, Math.max(quoteZoneTop + 20, cursorY - quoteLineHeight * 0.65));
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = resolvedTextMain;
  ctx.font = buildQuoteCanvasFont(fontSpec, chosenSize);

  for (const line of quoteLines) {
    if (cursorY <= quoteZoneBottom) {
      ctx.fillText(line, W / 2, cursorY);
    }
    cursorY += quoteLineHeight;
  }

  if (commentLines.length > 0) {
    cursorY += 16;
    const cSize = Math.max(17, Math.round(chosenSize * 0.62));
    ctx.font = `600 ${cSize}px "Quicksand", sans-serif`;
    ctx.fillStyle = resolvedTextMuted;
    for (const line of commentLines) {
      if (cursorY <= quoteZoneBottom + 28) {
        ctx.fillText(line, W / 2, cursorY);
      }
      cursorY += commentLineHeight;
    }
  }
  ctx.restore();

  // Ornamental divider before book metadata (NO watermark!)
  const dividerY = cardY + cardH - 240;
  ctx.save();
  ctx.strokeStyle = theme.borderInner;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 120, dividerY);
  ctx.lineTo(W / 2 - 22, dividerY);
  ctx.moveTo(W / 2 + 22, dividerY);
  ctx.lineTo(W / 2 + 120, dividerY);
  ctx.stroke();

  if (theme.id === 'vainilla-fresa') {
    drawTinyHeart(ctx, W / 2, dividerY + 1, 9, theme.accent);
  } else {
    drawFourPointStar(ctx, W / 2, dividerY, 8, 2.5, theme.accent);
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = resolvedTextMain;
  ctx.font = `700 25px "Cinzel", "Lora", Georgia, serif`;
  const titleLines = wrapCanvasLines(ctx, payload.bookTitle || 'Lectura guardada', contentMaxW).slice(0, 2);
  let metaY = dividerY + 48;
  for (const tLine of titleLines) {
    ctx.fillText(tLine, W / 2, metaY);
    metaY += 32;
  }

  const metaParts: string[] = [];
  if (payload.author?.trim()) metaParts.push(payload.author.trim());
  if (payload.referenceLabel?.trim()) metaParts.push(payload.referenceLabel.trim());
  if (metaParts.length > 0) {
    ctx.font = `600 19px "Quicksand", sans-serif`;
    ctx.fillStyle = resolvedTextMuted;
    const subLines = wrapCanvasLines(ctx, metaParts.join(' · '), contentMaxW).slice(0, 2);
    for (const sLine of subLines) {
      ctx.fillText(sLine, W / 2, metaY + 6);
      metaY += 26;
    }
  }
  ctx.restore();
}

export function getBookmarkThemeById(styleId?: BookmarkStyleId | string): BookmarkTheme {
  return BOOKMARK_THEMES.find((t) => t.id === styleId) || BOOKMARK_THEMES[0];
}

interface BookmarkModalProps {
  isOpen: boolean;
  payload: BookmarkPayload | null;
  onClose: () => void;
  initialStyleId?: BookmarkStyleId;
  onSaveToReader?: (design: Omit<SavedBookmarkDesign, 'id' | 'createdAt'>) => void;
}

export const BookmarkModal: React.FC<BookmarkModalProps> = ({
  isOpen,
  payload,
  onClose,
  initialStyleId,
  onSaveToReader
}) => {
  const [styleId, setStyleId] = useState<BookmarkStyleId>(initialStyleId || 'obsidiana-gotica');
  const [fontId, setFontId] = useState<QuoteCardFontId>('cormorant');
  const [format, setFormat] = useState<QuoteCardFormat>('bookmark');
  const [categoryFilter, setCategoryFilter] = useState<'all' | BookmarkThemeCategory>('all');
  const [customBgUrl, setCustomBgUrl] = useState<string | null>(null);
  const [veilOpacity, setVeilOpacity] = useState<number>(0.34);
  const [textColorOverride, setTextColorOverride] = useState<string | null>(null);
  const [includeComment, setIncludeComment] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);
  const [downloaded, setDownloaded] = useState<boolean>(false);
  const [savedToReader, setSavedToReader] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgUploadRef = useRef<HTMLInputElement | null>(null);

  const selectedTheme =
    BOOKMARK_THEMES.find((t) => t.id === styleId) || BOOKMARK_THEMES[0];

  const visibleThemes = useMemo(() => {
    if (categoryFilter === 'all') return BOOKMARK_THEMES;
    return BOOKMARK_THEMES.filter((t) => t.category === categoryFilter);
  }, [categoryFilter]);

  useEffect(() => {
    if (!isOpen || !payload) return;
    setDownloaded(false);
    setCopied(false);
    setSavedToReader(false);
    setTextColorOverride(null);

    if (initialStyleId) {
      setStyleId(initialStyleId);
      const t = BOOKMARK_THEMES.find((item) => item.id === initialStyleId);
      if (t) setVeilOpacity(t.isLightSurface ? 0.08 : 0.34);
    } else if (payload.emotion?.includes('Dark') || payload.emotion?.includes('Oscuro')) {
      setStyleId('obsidiana-gotica');
      setFontId('cormorant');
      setVeilOpacity(0.32);
    } else if (payload.emotion?.includes('Melancolía')) {
      setStyleId('kawaii-dark-art');
      setFontId('lora');
      setVeilOpacity(0.38);
    } else if (payload.emotion?.includes('Asombro') || payload.emotion?.includes('Épico')) {
      setStyleId('fantasia-celestial');
      setFontId('cinzel');
      setVeilOpacity(0.3);
    } else {
      setStyleId('pergamino-antiguo');
      setFontId('eb-garamond');
      setVeilOpacity(0.08);
    }
  }, [isOpen, payload, initialStyleId]);

  const activeImageSource = customBgUrl || (selectedTheme.kind === 'image' ? selectedTheme.imageSrc : null);

  useEffect(() => {
    if (!isOpen || !payload || !canvasRef.current) return;
    let cancelled = false;
    let loadedImg: HTMLImageElement | null = null;

    const paint = () => {
      if (cancelled || !canvasRef.current) return;
      renderBookmarkToCanvas(
        canvasRef.current,
        payload,
        selectedTheme,
        includeComment,
        loadedImg,
        {
          fontId,
          format,
          veilOpacity,
          textColorOverride,
          customBgActive: Boolean(customBgUrl)
        }
      );
    };

    if (activeImageSource) {
      const cached = bookmarkImageCache.get(activeImageSource);
      if (cached && cached.complete && cached.naturalWidth > 0) {
        loadedImg = cached;
        paint();
      } else {
        paint();
        void loadBookmarkImage(activeImageSource).then((img) => {
          if (cancelled) return;
          loadedImg = img;
          paint();
        });
      }
    } else {
      paint();
    }

    if (document.fonts?.ready) {
      void document.fonts.ready.then(paint);
    }

    return () => {
      cancelled = true;
    };
  }, [isOpen, payload, selectedTheme, includeComment, activeImageSource, customBgUrl, fontId, format, veilOpacity, textColorOverride]);

  if (!isOpen || !payload) return null;

  const handleSelectCustomBg = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomBgUrl(reader.result);
        setVeilOpacity(0.45);
        setTextColorOverride('#fdf5e1');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadPng = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let loadedImg: HTMLImageElement | null = null;
    if (activeImageSource) {
      try {
        loadedImg = await loadBookmarkImage(activeImageSource);
      } catch {
        loadedImg = null;
      }
    }

    renderBookmarkToCanvas(canvas, payload, selectedTheme, includeComment, loadedImg, {
      fontId,
      format,
      veilOpacity,
      textColorOverride,
      customBgActive: Boolean(customBgUrl)
    });

    const safeTitle = (payload.bookTitle || 'cita')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 32);

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${format === 'post' ? 'cita' : 'marcalibros'}-${safeTitle || 'literario'}.png`;
      link.click();
      URL.revokeObjectURL(url);
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 2400);
    }, 'image/png');
  };

  const handleCopyQuote = () => {
    const line = `"${payload.text}" — ${payload.bookTitle} (${payload.referenceLabel})`;
    void navigator.clipboard.writeText(line).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const textColorSwatches = [
    { label: 'Auto', value: null, swatch: 'linear-gradient(135deg, #2e1d0f 50%, #fdf5e1 50%)' },
    { label: 'Marfil', value: '#fdf5e1', swatch: '#fdf5e1' },
    { label: 'Dorado', value: '#f0cc7a', swatch: '#f0cc7a' },
    { label: 'Blanco', value: '#ffffff', swatch: '#ffffff' },
    { label: 'Tinta', value: '#2e1d0f', swatch: '#2e1d0f' }
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-3xl p-4 sm:p-6 max-w-5xl w-full shadow-2xl relative modal-animate my-auto max-h-[94dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--border-color)]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[var(--accent-pink)]/15 border border-[var(--accent-pink)]/40 text-[var(--accent-pink)] flex items-center justify-center shrink-0">
              <Bookmark className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="dark-reborn-font font-bold text-base sm:text-lg text-[var(--accent-pink)] truncate">
                Estudio de Citas Descargables
              </h3>
              <p className="text-[11px] text-[var(--text-muted)] truncate">
                Fondos de fantasía, pergamino y oscuros · Tipografías góticas · Sin marca de agua
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:text-white hover:bg-white/10 transition cursor-pointer"
            aria-label="Cerrar estudio de citas"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body: Preview + Controls */}
        <div className="flex-1 overflow-y-auto pt-4 grid grid-cols-1 md:grid-cols-12 gap-5 items-start scrollbar-none">
          {/* Live Preview */}
          <div className="md:col-span-5 flex flex-col items-center justify-center gap-2.5 bg-black/25 border border-[var(--border-color)] rounded-2xl p-3 sm:p-4 min-h-[300px] md:sticky md:top-0">
            <canvas
              ref={canvasRef}
              aria-label={`Vista previa de cita de ${payload.bookTitle}`}
              className="max-h-[54dvh] w-auto h-auto rounded-[18px] shadow-2xl"
            />
            <span className="text-[10px] text-emerald-300/90 font-semibold flex items-center gap-1">
              <Check className="w-3 h-3" /> Exportación limpia en alta resolución · Sin marca de agua
            </span>
          </div>

          {/* Style, Font, Format & Actions */}
          <div className="md:col-span-7 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              {/* Format Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 bg-black/30 p-1 rounded-xl border border-[var(--border-color)]">
                  <button
                    type="button"
                    onClick={() => setFormat('bookmark')}
                    className={`min-h-[34px] px-3 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      format === 'bookmark'
                        ? 'bg-[var(--accent-pink)] text-black shadow-sm'
                        : 'text-[var(--text-muted)] hover:text-white'
                    }`}
                  >
                    Marcalibros (9:16)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormat('post')}
                    className={`min-h-[34px] px-3 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      format === 'post'
                        ? 'bg-[var(--accent-pink)] text-black shadow-sm'
                        : 'text-[var(--text-muted)] hover:text-white'
                    }`}
                  >
                    Tarjeta Post (4:5)
                  </button>
                </div>

                <input
                  ref={bgUploadRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleSelectCustomBg}
                />
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => bgUploadRef.current?.click()}
                    className="min-h-[36px] px-3 rounded-xl bg-black/35 border border-[var(--border-color)] hover:border-[var(--accent-pink)] text-[11px] font-semibold text-[var(--text-main)] flex items-center gap-1.5 cursor-pointer transition"
                  >
                    <ImagePlus className="w-3.5 h-3.5 text-[var(--accent-pink)]" />
                    <span>{customBgUrl ? 'Cambiar foto' : 'Subir fondo'}</span>
                  </button>
                  {customBgUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setCustomBgUrl(null);
                        setTextColorOverride(null);
                        setVeilOpacity(selectedTheme.isLightSurface ? 0.08 : 0.34);
                      }}
                      className="min-h-[36px] px-2.5 rounded-xl bg-red-500/15 border border-red-500/35 text-red-300 text-[11px] font-bold cursor-pointer hover:bg-red-500/25"
                    >
                      Quitar
                    </button>
                  )}
                </div>
              </div>

              {/* Typography Picker (Gothic & Elegant) */}
              <div>
                <h4 className="text-xs font-bold text-[var(--text-main)] mb-2 flex items-center gap-1.5">
                  <Type className="w-3.5 h-3.5 text-[var(--accent-pink)]" />
                  <span>Tipografía Gótica & Elegante</span>
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {QUOTE_CARD_FONTS.map((f) => {
                    const active = f.id === fontId;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFontId(f.id)}
                        className={`min-h-[48px] px-2 py-1.5 rounded-xl border text-center transition cursor-pointer flex flex-col items-center justify-center ${
                          active
                            ? 'border-[var(--accent-pink)] bg-[var(--accent-pink)]/15 text-white shadow-sm'
                            : 'border-[var(--border-color)] bg-black/25 text-[var(--text-muted)] hover:text-white hover:border-[var(--accent-purple)]'
                        }`}
                      >
                        <span
                          className="text-sm leading-tight truncate max-w-full"
                          style={{ fontFamily: f.cssFamily, fontStyle: f.italic ? 'italic' : 'normal' }}
                        >
                          {f.label}
                        </span>
                        <span className="text-[9px] opacity-70">{f.vibe}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Background Theme Category Filter + Picker */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h4 className="text-xs font-bold text-[var(--text-main)] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[var(--accent-pink)]" />
                    <span>Fondo Estético</span>
                  </h4>
                  <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
                    {(
                      [
                        { id: 'all', label: 'Todos' },
                        { id: 'oscuro', label: 'Oscuros' },
                        { id: 'fantasia', label: 'Fantasía' },
                        { id: 'pergamino', label: 'Pergamino' },
                        { id: 'pastel', label: 'Pastel' }
                      ] as const
                    ).map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategoryFilter(cat.id)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer shrink-0 ${
                          categoryFilter === cat.id
                            ? 'bg-[var(--accent-purple)] text-black'
                            : 'bg-black/30 text-[var(--text-muted)] hover:text-white'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[210px] overflow-y-auto pr-0.5 scrollbar-none">
                  {visibleThemes.map((theme) => {
                    const isSelected = !customBgUrl && theme.id === styleId;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => {
                          setCustomBgUrl(null);
                          setStyleId(theme.id);
                          setTextColorOverride(null);
                          setVeilOpacity(theme.isLightSurface ? 0.08 : 0.34);
                        }}
                        className={`min-h-[52px] px-2.5 py-2 rounded-xl border text-left transition flex items-center gap-2.5 cursor-pointer ${
                          isSelected
                            ? 'border-[var(--accent-pink)] bg-[var(--accent-pink)]/15 text-[var(--text-main)] shadow-sm'
                            : 'border-[var(--border-color)] bg-black/25 text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--accent-purple)]'
                        }`}
                      >
                        {theme.imageSrc ? (
                          <img
                            src={theme.imageSrc}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="w-7 h-10 rounded-md object-cover border border-white/25 shrink-0"
                          />
                        ) : (
                          <span
                            className="w-7 h-7 rounded-full border border-white/25 shrink-0"
                            style={{ background: theme.swatch }}
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <span className="text-xs font-bold block truncate">{theme.label}</span>
                          <span className="text-[10px] opacity-75 block truncate">{theme.tagline}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Fine-tune Contrast & Text Color */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-black/25 border border-[var(--border-color)]">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--text-main)]">
                    <span>Contraste del fondo</span>
                    <span className="font-mono text-[10px] text-[var(--accent-pink)]">
                      {Math.round(veilOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.8}
                    step={0.04}
                    value={veilOpacity}
                    onChange={(e) => setVeilOpacity(Number(e.target.value))}
                    className="w-full accent-[var(--accent-pink)] cursor-pointer"
                    aria-label="Intensidad del velo de contraste del fondo"
                  />
                </div>
                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold text-[var(--text-main)] block">
                    Color de tinta
                  </span>
                  <div className="flex items-center gap-2">
                    {textColorSwatches.map((sw) => {
                      const active = textColorOverride === sw.value;
                      return (
                        <button
                          key={sw.label}
                          type="button"
                          title={sw.label}
                          onClick={() => setTextColorOverride(sw.value)}
                          className={`w-7 h-7 rounded-full border-2 transition cursor-pointer ${
                            active
                              ? 'border-[var(--accent-pink)] scale-110 shadow-md'
                              : 'border-white/25 hover:scale-105'
                          }`}
                          style={{ background: sw.swatch }}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              {payload.comment?.trim() && (
                <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-black/25 border border-[var(--border-color)] cursor-pointer">
                  <span className="text-xs text-[var(--text-main)] font-medium">
                    Incluir mi reflexión personal en la imagen
                  </span>
                  <input
                    type="checkbox"
                    checked={includeComment}
                    onChange={(e) => setIncludeComment(e.target.checked)}
                    className="w-4 h-4 accent-[var(--accent-pink)] cursor-pointer shrink-0"
                  />
                </label>
              )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handleDownloadPng}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-[var(--accent-pink)] to-[var(--accent-purple)] text-black font-cute font-bold text-xs sm:text-sm shadow-lg hover:brightness-105 active:scale-[0.98] transition flex items-center justify-center gap-2 cursor-pointer"
              >
                {downloaded ? (
                  <>
                    <Check className="w-4 h-4 stroke-[2.5]" />
                    <span>¡Imagen Descargada sin marca de agua!</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Descargar Cita en PNG (Sin marca de agua)</span>
                  </>
                )}
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {onSaveToReader && (
                  <button
                    type="button"
                    onClick={() => {
                      onSaveToReader({
                        title: payload.bookTitle || 'Marcalibros personalizado',
                        quoteText: payload.text.trim(),
                        author: payload.author,
                        referenceLabel: payload.referenceLabel,
                        comment: payload.comment,
                        styleId,
                        fontId,
                        includeComment
                      });
                      setSavedToReader(true);
                      setTimeout(() => setSavedToReader(false), 2600);
                    }}
                    className={`w-full min-h-[42px] px-3 py-2 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      savedToReader
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                        : 'bg-[var(--accent-pink)]/15 border-[var(--accent-pink)]/60 text-[var(--accent-pink)] hover:bg-[var(--accent-pink)]/25'
                    }`}
                  >
                    {savedToReader ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>¡Guardado!</span>
                      </>
                    ) : (
                      <>
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Usar en el lector</span>
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleCopyQuote}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-black/30 border border-[var(--border-color)] hover:border-[var(--accent-pink)] text-[var(--text-main)] text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Cita copiada</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[var(--accent-purple)]" />
                      <span>Copiar texto</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

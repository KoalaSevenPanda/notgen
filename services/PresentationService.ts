// PresentationService.ts — FINAL (Part 1/3)
// Full Power (A) — Remzi için

import PptxGenJS from 'pptxgenjs';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Alert, Platform, Image } from 'react-native';
// buildPremiumShape import edildi
import DesignEngine, { LayoutDescriptor, buildPremiumShape } from './PresentationDesignEngine';
// Theme Converter import edildi (convertThemeEditorThemeToEngine şu an opsiyonel)
import { convertThemeEditorThemeToEngine } from "./ThemeEditor";

// --- CONFIG ---
const UNSPLASH_ACCESS_KEY =
  process.env.EXPO_PUBLIC_UNSPLASH_ACCESS_KEY ||
  process.env.UNSPLASH_ACCESS_KEY ||
  'PUT_YOUR_KEY_HERE';

// --- TEMA YAPISI (GÜNCELLENDİ - FONTS) ---
export type ThemeConfig = {
  colors: {
    background: string;
    primary: string;
    secondary: string;
    text: string;
    accent: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
  isDark?: boolean;
};

const DEFAULT_SLIDE_WIDTH = 10;    // inches
const DEFAULT_SLIDE_HEIGHT = 5.625; // inches

// ======================================================================
// V5 – Background Pattern Generator
// ======================================================================
export function buildBackgroundPattern(theme: ThemeConfig, pptx: any) {
  const patterns: any[] = [];

  // ---------- DARK THEME (neon mesh + soft noise overlay) ----------
  if (theme.isDark) {
    patterns.push({
      type: 'rect',
      x: 0, y: 0, w: '100%', h: '100%',
      fill: { color: theme.colors.background },
      line: { type: 'none' }
    });

    // Neon diagonal mesh
    for (let i = 0; i < 6; i++) {
      patterns.push({
        type: 'rect',
        x: 0 - i * 0.3,
        y: i * 1.0,
        w: '140%',
        h: 0.03,
        fill: { color: theme.colors.primary, transparency: 0.75 },
        rotate: -25
      });
    }

    // Soft noise overlay
    patterns.push({
      type: 'rect',
      x: 0, y: 0, w: '100%', h: '100%',
      fill: { color: 'FFFFFF', transparency: 0.92 },
      line: { type: 'none' }
    });

    return patterns;
  }

  // ---------- CREATIVE THEME (abstract waves + accent blobs) ----------
  if (theme.colors.primary === 'FFC107') {
    patterns.push({
      type: 'rect',
      x: 0, y: 0, w: '100%', h: '100%',
      fill: { color: theme.colors.background },
    });

    // Abstract wavy background
    for (let i = 0; i < 4; i++) {
      patterns.push({
        type: 'ellipse',
        x: -1 + i * 2,
        y: 3 + i * 0.7,
        w: 6,
        h: 2,
        fill: { color: theme.colors.primary, transparency: 0.88 },
      });
    }

    // Accent blobs
    patterns.push({
      type: 'ellipse',
      x: 7.2, y: 0.4, w: 2.3, h: 1.6,
      fill: { color: theme.colors.secondary, transparency: 0.82 }
    });

    return patterns;
  }

  // ---------- MINIMAL THEME (dots + soft line grid) ----------
  if (theme.colors.background === 'FAFAFA') {
    patterns.push({
      type: 'rect',
      x: 0, y: 0, w: '100%', h: '100%',
      fill: { color: 'FFFFFF' },
    });

    // small grey dots
    for (let x = 0; x < 10; x += 1.2) {
      for (let y = 0; y < 6; y += 1.2) {
        patterns.push({
          type: 'ellipse',
          x, y, w: 0.05, h: 0.05,
          fill: { color: 'BDBDBD', transparency: 0.7 }
        });
      }
    }

    // thin diagonal lines
    for (let i = -3; i < 10; i++) {
      patterns.push({
        type: 'rect',
        x: i * 1.2,
        y: 0,
        w: 12,
        h: 0.03,
        rotate: 22,
        fill: { color: 'E0E0E0', transparency: 0.9 }
      });
    }

    return patterns;
  }

  // ---------- MODERN THEME (soft grid + subtle gradient tint) ----------
  patterns.push({
    type: 'rect',
    x: 0, y: 0, w: '100%', h: '100%',
    fill: { color: theme.colors.background },
  });

  // vertical grid
  for (let i = 0; i < 12; i++) {
    patterns.push({
      type: 'rect',
      x: i * 0.8,
      y: 0,
      w: 0.02,
      h: '100%',
      fill: { color: theme.colors.secondary, transparency: 0.9 }
    });
  }

  // horizontal grid
  for (let i = 0; i < 7; i++) {
    patterns.push({
      type: 'rect',
      x: 0,
      y: i * 0.8,
      w: '100%',
      h: 0.02,
      fill: { color: theme.colors.secondary, transparency: 0.9 }
    });
  }

  // slight tint layer
  patterns.push({
    type: 'rect',
    x: 0, y: 0, w: '100%', h: '100%',
    fill: { color: theme.colors.primary, transparency: 0.94 }
  });

  return patterns;
}

// ==========================================================================
// V6 – AI GEOMETRY ENGINE (premium diagonal + wave separators)
// ==========================================================================
export function buildGeometryLayers(theme: ThemeConfig) {
  const g: any[] = [];

  // ---------- DARK MODE GEOMETRY ----------
  if (theme.isDark) {
    // Diagonal top highlight
    g.push({
      type: 'rect',
      x: -1,
      y: -0.2,
      w: '120%',
      h: 1.2,
      rotate: -8,
      fill: { color: theme.colors.primary, transparency: 0.82 },
      line: { type: 'none' }
    });

    // Curved bottom wave (accent)
    g.push({
      type: 'ellipse',
      x: -2,
      y: 4.4,
      w: 14,
      h: 3.5,
      fill: { color: theme.colors.secondary, transparency: 0.88 },
      line: { type: 'none' }
    });

    return g;
  }

  // ---------- CREATIVE THEME GEOMETRY ----------
  if (theme.colors.primary === 'FFC107') {
    // Big color-wave top left
    g.push({
      type: 'ellipse',
      x: -1.8,
      y: -1.6,
      w: 6.2,
      h: 4.1,
      fill: { color: theme.colors.primary, transparency: 0.74 }
    });

    // bottom wave
    g.push({
      type: 'ellipse',
      x: 5,
      y: 4.4,
      w: 5,
      h: 3,
      fill: { color: theme.colors.secondary, transparency: 0.78 }
    });

    // small accent blob
    g.push({
      type: 'ellipse',
      x: 8,
      y: 0.5,
      w: 1.6,
      h: 1.2,
      fill: { color: theme.colors.primary, transparency: 0.65 }
    });

    return g;
  }

  // ---------- MINIMAL THEME GEOMETRY ----------
  if (theme.colors.background === 'FAFAFA') {
    // Thin diagonal separator
    g.push({
      type: 'rect',
      x: -2,
      y: 0.4,
      w: '160%',
      h: 0.18,
      rotate: 10,
      fill: { color: theme.colors.secondary, transparency: 0.92 }
    });

    // bottom curved highlight
    g.push({
      type: 'ellipse',
      x: 2,
      y: 3.9,
      w: 6,
      h: 2.2,
      fill: { color: theme.colors.secondary, transparency: 0.95 }
    });

    return g;
  }

  // ---------- MODERN THEME GEOMETRY ----------
  // diagonal right edge accent
  g.push({
    type: 'rect',
    x: 7.8,
    y: -0.4,
    w: 4,
    h: 7,
    rotate: 12,
    fill: { color: theme.colors.primary, transparency: 0.70 }
  });

  // subtle wave bottom
  g.push({
    type: 'ellipse',
    x: -1,
    y: 4.2,
    w: 12,
    h: 3.8,
    fill: { color: theme.colors.accent, transparency: 0.90 }
  });

  return g;
}

// ===================================================================
// V4 AI Image Mood Engine
// ===================================================================
export function getImageMoodTint(theme: ThemeConfig) {
  if (theme.isDark) {
    return {
      color: theme.colors.primary,
      opacity: 0.28,    // daha koyu, dramatik
      contrastBoost: 0.1
    };
  }

  // Creative temalarda daha sıcak vurgu
  if (theme.colors.primary === "FFC107") {
    return {
      color: "FFC107",
      opacity: 0.18,
      contrastBoost: 0.15
    };
  }

  // Minimal – çok hafif soft tint
  if (theme.colors.background === "FAFAFA") {
    return {
      color: "000000",
      opacity: 0.08,
      contrastBoost: 0.05
    };
  }

  // Modern default
  return {
    color: theme.colors.primary,
    opacity: 0.14,
    contrastBoost: 0.1
  };
}

export function applyMoodOverlay(s: any, layout: any, theme: ThemeConfig, pptx: any) {
  const mood = getImageMoodTint(theme);

  // Mood Overlay → image box üzerine şeffaf katman
  s.addShape(pptx.ShapeType.rect, {
    x: Number(layout.image.x),
    y: Number(layout.image.y),
    w: Number(layout.image.w),
    h: Number(layout.image.h),
    fill: { color: mood.color, transparency: 1 - mood.opacity },
    line: { type: 'none' }
  });
}

// ======================================================================
// V3 Dynamic Image Position Engine
// ======================================================================
export type ImagePlacement =
  "auto"
  | "left"
  | "right"
  | "top"
  | "bottom";

export function chooseBestImagePlacement(
  slide: any,
  theme: ThemeConfig
): ImagePlacement {
  // 1. Eğer çok madde varsa metin öncelikli → image-right daha mantıklı
  if (Array.isArray(slide.bullets) && slide.bullets.length >= 4) {
    return "right";
  }

  // 2. Eğer başlık uzunsa → image-bottom
  if (slide.title && slide.title.length > 45) {
    return "bottom";
  }

  // 3. Eğer kısa ve tek cümle içerik varsa → image-top
  if (slide.content && slide.content.length < 120) {
    return "top";
  }

  // 4. Default duruma göre tema tipi üzerinde karar ver
  if (theme.isDark) return "left";
  return "right";
}
// PresentationService.ts — FINAL (Part 2/3)
// (Devamı)

export function buildDynamicImageBox(
  layout: any,
  placement: ImagePlacement,
) {
  if (!layout.image) return layout;

  const img = { ...layout.image };

  switch (placement) {

    case "left":
      img.x = 0.4;
      img.w = 4.2;
      img.h = 3.4;
      img.y = 1.1;
      return { ...layout, image: img };

    case "right":
      img.x = 10 - 4.6;
      img.w = 4.2;
      img.h = 3.4;
      img.y = 1.1;
      return { ...layout, image: img };

    case "top":
      img.x = 1.0;
      img.y = 0.4;
      img.w = 8.0;
      img.h = 2.8;
      return { ...layout, image: img };

    case "bottom":
      img.x = 1.0;
      img.h = 3.0;
      img.w = 8.0;
      img.y = 5.6 - 3.2;
      return { ...layout, image: img };

    default:
      return layout;
  }
}

// ============================================================
// 1. COORDINATE & LAYOUT HELPERS
// ============================================================

function parseCoordToInches(value: number | string | undefined, axis: 'x'|'y'|'w'|'h', slideW = DEFAULT_SLIDE_WIDTH, slideH = DEFAULT_SLIDE_HEIGHT) {
  if (value == null) {
    if (axis === 'x') return 0.5;
    if (axis === 'y') return 0.5;
    if (axis === 'w') return slideW - 1.0;
    return slideH - 1.0;
  }
  if (typeof value === 'number') return value;
  const s = String(value).trim();
  if (s.endsWith('%')) {
    const n = parseFloat(s.slice(0, -1));
    if (!isNaN(n)) {
      return axis === 'x' || axis === 'w' ? (n / 100) * slideW : (n / 100) * slideH;
    }
  }
  const n = parseFloat(s);
  if (!isNaN(n)) return n;
  return axis === 'x' ? 0.5 : axis === 'y' ? 0.5 : axis === 'w' ? slideW - 1.0 : slideH - 1.0;
}

// LayoutDescriptor içindeki kutuları normalize edip x,y,w,h değerlerini kesin number yapar
// AYAR 2: Jitter (Mikro Varyasyon) Eklendi
function normalizeBox(box: any, slideW = DEFAULT_SLIDE_WIDTH, slideH = DEFAULT_SLIDE_HEIGHT) {
  if (!box) return undefined;
  const nx = parseCoordToInches(box.x, 'x', slideW, slideH);
  const ny = parseCoordToInches(box.y, 'y', slideW, slideH);
  const nw = parseCoordToInches(box.w, 'w', slideW, slideH);
  const nh = parseCoordToInches(box.h, 'h', slideW, slideH);

  // Jitter function: +/- 0.075 inch random shift for organic feel
  const jitter = () => (Math.random() - 0.5) * 0.15;

  const pad = 0.05;
  // Apply jitter only to positions, verify bounds
  const finalX = Math.max(pad, Math.min(nx + jitter(), slideW - pad));
  const finalY = Math.max(pad, Math.min(ny + jitter(), slideH - pad));
  
  const finalW = Math.max(0.2, Math.min(nw, slideW - finalX - pad));
  const finalH = Math.max(0.2, Math.min(nh, slideH - finalY - pad));

  const normalized: any = {
    x: Number(finalX.toFixed(3)),
    y: Number(finalY.toFixed(3)),
    w: Number(finalW.toFixed(3)),
    h: Number(finalH.toFixed(3)),
  };

  const extras = ['fontSize','align','valign','color','fontFace','bold','opacity','rotation','type'];
  for (const k of extras) if (box[k] !== undefined) normalized[k] = box[k];

  return normalized;
}

function normalizeLayoutDescriptor(layout: any, slideW = DEFAULT_SLIDE_WIDTH, slideH = DEFAULT_SLIDE_HEIGHT) : LayoutDescriptor | undefined {
  if (!layout) return undefined;
  const out: any = { type: layout.type, notes: layout.notes };

  if (layout.title) out.title = normalizeBox(layout.title, slideW, slideH);
  if (layout.subtitle) out.subtitle = normalizeBox(layout.subtitle, slideW, slideH);
  if (layout.image) out.image = normalizeBox(layout.image, slideW, slideH);
  if (layout.bullets) out.bullets = normalizeBox(layout.bullets, slideW, slideH);
  if (layout.content) out.content = normalizeBox(layout.content, slideW, slideH);

  if (Array.isArray(layout.shapes)) {
    out.shapes = layout.shapes.map((sh: any) => normalizeBox(sh, slideW, slideH));
  } else out.shapes = [];

  return out;
}

// --- NEW HELPERS FOR ADVANCED IMAGES ---

function pickAccentFromThemeOrImage(theme: ThemeConfig, _imageAvgHex?: string) {
  return theme.colors.primary; 
}

function buildTwoImageCollage(mainBox: any, _position: string) {
  const mb = { x: Number(mainBox.x), y: Number(mainBox.y), w: Number(mainBox.w), h: Number(mainBox.h) };
  const w = mb.w * 0.35;
  const h = mb.h * 0.35;
  const x = mb.x + mb.w - w + 0.2; 
  const y = mb.y + mb.h - h + 0.2;
  return { image2Box: { x, y, w, h } };
}

function bestTextColorOver(_bgColor: string) {
  return "FFFFFF";
}

// ============================================================
// 2. SMART FIT & AUTOCROP LOGIC (PREMIUM SETTINGS)
// ============================================================

function estimateTextHeight(text: string, fontSize: number, boxWidthInch: number) {
  const avgCharWidth = fontSize * 0.015; 
  const charsPerLine = Math.max(10, Math.floor(boxWidthInch / avgCharWidth));
  const lines = Math.ceil(text.length / charsPerLine);
  const lineHeight = fontSize * 0.035; 
  return lines * lineHeight;
}

// AYAR 3: SmartFitText Safe Margin Eklendi
export function smartFitText(text: string, box: any, fontFace: string, color: string, isTitle: boolean = false) {
  let fontSize = box.fontSize || (isTitle ? 44 : 26);
  let newBox = { ...box };

  const minFontSize = 18; 
  const SAFE_MARGIN = 0.1; // Dikey taşmayı önlemek için güvenli alan
  const usableHeight = Number(box.h) - SAFE_MARGIN;

  let estimated = estimateTextHeight(text, fontSize, Number(box.w));
  while (estimated > usableHeight && fontSize > minFontSize) {
    fontSize -= 1;
    estimated = estimateTextHeight(text, fontSize, Number(box.w));
  }

  return {
    text,
    options: {
      ...newBox,
      x: Number(newBox.x),
      y: Number(newBox.y),
      w: Number(newBox.w),
      h: Number(newBox.h),
      fontSize: fontSize,
      fontFace,
      color,
      align: newBox.align || "left",
      valign: newBox.valign || "top",
      autoFit: true,
      breakLine: true,
      letterSpacing: isTitle ? 0.5 : 0,
    },
  };
}

export function smartFitBullets(bullets: string[], box: any, fontFace: string, color: string) {
  let fontSize = box.fontSize || 22;
  const minFontSize = 18;
  const allText = bullets.join(" ");
  const SAFE_MARGIN = 0.1;
  
  let estimated = estimateTextHeight(allText, fontSize, Number(box.w));

  while (estimated > (Number(box.h) - SAFE_MARGIN) && fontSize > minFontSize) {
    fontSize -= 1;
    estimated = estimateTextHeight(allText, fontSize, Number(box.w));
  }

  return bullets.map((b) => ({
    text: b,
    options: {
      fontSize,
      fontFace,
      color,
      bullet: true,
      breakLine: true,
      paraSpaceBefore: 14,
      indentLevel: 1,
      lineSpacing: 120,
    },
  }));
}

export function autoCropImage(imageWidth: number, imageHeight: number, boxW: number, boxH: number) {
  const imageRatio = imageWidth / imageHeight;
  const boxRatio = boxW / boxH;

  if (imageRatio > boxRatio) {
    const newWidth = boxRatio * imageHeight;
    const cropLeft = (imageWidth - newWidth) / 2;
    return { type: "crop", left: cropLeft / imageWidth, right: cropLeft / imageWidth };
  } else {
    const newHeight = imageWidth / boxRatio;
    const cropTop = (imageHeight - newHeight) / 2;
    return { type: "crop", top: cropTop / imageHeight, bottom: cropTop / imageHeight };
  }
}
// PresentationService.ts — FINAL (Part 3/3)
// (Son parça: AI formatter, main service, helpers, export)

function shortenTitle(title: string, maxWords = 8) {
  if (!title) return title;
  const clean = title.trim();
  const parts = clean.split(/\s+/);
  if (parts.length <= maxWords) return clean;
  const punctIdx = clean.search(/[.:;,-]/);
  if (punctIdx > 0 && punctIdx < 60) return clean.slice(0, punctIdx).trim();
  return parts.slice(0, maxWords).join(' ').trim() + '…';
}

function paragraphToBullets(paragraph: string, maxPerSlide = 6) {
  if (!paragraph) return [];
  const raw = paragraph
    .split(/\n+/)
    .map(p => p.trim())
    .filter(Boolean)
    .join('. ');

  const items = raw
    .split(/(?:\.\s+)|(?:\?\s+)|(?:!\s+)|(?:;\s+)|\n+/)
    .map(s => s.trim())
    .filter(Boolean)
    .map(s => s.replace(/\s{2,}/g, ' '));

  if (items.length === 0) return [];
  const merged: string[] = [];
  let buffer = "";
  for (const it of items) {
    if (buffer.length && (buffer + " " + it).length < 120) {
      buffer = buffer + ". " + it;
    } else {
      if (buffer) merged.push(buffer.trim());
      buffer = it;
    }
    if (merged.length >= maxPerSlide) break;
  }
  if (buffer && merged.length < maxPerSlide) merged.push(buffer.trim());
  return merged;
}

function splitLongBullets(bullets: string[], maxPerSlide = 6) {
  if (!Array.isArray(bullets)) return [bullets || []];
  const out: string[][] = [];
  for (let i = 0; i < bullets.length; i += maxPerSlide) {
    out.push(bullets.slice(i, i + maxPerSlide));
  }
  return out;
}

function normalizeSlideStructure(slide: any) {
  if (!slide || typeof slide !== 'object') return slide;
  if (slide.title && typeof slide.title === 'string') {
    slide.title = shortenTitle(slide.title, 9);
  }
  if ((!slide.bullets || slide.bullets.length === 0) && slide.content && typeof slide.content === 'string') {
    const bullets = paragraphToBullets(slide.content, 6);
    if (bullets.length >= 2 && bullets.length <= 12) {
      slide.bullets = bullets;
      delete slide.content;
    } else if (bullets.length > 12) {
      slide.bullets = bullets.slice(0, 6);
      slide._overflow = bullets.slice(6);
      delete slide.content;
    }
  }
  if (Array.isArray(slide.bullets) && slide.bullets.length > 6) {
    slide._splitNeeded = true;
    slide._bulletChunks = splitLongBullets(slide.bullets, 6);
  }
  if ((!slide.title || slide.title.trim() === '') && Array.isArray(slide.bullets) && slide.bullets.length > 0) {
    const first = slide.bullets[0];
    if (first.length < 50) {
      slide.title = shortenTitle(first, 6);
      slide.bullets = slide.bullets.slice(1);
    }
  }
  if (slide.subtitle && typeof slide.subtitle === 'string') {
    slide.subtitle = slide.subtitle.trim();
  }
  return slide;
}

// ============================================================
// 4. UTILITIES & THEMES (GÜNCELLENDİ)
// ============================================================

// AYAR 7: Fonts Upgrade (Poppins / Inter)
const THEMES: Record<string, ThemeConfig> = {
  modern: {
    colors: { background: 'FFFFFF', primary: '0D47A1', secondary: '1976D2', text: '424242', accent: 'E3F2FD' },
    fonts: { heading: 'Poppins', body: 'Inter' },
    isDark: false
  },
  minimal: {
    colors: { background: 'FAFAFA', primary: '212121', secondary: '9E9E9E', text: '616161', accent: 'F5F5F5' },
    fonts: { heading: 'Helvetica', body: 'Helvetica' },
    isDark: false
  },
  creative: {
    colors: { background: '263238', primary: 'FFC107', secondary: 'FF9800', text: 'CFD8DC', accent: '37474F' },
    fonts: { heading: 'Courier New', body: 'Arial' },
    isDark: true
  },
  dark: {
    // AYAR 9: Dark Tema Renkleri Güncellendi
    colors: { background: '121212', primary: 'BB86FC', secondary: 'AAAAAA', text: 'EAEAEA', accent: '333333' },
    fonts: { heading: 'Verdana', body: 'Verdana' },
    isDark: true
  },
};

function getBaseDir(): string {
  try {
    const anyFS = FileSystem as any;
    if (anyFS?.Paths?.cacheDirectory) return anyFS.Paths.cacheDirectory;
    if (anyFS?.cacheDirectory) return anyFS.cacheDirectory;
    if (anyFS?.documentDirectory) return anyFS.documentDirectory;
    return '';
  } catch (err) {
    return '';
  }
}

async function responseToDataUri(response: Response): Promise<string> {
  try {
    const blob = await response.blob();
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (e) {
    return '';
  }
}

async function fetchUnsplashImageBase64(keyword: string): Promise<string | null> {
  if (!UNSPLASH_ACCESS_KEY || UNSPLASH_ACCESS_KEY.includes('PUT_YOUR_KEY')) return null;
  const trySearch = async (q: string) => {
    try {
      const res = await fetch(`https://api.unsplash.com/photos/random?query=${encodeURIComponent(q)}&orientation=landscape&client_id=${UNSPLASH_ACCESS_KEY}`);
      if (!res.ok) return null;
      const json = await res.json();
      // AYAR 10: Resim Kalitesi Artırıldı (full > regular > small)
      const url = json?.urls?.full || json?.urls?.regular || json?.urls?.small;
      if (!url) return null;
      const imgRes = await fetch(url);
      return await responseToDataUri(imgRes);
    } catch { return null; }
  };
  return (await trySearch(keyword)) || (await trySearch('business technology'));
}

// ============================================================
// 5. MAIN SERVICE (PresentationService)
// ============================================================

export const PresentationService = {
  async createAndSharePPTX(
    data: any,
    options: {
      themeId?: string;
      autoImages?: boolean;
      charts?: any[];
      wordText?: string;
      enableAnimations?: boolean;
      includeIcons?: boolean;
    } = {}
  ) {
    try {
      // --- SETUP ---
      const pptx = new PptxGenJS();
      pptx.author = 'AI Presentation App';
      pptx.layout = 'LAYOUT_16x9';

      const SHAPE_MAP: Record<string, any> = {
        rect: pptx.ShapeType.rect,
        roundRect: pptx.ShapeType.roundRect,
        ellipse: pptx.ShapeType.ellipse
      };

      const themeKey = options.themeId || data?.themeId || 'modern';
      
      // Use the existing theme without conversion to avoid type mismatch
      const theme = THEMES[themeKey] || THEMES.modern;

      // --- MASTERS ---
      pptx.defineSlideMaster({
        title: 'MASTER_COVER',
        background: { color: theme.colors.background },
        objects: [
          // Insert Pattern (Blob) first as background (V5 ENGINE)
          ...(buildBackgroundPattern(theme, pptx).map((p: any) => { const { type, ...rest } = p; return { [type]: rest }; }) as any[]),

          // Geometry Layers (V6 - Added)
          ...(buildGeometryLayers(theme).map((p: any) => { const { type, ...rest } = p; return { [type]: rest }; }) as any[]),

          { rect: { x: 0, y: 0, w: 0.4, h: '100%', fill: { color: theme.colors.primary } } },
          { rect: { x: 0, y: '92%', w: '100%', h: '8%', fill: { color: theme.colors.accent } } },
          
          // E1: Background Big Gradient Wave (FAKE GRADIENT)
          {
            rect: {
              x: 0, y: '60%', w: '100%', h: '40%',
              fill: { color: theme.colors.primary },
              line: { type: "none" }
            }
          },
          {
            rect: {
              x: 0, y: '60%', w: '100%', h: '40%',
              fill: { color: theme.colors.secondary, transparency: 0.5 },
              line: { type: "none" }
            }
          },
          // AYAR 6: Cover Slide Diagonal Overlay (Keynote Style)
          {
            rect: {
              x: '-20%', y: '40%', w: '150%', h: '100%',
              fill: { color: theme.colors.secondary, transparency: 0.35 },
              line: { type: 'none' },
              rotate: -12
            }
          }
        ],
      });

      pptx.defineSlideMaster({
        title: 'MASTER_CONTENT',
        background: { color: theme.colors.background },
        slideNumber: { x: 9.7, y: 6.8, color: theme.colors.secondary, fontSize: 11 },
        objects: [
          // Insert Pattern (Theme Based) first as background (V5 ENGINE)
          ...(buildBackgroundPattern(theme, pptx).map((p: any) => { const { type, ...rest } = p; return { [type]: rest }; }) as any[]),

          // Geometry Layers (V6 - Added)
          ...(buildGeometryLayers(theme).map((p: any) => { const { type, ...rest } = p; return { [type]: rest }; }) as any[]),

          // D1: Modern Accent Bar
          {
            rect: {
              x: 0, y: 0, w: 0.08, h: '100%',
              fill: { color: theme.colors.primary },
              line: { type: "none" }
            }
          },
          { rect: { x: 0.5, y: 1.2, w: 9, h: 0.05, fill: { color: theme.colors.secondary } } },
        ],
      });

      // --- WORD CONVERT ---
      if ((!data?.slides || data.slides.length === 0) && options.wordText) {
        data = { ...(data || {}), slides: convertPlainTextToSlides(options.wordText) };
      }

      // ===============================================================
      // SLIDE GENERATION LOOP
      // ===============================================================
      for (const slide of data.slides || []) {
        
        normalizeSlideStructure(slide);

        if (slide._splitNeeded && Array.isArray(slide._bulletChunks)) {
            slide._isMultiSlideContainer = true;
        }

        let slidesToProcess = slide._isMultiSlideContainer 
            ? slide._bulletChunks.map((chunk: any, i: number) => ({
                ...slide,
                bullets: chunk,
                title: i === 0 ? slide.title : (slide.title ? slide.title + " (Devam)" : "Devam"),
                _isChunk: true,
                chunkIndex: i
              }))
            : (slide._overflow 
                ? [
                    { ...slide, bullets: slide.bullets, _overflow: undefined },
                    { ...slide, title: `${slide.title} (devam)`, bullets: slide._overflow, image: undefined, _overflow: undefined }
                  ]
                : [slide]
              );

        for (const renderSlide of slidesToProcess) {
            // 1) Layout Seçimi ve NORMALİZASYON
            const rawLayout = DesignEngine.chooseLayoutForSlide(renderSlide, theme);
            const layout = normalizeLayoutDescriptor(rawLayout);

            if (layout?.image) {
              const placement = chooseBestImagePlacement(renderSlide, theme);
              Object.assign(layout, buildDynamicImageBox(layout, placement));
            }

            if (!layout) continue;

            const slideObj = pptx.addSlide({ 
                masterName: renderSlide.type === 'cover' ? 'MASTER_COVER' : 'MASTER_CONTENT' 
            });

            // AYAR 1: Performans İyileştirmesi (Parallel Fetch)
            // Görselleri layout oluşmadan önce çekelim
            let imageBase64: string | null = null;
            let image2Base64: string | null = null;

            if (options.autoImages && (renderSlide.type !== 'cover' || true)) {
               // Not: Cover slaytlar da görsel isteyebilir, mantığı genelledik
               const fetchPromises = [];
               
               if (renderSlide.imageBase64) {
                   fetchPromises.push(Promise.resolve(renderSlide.imageBase64));
               } else if (renderSlide.imageKeyword) {
                   fetchPromises.push(fetchUnsplashImageBase64(renderSlide.imageKeyword));
               } else {
                   fetchPromises.push(Promise.resolve(null));
               }

               if (renderSlide.image2Base64) {
                   fetchPromises.push(Promise.resolve(renderSlide.image2Base64));
               } else if (renderSlide.image2Keyword) {
                   fetchPromises.push(fetchUnsplashImageBase64(renderSlide.image2Keyword));
               } else {
                   fetchPromises.push(Promise.resolve(null));
               }

               const results = await Promise.all(fetchPromises);
               imageBase64 = results[0];
               image2Base64 = results[1];
            }

            // --- COVER SLIDE ---
            if (renderSlide.type === 'cover') {
                if (layout.title) {
                    slideObj.addText(renderSlide.title || 'Untitled Presentation', {
                        ...layout.title,
                        x: Number(layout.title.x),
                        y: Number(layout.title.y),
                        w: Number(layout.title.w),
                        h: Number(layout.title.h),
                        fontFace: theme.fonts.heading,
                        color: theme.colors.primary,
                        bold: true,
                        shadow: { type: "outer", color: "000000", blur: 8, offset: 2, opacity: 0.25 }
                    });
                }
                if (renderSlide.subtitle && layout.subtitle) {
                    slideObj.addText(renderSlide.subtitle, {
                        ...layout.subtitle,
                        x: Number(layout.subtitle.x),
                        y: Number(layout.subtitle.y),
                        w: Number(layout.subtitle.w),
                        h: Number(layout.subtitle.h),
                        fontFace: theme.fonts.body,
                        color: theme.colors.secondary,
                    });
                }
                continue;
            }

            // --- CONTENT SLIDE ---
            
            // --- TITLE PLACEHOLDER ---
            let pendingTitle = null;
            if (layout.title) {
                pendingTitle = {
                    raw: renderSlide.title || "Title",
                    box: layout.title
                };
            }

            // 3) Resim Ekleme
            if (imageBase64 && layout.image) {
                // Sadece ilk chunk'ta veya tekil slaytta resim göster, devam slaytlarında gösterme
                if (!renderSlide._isChunk || renderSlide.chunkIndex === 0) {
                    const { width: imgWidth, height: imgHeight } = await new Promise<{width:number, height:number}>((resolve) => {
                        Image.getSize(imageBase64!, (w, h) => resolve({ width: w, height: h }), () => resolve({ width: 0, height: 0 }));
                    });

                    if (imgWidth > 0 && imgHeight > 0) {
                        const crop = autoCropImage(imgWidth, imgHeight, Number(layout.image.w), Number(layout.image.h));

                        // AYAR 5: Image Shadow Fallback (Outer)
                        const shadowOpts = { 
                            type: 'outer', 
                            blur: 6, 
                            offset: 2, 
                            color: '000000', 
                            opacity: theme.isDark ? 0.2 : 0.15 
                        };

                        // V6: Render Geometry Layers BEHIND image (Hero Effect)
                        buildGeometryLayers(theme).forEach((sh: any) => {
                          const mapped = (pptx.ShapeType as any)[sh.type] || pptx.ShapeType.rect;
                          slideObj.addShape(mapped, {
                            x: Number(sh.x),
                            y: Number(sh.y),
                            w: Number(sh.w),
                            h: Number(sh.h),
                            fill: sh.fill,
                            line: sh.line,
                            rotate: sh.rotate || 0
                          });
                        });

                        slideObj.addImage({
                            data: imageBase64,
                            x: Number(layout.image.x),
                            y: Number(layout.image.y),
                            w: Number(layout.image.w),
                            h: Number(layout.image.h),
                            sizing: { type: "cover", w: Number(layout.image.w), h: Number(layout.image.h) },
                            ...(crop ? { crop } : {}),
                            shadow: shadowOpts as any
                        });

                        // AI Mood Engine – Image tint & contrast layer
                        applyMoodOverlay(slideObj, layout, theme, pptx);

                        // Collage (2. Resim)
                        if (image2Base64 && layout.image) {
                            const { image2Box } = buildTwoImageCollage(layout.image, renderSlide.image2Position || 'bottom-right');
                            const { width: iw2, height: ih2 } = await new Promise<{width:number, height:number}>((resolve) => {
                                Image.getSize(image2Base64!, (w, h) => resolve({ width: w, height: h }), () => resolve({ width: 0, height: 0 }));
                            });

                            if (iw2 > 0 && ih2 > 0) {
                                const crop2 = autoCropImage(iw2, ih2, Number(image2Box.w), Number(image2Box.h));
                                slideObj.addShape(pptx.ShapeType.roundRect, {
                                    x: Number(image2Box.x) - 0.06,
                                    y: Number(image2Box.y) - 0.06,
                                    w: Number(image2Box.w) + 0.12,
                                    h: Number(image2Box.h) + 0.12,
                                    rectRadius: 0.1,
                                    fill: { color: "FFFFFF", transparency: 0.1 },
                                    line: { type: 'none' },
                                    shadow: shadowOpts as any
                                });
                                
                                slideObj.addImage({
                                    data: image2Base64,
                                    x: Number(image2Box.x),
                                    y: Number(image2Box.y),
                                    w: Number(image2Box.w),
                                    h: Number(image2Box.h),
                                    sizing: { type: "cover", w: Number(image2Box.w), h: Number(image2Box.h) },
                                    ...(crop ? { crop: crop2 } : {}),
                                });
                            }
                        }
                    }
                }
            }

            // --- FINAL TITLE RENDER ---
            if (pendingTitle) {
                const t = pendingTitle.raw;
                const box = pendingTitle.box;
                let finalColor = theme.colors.primary;
                let isOnImage = false;

                if (layout.image && imageBase64 && (!renderSlide._isChunk || renderSlide.chunkIndex === 0)) {
                    const tx = Number(box.x), ty = Number(box.y), tw = Number(box.w), th = Number(box.h);
                    const ix = Number(layout.image.x), iy = Number(layout.image.y), iw = Number(layout.image.w), ih = Number(layout.image.h);
                    const intersects = !(tx + tw < ix || tx > ix + iw || ty + th < iy || ty > iy + ih);
                    if (intersects) {
                        isOnImage = true;
                        finalColor = "FFFFFF"; 
                    }
                }

                const titleObj = smartFitText(t, box, theme.fonts.heading, finalColor, true);

                slideObj.addShape(pptx.ShapeType.rect, {
                  x: Number(box.x),
                  y: Number(box.y) + Number(box.h) - 0.1,
                  w: Number(box.w),
                  h: 0.03,
                  fill: { color: theme.colors.primary },
                  line: { type: 'none' }
                });

                slideObj.addText(titleObj.text, titleObj.options);
            }

            // 4) Bullets Ekleme
            if (renderSlide.bullets && layout.bullets) {
                const bulletItems = smartFitBullets(
                    renderSlide.bullets,
                    layout.bullets,
                    theme.fonts.body,
                    theme.colors.text
                );

                // AYAR 4: Bullet Centering Logic
                const fontSize = bulletItems.length > 0 ? bulletItems[0].options.fontSize || 18 : 18;
                // Approx height calculation: count * (fontSize converted to inches * line spacing factor)
                const approxLineHeight = (fontSize / 100) * 1.5; // rough conversion
                const totalContentHeight = bulletItems.length * approxLineHeight;
                const boxHeight = Number(layout.bullets.h);
                
                // Calculate offset to center vertically if content is smaller than box
                let yOffset = 0;
                if (totalContentHeight < boxHeight) {
                    yOffset = (boxHeight - totalContentHeight) / 2;
                }

                slideObj.addShape(pptx.ShapeType.roundRect, {
                    x: Number(layout.bullets.x) - 0.1,
                    y: Number(layout.bullets.y) - 0.1,
                    w: Number(layout.bullets.w) + 0.2,
                    h: Number(layout.bullets.h) + 0.2,
                    fill: { color: theme.colors.accent, transparency: 0.15 },
                    line: { type: "none" },
                    rectRadius: 0.2,
                });

                slideObj.addText(bulletItems, {
                    ...layout.bullets,
                    x: Number(layout.bullets.x),
                    y: Number(layout.bullets.y) + yOffset, // Apply centering offset
                    w: Number(layout.bullets.w),
                    h: Number(layout.bullets.h)
                });
            }

            // 5) Düz İçerik
            else if (renderSlide.content && layout.content) {
                slideObj.addText(renderSlide.content, {
                    ...layout.content,
                    x: Number(layout.content.x),
                    y: Number(layout.content.y),
                    w: Number(layout.content.w),
                    h: Number(layout.content.h),
                    fontFace: theme.fonts.body,
                    fontSize: 20,
                    color: theme.colors.text,
                    valign: 'top',
                    align: 'left',
                });
            }

            // 6) Şekiller
            if (layout.shapes && Array.isArray(layout.shapes)) {
                for (const sh of layout.shapes) {
                    const shapeDef = buildPremiumShape(sh, theme);
                    const shapeType = SHAPE_MAP[shapeDef.type] || pptx.ShapeType.rect;

                    slideObj.addShape(shapeType, {
                        x: Number(sh.x),
                        y: Number(sh.y),
                        w: Number(sh.w),
                        h: Number(sh.h),
                        fill: shapeDef.fill as any,
                        line: shapeDef.line as any,
                        rotate: sh.rotation ?? 0
                    });
                }
            }
        } // End of rendered slides loop
      } // End of main slides loop

      // --- CHARTS ---
      if (options.charts && Array.isArray(options.charts)) {
        for (const chart of options.charts) {
          const s = pptx.addSlide({ masterName: "MASTER_CONTENT" });
          s.addText(chart.title || "Chart", { x: 0.5, y: 0.45, fontSize: 26, bold: true, color: theme.colors.primary });
          s.addChart(chart.type || "bar", chart.data, { x: 0.5, y: 1.5, w: 9, h: 4.5 });
        }
      }

      // --- SAVE FILE ---
      const base64 = (await (pptx as any).write({ outputType: "base64" })) as string;
      
      // AYAR 8: File Name Optimization (NFD)
      const safeTitle = ((data && data.title) || "sunum")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]/gi, "_")
        .toLowerCase();

      const baseDir = getBaseDir();

      // Android SAF Fallback
      if (!baseDir && Platform.OS === "android") {
         throw new Error("Kayıt dizini bulunamadı (SAF gereksinimi).");
      }

      const fileUri = `${baseDir}${safeTitle}.pptx`;
      await FileSystem.writeAsStringAsync(fileUri, base64, { encoding: "base64" });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
      } else {
        Alert.alert("Bilgi", `Dosya kaydedildi: ${fileUri}`);
      }

      return { success: true, path: fileUri };

    } catch (error: any) {
      console.error("Sunum Hatası:", error);
      Alert.alert("Hata", error?.message || "Sunum oluşturulamadı");
      throw error;
    }
  },

  DEFAULT_THEMES: THEMES,
};

// ============================================================
// 6. TEXT PARSER HELPER
// ============================================================

function convertPlainTextToSlides(text: string) {
  const paragraphs = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const slides: any[] = [];

  paragraphs.forEach((p) => {
    const lines = p.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length === 1 && lines[0].length < 60) {
      slides.push({ type: "content", title: lines[0], bullets: [] });
      return;
    }
    const bullets = p.split(/[\.\n]+/).map((s) => s.trim()).filter((v) => v && v.length > 1);
    for (let i = 0; i < bullets.length; i += 6) {
      const chunk = bullets.slice(i, i + 6);
      slides.push({ type: "content", title: lines[0]?.length < 50 ? lines[0] : "", bullets: chunk });
    }
  });

  if (slides.length === 0) slides.push({ type: "content", title: "Özet", content: text });
  return slides;
}

export default PresentationService;

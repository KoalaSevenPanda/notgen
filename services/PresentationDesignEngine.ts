// PresentationDesignEngine.ts
// Premium layout engine – Slidesgo style (optimized, TS-friendly)
// Replace the existing file completely with this content.

// ---------------------------
// Types
// ---------------------------

export type Box = {
  x: number | string; // inches or percent string like "80%"
  y: number | string;
  w: number | string;
  h: number | string;
  fontSize?: number;
  color?: string;
  fontFace?: string;
  bold?: boolean;
  align?: "left" | "center" | "right";
  valign?: "top" | "middle" | "bottom";
};

export type ShapeBox = {
  x: number | string;
  y: number | string;
  w: number | string;
  h: number | string;
  color?: string;
  opacity?: number;
  rotation?: number;
  type?: "rect" | "circle" | "blob" | "bar" | "gradient_panel";
};

export type LayoutDescriptor = {
  type: string;

  // PresentationService expects these (may be undefined)
  title?: Box;
  subtitle?: Box;

  image?: Box;
  image2?: Box; // Added for collage support (secondary image)

  bullets?: Box;
  content?: Box;

  shapes?: ShapeBox[];
  notes?: string;
};

// Local ThemeConfig to avoid circular import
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
};

// --- Premium Shape & Visual Engine -----------------------------------------

// Slidesgo tarzı organik blob üretici
export function generateBlobPath(w: number, h: number, seed = 0.5) {
  const c1 = 0.4 + seed * 0.2;
  const c2 = 0.6 + seed * 0.2;
  return `
    M ${0.5 * w},0
    C ${c2 * w},0  ${w},${c1 * h}  ${w},${0.5 * h}
    C ${w},${c2 * h}  ${c2 * w},${h}  ${0.5 * w},${h}
    C ${c1 * w},${h}  0,${c2 * h}  0,${0.5 * h}
    C 0,${c1 * h}  ${c1 * w},0  ${0.5 * w},0
  `;
}

// Premium shape types mapping - Safe Fallback Version
export function buildPremiumShape(sh: any, theme: ThemeConfig) { 
  const color = sh.color || theme.colors.accent;

  // pptxgenjs FREEFORM desteklemez -> fallback RECT
  if (sh.type === "freeform") {
    return {
      type: "rect",
      fill: { type: "solid", color },
      line: { type: "none" }
    };
  }

  // Gradient fallback (pptxgenjs sadece solid destekler)
  if (sh.gradient) {
    return {
      type: sh.shape || "rect",
      fill: { type: "solid", color: sh.gradient[0] || color },
      line: { type: "none" }
    };
  }

  // Opacity destekli shape
  if (sh.opacity !== undefined) {
    const transparency = 1 - sh.opacity;
    return {
      type: sh.shape || "rect",
      fill: { type: "solid", color, transparency },
      line: { type: "none" }
    };
  }

  // Default rectangle
  return {
    type: sh.shape || "rect",
    fill: { type: "solid", color },
    line: { type: "none" }
  };
}

// ================= Advanced Collage + Contrast + Typography Helpers ================

/**
 * Hex -> luminance (0..1)
 * used for contrast decisions
 */
export function hexToLuminance(hex: string) {
  if (!hex) return 0;
  const h = hex.replace('#', '');
  const bigint = parseInt(h.length === 3 ? h.split('').map(c=>c+c).join('') : h, 16);
  const r = ((bigint >> 16) & 255) / 255;
  const g = ((bigint >> 8) & 255) / 255;
  const b = (bigint & 255) / 255;
  const srgb = [r,g,b].map((c) => (c <= 0.03928 ? c/12.92 : Math.pow((c+0.055)/1.055, 2.4)));
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

/**
 * Decide whether white or black text is more readable over a background color
 */
export function bestTextColorOver(hexBg: string) {
  const lum = hexToLuminance(hexBg || '#000000');
  // WCAG-ish threshold
  return lum > 0.5 ? '#000000' : '#FFFFFF';
}

/**
 * Return rgba string for a hex + opacity (0..1)
 */
export function hexToRgbaString(hex: string, opacity = 0.5) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map(c=>c+c).join('') : h;
  const bigint = parseInt(full, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

/**
 * Typography scale helper
 * - 'cover' | 'title' | 'large' | 'normal' | 'small'
 */
export function typographySize(kind: 'cover'|'title'|'large'|'normal'|'small') {
  switch(kind) {
    case 'cover': return 44;
    case 'title': return 32;
    case 'large': return 24;
    case 'normal': return 18;
    default: return 14;
  }
}

/**
 * Collage descriptor builder: given primary image box and a 'second image' preference,
 * return an object describing where to place a small overlay image and an overlay panel.
 * - image2Position: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'
 */
export function buildTwoImageCollage(primaryBox: any, image2Position: 'bottom-right'|'bottom-left'|'top-right'|'top-left' = 'bottom-right') {
  const inset = 0.06; // inches gap
  const smallW = (Number(primaryBox.w) * 0.32); // small card ~32% of primary width
  const smallH = smallW * 0.6;
  let x = Number(primaryBox.x) + Number(primaryBox.w) - smallW - inset;
  let y = Number(primaryBox.y) + Number(primaryBox.h) - smallH - inset;
  if (image2Position === 'bottom-left') x = Number(primaryBox.x) + inset;
  if (image2Position === 'top-right') y = Number(primaryBox.y) + inset;
  if (image2Position === 'top-left') { x = Number(primaryBox.x) + inset; y = Number(primaryBox.y) + inset; }
  return { image2Box: { x, y, w: Number(smallW.toFixed(3)), h: Number(smallH.toFixed(3)) }, overlayBox: { x: primaryBox.x, y: primaryBox.y, w: primaryBox.w, h: primaryBox.h } };
}

/**
 * Simple color extractor fallback: sample theme.primary and fallback to accent.
 * (If you want true image color detection you'd run a small image decode; here we keep safe fallback.)
 */
export function pickAccentFromThemeOrImage(theme: any, imageAvgHex?: string) {
  if (imageAvgHex) return imageAvgHex;
  if (theme && theme.colors && theme.colors.primary) return `#${theme.colors.primary.replace('#','')}`;
  return `#${(theme && theme.colors && theme.colors.accent) || 'CCCCCC'}`;
}

// ---------------------------
// Helpers (pure, deterministic)
// ---------------------------

function isPercent(v: number | string | undefined) {
  return typeof v === "string" && v.trim().endsWith("%");
}

// Simple utility: normalize string percent/number into value kept as-is
// PresentationService will convert using fixBoxCoords; we keep human-friendly values here.
const percent = (n: number) => `${n}%`;

// Heuristics
function hasImageHint(slide: any) {
  return !!(slide.imageBase64 || slide.imageKeyword);
}
function hasBullets(slide: any) {
  return Array.isArray(slide.bullets) && slide.bullets.length > 0;
}
function textLen(slide: any) {
  return ((slide.content || "") + " " + (slide.title || "")).trim().length;
}

// ---------------------------
// Core layout chooser
// ---------------------------

const DesignEngine = {
  /**
   * Choose a layout descriptor for a single slide based on its content.
   * The returned descriptor uses friendly coordinates (numbers or percent strings).
   */
  chooseLayoutForSlide(slide: any, theme: ThemeConfig): LayoutDescriptor {
    const image = hasImageHint(slide);
    const bullets = hasBullets(slide);
    const len = textLen(slide);

    // --------------- PREMIUM LAYOUTS (explicit presets) ---------------
    const premiumLayouts: Record<string, LayoutDescriptor> = {
      // Premium 1: Hero + Collage (large headline, collage of two images/asymmetry)
      premium_hero_collage: {
        type: 'premium_hero_collage',
        title: { x: 0.6, y: 0.5, w: '65%', h: 0.9, fontSize: 36, align: 'left' },
        image: { x: '66%', y: 0.5, w: '33%', h: 2.4 }, // right-side tall image
        // secondary image placed as a small card overlapping lower-right
        shapes: [
          { type: 'rect', x: '66%', y: 3.0, w: '18%', h: 1.2, color: theme.colors.accent, opacity: 0.18 },
          { type: 'blob', x: '84%', y: 3.0, w: '15%', h: 1.2, color: theme.colors.primary, opacity: 0.12 }
        ],
        content: { x: 0.6, y: 1.6, w: '60%', h: 3.0, fontSize: 18, align: 'left' },
        notes: 'Hero + collage: headline left, large image right, decorative cards'
      },

      // Premium 2: Statistics / KPI Panel (left stat cards + right visual)
      premium_stats_panel: {
        type: 'premium_stats_panel',
        title: { x: 0.6, y: 0.4, w: '40%', h: 0.7, fontSize: 28, align: 'left' },
        // left column: three stacked stat boxes
        content: { x: 0.6, y: 1.2, w: '45%', h: 3.6, fontSize: 16 },
        // right column: chart / image
        image: { x: '52%', y: 1.2, w: '46%', h: 3.6 },
        shapes: [
          { type: 'rect', x: 0.56, y: 1.16, w: 4.3, h: 1.12, color: theme.colors.primary, opacity: 0.06 },
          { type: 'rect', x: 0.56, y: 2.32, w: 4.3, h: 1.12, color: theme.colors.primary, opacity: 0.04 },
          { type: 'rect', x: 0.56, y: 3.48, w: 4.3, h: 1.12, color: theme.colors.primary, opacity: 0.02 }
        ],
        notes: 'Stats panel: stacked KPI cards left, visual/chart right'
      },

      // Premium 3: Three column content (icon + short text each)
      premium_three_column: {
        type: 'premium_three_column',
        title: { x: 0.6, y: 0.4, w: '85%', h: 0.6, fontSize: 28, align: 'center' },
        // three equal columns
        bullets: { x: 0.6, y: 1.2, w: '29%', h: 3.8, fontSize: 16 },
        content: { x: '35%', y: 1.2, w: '29%', h: 3.8, fontSize: 16 },
        // third column re-uses content box area (consume different key names but DesignEngine consumer will map)
        shapes: [
          { type: 'bar', x: 0.6, y: 1.06, w: '85%', h: 0.06, color: theme.colors.secondary, opacity: 0.12 }
        ],
        notes: 'Three-column snapshot: use for features, causes, quick facts'
      }
    };

    // If user explicitly requested a premium preset layout in slide metadata, honor it
    if (slide.presetLayout && typeof slide.presetLayout === 'string' && premiumLayouts[slide.presetLayout]) {
      return premiumLayouts[slide.presetLayout];
    }

    // --------------- fallthrough: keep existing heuristic logic ---------------

    // 1) COVER
    if (slide.type === "cover") {
      return {
        type: "cover",
        title: { x: 1.0, y: 1.8, w: "78%", h: 2.0, fontSize: 44, align: "left" },
        subtitle: { x: 1.0, y: 3.9, w: "78%", h: 1.0, fontSize: 22, align: "left" },
        shapes: [
          { type: "bar", x: 0, y: 0, w: 0.9, h: 7.2, color: theme.colors.primary, opacity: 1 },
          { type: "blob", x: "68%", y: 1.3, w: "32%", h: "32%", color: theme.colors.accent, opacity: 0.16 }
        ]
      };
    }

    // 2) HERO IMAGE (tam genişlik görsel)
    if (image && !bullets && len < 220) {
      return {
        type: "hero",
        title: { x: 0.8, y: 0.5, w: "85%", h: 0.9, fontSize: 34, align: "left" },
        image: { x: 0.5, y: 1.2, w: 9.0, h: 4.7 },
        content: { x: 0.8, y: 5.95, w: "85%", h: 0.9, fontSize: 18, align: "left" },
        shapes: [{ type: "bar", x: 0.6, y: 5.7, w: 8.8, h: 0.12, color: theme.colors.primary, opacity: 0.12 }]
      };
    }

    // 3) Image Left + Text Right (balanced)
    if (image && bullets && slide.bullets.length <= 6) {
      return {
        type: "image_left_text_right",
        title: { x: 0.7, y: 0.45, w: "90%", h: 0.8, fontSize: 28, align: "left" },
        image: { x: 0.6, y: 1.5, w: 4.2, h: 3.9 },
        bullets: { x: 5.1, y: 1.5, w: 4.3, h: 4.0, fontSize: 18 },
        shapes: [{ type: "bar", x: 4.85, y: 1.4, w: 0.12, h: 4.1, color: theme.colors.secondary, opacity: 0.16 }]
      };
    }

    // 4) Image Right + Text Left (long text + image accent)
    if (image && !bullets && len >= 200) {
      return {
        type: "image_right_text_left",
        title: { x: 0.6, y: 0.45, w: "90%", h: 0.8, fontSize: 30, align: "left" },
        content: { x: 0.6, y: 1.45, w: 4.8, h: 4.2, fontSize: 20 },
        image: { x: 6.0, y: 1.45, w: 3.6, h: 4.2 },
        shapes: [{ type: "bar", x: 5.4, y: 1.35, w: 0.12, h: 4.6, color: theme.colors.accent, opacity: 0.12 }]
      };
    }

    // 5) Quote slide
    if (!image && !bullets && len > 140) {
      return {
        type: "quote",
        title: { x: 0.6, y: 0.4, w: "85%", h: 0.8, fontSize: 28, align: "center" },
        content: { x: 1.2, y: 1.6, w: 7.6, h: 3.8, fontSize: 24, align: "center" },
        shapes: [{ type: "circle", x: 0.5, y: 1.2, w: 2.4, h: 2.4, color: theme.colors.accent, opacity: 0.12 }]
      };
    }

    // 6) Two column for long bullet lists
    if (bullets && slide.bullets.length > 6) {
      return {
        type: "two_columns",
        title: { x: 0.6, y: 0.45, w: "85%", h: 0.8, fontSize: 30, align: "left" },
        bullets: { x: 0.6, y: 1.5, w: 4.0, h: 4.2, fontSize: 16 },
        content: { x: 5.0, y: 1.5, w: 4.0, h: 4.2, fontSize: 16 },
        shapes: [{ type: "bar", x: 4.6, y: 1.4, w: 0.12, h: 4.5, color: theme.colors.secondary, opacity: 0.12 }]
      };
    }

    // 7) Default fallback layout
    return {
      type: "default",
      title: { x: 0.6, y: 0.45, w: "85%", h: 0.8, fontSize: 28, align: "left" },
      bullets: { x: 0.6, y: 1.5, w: "85%", h: 4.2, fontSize: 18 },
      content: { x: 0.6, y: 1.5, w: "85%", h: 4.2, fontSize: 18 },
      shapes: [],
      notes: "Default fallback"
    };
  },

  /**
   * Suggest a crop based on intrinsic image size (if available).
   * Returns an object with focal point and mode.
   */
  suggestCropForImage(width?: number, height?: number) {
    if (!width || !height) return { mode: "cover", focalX: 0.5, focalY: 0.5 };
    const ratio = width / height;
    if (ratio < 0.8) return { mode: "cover", focalX: 0.5, focalY: 0.25 }; // portrait -> focus upper
    if (ratio > 1.6) return { mode: "cover", focalX: 0.5, focalY: 0.5 }; // wide -> center
    return { mode: "cover", focalX: 0.5, focalY: 0.45 };
  },

  /**
   * Convert shape descriptors to normalized shape objects used by PresentationService.
   */
  generateDecorativeShapes(shapes?: ShapeBox[]) {
    if (!Array.isArray(shapes)) return [];
    return shapes.map((s) => ({
      ...s,
      opacity: typeof s.opacity === "number" ? s.opacity : 0.15,
      rotation: typeof s.rotation === "number" ? s.rotation : 0,
    }));
  }
};

export default DesignEngine;
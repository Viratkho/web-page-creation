import type { CSSProperties } from 'react';
import {
  BackgroundConfig,
  BackgroundLayer,
  PatternId,
  TextureId,
} from '../types/project';
import { hexToRgba } from '../utils/color';

export const SOLID_COLOR_GROUPS: {
  group: string;
  colors: { name: string; hex: string }[];
}[] = [
  {
    group: 'White & Pearl',
    colors: [
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Pearl White', hex: '#FAFAFA' },
      { name: 'Warm Ivory', hex: '#FAF7F2' },
      { name: 'Alabaster', hex: '#F4F4F5' },
    ],
  },
  {
    group: 'Black & Carbon',
    colors: [
      { name: 'Midnight Black', hex: '#09090B' },
      { name: 'Carbon Black', hex: '#111114' },
      { name: 'Obsidian', hex: '#18181B' },
      { name: 'Charcoal', hex: '#27272A' },
    ],
  },
  {
    group: 'Grey & Neutral',
    colors: [
      { name: 'Stone Grey', hex: '#E4E4E7' },
      { name: 'Slate Mist', hex: '#CBD5E1' },
      { name: 'Warm Sand', hex: '#E7E0D6' },
      { name: 'Muted Taupe', hex: '#A8A29E' },
    ],
  },
  {
    group: 'Pastel',
    colors: [
      { name: 'Soft Lavender', hex: '#EDE9FE' },
      { name: 'Blush Rose', hex: '#FCE7F3' },
      { name: 'Mint Dew', hex: '#DCFCE7' },
      { name: 'Sky Mist', hex: '#E0F2FE' },
    ],
  },
  {
    group: 'Vibrant',
    colors: [
      { name: 'Electric Violet', hex: '#7C3AED' },
      { name: 'Cobalt Blue', hex: '#2563EB' },
      { name: 'Emerald', hex: '#059669' },
      { name: 'Coral Red', hex: '#DC2626' },
    ],
  },
  {
    group: 'Professional & Dark',
    colors: [
      { name: 'Deep Navy', hex: '#0F172A' },
      { name: 'Forest Pine', hex: '#143326' },
      { name: 'Burgundy Wine', hex: '#4C0519' },
      { name: 'Espresso', hex: '#271A14' },
    ],
  },
];

export interface GradientPreset {
  id: string;
  category:
    | 'Two-color'
    | 'Three-color'
    | 'Multi-color'
    | 'Transparent'
    | 'Pastel'
    | 'Neon'
    | 'Metallic'
    | 'Soft'
    | 'Dark';
  name: string;
  gradientType: 'linear' | 'radial' | 'conic';
  angle: number;
  stops: { color: string; opacity: number; position: number }[];
}

export const GRADIENT_PRESETS: GradientPreset[] = [
  {
    id: 'grad-two-violet',
    category: 'Two-color',
    name: 'Violet Slate',
    gradientType: 'linear',
    angle: 135,
    stops: [
      { color: '#111114', opacity: 1, position: 0 },
      { color: '#4C1D95', opacity: 1, position: 100 },
    ],
  },
  {
    id: 'grad-three-dawn',
    category: 'Three-color',
    name: 'Studio Dawn',
    gradientType: 'linear',
    angle: 120,
    stops: [
      { color: '#FAFAFA', opacity: 1, position: 0 },
      { color: '#EDE9FE', opacity: 1, position: 50 },
      { color: '#E0F2FE', opacity: 1, position: 100 },
    ],
  },
  {
    id: 'grad-multi-prism',
    category: 'Multi-color',
    name: 'Spectrum Wash',
    gradientType: 'linear',
    angle: 135,
    stops: [
      { color: '#312E81', opacity: 1, position: 0 },
      { color: '#7C3AED', opacity: 1, position: 38 },
      { color: '#EC4899', opacity: 1, position: 72 },
      { color: '#F59E0B', opacity: 1, position: 100 },
    ],
  },
  {
    id: 'grad-transparent-fade',
    category: 'Transparent',
    name: 'Scrim Fade',
    gradientType: 'linear',
    angle: 180,
    stops: [
      { color: '#09090B', opacity: 0.78, position: 0 },
      { color: '#09090B', opacity: 0, position: 100 },
    ],
  },
  {
    id: 'grad-pastel-silk',
    category: 'Pastel',
    name: 'Rose Mist',
    gradientType: 'linear',
    angle: 135,
    stops: [
      { color: '#FFF1F2', opacity: 1, position: 0 },
      { color: '#F5F3FF', opacity: 1, position: 100 },
    ],
  },
  {
    id: 'grad-neon-pulse',
    category: 'Neon',
    name: 'Electric Pulse',
    gradientType: 'linear',
    angle: 135,
    stops: [
      { color: '#7C3AED', opacity: 1, position: 0 },
      { color: '#06B6D4', opacity: 1, position: 100 },
    ],
  },
  {
    id: 'grad-metallic-steel',
    category: 'Metallic',
    name: 'Brushed Titanium',
    gradientType: 'linear',
    angle: 145,
    stops: [
      { color: '#27272A', opacity: 1, position: 0 },
      { color: '#71717A', opacity: 1, position: 48 },
      { color: '#18181B', opacity: 1, position: 100 },
    ],
  },
  {
    id: 'grad-soft-linen',
    category: 'Soft',
    name: 'Warm Linen',
    gradientType: 'radial',
    angle: 0,
    stops: [
      { color: '#FFFFFF', opacity: 1, position: 0 },
      { color: '#F3EFE6', opacity: 1, position: 100 },
    ],
  },
  {
    id: 'grad-dark-carbon',
    category: 'Dark',
    name: 'Midnight Carbon',
    gradientType: 'radial',
    angle: 0,
    stops: [
      { color: '#1E1B4B', opacity: 1, position: 0 },
      { color: '#09090B', opacity: 1, position: 85 },
    ],
  },
  {
    id: 'grad-conic-atelier',
    category: 'Multi-color',
    name: 'Conic Atelier',
    gradientType: 'conic',
    angle: 45,
    stops: [
      { color: '#18181B', opacity: 1, position: 0 },
      { color: '#6D28D9', opacity: 1, position: 35 },
      { color: '#0F172A', opacity: 1, position: 70 },
      { color: '#18181B', opacity: 1, position: 100 },
    ],
  },
];

export const PATTERN_CATALOG: { id: PatternId; name: string }[] = [
  { id: 'dots', name: 'Dots' },
  { id: 'grid', name: 'Grid' },
  { id: 'diagonal-lines', name: 'Diagonal Lines' },
  { id: 'horizontal-lines', name: 'Horizontal Lines' },
  { id: 'vertical-lines', name: 'Vertical Lines' },
  { id: 'waves', name: 'Waves' },
  { id: 'zigzag', name: 'Zigzag' },
  { id: 'circles', name: 'Circles' },
  { id: 'hexagons', name: 'Hexagons' },
  { id: 'triangles', name: 'Triangles' },
  { id: 'checkerboard', name: 'Checkerboard' },
  { id: 'concentric-circles', name: 'Concentric Circles' },
  { id: 'geometric', name: 'Geometric' },
  { id: 'abstract', name: 'Abstract' },
  { id: 'organic', name: 'Organic' },
];

export const TEXTURE_CATALOG: { id: TextureId; name: string; description: string }[] = [
  { id: 'paper', name: 'Paper', description: 'Fine matte archival paper fiber' },
  { id: 'grain', name: 'Film Grain', description: 'Subtle tactile photographic grain' },
  { id: 'noise', name: 'Fine Noise', description: 'Crisp micro-speckle surface noise' },
  { id: 'fabric', name: 'Woven Fabric', description: 'Cross-hatched linen weave' },
  { id: 'marble', name: 'Marble', description: 'Organic veined mineral surface' },
  { id: 'concrete', name: 'Concrete', description: 'Architectural poured plaster' },
  { id: 'sand', name: 'Fine Sand', description: 'Warm mineral dune texture' },
  { id: 'abstract-texture', name: 'Abstract Relief', description: 'Layered organic contour grain' },
];

function svgDataUrl(svg: string): string {
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}")`;
}

export function buildPatternSvgUrl(layer: BackgroundLayer): {
  image: string;
  size: string;
} {
  const patternId = layer.patternId ?? 'dots';
  const color = layer.patternColor ?? '#7C3AED';
  const size = Math.max(8, layer.patternSize ?? 24);
  const spacing = Math.max(0, layer.patternSpacing ?? 0);
  const tile = size + spacing;
  const stroke = hexToRgba(color, clamp01(layer.opacity));
  const rotation = layer.patternRotation ?? 0;
  const rotAttr = rotation !== 0 ? ` transform="rotate(${rotation} ${tile / 2} ${tile / 2})"` : '';

  let inner = '';
  switch (patternId) {
    case 'dots':
      inner = `<circle cx="${tile / 2}" cy="${tile / 2}" r="${Math.max(1.2, size * 0.12)}" fill="${stroke}" />`;
      break;
    case 'grid':
      inner = `<path d="M ${tile} 0 L 0 0 0 ${tile}" fill="none" stroke="${stroke}" stroke-width="1" />`;
      break;
    case 'diagonal-lines':
      inner = `<path d="M-2,${tile + 2} l${tile + 4},-${tile + 4} M-2,2 l4,-4 M${tile - 2},${tile + 2} l4,-4" stroke="${stroke}" stroke-width="1.2" fill="none" />`;
      break;
    case 'horizontal-lines':
      inner = `<line x1="0" y1="${tile / 2}" x2="${tile}" y2="${tile / 2}" stroke="${stroke}" stroke-width="1.2" />`;
      break;
    case 'vertical-lines':
      inner = `<line x1="${tile / 2}" y1="0" x2="${tile / 2}" y2="${tile}" stroke="${stroke}" stroke-width="1.2" />`;
      break;
    case 'waves':
      inner = `<path d="M0 ${tile / 2} Q ${tile / 4} ${tile * 0.2}, ${tile / 2} ${tile / 2} T ${tile} ${tile / 2}" fill="none" stroke="${stroke}" stroke-width="1.4" />`;
      break;
    case 'zigzag':
      inner = `<polyline points="0,${tile * 0.75} ${tile / 2},${tile * 0.25} ${tile},${tile * 0.75}" fill="none" stroke="${stroke}" stroke-width="1.4" />`;
      break;
    case 'circles':
      inner = `<circle cx="${tile / 2}" cy="${tile / 2}" r="${size * 0.35}" fill="none" stroke="${stroke}" stroke-width="1.2" />`;
      break;
    case 'hexagons': {
      const h = tile;
      const w = tile;
      inner = `<polygon points="${w * 0.5},${h * 0.06} ${w * 0.93},${h * 0.28} ${w * 0.93},${h * 0.72} ${w * 0.5},${h * 0.94} ${w * 0.07},${h * 0.72} ${w * 0.07},${h * 0.28}" fill="none" stroke="${stroke}" stroke-width="1.2" />`;
      break;
    }
    case 'triangles':
      inner = `<polygon points="${tile / 2},${tile * 0.14} ${tile * 0.88},${tile * 0.86} ${tile * 0.12},${tile * 0.86}" fill="none" stroke="${stroke}" stroke-width="1.2" />`;
      break;
    case 'checkerboard': {
      const half = tile / 2;
      inner = `<rect x="0" y="0" width="${half}" height="${half}" fill="${stroke}" /><rect x="${half}" y="${half}" width="${half}" height="${half}" fill="${stroke}" />`;
      break;
    }
    case 'concentric-circles':
      inner = `<circle cx="${tile / 2}" cy="${tile / 2}" r="${size * 0.42}" fill="none" stroke="${stroke}" stroke-width="1" /><circle cx="${tile / 2}" cy="${tile / 2}" r="${size * 0.22}" fill="none" stroke="${stroke}" stroke-width="1" />`;
      break;
    case 'geometric':
      inner = `<rect x="${tile * 0.2}" y="${tile * 0.2}" width="${tile * 0.6}" height="${tile * 0.6}" fill="none" stroke="${stroke}" stroke-width="1" /><line x1="0" y1="0" x2="${tile}" y2="${tile}" stroke="${stroke}" stroke-width="0.8" />`;
      break;
    case 'abstract':
      inner = `<path d="M${tile * 0.15} ${tile * 0.8} C ${tile * 0.3} ${tile * 0.1}, ${tile * 0.7} ${tile * 0.9}, ${tile * 0.85} ${tile * 0.2}" fill="none" stroke="${stroke}" stroke-width="1.4" /><circle cx="${tile * 0.25}" cy="${tile * 0.25}" r="${Math.max(1.5, size * 0.07)}" fill="${stroke}" />`;
      break;
    case 'organic':
      inner = `<path d="M${tile * 0.25} ${tile * 0.5} C ${tile * 0.25} ${tile * 0.2}, ${tile * 0.75} ${tile * 0.2}, ${tile * 0.75} ${tile * 0.5} C ${tile * 0.75} ${tile * 0.8}, ${tile * 0.25} ${tile * 0.8}, ${tile * 0.25} ${tile * 0.5} Z" fill="none" stroke="${stroke}" stroke-width="1.1" />`;
      break;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${tile}" height="${tile}" viewBox="0 0 ${tile} ${tile}"><g${rotAttr}>${inner}</g></svg>`;
  return {
    image: svgDataUrl(svg),
    size: `${tile}px ${tile}px`,
  };
}

export function buildTextureSvgUrl(layer: BackgroundLayer): {
  image: string;
  size: string;
} {
  const textureId: TextureId = layer.textureId ?? 'paper';
  const intensity = clamp01(layer.textureIntensity ?? 0.35) * clamp01(layer.opacity);
  const scale = Math.max(40, layer.textureScale ?? 160);
  const tint = layer.textureTint ?? '#71717A';
  const stroke = hexToRgba(tint, intensity);

  let svg = '';
  switch (textureId) {
    case 'paper':
      svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${scale}" height="${scale}"><filter id="p"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#p)" opacity="${intensity.toFixed(2)}"/></svg>`;
      break;
    case 'grain':
      svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${scale}" height="${scale}"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="2" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#g)" opacity="${intensity.toFixed(2)}"/></svg>`;
      break;
    case 'noise':
      svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${scale}" height="${scale}"><filter id="n"><feTurbulence type="turbulence" baseFrequency="0.95" numOctaves="1" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#n)" opacity="${intensity.toFixed(2)}"/></svg>`;
      break;
    case 'fabric':
      svg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M0 4h16M0 12h16M4 0v16M12 0v16" stroke="${stroke}" stroke-width="0.9"/><path d="M0 0l16 16M16 0L0 16" stroke="${hexToRgba(tint, intensity * 0.4)}" stroke-width="0.5"/></svg>`;
      return { image: svgDataUrl(svg), size: `${Math.max(12, Math.round(scale / 8))}px ${Math.max(12, Math.round(scale / 8))}px` };
    case 'marble':
      svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${scale}" height="${scale}" viewBox="0 0 200 200"><path d="M0 40 Q 60 20, 110 75 T 200 60 M0 130 Q 80 170, 140 110 T 200 155 M40 0 Q 75 90, 30 200" fill="none" stroke="${stroke}" stroke-width="1.6"/><path d="M0 95 Q 90 80, 150 140 T 200 115" fill="none" stroke="${hexToRgba(tint, intensity * 0.5)}" stroke-width="0.9"/></svg>`;
      break;
    case 'concrete':
      svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${scale}" height="${scale}"><filter id="c"><feTurbulence type="fractalNoise" baseFrequency="0.22" numOctaves="4" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#c)" opacity="${intensity.toFixed(2)}"/></svg>`;
      break;
    case 'sand':
      svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${scale}" height="${scale}" viewBox="0 0 120 120"><circle cx="18" cy="24" r="1.1" fill="${stroke}"/><circle cx="52" cy="14" r="0.9" fill="${stroke}"/><circle cx="88" cy="36" r="1.2" fill="${stroke}"/><circle cx="34" cy="72" r="1" fill="${stroke}"/><circle cx="76" cy="84" r="1.3" fill="${stroke}"/><circle cx="104" cy="102" r="0.9" fill="${stroke}"/><path d="M0 48 Q 30 40 60 48 T 120 48 M0 96 Q 30 88 60 96 T 120 96" fill="none" stroke="${hexToRgba(tint, intensity * 0.45)}" stroke-width="1"/></svg>`;
      break;
    case 'abstract-texture':
      svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${scale}" height="${scale}" viewBox="0 0 160 160"><path d="M10 30 C 50 10, 110 60, 150 25 M10 90 C 60 120, 100 50, 150 95 M10 140 C 70 110, 110 155, 150 130" fill="none" stroke="${stroke}" stroke-width="1.3"/></svg>`;
      break;
  }

  return {
    image: svgDataUrl(svg),
    size: `${scale}px ${scale}px`,
  };
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, Number.isFinite(v) ? v : 1));
}

export function buildGradientCss(layer: BackgroundLayer): string {
  const stops = (layer.stops && layer.stops.length > 0
    ? layer.stops
    : [
        { id: '1', color: '#111114', opacity: 1, position: 0 },
        { id: '2', color: '#7C3AED', opacity: 1, position: 100 },
      ]
  )
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((s) => `${hexToRgba(s.color, clamp01(s.opacity * clamp01(layer.opacity)))} ${s.position}%`)
    .join(', ');

  const gType = layer.gradientType ?? 'linear';
  const pos = layer.gradientPosition ?? 'center';
  if (gType === 'radial') {
    return `radial-gradient(circle at ${pos}, ${stops})`;
  }
  if (gType === 'conic') {
    return `conic-gradient(from ${layer.angle ?? 0}deg at ${pos}, ${stops})`;
  }
  return `linear-gradient(${layer.angle ?? 135}deg, ${stops})`;
}

export interface CompiledBackground {
  style: CSSProperties;
  imageLayerStyle?: CSSProperties;
  overlayStyle?: CSSProperties;
}

/**
 * Compiles a multi-layer BackgroundConfig into CSS properties.
 * Topmost layers in array appear above lower layers (CSS background-image order is top-to-bottom).
 */
export function compileBackgroundToCss(bg?: BackgroundConfig): CompiledBackground {
  if (!bg || !bg.layers || bg.layers.length === 0) {
    return { style: {} };
  }

  const visibleLayers = bg.layers.filter((l) => l.visible);
  if (visibleLayers.length === 0) {
    return { style: {} };
  }

  // Layers array is bottom-to-top in studio UI (index 0 = base), CSS background-image expects top-to-bottom
  const topToBottom = [...visibleLayers].reverse();

  const images: string[] = [];
  const sizes: string[] = [];
  const positions: string[] = [];
  const repeats: string[] = [];
  const blendModes: string[] = [];
  let baseBackgroundColor: string | undefined;
  let imageLayerStyle: CSSProperties | undefined;
  let overlayStyle: CSSProperties | undefined;

  for (const layer of topToBottom) {
    if (layer.type === 'solid') {
      const col = hexToRgba(layer.color ?? '#FFFFFF', clamp01(layer.opacity));
      if (!baseBackgroundColor) {
        baseBackgroundColor = col;
      } else {
        images.push(`linear-gradient(${col}, ${col})`);
        sizes.push('100% 100%');
        positions.push('0 0');
        repeats.push('no-repeat');
        blendModes.push(layer.blendMode || 'normal');
      }
    } else if (layer.type === 'overlay') {
      const col = hexToRgba(layer.color ?? '#09090B', clamp01(layer.opacity));
      images.push(`linear-gradient(${col}, ${col})`);
      sizes.push('100% 100%');
      positions.push('0 0');
      repeats.push('no-repeat');
      blendModes.push(layer.blendMode || 'normal');
    } else if (layer.type === 'gradient') {
      images.push(buildGradientCss(layer));
      sizes.push('100% 100%');
      positions.push('0 0');
      repeats.push('no-repeat');
      blendModes.push(layer.blendMode || 'normal');
    } else if (layer.type === 'pattern') {
      const pat = buildPatternSvgUrl(layer);
      images.push(pat.image);
      sizes.push(pat.size);
      positions.push('0 0');
      repeats.push('repeat');
      blendModes.push(layer.blendMode || 'normal');
    } else if (layer.type === 'texture') {
      const tex = buildTextureSvgUrl(layer);
      images.push(tex.image);
      sizes.push(tex.size);
      positions.push('0 0');
      repeats.push('repeat');
      blendModes.push(layer.blendMode || 'normal');
    } else if (layer.type === 'image' && layer.imageSrc) {
      const hasFilters =
        (layer.imageBlur ?? 0) > 0 ||
        (layer.imageBrightness ?? 100) !== 100 ||
        (layer.imageContrast ?? 100) !== 100;
      if (hasFilters || (layer.overlayOpacity ?? 0) > 0) {
        imageLayerStyle = {
          backgroundImage: `url("${layer.imageSrc}")`,
          backgroundPosition: layer.imagePosition ?? 'center',
          backgroundSize: layer.imageSize ?? 'cover',
          backgroundRepeat: layer.imageRepeat ?? 'no-repeat',
          opacity: clamp01(layer.opacity),
          filter: [
            layer.imageBlur ? `blur(${layer.imageBlur}px)` : '',
            layer.imageBrightness !== undefined && layer.imageBrightness !== 100
              ? `brightness(${layer.imageBrightness}%)`
              : '',
            layer.imageContrast !== undefined && layer.imageContrast !== 100
              ? `contrast(${layer.imageContrast}%)`
              : '',
          ]
            .filter(Boolean)
            .join(' ') || undefined,
        };
        if ((layer.overlayOpacity ?? 0) > 0) {
          overlayStyle = {
            backgroundColor: hexToRgba(
              layer.overlayColor ?? '#09090B',
              clamp01(layer.overlayOpacity ?? 0.35)
            ),
          };
        }
      } else {
        images.push(`url("${layer.imageSrc}")`);
        sizes.push(layer.imageSize ?? 'cover');
        positions.push(layer.imagePosition ?? 'center');
        repeats.push(layer.imageRepeat ?? 'no-repeat');
        blendModes.push(layer.blendMode || 'normal');
      }
    }
  }

  const style: CSSProperties = {};
  if (baseBackgroundColor) style.backgroundColor = baseBackgroundColor;
  if (images.length > 0) {
    style.backgroundImage = images.join(', ');
    style.backgroundSize = sizes.join(', ');
    style.backgroundPosition = positions.join(', ');
    style.backgroundRepeat = repeats.join(', ');
    style.backgroundBlendMode = blendModes.join(', ');
  }

  return { style, imageLayerStyle, overlayStyle };
}

export function serializeBackgroundCssDeclarations(bg?: BackgroundConfig): string {
  const { style } = compileBackgroundToCss(bg);
  const rules: string[] = [];
  if (style.backgroundColor) rules.push(`background-color: ${style.backgroundColor};`);
  if (style.backgroundImage) rules.push(`background-image: ${style.backgroundImage};`);
  if (style.backgroundSize) rules.push(`background-size: ${style.backgroundSize};`);
  if (style.backgroundPosition) rules.push(`background-position: ${style.backgroundPosition};`);
  if (style.backgroundRepeat) rules.push(`background-repeat: ${style.backgroundRepeat};`);
  if (style.backgroundBlendMode) rules.push(`background-blend-mode: ${style.backgroundBlendMode};`);
  return rules.join(' ');
}

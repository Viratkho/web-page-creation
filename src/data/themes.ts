import { DesignPresetId, ThemeColors, ThemeTypography } from '../types/project';

export interface FontOption {
  id: string;
  label: string;
  stack: string;
  category: 'sans' | 'serif' | 'display' | 'mono';
  googleQuery?: string;
}

// Free, open-source / system-resilient font stacks
export const FONT_OPTIONS: FontOption[] = [
  {
    id: 'inter',
    label: 'Inter',
    stack: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    category: 'sans',
    googleQuery: 'Inter:wght@400;500;600;700',
  },
  {
    id: 'plus-jakarta',
    label: 'Plus Jakarta Sans',
    stack: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    category: 'sans',
    googleQuery: 'Plus+Jakarta+Sans:wght@400;500;600;700',
  },
  {
    id: 'dm-sans',
    label: 'DM Sans',
    stack: "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    category: 'sans',
    googleQuery: 'DM+Sans:wght@400;500;700',
  },
  {
    id: 'space-grotesk',
    label: 'Space Grotesk',
    stack: "'Space Grotesk', 'Segoe UI', Roboto, sans-serif",
    category: 'display',
    googleQuery: 'Space+Grotesk:wght@500;600;700',
  },
  {
    id: 'outfit',
    label: 'Outfit',
    stack: "'Outfit', 'Segoe UI', sans-serif",
    category: 'display',
    googleQuery: 'Outfit:wght@400;500;600;700',
  },
  {
    id: 'playfair',
    label: 'Playfair Display',
    stack: "'Playfair Display', Georgia, 'Times New Roman', serif",
    category: 'serif',
    googleQuery: 'Playfair+Display:wght@500;600;700',
  },
  {
    id: 'cormorant',
    label: 'Cormorant Garamond',
    stack: "'Cormorant Garamond', Georgia, serif",
    category: 'serif',
    googleQuery: 'Cormorant+Garamond:wght@500;600;700',
  },
  {
    id: 'lora',
    label: 'Lora',
    stack: "'Lora', Georgia, serif",
    category: 'serif',
    googleQuery: 'Lora:wght@400;500;600;700',
  },
  {
    id: 'merriweather',
    label: 'Merriweather',
    stack: "'Merriweather', Georgia, serif",
    category: 'serif',
    googleQuery: 'Merriweather:wght@400;700',
  },
  {
    id: 'jetbrains-mono',
    label: 'JetBrains Mono',
    stack: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
    category: 'mono',
    googleQuery: 'JetBrains+Mono:wght@400;500;600',
  },
  {
    id: 'system-sans',
    label: 'System UI Sans',
    stack: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    category: 'sans',
  },
  {
    id: 'georgia-serif',
    label: 'Classic Georgia',
    stack: "Georgia, Cambria, 'Times New Roman', Times, serif",
    category: 'serif',
  },
];

export interface DesignPreset {
  id: DesignPresetId;
  name: string;
  description: string;
  mode: 'light' | 'dark';
  colors: ThemeColors;
  typography: ThemeTypography;
}

export const DESIGN_PRESETS: DesignPreset[] = [
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'High whitespace, sharp monochrome contrast, quiet clarity.',
    mode: 'light',
    colors: {
      primary: '#111114',
      secondary: '#3F3F46',
      accent: '#7C3AED',
      background: '#FAFAFA',
      surface: '#FFFFFF',
      text: '#09090B',
      mutedText: '#52525B',
      border: '#E4E4E7',
    },
    typography: {
      headingFont: FONT_OPTIONS[0].stack,
      bodyFont: FONT_OPTIONS[0].stack,
      buttonFont: FONT_OPTIONS[0].stack,
      navFont: FONT_OPTIONS[0].stack,
      headingScale: 1,
      bodySize: 16,
    },
  },
  {
    id: 'modern',
    name: 'Modern',
    description: 'Clean geometric hierarchy with crisp electric violet highlights.',
    mode: 'light',
    colors: {
      primary: '#09090B',
      secondary: '#27272A',
      accent: '#6D28D9',
      background: '#F8FAFC',
      surface: '#FFFFFF',
      text: '#0F172A',
      mutedText: '#475569',
      border: '#E2E8F0',
    },
    typography: {
      headingFont: FONT_OPTIONS[3].stack,
      bodyFont: FONT_OPTIONS[1].stack,
      buttonFont: FONT_OPTIONS[1].stack,
      navFont: FONT_OPTIONS[1].stack,
      headingScale: 1.05,
      bodySize: 16,
    },
  },
  {
    id: 'corporate',
    name: 'Corporate',
    description: 'Structured navy and slate tones built for trust and clarity.',
    mode: 'light',
    colors: {
      primary: '#0F172A',
      secondary: '#1E3A8A',
      accent: '#2563EB',
      background: '#F8FAFC',
      surface: '#FFFFFF',
      text: '#0F172A',
      mutedText: '#475569',
      border: '#CBD5E1',
    },
    typography: {
      headingFont: FONT_OPTIONS[1].stack,
      bodyFont: FONT_OPTIONS[0].stack,
      buttonFont: FONT_OPTIONS[0].stack,
      navFont: FONT_OPTIONS[0].stack,
      headingScale: 1,
      bodySize: 16,
    },
  },
  {
    id: 'luxury',
    name: 'Luxury',
    description: 'Deep obsidian surfaces paired with warm champagne gold.',
    mode: 'dark',
    colors: {
      primary: '#D4AF37',
      secondary: '#A68A38',
      accent: '#E5C158',
      background: '#0B0B0D',
      surface: '#141418',
      text: '#F5F5F0',
      mutedText: '#A8A29E',
      border: '#27272A',
    },
    typography: {
      headingFont: FONT_OPTIONS[6].stack,
      bodyFont: FONT_OPTIONS[2].stack,
      buttonFont: FONT_OPTIONS[2].stack,
      navFont: FONT_OPTIONS[2].stack,
      headingScale: 1.15,
      bodySize: 16,
    },
  },
  {
    id: 'editorial',
    name: 'Editorial',
    description: 'Warm newsprint background with classic serif headlines.',
    mode: 'light',
    colors: {
      primary: '#1C1917',
      secondary: '#57534E',
      accent: '#9A3412',
      background: '#FAF7F2',
      surface: '#FFFFFF',
      text: '#1C1917',
      mutedText: '#57534E',
      border: '#E7E0D6',
    },
    typography: {
      headingFont: FONT_OPTIONS[5].stack,
      bodyFont: FONT_OPTIONS[7].stack,
      buttonFont: FONT_OPTIONS[0].stack,
      navFont: FONT_OPTIONS[0].stack,
      headingScale: 1.12,
      bodySize: 17,
    },
  },
  {
    id: 'creative',
    name: 'Creative',
    description: 'Expressive studio palette with bold contrast and display type.',
    mode: 'light',
    colors: {
      primary: '#18181B',
      secondary: '#4C1D95',
      accent: '#7C3AED',
      background: '#F5F3FF',
      surface: '#FFFFFF',
      text: '#18181B',
      mutedText: '#52525B',
      border: '#DDD6FE',
    },
    typography: {
      headingFont: FONT_OPTIONS[4].stack,
      bodyFont: FONT_OPTIONS[2].stack,
      buttonFont: FONT_OPTIONS[4].stack,
      navFont: FONT_OPTIONS[2].stack,
      headingScale: 1.1,
      bodySize: 16,
    },
  },
  {
    id: 'elegant',
    name: 'Elegant',
    description: 'Soft ivory canvas with muted sage and charcoal typography.',
    mode: 'light',
    colors: {
      primary: '#2F3E34',
      secondary: '#4A5D4E',
      accent: '#6B7F6E',
      background: '#F9F8F6',
      surface: '#FFFFFF',
      text: '#1F2421',
      mutedText: '#5C645E',
      border: '#E5E2DC',
    },
    typography: {
      headingFont: FONT_OPTIONS[5].stack,
      bodyFont: FONT_OPTIONS[0].stack,
      buttonFont: FONT_OPTIONS[0].stack,
      navFont: FONT_OPTIONS[0].stack,
      headingScale: 1.08,
      bodySize: 16,
    },
  },
  {
    id: 'bold',
    name: 'Bold',
    description: 'High-impact ink black and crimson accents for decisive brands.',
    mode: 'light',
    colors: {
      primary: '#09090B',
      secondary: '#27272A',
      accent: '#DC2626',
      background: '#FFFFFF',
      surface: '#F4F4F5',
      text: '#09090B',
      mutedText: '#52525B',
      border: '#D4D4D8',
    },
    typography: {
      headingFont: FONT_OPTIONS[3].stack,
      bodyFont: FONT_OPTIONS[0].stack,
      buttonFont: FONT_OPTIONS[3].stack,
      navFont: FONT_OPTIONS[3].stack,
      headingScale: 1.18,
      bodySize: 16,
    },
  },
  {
    id: 'ecommerce',
    name: 'E-commerce',
    description: 'Clean product-first storefront layout with crisp price legibility.',
    mode: 'light',
    colors: {
      primary: '#111827',
      secondary: '#374151',
      accent: '#059669',
      background: '#F9FAFB',
      surface: '#FFFFFF',
      text: '#111827',
      mutedText: '#4B5563',
      border: '#E5E7EB',
    },
    typography: {
      headingFont: FONT_OPTIONS[1].stack,
      bodyFont: FONT_OPTIONS[0].stack,
      buttonFont: FONT_OPTIONS[1].stack,
      navFont: FONT_OPTIONS[1].stack,
      headingScale: 1,
      bodySize: 15,
    },
  },
  {
    id: 'dark',
    name: 'Dark',
    description: 'Carbon surface architecture with crisp pearl text and violet focus.',
    mode: 'dark',
    colors: {
      primary: '#FAFAFA',
      secondary: '#A1A1AA',
      accent: '#8B5CF6',
      background: '#09090B',
      surface: '#111114',
      text: '#FAFAFA',
      mutedText: '#A1A1AA',
      border: '#27272A',
    },
    typography: {
      headingFont: FONT_OPTIONS[3].stack,
      bodyFont: FONT_OPTIONS[0].stack,
      buttonFont: FONT_OPTIONS[0].stack,
      navFont: FONT_OPTIONS[0].stack,
      headingScale: 1.05,
      bodySize: 16,
    },
  },
  {
    id: 'light',
    name: 'Light',
    description: 'Bright airy daylight canvas with balanced neutral surfaces.',
    mode: 'light',
    colors: {
      primary: '#18181B',
      secondary: '#52525B',
      accent: '#0284C7',
      background: '#FFFFFF',
      surface: '#F4F4F5',
      text: '#18181B',
      mutedText: '#52525B',
      border: '#E4E4E7',
    },
    typography: {
      headingFont: FONT_OPTIONS[1].stack,
      bodyFont: FONT_OPTIONS[0].stack,
      buttonFont: FONT_OPTIONS[0].stack,
      navFont: FONT_OPTIONS[0].stack,
      headingScale: 1,
      bodySize: 16,
    },
  },
];

export interface PaletteCollectionItem {
  id: string;
  group:
    | 'Minimal'
    | 'Pastel'
    | 'Professional'
    | 'Nature'
    | 'Vibrant'
    | 'Luxury'
    | 'Dark'
    | 'Neutral'
    | 'Modern';
  name: string;
  colors: string[]; // [background, surface, primary, accent, text]
}

export const PALETTE_COLLECTION: PaletteCollectionItem[] = [
  { id: 'min-1', group: 'Minimal', name: 'Monochrome Studio', colors: ['#FAFAFA', '#FFFFFF', '#111114', '#7C3AED', '#09090B'] },
  { id: 'min-2', group: 'Minimal', name: 'Chalk & Graphite', colors: ['#F4F4F5', '#FFFFFF', '#27272A', '#3F3F46', '#18181B'] },
  { id: 'pas-1', group: 'Pastel', name: 'Blush Cream', colors: ['#FFF8F6', '#FFFFFF', '#9D4E59', '#E07A88', '#2E1A1D'] },
  { id: 'pas-2', group: 'Pastel', name: 'Mist Lavender', colors: ['#F6F5FF', '#FFFFFF', '#5B4B8A', '#8B7CD8', '#1F1B2E'] },
  { id: 'pro-1', group: 'Professional', name: 'Executive Slate', colors: ['#F8FAFC', '#FFFFFF', '#0F172A', '#2563EB', '#0F172A'] },
  { id: 'pro-2', group: 'Professional', name: 'Teal Advisory', colors: ['#F4FBF9', '#FFFFFF', '#134E4A', '#0D9488', '#0F2927'] },
  { id: 'nat-1', group: 'Nature', name: 'Cedar & Moss', colors: ['#F7F6F2', '#FFFFFF', '#2F3E34', '#4D7C5D', '#1D241F'] },
  { id: 'nat-2', group: 'Nature', name: 'Terracotta Clay', colors: ['#FAF5F0', '#FFFFFF', '#7C2D12', '#C2410C', '#291711'] },
  { id: 'vib-1', group: 'Vibrant', name: 'Electric Indigo', colors: ['#FAFAFF', '#FFFFFF', '#312E81', '#6366F1', '#1E1B4B'] },
  { id: 'vib-2', group: 'Vibrant', name: 'Citrus Coral', colors: ['#FFFDF7', '#FFFFFF', '#9A3412', '#F97316', '#271408'] },
  { id: 'lux-1', group: 'Luxury', name: 'Obsidian Gold', colors: ['#0B0B0D', '#141418', '#D4AF37', '#E5C158', '#F5F5F0'] },
  { id: 'lux-2', group: 'Luxury', name: 'Velvet Espresso', colors: ['#14100E', '#1F1916', '#E0B589', '#C88D55', '#F7EFE7'] },
  { id: 'drk-1', group: 'Dark', name: 'Carbon Violet', colors: ['#09090B', '#111114', '#FAFAFA', '#8B5CF6', '#FAFAFA'] },
  { id: 'drk-2', group: 'Dark', name: 'Midnight Cyan', colors: ['#070B12', '#0F172A', '#F1F5F9', '#06B6D4', '#F8FAFC'] },
  { id: 'neu-1', group: 'Neutral', name: 'Warm Sand', colors: ['#F5F2EB', '#FDFBF7', '#3E362E', '#8C735B', '#231F1B'] },
  { id: 'neu-2', group: 'Neutral', name: 'Stone Linen', colors: ['#F3F4F6', '#FFFFFF', '#374151', '#6B7280', '#111827'] },
  { id: 'mod-1', group: 'Modern', name: 'Precision Ink', colors: ['#F9FAFB', '#FFFFFF', '#09090B', '#7C3AED', '#09090B'] },
  { id: 'mod-2', group: 'Modern', name: 'Cobalt Crisp', colors: ['#FFFFFF', '#F8FAFC', '#111827', '#0284C7', '#0F172A'] },
];

export function getPresetById(id: DesignPresetId): DesignPreset {
  return DESIGN_PRESETS.find((p) => p.id === id) ?? DESIGN_PRESETS[0];
}

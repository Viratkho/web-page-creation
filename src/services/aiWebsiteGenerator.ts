import {
  BusinessCategoryId,
  DesignPresetId,
  FooterVariant,
  HeroVariant,
  NavVariant,
  PageType,
  ProductCatalogueVariant,
  SectionType,
  WebsitePage,
  WebsiteProject,
  WebsiteSection,
} from '../types/project';
import {
  createDefaultSectionStyles,
  createSectionByType,
  getCategoryTemplate,
} from '../data/categories';
import { FONT_OPTIONS, getPresetById } from '../data/themes';
import { generateProductArtwork, generateStarterArtwork } from '../data/starterMedia';
import { getContrastText, normalizeHex } from '../utils/color';
import { createId, slugify } from '../utils/id';

export type AiProviderId = 'local-synthesizer' | 'gemini' | 'groq' | 'ollama';

export interface AiProviderConfig {
  provider: AiProviderId;
  apiKey?: string;
  model?: string;
  endpoint?: string;
}

export interface AiColorSelection {
  useCustomColors: boolean;
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
}

export type AiTypographyPreference = 'auto' | 'modern-sans' | 'editorial-serif' | 'geometric-tech' | 'classic-serif';
export type AiAppearancePreference = 'auto' | 'light' | 'dark';

export interface AiGenerationInput {
  businessName: string;
  category: BusinessCategoryId;
  websiteDescription: string;
  targetAudience: string;
  requiredPages: string;
  requiredSections: string;
  specialRequirements: string;
  aiPrompt: string;
  colors: AiColorSelection;
  typographyPreference?: AiTypographyPreference;
  appearancePreference?: AiAppearancePreference;
  visualStyle?: DesignPresetId;
  providerConfig: AiProviderConfig;
  onProgress?: (stage: string, detail: string) => void;
}

interface AiComposedSectionPlan {
  type: SectionType;
  variant: string;
  name: string;
  heading: string;
  subheading?: string;
  body?: string;
  badge?: string;
  primaryCtaLabel?: string;
  secondaryCtaLabel?: string;
  items?: { title: string; subtitle?: string; description: string; meta?: string }[];
  faqs?: { question: string; answer: string }[];
  includeImage?: boolean;
  backgroundStyle?: 'default' | 'surface' | 'dark-contrast' | 'accent-tint' | 'gradient';
}

interface AiComposedPagePlan {
  title: string;
  pageType: PageType;
  isHome: boolean;
  sections: AiComposedSectionPlan[];
}

interface AiComposedWebsitePlan {
  presetStyle: DesignPresetId;
  navVariant: NavVariant;
  footerVariant: FooterVariant;
  catalogueVariant: ProductCatalogueVariant;
  typographyTone: 'editorial' | 'industrial' | 'modern' | 'classic';
  heroMotif: 'editorial' | 'grid' | 'arch' | 'waves' | 'frame';
  footerDescription: string;
  pages: AiComposedPagePlan[];
  products: { name: string; category: string; description: string; labels: string[]; specs?: string; price: number }[];
}

const LS_AI_PROVIDER_KEY = 'wpc_ai_provider_prefs_v1';

export function loadSavedAiProviderPrefs(): AiProviderConfig {
  try {
    const raw = localStorage.getItem(LS_AI_PROVIDER_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AiProviderConfig>;
      if (parsed.provider) {
        return {
          provider: parsed.provider,
          apiKey: parsed.apiKey ?? '',
          model: parsed.model ?? '',
          endpoint: parsed.endpoint ?? '',
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return { provider: 'local-synthesizer', apiKey: '', model: '', endpoint: '' };
}

export function saveAiProviderPrefs(config: AiProviderConfig): void {
  try {
    localStorage.setItem(LS_AI_PROVIDER_KEY, JSON.stringify(config));
  } catch {
    // ignore storage errors
  }
}

function detectColorsFromPrompt(
  promptLower: string,
  userColors: AiColorSelection,
  fallbackPreset: DesignPresetId,
  appearancePreference?: AiAppearancePreference
) {
  if (userColors.useCustomColors) {
    const bg = normalizeHex(userColors.background);
    const text = normalizeHex(userColors.text);
    const primary = normalizeHex(userColors.primary);
    const secondary = normalizeHex(userColors.secondary);
    const accent = normalizeHex(userColors.accent);
    const isDark =
      appearancePreference === 'dark'
        ? true
        : appearancePreference === 'light'
        ? false
        : getContrastText(bg) === '#FAFAFA';
    return {
      mode: (isDark ? 'dark' : 'light') as 'dark' | 'light',
      colors: {
        primary,
        secondary,
        accent,
        background: bg,
        surface: isDark ? '#141418' : '#FFFFFF',
        text,
        mutedText: isDark ? '#A1A1AA' : '#52525B',
        border: isDark ? '#27272A' : '#E4E4E7',
      },
    };
  }

  // Extract explicit color cues from natural language if custom colors weren't toggled
  const preset = getPresetById(fallbackPreset);
  const colors = { ...preset.colors };
  let mode = preset.mode;

  if (appearancePreference === 'dark') {
    mode = 'dark';
    colors.background = '#09090B';
    colors.surface = '#111114';
    colors.text = '#FAFAFA';
    colors.mutedText = '#A1A1AA';
    colors.primary = '#FAFAFA';
    colors.border = '#27272A';
  } else if (appearancePreference === 'light') {
    mode = 'light';
    colors.background = '#FAFAFA';
    colors.surface = '#FFFFFF';
    colors.text = '#09090B';
    colors.mutedText = '#52525B';
    colors.primary = '#09090B';
    colors.border = '#E4E4E7';
  }

  if (promptLower.includes('black and white') || promptLower.includes('monochrome')) {
    if (promptLower.includes('dark') || promptLower.includes('black background')) {
      mode = 'dark';
      colors.background = '#09090B';
      colors.surface = '#141418';
      colors.text = '#FAFAFA';
      colors.mutedText = '#A1A1AA';
      colors.primary = '#FAFAFA';
      colors.secondary = '#27272A';
      colors.border = '#27272A';
    } else {
      mode = 'light';
      colors.background = '#FAFAFA';
      colors.surface = '#FFFFFF';
      colors.text = '#09090B';
      colors.mutedText = '#52525B';
      colors.primary = '#09090B';
      colors.secondary = '#27272A';
      colors.border = '#E4E4E7';
    }
  } else if (promptLower.includes('dark') || promptLower.includes('midnight') || promptLower.includes('obsidian')) {
    mode = 'dark';
    colors.background = '#09090B';
    colors.surface = '#111114';
    colors.text = '#FAFAFA';
    colors.mutedText = '#A1A1AA';
    colors.border = '#27272A';
  }

  if (promptLower.includes('red accent') || promptLower.includes('crimson') || promptLower.includes('red')) {
    colors.accent = '#DC2626';
  } else if (promptLower.includes('emerald') || promptLower.includes('green')) {
    colors.accent = '#059669';
  } else if (promptLower.includes('gold') || promptLower.includes('champagne')) {
    colors.accent = '#D4AF37';
  } else if (promptLower.includes('blue') || promptLower.includes('navy') || promptLower.includes('cobalt')) {
    colors.accent = '#2563EB';
  } else if (promptLower.includes('amber') || promptLower.includes('orange')) {
    colors.accent = '#D97706';
  }

  return { mode, colors };
}

function extractRequestedTopics(combinedPrompt: string): string[] {
  const candidates = [
    { re: /\b(manufacturing|production|factory|fabrication|oem|odm)\b/i, label: 'Manufacturing Services' },
    { re: /\b(stitching|tailoring|sewing|embroidery|pattern making)\b/i, label: 'Stitching & Finishing Services' },
    { re: /\b(materials|fabric|textile|raw material|cotton|linen|steel|wood)\b/i, label: 'Materials & Quality Standards' },
    { re: /\b(bulk|wholesale|b2b|moq|volume orders)\b/i, label: 'Bulk Order Workflow' },
    { re: /\b(product gallery|gallery|showcase|lookbook|portfolio|projects|samples)\b/i, label: 'Product Gallery' },
    { re: /\b(catalogue|catalog|products|menu|inventory|items)\b/i, label: 'Product Catalogue' },
    { re: /\b(company information|about us|about|our story|heritage|company)\b/i, label: 'Company Information' },
    { re: /\b(enquiry|inquiry|quote|contact|consultation|booking|reservation)\b/i, label: 'Enquiry Form' },
    { re: /\b(faq|questions|shipping|lead time|sizing)\b/i, label: 'Frequently Asked Questions' },
    { re: /\b(services|capabilities|offerings|solutions)\b/i, label: 'Core Services' },
  ];

  const found: string[] = [];
  for (const c of candidates) {
    if (c.re.test(combinedPrompt) && !found.includes(c.label)) {
      found.push(c.label);
    }
  }
  return found;
}

function parseListInput(raw: string): string[] {
  return raw
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Compositional prompt-to-architecture synthesizer (Offline / No-API-Key Mode).
 * Builds distinct page structures, layouts, navigation, typography, section compositions,
 * and content tailored directly to the user's natural-language description without fabricating
 * fake metrics or fake testimonials.
 */
function synthesizePlanFromPrompt(input: AiGenerationInput): AiComposedWebsitePlan {
  const cat = getCategoryTemplate(input.category);
  const combined = [
    input.aiPrompt,
    input.websiteDescription,
    input.requiredSections,
    input.specialRequirements,
    input.targetAudience,
  ]
    .filter(Boolean)
    .join(' ');
  const lower = combined.toLowerCase();

  const isIndustrialOrB2B =
    /\b(manufactur|bulk|wholesale|factory|stitch|industrial|b2b|oem|supplier|hardware|engineering)\b/i.test(
      combined
    );
  const isPremiumOrLuxury =
    /\b(premium|luxury|bespoke|atelier|editorial|high-end|boutique|architectural)\b/i.test(combined);
  const isMinimal = /\b(minimal|clean|simple|monochrome|swiss|modern)\b/i.test(combined);

  const presetStyle: DesignPresetId = isPremiumOrLuxury
    ? 'luxury'
    : isIndustrialOrB2B
    ? 'bold'
    : isMinimal
    ? 'minimal'
    : cat.defaultPreset;

  const navVariant: NavVariant =
    lower.includes('sidebar')
      ? 'sidebar'
      : lower.includes('transparent')
      ? 'transparent'
      : isIndustrialOrB2B || lower.includes('sticky')
      ? 'sticky'
      : 'standard';

  const heroVariant: HeroVariant =
    lower.includes('centered')
      ? 'centered'
      : lower.includes('gradient')
      ? 'gradient'
      : lower.includes('minimal')
      ? 'minimal'
      : lower.includes('full-width') || lower.includes('full width')
      ? 'full-image'
      : isIndustrialOrB2B
      ? 'split'
      : isPremiumOrLuxury
      ? 'showcase'
      : cat.heroVariant;

  const footerVariant: FooterVariant = lower.includes('simple footer')
    ? 'simple'
    : lower.includes('contact') || isIndustrialOrB2B
    ? 'contact'
    : 'multi-column';

  const catalogueVariant: ProductCatalogueVariant = lower.includes('masonry')
    ? 'masonry'
    : lower.includes('list')
    ? 'list'
    : lower.includes('horizontal')
    ? 'horizontal'
    : lower.includes('category')
    ? 'category'
    : isIndustrialOrB2B
    ? 'featured'
    : cat.catalogueVariant;

  const typographyTone: AiComposedWebsitePlan['typographyTone'] = isPremiumOrLuxury
    ? 'editorial'
    : isIndustrialOrB2B
    ? 'industrial'
    : isMinimal
    ? 'modern'
    : 'classic';

  const heroMotif: AiComposedWebsitePlan['heroMotif'] = isIndustrialOrB2B
    ? 'grid'
    : isPremiumOrLuxury
    ? 'arch'
    : 'frame';

  const name = input.businessName.trim() || cat.name;
  const audiencePhrase = input.targetAudience.trim()
    ? `Built for ${input.targetAudience.trim()}.`
    : '';
  const summaryBody =
    input.websiteDescription.trim() ||
    input.aiPrompt.trim() ||
    cat.aboutBody;

  const extractedTopics = extractRequestedTopics(combined);
  const explicitSections = parseListInput(input.requiredSections);
  const allTopics = Array.from(new Set([...explicitSections, ...extractedTopics]));

  const heroHeading = input.aiPrompt.trim()
    ? isIndustrialOrB2B
      ? `${name} — Precision Production & Custom Supply`
      : `${name} — ${input.websiteDescription.trim() || cat.heroTitle}`
    : cat.heroTitle;

  const heroSubheading = [
    input.websiteDescription.trim() || cat.heroSubtitle,
    audiencePhrase,
  ]
    .filter(Boolean)
    .join(' ');

  const homeSections: AiComposedSectionPlan[] = [
    {
      type: 'hero',
      variant: heroVariant,
      name: 'Hero Section',
      badge: input.targetAudience.trim() || cat.name,
      heading: heroHeading,
      subheading: heroSubheading,
      primaryCtaLabel:
        lower.includes('bulk') || lower.includes('quote') || lower.includes('enquiry')
          ? 'Request Bulk Quote'
          : cat.primaryCta,
      secondaryCtaLabel:
        allTopics.some((t) => /service|manufactur/i.test(t))
          ? 'View Capabilities'
          : cat.secondaryCta,
      includeImage: heroVariant !== 'minimal',
      backgroundStyle: isPremiumOrLuxury ? 'dark-contrast' : 'default',
    },
  ];

  // Compose distinct content sections driven by prompt topics (no fabricated stats/testimonials!)
  const hasManufacturing = allTopics.some((t) => /manufactur/i.test(t));
  const hasStitching = allTopics.some((t) => /stitch|tailor/i.test(t));
  const hasMaterials = allTopics.some((t) => /material|fabric|textile/i.test(t));
  const hasGallery = allTopics.some((t) => /gallery|sample|lookbook|showcase/i.test(t));
  const hasCatalogue = allTopics.some((t) => /catalogue|product/i.test(t));
  const hasCompanyInfo = allTopics.some((t) => /company|about/i.test(t));
  const hasEnquiry = allTopics.some((t) => /enquiry|contact|quote|consultation/i.test(t));
  const hasFaq = allTopics.some((t) => /faq|question/i.test(t));

  if (hasManufacturing || hasStitching) {
    const serviceItems = [];
    if (hasManufacturing) {
      serviceItems.push(
        {
          title: 'Bulk Apparel & Garment Production',
          subtitle: 'End-to-End Manufacturing',
          description:
            'Scalable cut-and-sew production runs tailored to your brand specifications, grading charts, and delivery schedule.',
          meta: 'Custom MOQ',
        },
        {
          title: 'Pattern Drafting & Sampling',
          subtitle: 'Pre-Production',
          description:
            'Tech-pack translation, graded size sets, and pre-production fit samples reviewed prior to full batch cutting.',
          meta: 'Sample Approval',
        }
      );
    }
    if (hasStitching) {
      serviceItems.push({
        title: 'Specialized Stitching & Finishing',
        subtitle: 'Precision Craft',
        description:
          'Single-needle tailoring, overlock, flatlock, reinforced bar-tacking, woven label attachment, and final steam pressing.',
        meta: 'Multi-Line QC',
      });
    }
    if (serviceItems.length < 3) {
      serviceItems.push({
        title: 'Quality Inspection & Packaging',
        subtitle: 'Dispatch Ready',
        description:
          'Inline seam checks, measurement audits, polybagging or folded carton packing ready for distribution.',
        meta: 'AQL Inspected',
      });
    }
    homeSections.push({
      type: 'services',
      variant: 'cards',
      name: hasStitching ? 'Manufacturing & Stitching Services' : 'Manufacturing Services',
      heading: hasStitching
        ? 'Manufacturing & Stitching Services'
        : 'Production & Service Capabilities',
      subheading: `Structured workflows tailored for ${name}.`,
      items: serviceItems,
      backgroundStyle: 'surface',
    });
  } else if (allTopics.some((t) => /service/i.test(t)) || cat.itemsSectionType === 'services') {
    homeSections.push({
      type: 'services',
      variant: 'list',
      name: 'Core Services',
      heading: cat.itemsHeading,
      subheading: input.websiteDescription.trim() || `Offerings tailored by ${name}.`,
      items: cat.items.map((it) => ({
        title: it.title,
        description: it.description,
        meta: it.meta,
      })),
      backgroundStyle: 'surface',
    });
  }

  if (hasMaterials) {
    homeSections.push({
      type: 'features',
      variant: 'cards',
      name: 'Materials & Specifications',
      heading: 'Materials & Quality Standards',
      subheading: 'Carefully sourced fabrics, trims, and structural inputs built for consistent output.',
      items: [
        {
          title: 'Natural & Combed Cotton Blends',
          description: 'Breathable ring-spun cotton jersey, twill, and French terry in customizable GSM weights.',
          meta: '160–420 GSM',
        },
        {
          title: 'Technical & Performance Textiles',
          description: 'Moisture-wicking weaves, durable poly-cotton workwear blends, and colorfast dyed lots.',
          meta: 'Colorfast Tested',
        },
        {
          title: 'Custom Trims & Hardware',
          description: 'Branded zippers, woven neck labels, hangtags, and reinforced thread specifications.',
          meta: 'Custom Branding',
        },
      ],
      backgroundStyle: 'default',
    });
  } else if (!hasManufacturing && !hasStitching && cat.itemsSectionType === 'features') {
    homeSections.push({
      type: 'features',
      variant: 'cards',
      name: 'Key Highlights',
      heading: cat.itemsHeading,
      subheading: `What defines ${name}.`,
      items: cat.items,
      backgroundStyle: 'default',
    });
  }

  // Handle explicit custom sections typed by the user that weren't matched above
  for (const customSec of explicitSections) {
    const customLower = customSec.toLowerCase();
    const alreadyCovered =
      homeSections.some(
        (s) =>
          s.name.toLowerCase().includes(customLower) ||
          s.heading.toLowerCase().includes(customLower)
      ) ||
      (/manufactur/i.test(customLower) && hasManufacturing) ||
      (/stitch|tailor/i.test(customLower) && hasStitching) ||
      (/material|fabric|textile/i.test(customLower) && hasMaterials);
    if (!alreadyCovered && !/gallery|product|about|company|contact|enquiry|faq/i.test(customSec)) {
      homeSections.push({
        type: 'features',
        variant: 'cards',
        name: customSec,
        heading: customSec,
        subheading: `Dedicated overview for ${customSec} at ${name}.`,
        items: [
          {
            title: `${customSec} Overview`,
            description: `Customize this block with your exact ${customSec.toLowerCase()} specifications and details.`,
          },
          {
            title: 'Standards & Scope',
            description: input.specialRequirements.trim() || 'Tailored directly to your operational requirements.',
          },
        ],
        backgroundStyle: 'surface',
      });
    }
  }

  if (hasGallery) {
    homeSections.push({
      type: 'gallery',
      variant: 'grid',
      name: 'Product Gallery',
      heading: 'Product & Sample Gallery',
      subheading: `Visual showcase of ${name} output. Replace with your own studio photographs anytime.`,
      includeImage: true,
      backgroundStyle: 'surface',
    });
  }

  if (hasCatalogue || cat.hasProducts) {
    homeSections.push({
      type: 'products',
      variant: catalogueVariant,
      name: 'Product Catalogue',
      heading: hasGallery ? 'Catalogue Specifications' : 'Featured Products',
      subheading: 'Manage items, specifications, and pricing inside the Products studio.',
      backgroundStyle: 'default',
    });
  }

  if (hasCompanyInfo || !isIndustrialOrB2B) {
    homeSections.push({
      type: 'about',
      variant: 'split',
      name: 'Company Information',
      heading: `About ${name}`,
      body: summaryBody,
      includeImage: true,
      backgroundStyle: 'surface',
    });
  }

  if (hasFaq) {
    homeSections.push({
      type: 'faq',
      variant: 'accordion',
      name: 'FAQ Section',
      heading: 'Frequently Asked Questions',
      subheading: 'Key answers about orders, timelines, and specifications.',
      faqs: cat.faqs,
      backgroundStyle: 'default',
    });
  }

  if (hasEnquiry || true) {
    homeSections.push({
      type: 'contact',
      variant: 'split',
      name: 'Enquiry Form',
      heading: isIndustrialOrB2B ? `Send an Order Enquiry to ${name}` : `Connect with ${name}`,
      subheading: input.specialRequirements.trim()
        ? `Note: ${input.specialRequirements.trim()}`
        : 'Share your requirements, quantities, or questions below.',
      primaryCtaLabel: isIndustrialOrB2B ? 'Submit Bulk Enquiry' : 'Send Enquiry',
      backgroundStyle: 'default',
    });
  }

  // Pages composition based on Required Pages input
  const requestedPageNames = parseListInput(input.requiredPages);
  const pages: AiComposedPagePlan[] = [
    {
      title: 'Home',
      pageType: 'home',
      isHome: true,
      sections: homeSections,
    },
  ];

  const defaultSecondaryPages: { title: string; pageType: PageType }[] =
    requestedPageNames.length > 0
      ? requestedPageNames
          .filter((p) => p.toLowerCase() !== 'home')
          .map((p) => {
            const pl = p.toLowerCase();
            const pt: PageType = pl.includes('about') || pl.includes('company')
              ? 'about'
              : pl.includes('product') || pl.includes('catalogue')
              ? 'products'
              : pl.includes('service') || pl.includes('manufactur')
              ? 'services'
              : pl.includes('gallery')
              ? 'gallery'
              : pl.includes('faq')
              ? 'faq'
              : pl.includes('contact') || pl.includes('enquir')
              ? 'contact'
              : 'custom';
            return { title: p, pageType: pt };
          })
      : [
          { title: 'Services', pageType: 'services' },
          ...(hasGallery ? [{ title: 'Gallery', pageType: 'gallery' as PageType }] : []),
          { title: 'About', pageType: 'about' },
          { title: 'Contact', pageType: 'contact' },
        ];

  for (const pg of defaultSecondaryPages) {
    const secType: SectionType =
      pg.pageType === 'about'
        ? 'about'
        : pg.pageType === 'products'
        ? 'products'
        : pg.pageType === 'services'
        ? 'services'
        : pg.pageType === 'gallery'
        ? 'gallery'
        : pg.pageType === 'faq'
        ? 'faq'
        : pg.pageType === 'contact'
        ? 'contact'
        : 'features';

    pages.push({
      title: pg.title,
      pageType: pg.pageType,
      isHome: false,
      sections: [
        {
          type: secType,
          variant: secType === 'products' ? catalogueVariant : 'split',
          name: pg.title,
          heading: `${pg.title} — ${name}`,
          subheading: input.websiteDescription.trim() || cat.heroSubtitle,
          body: summaryBody,
          includeImage: true,
          items:
            secType === 'services' || secType === 'features'
              ? homeSections.find((s) => s.items)?.items ?? cat.items
              : undefined,
          faqs: secType === 'faq' ? cat.faqs : undefined,
        },
      ],
    });
  }

  // Products list tailored for industrial vs standard category without inventing false statistics
  const products = isIndustrialOrB2B
    ? [
        {
          name: 'Heavyweight Fleece Hoodie Blank',
          category: 'Bulk Knitwear',
          description: '400gsm brushed cotton fleece blank ready for custom embroidery or screen print.',
          labels: ['Bulk Ready'],
          specs: 'MOQ negotiable · Sizes XS–3XL',
          price: 24,
        },
        {
          name: 'Combed Cotton Crewneck Tee',
          category: 'Core Basics',
          description: '220gsm ring-spun jersey tee with double-needle stitched hems.',
          labels: ['Custom Label'],
          specs: 'Custom Pantone dyeing available',
          price: 11,
        },
        {
          name: 'Industrial Twill Work Jacket',
          category: 'Outerwear',
          description: 'Reinforced triple-stitched cotton-poly canvas jacket with metal hardware.',
          labels: ['Custom Spec'],
          specs: 'XS–4XL grading',
          price: 42,
        },
      ]
    : cat.products.map((p) => ({ ...p }));

  return {
    presetStyle,
    navVariant,
    footerVariant,
    catalogueVariant,
    typographyTone,
    heroMotif,
    footerDescription: input.websiteDescription.trim() || cat.heroSubtitle,
    pages,
    products,
  };
}

function extractJsonObject(text: string): unknown {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('AI response did not contain a valid JSON object.');
  }
  return JSON.parse(candidate.slice(start, end + 1));
}

async function callExternalLlmForJson(
  systemPrompt: string,
  userPrompt: string,
  config: AiProviderConfig
): Promise<unknown> {
  if (config.provider === 'gemini') {
    const key = config.apiKey?.trim();
    if (!key) throw new Error('Gemini Free Tier API key is required.');
    const model = config.model?.trim() || 'gemini-2.5-flash';
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: `${systemPrompt}\n\nUSER REQUEST:\n${userPrompt}` }],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.7,
          },
        }),
      }
    );
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Gemini API error (${res.status}): ${errText.slice(0, 180)}`);
    }
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) throw new Error('Gemini returned an empty response.');
    return extractJsonObject(rawText);
  }

  if (config.provider === 'groq') {
    const key = config.apiKey?.trim();
    if (!key) throw new Error('Groq API key is required.');
    const model = config.model?.trim() || 'llama-3.3-70b-versatile';
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Groq API error (${res.status}): ${errText.slice(0, 180)}`);
    }
    const data = await res.json();
    const rawText = data?.choices?.[0]?.message?.content;
    if (!rawText) throw new Error('Groq returned an empty response.');
    return extractJsonObject(rawText);
  }

  if (config.provider === 'ollama') {
    const endpoint = (config.endpoint?.trim() || 'http://127.0.0.1:11434').replace(/\/$/, '');
    const model = config.model?.trim() || 'llama3.2';
    const res = await fetch(`${endpoint}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        stream: false,
        format: 'json',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    if (!res.ok) {
      throw new Error(`Ollama error (${res.status}). Make sure Ollama is running locally.`);
    }
    const data = await res.json();
    const rawText = data?.message?.content;
    if (!rawText) throw new Error('Ollama returned an empty response.');
    return extractJsonObject(rawText);
  }

  throw new Error('Unsupported AI provider.');
}

function materializePlanToProject(
  plan: AiComposedWebsitePlan,
  input: AiGenerationInput,
  engineLabel: string
): WebsiteProject {
  const cat = getCategoryTemplate(input.category);
  const now = new Date().toISOString();
  const businessName = input.businessName.trim() || cat.name;

  const { mode, colors } = detectColorsFromPrompt(
    `${input.aiPrompt} ${input.specialRequirements}`.toLowerCase(),
    input.colors,
    input.visualStyle || plan.presetStyle || cat.defaultPreset,
    input.appearancePreference
  );

  const typPref = input.typographyPreference ?? 'auto';
  const headingFont =
    typPref === 'editorial-serif'
      ? FONT_OPTIONS[5].stack
      : typPref === 'geometric-tech'
      ? FONT_OPTIONS[3].stack
      : typPref === 'classic-serif'
      ? FONT_OPTIONS[8].stack
      : typPref === 'modern-sans'
      ? FONT_OPTIONS[1].stack
      : plan.typographyTone === 'editorial'
      ? FONT_OPTIONS[5].stack
      : plan.typographyTone === 'industrial'
      ? FONT_OPTIONS[3].stack
      : plan.typographyTone === 'modern'
      ? FONT_OPTIONS[1].stack
      : FONT_OPTIONS[0].stack;
  const bodyFont =
    typPref === 'editorial-serif' || typPref === 'classic-serif'
      ? FONT_OPTIONS[7].stack
      : typPref === 'modern-sans'
      ? FONT_OPTIONS[1].stack
      : plan.typographyTone === 'editorial'
      ? FONT_OPTIONS[7].stack
      : FONT_OPTIONS[0].stack;

  const heroImage = generateStarterArtwork({
    title: businessName,
    subtitle: input.targetAudience.trim() || cat.name,
    bgStart: colors.surface,
    bgEnd: colors.border,
    accent: colors.accent,
    ink: colors.text,
    motif: plan.heroMotif || 'grid',
  });

  const secondaryImage = generateStarterArtwork({
    title: `${businessName} Studio`,
    subtitle: 'Materials & Process',
    bgStart: colors.background,
    bgEnd: colors.surface,
    accent: colors.primary,
    ink: colors.text,
    motif: 'frame',
  });

  const pages: WebsitePage[] = plan.pages.map((pgPlan, pgIdx) => {
    const sections: WebsiteSection[] = pgPlan.sections.map((secPlan) => {
      const baseSec = createSectionByType(secPlan.type, {
        variant: secPlan.variant,
        businessName,
        categoryTemplate: cat,
        heroImage,
        secondaryImage,
      });

      const styles = createDefaultSectionStyles(secPlan.type === 'hero' ? '84px' : '64px');
      if (secPlan.backgroundStyle === 'surface') {
        styles.background = {
          layers: [
            {
              id: createId('bgl'),
              type: 'solid',
              name: 'Surface Layer',
              visible: true,
              opacity: 1,
              blendMode: 'normal',
              color: colors.surface,
            },
          ],
        };
      } else if (secPlan.backgroundStyle === 'dark-contrast') {
        styles.background = {
          layers: [
            {
              id: createId('bgl'),
              type: 'solid',
              name: 'Contrast Canvas',
              visible: true,
              opacity: 1,
              blendMode: 'normal',
              color: colors.background,
            },
          ],
        };
      } else if (secPlan.backgroundStyle === 'gradient') {
        styles.background = {
          layers: [
            {
              id: createId('bgl'),
              type: 'gradient',
              name: 'AI Gradient',
              visible: true,
              opacity: 1,
              blendMode: 'normal',
              gradientType: 'linear',
              angle: 135,
              stops: [
                { id: createId('st'), color: colors.surface, opacity: 1, position: 0 },
                { id: createId('st'), color: colors.background, opacity: 1, position: 100 },
              ],
            },
          ],
        };
      }

      return {
        ...baseSec,
        name: secPlan.name || baseSec.name,
        variant: secPlan.variant || baseSec.variant,
        styles,
        content: {
          ...baseSec.content,
          ...(secPlan.badge !== undefined ? { badge: secPlan.badge } : {}),
          ...(secPlan.heading !== undefined ? { heading: secPlan.heading } : {}),
          ...(secPlan.subheading !== undefined ? { subheading: secPlan.subheading } : {}),
          ...(secPlan.body !== undefined ? { body: secPlan.body } : {}),
          ...(secPlan.primaryCtaLabel !== undefined
            ? { primaryCtaLabel: secPlan.primaryCtaLabel }
            : {}),
          ...(secPlan.secondaryCtaLabel !== undefined
            ? { secondaryCtaLabel: secPlan.secondaryCtaLabel }
            : {}),
          ...(secPlan.items
            ? {
                items: secPlan.items.map((it) => ({
                  id: createId('item'),
                  title: it.title,
                  subtitle: it.subtitle,
                  description: it.description,
                  meta: it.meta,
                })),
              }
            : {}),
          ...(secPlan.faqs
            ? {
                faqs: secPlan.faqs.map((f) => ({
                  id: createId('faq'),
                  question: f.question,
                  answer: f.answer,
                })),
              }
            : {}),
          ...(secPlan.includeImage === false ? { image: undefined } : {}),
        },
      };
    });

    return {
      id: createId('pg'),
      title: pgPlan.title || `Page ${pgIdx + 1}`,
      slug: pgPlan.isHome || pgIdx === 0 ? 'index' : slugify(pgPlan.title || `page-${pgIdx + 1}`),
      pageType: pgPlan.pageType || (pgIdx === 0 ? 'home' : 'custom'),
      isHome: pgPlan.isHome || pgIdx === 0,
      visibleInNav: true,
      sections,
    };
  });

  if (!pages.some((p) => p.isHome) && pages[0]) {
    pages[0].isHome = true;
    pages[0].slug = 'index';
  }

  const products = (plan.products ?? []).map((p, idx) => ({
    id: createId('prod'),
    name: p.name,
    description: p.description,
    price: Number(p.price) || 0,
    currency: '$',
    category: p.category || 'General',
    labels: Array.isArray(p.labels) ? p.labels : [],
    featured: idx < 2,
    visible: true,
    image: generateProductArtwork({
      name: p.name,
      category: p.category || 'General',
      surface: colors.surface,
      accent: colors.accent,
      ink: colors.text,
      index: idx,
    }),
    order: idx,
    specs: p.specs,
  }));

  return {
    schemaVersion: 1,
    id: createId('proj'),
    name: businessName,
    category: input.category,
    startingDesign: 'editorial',
    status: 'draft',
    createdAt: now,
    updatedAt: now,
    theme: {
      presetId: input.visualStyle || plan.presetStyle || cat.defaultPreset,
      mode,
      colors,
      typography: {
        headingFont,
        bodyFont,
        buttonFont: bodyFont,
        navFont: bodyFont,
        headingScale: plan.typographyTone === 'editorial' ? 1.12 : 1.05,
        bodySize: 16,
      },
      siteBackground: {
        layers: [
          {
            id: createId('bg'),
            type: 'solid',
            name: 'Base Canvas',
            visible: true,
            opacity: 1,
            blendMode: 'normal',
            color: colors.background,
          },
        ],
      },
    },
    navigation: {
      variant: plan.navVariant || 'standard',
      logoText: businessName,
      ctaLabel:
        pages[0]?.sections[0]?.content.primaryCtaLabel || cat.primaryCta,
      ctaHref: '#contact',
      showCta: true,
      styles: {},
    },
    footer: {
      variant: plan.footerVariant || 'multi-column',
      brandDescription: plan.footerDescription || cat.heroSubtitle,
      copyright: `© ${new Date().getFullYear()} ${businessName}. All rights reserved.`,
      email: `hello@${slugify(businessName)}.example`,
      phone: '+1 (555) 234-8910',
      address: cat.contactAddress,
      columns: [
        {
          id: createId('col'),
          title: 'Pages',
          links: pages.slice(0, 4).map((pg) => ({
            id: createId('lnk'),
            label: pg.title,
            href: `#${pg.slug}`,
          })),
        },
        {
          id: createId('col'),
          title: 'Connect',
          links: [
            { id: createId('lnk'), label: 'Enquiry Form', href: '#contact' },
            { id: createId('lnk'), label: 'Specifications', href: '#products' },
          ],
        },
      ],
      socialLinks: [],
      styles: {},
    },
    pages,
    products,
    mediaLibrary: [
      {
        id: createId('med'),
        name: `${businessName} Hero Visual`,
        dataUrl: heroImage,
        mimeType: 'image/svg+xml',
        category: 'starter',
        createdAt: now,
      },
      {
        id: createId('med'),
        name: `${businessName} Detail Visual`,
        dataUrl: secondaryImage,
        mimeType: 'image/svg+xml',
        category: 'starter',
        createdAt: now,
      },
    ],
    savedPalettes: [
      {
        id: createId('pal'),
        name: `${businessName} Palette`,
        colors: [colors.background, colors.surface, colors.primary, colors.accent, colors.text],
        createdAt: now,
      },
    ],
    timelines: [{ id: createId('tl'), name: 'Page Entrance Sequence', steps: [] }],
    shareSettings: { publicUrl: '' },
    aiMetadata: {
      generatedAt: now,
      engine: engineLabel,
      prompt: input.aiPrompt,
      description: input.websiteDescription,
      targetAudience: input.targetAudience,
      specialRequirements: input.specialRequirements,
    },
  };
}

export async function generateWebsiteWithAi(
  input: AiGenerationInput
): Promise<{ project: WebsiteProject; engineLabel: string }> {
  input.onProgress?.(
    'Analyzing description',
    'Parsing business purpose, required pages, sections, and design preferences...'
  );

  if (input.providerConfig.provider === 'local-synthesizer') {
    input.onProgress?.(
      'Composing architecture',
      'Building layout, navigation, sections, typography, and colour system...'
    );
    const plan = synthesizePlanFromPrompt(input);
    const engineLabel = 'Local Prompt Synthesizer (Offline)';
    input.onProgress?.(
      'Finalizing workspace',
      'Preparing generated pages and assets for the visual editor...'
    );
    return {
      project: materializePlanToProject(plan, input, engineLabel),
      engineLabel,
    };
  }

  input.onProgress?.(
    'Calling AI model',
    'Generating custom page layouts and content with selected free-tier engine...'
  );

  const systemPrompt = `You are a senior web architect. Return ONLY valid JSON matching this schema:
{
  "presetStyle": "minimal|modern|corporate|luxury|editorial|creative|elegant|bold|ecommerce|dark|light",
  "navVariant": "standard|transparent|sticky|sidebar|mobile",
  "footerVariant": "simple|multi-column|social|contact",
  "catalogueVariant": "grid|list|masonry|featured|horizontal|category",
  "typographyTone": "editorial|industrial|modern|classic",
  "heroMotif": "editorial|grid|arch|waves|frame",
  "footerDescription": "string",
  "pages": [
    {
      "title": "Home",
      "pageType": "home|about|products|services|contact|gallery|faq|custom",
      "isHome": true,
      "sections": [
        {
          "type": "hero|about|features|services|products|faq|contact|newsletter|cta|gallery",
          "variant": "string",
          "name": "string",
          "heading": "string",
          "subheading": "string",
          "body": "string",
          "badge": "string",
          "primaryCtaLabel": "string",
          "secondaryCtaLabel": "string",
          "includeImage": true,
          "backgroundStyle": "default|surface|dark-contrast|gradient",
          "items": [{ "title": "string", "subtitle": "string", "description": "string", "meta": "string" }],
          "faqs": [{ "question": "string", "answer": "string" }]
        }
      ]
    }
  ],
  "products": [{ "name": "string", "category": "string", "description": "string", "labels": ["string"], "specs": "string", "price": 25 }]
}
STRICT RULES: Do NOT fabricate statistics, customer names, or testimonials. Only include factual sections requested by the user.`;

  const userPrompt = JSON.stringify({
    businessName: input.businessName,
    category: input.category,
    websiteDescription: input.websiteDescription,
    targetAudience: input.targetAudience,
    requiredPages: input.requiredPages,
    requiredSections: input.requiredSections,
    specialRequirements: input.specialRequirements,
    aiPrompt: input.aiPrompt,
    requestedColors: input.colors.useCustomColors ? input.colors : 'derive from prompt',
  });

  const rawPlan = (await callExternalLlmForJson(
    systemPrompt,
    userPrompt,
    input.providerConfig
  )) as Partial<AiComposedWebsitePlan>;

  if (!rawPlan || !Array.isArray(rawPlan.pages) || rawPlan.pages.length === 0) {
    throw new Error('AI response was missing generated pages.');
  }

  const fallback = synthesizePlanFromPrompt(input);
  const mergedPlan: AiComposedWebsitePlan = {
    presetStyle: rawPlan.presetStyle ?? fallback.presetStyle,
    navVariant: rawPlan.navVariant ?? fallback.navVariant,
    footerVariant: rawPlan.footerVariant ?? fallback.footerVariant,
    catalogueVariant: rawPlan.catalogueVariant ?? fallback.catalogueVariant,
    typographyTone: rawPlan.typographyTone ?? fallback.typographyTone,
    heroMotif: rawPlan.heroMotif ?? fallback.heroMotif,
    footerDescription: rawPlan.footerDescription ?? fallback.footerDescription,
    pages: rawPlan.pages,
    products: Array.isArray(rawPlan.products) ? rawPlan.products : fallback.products,
  };

  const engineLabel =
    input.providerConfig.provider === 'gemini'
      ? 'Google Gemini Free Tier'
      : input.providerConfig.provider === 'groq'
      ? 'Groq Free Tier'
      : 'Local Ollama';

  return {
    project: materializePlanToProject(mergedPlan, input, engineLabel),
    engineLabel,
  };
}

export interface AiEditResult {
  project: WebsiteProject;
  summary: string;
  engineLabel: string;
}

/**
 * Modifies an existing WebsiteProject in place based on a natural-language instruction,
 * preserving unrelated sections, manual edits, and user settings.
 */
export async function editWebsiteWithAi(
  project: WebsiteProject,
  activePageId: string,
  instruction: string,
  providerConfig: AiProviderConfig
): Promise<AiEditResult> {
  const trimmed = instruction.trim();
  if (!trimmed) {
    throw new Error('Enter an editing instruction.');
  }

  const lower = trimmed.toLowerCase();
  const cat = getCategoryTemplate(project.category);

  // If external LLM provider selected, request structured patch operations
  if (providerConfig.provider !== 'local-synthesizer') {
    const activePage = project.pages.find((p) => p.id === activePageId) ?? project.pages[0];
    const systemPrompt = `You are modifying an existing website JSON. Return ONLY valid JSON with optional keys:
{
  "summary": "1-sentence description of changes",
  "heroUpdate": { "heading": "string", "subheading": "string", "variant": "centered|split|full-image|gradient|showcase|minimal|promotional", "primaryCtaLabel": "string" },
  "footerVariant": "simple|multi-column|social|contact",
  "navVariant": "standard|transparent|sticky|sidebar|mobile",
  "themePreset": "minimal|modern|corporate|luxury|editorial|creative|elegant|bold|ecommerce|dark|light",
  "addSection": { "type": "services|features|about|gallery|products|faq|contact|cta", "heading": "string", "subheading": "string", "items": [{ "title": "string", "description": "string", "meta": "string" }] },
  "mobilePadding": "string"
}
Preserve all unrelated sections. Do NOT fabricate statistics or testimonials.`;

    const userPrompt = JSON.stringify({
      instruction: trimmed,
      projectName: project.name,
      currentPageTitle: activePage.title,
      existingSections: activePage.sections.map((s) => ({
        id: s.id,
        type: s.type,
        name: s.name,
        heading: s.content.heading,
      })),
    });

    const patch = (await callExternalLlmForJson(systemPrompt, userPrompt, providerConfig)) as {
      summary?: string;
      heroUpdate?: { heading?: string; subheading?: string; variant?: HeroVariant; primaryCtaLabel?: string };
      footerVariant?: FooterVariant;
      navVariant?: NavVariant;
      themePreset?: DesignPresetId;
      addSection?: {
        type: SectionType;
        heading: string;
        subheading?: string;
        items?: { title: string; description: string; meta?: string }[];
      };
      mobilePadding?: string;
    };

    let next: WebsiteProject = JSON.parse(JSON.stringify(project));
    if (patch.themePreset) {
      const preset = getPresetById(patch.themePreset);
      next.theme = {
        ...next.theme,
        presetId: preset.id,
        typography: { ...preset.typography },
      };
    }
    if (patch.navVariant) next.navigation.variant = patch.navVariant;
    if (patch.footerVariant) next.footer.variant = patch.footerVariant;

    next.pages = next.pages.map((pg) => {
      if (pg.id !== activePage.id) return pg;
      let sections = [...pg.sections];
      if (patch.heroUpdate) {
        sections = sections.map((s) =>
          s.type === 'hero'
            ? {
                ...s,
                variant: patch.heroUpdate?.variant ?? s.variant,
                content: {
                  ...s.content,
                  ...(patch.heroUpdate?.heading ? { heading: patch.heroUpdate.heading } : {}),
                  ...(patch.heroUpdate?.subheading ? { subheading: patch.heroUpdate.subheading } : {}),
                  ...(patch.heroUpdate?.primaryCtaLabel
                    ? { primaryCtaLabel: patch.heroUpdate.primaryCtaLabel }
                    : {}),
                },
              }
            : s
        );
      }
      if (patch.addSection) {
        const added = createSectionByType(patch.addSection.type, {
          businessName: project.name,
          categoryTemplate: cat,
          heroImage: project.mediaLibrary[0]?.dataUrl,
        });
        added.name = patch.addSection.heading;
        added.content.heading = patch.addSection.heading;
        if (patch.addSection.subheading) added.content.subheading = patch.addSection.subheading;
        if (patch.addSection.items) {
          added.content.items = patch.addSection.items.map((it) => ({
            id: createId('item'),
            title: it.title,
            description: it.description,
            meta: it.meta,
          }));
        }
        const contactIdx = sections.findIndex((s) => s.type === 'contact');
        if (contactIdx >= 0) sections.splice(contactIdx, 0, added);
        else sections.push(added);
      }
      if (patch.mobilePadding) {
        sections = sections.map((s) => ({
          ...s,
          styles: {
            ...s.styles,
            responsive: {
              ...(s.styles.responsive ?? {}),
              mobile: {
                ...(s.styles.responsive?.mobile ?? {}),
                paddingTop: patch.mobilePadding,
                paddingBottom: patch.mobilePadding,
                paddingLeft: '16px',
                paddingRight: '16px',
              },
            },
          },
        }));
      }
      return { ...pg, sections };
    });

    const engineLabel =
      providerConfig.provider === 'gemini'
        ? 'Google Gemini Free Tier'
        : providerConfig.provider === 'groq'
        ? 'Groq Free Tier'
        : 'Local Ollama';

    return {
      project: next,
      summary: patch.summary || `Applied "${trimmed}" to ${activePage.title}.`,
      engineLabel,
    };
  }

  // Local Prompt Synthesizer in-place editor (preserves unrelated sections & manual edits)
  let next: WebsiteProject = JSON.parse(JSON.stringify(project));
  const changes: string[] = [];

  if (lower.includes('hero')) {
    next.pages = next.pages.map((pg) => {
      if (pg.id !== activePageId) return pg;
      return {
        ...pg,
        sections: pg.sections.map((s) => {
          if (s.type !== 'hero') return s;
          return {
            ...s,
            variant: lower.includes('centered')
              ? 'centered'
              : lower.includes('minimal')
              ? 'minimal'
              : 'showcase',
            content: {
              ...s.content,
              heading: `${project.name} — Crafted for Clarity & Performance`,
              subheading:
                s.content.subheading ||
                'Refined headline hierarchy, clear call to action, and balanced visual framing.',
            },
          };
        }),
      };
    });
    changes.push('Refined hero layout and headline focus');
  }

  if (lower.includes('add') && (lower.includes('section') || lower.includes('service') || lower.includes('faq') || lower.includes('gallery') || lower.includes('material'))) {
    const isManufacturing = lower.includes('manufactur') || lower.includes('stitch');
    const secType: SectionType = lower.includes('faq')
      ? 'faq'
      : lower.includes('gallery')
      ? 'gallery'
      : lower.includes('material')
      ? 'features'
      : lower.includes('about')
      ? 'about'
      : 'services';

    const newSec = createSectionByType(secType, {
      businessName: project.name,
      categoryTemplate: cat,
      heroImage: project.mediaLibrary[0]?.dataUrl,
      secondaryImage: project.mediaLibrary[1]?.dataUrl,
    });

    if (isManufacturing) {
      newSec.name = 'Manufacturing Services';
      newSec.content.heading = 'Manufacturing & Production Services';
      newSec.content.subheading = `Custom production workflows for ${project.name}.`;
      newSec.content.items = [
        {
          id: createId('item'),
          title: 'Bulk Cut & Sew Production',
          description: 'Consistent batch sizing, pattern grading, and inline seam verification.',
          meta: 'Bulk Orders',
        },
        {
          id: createId('item'),
          title: 'Custom Stitching & Finishing',
          description: 'Overlock, flatlock, embroidery placement, and branded packaging.',
          meta: 'Quality Checked',
        },
        {
          id: createId('item'),
          title: 'Material Sourcing',
          description: 'Traceable fabric weight selection and pre-production sample approval.',
          meta: 'Verified Mill Stock',
        },
      ];
    }

    next.pages = next.pages.map((pg) => {
      if (pg.id !== activePageId) return pg;
      const sections = [...pg.sections];
      const contactIdx = sections.findIndex((s) => s.type === 'contact');
      if (contactIdx >= 0) sections.splice(contactIdx, 0, newSec);
      else sections.push(newSec);
      return { ...pg, sections };
    });
    changes.push(`Added "${newSec.name}" section`);
  }

  if (lower.includes('footer')) {
    const targetFooter: FooterVariant = lower.includes('simple')
      ? 'simple'
      : lower.includes('contact')
      ? 'contact'
      : lower.includes('social')
      ? 'social'
      : project.footer.variant === 'multi-column'
      ? 'contact'
      : 'multi-column';
    next.footer = { ...next.footer, variant: targetFooter };
    changes.push(`Updated footer design to "${targetFooter}"`);
  }

  if (lower.includes('premium') || lower.includes('luxury') || lower.includes('editorial')) {
    next.theme = {
      ...next.theme,
      typography: {
        ...next.theme.typography,
        headingFont: FONT_OPTIONS[5].stack,
        headingScale: 1.14,
      },
    };
    next.pages = next.pages.map((pg) => {
      if (pg.id !== activePageId) return pg;
      return {
        ...pg,
        sections: pg.sections.map((s) => ({
          ...s,
          styles: {
            ...s.styles,
            paddingTop: '88px',
            paddingBottom: '88px',
          },
        })),
      };
    });
    changes.push('Applied editorial serif display typography and generous section spacing');
  }

  if (lower.includes('mobile') || lower.includes('responsive')) {
    next.pages = next.pages.map((pg) => {
      if (pg.id !== activePageId) return pg;
      return {
        ...pg,
        sections: pg.sections.map((s) => ({
          ...s,
          styles: {
            ...s.styles,
            responsive: {
              ...(s.styles.responsive ?? {}),
              mobile: {
                ...(s.styles.responsive?.mobile ?? {}),
                paddingTop: '44px',
                paddingBottom: '44px',
                paddingLeft: '16px',
                paddingRight: '16px',
              },
            },
          },
        })),
      };
    });
    changes.push('Tuned mobile breakpoint spacing and padding overrides');
  }

  if (changes.length === 0) {
    // General polish: refine subheading or add requested note cleanly without overwriting user edits
    next.pages = next.pages.map((pg) => {
      if (pg.id !== activePageId) return pg;
      return {
        ...pg,
        sections: pg.sections.map((s, idx) =>
          idx === 0
            ? {
                ...s,
                content: {
                  ...s.content,
                  subheading: `${s.content.subheading ? `${s.content.subheading} ` : ''}(Updated: ${trimmed})`,
                },
              }
            : s
        ),
      };
    });
    changes.push(`Applied instruction "${trimmed}" to active page`);
  }

  return {
    project: next,
    summary: changes.join('; '),
    engineLabel: 'Local Prompt Synthesizer (Offline)',
  };
}

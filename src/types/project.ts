export type BusinessCategoryId =
  | 'fashion'
  | 'grocery'
  | 'electronics'
  | 'restaurants'
  | 'bakeries'
  | 'jewellery'
  | 'cosmetics'
  | 'furniture'
  | 'footwear'
  | 'books'
  | 'gifts'
  | 'pharmacy'
  | 'hardware'
  | 'sports'
  | 'toys'
  | 'appliances'
  | 'pets'
  | 'handicrafts'
  | 'automotive'
  | 'retail'
  | 'services'
  | 'portfolio'
  | 'education'
  | 'custom';

export type DesignPresetId =
  | 'minimal'
  | 'modern'
  | 'corporate'
  | 'luxury'
  | 'editorial'
  | 'creative'
  | 'elegant'
  | 'bold'
  | 'ecommerce'
  | 'dark'
  | 'light';

export type StartingDesignVariant = 'editorial' | 'showcase' | 'classic';

export type DeviceBreakpoint = 'desktop' | 'laptop' | 'tablet' | 'mobile';

export type AppThemeMode = 'dark' | 'light';

export type ProjectStatus = 'draft' | 'ready' | 'exported';

export type PageType =
  | 'home'
  | 'about'
  | 'products'
  | 'services'
  | 'contact'
  | 'gallery'
  | 'faq'
  | 'custom';

export type NavVariant =
  | 'standard'
  | 'transparent'
  | 'sticky'
  | 'sidebar'
  | 'mobile';

export type FooterVariant =
  | 'simple'
  | 'multi-column'
  | 'social'
  | 'contact';

export type SectionType =
  | 'hero'
  | 'about'
  | 'features'
  | 'services'
  | 'testimonials'
  | 'team'
  | 'stats'
  | 'faq'
  | 'contact'
  | 'newsletter'
  | 'cta'
  | 'gallery'
  | 'products'
  | 'container';

export type HeroVariant =
  | 'centered'
  | 'split'
  | 'full-image'
  | 'gradient'
  | 'showcase'
  | 'minimal'
  | 'promotional';

export type ProductCatalogueVariant =
  | 'grid'
  | 'list'
  | 'masonry'
  | 'featured'
  | 'horizontal'
  | 'category';

export type CustomBlockType =
  | 'button'
  | 'card'
  | 'text'
  | 'image'
  | 'icon'
  | 'divider'
  | 'container'
  | 'form'
  | 'badge'
  | 'info-panel';

export type PatternId =
  | 'dots'
  | 'grid'
  | 'diagonal-lines'
  | 'horizontal-lines'
  | 'vertical-lines'
  | 'waves'
  | 'zigzag'
  | 'circles'
  | 'hexagons'
  | 'triangles'
  | 'checkerboard'
  | 'concentric-circles'
  | 'geometric'
  | 'abstract'
  | 'organic';

export type TextureId =
  | 'paper'
  | 'grain'
  | 'noise'
  | 'fabric'
  | 'marble'
  | 'concrete'
  | 'sand'
  | 'abstract-texture';

export type BlendMode =
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'soft-light'
  | 'darken'
  | 'lighten';

export interface GradientStop {
  id: string;
  color: string;
  opacity: number; // 0 to 1
  position: number; // 0 to 100
}

export interface BackgroundLayer {
  id: string;
  type: 'solid' | 'gradient' | 'pattern' | 'texture' | 'image' | 'overlay';
  name: string;
  visible: boolean;
  opacity: number; // 0 to 1
  blendMode: BlendMode;
  // Solid / Overlay
  color?: string;
  // Gradient
  gradientType?: 'linear' | 'radial' | 'conic';
  angle?: number;
  gradientPosition?: string;
  stops?: GradientStop[];
  // Pattern
  patternId?: PatternId;
  patternColor?: string;
  patternSize?: number;
  patternSpacing?: number;
  patternRotation?: number;
  // Texture
  textureId?: TextureId;
  textureScale?: number;
  textureIntensity?: number;
  textureTint?: string;
  // Image
  imageSrc?: string;
  imagePosition?: string;
  imageSize?: 'cover' | 'contain' | 'auto';
  imageRepeat?: 'no-repeat' | 'repeat' | 'repeat-x' | 'repeat-y';
  imageBlur?: number;
  imageBrightness?: number;
  imageContrast?: number;
  overlayColor?: string;
  overlayOpacity?: number;
}

export interface BackgroundConfig {
  layers: BackgroundLayer[];
}

export type AnimationCategory =
  | 'none'
  | 'entrance'
  | 'exit'
  | 'text'
  | 'hover'
  | 'scroll'
  | 'image'
  | 'background'
  | 'button'
  | 'card'
  | 'navigation'
  | 'micro';

export type AnimationTrigger = 'onLoad' | 'onScroll' | 'onHover' | 'onClick' | 'loop';

export interface AnimationConfig {
  category: AnimationCategory;
  animationId: string;
  duration: number; // ms
  delay: number; // ms
  easing: string;
  direction: 'normal' | 'reverse' | 'alternate';
  repeat: '1' | '2' | '3' | 'infinite';
  speed: number; // multiplier 0.25 to 3
  trigger: AnimationTrigger;
  distance: number; // px
  scale: number;
  rotation: number; // deg
  opacity: number; // 0 to 1
  blur: number; // px
  stagger: number; // ms
}

export interface ResponsiveStyleOverride {
  width?: string;
  height?: string;
  minWidth?: string;
  maxWidth?: string;
  minHeight?: string;
  maxHeight?: string;
  marginTop?: string;
  marginRight?: string;
  marginBottom?: string;
  marginLeft?: string;
  paddingTop?: string;
  paddingRight?: string;
  paddingBottom?: string;
  paddingLeft?: string;
  display?: 'block' | 'flex' | 'grid' | 'inline-flex' | 'none';
  flexDirection?: 'row' | 'column' | 'row-reverse' | 'column-reverse';
  justifyContent?: 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around';
  alignItems?: 'flex-start' | 'center' | 'flex-end' | 'stretch';
  gap?: string;
  gridColumns?: number;
  position?: 'static' | 'relative' | 'sticky';
  zIndex?: number;
  textAlign?: 'left' | 'center' | 'right' | 'justify';
  alignSelf?: 'auto' | 'flex-start' | 'center' | 'flex-end' | 'stretch';
  // Typography
  fontFamily?: string;
  fontSize?: string;
  fontWeight?: string;
  lineHeight?: string;
  letterSpacing?: string;
  textDecoration?: 'none' | 'underline' | 'line-through';
  textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  color?: string;
  // Appearance
  backgroundColor?: string;
  borderWidth?: string;
  borderStyle?: 'none' | 'solid' | 'dashed' | 'dotted';
  borderColor?: string;
  borderRadius?: string;
  boxShadow?: string;
  opacity?: number;
  hoverBg?: string;
  hoverColor?: string;
  hoverScale?: number;
  // Embedded studio configs
  background?: BackgroundConfig;
  animation?: AnimationConfig;
  hidden?: boolean;
}

export interface ElementStyleProps extends ResponsiveStyleOverride {
  responsive?: Partial<Record<'laptop' | 'tablet' | 'mobile', ResponsiveStyleOverride>>;
}

export interface CustomBlock {
  id: string;
  type: CustomBlockType;
  name: string;
  locked?: boolean;
  hidden?: boolean;
  groupId?: string;
  children?: CustomBlock[];
  content: {
    text?: string;
    subtext?: string;
    label?: string;
    href?: string;
    src?: string;
    alt?: string;
    iconName?: string;
    badgeTone?: 'neutral' | 'accent' | 'success' | 'warning';
    formFields?: { id: string; label: string; type: 'text' | 'email' | 'textarea'; required?: boolean }[];
    formSubmitLabel?: string;
  };
  styles: ElementStyleProps;
}

export interface SectionItem {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  image?: string;
  icon?: string;
  meta?: string;
  badge?: string;
  href?: string;
}

export interface SectionStat {
  id: string;
  value: string;
  label: string;
  detail?: string;
}

export interface SectionFaq {
  id: string;
  question: string;
  answer: string;
}

export interface SectionContent {
  badge?: string;
  heading?: string;
  subheading?: string;
  body?: string;
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  image?: string;
  imageAlt?: string;
  items?: SectionItem[];
  stats?: SectionStat[];
  faqs?: SectionFaq[];
  galleryImages?: { id: string; src: string; alt: string; caption?: string }[];
  email?: string;
  phone?: string;
  address?: string;
  hours?: string;
  formFields?: { id: string; label: string; type: 'text' | 'email' | 'tel' | 'textarea'; placeholder?: string }[];
  formSubmitLabel?: string;
  catalogueLimit?: number;
  catalogueCategoryFilter?: string;
}

export interface WebsiteSection {
  id: string;
  type: SectionType;
  variant: string;
  name: string;
  visible: boolean;
  locked: boolean;
  content: SectionContent;
  styles: ElementStyleProps;
  elementOverrides: Record<string, ElementStyleProps>;
  blocks: CustomBlock[];
}

export interface WebsitePage {
  id: string;
  title: string;
  slug: string;
  pageType: PageType;
  isHome: boolean;
  visibleInNav: boolean;
  background?: BackgroundConfig;
  themeOverride?: Partial<ThemeColors>;
  sections: WebsiteSection[];
}

export interface ProductItem {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  category: string;
  labels: string[];
  featured: boolean;
  visible: boolean;
  image: string;
  order: number;
  specs?: string;
}

export interface MediaAsset {
  id: string;
  name: string;
  dataUrl: string;
  mimeType: string;
  category: 'upload' | 'starter';
  createdAt: string;
}

export interface SavedPalette {
  id: string;
  name: string;
  colors: string[];
  createdAt: string;
}

export interface TimelineStep {
  id: string;
  targetType: 'section' | 'element' | 'block';
  sectionId: string;
  elementKey?: string;
  blockId?: string;
  targetLabel: string;
  startTimeMs: number;
  animation: AnimationConfig;
}

export interface TimelineSequence {
  id: string;
  name: string;
  steps: TimelineStep[];
}

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  mutedText: string;
  border: string;
}

export interface ThemeTypography {
  headingFont: string;
  bodyFont: string;
  buttonFont: string;
  navFont: string;
  headingScale: number; // 0.85 to 1.35
  bodySize: number; // px, 14 to 20
}

export interface WebsiteTheme {
  presetId: DesignPresetId;
  mode: 'light' | 'dark';
  colors: ThemeColors;
  typography: ThemeTypography;
  siteBackground: BackgroundConfig;
}

export interface NavigationConfig {
  variant: NavVariant;
  logoText: string;
  logoImage?: string;
  ctaLabel: string;
  ctaHref: string;
  showCta: boolean;
  styles: ElementStyleProps;
}

export interface FooterColumn {
  id: string;
  title: string;
  links: { id: string; label: string; href: string }[];
}

export interface FooterConfig {
  variant: FooterVariant;
  brandDescription: string;
  copyright: string;
  email: string;
  phone: string;
  address: string;
  columns: FooterColumn[];
  socialLinks: { id: string; platform: string; url: string }[];
  styles: ElementStyleProps;
}

export interface ShareSettings {
  publicUrl: string;
  lastValidatedAt?: string;
}

export interface AiProjectMetadata {
  generatedAt: string;
  engine: string;
  prompt: string;
  description?: string;
  targetAudience?: string;
  specialRequirements?: string;
}

export interface WebsiteProject {
  schemaVersion: 1;
  id: string;
  name: string;
  category: BusinessCategoryId;
  startingDesign: StartingDesignVariant;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  theme: WebsiteTheme;
  navigation: NavigationConfig;
  footer: FooterConfig;
  pages: WebsitePage[];
  products: ProductItem[];
  mediaLibrary: MediaAsset[];
  savedPalettes: SavedPalette[];
  timelines: TimelineSequence[];
  shareSettings: ShareSettings;
  aiMetadata?: AiProjectMetadata;
}

export type SelectionTarget =
  | { kind: 'site' }
  | { kind: 'page'; pageId: string }
  | { kind: 'navigation' }
  | { kind: 'footer' }
  | { kind: 'section'; pageId: string; sectionId: string }
  | { kind: 'element'; pageId: string; sectionId: string; elementKey: string; label: string }
  | { kind: 'block'; pageId: string; sectionId: string; blockId: string };

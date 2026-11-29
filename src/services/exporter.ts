import JSZip from 'jszip';
import QRCode from 'qrcode';
import {
  CustomBlock,
  ElementStyleProps,
  ProductItem,
  ResponsiveStyleOverride,
  WebsitePage,
  WebsiteProject,
  WebsiteSection,
} from '../types/project';
import {
  compileBackgroundToCss,
  serializeBackgroundCssDeclarations,
} from '../data/backgrounds';
import { GENERATED_ANIMATION_CSS, getAnimationRuntimeProps } from '../data/animations';
import { FONT_OPTIONS } from '../data/themes';
import { createId, slugify } from '../utils/id';

function escapeHtml(str: string | undefined): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function styleObjToInline(style?: ResponsiveStyleOverride): string {
  if (!style) return '';
  const rules: string[] = [];
  const map: [keyof ResponsiveStyleOverride, string][] = [
    ['width', 'width'],
    ['height', 'height'],
    ['minWidth', 'min-width'],
    ['maxWidth', 'max-width'],
    ['minHeight', 'min-height'],
    ['maxHeight', 'max-height'],
    ['marginTop', 'margin-top'],
    ['marginRight', 'margin-right'],
    ['marginBottom', 'margin-bottom'],
    ['marginLeft', 'margin-left'],
    ['paddingTop', 'padding-top'],
    ['paddingRight', 'padding-right'],
    ['paddingBottom', 'padding-bottom'],
    ['paddingLeft', 'padding-left'],
    ['display', 'display'],
    ['flexDirection', 'flex-direction'],
    ['justifyContent', 'justify-content'],
    ['alignItems', 'align-items'],
    ['gap', 'gap'],
    ['position', 'position'],
    ['textAlign', 'text-align'],
    ['alignSelf', 'align-self'],
    ['fontFamily', 'font-family'],
    ['fontSize', 'font-size'],
    ['fontWeight', 'font-weight'],
    ['lineHeight', 'line-height'],
    ['letterSpacing', 'letter-spacing'],
    ['textDecoration', 'text-decoration'],
    ['textTransform', 'text-transform'],
    ['color', 'color'],
    ['backgroundColor', 'background-color'],
    ['borderWidth', 'border-width'],
    ['borderStyle', 'border-style'],
    ['borderColor', 'border-color'],
    ['borderRadius', 'border-radius'],
    ['boxShadow', 'box-shadow'],
  ];

  for (const [key, cssProp] of map) {
    const val = style[key];
    if (val !== undefined && val !== '') {
      rules.push(`${cssProp}: ${val};`);
    }
  }
  if (style.zIndex !== undefined) rules.push(`z-index: ${style.zIndex};`);
  if (style.opacity !== undefined) rules.push(`opacity: ${style.opacity};`);
  if (style.hidden) rules.push('display: none;');
  if (style.background) {
    const bgCss = serializeBackgroundCssDeclarations(style.background);
    if (bgCss) rules.push(bgCss);
  }
  return rules.join(' ');
}

export function validateAndParseProjectJson(rawText: string):
  | { ok: true; project: WebsiteProject }
  | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'Invalid JSON syntax. Please select a valid .wpc.json project file.' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Project file must contain a JSON object.' };
  }

  const candidate = parsed as Partial<WebsiteProject>;
  if (!candidate.name || typeof candidate.name !== 'string') {
    return { ok: false, error: 'Missing required field: project "name".' };
  }
  if (!candidate.theme || !candidate.theme.colors || !candidate.theme.typography) {
    return { ok: false, error: 'Missing required "theme" configuration (colors and typography).' };
  }
  if (!Array.isArray(candidate.pages) || candidate.pages.length === 0) {
    return { ok: false, error: 'Project must include at least one page in "pages".' };
  }
  for (const page of candidate.pages) {
    if (!page.id || !page.title || !Array.isArray(page.sections)) {
      return { ok: false, error: 'One or more pages are missing required fields (id, title, sections).' };
    }
  }

  const normalized: WebsiteProject = {
    ...(candidate as WebsiteProject),
    schemaVersion: 1,
    id: createId('proj'),
    createdAt: candidate.createdAt ?? new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    products: Array.isArray(candidate.products) ? candidate.products : [],
    mediaLibrary: Array.isArray(candidate.mediaLibrary) ? candidate.mediaLibrary : [],
    savedPalettes: Array.isArray(candidate.savedPalettes) ? candidate.savedPalettes : [],
    timelines: Array.isArray(candidate.timelines) ? candidate.timelines : [],
    shareSettings: candidate.shareSettings ?? { publicUrl: '' },
  };

  return { ok: true, project: normalized };
}

function collectGoogleFontsLink(project: WebsiteProject): string {
  const used = new Set<string>([
    project.theme.typography.headingFont,
    project.theme.typography.bodyFont,
    project.theme.typography.buttonFont,
    project.theme.typography.navFont,
  ]);
  const queries = FONT_OPTIONS.filter((f) => used.has(f.stack) && f.googleQuery).map(
    (f) => `family=${f.googleQuery}`
  );
  if (queries.length === 0) return '';
  return `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${queries.join('&')}&display=swap">`;
}

function buildResponsiveCss(project: WebsiteProject): string {
  const rules: string[] = [];

  const emitOverrides = (selector: string, styles?: ElementStyleProps) => {
    if (!styles?.responsive) return;
    const bpMap: { key: 'laptop' | 'tablet' | 'mobile'; maxWidth: number }[] = [
      { key: 'laptop', maxWidth: 1280 },
      { key: 'tablet', maxWidth: 768 },
      { key: 'mobile', maxWidth: 480 },
    ];
    for (const bp of bpMap) {
      const ov = styles.responsive[bp.key];
      if (ov) {
        const decl = styleObjToInline(ov);
        if (decl) {
          rules.push(`@media (max-width: ${bp.maxWidth}px) { ${selector} { ${decl} } }`);
        }
      }
    }
  };

  emitOverrides('.wpc-nav', project.navigation.styles);
  emitOverrides('.wpc-footer', project.footer.styles);
  for (const page of project.pages) {
    for (const sec of page.sections) {
      emitOverrides(`[data-section-id="${sec.id}"]`, sec.styles);
      for (const [elKey, elStyle] of Object.entries(sec.elementOverrides ?? {})) {
        emitOverrides(`[data-element-id="${sec.id}:${elKey}"]`, elStyle);
      }
    }
  }
  return rules.join('\n');
}

function buildSiteStylesheet(project: WebsiteProject): string {
  const { colors, typography } = project.theme;
  const siteBg = serializeBackgroundCssDeclarations(project.theme.siteBackground);

  return `
:root {
  --wpc-primary: ${colors.primary};
  --wpc-secondary: ${colors.secondary};
  --wpc-accent: ${colors.accent};
  --wpc-bg: ${colors.background};
  --wpc-surface: ${colors.surface};
  --wpc-text: ${colors.text};
  --wpc-muted: ${colors.mutedText};
  --wpc-border: ${colors.border};
  --wpc-font-heading: ${typography.headingFont};
  --wpc-font-body: ${typography.bodyFont};
  --wpc-font-button: ${typography.buttonFont};
  --wpc-font-nav: ${typography.navFont};
  --wpc-heading-scale: ${typography.headingScale};
  --wpc-body-size: ${typography.bodySize}px;
}
*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  color: var(--wpc-text);
  background-color: var(--wpc-bg);
  ${siteBg}
  font-family: var(--wpc-font-body);
  font-size: var(--wpc-body-size);
  line-height: 1.6;
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
}
img { max-width: 100%; height: auto; display: block; }
a { color: inherit; text-decoration: none; }
h1, h2, h3, h4 { font-family: var(--wpc-font-heading); line-height: 1.15; letter-spacing: -0.025em; margin: 0 0 0.6em; }
h1 { font-size: calc(2.75rem * var(--wpc-heading-scale)); }
h2 { font-size: calc(2rem * var(--wpc-heading-scale)); }
h3 { font-size: calc(1.35rem * var(--wpc-heading-scale)); }
p { margin: 0 0 1em; color: var(--wpc-muted); }
.wpc-container { width: 100%; max-width: 1180px; margin: 0 auto; }
.wpc-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  padding: 12px 22px; border-radius: 8px; font-family: var(--wpc-font-button);
  font-size: 0.9375rem; font-weight: 600; cursor: pointer; border: 1px solid transparent;
  transition: transform 180ms ease, opacity 180ms ease, background-color 180ms ease;
}
.wpc-btn-primary { background-color: var(--wpc-accent); color: #ffffff; }
.wpc-btn-secondary { background-color: transparent; border-color: var(--wpc-border); color: var(--wpc-text); }
.wpc-btn:hover { opacity: 0.92; transform: translateY(-1px); }
.wpc-nav {
  width: 100%; border-bottom: 1px solid var(--wpc-border); background-color: var(--wpc-surface);
  font-family: var(--wpc-font-nav); z-index: 40;
}
.wpc-nav.sticky { position: sticky; top: 0; }
.wpc-nav.transparent { background-color: transparent; border-bottom-color: transparent; }
.wpc-nav-inner { display: flex; align-items: center; justify-content: space-between; padding: 16px 24px; max-width: 1180px; margin: 0 auto; gap: 20px; }
.wpc-nav-links { display: flex; align-items: center; gap: 24px; flex-wrap: wrap; }
.wpc-nav-link { font-size: 0.9375rem; font-weight: 500; color: var(--wpc-muted); }
.wpc-nav-link.active, .wpc-nav-link:hover { color: var(--wpc-text); }
.wpc-mobile-toggle { display: none; background: transparent; border: 1px solid var(--wpc-border); color: var(--wpc-text); padding: 8px 12px; border-radius: 6px; cursor: pointer; }
.wpc-mobile-drawer { display: none; flex-direction: column; gap: 12px; padding: 16px 24px 20px; border-top: 1px solid var(--wpc-border); background: var(--wpc-surface); }
.wpc-mobile-drawer.open { display: flex; }
.wpc-section { position: relative; width: 100%; overflow: hidden; }
.wpc-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 36px; align-items: center; }
.wpc-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; }
.wpc-grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 20px; }
.wpc-card { background-color: var(--wpc-surface); border: 1px solid var(--wpc-border); border-radius: 12px; padding: 24px; }
.wpc-badge { display: inline-flex; padding: 4px 10px; border-radius: 999px; font-size: 0.75rem; font-weight: 600; background: color-mix(in srgb, var(--wpc-accent) 14%, transparent); color: var(--wpc-accent); }
.wpc-product-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 20px; }
.wpc-product-list { display: flex; flex-direction: column; gap: 16px; }
.wpc-product-masonry { column-count: 3; column-gap: 20px; }
.wpc-product-masonry > .wpc-card { break-inside: avoid; margin-bottom: 20px; }
.wpc-product-horizontal { display: flex; gap: 18px; overflow-x: auto; padding-bottom: 10px; }
.wpc-product-horizontal > .wpc-card { min-width: 270px; flex: 0 0 auto; }
.wpc-faq-item { border: 1px solid var(--wpc-border); border-radius: 10px; background: var(--wpc-surface); margin-bottom: 12px; overflow: hidden; }
.wpc-faq-btn { width: 100%; text-align: left; padding: 16px 20px; background: transparent; border: 0; color: var(--wpc-text); font-weight: 600; font-size: 1rem; cursor: pointer; display: flex; justify-content: space-between; align-items: center; }
.wpc-faq-body { padding: 0 20px 16px; color: var(--wpc-muted); display: none; }
.wpc-faq-item.open .wpc-faq-body { display: block; }
.wpc-input { width: 100%; padding: 11px 14px; border-radius: 8px; border: 1px solid var(--wpc-border); background: var(--wpc-bg); color: var(--wpc-text); font-family: inherit; font-size: 0.9375rem; }
.wpc-footer { border-top: 1px solid var(--wpc-border); background: var(--wpc-surface); padding: 56px 24px 36px; }
.wpc-filter-pills { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 20px; }
.wpc-filter-pill { padding: 6px 14px; border-radius: 999px; border: 1px solid var(--wpc-border); background: var(--wpc-surface); color: var(--wpc-muted); cursor: pointer; font-size: 0.875rem; }
.wpc-filter-pill.active { background: var(--wpc-accent); color: #fff; border-color: var(--wpc-accent); }
${GENERATED_ANIMATION_CSS}
@media (max-width: 900px) {
  .wpc-grid-3, .wpc-grid-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .wpc-product-masonry { column-count: 2; }
}
@media (max-width: 768px) {
  h1 { font-size: calc(2rem * var(--wpc-heading-scale)); }
  h2 { font-size: calc(1.6rem * var(--wpc-heading-scale)); }
  .wpc-grid-2, .wpc-grid-3, .wpc-grid-4 { grid-template-columns: 1fr; }
  .wpc-product-masonry { column-count: 1; }
  .wpc-nav-links, .wpc-nav-cta { display: none; }
  .wpc-mobile-toggle { display: inline-flex; }
}
${buildResponsiveCss(project)}
`;
}

function renderCustomBlockHtml(
  block: CustomBlock,
  resolveImg: (src?: string) => string
): string {
  if (block.hidden || block.styles.hidden) return '';
  const anim = getAnimationRuntimeProps(block.styles.animation);
  const inline = styleObjToInline(block.styles);
  const animStyle = Object.entries(anim.style)
    .map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}: ${v};`)
    .join(' ');
  const attrs = Object.entries(anim.dataAttrs)
    .map(([k, v]) => `${k}="${escapeHtml(v)}"`)
    .join(' ');
  const combinedStyle = `${inline} ${animStyle}`.trim();

  switch (block.type) {
    case 'button':
      return `<a href="${escapeHtml(block.content.href || '#')}" class="wpc-btn ${anim.className}" style="${combinedStyle}" ${attrs}>${escapeHtml(block.content.label || 'Button')}</a>`;
    case 'text':
      return `<p class="${anim.className}" style="${combinedStyle}" ${attrs}>${escapeHtml(block.content.text)}</p>`;
    case 'image':
      return `<img src="${escapeHtml(resolveImg(block.content.src))}" alt="${escapeHtml(block.content.alt || '')}" class="${anim.className}" style="${combinedStyle}" ${attrs} />`;
    case 'divider':
      return `<hr class="${anim.className}" style="border:0; ${combinedStyle}" ${attrs} />`;
    case 'badge':
      return `<span class="wpc-badge ${anim.className}" style="${combinedStyle}" ${attrs}>${escapeHtml(block.content.label)}</span>`;
    case 'info-panel':
    case 'card':
      return `<div class="wpc-card ${anim.className}" style="${combinedStyle}" ${attrs}><h4>${escapeHtml(block.content.text)}</h4><p>${escapeHtml(block.content.subtext)}</p></div>`;
    case 'container':
      return `<div class="${anim.className}" style="${combinedStyle}" ${attrs}>${(block.children ?? []).map((c) => renderCustomBlockHtml(c, resolveImg)).join('')}</div>`;
    case 'form':
      return `<form class="wpc-card wpc-enquiry-form ${anim.className}" style="${combinedStyle}" ${attrs}><h4>${escapeHtml(block.content.text || 'Enquiry')}</h4>${(block.content.formFields ?? []).map((f) => `<div style="margin-bottom:10px;"><label style="display:block;font-size:0.875rem;margin-bottom:4px;">${escapeHtml(f.label)}</label>${f.type === 'textarea' ? '<textarea class="wpc-input" rows="3"></textarea>' : `<input class="wpc-input" type="${escapeHtml(f.type)}" />`}</div>`).join('')}<button type="submit" class="wpc-btn wpc-btn-primary">${escapeHtml(block.content.formSubmitLabel || 'Submit')}</button><div class="wpc-form-status" style="margin-top:8px;font-size:0.875rem;"></div></form>`;
    default:
      return `<div class="${anim.className}" style="${combinedStyle}" ${attrs}>${escapeHtml(block.content.text || block.name)}</div>`;
  }
}

function renderProductsHtml(
  products: ProductItem[],
  variant: string,
  resolveImg: (src?: string) => string
): string {
  const visible = products.filter((p) => p.visible).sort((a, b) => a.order - b.order);
  if (visible.length === 0) return '<p>No products added yet.</p>';

  const categories = Array.from(new Set(visible.map((p) => p.category)));
  const filterHtml = `<div class="wpc-filter-pills"><button class="wpc-filter-pill active" data-cat="all">All</button>${categories.map((c) => `<button class="wpc-filter-pill" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}</div>`;

  const containerClass =
    variant === 'list'
      ? 'wpc-product-list'
      : variant === 'masonry'
      ? 'wpc-product-masonry'
      : variant === 'horizontal'
      ? 'wpc-product-horizontal'
      : 'wpc-product-grid';

  const cards = visible
    .map(
      (p) => `
      <article class="wpc-card wpc-product-card" data-category="${escapeHtml(p.category)}" style="${variant === 'list' ? 'display:flex;gap:20px;align-items:center;' : ''}">
        <img src="${escapeHtml(resolveImg(p.image))}" alt="${escapeHtml(p.name)}" style="${variant === 'list' ? 'width:130px;height:100px;object-fit:cover;border-radius:8px;flex-shrink:0;' : 'width:100%;height:190px;object-fit:cover;border-radius:8px;margin-bottom:14px;'}" />
        <div style="flex:1;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
            <h3 style="margin-bottom:4px;font-size:1.1rem;">${escapeHtml(p.name)}</h3>
            <strong style="white-space:nowrap;">${escapeHtml(p.currency)}${p.price.toFixed(2)}</strong>
          </div>
          <div style="font-size:0.8rem;color:var(--wpc-muted);margin-bottom:8px;">${escapeHtml(p.category)}${p.specs ? ` · ${escapeHtml(p.specs)}` : ''}</div>
          <p style="font-size:0.9rem;margin-bottom:10px;">${escapeHtml(p.description)}</p>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">${p.labels.map((l) => `<span class="wpc-badge">${escapeHtml(l)}</span>`).join('')}</div>
        </div>
      </article>`
    )
    .join('');

  return `${filterHtml}<div class="${containerClass}">${cards}</div>`;
}

function renderSectionHtml(
  section: WebsiteSection,
  project: WebsiteProject,
  resolveImg: (src?: string) => string
): string {
  if (!section.visible || section.styles.hidden) return '';
  const anim = getAnimationRuntimeProps(section.styles.animation);
  const inline = styleObjToInline(section.styles);
  const bgInfo = compileBackgroundToCss(section.styles.background);
  const bgStyleStr = serializeBackgroundCssDeclarations(section.styles.background);
  const animStyleStr = Object.entries(anim.style)
    .map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}: ${v};`)
    .join(' ');
  const attrs = Object.entries(anim.dataAttrs)
    .map(([k, v]) => `${k}="${escapeHtml(v)}"`)
    .join(' ');

  const c = section.content;
  const elInline = (key: string) => styleObjToInline(section.elementOverrides?.[key]);

  let inner = '';
  switch (section.type) {
    case 'hero': {
      const isSplit = section.variant === 'split' || section.variant === 'showcase';
      const hasBgGrad = section.variant === 'gradient';
      const extraHeroStyle = hasBgGrad
        ? `background: linear-gradient(135deg, ${project.theme.colors.primary}, ${project.theme.colors.accent}); color: #fff;`
        : '';
      const textBlock = `
        <div>
          ${c.badge ? `<span class="wpc-badge" data-element-id="${section.id}:badge" style="margin-bottom:14px;${elInline('badge')}">${escapeHtml(c.badge)}</span>` : ''}
          <h1 data-element-id="${section.id}:heading" style="${elInline('heading')}">${escapeHtml(c.heading)}</h1>
          <p data-element-id="${section.id}:subheading" style="font-size:1.125rem;max-width:60ch;${elInline('subheading')}">${escapeHtml(c.subheading)}</p>
          <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:24px;${section.variant === 'centered' ? 'justify-content:center;' : ''}">
            ${c.primaryCtaLabel ? `<a href="${escapeHtml(c.primaryCtaHref || '#contact')}" class="wpc-btn wpc-btn-primary" data-element-id="${section.id}:primaryCta" style="${elInline('primaryCta')}">${escapeHtml(c.primaryCtaLabel)}</a>` : ''}
            ${c.secondaryCtaLabel ? `<a href="${escapeHtml(c.secondaryCtaHref || '#about')}" class="wpc-btn wpc-btn-secondary" data-element-id="${section.id}:secondaryCta" style="${elInline('secondaryCta')}">${escapeHtml(c.secondaryCtaLabel)}</a>` : ''}
          </div>
        </div>`;
      const imgBlock = c.image
        ? `<div><img src="${escapeHtml(resolveImg(c.image))}" alt="${escapeHtml(c.imageAlt || '')}" data-element-id="${section.id}:image" style="border-radius:14px;width:100%;object-fit:cover;${elInline('image')}" /></div>`
        : '';
      inner = isSplit
        ? `<div class="wpc-grid-2" style="${extraHeroStyle}">${textBlock}${imgBlock}</div>`
        : `<div style="${section.variant === 'centered' ? 'text-align:center;margin:0 auto;max-width:820px;' : ''}${extraHeroStyle}">${textBlock}${c.image && section.variant !== 'minimal' ? `<div style="margin-top:32px;">${imgBlock}</div>` : ''}</div>`;
      break;
    }
    case 'about':
      inner = `<div class="wpc-grid-2">
        <div>
          <h2 data-element-id="${section.id}:heading" style="${elInline('heading')}">${escapeHtml(c.heading)}</h2>
          <p data-element-id="${section.id}:body" style="${elInline('body')}">${escapeHtml(c.body)}</p>
          ${c.primaryCtaLabel ? `<a href="${escapeHtml(c.primaryCtaHref || '#contact')}" class="wpc-btn wpc-btn-secondary" style="margin-top:12px;">${escapeHtml(c.primaryCtaLabel)}</a>` : ''}
        </div>
        ${c.image ? `<img src="${escapeHtml(resolveImg(c.image))}" alt="${escapeHtml(c.imageAlt || '')}" style="border-radius:12px;width:100%;object-fit:cover;" />` : ''}
      </div>`;
      break;
    case 'features':
    case 'services':
    case 'testimonials':
    case 'team':
      inner = `
        <h2 data-element-id="${section.id}:heading" style="${elInline('heading')}">${escapeHtml(c.heading)}</h2>
        ${c.subheading ? `<p style="max-width:65ch;margin-bottom:28px;">${escapeHtml(c.subheading)}</p>` : ''}
        <div class="${(c.items?.length ?? 0) === 2 ? 'wpc-grid-2' : 'wpc-grid-3'}">
          ${(c.items ?? [])
            .map(
              (item) => `<div class="wpc-card">
                ${item.meta ? `<span class="wpc-badge" style="margin-bottom:10px;">${escapeHtml(item.meta)}</span>` : ''}
                <h3>${escapeHtml(item.title)}</h3>
                ${item.subtitle ? `<div style="font-size:0.85rem;color:var(--wpc-muted);margin-bottom:8px;">${escapeHtml(item.subtitle)}</div>` : ''}
                <p style="margin-bottom:0;">${escapeHtml(item.description)}</p>
              </div>`
            )
            .join('')}
        </div>`;
      break;
    case 'stats':
      inner = `<div class="wpc-grid-3">${(c.stats ?? [])
        .map(
          (st) => `<div class="wpc-card" style="text-align:center;">
            <div style="font-size:2.2rem;font-weight:700;color:var(--wpc-accent);font-family:var(--wpc-font-heading);">${escapeHtml(st.value)}</div>
            <div style="color:var(--wpc-muted);font-size:0.95rem;">${escapeHtml(st.label)}</div>
          </div>`
        )
        .join('')}</div>`;
      break;
    case 'products':
      inner = `
        <h2 data-element-id="${section.id}:heading" style="${elInline('heading')}">${escapeHtml(c.heading)}</h2>
        ${c.subheading ? `<p style="max-width:65ch;margin-bottom:24px;">${escapeHtml(c.subheading)}</p>` : ''}
        ${renderProductsHtml(project.products, section.variant, resolveImg)}`;
      break;
    case 'faq':
      inner = `
        <h2 data-element-id="${section.id}:heading" style="${elInline('heading')}">${escapeHtml(c.heading)}</h2>
        ${c.subheading ? `<p style="margin-bottom:24px;">${escapeHtml(c.subheading)}</p>` : ''}
        <div>${(c.faqs ?? [])
          .map(
            (f, idx) => `<div class="wpc-faq-item ${idx === 0 ? 'open' : ''}">
              <button type="button" class="wpc-faq-btn"><span>${escapeHtml(f.question)}</span><span>+</span></button>
              <div class="wpc-faq-body">${escapeHtml(f.answer)}</div>
            </div>`
          )
          .join('')}</div>`;
      break;
    case 'contact':
      inner = `<div class="wpc-grid-2">
        <div>
          <h2 data-element-id="${section.id}:heading" style="${elInline('heading')}">${escapeHtml(c.heading)}</h2>
          <p>${escapeHtml(c.subheading)}</p>
          <div class="wpc-card" style="margin-top:18px;">
            <div><strong>Address:</strong> ${escapeHtml(c.address)}</div>
            <div style="margin-top:8px;"><strong>Hours:</strong> ${escapeHtml(c.hours)}</div>
            <div style="margin-top:8px;"><strong>Email:</strong> ${escapeHtml(c.email)}</div>
            <div style="margin-top:8px;"><strong>Phone:</strong> ${escapeHtml(c.phone)}</div>
          </div>
        </div>
        <form class="wpc-card wpc-enquiry-form">
          <div style="margin-bottom:12px;"><label style="display:block;font-size:0.875rem;margin-bottom:4px;">Name</label><input class="wpc-input" required type="text" placeholder="Your name" /></div>
          <div style="margin-bottom:12px;"><label style="display:block;font-size:0.875rem;margin-bottom:4px;">Email</label><input class="wpc-input" required type="email" placeholder="you@example.com" /></div>
          <div style="margin-bottom:14px;"><label style="display:block;font-size:0.875rem;margin-bottom:4px;">Message</label><textarea class="wpc-input" required rows="4" placeholder="How can we help?"></textarea></div>
          <button type="submit" class="wpc-btn wpc-btn-primary">${escapeHtml(c.formSubmitLabel || 'Send Message')}</button>
          <div class="wpc-form-status" style="margin-top:10px;font-size:0.875rem;"></div>
        </form>
      </div>`;
      break;
    case 'newsletter':
      inner = `<div class="wpc-card" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:20px;">
        <div><h2 style="margin-bottom:6px;">${escapeHtml(c.heading)}</h2><p style="margin:0;">${escapeHtml(c.subheading)}</p></div>
        <form class="wpc-enquiry-form" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
          <input class="wpc-input" required type="email" placeholder="Enter your email" style="min-width:240px;width:auto;" />
          <button type="submit" class="wpc-btn wpc-btn-primary">${escapeHtml(c.primaryCtaLabel || 'Subscribe')}</button>
          <span class="wpc-form-status" style="font-size:0.85rem;"></span>
        </form>
      </div>`;
      break;
    case 'cta':
      inner = `<div class="wpc-card" style="text-align:center;padding:48px 28px;">
        <h2>${escapeHtml(c.heading)}</h2>
        <p style="max-width:56ch;margin:0 auto 24px;">${escapeHtml(c.subheading)}</p>
        ${c.primaryCtaLabel ? `<a href="${escapeHtml(c.primaryCtaHref || '#contact')}" class="wpc-btn wpc-btn-primary">${escapeHtml(c.primaryCtaLabel)}</a>` : ''}
      </div>`;
      break;
    case 'gallery':
      inner = `
        <h2>${escapeHtml(c.heading)}</h2>
        <p style="margin-bottom:24px;">${escapeHtml(c.subheading)}</p>
        <div class="wpc-grid-2">
          ${(c.galleryImages ?? [])
            .map(
              (g) => `<figure class="wpc-card" style="margin:0;padding:12px;">
                <img src="${escapeHtml(resolveImg(g.src))}" alt="${escapeHtml(g.alt)}" style="border-radius:8px;width:100%;height:260px;object-fit:cover;" />
                ${g.caption ? `<figcaption style="margin-top:8px;font-size:0.875rem;color:var(--wpc-muted);">${escapeHtml(g.caption)}</figcaption>` : ''}
              </figure>`
            )
            .join('')}
        </div>`;
      break;
    case 'container':
      inner = `<h2>${escapeHtml(c.heading)}</h2><p>${escapeHtml(c.subheading)}</p>`;
      break;
  }

  const blocksHtml = (section.blocks ?? [])
    .map((b) => renderCustomBlockHtml(b, resolveImg))
    .join('');

  const imgLayerHtml = bgInfo.imageLayerStyle
    ? `<div style="position:absolute;inset:0;pointer-events:none;background-image:${bgInfo.imageLayerStyle.backgroundImage};background-size:${bgInfo.imageLayerStyle.backgroundSize};background-position:${bgInfo.imageLayerStyle.backgroundPosition};background-repeat:${bgInfo.imageLayerStyle.backgroundRepeat};opacity:${bgInfo.imageLayerStyle.opacity};filter:${bgInfo.imageLayerStyle.filter ?? 'none'};"></div>`
    : '';
  const overlayLayerHtml = bgInfo.overlayStyle
    ? `<div style="position:absolute;inset:0;pointer-events:none;background-color:${bgInfo.overlayStyle.backgroundColor};"></div>`
    : '';

  return `<section id="${escapeHtml(section.type)}" data-section-id="${escapeHtml(section.id)}" class="wpc-section ${anim.className}" style="${inline} ${bgStyleStr} ${animStyleStr}" ${attrs}>
    ${imgLayerHtml}
    ${overlayLayerHtml}
    <div class="wpc-container" style="position:relative;z-index:1;">
      ${inner}
      ${blocksHtml ? `<div style="margin-top:24px;display:flex;flex-direction:column;gap:16px;">${blocksHtml}</div>` : ''}
    </div>
  </section>`;
}

function renderNavHtml(
  project: WebsiteProject,
  activePageId: string,
  pageHref: (page: WebsitePage) => string
): string {
  const nav = project.navigation;
  const navPages = project.pages.filter((p) => p.visibleInNav);
  const inline = styleObjToInline(nav.styles);

  const linksHtml = navPages
    .map(
      (p) =>
        `<a href="${escapeHtml(pageHref(p))}" class="wpc-nav-link ${p.id === activePageId ? 'active' : ''}">${escapeHtml(p.title)}</a>`
    )
    .join('');

  return `<header class="wpc-nav ${escapeHtml(nav.variant)}" style="${inline}">
    <div class="wpc-nav-inner">
      <a href="${escapeHtml(pageHref(project.pages[0]))}" style="font-weight:700;font-size:1.125rem;">${escapeHtml(nav.logoText)}</a>
      <nav class="wpc-nav-links" aria-label="Primary Navigation">${linksHtml}</nav>
      <div style="display:flex;align-items:center;gap:12px;">
        ${nav.showCta ? `<a href="${escapeHtml(nav.ctaHref)}" class="wpc-btn wpc-btn-primary wpc-nav-cta" style="padding:9px 16px;font-size:0.875rem;">${escapeHtml(nav.ctaLabel)}</a>` : ''}
        <button type="button" class="wpc-mobile-toggle" aria-label="Toggle Menu">Menu</button>
      </div>
    </div>
    <div class="wpc-mobile-drawer">${linksHtml}</div>
  </header>`;
}

function renderFooterHtml(project: WebsiteProject): string {
  const f = project.footer;
  const inline = styleObjToInline(f.styles);
  return `<footer class="wpc-footer" style="${inline}">
    <div class="wpc-container">
      <div class="wpc-grid-3" style="margin-bottom:32px;">
        <div>
          <h3 style="margin-bottom:8px;">${escapeHtml(project.navigation.logoText)}</h3>
          <p style="font-size:0.9rem;">${escapeHtml(f.brandDescription)}</p>
        </div>
        ${f.columns
          .map(
            (col) => `<div>
              <h4 style="margin-bottom:10px;font-size:0.95rem;">${escapeHtml(col.title)}</h4>
              <ul style="list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:8px;">
                ${col.links.map((l) => `<li><a href="${escapeHtml(l.href)}" style="color:var(--wpc-muted);font-size:0.9rem;">${escapeHtml(l.label)}</a></li>`).join('')}
              </ul>
            </div>`
          )
          .join('')}
      </div>
      <div style="border-top:1px solid var(--wpc-border);padding-top:20px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;font-size:0.85rem;color:var(--wpc-muted);">
        <span>${escapeHtml(f.copyright)}</span>
        <span>${escapeHtml(f.email)} · ${escapeHtml(f.address)}</span>
      </div>
    </div>
  </footer>`;
}

const SITE_RUNTIME_JS = `
document.addEventListener('DOMContentLoaded', function() {
  var toggle = document.querySelector('.wpc-mobile-toggle');
  var drawer = document.querySelector('.wpc-mobile-drawer');
  if (toggle && drawer) {
    toggle.addEventListener('click', function() {
      drawer.classList.toggle('open');
    });
  }
  document.querySelectorAll('.wpc-faq-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var item = btn.closest('.wpc-faq-item');
      if (item) item.classList.toggle('open');
    });
  });
  document.querySelectorAll('.wpc-filter-pill').forEach(function(pill) {
    pill.addEventListener('click', function() {
      var cat = pill.getAttribute('data-cat');
      var section = pill.closest('section');
      if (!section) return;
      section.querySelectorAll('.wpc-filter-pill').forEach(function(p) { p.classList.remove('active'); });
      pill.classList.add('active');
      section.querySelectorAll('.wpc-product-card').forEach(function(card) {
        var c = card.getAttribute('data-category');
        card.style.display = (cat === 'all' || c === cat) ? '' : 'none';
      });
    });
  });
  document.querySelectorAll('.wpc-enquiry-form').forEach(function(form) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      var status = form.querySelector('.wpc-form-status');
      if (status) {
        status.textContent = 'Thank you — your enquiry details were validated locally.';
        status.style.color = 'var(--wpc-accent)';
      }
      form.reset();
    });
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.style.animationPlayState = 'running';
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('[data-wpc-trigger="onScroll"]').forEach(function(el) {
      el.style.animationPlayState = 'paused';
      io.observe(el);
    });
  }
});
`;

export function buildStandaloneHtml(project: WebsiteProject): string {
  const home = project.pages.find((p) => p.isHome) ?? project.pages[0];
  const css = buildSiteStylesheet(project);
  const fontsLink = collectGoogleFontsLink(project);

  // Single-file multi-page switcher using hash/sections so all pages work in one standalone HTML file
  const pagesHtml = project.pages
    .map((page, idx) => {
      const pageBg = serializeBackgroundCssDeclarations(page.background);
      const isInitial = page.id === home.id;
      return `<main class="wpc-page-view" data-page-slug="${escapeHtml(page.slug)}" style="${isInitial ? '' : 'display:none;'} ${pageBg}">
        ${page.sections.map((s) => renderSectionHtml(s, project, (src) => src ?? '')).join('\n')}
      </main>`;
    })
    .join('\n');

  const navHtml = renderNavHtml(project, home.id, (p) => `#page-${p.slug}`);
  const footerHtml = renderFooterHtml(project);

  const pageSwitcherJs = `
  function switchWpcPage(slug) {
    var views = document.querySelectorAll('.wpc-page-view');
    views.forEach(function(v) {
      v.style.display = v.getAttribute('data-page-slug') === slug ? '' : 'none';
    });
    document.querySelectorAll('.wpc-nav-link').forEach(function(a) {
      a.classList.toggle('active', a.getAttribute('href') === '#page-' + slug);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  document.querySelectorAll('.wpc-nav-link').forEach(function(a) {
    a.addEventListener('click', function(e) {
      var href = a.getAttribute('href') || '';
      if (href.indexOf('#page-') === 0) {
        e.preventDefault();
        switchWpcPage(href.replace('#page-', ''));
        var drawer = document.querySelector('.wpc-mobile-drawer');
        if (drawer) drawer.classList.remove('open');
      }
    });
  });
  `;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(project.name)}</title>
  ${fontsLink}
  <style>${css}</style>
</head>
<body>
  ${navHtml}
  ${pagesHtml}
  ${footerHtml}
  <script>${SITE_RUNTIME_JS}\n${pageSwitcherJs}</script>
</body>
</html>`;
}

export async function buildZipArchive(project: WebsiteProject): Promise<Blob> {
  const zip = new JSZip();
  const assetsFolder = zip.folder('assets');
  const stylesFolder = zip.folder('styles');
  const scriptsFolder = zip.folder('scripts');

  const assetMap = new Map<string, string>();
  let assetCounter = 1;

  const extractAsset = (src?: string): string => {
    if (!src) return '';
    if (!src.startsWith('data:')) return src;
    const existing = assetMap.get(src);
    if (existing) return existing;

    let ext = 'png';
    let content: string | Uint8Array = '';
    if (src.startsWith('data:image/svg+xml;utf8,')) {
      ext = 'svg';
      content = decodeURIComponent(src.replace('data:image/svg+xml;utf8,', ''));
    } else if (src.includes(';base64,')) {
      const [meta, b64] = src.split(';base64,');
      if (meta.includes('jpeg') || meta.includes('jpg')) ext = 'jpg';
      else if (meta.includes('webp')) ext = 'webp';
      else if (meta.includes('svg')) ext = 'svg';
      const binary = atob(b64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      content = bytes;
    } else {
      return src;
    }

    const fileName = `asset-${assetCounter++}.${ext}`;
    const relPath = `assets/${fileName}`;
    assetsFolder?.file(fileName, content);
    assetMap.set(src, relPath);
    return relPath;
  };

  stylesFolder?.file('site.css', buildSiteStylesheet(project));
  scriptsFolder?.file('site.js', SITE_RUNTIME_JS);

  const home = project.pages.find((p) => p.isHome) ?? project.pages[0];
  const fontsLink = collectGoogleFontsLink(project);

  for (const page of project.pages) {
    const fileName = page.id === home.id ? 'index.html' : `${slugify(page.slug || page.title)}.html`;
    const pageHref = (p: WebsitePage) =>
      p.id === home.id ? 'index.html' : `${slugify(p.slug || p.title)}.html`;

    const pageBg = serializeBackgroundCssDeclarations(page.background);
    const bodyHtml = page.sections
      .map((s) => renderSectionHtml(s, project, extractAsset))
      .join('\n');

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(page.title)} — ${escapeHtml(project.name)}</title>
  ${fontsLink}
  <link rel="stylesheet" href="styles/site.css" />
</head>
<body>
  ${renderNavHtml(project, page.id, pageHref)}
  <main style="${pageBg}">
    ${bodyHtml}
  </main>
  ${renderFooterHtml(project)}
  <script src="scripts/site.js"></script>
</body>
</html>`;

    zip.file(fileName, html);
  }

  zip.file(
    'DEPLOY_FREE.txt',
    `WEB PAGE CREATION — FREE HOSTING GUIDE
======================================
Your exported website in this folder is 100% static HTML, CSS, JS, and assets.
You can host it publicly for free without paid services:

1. Netlify Drop (https://app.netlify.com/drop)
   - Extract this ZIP folder and drag the folder into Netlify Drop to get an HTTPS URL.

2. GitHub Pages (https://pages.github.com)
   - Push these files to a public repository and enable Pages in repository Settings.

3. Cloudflare Pages (https://pages.cloudflare.com)
   - Upload this folder directly via "Direct Upload" to get a free pages.dev HTTPS URL.

Once deployed, paste your public HTTPS URL into WEB PAGE CREATION > Share & QR Code
to generate a scannable public QR code.
`
  );

  return zip.generateAsync({ type: 'blob' });
}

export function triggerFileDownload(blobOrText: Blob | string, filename: string, mime = 'text/plain'): void {
  const blob = typeof blobOrText === 'string' ? new Blob([blobOrText], { type: mime }) : blobOrText;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export interface UrlValidationResult {
  valid: boolean;
  isLocalOnly: boolean;
  isPublicHttps: boolean;
  reason: string;
}

export function validateShareUrl(rawUrl: string): UrlValidationResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, isLocalOnly: false, isPublicHttps: false, reason: 'Enter a URL to validate.' };
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      isLocalOnly: false,
      isPublicHttps: false,
      reason: 'Invalid URL format. Include https:// or http://',
    };
  }

  const host = parsed.hostname.toLowerCase();
  const isLocalHost =
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host.endsWith('.local') ||
    parsed.protocol === 'file:';

  if (isLocalHost) {
    return {
      valid: true,
      isLocalOnly: true,
      isPublicHttps: false,
      reason:
        'Local preview address detected. Localhost URLs only open on this computer and are not publicly shareable.',
    };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      valid: false,
      isLocalOnly: false,
      isPublicHttps: false,
      reason: 'Only http:// or https:// web URLs are supported.',
    };
  }

  return {
    valid: true,
    isLocalOnly: false,
    isPublicHttps: parsed.protocol === 'https:',
    reason:
      parsed.protocol === 'https:'
        ? 'Valid public HTTPS website URL ready for QR code sharing.'
        : 'Public HTTP URL detected. HTTPS is recommended for production sharing.',
  };
}

export async function generateQrCodeDataUrl(url: string): Promise<string> {
  return QRCode.toDataURL(url, {
    width: 280,
    margin: 2,
    color: {
      dark: '#09090B',
      light: '#FFFFFF',
    },
  });
}

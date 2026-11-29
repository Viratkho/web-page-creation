import React, { useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import {
  ChevronDown,
  ChevronRight,
  GripVertical,
  Mail,
  MapPin,
  Menu,
  Phone,
  Clock,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CustomBlock,
  DeviceBreakpoint,
  ElementStyleProps,
  ProductItem,
  ResponsiveStyleOverride,
  SelectionTarget,
  WebsitePage,
  WebsiteProject,
  WebsiteSection,
} from '../../types/project';
import { compileBackgroundToCss } from '../../data/backgrounds';
import { GENERATED_ANIMATION_CSS, getAnimationRuntimeProps } from '../../data/animations';

interface CanvasRendererProps {
  project: WebsiteProject;
  page: WebsitePage;
  device: DeviceBreakpoint;
  previewMode: boolean;
  animationsPaused: boolean;
  replayNonce: number;
  selection: SelectionTarget;
  onSelect: (target: SelectionTarget) => void;
  onNavigatePage: (pageId: string) => void;
  onReorderSections?: (fromIndex: number, toIndex: number) => void;
}

export function resolveResponsiveStyle(
  styles: ElementStyleProps | undefined,
  device: DeviceBreakpoint
): ResponsiveStyleOverride {
  if (!styles) return {};
  const base: ResponsiveStyleOverride = { ...styles };
  const resp = styles.responsive;
  if (!resp) return base;
  if (device === 'laptop' && resp.laptop) return { ...base, ...resp.laptop };
  if (device === 'tablet') return { ...base, ...resp.laptop, ...resp.tablet };
  if (device === 'mobile') return { ...base, ...resp.laptop, ...resp.tablet, ...resp.mobile };
  return base;
}

function toReactCss(style: ResponsiveStyleOverride): CSSProperties {
  const out: CSSProperties = {};
  if (style.width) out.width = style.width;
  if (style.height) out.height = style.height;
  if (style.minWidth) out.minWidth = style.minWidth;
  if (style.maxWidth) out.maxWidth = style.maxWidth;
  if (style.minHeight) out.minHeight = style.minHeight;
  if (style.maxHeight) out.maxHeight = style.maxHeight;
  if (style.marginTop) out.marginTop = style.marginTop;
  if (style.marginRight) out.marginRight = style.marginRight;
  if (style.marginBottom) out.marginBottom = style.marginBottom;
  if (style.marginLeft) out.marginLeft = style.marginLeft;
  if (style.paddingTop) out.paddingTop = style.paddingTop;
  if (style.paddingRight) out.paddingRight = style.paddingRight;
  if (style.paddingBottom) out.paddingBottom = style.paddingBottom;
  if (style.paddingLeft) out.paddingLeft = style.paddingLeft;
  if (style.display) out.display = style.display;
  if (style.flexDirection) out.flexDirection = style.flexDirection;
  if (style.justifyContent) out.justifyContent = style.justifyContent;
  if (style.alignItems) out.alignItems = style.alignItems;
  if (style.gap) out.gap = style.gap;
  if (style.position) out.position = style.position;
  if (style.zIndex !== undefined) out.zIndex = style.zIndex;
  if (style.textAlign) out.textAlign = style.textAlign;
  if (style.alignSelf) out.alignSelf = style.alignSelf;
  if (style.fontFamily) out.fontFamily = style.fontFamily;
  if (style.fontSize) out.fontSize = style.fontSize;
  if (style.fontWeight) out.fontWeight = style.fontWeight;
  if (style.lineHeight) out.lineHeight = style.lineHeight;
  if (style.letterSpacing) out.letterSpacing = style.letterSpacing;
  if (style.textDecoration) out.textDecoration = style.textDecoration;
  if (style.textTransform) out.textTransform = style.textTransform;
  if (style.color) out.color = style.color;
  if (style.backgroundColor) out.backgroundColor = style.backgroundColor;
  if (style.borderWidth) out.borderWidth = style.borderWidth;
  if (style.borderStyle) out.borderStyle = style.borderStyle;
  if (style.borderColor) out.borderColor = style.borderColor;
  if (style.borderRadius) out.borderRadius = style.borderRadius;
  if (style.boxShadow) out.boxShadow = style.boxShadow;
  if (style.opacity !== undefined) out.opacity = style.opacity;
  if (style.hidden) out.display = 'none';
  return out;
}

export const CanvasRenderer: React.FC<CanvasRendererProps> = ({
  project,
  page,
  device,
  previewMode,
  animationsPaused,
  replayNonce,
  selection,
  onSelect,
  onNavigatePage,
  onReorderSections,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const [activeProductCat, setActiveProductCat] = useState<string>('all');
  const [formFeedback, setFormFeedback] = useState<Record<string, string>>({});
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const isCompactMobile = device === 'mobile';
  const isTabletOrSmaller = device === 'tablet' || device === 'mobile';

  const colors = useMemo(
    () => ({ ...project.theme.colors, ...(page.themeOverride ?? {}) }),
    [project.theme.colors, page.themeOverride]
  );
  const typography = project.theme.typography;

  const siteBg = useMemo(
    () => compileBackgroundToCss(project.theme.siteBackground),
    [project.theme.siteBackground]
  );
  const pageBg = useMemo(
    () => compileBackgroundToCss(page.background),
    [page.background]
  );

  const navPages = project.pages.filter((p) => p.visibleInNav);
  const navResolved = resolveResponsiveStyle(project.navigation.styles, device);
  const navBg = compileBackgroundToCss(navResolved.background);
  const footerResolved = resolveResponsiveStyle(project.footer.styles, device);
  const footerBg = compileBackgroundToCss(footerResolved.background);

  const isNavSelected = selection.kind === 'navigation';
  const isFooterSelected = selection.kind === 'footer';

  const selectOutline = (active: boolean): CSSProperties =>
    !previewMode && active
      ? {
          outline: '2px solid #7C3AED',
          outlineOffset: '-2px',
        }
      : {};

  const renderElementWrapper = (
    sectionId: string,
    elementKey: string,
    label: string,
    children: (style: CSSProperties, animClass: string, dataAttrs: Record<string, string>) => React.ReactNode
  ) => {
    const isSel =
      !previewMode &&
      selection.kind === 'element' &&
      selection.sectionId === sectionId &&
      selection.elementKey === elementKey;

    const section = page.sections.find((s) => s.id === sectionId);
    const resolved = resolveResponsiveStyle(section?.elementOverrides?.[elementKey], device);
    const anim = getAnimationRuntimeProps(resolved.animation, {
      paused: animationsPaused,
      replayKey: replayNonce,
    });
    const bgCompiled = compileBackgroundToCss(resolved.background);
    const combinedStyle: CSSProperties = {
      ...toReactCss(resolved),
      ...bgCompiled.style,
      ...anim.style,
      ...(isSel ? { outline: '2px dashed #7C3AED', outlineOffset: '3px' } : {}),
      cursor: previewMode ? undefined : 'pointer',
    };

    return (
      <div
        key={`${sectionId}-${elementKey}-${replayNonce}`}
        onClick={(e) => {
          if (previewMode) return;
          e.stopPropagation();
          onSelect({ kind: 'element', pageId: page.id, sectionId, elementKey, label });
        }}
        className="inline-block max-w-full"
        style={{ display: resolved.display === 'none' ? 'none' : undefined }}
      >
        {children(combinedStyle, anim.className, anim.dataAttrs)}
      </div>
    );
  };

  const renderCustomBlock = (block: CustomBlock, sectionId: string): React.ReactNode => {
    if (block.hidden) return null;
    const resolved = resolveResponsiveStyle(block.styles, device);
    if (resolved.hidden) return null;
    const bgCompiled = compileBackgroundToCss(resolved.background);
    const anim = getAnimationRuntimeProps(resolved.animation, {
      paused: animationsPaused,
      replayKey: replayNonce,
    });
    const isSel =
      !previewMode &&
      selection.kind === 'block' &&
      selection.sectionId === sectionId &&
      selection.blockId === block.id;

    const blockStyle: CSSProperties = {
      ...toReactCss(resolved),
      ...bgCompiled.style,
      ...anim.style,
      ...(isSel ? { outline: '2px solid #7C3AED', outlineOffset: '2px' } : {}),
      cursor: previewMode ? undefined : 'pointer',
    };

    const handleBlockClick = (e: React.MouseEvent) => {
      if (previewMode) return;
      e.stopPropagation();
      onSelect({ kind: 'block', pageId: page.id, sectionId, blockId: block.id });
    };

    switch (block.type) {
      case 'button':
        return (
          <button
            key={`${block.id}-${replayNonce}`}
            type="button"
            onClick={handleBlockClick}
            className={`font-semibold transition-transform ${anim.className}`}
            style={{
              backgroundColor: colors.accent,
              color: '#FFFFFF',
              fontFamily: typography.buttonFont,
              ...blockStyle,
            }}
            {...anim.dataAttrs}
          >
            {block.content.label || 'Button'}
          </button>
        );
      case 'text':
        return (
          <p
            key={`${block.id}-${replayNonce}`}
            onClick={handleBlockClick}
            className={anim.className}
            style={{ color: colors.text, fontFamily: typography.bodyFont, ...blockStyle }}
            {...anim.dataAttrs}
          >
            {block.content.text}
          </p>
        );
      case 'image':
        return (
          <div key={`${block.id}-${replayNonce}`} onClick={handleBlockClick} style={blockStyle} className={anim.className}>
            <img
              src={block.content.src}
              alt={block.content.alt || block.name}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                borderRadius: blockStyle.borderRadius ?? '10px',
              }}
            />
          </div>
        );
      case 'divider':
        return (
          <div
            key={`${block.id}-${replayNonce}`}
            onClick={handleBlockClick}
            className={anim.className}
            style={{
              width: '100%',
              height: '1px',
              backgroundColor: colors.border,
              ...blockStyle,
            }}
          />
        );
      case 'badge':
        return (
          <span
            key={`${block.id}-${replayNonce}`}
            onClick={handleBlockClick}
            className={`inline-flex items-center ${anim.className}`}
            style={{
              backgroundColor: `${colors.accent}20`,
              color: colors.accent,
              ...blockStyle,
            }}
          >
            {block.content.label || 'Badge'}
          </span>
        );
      case 'icon':
        return (
          <div
            key={`${block.id}-${replayNonce}`}
            onClick={handleBlockClick}
            className={`inline-flex items-center gap-2 ${anim.className}`}
            style={{ borderColor: colors.border, color: colors.text, ...blockStyle }}
          >
            <Sparkles className="h-4 w-4" style={{ color: colors.accent }} />
            <span className="text-sm font-medium">{block.content.text || 'Highlight'}</span>
          </div>
        );
      case 'info-panel':
      case 'card':
        return (
          <div
            key={`${block.id}-${replayNonce}`}
            onClick={handleBlockClick}
            className={anim.className}
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              color: colors.text,
              ...blockStyle,
            }}
          >
            <div className="text-base font-semibold" style={{ fontFamily: typography.headingFont }}>
              {block.content.text}
            </div>
            {block.content.subtext && (
              <p className="mt-1.5 text-sm" style={{ color: colors.mutedText }}>
                {block.content.subtext}
              </p>
            )}
          </div>
        );
      case 'container':
        return (
          <div
            key={`${block.id}-${replayNonce}`}
            onClick={handleBlockClick}
            className={anim.className}
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              ...blockStyle,
              flexDirection: isCompactMobile ? 'column' : blockStyle.flexDirection ?? 'row',
            }}
          >
            {(block.children ?? []).map((child) => renderCustomBlock(child, sectionId))}
          </div>
        );
      case 'form':
        return (
          <form
            key={`${block.id}-${replayNonce}`}
            onClick={handleBlockClick}
            onSubmit={(e) => {
              e.preventDefault();
              if (previewMode) {
                setFormFeedback((prev) => ({
                  ...prev,
                  [block.id]: 'Form validated locally in preview mode.',
                }));
              }
            }}
            className={anim.className}
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              ...blockStyle,
            }}
          >
            <div className="mb-3 text-base font-semibold">{block.content.text || 'Enquiry'}</div>
            <div className="space-y-3">
              {(block.content.formFields ?? []).map((f) => (
                <div key={f.id}>
                  <label className="mb-1 block text-xs font-medium" style={{ color: colors.mutedText }}>
                    {f.label}
                  </label>
                  {f.type === 'textarea' ? (
                    <textarea
                      rows={3}
                      className="w-full rounded-lg border px-3 py-2 text-sm"
                      style={{
                        borderColor: colors.border,
                        backgroundColor: colors.background,
                        color: colors.text,
                      }}
                    />
                  ) : (
                    <input
                      type={f.type}
                      className="w-full rounded-lg border px-3 py-2 text-sm"
                      style={{
                        borderColor: colors.border,
                        backgroundColor: colors.background,
                        color: colors.text,
                      }}
                    />
                  )}
                </div>
              ))}
              <button
                type="submit"
                className="rounded-lg px-4 py-2 text-sm font-semibold text-white"
                style={{ backgroundColor: colors.accent, fontFamily: typography.buttonFont }}
              >
                {block.content.formSubmitLabel || 'Submit'}
              </button>
              {formFeedback[block.id] && (
                <p className="text-xs font-medium" style={{ color: colors.accent }}>
                  {formFeedback[block.id]}
                </p>
              )}
            </div>
          </form>
        );
    }
  };

  const renderProductCatalogue = (section: WebsiteSection) => {
    const visibleProducts = project.products
      .filter((p) => p.visible)
      .sort((a, b) => a.order - b.order);

    const categories = Array.from(new Set(visibleProducts.map((p) => p.category)));
    const filtered =
      activeProductCat === 'all'
        ? visibleProducts
        : visibleProducts.filter((p) => p.category === activeProductCat);

    const displayList: ProductItem[] =
      section.variant === 'featured'
        ? filtered.filter((p) => p.featured).concat(filtered.filter((p) => !p.featured))
        : filtered;

    const gridCols = isCompactMobile
      ? 'grid-cols-1'
      : isTabletOrSmaller
      ? 'grid-cols-2'
      : 'grid-cols-3';

    return (
      <div>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveProductCat('all');
              }}
              className="rounded-full border px-3 py-1 text-xs font-medium transition-colors"
              style={{
                borderColor: activeProductCat === 'all' ? colors.accent : colors.border,
                backgroundColor: activeProductCat === 'all' ? colors.accent : colors.surface,
                color: activeProductCat === 'all' ? '#FFFFFF' : colors.mutedText,
              }}
            >
              All ({visibleProducts.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveProductCat(cat);
                }}
                className="rounded-full border px-3 py-1 text-xs font-medium transition-colors"
                style={{
                  borderColor: activeProductCat === cat ? colors.accent : colors.border,
                  backgroundColor: activeProductCat === cat ? colors.accent : colors.surface,
                  color: activeProductCat === cat ? '#FFFFFF' : colors.mutedText,
                }}
              >
                {cat}
              </button>
            ))}
          </div>
          <span className="text-[11px]" style={{ color: colors.mutedText }}>
            Showcase Catalogue · {section.variant}
          </span>
        </div>

        {displayList.length === 0 ? (
          <div
            className="rounded-xl border p-8 text-center text-sm"
            style={{ borderColor: colors.border, backgroundColor: colors.surface, color: colors.mutedText }}
          >
            No visible products in this category. Add items in the Products studio.
          </div>
        ) : section.variant === 'list' ? (
          <div className="flex flex-col gap-3">
            {displayList.map((prod) => (
              <div
                key={prod.id}
                className={`flex gap-4 rounded-xl border p-4 ${isCompactMobile ? 'flex-col' : 'items-center'}`}
                style={{ borderColor: colors.border, backgroundColor: colors.surface }}
              >
                <img
                  src={prod.image}
                  alt={prod.name}
                  className={isCompactMobile ? 'h-44 w-full rounded-lg object-cover' : 'h-24 w-32 shrink-0 rounded-lg object-cover'}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold" style={{ fontFamily: typography.headingFont }}>
                        {prod.name}
                      </h3>
                      <div className="text-xs" style={{ color: colors.mutedText }}>
                        {prod.category} {prod.specs ? `· ${prod.specs}` : ''}
                      </div>
                    </div>
                    <span className="text-base font-bold tabular-nums" style={{ color: colors.accent }}>
                      {prod.currency}
                      {prod.price.toFixed(2)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm" style={{ color: colors.mutedText }}>
                    {prod.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : section.variant === 'horizontal' ? (
          <div className="flex gap-4 overflow-x-auto pb-2">
            {displayList.map((prod) => (
              <div
                key={prod.id}
                className="w-64 shrink-0 rounded-xl border p-4"
                style={{ borderColor: colors.border, backgroundColor: colors.surface }}
              >
                <img src={prod.image} alt={prod.name} className="mb-3 h-40 w-full rounded-lg object-cover" />
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold">{prod.name}</h3>
                  <span className="text-sm font-bold tabular-nums" style={{ color: colors.accent }}>
                    {prod.currency}
                    {prod.price.toFixed(2)}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs" style={{ color: colors.mutedText }}>
                  {prod.description}
                </p>
              </div>
            ))}
          </div>
        ) : section.variant === 'category' ? (
          <div className="space-y-6">
            {categories
              .filter((c) => activeProductCat === 'all' || c === activeProductCat)
              .map((cat) => (
                <div key={cat}>
                  <h3
                    className="mb-3 border-b pb-1.5 text-base font-semibold"
                    style={{ borderColor: colors.border, fontFamily: typography.headingFont }}
                  >
                    {cat}
                  </h3>
                  <div className={`grid gap-4 ${gridCols}`}>
                    {displayList
                      .filter((p) => p.category === cat)
                      .map((prod) => (
                        <div
                          key={prod.id}
                          className="rounded-xl border p-4"
                          style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                        >
                          <img src={prod.image} alt={prod.name} className="mb-3 h-40 w-full rounded-lg object-cover" />
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-sm font-semibold">{prod.name}</span>
                            <span className="text-sm font-bold tabular-nums" style={{ color: colors.accent }}>
                              {prod.currency}
                              {prod.price.toFixed(2)}
                            </span>
                          </div>
                          <p className="mt-1 text-xs" style={{ color: colors.mutedText }}>
                            {prod.description}
                          </p>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <div className={`grid gap-5 ${gridCols}`}>
            {displayList.map((prod) => (
              <div
                key={prod.id}
                className="flex flex-col rounded-xl border p-4"
                style={{ borderColor: colors.border, backgroundColor: colors.surface }}
              >
                <img src={prod.image} alt={prod.name} className="mb-3.5 h-44 w-full rounded-lg object-cover" />
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-semibold leading-snug" style={{ fontFamily: typography.headingFont }}>
                    {prod.name}
                  </h3>
                  <span className="shrink-0 text-sm font-bold tabular-nums" style={{ color: colors.accent }}>
                    {prod.currency}
                    {prod.price.toFixed(2)}
                  </span>
                </div>
                <div className="mt-0.5 text-[11px]" style={{ color: colors.mutedText }}>
                  {prod.category}
                  {prod.specs ? ` · ${prod.specs}` : ''}
                </div>
                <p className="mt-2 flex-1 text-xs leading-relaxed" style={{ color: colors.mutedText }}>
                  {prod.description}
                </p>
                {prod.labels.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {prod.labels.map((lbl, idx) => (
                      <span
                        key={idx}
                        className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
                        style={{ backgroundColor: `${colors.accent}1A`, color: colors.accent }}
                      >
                        {lbl}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderSection = (section: WebsiteSection, index: number) => {
    if (!section.visible) return null;
    const resolved = resolveResponsiveStyle(section.styles, device);
    if (resolved.hidden) return null;

    const bgCompiled = compileBackgroundToCss(resolved.background);
    const anim = getAnimationRuntimeProps(resolved.animation, {
      paused: animationsPaused,
      replayKey: replayNonce,
    });
    const isSel =
      !previewMode &&
      selection.kind === 'section' &&
      selection.sectionId === section.id;

    const c = section.content;
    const twoCol = isTabletOrSmaller ? 'grid-cols-1' : 'grid-cols-2';
    const threeCol = isCompactMobile
      ? 'grid-cols-1'
      : isTabletOrSmaller
      ? 'grid-cols-2'
      : 'grid-cols-3';

    return (
      <section
        key={`${section.id}-${replayNonce}`}
        draggable={!previewMode && !section.locked && Boolean(onReorderSections)}
        onDragStart={() => setDragIndex(index)}
        onDragOver={(e) => {
          if (!previewMode) e.preventDefault();
        }}
        onDrop={() => {
          if (dragIndex !== null && dragIndex !== index && onReorderSections) {
            onReorderSections(dragIndex, index);
          }
          setDragIndex(null);
        }}
        onClick={(e) => {
          if (previewMode) return;
          e.stopPropagation();
          onSelect({ kind: 'section', pageId: page.id, sectionId: section.id });
        }}
        className={`relative w-full transition-shadow ${anim.className}`}
        style={{
          ...toReactCss(resolved),
          ...bgCompiled.style,
          ...anim.style,
          ...selectOutline(isSel),
        }}
        {...anim.dataAttrs}
      >
        {bgCompiled.imageLayerStyle && (
          <div className="pointer-events-none absolute inset-0" style={bgCompiled.imageLayerStyle} />
        )}
        {bgCompiled.overlayStyle && (
          <div className="pointer-events-none absolute inset-0" style={bgCompiled.overlayStyle} />
        )}

        {!previewMode && (
          <div
            className="absolute right-3 top-2 z-20 flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-medium shadow-sm"
            style={{
              backgroundColor: isSel ? '#7C3AED' : 'rgba(17, 17, 20, 0.85)',
              borderColor: isSel ? '#7C3AED' : '#27272A',
              color: '#FAFAFA',
            }}
          >
            <GripVertical className="h-3 w-3 opacity-70" />
            <span>{section.name}</span>
          </div>
        )}

        <div className="relative z-10 mx-auto w-full max-w-6xl">
          {section.type === 'hero' && (
            <div
              className={
                section.variant === 'split' || section.variant === 'showcase'
                  ? `grid items-center gap-8 ${twoCol}`
                  : section.variant === 'centered'
                  ? 'mx-auto max-w-3xl text-center'
                  : 'max-w-4xl'
              }
              style={
                section.variant === 'gradient'
                  ? {
                      background: `linear-gradient(135deg, ${colors.primary}, ${colors.accent})`,
                      color: '#FFFFFF',
                      padding: isCompactMobile ? '28px 20px' : '48px 40px',
                      borderRadius: '16px',
                    }
                  : undefined
              }
            >
              <div>
                {c.badge &&
                  renderElementWrapper(section.id, 'badge', 'Hero Badge', (st, cls, da) => (
                    <span
                      className={`mb-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${cls}`}
                      style={{
                        backgroundColor:
                          section.variant === 'gradient' ? 'rgba(255,255,255,0.18)' : `${colors.accent}1A`,
                        color: section.variant === 'gradient' ? '#FFFFFF' : colors.accent,
                        ...st,
                      }}
                      {...da}
                    >
                      {c.badge}
                    </span>
                  ))}
                <div>
                  {renderElementWrapper(section.id, 'heading', 'Hero Heading', (st, cls, da) => (
                    <h1
                      className={`font-bold leading-tight tracking-tight ${cls}`}
                      style={{
                        fontFamily: typography.headingFont,
                        fontSize: isCompactMobile
                          ? `calc(1.9rem * ${typography.headingScale})`
                          : `calc(2.75rem * ${typography.headingScale})`,
                        color: section.variant === 'gradient' ? '#FFFFFF' : colors.text,
                        ...st,
                      }}
                      {...da}
                    >
                      {c.heading}
                    </h1>
                  ))}
                </div>
                <div className="mt-3">
                  {renderElementWrapper(section.id, 'subheading', 'Hero Subheading', (st, cls, da) => (
                    <p
                      className={`leading-relaxed ${cls}`}
                      style={{
                        fontSize: isCompactMobile ? '1rem' : '1.125rem',
                        color:
                          section.variant === 'gradient'
                            ? 'rgba(255,255,255,0.86)'
                            : colors.mutedText,
                        ...st,
                      }}
                      {...da}
                    >
                      {c.subheading}
                    </p>
                  ))}
                </div>
                <div
                  className={`mt-6 flex flex-wrap gap-3 ${
                    section.variant === 'centered' ? 'justify-center' : ''
                  }`}
                >
                  {c.primaryCtaLabel &&
                    renderElementWrapper(section.id, 'primaryCta', 'Primary Button', (st, cls, da) => (
                      <a
                        href={previewMode ? c.primaryCtaHref || '#contact' : undefined}
                        onClick={(e) => {
                          if (!previewMode) e.preventDefault();
                        }}
                        className={`inline-flex items-center rounded-lg px-5 py-2.5 text-sm font-semibold text-white ${cls}`}
                        style={{
                          backgroundColor:
                            section.variant === 'gradient' ? '#09090B' : colors.accent,
                          fontFamily: typography.buttonFont,
                          ...st,
                        }}
                        {...da}
                      >
                        {c.primaryCtaLabel}
                      </a>
                    ))}
                  {c.secondaryCtaLabel &&
                    renderElementWrapper(section.id, 'secondaryCta', 'Secondary Button', (st, cls, da) => (
                      <a
                        href={previewMode ? c.secondaryCtaHref || '#about' : undefined}
                        onClick={(e) => {
                          if (!previewMode) e.preventDefault();
                        }}
                        className={`inline-flex items-center rounded-lg border px-5 py-2.5 text-sm font-semibold ${cls}`}
                        style={{
                          borderColor:
                            section.variant === 'gradient' ? 'rgba(255,255,255,0.4)' : colors.border,
                          color: section.variant === 'gradient' ? '#FFFFFF' : colors.text,
                          fontFamily: typography.buttonFont,
                          ...st,
                        }}
                        {...da}
                      >
                        {c.secondaryCtaLabel}
                      </a>
                    ))}
                </div>
              </div>

              {c.image && section.variant !== 'minimal' && (
                <div className={section.variant === 'centered' || section.variant === 'full-image' ? 'mt-8' : ''}>
                  {renderElementWrapper(section.id, 'image', 'Hero Image', (st, cls, da) => (
                    <img
                      src={c.image}
                      alt={c.imageAlt || project.name}
                      className={`w-full rounded-xl object-cover ${cls}`}
                      style={{ maxHeight: '380px', ...st }}
                      {...da}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {section.type === 'about' && (
            <div className={`grid items-center gap-8 ${twoCol}`}>
              <div>
                {renderElementWrapper(section.id, 'heading', 'About Heading', (st, cls, da) => (
                  <h2
                    className={`font-bold tracking-tight ${cls}`}
                    style={{
                      fontFamily: typography.headingFont,
                      fontSize: `calc(1.9rem * ${typography.headingScale})`,
                      ...st,
                    }}
                    {...da}
                  >
                    {c.heading}
                  </h2>
                ))}
                <div className="mt-3">
                  {renderElementWrapper(section.id, 'body', 'About Body', (st, cls, da) => (
                    <p
                      className={`leading-relaxed ${cls}`}
                      style={{ color: colors.mutedText, ...st }}
                      {...da}
                    >
                      {c.body}
                    </p>
                  ))}
                </div>
              </div>
              {c.image &&
                renderElementWrapper(section.id, 'image', 'About Image', (st, cls, da) => (
                  <img
                    src={c.image}
                    alt={c.imageAlt || c.heading}
                    className={`w-full rounded-xl object-cover ${cls}`}
                    style={{ maxHeight: '340px', ...st }}
                    {...da}
                  />
                ))}
            </div>
          )}

          {(section.type === 'features' ||
            section.type === 'services' ||
            section.type === 'testimonials' ||
            section.type === 'team') && (
            <div>
              {renderElementWrapper(section.id, 'heading', 'Section Heading', (st, cls, da) => (
                <h2
                  className={`font-bold tracking-tight ${cls}`}
                  style={{
                    fontFamily: typography.headingFont,
                    fontSize: `calc(1.85rem * ${typography.headingScale})`,
                    ...st,
                  }}
                  {...da}
                >
                  {c.heading}
                </h2>
              ))}
              {c.subheading && (
                <p className="mt-2 max-w-2xl text-sm" style={{ color: colors.mutedText }}>
                  {c.subheading}
                </p>
              )}
              <div
                className={`mt-6 grid gap-5 ${
                  (c.items?.length ?? 0) === 2 ? twoCol : threeCol
                }`}
              >
                {(c.items ?? []).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border p-5"
                    style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                  >
                    {item.meta && (
                      <span
                        className="mb-2.5 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                        style={{ backgroundColor: `${colors.accent}1A`, color: colors.accent }}
                      >
                        {item.meta}
                      </span>
                    )}
                    <h3
                      className="text-base font-semibold"
                      style={{ fontFamily: typography.headingFont }}
                    >
                      {item.title}
                    </h3>
                    {item.subtitle && (
                      <div className="mt-0.5 text-xs" style={{ color: colors.mutedText }}>
                        {item.subtitle}
                      </div>
                    )}
                    <p className="mt-2 text-sm leading-relaxed" style={{ color: colors.mutedText }}>
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section.type === 'stats' && (
            <div className={`grid gap-4 ${threeCol}`}>
              {(c.stats ?? []).map((st) => (
                <div
                  key={st.id}
                  className="rounded-xl border p-6 text-center"
                  style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                >
                  <div
                    className="text-3xl font-bold tabular-nums"
                    style={{ color: colors.accent, fontFamily: typography.headingFont }}
                  >
                    {st.value}
                  </div>
                  <div className="mt-1 text-sm" style={{ color: colors.mutedText }}>
                    {st.label}
                  </div>
                </div>
              ))}
            </div>
          )}

          {section.type === 'products' && (
            <div>
              {renderElementWrapper(section.id, 'heading', 'Catalogue Heading', (st, cls, da) => (
                <h2
                  className={`font-bold tracking-tight ${cls}`}
                  style={{
                    fontFamily: typography.headingFont,
                    fontSize: `calc(1.85rem * ${typography.headingScale})`,
                    ...st,
                  }}
                  {...da}
                >
                  {c.heading}
                </h2>
              ))}
              {c.subheading && (
                <p className="mt-1.5 mb-5 max-w-2xl text-sm" style={{ color: colors.mutedText }}>
                  {c.subheading}
                </p>
              )}
              {renderProductCatalogue(section)}
            </div>
          )}

          {section.type === 'faq' && (
            <div>
              {renderElementWrapper(section.id, 'heading', 'FAQ Heading', (st, cls, da) => (
                <h2
                  className={`font-bold tracking-tight ${cls}`}
                  style={{
                    fontFamily: typography.headingFont,
                    fontSize: `calc(1.85rem * ${typography.headingScale})`,
                    ...st,
                  }}
                  {...da}
                >
                  {c.heading}
                </h2>
              ))}
              <div className="mt-5 space-y-2.5">
                {(c.faqs ?? []).map((f, idx) => {
                  const isOpen = openFaqId === f.id || (openFaqId === null && idx === 0);
                  return (
                    <div
                      key={f.id}
                      className="overflow-hidden rounded-xl border"
                      style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenFaqId(isOpen ? '__closed__' : f.id);
                        }}
                        className="flex w-full items-center justify-between px-5 py-3.5 text-left text-sm font-semibold"
                      >
                        <span>{f.question}</span>
                        {isOpen ? (
                          <ChevronDown className="h-4 w-4 shrink-0" />
                        ) : (
                          <ChevronRight className="h-4 w-4 shrink-0" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-4 text-sm leading-relaxed" style={{ color: colors.mutedText }}>
                          {f.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {section.type === 'contact' && (
            <div className={`grid gap-8 ${twoCol}`}>
              <div>
                {renderElementWrapper(section.id, 'heading', 'Contact Heading', (st, cls, da) => (
                  <h2
                    className={`font-bold tracking-tight ${cls}`}
                    style={{
                      fontFamily: typography.headingFont,
                      fontSize: `calc(1.85rem * ${typography.headingScale})`,
                      ...st,
                    }}
                    {...da}
                  >
                    {c.heading}
                  </h2>
                ))}
                <p className="mt-2 text-sm" style={{ color: colors.mutedText }}>
                  {c.subheading}
                </p>
                <div
                  className="mt-5 space-y-3 rounded-xl border p-5 text-sm"
                  style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                >
                  <div className="flex items-center gap-2.5">
                    <MapPin className="h-4 w-4 shrink-0" style={{ color: colors.accent }} />
                    <span>{c.address}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock className="h-4 w-4 shrink-0" style={{ color: colors.accent }} />
                    <span>{c.hours}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0" style={{ color: colors.accent }} />
                    <span>{c.email}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0" style={{ color: colors.accent }} />
                    <span>{c.phone}</span>
                  </div>
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setFormFeedback((prev) => ({
                    ...prev,
                    [section.id]: 'Thank you — enquiry validated locally.',
                  }));
                }}
                className="space-y-3 rounded-xl border p-5"
                style={{ borderColor: colors.border, backgroundColor: colors.surface }}
              >
                <div>
                  <label className="mb-1 block text-xs font-medium" style={{ color: colors.mutedText }}>
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Full name"
                    className="w-full rounded-lg border px-3 py-2 text-sm"
                    style={{ borderColor: colors.border, backgroundColor: colors.background, color: colors.text }}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium" style={{ color: colors.mutedText }}>
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="you@example.com"
                    className="w-full rounded-lg border px-3 py-2 text-sm"
                    style={{ borderColor: colors.border, backgroundColor: colors.background, color: colors.text }}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium" style={{ color: colors.mutedText }}>
                    Message
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Tell us what you are looking for..."
                    className="w-full rounded-lg border px-3 py-2 text-sm"
                    style={{ borderColor: colors.border, backgroundColor: colors.background, color: colors.text }}
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-lg px-4 py-2 text-sm font-semibold text-white"
                  style={{ backgroundColor: colors.accent, fontFamily: typography.buttonFont }}
                >
                  {c.formSubmitLabel || 'Send Enquiry'}
                </button>
                {formFeedback[section.id] && (
                  <p className="text-xs font-medium" style={{ color: colors.accent }}>
                    {formFeedback[section.id]}
                  </p>
                )}
              </form>
            </div>
          )}

          {section.type === 'newsletter' && (
            <div
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-6"
              style={{ borderColor: colors.border, backgroundColor: colors.surface }}
            >
              <div>
                <h2 className="text-lg font-bold" style={{ fontFamily: typography.headingFont }}>
                  {c.heading}
                </h2>
                <p className="mt-1 text-sm" style={{ color: colors.mutedText }}>
                  {c.subheading}
                </p>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setFormFeedback((prev) => ({ ...prev, [section.id]: 'Subscribed locally in preview.' }));
                }}
                className="flex flex-wrap items-center gap-2"
              >
                <input
                  type="email"
                  required
                  placeholder="Email address"
                  className="rounded-lg border px-3 py-2 text-sm"
                  style={{ borderColor: colors.border, backgroundColor: colors.background, color: colors.text }}
                />
                <button
                  type="submit"
                  className="rounded-lg px-4 py-2 text-sm font-semibold text-white"
                  style={{ backgroundColor: colors.accent }}
                >
                  {c.primaryCtaLabel || 'Subscribe'}
                </button>
                {formFeedback[section.id] && (
                  <span className="text-xs" style={{ color: colors.accent }}>
                    {formFeedback[section.id]}
                  </span>
                )}
              </form>
            </div>
          )}

          {section.type === 'cta' && (
            <div
              className="rounded-xl border p-10 text-center"
              style={{ borderColor: colors.border, backgroundColor: colors.surface }}
            >
              <h2 className="text-2xl font-bold" style={{ fontFamily: typography.headingFont }}>
                {c.heading}
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm" style={{ color: colors.mutedText }}>
                {c.subheading}
              </p>
              {c.primaryCtaLabel && (
                <a
                  href={previewMode ? c.primaryCtaHref || '#contact' : undefined}
                  onClick={(e) => {
                    if (!previewMode) e.preventDefault();
                  }}
                  className="mt-5 inline-flex rounded-lg px-5 py-2.5 text-sm font-semibold text-white"
                  style={{ backgroundColor: colors.accent }}
                >
                  {c.primaryCtaLabel}
                </a>
              )}
            </div>
          )}

          {section.type === 'gallery' && (
            <div>
              <h2 className="text-2xl font-bold" style={{ fontFamily: typography.headingFont }}>
                {c.heading}
              </h2>
              <p className="mt-1 mb-5 text-sm" style={{ color: colors.mutedText }}>
                {c.subheading}
              </p>
              <div className={`grid gap-4 ${twoCol}`}>
                {(c.galleryImages ?? []).map((img) => (
                  <figure
                    key={img.id}
                    className="rounded-xl border p-3"
                    style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                  >
                    <img
                      src={img.src}
                      alt={img.alt}
                      className="h-56 w-full rounded-lg object-cover"
                    />
                    {img.caption && (
                      <figcaption className="mt-2 text-xs" style={{ color: colors.mutedText }}>
                        {img.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            </div>
          )}

          {section.type === 'container' && (
            <div>
              <h2 className="text-xl font-bold" style={{ fontFamily: typography.headingFont }}>
                {c.heading}
              </h2>
              <p className="mt-1 text-sm" style={{ color: colors.mutedText }}>
                {c.subheading}
              </p>
            </div>
          )}

          {section.blocks.length > 0 && (
            <div className="mt-6 flex flex-col gap-4">
              {section.blocks.map((b) => renderCustomBlock(b, section.id))}
            </div>
          )}
        </div>
      </section>
    );
  };

  return (
    <div
      className="relative min-h-full w-full overflow-x-hidden"
      style={{
        backgroundColor: colors.background,
        color: colors.text,
        fontFamily: typography.bodyFont,
        fontSize: `${typography.bodySize}px`,
        ...siteBg.style,
        ...pageBg.style,
      }}
      onClick={() => {
        if (!previewMode) onSelect({ kind: 'page', pageId: page.id });
      }}
    >
      <style>{GENERATED_ANIMATION_CSS}</style>

      {/* Navigation */}
      <header
        onClick={(e) => {
          if (previewMode) return;
          e.stopPropagation();
          onSelect({ kind: 'navigation' });
        }}
        className={`w-full border-b ${
          project.navigation.variant === 'sticky' ? 'sticky top-0 z-30' : 'relative z-20'
        }`}
        style={{
          borderColor:
            project.navigation.variant === 'transparent' ? 'transparent' : colors.border,
          backgroundColor:
            project.navigation.variant === 'transparent' ? 'transparent' : colors.surface,
          fontFamily: typography.navFont,
          ...toReactCss(navResolved),
          ...navBg.style,
          ...selectOutline(isNavSelected),
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (previewMode && project.pages[0]) {
                onNavigatePage(project.pages[0].id);
              } else if (!previewMode) {
                onSelect({ kind: 'navigation' });
              }
            }}
            className="text-left text-base font-bold tracking-tight"
          >
            {project.navigation.logoText}
          </button>

          {!isCompactMobile && project.navigation.variant !== 'mobile' && (
            <nav className="flex flex-wrap items-center gap-5">
              {navPages.map((pg) => (
                <button
                  key={pg.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onNavigatePage(pg.id);
                  }}
                  className="text-sm font-medium transition-opacity hover:opacity-80"
                  style={{
                    color: pg.id === page.id ? colors.text : colors.mutedText,
                    fontWeight: pg.id === page.id ? 600 : 500,
                  }}
                >
                  {pg.title}
                </button>
              ))}
            </nav>
          )}

          <div className="flex items-center gap-2">
            {project.navigation.showCta && !isCompactMobile && (
              <span
                className="rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white"
                style={{
                  backgroundColor: colors.accent,
                  fontFamily: typography.buttonFont,
                }}
              >
                {project.navigation.ctaLabel}
              </span>
            )}
            {(isCompactMobile || project.navigation.variant === 'mobile') && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMobileMenuOpen((v) => !v);
                }}
                className="rounded-md border p-1.5"
                style={{ borderColor: colors.border }}
                aria-label="Toggle site mobile menu"
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            )}
          </div>
        </div>

        {(isCompactMobile || project.navigation.variant === 'mobile') && mobileMenuOpen && (
          <div
            className="flex flex-col gap-2 border-t px-6 py-3"
            style={{ borderColor: colors.border, backgroundColor: colors.surface }}
          >
            {navPages.map((pg) => (
              <button
                key={pg.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigatePage(pg.id);
                  setMobileMenuOpen(false);
                }}
                className="py-1 text-left text-sm font-medium"
                style={{ color: pg.id === page.id ? colors.accent : colors.text }}
              >
                {pg.title}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Main Content (with Sidebar nav option support) */}
      <div className={project.navigation.variant === 'sidebar' && !isCompactMobile ? 'flex' : ''}>
        {project.navigation.variant === 'sidebar' && !isCompactMobile && (
          <aside
            className="w-52 shrink-0 border-r p-5"
            style={{ borderColor: colors.border, backgroundColor: colors.surface }}
          >
            <div className="mb-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: colors.mutedText }}>
              Pages
            </div>
            <div className="flex flex-col gap-1.5">
              {navPages.map((pg) => (
                <button
                  key={pg.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onNavigatePage(pg.id);
                  }}
                  className="rounded-md px-2.5 py-1.5 text-left text-xs font-medium"
                  style={{
                    backgroundColor: pg.id === page.id ? `${colors.accent}1A` : 'transparent',
                    color: pg.id === page.id ? colors.accent : colors.text,
                  }}
                >
                  {pg.title}
                </button>
              ))}
            </div>
          </aside>
        )}

        <main className="min-w-0 flex-1">
          {page.sections.length === 0 ? (
            <div className="px-6 py-24 text-center text-sm" style={{ color: colors.mutedText }}>
              This page has no sections yet. Add sections from the Left Panel.
            </div>
          ) : (
            page.sections.map((sec, idx) => renderSection(sec, idx))
          )}
        </main>
      </div>

      {/* Footer */}
      <footer
        onClick={(e) => {
          if (previewMode) return;
          e.stopPropagation();
          onSelect({ kind: 'footer' });
        }}
        className="w-full border-t px-6 py-12"
        style={{
          borderColor: colors.border,
          backgroundColor: colors.surface,
          ...toReactCss(footerResolved),
          ...footerBg.style,
          ...selectOutline(isFooterSelected),
        }}
      >
        <div className="mx-auto max-w-6xl">
          {project.footer.variant === 'simple' ? (
            <div className="flex flex-wrap items-center justify-between gap-4 text-xs" style={{ color: colors.mutedText }}>
              <span className="font-semibold" style={{ color: colors.text }}>
                {project.navigation.logoText}
              </span>
              <span>{project.footer.copyright}</span>
            </div>
          ) : (
            <>
              <div className={`grid gap-8 ${isCompactMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
                <div>
                  <div className="text-base font-bold" style={{ fontFamily: typography.headingFont }}>
                    {project.navigation.logoText}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed" style={{ color: colors.mutedText }}>
                    {project.footer.brandDescription}
                  </p>
                </div>
                {project.footer.columns.map((col) => (
                  <div key={col.id}>
                    <div className="text-xs font-semibold uppercase tracking-wider">{col.title}</div>
                    <ul className="mt-2.5 space-y-1.5 text-xs" style={{ color: colors.mutedText }}>
                      {col.links.map((l) => (
                        <li key={l.id}>{l.label}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div
                className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t pt-5 text-xs"
                style={{ borderColor: colors.border, color: colors.mutedText }}
              >
                <span>{project.footer.copyright}</span>
                <span>
                  {project.footer.email} · {project.footer.address}
                </span>
              </div>
            </>
          )}
        </div>
      </footer>
    </div>
  );
};

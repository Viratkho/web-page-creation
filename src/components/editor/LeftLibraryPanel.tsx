import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Box,
  Copy,
  Eye,
  EyeOff,
  FileText,
  Home,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Package,
  Paintbrush,
  Palette,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  CustomBlockType,
  DesignPresetId,
  MediaAsset,
  PageType,
  SectionType,
  SelectionTarget,
  WebsitePage,
  WebsiteProject,
} from '../../types/project';
import {
  createBlankPage,
  createCustomBlock,
  createSectionByType,
  getCategoryTemplate,
} from '../../data/categories';
import { DESIGN_PRESETS, FONT_OPTIONS, getPresetById } from '../../data/themes';
import { createId, slugify } from '../../utils/id';
import { normalizeHex } from '../../utils/color';
import { BackgroundStudioPanel } from './BackgroundStudioPanel';
import { MotionStudioPanel } from './MotionStudioPanel';
import { ProductCataloguePanel } from './ProductCataloguePanel';

export type LeftStudioTab =
  | 'pages'
  | 'sections'
  | 'components'
  | 'layouts'
  | 'products'
  | 'background'
  | 'motion'
  | 'presets'
  | 'media';

interface LeftLibraryPanelProps {
  project: WebsiteProject;
  activePage: WebsitePage;
  selection: SelectionTarget;
  activeTab: LeftStudioTab;
  animationsPaused: boolean;
  onChangeTab: (tab: LeftStudioTab) => void;
  onSelectPage: (pageId: string) => void;
  onSelect: (target: SelectionTarget) => void;
  onTogglePauseAnimations: () => void;
  onReplayAnimations: () => void;
  onUpdateProject: (updater: (prev: WebsiteProject) => WebsiteProject) => void;
}

const SECTION_LIBRARY: { type: SectionType; label: string; desc: string }[] = [
  { type: 'hero', label: 'Hero Banner', desc: 'Headline, subtitle, CTAs & visual' },
  { type: 'about', label: 'About Section', desc: 'Story narrative & studio image' },
  { type: 'features', label: 'Features Grid', desc: '3-column capability highlights' },
  { type: 'services', label: 'Services List', desc: 'Offerings with pricing/meta' },
  { type: 'products', label: 'Product Catalogue', desc: 'Synced showcase catalogue' },
  { type: 'testimonials', label: 'Testimonials', desc: 'Customer review cards' },
  { type: 'team', label: 'Team Section', desc: 'Leadership & specialist bios' },
  { type: 'stats', label: 'Statistics Band', desc: 'Key numerical metrics' },
  { type: 'faq', label: 'FAQ Accordion', desc: 'Expandable Q&A items' },
  { type: 'contact', label: 'Contact & Hours', desc: 'Enquiry form & address' },
  { type: 'newsletter', label: 'Newsletter Bar', desc: 'Email subscription strip' },
  { type: 'cta', label: 'Call to Action', desc: 'Focused conversion band' },
  { type: 'gallery', label: 'Visual Gallery', desc: 'Multi-image media grid' },
  { type: 'container', label: 'Custom Container', desc: 'Blank layout for blocks' },
];

const COMPONENT_LIBRARY: { type: CustomBlockType; label: string }[] = [
  { type: 'button', label: 'Button' },
  { type: 'card', label: 'Card' },
  { type: 'text', label: 'Text Block' },
  { type: 'image', label: 'Image' },
  { type: 'icon', label: 'Icon Badge' },
  { type: 'divider', label: 'Divider' },
  { type: 'container', label: 'Flex Container' },
  { type: 'form', label: 'Enquiry Form' },
  { type: 'badge', label: 'Pill Badge' },
  { type: 'info-panel', label: 'Info Panel' },
];

export const LeftLibraryPanel: React.FC<LeftLibraryPanelProps> = ({
  project,
  activePage,
  selection,
  activeTab,
  animationsPaused,
  onChangeTab,
  onSelectPage,
  onSelect,
  onTogglePauseAnimations,
  onReplayAnimations,
  onUpdateProject,
}) => {
  const [newPageTitle, setNewPageTitle] = useState('');
  const [newPageType, setNewPageType] = useState<PageType>('custom');
  const mediaInputRef = useRef<HTMLInputElement>(null);

  const navTabs: { id: LeftStudioTab; label: string; icon: React.ReactNode }[] = [
    { id: 'pages', label: 'Pages', icon: <FileText className="h-4 w-4" /> },
    { id: 'sections', label: 'Sections', icon: <Layers className="h-4 w-4" /> },
    { id: 'components', label: 'Blocks', icon: <Box className="h-4 w-4" /> },
    { id: 'layouts', label: 'Layouts', icon: <LayoutGrid className="h-4 w-4" /> },
    { id: 'products', label: 'Products', icon: <Package className="h-4 w-4" /> },
    { id: 'background', label: 'Bg Studio', icon: <Paintbrush className="h-4 w-4" /> },
    { id: 'motion', label: 'Motion', icon: <Sparkles className="h-4 w-4" /> },
    { id: 'presets', label: 'Themes', icon: <Palette className="h-4 w-4" /> },
    { id: 'media', label: 'Media', icon: <ImageIcon className="h-4 w-4" /> },
  ];

  const targetSectionId =
    selection.kind === 'section' || selection.kind === 'element' || selection.kind === 'block'
      ? selection.sectionId
      : activePage.sections[0]?.id;

  const handleAddPage = () => {
    const fallbackTitle =
      newPageType === 'custom'
        ? 'Custom Page'
        : newPageType.charAt(0).toUpperCase() + newPageType.slice(1);
    const title = newPageTitle.trim() || fallbackTitle;
    const pg = createBlankPage(title, newPageType, project);
    onUpdateProject((prev) => ({
      ...prev,
      pages: [...prev.pages, pg],
    }));
    setNewPageTitle('');
    onSelectPage(pg.id);
  };

  const handleAddSection = (type: SectionType) => {
    const cat = getCategoryTemplate(project.category);
    const sec = createSectionByType(type, {
      businessName: project.name,
      categoryTemplate: cat,
      heroImage: project.mediaLibrary[0]?.dataUrl,
      secondaryImage: project.mediaLibrary[1]?.dataUrl,
    });
    onUpdateProject((prev) => ({
      ...prev,
      pages: prev.pages.map((pg) =>
        pg.id === activePage.id ? { ...pg, sections: [...pg.sections, sec] } : pg
      ),
    }));
    onSelect({ kind: 'section', pageId: activePage.id, sectionId: sec.id });
  };

  const handleAddBlock = (type: CustomBlockType) => {
    const block = createCustomBlock(type, project.theme.colors.accent);
    if (!targetSectionId) {
      const containerSec = createSectionByType('container', { businessName: project.name });
      containerSec.blocks.push(block);
      onUpdateProject((prev) => ({
        ...prev,
        pages: prev.pages.map((pg) =>
          pg.id === activePage.id
            ? { ...pg, sections: [...pg.sections, containerSec] }
            : pg
        ),
      }));
      onSelect({ kind: 'block', pageId: activePage.id, sectionId: containerSec.id, blockId: block.id });
      return;
    }

    onUpdateProject((prev) => ({
      ...prev,
      pages: prev.pages.map((pg) =>
        pg.id === activePage.id
          ? {
              ...pg,
              sections: pg.sections.map((s) =>
                s.id === targetSectionId ? { ...s, blocks: [...s.blocks, block] } : s
              ),
            }
          : pg
      ),
    }));
    onSelect({ kind: 'block', pageId: activePage.id, sectionId: targetSectionId, blockId: block.id });
  };

  const handleMediaUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const asset: MediaAsset = {
        id: createId('med'),
        name: file.name,
        dataUrl: String(reader.result ?? ''),
        mimeType: file.type || 'image/png',
        category: 'upload',
        createdAt: new Date().toISOString(),
      };
      onUpdateProject((prev) => ({
        ...prev,
        mediaLibrary: [asset, ...prev.mediaLibrary],
      }));
    };
    reader.readAsDataURL(file);
  };

  const applyDesignPreset = (presetId: DesignPresetId) => {
    const preset = getPresetById(presetId);
    onUpdateProject((prev) => ({
      ...prev,
      theme: {
        ...prev.theme,
        presetId: preset.id,
        mode: preset.mode,
        colors: { ...preset.colors },
        typography: { ...preset.typography },
        siteBackground: {
          layers: [
            {
              id: createId('bg'),
              type: 'solid',
              name: 'Theme Canvas',
              visible: true,
              opacity: 1,
              blendMode: 'normal',
              color: preset.colors.background,
            },
          ],
        },
      },
    }));
  };

  return (
    <aside
      className="flex h-full shrink-0 border-r"
      style={{
        backgroundColor: 'var(--app-surface)',
        borderColor: 'var(--app-border)',
        color: 'var(--app-text)',
      }}
      aria-label="Website Elements Panel"
    >
      {/* Left vertical studio rail */}
      <div
        className="flex w-16 flex-col items-center gap-1 border-r py-2"
        style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-bg)' }}
      >
        {navTabs.map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onChangeTab(t.id)}
              className="flex w-14 flex-col items-center justify-center gap-1 rounded-lg py-2 text-[10px] font-medium transition-colors"
              style={{
                backgroundColor: active ? 'var(--app-accent-soft)' : 'transparent',
                color: active ? 'var(--app-accent)' : 'var(--app-text-muted)',
              }}
            >
              {t.icon}
              <span className="leading-none">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Studio Drawer */}
      <div className="flex h-full w-60 xl:w-72 flex-col">
        <div className="border-b px-4 py-3" style={{ borderColor: 'var(--app-border)' }}>
          <h2 className="text-xs font-bold uppercase tracking-wider">
            {navTabs.find((t) => t.id === activeTab)?.label}
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-3.5 text-xs">
          {/* 1. PAGES */}
          {activeTab === 'pages' && (
            <div className="space-y-4">
              <div className="space-y-2 rounded-lg border p-2.5" style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}>
                <div className="text-[11px] font-semibold">Add Page</div>
                <input
                  type="text"
                  value={newPageTitle}
                  onChange={(e) => setNewPageTitle(e.target.value)}
                  placeholder="Page name (e.g., Menu, Pricing)"
                  className="w-full rounded border px-2 py-1 text-[11px]"
                  style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                />
                <div className="flex gap-1.5">
                  <select
                    value={newPageType}
                    onChange={(e) => setNewPageType(e.target.value as PageType)}
                    className="flex-1 rounded border px-2 py-1 text-[11px]"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                  >
                    <option value="home">Home</option>
                    <option value="about">About</option>
                    <option value="products">Products</option>
                    <option value="services">Services</option>
                    <option value="contact">Contact</option>
                    <option value="gallery">Gallery</option>
                    <option value="faq">FAQ</option>
                    <option value="custom">Custom Page</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleAddPage}
                    className="inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-semibold text-white"
                    style={{ backgroundColor: 'var(--app-accent)' }}
                  >
                    <Plus className="h-3 w-3" />
                    Add
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                {project.pages.map((pg, idx) => {
                  const isActive = pg.id === activePage.id;
                  return (
                    <div
                      key={pg.id}
                      onClick={() => onSelectPage(pg.id)}
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-2"
                      style={{
                        borderColor: isActive ? 'var(--app-accent)' : 'var(--app-border)',
                        backgroundColor: isActive ? 'var(--app-accent-soft)' : 'var(--app-surface-elevated)',
                      }}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          {pg.isHome && <Home className="h-3 w-3 shrink-0" style={{ color: 'var(--app-accent)' }} />}
                          <span className="truncate text-[11px] font-semibold">{pg.title}</span>
                        </div>
                        <div className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                          /{pg.slug} · {pg.sections.length} sections
                        </div>
                      </div>

                      <div className="flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
                        {!pg.isHome && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateProject((prev) => ({
                                ...prev,
                                pages: prev.pages.map((p) => ({
                                  ...p,
                                  isHome: p.id === pg.id,
                                  slug: p.id === pg.id ? 'index' : slugify(p.title),
                                })),
                              }))
                            }
                            className="rounded p-1 text-[10px]"
                            title="Set as Homepage"
                          >
                            <Home className="h-3 w-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            if (idx === 0) return;
                            const copy = [...project.pages];
                            const [item] = copy.splice(idx, 1);
                            copy.splice(idx - 1, 0, item);
                            onUpdateProject((prev) => ({ ...prev, pages: copy }));
                          }}
                          className="rounded p-1"
                          title="Move page up"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const dup: WebsitePage = {
                              ...JSON.parse(JSON.stringify(pg)),
                              id: createId('pg'),
                              title: `${pg.title} Copy`,
                              slug: `${pg.slug}-copy`,
                              isHome: false,
                            };
                            onUpdateProject((prev) => ({ ...prev, pages: [...prev.pages, dup] }));
                          }}
                          className="rounded p-1"
                          title="Duplicate page"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                        {project.pages.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const remaining = project.pages.filter((p) => p.id !== pg.id);
                              if (!remaining.some((p) => p.isHome) && remaining[0]) {
                                remaining[0] = { ...remaining[0], isHome: true, slug: 'index' };
                              }
                              onUpdateProject((prev) => ({ ...prev, pages: remaining }));
                              if (pg.id === activePage.id && remaining[0]) {
                                onSelectPage(remaining[0].id);
                              }
                            }}
                            className="rounded p-1"
                            style={{ color: 'var(--app-danger)' }}
                            title="Delete page"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. SECTIONS */}
          {activeTab === 'sections' && (
            <div className="space-y-4">
              <div>
                <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--app-text-muted)' }}>
                  Current Page Sections
                </div>
                <div className="space-y-1.5">
                  {activePage.sections.map((sec, idx) => {
                    const sel =
                      selection.kind === 'section' && selection.sectionId === sec.id;
                    return (
                      <div
                        key={sec.id}
                        onClick={() =>
                          onSelect({ kind: 'section', pageId: activePage.id, sectionId: sec.id })
                        }
                        className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-2"
                        style={{
                          borderColor: sel ? 'var(--app-accent)' : 'var(--app-border)',
                          backgroundColor: sel ? 'var(--app-accent-soft)' : 'var(--app-surface-elevated)',
                        }}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[11px] font-semibold">{sec.name}</div>
                          <div className="text-[10px] capitalize" style={{ color: 'var(--app-text-muted)' }}>
                            {sec.type} · {sec.variant}
                          </div>
                        </div>
                        <div className="flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => {
                              if (idx === 0) return;
                              const copy = [...activePage.sections];
                              const [item] = copy.splice(idx, 1);
                              copy.splice(idx - 1, 0, item);
                              onUpdateProject((prev) => ({
                                ...prev,
                                pages: prev.pages.map((p) =>
                                  p.id === activePage.id ? { ...p, sections: copy } : p
                                ),
                              }));
                            }}
                            className="rounded p-1"
                            title="Move up"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (idx >= activePage.sections.length - 1) return;
                              const copy = [...activePage.sections];
                              const [item] = copy.splice(idx, 1);
                              copy.splice(idx + 1, 0, item);
                              onUpdateProject((prev) => ({
                                ...prev,
                                pages: prev.pages.map((p) =>
                                  p.id === activePage.id ? { ...p, sections: copy } : p
                                ),
                              }));
                            }}
                            className="rounded p-1"
                            title="Move down"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateProject((prev) => ({
                                ...prev,
                                pages: prev.pages.map((p) =>
                                  p.id === activePage.id
                                    ? {
                                        ...p,
                                        sections: p.sections.map((s) =>
                                          s.id === sec.id ? { ...s, visible: !s.visible } : s
                                        ),
                                      }
                                    : p
                                ),
                              }))
                            }
                            className="rounded p-1"
                            title={sec.visible ? 'Hide section' : 'Show section'}
                          >
                            {sec.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateProject((prev) => ({
                                ...prev,
                                pages: prev.pages.map((p) =>
                                  p.id === activePage.id
                                    ? {
                                        ...p,
                                        sections: p.sections.filter((s) => s.id !== sec.id),
                                      }
                                    : p
                                ),
                              }))
                            }
                            className="rounded p-1"
                            style={{ color: 'var(--app-danger)' }}
                            title="Remove section"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--app-text-muted)' }}>
                  Add New Section
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {SECTION_LIBRARY.map((item) => (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => handleAddSection(item.type)}
                      className="flex items-center justify-between rounded-lg border px-2.5 py-2 text-left transition-colors hover:opacity-90"
                      style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
                    >
                      <div>
                        <div className="text-[11px] font-semibold">{item.label}</div>
                        <div className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                          {item.desc}
                        </div>
                      </div>
                      <Plus className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--app-accent)' }} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. COMPONENTS */}
          {activeTab === 'components' && (
            <div className="space-y-3">
              <p className="text-[11px]" style={{ color: 'var(--app-text-muted)' }}>
                Insert reusable components into the selected section ({activePage.sections.find((s) => s.id === targetSectionId)?.name ?? 'New Container'}).
              </p>
              <div className="grid grid-cols-2 gap-2">
                {COMPONENT_LIBRARY.map((comp) => (
                  <button
                    key={comp.type}
                    type="button"
                    onClick={() => handleAddBlock(comp.type)}
                    className="flex flex-col items-start rounded-lg border p-2.5 text-left transition-colors hover:opacity-90"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
                  >
                    <Plus className="mb-1.5 h-3.5 w-3.5" style={{ color: 'var(--app-accent)' }} />
                    <span className="text-[11px] font-semibold">{comp.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 4. LAYOUTS */}
          {activeTab === 'layouts' && (
            <div className="space-y-4">
              <div>
                <div className="mb-1.5 text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                  Navigation Architecture
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {(
                    [
                      ['standard', 'Standard Top Bar'],
                      ['sticky', 'Sticky Header'],
                      ['transparent', 'Transparent Header'],
                      ['sidebar', 'Sidebar Navigation'],
                      ['mobile', 'Compact Drawer Nav'],
                    ] as const
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() =>
                        onUpdateProject((prev) => ({
                          ...prev,
                          navigation: { ...prev.navigation, variant: val },
                        }))
                      }
                      className="rounded-lg border px-3 py-2 text-left text-[11px] font-medium"
                      style={{
                        borderColor:
                          project.navigation.variant === val
                            ? 'var(--app-accent)'
                            : 'var(--app-border)',
                        backgroundColor:
                          project.navigation.variant === val
                            ? 'var(--app-accent-soft)'
                            : 'var(--app-surface-elevated)',
                      }}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                  Footer Layout
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      ['simple', 'Simple'],
                      ['multi-column', 'Multi-Column'],
                      ['social', 'Social Focus'],
                      ['contact', 'Contact Focus'],
                    ] as const
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() =>
                        onUpdateProject((prev) => ({
                          ...prev,
                          footer: { ...prev.footer, variant: val },
                        }))
                      }
                      className="rounded-lg border px-2.5 py-2 text-left text-[11px] font-medium"
                      style={{
                        borderColor:
                          project.footer.variant === val ? 'var(--app-accent)' : 'var(--app-border)',
                        backgroundColor:
                          project.footer.variant === val
                            ? 'var(--app-accent-soft)'
                            : 'var(--app-surface-elevated)',
                      }}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5. PRODUCTS */}
          {activeTab === 'products' && (
            <ProductCataloguePanel
              project={project}
              activePage={activePage}
              onUpdateProject={onUpdateProject}
            />
          )}

          {/* 6. BACKGROUND STUDIO */}
          {activeTab === 'background' && (
            <BackgroundStudioPanel
              project={project}
              activePage={activePage}
              selection={selection}
              onUpdateProject={onUpdateProject}
            />
          )}

          {/* 7. MOTION STUDIO */}
          {activeTab === 'motion' && (
            <MotionStudioPanel
              project={project}
              activePage={activePage}
              selection={selection}
              animationsPaused={animationsPaused}
              onTogglePauseAnimations={onTogglePauseAnimations}
              onReplayAnimations={onReplayAnimations}
              onUpdateProject={onUpdateProject}
            />
          )}

          {/* 8. DESIGN PRESETS & TYPOGRAPHY */}
          {activeTab === 'presets' && (
            <div className="space-y-4">
              <div>
                <div className="mb-1.5 text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                  Website Theme Presets
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {DESIGN_PRESETS.map((preset) => {
                    const active = project.theme.presetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyDesignPreset(preset.id)}
                        className="rounded-lg border p-2 text-left"
                        style={{
                          borderColor: active ? 'var(--app-accent)' : 'var(--app-border)',
                          backgroundColor: active
                            ? 'var(--app-accent-soft)'
                            : 'var(--app-surface-elevated)',
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold">{preset.name}</span>
                          <span
                            className="h-3 w-3 rounded-full border"
                            style={{ backgroundColor: preset.colors.accent, borderColor: 'var(--app-border-strong)' }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2 rounded-lg border p-3" style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}>
                <div className="text-[11px] font-semibold">Theme Colors</div>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      ['background', 'Canvas'],
                      ['surface', 'Surface'],
                      ['primary', 'Primary'],
                      ['accent', 'Accent'],
                      ['text', 'Text'],
                      ['mutedText', 'Muted'],
                    ] as const
                  ).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex items-center justify-between rounded border px-2 py-1"
                      style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)' }}
                    >
                      <span className="text-[10px]">{label}</span>
                      <input
                        type="color"
                        value={normalizeHex(project.theme.colors[key])}
                        onChange={(e) =>
                          onUpdateProject((prev) => ({
                            ...prev,
                            theme: {
                              ...prev.theme,
                              colors: { ...prev.theme.colors, [key]: e.target.value },
                            },
                          }))
                        }
                        className="h-5 w-6 cursor-pointer rounded"
                      />
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 rounded-lg border p-3" style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}>
                <div className="text-[11px] font-semibold">Typography Hierarchy</div>
                {(
                  [
                    ['headingFont', 'Headings Font'],
                    ['bodyFont', 'Body Text Font'],
                    ['buttonFont', 'Buttons Font'],
                    ['navFont', 'Navigation Font'],
                  ] as const
                ).map(([prop, lbl]) => (
                  <label key={prop} className="block text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                    {lbl}
                    <select
                      value={project.theme.typography[prop]}
                      onChange={(e) =>
                        onUpdateProject((prev) => ({
                          ...prev,
                          theme: {
                            ...prev.theme,
                            typography: { ...prev.theme.typography, [prop]: e.target.value },
                          },
                        }))
                      }
                      className="mt-0.5 w-full rounded border px-2 py-1 text-[11px]"
                      style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                    >
                      {FONT_OPTIONS.map((f) => (
                        <option key={f.id} value={f.stack}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* 9. MEDIA LIBRARY */}
          {activeTab === 'media' && (
            <div className="space-y-3">
              <input
                ref={mediaInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleMediaUpload(f);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => mediaInputRef.current?.click()}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-white"
                style={{ backgroundColor: 'var(--app-accent)' }}
              >
                <Upload className="h-3.5 w-3.5" />
                Upload Image to Library
              </button>

              <div className="grid grid-cols-2 gap-2">
                {project.mediaLibrary.map((asset) => (
                  <div
                    key={asset.id}
                    className="overflow-hidden rounded-lg border"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
                  >
                    <img src={asset.dataUrl} alt={asset.name} className="h-20 w-full object-cover" />
                    <div className="p-1.5">
                      <div className="truncate text-[10px] font-medium">{asset.name}</div>
                      <div className="mt-1 flex items-center justify-between gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            if (selection.kind === 'section' || (selection.kind === 'element' && selection.elementKey === 'image')) {
                              onUpdateProject((prev) => ({
                                ...prev,
                                pages: prev.pages.map((pg) =>
                                  pg.id === activePage.id
                                    ? {
                                        ...pg,
                                        sections: pg.sections.map((s) =>
                                          s.id === selection.sectionId
                                            ? { ...s, content: { ...s.content, image: asset.dataUrl } }
                                            : s
                                        ),
                                      }
                                    : pg
                                ),
                              }));
                            }
                          }}
                          className="text-[10px] font-semibold"
                          style={{ color: 'var(--app-accent)' }}
                        >
                          Use
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateProject((prev) => ({
                              ...prev,
                              mediaLibrary: prev.mediaLibrary.filter((m) => m.id !== asset.id),
                            }))
                          }
                          className="text-[10px]"
                          style={{ color: 'var(--app-danger)' }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

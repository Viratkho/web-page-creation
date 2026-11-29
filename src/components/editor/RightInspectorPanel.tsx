import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  FolderPlus,
  Lock,
  Trash2,
  Unlock,
  Upload,
} from 'lucide-react';
import {
  CustomBlock,
  DeviceBreakpoint,
  ElementStyleProps,
  FooterVariant,
  NavVariant,
  ResponsiveStyleOverride,
  SelectionTarget,
  WebsitePage,
  WebsiteProject,
  WebsiteSection,
} from '../../types/project';
import { FONT_OPTIONS } from '../../data/themes';
import { normalizeHex } from '../../utils/color';
import { createId } from '../../utils/id';

interface RightInspectorPanelProps {
  project: WebsiteProject;
  activePage: WebsitePage;
  device: DeviceBreakpoint;
  selection: SelectionTarget;
  onSelect: (target: SelectionTarget) => void;
  onUpdateProject: (updater: (prev: WebsiteProject) => WebsiteProject) => void;
}

export const RightInspectorPanel: React.FC<RightInspectorPanelProps> = ({
  project,
  activePage,
  device,
  selection,
  onSelect,
  onUpdateProject,
}) => {
  const [fullTab, setFullTab] = useState<'content' | 'style' | 'layout'>('content');
  const imgInputRef = useRef<HTMLInputElement>(null);

  const selectedSection: WebsiteSection | undefined =
    selection.kind === 'section' || selection.kind === 'element' || selection.kind === 'block'
      ? activePage.sections.find((s) => s.id === selection.sectionId)
      : undefined;

  const selectedBlock: CustomBlock | undefined =
    selection.kind === 'block' && selectedSection
      ? selectedSection.blocks.find((b) => b.id === selection.blockId) ??
        selectedSection.blocks
          .flatMap((b) => b.children ?? [])
          .find((c) => c.id === selection.blockId)
      : undefined;

  const getActiveStyleObj = (): ElementStyleProps => {
    if (selection.kind === 'navigation') return project.navigation.styles;
    if (selection.kind === 'footer') return project.footer.styles;
    if (selection.kind === 'section' && selectedSection) return selectedSection.styles;
    if (selection.kind === 'element' && selectedSection) {
      return selectedSection.elementOverrides?.[selection.elementKey] ?? {};
    }
    if (selection.kind === 'block' && selectedBlock) return selectedBlock.styles;
    return {};
  };

  const getCurrentBreakpointStyle = (): ResponsiveStyleOverride => {
    const base = getActiveStyleObj();
    if (device === 'desktop') return base;
    return base.responsive?.[device] ?? {};
  };

  const patchActiveStyle = (patch: Partial<ResponsiveStyleOverride>) => {
    const applyPatch = (prevStyle: ElementStyleProps): ElementStyleProps => {
      if (device === 'desktop') {
        return { ...prevStyle, ...patch };
      }
      return {
        ...prevStyle,
        responsive: {
          ...(prevStyle.responsive ?? {}),
          [device]: {
            ...(prevStyle.responsive?.[device] ?? {}),
            ...patch,
          },
        },
      };
    };

    onUpdateProject((prev) => {
      if (selection.kind === 'navigation') {
        return {
          ...prev,
          navigation: { ...prev.navigation, styles: applyPatch(prev.navigation.styles) },
        };
      }
      if (selection.kind === 'footer') {
        return {
          ...prev,
          footer: { ...prev.footer, styles: applyPatch(prev.footer.styles) },
        };
      }
      return {
        ...prev,
        pages: prev.pages.map((pg) => {
          if (pg.id !== activePage.id) return pg;
          return {
            ...pg,
            sections: pg.sections.map((sec) => {
              if (sec.id !== selectedSection?.id) return sec;
              if (selection.kind === 'section') {
                return { ...sec, styles: applyPatch(sec.styles) };
              }
              if (selection.kind === 'element') {
                const cur = sec.elementOverrides?.[selection.elementKey] ?? {};
                return {
                  ...sec,
                  elementOverrides: {
                    ...sec.elementOverrides,
                    [selection.elementKey]: applyPatch(cur),
                  },
                };
              }
              if (selection.kind === 'block') {
                const updateBlocks = (list: CustomBlock[]): CustomBlock[] =>
                  list.map((b) => {
                    if (b.id === selection.blockId) {
                      return { ...b, styles: applyPatch(b.styles) };
                    }
                    if (b.children) {
                      return { ...b, children: updateBlocks(b.children) };
                    }
                    return b;
                  });
                return { ...sec, blocks: updateBlocks(sec.blocks) };
              }
              return sec;
            }),
          };
        }),
      };
    });
  };

  const handleUploadImageForTarget = (file: File, applySrc: (url: string) => void) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      onUpdateProject((prev) => ({
        ...prev,
        mediaLibrary: [
          {
            id: createId('med'),
            name: file.name,
            dataUrl,
            mimeType: file.type || 'image/png',
            category: 'upload',
            createdAt: new Date().toISOString(),
          },
          ...prev.mediaLibrary,
        ],
      }));
      applySrc(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const styleVal = getCurrentBreakpointStyle();
  const isImageTarget =
    (selection.kind === 'element' && selection.elementKey === 'image') ||
    (selection.kind === 'block' && selectedBlock?.type === 'image');
  const isButtonTarget =
    (selection.kind === 'element' &&
      (selection.elementKey === 'primaryCta' || selection.elementKey === 'secondaryCta')) ||
    (selection.kind === 'block' && selectedBlock?.type === 'button');
  const isTextTarget =
    (selection.kind === 'element' && !isImageTarget) ||
    (selection.kind === 'block' &&
      (selectedBlock?.type === 'text' ||
        selectedBlock?.type === 'card' ||
        selectedBlock?.type === 'info-panel' ||
        selectedBlock?.type === 'badge'));

  const patchSectionContent = (patch: Partial<WebsiteSection['content']>) => {
    if (!selectedSection) return;
    onUpdateProject((prev) => ({
      ...prev,
      pages: prev.pages.map((pg) =>
        pg.id === activePage.id
          ? {
              ...pg,
              sections: pg.sections.map((s) =>
                s.id === selectedSection.id ? { ...s, content: { ...s.content, ...patch } } : s
              ),
            }
          : pg
      ),
    }));
  };

  const patchBlockContent = (patch: Partial<CustomBlock['content']>) => {
    if (!selectedSection || !selectedBlock) return;
    const updateBlocks = (list: CustomBlock[]): CustomBlock[] =>
      list.map((b) => {
        if (b.id === selectedBlock.id) {
          return { ...b, content: { ...b.content, ...patch } };
        }
        if (b.children) return { ...b, children: updateBlocks(b.children) };
        return b;
      });
    onUpdateProject((prev) => ({
      ...prev,
      pages: prev.pages.map((pg) =>
        pg.id === activePage.id
          ? {
              ...pg,
              sections: pg.sections.map((s) =>
                s.id === selectedSection.id ? { ...s, blocks: updateBlocks(s.blocks) } : s
              ),
            }
          : pg
      ),
    }));
  };

  const mutateBlocksInSelectedSection = (fn: (blocks: CustomBlock[]) => CustomBlock[]) => {
    if (!selectedSection) return;
    onUpdateProject((prev) => ({
      ...prev,
      pages: prev.pages.map((pg) =>
        pg.id === activePage.id
          ? {
              ...pg,
              sections: pg.sections.map((s) =>
                s.id === selectedSection.id ? { ...s, blocks: fn(s.blocks) } : s
              ),
            }
          : pg
      ),
    }));
  };

  const selectionTitle =
    selection.kind === 'site'
      ? 'Website Global'
      : selection.kind === 'page'
      ? `Page: ${activePage.title}`
      : selection.kind === 'navigation'
      ? 'Navigation Bar'
      : selection.kind === 'footer'
      ? 'Website Footer'
      : selection.kind === 'section'
      ? `Section: ${selectedSection?.name ?? 'Section'}`
      : selection.kind === 'element'
      ? selection.label
      : `Block: ${selectedBlock?.name ?? 'Component'}`;

  return (
    <aside
      className="flex h-full w-64 xl:w-80 shrink-0 flex-col border-l"
      style={{
        backgroundColor: 'var(--app-surface)',
        borderColor: 'var(--app-border)',
        color: 'var(--app-text)',
      }}
      aria-label="Customization Controls"
    >
      {/* Inspector Header */}
      <div className="border-b px-4 py-3" style={{ borderColor: 'var(--app-border)' }}>
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--app-text-muted)' }}>
              Inspector
            </div>
            <h2 className="truncate text-xs font-bold">{selectionTitle}</h2>
          </div>
          <span
            className="shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-medium capitalize"
            style={{
              borderColor: device === 'desktop' ? 'var(--app-border)' : 'var(--app-accent)',
              backgroundColor: device === 'desktop' ? 'var(--app-surface-elevated)' : 'var(--app-accent-soft)',
              color: device === 'desktop' ? 'var(--app-text-muted)' : 'var(--app-accent)',
            }}
          >
            {device === 'desktop' ? 'Base (Desktop)' : `${device} Override`}
          </span>
        </div>

        {/* Full Control Tabs */}
        {selection.kind !== 'site' && selection.kind !== 'page' && (
          <div
            className="mt-2.5 grid grid-cols-3 gap-1 rounded-lg border p-0.5"
            style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
          >
            {(
              [
                ['content', 'Content'],
                ['style', 'Style'],
                ['layout', 'Layout'],
              ] as const
            ).map(([t, label]) => (
              <button
                key={t}
                type="button"
                onClick={() => setFullTab(t)}
                className="rounded py-1 text-[11px] font-medium"
                style={{
                  backgroundColor: fullTab === t ? 'var(--app-surface)' : 'transparent',
                  color: fullTab === t ? 'var(--app-text)' : 'var(--app-text-muted)',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Inspector Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
        {/* PAGE / SITE SELECTION */}
        {(selection.kind === 'page' || selection.kind === 'site') && (
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                Page Title
              </label>
              <input
                type="text"
                value={activePage.title}
                onChange={(e) =>
                  onUpdateProject((prev) => ({
                    ...prev,
                    pages: prev.pages.map((pg) =>
                      pg.id === activePage.id ? { ...pg, title: e.target.value } : pg
                    ),
                  }))
                }
                className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
              />
            </div>

            <label className="flex items-center justify-between rounded-lg border p-2.5" style={{ borderColor: 'var(--app-border)' }}>
              <span className="text-[11px] font-medium">Show in Navigation Bar</span>
              <input
                type="checkbox"
                checked={activePage.visibleInNav}
                onChange={(e) =>
                  onUpdateProject((prev) => ({
                    ...prev,
                    pages: prev.pages.map((pg) =>
                      pg.id === activePage.id ? { ...pg, visibleInNav: e.target.checked } : pg
                    ),
                  }))
                }
              />
            </label>

            <div className="rounded-lg border p-3 space-y-2" style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold">Page-Specific Colors</span>
                {activePage.themeOverride && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProject((prev) => ({
                        ...prev,
                        pages: prev.pages.map((pg) =>
                          pg.id === activePage.id ? { ...pg, themeOverride: undefined } : pg
                        ),
                      }))
                    }
                    className="text-[10px]"
                    style={{ color: 'var(--app-accent)' }}
                  >
                    Reset to Site
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['background', 'Background'],
                    ['accent', 'Accent'],
                    ['text', 'Text'],
                    ['surface', 'Surface'],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="flex items-center justify-between rounded border px-2 py-1" style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)' }}>
                    <span className="text-[10px]">{label}</span>
                    <input
                      type="color"
                      value={normalizeHex(
                        activePage.themeOverride?.[key] ?? project.theme.colors[key]
                      )}
                      onChange={(e) =>
                        onUpdateProject((prev) => ({
                          ...prev,
                          pages: prev.pages.map((pg) =>
                            pg.id === activePage.id
                              ? {
                                  ...pg,
                                  themeOverride: {
                                    ...(pg.themeOverride ?? {}),
                                    [key]: e.target.value,
                                  },
                                }
                              : pg
                          ),
                        }))
                      }
                      className="h-5 w-6 cursor-pointer rounded"
                    />
                  </label>
                ))}
              </div>
            </div>

            <p className="text-[11px]" style={{ color: 'var(--app-text-muted)' }}>
              Click any section, heading, button, image, navigation bar, or footer directly on the canvas to inspect and customize it.
            </p>
          </div>
        )}

        {/* CONTENT TAB */}
        {fullTab === 'content' && selection.kind === 'navigation' && (
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                Brand / Logo Text
              </label>
              <input
                type="text"
                value={project.navigation.logoText}
                onChange={(e) =>
                  onUpdateProject((prev) => ({
                    ...prev,
                    navigation: { ...prev.navigation, logoText: e.target.value },
                  }))
                }
                className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                Navigation Style
              </label>
              <select
                value={project.navigation.variant}
                onChange={(e) =>
                  onUpdateProject((prev) => ({
                    ...prev,
                    navigation: { ...prev.navigation, variant: e.target.value as NavVariant },
                  }))
                }
                className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
              >
                <option value="standard">Standard Navigation</option>
                <option value="transparent">Transparent Navigation</option>
                <option value="sticky">Sticky Navigation</option>
                <option value="sidebar">Sidebar Navigation</option>
                <option value="mobile">Mobile Drawer Navigation</option>
              </select>
            </div>

            <label className="flex items-center justify-between rounded-lg border p-2.5" style={{ borderColor: 'var(--app-border)' }}>
              <span className="text-[11px] font-medium">Show Header CTA Button</span>
              <input
                type="checkbox"
                checked={project.navigation.showCta}
                onChange={(e) =>
                  onUpdateProject((prev) => ({
                    ...prev,
                    navigation: { ...prev.navigation, showCta: e.target.checked },
                  }))
                }
              />
            </label>

            {project.navigation.showCta && (
              <div>
                <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                  CTA Label
                </label>
                <input
                  type="text"
                  value={project.navigation.ctaLabel}
                  onChange={(e) =>
                    onUpdateProject((prev) => ({
                      ...prev,
                      navigation: { ...prev.navigation, ctaLabel: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                  style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
                />
              </div>
            )}
          </div>
        )}

        {fullTab === 'content' && selection.kind === 'footer' && (
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                Footer Style
              </label>
              <select
                value={project.footer.variant}
                onChange={(e) =>
                  onUpdateProject((prev) => ({
                    ...prev,
                    footer: { ...prev.footer, variant: e.target.value as FooterVariant },
                  }))
                }
                className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
              >
                <option value="simple">Simple Footer</option>
                <option value="multi-column">Multi-Column Footer</option>
                <option value="social">Social Media Footer</option>
                <option value="contact">Contact Footer</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                Brand Description
              </label>
              <textarea
                rows={2}
                value={project.footer.brandDescription}
                onChange={(e) =>
                  onUpdateProject((prev) => ({
                    ...prev,
                    footer: { ...prev.footer, brandDescription: e.target.value },
                  }))
                }
                className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                Copyright Line
              </label>
              <input
                type="text"
                value={project.footer.copyright}
                onChange={(e) =>
                  onUpdateProject((prev) => ({
                    ...prev,
                    footer: { ...prev.footer, copyright: e.target.value },
                  }))
                }
                className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                Email & Address
              </label>
              <input
                type="text"
                value={project.footer.email}
                onChange={(e) =>
                  onUpdateProject((prev) => ({
                    ...prev,
                    footer: { ...prev.footer, email: e.target.value },
                  }))
                }
                className="mb-2 w-full rounded-lg border px-2.5 py-1.5 text-xs"
                style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
              />
              <input
                type="text"
                value={project.footer.address}
                onChange={(e) =>
                  onUpdateProject((prev) => ({
                    ...prev,
                    footer: { ...prev.footer, address: e.target.value },
                  }))
                }
                className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
              />
            </div>
          </div>
        )}

        {fullTab === 'content' && selection.kind === 'section' && selectedSection && (
          <div className="space-y-3">
            {/* Section quick actions */}
            <div className="flex items-center gap-1.5 rounded-lg border p-1.5" style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}>
              <button
                type="button"
                onClick={() =>
                  onUpdateProject((prev) => ({
                    ...prev,
                    pages: prev.pages.map((pg) =>
                      pg.id === activePage.id
                        ? {
                            ...pg,
                            sections: pg.sections.map((s) =>
                              s.id === selectedSection.id ? { ...s, locked: !s.locked } : s
                            ),
                          }
                        : pg
                    ),
                  }))
                }
                className="inline-flex flex-1 items-center justify-center gap-1 rounded py-1 text-[10px] font-medium"
                style={{ backgroundColor: 'var(--app-surface)' }}
              >
                {selectedSection.locked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                {selectedSection.locked ? 'Locked' : 'Lock'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const dup: WebsiteSection = {
                    ...JSON.parse(JSON.stringify(selectedSection)),
                    id: createId('sec'),
                    name: `${selectedSection.name} Copy`,
                  };
                  onUpdateProject((prev) => ({
                    ...prev,
                    pages: prev.pages.map((pg) =>
                      pg.id === activePage.id
                        ? { ...pg, sections: [...pg.sections, dup] }
                        : pg
                    ),
                  }));
                }}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded py-1 text-[10px] font-medium"
                style={{ backgroundColor: 'var(--app-surface)' }}
              >
                <Copy className="h-3 w-3" />
                Duplicate
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateProject((prev) => ({
                    ...prev,
                    pages: prev.pages.map((pg) =>
                      pg.id === activePage.id
                        ? { ...pg, sections: pg.sections.filter((s) => s.id !== selectedSection.id) }
                        : pg
                    ),
                  }));
                  onSelect({ kind: 'page', pageId: activePage.id });
                }}
                className="inline-flex items-center justify-center rounded px-2 py-1 text-[10px]"
                style={{ backgroundColor: 'var(--app-surface)', color: 'var(--app-danger)' }}
                title="Delete section"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>

            {selectedSection.type === 'hero' && (
              <div>
                <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                  Hero Layout Variant
                </label>
                <select
                  value={selectedSection.variant}
                  onChange={(e) =>
                    onUpdateProject((prev) => ({
                      ...prev,
                      pages: prev.pages.map((pg) =>
                        pg.id === activePage.id
                          ? {
                              ...pg,
                              sections: pg.sections.map((s) =>
                                s.id === selectedSection.id ? { ...s, variant: e.target.value } : s
                              ),
                            }
                          : pg
                      ),
                    }))
                  }
                  className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                  style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
                >
                  <option value="centered">Centered Hero</option>
                  <option value="split">Image & Text Split Hero</option>
                  <option value="full-image">Full-Width Image Hero</option>
                  <option value="gradient">Gradient Hero</option>
                  <option value="showcase">Product Showcase Hero</option>
                  <option value="minimal">Minimal Hero</option>
                  <option value="promotional">Promotional Hero</option>
                </select>
              </div>
            )}

            {selectedSection.content.heading !== undefined && (
              <div>
                <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                  Heading
                </label>
                <input
                  type="text"
                  value={selectedSection.content.heading}
                  onChange={(e) => patchSectionContent({ heading: e.target.value })}
                  className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                  style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
                />
              </div>
            )}

            {selectedSection.content.subheading !== undefined && (
              <div>
                <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                  Subheading
                </label>
                <textarea
                  rows={2}
                  value={selectedSection.content.subheading}
                  onChange={(e) => patchSectionContent({ subheading: e.target.value })}
                  className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                  style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
                />
              </div>
            )}

            {selectedSection.content.body !== undefined && (
              <div>
                <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                  Body Copy
                </label>
                <textarea
                  rows={3}
                  value={selectedSection.content.body}
                  onChange={(e) => patchSectionContent({ body: e.target.value })}
                  className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                  style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
                />
              </div>
            )}

            {selectedSection.content.primaryCtaLabel !== undefined && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                    Button Text
                  </label>
                  <input
                    type="text"
                    value={selectedSection.content.primaryCtaLabel}
                    onChange={(e) => patchSectionContent({ primaryCtaLabel: e.target.value })}
                    className="w-full rounded border px-2 py-1 text-xs"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                    Link Target
                  </label>
                  <input
                    type="text"
                    value={selectedSection.content.primaryCtaHref ?? '#contact'}
                    onChange={(e) => patchSectionContent({ primaryCtaHref: e.target.value })}
                    className="w-full rounded border px-2 py-1 text-xs"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
                  />
                </div>
              </div>
            )}

            {selectedSection.type === 'contact' && (
              <div className="space-y-2">
                <input
                  type="text"
                  value={selectedSection.content.address ?? ''}
                  onChange={(e) => patchSectionContent({ address: e.target.value })}
                  placeholder="Address"
                  className="w-full rounded border px-2 py-1 text-xs"
                  style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
                />
                <input
                  type="text"
                  value={selectedSection.content.hours ?? ''}
                  onChange={(e) => patchSectionContent({ hours: e.target.value })}
                  placeholder="Business Hours"
                  className="w-full rounded border px-2 py-1 text-xs"
                  style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
                />
                <input
                  type="text"
                  value={selectedSection.content.email ?? ''}
                  onChange={(e) => patchSectionContent({ email: e.target.value })}
                  placeholder="Email"
                  className="w-full rounded border px-2 py-1 text-xs"
                  style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
                />
              </div>
            )}
          </div>
        )}

        {/* CONTEXTUAL ELEMENT CONTENT */}
        {fullTab === 'content' && selection.kind === 'element' && selectedSection && (
          <div className="space-y-3">
            {selection.elementKey === 'heading' && (
              <div>
                <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                  Heading Text
                </label>
                <textarea
                  rows={2}
                  value={selectedSection.content.heading ?? ''}
                  onChange={(e) => patchSectionContent({ heading: e.target.value })}
                  className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                  style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
                />
              </div>
            )}
            {selection.elementKey === 'subheading' && (
              <div>
                <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                  Subheading Text
                </label>
                <textarea
                  rows={3}
                  value={selectedSection.content.subheading ?? ''}
                  onChange={(e) => patchSectionContent({ subheading: e.target.value })}
                  className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                  style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
                />
              </div>
            )}
            {selection.elementKey === 'body' && (
              <div>
                <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                  Paragraph Text
                </label>
                <textarea
                  rows={4}
                  value={selectedSection.content.body ?? ''}
                  onChange={(e) => patchSectionContent({ body: e.target.value })}
                  className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                  style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
                />
              </div>
            )}
            {selection.elementKey === 'badge' && (
              <div>
                <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                  Badge Label
                </label>
                <input
                  type="text"
                  value={selectedSection.content.badge ?? ''}
                  onChange={(e) => patchSectionContent({ badge: e.target.value })}
                  className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                  style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
                />
              </div>
            )}
            {isButtonTarget && (
              <>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                    Button Label
                  </label>
                  <input
                    type="text"
                    value={
                      selection.elementKey === 'primaryCta'
                        ? selectedSection.content.primaryCtaLabel ?? ''
                        : selectedSection.content.secondaryCtaLabel ?? ''
                    }
                    onChange={(e) =>
                      patchSectionContent(
                        selection.elementKey === 'primaryCta'
                          ? { primaryCtaLabel: e.target.value }
                          : { secondaryCtaLabel: e.target.value }
                      )
                    }
                    className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                    Link URL / Anchor
                  </label>
                  <input
                    type="text"
                    value={
                      selection.elementKey === 'primaryCta'
                        ? selectedSection.content.primaryCtaHref ?? '#contact'
                        : selectedSection.content.secondaryCtaHref ?? '#about'
                    }
                    onChange={(e) =>
                      patchSectionContent(
                        selection.elementKey === 'primaryCta'
                          ? { primaryCtaHref: e.target.value }
                          : { secondaryCtaHref: e.target.value }
                      )
                    }
                    className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
                  />
                </div>
              </>
            )}
            {selection.elementKey === 'image' && (
              <div className="space-y-2.5">
                <input
                  ref={imgInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUploadImageForTarget(f, (url) => patchSectionContent({ image: url }));
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => imgInputRef.current?.click()}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium"
                  style={{ borderColor: 'var(--app-border-strong)', backgroundColor: 'var(--app-surface-elevated)' }}
                >
                  <Upload className="h-3.5 w-3.5" />
                  Upload Replacement Image
                </button>
                {project.mediaLibrary.length > 0 && (
                  <select
                    value={selectedSection.content.image ?? ''}
                    onChange={(e) => patchSectionContent({ image: e.target.value })}
                    className="w-full rounded-lg border px-2 py-1.5 text-xs"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
                  >
                    {project.mediaLibrary.map((m) => (
                      <option key={m.id} value={m.dataUrl}>
                        Media: {m.name}
                      </option>
                    ))}
                  </select>
                )}
                <div>
                  <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                    Image Alt Description
                  </label>
                  <input
                    type="text"
                    value={selectedSection.content.imageAlt ?? ''}
                    onChange={(e) => patchSectionContent({ imageAlt: e.target.value })}
                    className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* CONTEXTUAL BLOCK CONTENT + GROUP/LOCK/HIDE/REORDER ACTIONS */}
        {fullTab === 'content' && selection.kind === 'block' && selectedBlock && selectedSection && (
          <div className="space-y-3">
            <div className="grid grid-cols-5 gap-1 rounded-lg border p-1" style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}>
              <button
                type="button"
                onClick={() =>
                  mutateBlocksInSelectedSection((blocks) => {
                    const idx = blocks.findIndex((b) => b.id === selectedBlock.id);
                    if (idx <= 0) return blocks;
                    const copy = [...blocks];
                    const [it] = copy.splice(idx, 1);
                    copy.splice(idx - 1, 0, it);
                    return copy;
                  })
                }
                className="flex items-center justify-center rounded py-1"
                title="Move block up"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  mutateBlocksInSelectedSection((blocks) => {
                    const idx = blocks.findIndex((b) => b.id === selectedBlock.id);
                    if (idx < 0 || idx >= blocks.length - 1) return blocks;
                    const copy = [...blocks];
                    const [it] = copy.splice(idx, 1);
                    copy.splice(idx + 1, 0, it);
                    return copy;
                  })
                }
                className="flex items-center justify-center rounded py-1"
                title="Move block down"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const dup: CustomBlock = {
                    ...JSON.parse(JSON.stringify(selectedBlock)),
                    id: createId('blk'),
                    name: `${selectedBlock.name} Copy`,
                  };
                  mutateBlocksInSelectedSection((blocks) => [...blocks, dup]);
                }}
                className="flex items-center justify-center rounded py-1"
                title="Duplicate block"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  mutateBlocksInSelectedSection((blocks) =>
                    blocks.map((b) =>
                      b.id === selectedBlock.id ? { ...b, hidden: !b.hidden } : b
                    )
                  )
                }
                className="flex items-center justify-center rounded py-1"
                title="Hide or show block"
              >
                {selectedBlock.hidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  mutateBlocksInSelectedSection((blocks) =>
                    blocks.filter((b) => b.id !== selectedBlock.id)
                  );
                  onSelect({ kind: 'section', pageId: activePage.id, sectionId: selectedSection.id });
                }}
                className="flex items-center justify-center rounded py-1"
                style={{ color: 'var(--app-danger)' }}
                title="Delete block"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            {selectedBlock.type !== 'container' ? (
              <button
                type="button"
                onClick={() =>
                  mutateBlocksInSelectedSection((blocks) => {
                    const idx = blocks.findIndex((b) => b.id === selectedBlock.id);
                    if (idx < 0) return blocks;
                    const groupContainer: CustomBlock = {
                      id: createId('blk'),
                      type: 'container',
                      name: 'Grouped Container',
                      children: [selectedBlock],
                      content: {},
                      styles: {
                        display: 'flex',
                        flexDirection: 'row',
                        gap: '16px',
                        paddingTop: '16px',
                        paddingBottom: '16px',
                        paddingLeft: '16px',
                        paddingRight: '16px',
                        borderWidth: '1px',
                        borderStyle: 'solid',
                        borderColor: project.theme.colors.border,
                        borderRadius: '10px',
                      },
                    };
                    const next = [...blocks];
                    next.splice(idx, 1, groupContainer);
                    return next;
                  })
                }
                className="inline-flex w-full items-center justify-center gap-1.5 rounded border px-2.5 py-1.5 text-[11px] font-medium"
                style={{ borderColor: 'var(--app-border-strong)', backgroundColor: 'var(--app-surface-elevated)' }}
              >
                <FolderPlus className="h-3.5 w-3.5" />
                Wrap in Group Container
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  mutateBlocksInSelectedSection((blocks) => {
                    const idx = blocks.findIndex((b) => b.id === selectedBlock.id);
                    if (idx < 0) return blocks;
                    const next = [...blocks];
                    next.splice(idx, 1, ...(selectedBlock.children ?? []));
                    return next;
                  })
                }
                className="inline-flex w-full items-center justify-center gap-1.5 rounded border px-2.5 py-1.5 text-[11px] font-medium"
                style={{ borderColor: 'var(--app-border-strong)', backgroundColor: 'var(--app-surface-elevated)' }}
              >
                Ungroup Container Children
              </button>
            )}

            {(selectedBlock.type === 'button' || selectedBlock.type === 'badge') && (
              <>
                <input
                  type="text"
                  value={selectedBlock.content.label ?? ''}
                  onChange={(e) => patchBlockContent({ label: e.target.value })}
                  placeholder="Label"
                  className="w-full rounded border px-2.5 py-1.5 text-xs"
                  style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
                />
                {selectedBlock.type === 'button' && (
                  <input
                    type="text"
                    value={selectedBlock.content.href ?? '#'}
                    onChange={(e) => patchBlockContent({ href: e.target.value })}
                    placeholder="Link URL"
                    className="w-full rounded border px-2.5 py-1.5 text-xs"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
                  />
                )}
              </>
            )}

            {(selectedBlock.type === 'text' ||
              selectedBlock.type === 'card' ||
              selectedBlock.type === 'info-panel' ||
              selectedBlock.type === 'icon') && (
              <>
                <textarea
                  rows={2}
                  value={selectedBlock.content.text ?? ''}
                  onChange={(e) => patchBlockContent({ text: e.target.value })}
                  placeholder="Primary text"
                  className="w-full rounded border px-2.5 py-1.5 text-xs"
                  style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
                />
                {(selectedBlock.type === 'card' || selectedBlock.type === 'info-panel') && (
                  <textarea
                    rows={2}
                    value={selectedBlock.content.subtext ?? ''}
                    onChange={(e) => patchBlockContent({ subtext: e.target.value })}
                    placeholder="Supporting description"
                    className="w-full rounded border px-2.5 py-1.5 text-xs"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
                  />
                )}
              </>
            )}

            {selectedBlock.type === 'image' && (
              <div className="space-y-2">
                <input
                  ref={imgInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUploadImageForTarget(f, (url) => patchBlockContent({ src: url }));
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => imgInputRef.current?.click()}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded border px-3 py-1.5 text-xs font-medium"
                  style={{ borderColor: 'var(--app-border-strong)', backgroundColor: 'var(--app-surface-elevated)' }}
                >
                  <Upload className="h-3.5 w-3.5" />
                  Upload Image
                </button>
                <input
                  type="text"
                  value={selectedBlock.content.alt ?? ''}
                  onChange={(e) => patchBlockContent({ alt: e.target.value })}
                  placeholder="Alt description"
                  className="w-full rounded border px-2.5 py-1.5 text-xs"
                  style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
                />
              </div>
            )}
          </div>
        )}

        {/* STYLE & TYPOGRAPHY TAB (FULL CONTROL CUSTOMIZATION) */}
        {fullTab === 'style' && selection.kind !== 'site' && selection.kind !== 'page' && (
          <div className="space-y-3.5">
            {!isImageTarget && (
              <div className="space-y-2.5 rounded-lg border p-3" style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}>
                <div className="text-[11px] font-semibold">Typography</div>
                <select
                  value={styleVal.fontFamily ?? ''}
                  onChange={(e) => patchActiveStyle({ fontFamily: e.target.value || undefined })}
                  className="w-full rounded border px-2 py-1 text-[11px]"
                  style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                >
                  <option value="">Inherit Theme Font</option>
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.id} value={f.stack}>
                      {f.label}
                    </option>
                  ))}
                </select>

                <div className="grid grid-cols-2 gap-2">
                  <label className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                    Font Size
                    <input
                      type="text"
                      value={styleVal.fontSize ?? ''}
                      onChange={(e) => patchActiveStyle({ fontSize: e.target.value || undefined })}
                      placeholder="e.g. 24px"
                      className="mt-0.5 w-full rounded border px-2 py-1 text-[11px]"
                      style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                    />
                  </label>
                  <label className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                    Weight
                    <select
                      value={styleVal.fontWeight ?? ''}
                      onChange={(e) => patchActiveStyle({ fontWeight: e.target.value || undefined })}
                      className="mt-0.5 w-full rounded border px-2 py-1 text-[11px]"
                      style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                    >
                      <option value="">Default</option>
                      <option value="400">400 Regular</option>
                      <option value="500">500 Medium</option>
                      <option value="600">600 Semibold</option>
                      <option value="700">700 Bold</option>
                      <option value="800">800 Extrabold</option>
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <label className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                    Line Height
                    <input
                      type="text"
                      value={styleVal.lineHeight ?? ''}
                      onChange={(e) => patchActiveStyle({ lineHeight: e.target.value || undefined })}
                      placeholder="e.g. 1.4"
                      className="mt-0.5 w-full rounded border px-2 py-1 text-[11px]"
                      style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                    />
                  </label>
                  <label className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                    Letter Spacing
                    <input
                      type="text"
                      value={styleVal.letterSpacing ?? ''}
                      onChange={(e) => patchActiveStyle({ letterSpacing: e.target.value || undefined })}
                      placeholder="e.g. -0.02em"
                      className="mt-0.5 w-full rounded border px-2 py-1 text-[11px]"
                      style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                    />
                  </label>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  <select
                    value={styleVal.textAlign ?? ''}
                    onChange={(e) =>
                      patchActiveStyle({
                        textAlign: (e.target.value || undefined) as ResponsiveStyleOverride['textAlign'],
                      })
                    }
                    className="rounded border px-1.5 py-1 text-[10px]"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                  >
                    <option value="">Align</option>
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                    <option value="justify">Justify</option>
                  </select>
                  <select
                    value={styleVal.textTransform ?? ''}
                    onChange={(e) =>
                      patchActiveStyle({
                        textTransform: (e.target.value || undefined) as ResponsiveStyleOverride['textTransform'],
                      })
                    }
                    className="rounded border px-1.5 py-1 text-[10px]"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                  >
                    <option value="">Case</option>
                    <option value="uppercase">UPPER</option>
                    <option value="capitalize">Title</option>
                    <option value="lowercase">lower</option>
                  </select>
                  <select
                    value={styleVal.textDecoration ?? ''}
                    onChange={(e) =>
                      patchActiveStyle({
                        textDecoration: (e.target.value || undefined) as ResponsiveStyleOverride['textDecoration'],
                      })
                    }
                    className="rounded border px-1.5 py-1 text-[10px]"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                  >
                    <option value="">Decor</option>
                    <option value="none">None</option>
                    <option value="underline">Underline</option>
                    <option value="line-through">Strike</option>
                  </select>
                </div>

                {isTextTarget && (
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                      Text Color
                    </span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={normalizeHex(styleVal.color ?? project.theme.colors.text)}
                        onChange={(e) => patchActiveStyle({ color: e.target.value })}
                        className="h-6 w-7 cursor-pointer rounded"
                      />
                      {styleVal.color && (
                        <button
                          type="button"
                          onClick={() => patchActiveStyle({ color: undefined })}
                          className="text-[10px] underline"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Appearance */}
            <div className="space-y-2.5 rounded-lg border p-3" style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}>
              <div className="text-[11px] font-semibold">Appearance</div>

              <div className="flex items-center justify-between">
                <span className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                  Background Fill
                </span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={normalizeHex(styleVal.backgroundColor ?? project.theme.colors.surface)}
                    onChange={(e) => patchActiveStyle({ backgroundColor: e.target.value })}
                    className="h-6 w-7 cursor-pointer rounded"
                  />
                  {styleVal.backgroundColor && (
                    <button
                      type="button"
                      onClick={() => patchActiveStyle({ backgroundColor: undefined })}
                      className="text-[10px] underline"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                <label className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                  Border W
                  <input
                    type="text"
                    value={styleVal.borderWidth ?? ''}
                    onChange={(e) =>
                      patchActiveStyle({
                        borderWidth: e.target.value || undefined,
                        borderStyle: styleVal.borderStyle ?? 'solid',
                      })
                    }
                    placeholder="1px"
                    className="mt-0.5 w-full rounded border px-1.5 py-1 text-[11px]"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                  />
                </label>
                <label className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                  Radius
                  <input
                    type="text"
                    value={styleVal.borderRadius ?? ''}
                    onChange={(e) => patchActiveStyle({ borderRadius: e.target.value || undefined })}
                    placeholder="8px"
                    className="mt-0.5 w-full rounded border px-1.5 py-1 text-[11px]"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                  />
                </label>
                <label className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                  Border Color
                  <input
                    type="color"
                    value={normalizeHex(styleVal.borderColor ?? project.theme.colors.border)}
                    onChange={(e) => patchActiveStyle({ borderColor: e.target.value })}
                    className="mt-0.5 h-7 w-full cursor-pointer rounded border"
                  />
                </label>
              </div>

              <div>
                <div className="flex justify-between text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                  <span>Opacity</span>
                  <span className="tabular-nums">{Math.round((styleVal.opacity ?? 1) * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={Math.round((styleVal.opacity ?? 1) * 100)}
                  onChange={(e) => patchActiveStyle({ opacity: Number(e.target.value) / 100 })}
                  className="w-full accent-violet-600"
                />
              </div>

              <label className="block text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                Shadow Preset
                <select
                  value={styleVal.boxShadow ?? ''}
                  onChange={(e) => patchActiveStyle({ boxShadow: e.target.value || undefined })}
                  className="mt-0.5 w-full rounded border px-2 py-1 text-[11px]"
                  style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                >
                  <option value="">None</option>
                  <option value="0 4px 12px rgba(0,0,0,0.08)">Subtle Soft</option>
                  <option value="0 12px 28px -8px rgba(0,0,0,0.18)">Medium Elevation</option>
                  <option value="0 22px 44px -12px rgba(0,0,0,0.28)">Deep Studio</option>
                </select>
              </label>
            </div>
          </div>
        )}

        {/* LAYOUT & DIMENSIONS TAB (FULL CONTROL CUSTOMIZATION) */}
        {fullTab === 'layout' && selection.kind !== 'site' && selection.kind !== 'page' && (
          <div className="space-y-3.5">
            <div className="space-y-2.5 rounded-lg border p-3" style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}>
              <div className="text-[11px] font-semibold">Dimensions & Constraints</div>
              <div className="grid grid-cols-2 gap-2">
                <label className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                  Width
                  <input
                    type="text"
                    value={styleVal.width ?? ''}
                    onChange={(e) => patchActiveStyle({ width: e.target.value || undefined })}
                    placeholder="auto / 100%"
                    className="mt-0.5 w-full rounded border px-2 py-1 text-[11px]"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                  />
                </label>
                <label className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                  Height
                  <input
                    type="text"
                    value={styleVal.height ?? ''}
                    onChange={(e) => patchActiveStyle({ height: e.target.value || undefined })}
                    placeholder="auto / 320px"
                    className="mt-0.5 w-full rounded border px-2 py-1 text-[11px]"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                  />
                </label>
                <label className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                  Min Width
                  <input
                    type="text"
                    value={styleVal.minWidth ?? ''}
                    onChange={(e) => patchActiveStyle({ minWidth: e.target.value || undefined })}
                    placeholder="0px"
                    className="mt-0.5 w-full rounded border px-2 py-1 text-[11px]"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                  />
                </label>
                <label className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                  Max Width
                  <input
                    type="text"
                    value={styleVal.maxWidth ?? ''}
                    onChange={(e) => patchActiveStyle({ maxWidth: e.target.value || undefined })}
                    placeholder="1200px"
                    className="mt-0.5 w-full rounded border px-2 py-1 text-[11px]"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                  />
                </label>
              </div>
            </div>

            <div className="space-y-2.5 rounded-lg border p-3" style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}>
              <div className="text-[11px] font-semibold">Padding & Margin</div>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['paddingTop', 'Pad Top'],
                    ['paddingBottom', 'Pad Bottom'],
                    ['paddingLeft', 'Pad Left'],
                    ['paddingRight', 'Pad Right'],
                    ['marginTop', 'Margin Top'],
                    ['marginBottom', 'Margin Bottom'],
                  ] as const
                ).map(([prop, lbl]) => (
                  <label key={prop} className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                    {lbl}
                    <input
                      type="text"
                      value={styleVal[prop] ?? ''}
                      onChange={(e) => patchActiveStyle({ [prop]: e.target.value || undefined })}
                      placeholder="0px"
                      className="mt-0.5 w-full rounded border px-2 py-1 text-[11px]"
                      style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 rounded-lg border p-3" style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}>
              <div className="text-[11px] font-semibold">Flex / Grid & Stacking</div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={styleVal.display ?? ''}
                  onChange={(e) =>
                    patchActiveStyle({
                      display: (e.target.value || undefined) as ResponsiveStyleOverride['display'],
                    })
                  }
                  className="rounded border px-2 py-1 text-[11px]"
                  style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                >
                  <option value="">Display: Auto</option>
                  <option value="block">Block</option>
                  <option value="flex">Flex</option>
                  <option value="grid">Grid</option>
                  <option value="inline-flex">Inline Flex</option>
                </select>
                <select
                  value={styleVal.flexDirection ?? ''}
                  onChange={(e) =>
                    patchActiveStyle({
                      flexDirection: (e.target.value || undefined) as ResponsiveStyleOverride['flexDirection'],
                    })
                  }
                  className="rounded border px-2 py-1 text-[11px]"
                  style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                >
                  <option value="">Direction</option>
                  <option value="row">Row</option>
                  <option value="column">Column</option>
                </select>
                <select
                  value={styleVal.justifyContent ?? ''}
                  onChange={(e) =>
                    patchActiveStyle({
                      justifyContent: (e.target.value || undefined) as ResponsiveStyleOverride['justifyContent'],
                    })
                  }
                  className="rounded border px-2 py-1 text-[11px]"
                  style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                >
                  <option value="">Justify</option>
                  <option value="flex-start">Start</option>
                  <option value="center">Center</option>
                  <option value="flex-end">End</option>
                  <option value="space-between">Space Between</option>
                </select>
                <select
                  value={styleVal.alignItems ?? ''}
                  onChange={(e) =>
                    patchActiveStyle({
                      alignItems: (e.target.value || undefined) as ResponsiveStyleOverride['alignItems'],
                    })
                  }
                  className="rounded border px-2 py-1 text-[11px]"
                  style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                >
                  <option value="">Align Items</option>
                  <option value="flex-start">Start</option>
                  <option value="center">Center</option>
                  <option value="flex-end">End</option>
                  <option value="stretch">Stretch</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                  Gap
                  <input
                    type="text"
                    value={styleVal.gap ?? ''}
                    onChange={(e) => patchActiveStyle({ gap: e.target.value || undefined })}
                    placeholder="16px"
                    className="mt-0.5 w-full rounded border px-2 py-1 text-[11px]"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                  />
                </label>
                <label className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                  Z-Index
                  <input
                    type="number"
                    value={styleVal.zIndex ?? 0}
                    onChange={(e) => patchActiveStyle({ zIndex: Number(e.target.value) })}
                    className="mt-0.5 w-full rounded border px-2 py-1 text-[11px] tabular-nums"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                  />
                </label>
              </div>

              <label className="flex items-center justify-between pt-1 text-[11px]">
                <span>Hide on {device === 'desktop' ? 'All Devices' : device}</span>
                <input
                  type="checkbox"
                  checked={Boolean(styleVal.hidden)}
                  onChange={(e) => patchActiveStyle({ hidden: e.target.checked })}
                />
              </label>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

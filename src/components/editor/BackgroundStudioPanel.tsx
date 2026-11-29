import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  Palette,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  BackgroundConfig,
  BackgroundLayer,
  BlendMode,
  MediaAsset,
  PatternId,
  SavedPalette,
  SelectionTarget,
  TextureId,
  WebsitePage,
  WebsiteProject,
} from '../../types/project';
import {
  GRADIENT_PRESETS,
  PATTERN_CATALOG,
  SOLID_COLOR_GROUPS,
  TEXTURE_CATALOG,
  compileBackgroundToCss,
} from '../../data/backgrounds';
import { PALETTE_COLLECTION } from '../../data/themes';
import {
  ColorHarmonyMode,
  generateColorHarmony,
  hexToHsl,
  hexToRgb,
  hslToHex,
  mixColors,
  normalizeHex,
  rgbToHex,
} from '../../utils/color';
import { createId } from '../../utils/id';

type BgTargetKind = 'site' | 'page' | 'navigation' | 'footer' | 'section' | 'element' | 'block';

interface BackgroundStudioPanelProps {
  project: WebsiteProject;
  activePage: WebsitePage;
  selection: SelectionTarget;
  onUpdateProject: (updater: (prev: WebsiteProject) => WebsiteProject) => void;
}

export const BackgroundStudioPanel: React.FC<BackgroundStudioPanelProps> = ({
  project,
  activePage,
  selection,
  onUpdateProject,
}) => {
  const defaultTarget: BgTargetKind =
    selection.kind === 'section'
      ? 'section'
      : selection.kind === 'element'
      ? 'element'
      : selection.kind === 'block'
      ? 'block'
      : selection.kind === 'navigation'
      ? 'navigation'
      : selection.kind === 'footer'
      ? 'footer'
      : 'page';

  const [targetKind, setTargetKind] = useState<BgTargetKind>(defaultTarget);
  const [studioTab, setStudioTab] = useState<'layers' | 'palettes' | 'mixer'>('layers');
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [paletteGroup, setPaletteGroup] = useState<string>('All');
  const [mixerColors, setMixerColors] = useState<{ color: string; weight: number }[]>([
    { color: project.theme.colors.primary, weight: 50 },
    { color: project.theme.colors.accent, weight: 50 },
  ]);
  const [harmonyMode, setHarmonyMode] = useState<ColorHarmonyMode>('analogous');
  const [paletteNameDraft, setPaletteNameDraft] = useState('');
  const [editingPaletteId, setEditingPaletteId] = useState<string | null>(null);
  const bgFileRef = useRef<HTMLInputElement>(null);

  const selectedSectionId =
    selection.kind === 'section' || selection.kind === 'element' || selection.kind === 'block'
      ? selection.sectionId
      : activePage.sections[0]?.id;

  const getCurrentBackground = (): BackgroundConfig => {
    if (targetKind === 'site') return project.theme.siteBackground;
    if (targetKind === 'page') return activePage.background ?? { layers: [] };
    if (targetKind === 'navigation') return project.navigation.styles.background ?? { layers: [] };
    if (targetKind === 'footer') return project.footer.styles.background ?? { layers: [] };
    const sec = activePage.sections.find((s) => s.id === selectedSectionId);
    if (!sec) return { layers: [] };
    if (targetKind === 'element' && selection.kind === 'element') {
      return sec.elementOverrides?.[selection.elementKey]?.background ?? { layers: [] };
    }
    if (targetKind === 'block' && selection.kind === 'block') {
      return sec.blocks.find((b) => b.id === selection.blockId)?.styles.background ?? { layers: [] };
    }
    return sec.styles.background ?? { layers: [] };
  };

  const updateCurrentBackground = (nextBg: BackgroundConfig) => {
    onUpdateProject((prev) => {
      if (targetKind === 'site') {
        return {
          ...prev,
          theme: { ...prev.theme, siteBackground: nextBg },
        };
      }
      if (targetKind === 'navigation') {
        return {
          ...prev,
          navigation: {
            ...prev.navigation,
            styles: { ...prev.navigation.styles, background: nextBg },
          },
        };
      }
      if (targetKind === 'footer') {
        return {
          ...prev,
          footer: {
            ...prev.footer,
            styles: { ...prev.footer.styles, background: nextBg },
          },
        };
      }
      return {
        ...prev,
        pages: prev.pages.map((pg) => {
          if (pg.id !== activePage.id) return pg;
          if (targetKind === 'page') {
            return { ...pg, background: nextBg };
          }
          return {
            ...pg,
            sections: pg.sections.map((sec) => {
              if (sec.id !== selectedSectionId) return sec;
              if (targetKind === 'element' && selection.kind === 'element') {
                return {
                  ...sec,
                  elementOverrides: {
                    ...sec.elementOverrides,
                    [selection.elementKey]: {
                      ...(sec.elementOverrides?.[selection.elementKey] ?? {}),
                      background: nextBg,
                    },
                  },
                };
              }
              if (targetKind === 'block' && selection.kind === 'block') {
                return {
                  ...sec,
                  blocks: sec.blocks.map((b) =>
                    b.id === selection.blockId
                      ? { ...b, styles: { ...b.styles, background: nextBg } }
                      : b
                  ),
                };
              }
              return { ...sec, styles: { ...sec.styles, background: nextBg } };
            }),
          };
        }),
      };
    });
  };

  const bgConfig = getCurrentBackground();
  const layers = bgConfig.layers;
  const activeLayer = layers.find((l) => l.id === selectedLayerId) ?? layers[layers.length - 1] ?? null;

  const addLayer = (type: BackgroundLayer['type']) => {
    const base: BackgroundLayer = {
      id: createId('bgl'),
      type,
      name:
        type === 'solid'
          ? 'Solid Color'
          : type === 'gradient'
          ? 'Gradient'
          : type === 'pattern'
          ? 'Pattern'
          : type === 'texture'
          ? 'Texture'
          : type === 'image'
          ? 'Background Image'
          : 'Color Overlay',
      visible: true,
      opacity: type === 'pattern' ? 0.25 : type === 'overlay' ? 0.35 : 1,
      blendMode: 'normal',
      ...(type === 'solid' ? { color: project.theme.colors.surface } : {}),
      ...(type === 'overlay' ? { color: '#09090B' } : {}),
      ...(type === 'gradient'
        ? {
            gradientType: 'linear' as const,
            angle: 135,
            gradientPosition: 'center',
            stops: [
              { id: createId('st'), color: '#111114', opacity: 1, position: 0 },
              { id: createId('st'), color: '#7C3AED', opacity: 1, position: 100 },
            ],
          }
        : {}),
      ...(type === 'pattern'
        ? {
            patternId: 'dots' as PatternId,
            patternColor: project.theme.colors.accent,
            patternSize: 20,
            patternSpacing: 4,
            patternRotation: 0,
          }
        : {}),
      ...(type === 'texture'
        ? {
            textureId: 'paper' as TextureId,
            textureScale: 160,
            textureIntensity: 0.35,
            textureTint: '#71717A',
          }
        : {}),
      ...(type === 'image'
        ? {
            imageSrc: project.mediaLibrary[0]?.dataUrl ?? '',
            imagePosition: 'center',
            imageSize: 'cover' as const,
            imageRepeat: 'no-repeat' as const,
            imageBlur: 0,
            imageBrightness: 100,
            imageContrast: 100,
            overlayColor: '#09090B',
            overlayOpacity: 0,
          }
        : {}),
    };
    const next = [...layers, base];
    updateCurrentBackground({ layers: next });
    setSelectedLayerId(base.id);
  };

  const patchLayer = (layerId: string, patch: Partial<BackgroundLayer>) => {
    updateCurrentBackground({
      layers: layers.map((l) => (l.id === layerId ? { ...l, ...patch } : l)),
    });
  };

  const moveLayer = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= layers.length) return;
    const copy = [...layers];
    const [item] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, item);
    updateCurrentBackground({ layers: copy });
  };

  const duplicateLayer = (layer: BackgroundLayer) => {
    const dup: BackgroundLayer = {
      ...JSON.parse(JSON.stringify(layer)),
      id: createId('bgl'),
      name: `${layer.name} Copy`,
    };
    updateCurrentBackground({ layers: [...layers, dup] });
    setSelectedLayerId(dup.id);
  };

  const deleteLayer = (layerId: string) => {
    updateCurrentBackground({ layers: layers.filter((l) => l.id !== layerId) });
  };

  const handleUploadBgImage = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      const mediaItem: MediaAsset = {
        id: createId('med'),
        name: file.name,
        dataUrl,
        mimeType: file.type || 'image/png',
        category: 'upload',
        createdAt: new Date().toISOString(),
      };
      onUpdateProject((prev) => ({
        ...prev,
        mediaLibrary: [mediaItem, ...prev.mediaLibrary],
      }));
      if (activeLayer && activeLayer.type === 'image') {
        patchLayer(activeLayer.id, { imageSrc: dataUrl });
      } else {
        const imgLayer: BackgroundLayer = {
          id: createId('bgl'),
          type: 'image',
          name: file.name,
          visible: true,
          opacity: 1,
          blendMode: 'normal',
          imageSrc: dataUrl,
          imagePosition: 'center',
          imageSize: 'cover',
          imageRepeat: 'no-repeat',
          imageBlur: 0,
          imageBrightness: 100,
          imageContrast: 100,
          overlayColor: '#09090B',
          overlayOpacity: 0.2,
        };
        updateCurrentBackground({ layers: [...layers, imgLayer] });
        setSelectedLayerId(imgLayer.id);
      }
    };
    reader.readAsDataURL(file);
  };

  const mixedHex = useMemo(() => mixColors(mixerColors), [mixerColors]);
  const harmonySwatches = useMemo(
    () => generateColorHarmony(mixedHex, harmonyMode),
    [mixedHex, harmonyMode]
  );

  const compiledPreview = useMemo(() => compileBackgroundToCss(bgConfig), [bgConfig]);

  const applyPaletteToWebsite = (colors: string[]) => {
    const [bg, surface, primary, accent, text] = [
      colors[0] ?? '#FAFAFA',
      colors[1] ?? '#FFFFFF',
      colors[2] ?? '#111114',
      colors[3] ?? '#7C3AED',
      colors[4] ?? '#09090B',
    ];
    onUpdateProject((prev) => ({
      ...prev,
      theme: {
        ...prev.theme,
        colors: {
          ...prev.theme.colors,
          background: bg,
          surface,
          primary,
          accent,
          text,
        },
        siteBackground: {
          layers: [
            {
              id: createId('bg'),
              type: 'solid',
              name: 'Palette Base',
              visible: true,
              opacity: 1,
              blendMode: 'normal',
              color: bg,
            },
          ],
        },
      },
    }));
  };

  const saveMixedPalette = () => {
    const name = paletteNameDraft.trim() || `Custom Mix ${project.savedPalettes.length + 1}`;
    const nextColors = [
      ...mixerColors.map((m) => normalizeHex(m.color)),
      mixedHex,
      harmonySwatches[1] ?? mixedHex,
    ].slice(0, 5);

    onUpdateProject((prev) => {
      if (editingPaletteId) {
        return {
          ...prev,
          savedPalettes: prev.savedPalettes.map((p) =>
            p.id === editingPaletteId ? { ...p, name, colors: nextColors } : p
          ),
        };
      }
      const created: SavedPalette = {
        id: createId('pal'),
        name,
        colors: nextColors,
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        savedPalettes: [created, ...prev.savedPalettes],
      };
    });
    setPaletteNameDraft('');
    setEditingPaletteId(null);
  };

  const activeRgb = activeLayer?.color ? hexToRgb(activeLayer.color) : { r: 124, g: 58, b: 237 };
  const activeHsl = activeLayer?.color ? hexToHsl(activeLayer.color) : { h: 262, s: 83, l: 58 };

  return (
    <div className="space-y-4 text-xs">
      {/* Target selector */}
      <div>
        <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--app-text-muted)' }}>
          Apply Background To
        </label>
        <select
          value={targetKind}
          onChange={(e) => setTargetKind(e.target.value as BgTargetKind)}
          className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
          style={{
            backgroundColor: 'var(--app-surface-elevated)',
            borderColor: 'var(--app-border)',
            color: 'var(--app-text)',
          }}
        >
          <option value="site">Entire Website</option>
          <option value="page">Current Page ({activePage.title})</option>
          <option value="section">
            Selected Section ({activePage.sections.find((s) => s.id === selectedSectionId)?.name ?? 'First'})
          </option>
          <option value="navigation">Header / Navigation</option>
          <option value="footer">Footer</option>
          {selection.kind === 'element' && (
            <option value="element">Selected Element ({selection.label})</option>
          )}
          {selection.kind === 'block' && <option value="block">Selected Block</option>}
        </select>
      </div>

      {/* Studio Sub-tabs */}
      <div
        className="grid grid-cols-3 gap-1 rounded-lg border p-1"
        style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
      >
        {(
          [
            ['layers', 'Layers'],
            ['palettes', 'Palettes'],
            ['mixer', 'Color Mixer'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setStudioTab(id)}
            className="rounded-md py-1 text-[11px] font-medium"
            style={{
              backgroundColor: studioTab === id ? 'var(--app-surface)' : 'transparent',
              color: studioTab === id ? 'var(--app-text)' : 'var(--app-text-muted)',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {studioTab === 'layers' && (
        <div className="space-y-4">
          {/* Live swatch preview */}
          <div
            className="relative h-14 w-full overflow-hidden rounded-lg border"
            style={{
              borderColor: 'var(--app-border-strong)',
              backgroundColor: project.theme.colors.background,
              ...compiledPreview.style,
            }}
          >
            {compiledPreview.imageLayerStyle && (
              <div className="absolute inset-0" style={compiledPreview.imageLayerStyle} />
            )}
            {compiledPreview.overlayStyle && (
              <div className="absolute inset-0" style={compiledPreview.overlayStyle} />
            )}
            <span className="absolute bottom-1.5 right-2 rounded bg-black/60 px-1.5 py-0.5 text-[10px] text-white">
              {layers.filter((l) => l.visible).length} active layer(s)
            </span>
          </div>

          {/* Add layer buttons */}
          <div>
            <div className="mb-1.5 text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
              Add Background Layer
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  ['solid', 'Solid'],
                  ['gradient', 'Gradient'],
                  ['pattern', 'Pattern'],
                  ['texture', 'Texture'],
                  ['image', 'Image'],
                  ['overlay', 'Overlay'],
                ] as const
              ).map(([type, label]) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => addLayer(type)}
                  className="inline-flex items-center justify-center gap-1 rounded-md border px-2 py-1.5 text-[11px] font-medium hover:opacity-90"
                  style={{
                    borderColor: 'var(--app-border)',
                    backgroundColor: 'var(--app-surface-elevated)',
                    color: 'var(--app-text)',
                  }}
                >
                  <Plus className="h-3 w-3" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Layer stack */}
          <div className="space-y-1.5">
            {layers.length === 0 ? (
              <p className="rounded-lg border p-3 text-center text-[11px]" style={{ borderColor: 'var(--app-border)', color: 'var(--app-text-muted)' }}>
                No layers on this target yet. Add a solid color, gradient, pattern, texture, or image above.
              </p>
            ) : (
              layers.map((layer, idx) => {
                const isActive = activeLayer?.id === layer.id;
                return (
                  <div
                    key={layer.id}
                    onClick={() => setSelectedLayerId(layer.id)}
                    className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-2"
                    style={{
                      borderColor: isActive ? 'var(--app-accent)' : 'var(--app-border)',
                      backgroundColor: isActive ? 'var(--app-accent-soft)' : 'var(--app-surface-elevated)',
                    }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[11px] font-semibold">{layer.name}</div>
                      <div className="text-[10px] capitalize" style={{ color: 'var(--app-text-muted)' }}>
                        {layer.type} · {Math.round(layer.opacity * 100)}%
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => moveLayer(idx, -1)}
                        className="rounded p-1 hover:opacity-75"
                        title="Move layer down"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveLayer(idx, 1)}
                        className="rounded p-1 hover:opacity-75"
                        title="Move layer up"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => patchLayer(layer.id, { visible: !layer.visible })}
                        className="rounded p-1 hover:opacity-75"
                        title={layer.visible ? 'Hide layer' : 'Show layer'}
                      >
                        {layer.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateLayer(layer)}
                        className="rounded p-1 hover:opacity-75"
                        title="Duplicate layer"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteLayer(layer.id)}
                        className="rounded p-1 hover:opacity-75"
                        style={{ color: 'var(--app-danger)' }}
                        title="Delete layer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Active layer controls */}
          {activeLayer && (
            <div
              className="space-y-3 rounded-lg border p-3"
              style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold">Edit: {activeLayer.name}</span>
                <select
                  value={activeLayer.blendMode}
                  onChange={(e) => patchLayer(activeLayer.id, { blendMode: e.target.value as BlendMode })}
                  className="rounded border px-1.5 py-0.5 text-[10px]"
                  style={{
                    borderColor: 'var(--app-border)',
                    backgroundColor: 'var(--app-surface)',
                    color: 'var(--app-text)',
                  }}
                >
                  <option value="normal">Normal</option>
                  <option value="multiply">Multiply</option>
                  <option value="screen">Screen</option>
                  <option value="overlay">Overlay</option>
                  <option value="soft-light">Soft Light</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                  <span>Layer Opacity</span>
                  <span className="tabular-nums">{Math.round(activeLayer.opacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(activeLayer.opacity * 100)}
                  onChange={(e) => patchLayer(activeLayer.id, { opacity: Number(e.target.value) / 100 })}
                  className="w-full accent-violet-600"
                />
              </div>

              {/* A. SOLID / OVERLAY */}
              {(activeLayer.type === 'solid' || activeLayer.type === 'overlay') && (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={normalizeHex(activeLayer.color ?? '#FFFFFF')}
                      onChange={(e) => patchLayer(activeLayer.id, { color: e.target.value.toUpperCase() })}
                      className="h-7 w-9 cursor-pointer rounded border"
                    />
                    <input
                      type="text"
                      value={activeLayer.color ?? '#FFFFFF'}
                      onChange={(e) => patchLayer(activeLayer.id, { color: e.target.value })}
                      className="flex-1 rounded border px-2 py-1 font-mono text-[11px]"
                      style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)' }}
                    />
                  </div>

                  {/* RGB Controls */}
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['r', 'g', 'b'] as const).map((ch) => (
                      <label key={ch} className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                        {ch.toUpperCase()}
                        <input
                          type="number"
                          min={0}
                          max={255}
                          value={activeRgb[ch]}
                          onChange={(e) => {
                            const nextRgb = { ...activeRgb, [ch]: Number(e.target.value) };
                            patchLayer(activeLayer.id, { color: rgbToHex(nextRgb) });
                          }}
                          className="mt-0.5 w-full rounded border px-1.5 py-0.5 text-[11px] tabular-nums"
                          style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                        />
                      </label>
                    ))}
                  </div>

                  {/* HSL Controls */}
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        ['h', 360, 'H°'],
                        ['s', 100, 'S%'],
                        ['l', 100, 'L%'],
                      ] as const
                    ).map(([ch, max, lbl]) => (
                      <label key={ch} className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                        {lbl}
                        <input
                          type="number"
                          min={0}
                          max={max}
                          value={activeHsl[ch]}
                          onChange={(e) => {
                            const nextHsl = { ...activeHsl, [ch]: Number(e.target.value) };
                            patchLayer(activeLayer.id, { color: hslToHex(nextHsl) });
                          }}
                          className="mt-0.5 w-full rounded border px-1.5 py-0.5 text-[11px] tabular-nums"
                          style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                        />
                      </label>
                    ))}
                  </div>

                  {/* Solid Presets */}
                  <div className="space-y-2 pt-1">
                    {SOLID_COLOR_GROUPS.map((grp) => (
                      <div key={grp.group}>
                        <div className="mb-1 text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                          {grp.group}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {grp.colors.map((c) => (
                            <button
                              key={c.hex}
                              type="button"
                              onClick={() => patchLayer(activeLayer.id, { color: c.hex })}
                              className="h-5 w-5 rounded border"
                              style={{ backgroundColor: c.hex, borderColor: 'var(--app-border-strong)' }}
                              title={`${c.name} (${c.hex})`}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* B. GRADIENT */}
              {activeLayer.type === 'gradient' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={activeLayer.gradientType ?? 'linear'}
                      onChange={(e) =>
                        patchLayer(activeLayer.id, {
                          gradientType: e.target.value as 'linear' | 'radial' | 'conic',
                        })
                      }
                      className="rounded border px-2 py-1 text-[11px]"
                      style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                    >
                      <option value="linear">Linear</option>
                      <option value="radial">Radial</option>
                      <option value="conic">Conic</option>
                    </select>
                    <select
                      value={activeLayer.gradientPosition ?? 'center'}
                      onChange={(e) => patchLayer(activeLayer.id, { gradientPosition: e.target.value })}
                      className="rounded border px-2 py-1 text-[11px]"
                      style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                    >
                      <option value="center">Center</option>
                      <option value="top left">Top Left</option>
                      <option value="top right">Top Right</option>
                      <option value="bottom left">Bottom Left</option>
                      <option value="bottom right">Bottom Right</option>
                    </select>
                  </div>

                  {activeLayer.gradientType !== 'radial' && (
                    <div>
                      <div className="flex justify-between text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                        <span>Angle / Direction</span>
                        <span className="tabular-nums">{activeLayer.angle ?? 135}°</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={360}
                        value={activeLayer.angle ?? 135}
                        onChange={(e) => patchLayer(activeLayer.id, { angle: Number(e.target.value) })}
                        className="w-full accent-violet-600"
                      />
                    </div>
                  )}

                  {/* Color Stops */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                        Gradient Stops
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const stops = activeLayer.stops ?? [];
                          patchLayer(activeLayer.id, {
                            stops: [
                              ...stops,
                              { id: createId('st'), color: '#8B5CF6', opacity: 1, position: 50 },
                            ],
                          });
                        }}
                        className="text-[10px] font-semibold"
                        style={{ color: 'var(--app-accent)' }}
                      >
                        + Add Stop
                      </button>
                    </div>

                    {(activeLayer.stops ?? []).map((stop, sIdx) => (
                      <div
                        key={stop.id}
                        className="flex items-center gap-1.5 rounded border p-1.5"
                        style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)' }}
                      >
                        <input
                          type="color"
                          value={normalizeHex(stop.color)}
                          onChange={(e) => {
                            const nextStops = (activeLayer.stops ?? []).map((st) =>
                              st.id === stop.id ? { ...st, color: e.target.value } : st
                            );
                            patchLayer(activeLayer.id, { stops: nextStops });
                          }}
                          className="h-5 w-6 shrink-0 cursor-pointer rounded"
                        />
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={stop.position}
                          onChange={(e) => {
                            const nextStops = (activeLayer.stops ?? []).map((st) =>
                              st.id === stop.id ? { ...st, position: Number(e.target.value) } : st
                            );
                            patchLayer(activeLayer.id, { stops: nextStops });
                          }}
                          className="w-12 rounded border px-1 py-0.5 text-[10px] tabular-nums"
                          style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
                          title="Position %"
                        />
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={Math.round(stop.opacity * 100)}
                          onChange={(e) => {
                            const nextStops = (activeLayer.stops ?? []).map((st) =>
                              st.id === stop.id ? { ...st, opacity: Number(e.target.value) / 100 } : st
                            );
                            patchLayer(activeLayer.id, { stops: nextStops });
                          }}
                          className="w-12 rounded border px-1 py-0.5 text-[10px] tabular-nums"
                          style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
                          title="Stop Opacity %"
                        />
                        {(activeLayer.stops?.length ?? 0) > 2 && (
                          <button
                            type="button"
                            onClick={() =>
                              patchLayer(activeLayer.id, {
                                stops: (activeLayer.stops ?? []).filter((st) => st.id !== stop.id),
                              })
                            }
                            className="ml-auto text-[10px]"
                            style={{ color: 'var(--app-danger)' }}
                            title="Remove stop"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Gradient Presets */}
                  <div>
                    <div className="mb-1 text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                      Gradient Presets
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {GRADIENT_PRESETS.map((gp) => (
                        <button
                          key={gp.id}
                          type="button"
                          onClick={() =>
                            patchLayer(activeLayer.id, {
                              gradientType: gp.gradientType,
                              angle: gp.angle,
                              stops: gp.stops.map((s) => ({ ...s, id: createId('st') })),
                              name: gp.name,
                            })
                          }
                          className="rounded border p-1.5 text-left text-[10px]"
                          style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)' }}
                        >
                          <div className="font-medium truncate">{gp.name}</div>
                          <div className="text-[9px]" style={{ color: 'var(--app-text-muted)' }}>
                            {gp.category}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* C. PATTERN */}
              {activeLayer.type === 'pattern' && (
                <div className="space-y-2.5">
                  <select
                    value={activeLayer.patternId ?? 'dots'}
                    onChange={(e) => patchLayer(activeLayer.id, { patternId: e.target.value as PatternId })}
                    className="w-full rounded border px-2 py-1.5 text-[11px]"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                  >
                    {PATTERN_CATALOG.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>Color</span>
                    <input
                      type="color"
                      value={normalizeHex(activeLayer.patternColor ?? '#7C3AED')}
                      onChange={(e) => patchLayer(activeLayer.id, { patternColor: e.target.value })}
                      className="h-6 w-8 cursor-pointer rounded"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                      <span>Size</span>
                      <span className="tabular-nums">{activeLayer.patternSize ?? 20}px</span>
                    </div>
                    <input
                      type="range"
                      min={8}
                      max={64}
                      value={activeLayer.patternSize ?? 20}
                      onChange={(e) => patchLayer(activeLayer.id, { patternSize: Number(e.target.value) })}
                      className="w-full accent-violet-600"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                      <span>Spacing</span>
                      <span className="tabular-nums">{activeLayer.patternSpacing ?? 4}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={48}
                      value={activeLayer.patternSpacing ?? 4}
                      onChange={(e) => patchLayer(activeLayer.id, { patternSpacing: Number(e.target.value) })}
                      className="w-full accent-violet-600"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                      <span>Rotation</span>
                      <span className="tabular-nums">{activeLayer.patternRotation ?? 0}°</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={180}
                      value={activeLayer.patternRotation ?? 0}
                      onChange={(e) => patchLayer(activeLayer.id, { patternRotation: Number(e.target.value) })}
                      className="w-full accent-violet-600"
                    />
                  </div>
                </div>
              )}

              {/* D. TEXTURE */}
              {activeLayer.type === 'texture' && (
                <div className="space-y-2.5">
                  <select
                    value={activeLayer.textureId ?? 'paper'}
                    onChange={(e) => patchLayer(activeLayer.id, { textureId: e.target.value as TextureId })}
                    className="w-full rounded border px-2 py-1.5 text-[11px]"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                  >
                    {TEXTURE_CATALOG.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} — {t.description}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>Tint</span>
                    <input
                      type="color"
                      value={normalizeHex(activeLayer.textureTint ?? '#71717A')}
                      onChange={(e) => patchLayer(activeLayer.id, { textureTint: e.target.value })}
                      className="h-6 w-8 cursor-pointer rounded"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                      <span>Intensity</span>
                      <span className="tabular-nums">{Math.round((activeLayer.textureIntensity ?? 0.35) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={100}
                      value={Math.round((activeLayer.textureIntensity ?? 0.35) * 100)}
                      onChange={(e) => patchLayer(activeLayer.id, { textureIntensity: Number(e.target.value) / 100 })}
                      className="w-full accent-violet-600"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                      <span>Scale</span>
                      <span className="tabular-nums">{activeLayer.textureScale ?? 160}px</span>
                    </div>
                    <input
                      type="range"
                      min={60}
                      max={320}
                      value={activeLayer.textureScale ?? 160}
                      onChange={(e) => patchLayer(activeLayer.id, { textureScale: Number(e.target.value) })}
                      className="w-full accent-violet-600"
                    />
                  </div>
                </div>
              )}

              {/* E. IMAGE */}
              {activeLayer.type === 'image' && (
                <div className="space-y-2.5">
                  <input
                    ref={bgFileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadBgImage(f);
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => bgFileRef.current?.click()}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded border px-2.5 py-1.5 text-[11px] font-medium"
                    style={{ borderColor: 'var(--app-border-strong)', backgroundColor: 'var(--app-surface)' }}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Upload Background Image
                  </button>

                  {project.mediaLibrary.length > 0 && (
                    <select
                      value={activeLayer.imageSrc ?? ''}
                      onChange={(e) => patchLayer(activeLayer.id, { imageSrc: e.target.value })}
                      className="w-full rounded border px-2 py-1 text-[11px]"
                      style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                    >
                      {project.mediaLibrary.map((m) => (
                        <option key={m.id} value={m.dataUrl}>
                          Library: {m.name}
                        </option>
                      ))}
                    </select>
                  )}

                  <div className="grid grid-cols-2 gap-1.5">
                    <select
                      value={activeLayer.imageSize ?? 'cover'}
                      onChange={(e) =>
                        patchLayer(activeLayer.id, {
                          imageSize: e.target.value as 'cover' | 'contain' | 'auto',
                        })
                      }
                      className="rounded border px-2 py-1 text-[11px]"
                      style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                    >
                      <option value="cover">Cover</option>
                      <option value="contain">Contain</option>
                      <option value="auto">Auto</option>
                    </select>
                    <select
                      value={activeLayer.imageRepeat ?? 'no-repeat'}
                      onChange={(e) =>
                        patchLayer(activeLayer.id, {
                          imageRepeat: e.target.value as 'no-repeat' | 'repeat' | 'repeat-x' | 'repeat-y',
                        })
                      }
                      className="rounded border px-2 py-1 text-[11px]"
                      style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                    >
                      <option value="no-repeat">No Repeat</option>
                      <option value="repeat">Repeat</option>
                      <option value="repeat-x">Repeat X</option>
                      <option value="repeat-y">Repeat Y</option>
                    </select>
                  </div>

                  <div>
                    <div className="flex justify-between text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                      <span>Overlay Opacity</span>
                      <span className="tabular-nums">{Math.round((activeLayer.overlayOpacity ?? 0) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={90}
                      value={Math.round((activeLayer.overlayOpacity ?? 0) * 100)}
                      onChange={(e) => patchLayer(activeLayer.id, { overlayOpacity: Number(e.target.value) / 100 })}
                      className="w-full accent-violet-600"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                      <span>Blur</span>
                      <span className="tabular-nums">{activeLayer.imageBlur ?? 0}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={24}
                      value={activeLayer.imageBlur ?? 0}
                      onChange={(e) => patchLayer(activeLayer.id, { imageBlur: Number(e.target.value) })}
                      className="w-full accent-violet-600"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                        Brightness ({activeLayer.imageBrightness ?? 100}%)
                      </div>
                      <input
                        type="range"
                        min={40}
                        max={160}
                        value={activeLayer.imageBrightness ?? 100}
                        onChange={(e) => patchLayer(activeLayer.id, { imageBrightness: Number(e.target.value) })}
                        className="w-full accent-violet-600"
                      />
                    </div>
                    <div>
                      <div className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                        Contrast ({activeLayer.imageContrast ?? 100}%)
                      </div>
                      <input
                        type="range"
                        min={50}
                        max={160}
                        value={activeLayer.imageContrast ?? 100}
                        onChange={(e) => patchLayer(activeLayer.id, { imageContrast: Number(e.target.value) })}
                        className="w-full accent-violet-600"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* F. COLOR PALETTE COLLECTION */}
      {studioTab === 'palettes' && (
        <div className="space-y-3">
          <select
            value={paletteGroup}
            onChange={(e) => setPaletteGroup(e.target.value)}
            className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
            style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
          >
            <option value="All">All Palette Collections</option>
            {['Minimal', 'Pastel', 'Professional', 'Nature', 'Vibrant', 'Luxury', 'Dark', 'Neutral', 'Modern'].map(
              (g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              )
            )}
          </select>

          <div className="space-y-2">
            {PALETTE_COLLECTION.filter((p) => paletteGroup === 'All' || p.group === paletteGroup).map((pal) => (
              <div
                key={pal.id}
                className="rounded-lg border p-2.5"
                style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-semibold">{pal.name}</div>
                    <div className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                      {pal.group}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => applyPaletteToWebsite(pal.colors)}
                    className="rounded px-2 py-1 text-[10px] font-semibold text-white"
                    style={{ backgroundColor: 'var(--app-accent)' }}
                  >
                    Apply
                  </button>
                </div>
                <div className="mt-2 flex gap-1">
                  {pal.colors.map((hex, i) => (
                    <div
                      key={i}
                      className="h-5 flex-1 rounded border"
                      style={{ backgroundColor: hex, borderColor: 'var(--app-border-strong)' }}
                      title={hex}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          {project.savedPalettes.length > 0 && (
            <div className="pt-2">
              <div className="mb-1.5 text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                Saved Custom Palettes
              </div>
              <div className="space-y-2">
                {project.savedPalettes.map((pal) => (
                  <div
                    key={pal.id}
                    className="rounded-lg border p-2.5"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold truncate">{pal.name}</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => applyPaletteToWebsite(pal.colors)}
                          className="rounded px-2 py-0.5 text-[10px] font-semibold text-white"
                          style={{ backgroundColor: 'var(--app-accent)' }}
                        >
                          Reuse
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPaletteId(pal.id);
                            setPaletteNameDraft(pal.name);
                            setMixerColors(pal.colors.slice(0, 3).map((c) => ({ color: c, weight: 33 })));
                            setStudioTab('mixer');
                          }}
                          className="rounded border px-1.5 py-0.5 text-[10px]"
                          style={{ borderColor: 'var(--app-border)' }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateProject((prev) => ({
                              ...prev,
                              savedPalettes: prev.savedPalettes.filter((p) => p.id !== pal.id),
                            }))
                          }
                          className="rounded p-0.5"
                          style={{ color: 'var(--app-danger)' }}
                          title="Delete saved palette"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <div className="mt-1.5 flex gap-1">
                      {pal.colors.map((c, idx) => (
                        <div key={idx} className="h-4 flex-1 rounded" style={{ backgroundColor: c }} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* G. CUSTOM COLOR MIXER */}
      {studioTab === 'mixer' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
              Input Colors & Contributions
            </span>
            {mixerColors.length < 4 && (
              <button
                type="button"
                onClick={() => setMixerColors((prev) => [...prev, { color: '#06B6D4', weight: 30 }])}
                className="text-[10px] font-semibold"
                style={{ color: 'var(--app-accent)' }}
              >
                + Add Color
              </button>
            )}
          </div>

          <div className="space-y-2">
            {mixerColors.map((entry, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 rounded-lg border p-2"
                style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
              >
                <input
                  type="color"
                  value={normalizeHex(entry.color)}
                  onChange={(e) =>
                    setMixerColors((prev) =>
                      prev.map((m, i) => (i === idx ? { ...m, color: e.target.value } : m))
                    )
                  }
                  className="h-6 w-7 cursor-pointer rounded"
                />
                <input
                  type="range"
                  min={5}
                  max={100}
                  value={entry.weight}
                  onChange={(e) =>
                    setMixerColors((prev) =>
                      prev.map((m, i) => (i === idx ? { ...m, weight: Number(e.target.value) } : m))
                    )
                  }
                  className="flex-1 accent-violet-600"
                />
                <span className="w-8 text-right text-[10px] tabular-nums">{entry.weight}%</span>
              </div>
            ))}
          </div>

          <div
            className="flex items-center justify-between rounded-lg border p-2.5"
            style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
          >
            <div className="flex items-center gap-2">
              <span
                className="h-7 w-7 rounded border"
                style={{ backgroundColor: mixedHex, borderColor: 'var(--app-border-strong)' }}
              />
              <div>
                <div className="text-[11px] font-semibold">Blended Result</div>
                <div className="font-mono text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                  {mixedHex}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const gradLayer: BackgroundLayer = {
                  id: createId('bgl'),
                  type: 'gradient',
                  name: 'Mixed Gradient',
                  visible: true,
                  opacity: 1,
                  blendMode: 'normal',
                  gradientType: 'linear',
                  angle: 135,
                  stops: mixerColors.map((m, i) => ({
                    id: createId('st'),
                    color: m.color,
                    opacity: 1,
                    position: Math.round((i / Math.max(1, mixerColors.length - 1)) * 100),
                  })),
                };
                updateCurrentBackground({ layers: [...layers, gradLayer] });
                setSelectedLayerId(gradLayer.id);
                setStudioTab('layers');
              }}
              className="rounded px-2.5 py-1 text-[10px] font-semibold text-white"
              style={{ backgroundColor: 'var(--app-accent)' }}
            >
              Use as Gradient
            </button>
          </div>

          {/* Color Harmonies */}
          <div>
            <label className="mb-1 block text-[10px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
              Harmony Generator
            </label>
            <select
              value={harmonyMode}
              onChange={(e) => setHarmonyMode(e.target.value as ColorHarmonyMode)}
              className="w-full rounded border px-2 py-1 text-[11px]"
              style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
            >
              <option value="complementary">Complementary</option>
              <option value="analogous">Analogous</option>
              <option value="triadic">Triadic</option>
              <option value="split-complementary">Split-Complementary</option>
              <option value="monochromatic">Monochromatic</option>
            </select>
            <div className="mt-2 flex gap-1.5">
              {harmonySwatches.map((hex, i) => (
                <div key={i} className="flex-1 text-center">
                  <div
                    className="h-7 rounded border"
                    style={{ backgroundColor: hex, borderColor: 'var(--app-border-strong)' }}
                  />
                  <div className="mt-0.5 font-mono text-[9px]" style={{ color: 'var(--app-text-muted)' }}>
                    {hex}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Save Palette */}
          <div className="flex gap-1.5 pt-1">
            <input
              type="text"
              value={paletteNameDraft}
              onChange={(e) => setPaletteNameDraft(e.target.value)}
              placeholder={editingPaletteId ? 'Rename palette...' : 'Palette name...'}
              className="flex-1 rounded border px-2 py-1 text-[11px]"
              style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
            />
            <button
              type="button"
              onClick={saveMixedPalette}
              className="inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-semibold text-white"
              style={{ backgroundColor: 'var(--app-accent)' }}
            >
              <Palette className="h-3 w-3" />
              {editingPaletteId ? 'Update' : 'Save'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

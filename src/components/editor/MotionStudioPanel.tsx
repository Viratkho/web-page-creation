import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  AnimationCategory,
  AnimationConfig,
  SelectionTarget,
  TimelineStep,
  WebsitePage,
  WebsiteProject,
} from '../../types/project';
import {
  ANIMATION_CATALOG,
  ANIMATION_CATEGORIES,
  DEFAULT_ANIMATION,
  getAnimationDefinition,
} from '../../data/animations';
import { createId } from '../../utils/id';

interface MotionStudioPanelProps {
  project: WebsiteProject;
  activePage: WebsitePage;
  selection: SelectionTarget;
  animationsPaused: boolean;
  onTogglePauseAnimations: () => void;
  onReplayAnimations: () => void;
  onUpdateProject: (updater: (prev: WebsiteProject) => WebsiteProject) => void;
}

export const MotionStudioPanel: React.FC<MotionStudioPanelProps> = ({
  project,
  activePage,
  selection,
  animationsPaused,
  onTogglePauseAnimations,
  onReplayAnimations,
  onUpdateProject,
}) => {
  const [studioTab, setStudioTab] = useState<'preset' | 'timeline'>('preset');
  const [categoryFilter, setCategoryFilter] = useState<Exclude<AnimationCategory, 'none'>>('entrance');

  const targetSectionId =
    selection.kind === 'section' || selection.kind === 'element' || selection.kind === 'block'
      ? selection.sectionId
      : activePage.sections[0]?.id;

  const targetSection = activePage.sections.find((s) => s.id === targetSectionId);

  const targetLabel = useMemo(() => {
    if (selection.kind === 'element') return `${selection.label} (${targetSection?.name ?? 'Section'})`;
    if (selection.kind === 'block') {
      const blk = targetSection?.blocks.find((b) => b.id === selection.blockId);
      return `Block: ${blk?.name ?? 'Component'}`;
    }
    if (selection.kind === 'navigation') return 'Header Navigation';
    if (selection.kind === 'footer') return 'Footer';
    return `Section: ${targetSection?.name ?? 'None'}`;
  }, [selection, targetSection]);

  const getCurrentAnimation = (): AnimationConfig => {
    if (selection.kind === 'navigation') {
      return project.navigation.styles.animation ?? DEFAULT_ANIMATION;
    }
    if (selection.kind === 'footer') {
      return project.footer.styles.animation ?? DEFAULT_ANIMATION;
    }
    if (!targetSection) return DEFAULT_ANIMATION;
    if (selection.kind === 'element') {
      return targetSection.elementOverrides?.[selection.elementKey]?.animation ?? DEFAULT_ANIMATION;
    }
    if (selection.kind === 'block') {
      return (
        targetSection.blocks.find((b) => b.id === selection.blockId)?.styles.animation ??
        DEFAULT_ANIMATION
      );
    }
    return targetSection.styles.animation ?? DEFAULT_ANIMATION;
  };

  const applyAnimation = (nextAnim: AnimationConfig) => {
    onUpdateProject((prev) => {
      if (selection.kind === 'navigation') {
        return {
          ...prev,
          navigation: {
            ...prev.navigation,
            styles: { ...prev.navigation.styles, animation: nextAnim },
          },
        };
      }
      if (selection.kind === 'footer') {
        return {
          ...prev,
          footer: {
            ...prev.footer,
            styles: { ...prev.footer.styles, animation: nextAnim },
          },
        };
      }
      return {
        ...prev,
        pages: prev.pages.map((pg) => {
          if (pg.id !== activePage.id) return pg;
          return {
            ...pg,
            sections: pg.sections.map((sec) => {
              if (sec.id !== targetSectionId) return sec;
              if (selection.kind === 'element') {
                return {
                  ...sec,
                  elementOverrides: {
                    ...sec.elementOverrides,
                    [selection.elementKey]: {
                      ...(sec.elementOverrides?.[selection.elementKey] ?? {}),
                      animation: nextAnim,
                    },
                  },
                };
              }
              if (selection.kind === 'block') {
                return {
                  ...sec,
                  blocks: sec.blocks.map((b) =>
                    b.id === selection.blockId
                      ? { ...b, styles: { ...b.styles, animation: nextAnim } }
                      : b
                  ),
                };
              }
              return { ...sec, styles: { ...sec.styles, animation: nextAnim } };
            }),
          };
        }),
      };
    });
  };

  const currentAnim = getCurrentAnimation();
  const activeDef = getAnimationDefinition(currentAnim.animationId);
  const relevantControls = activeDef?.relevantControls ?? [];

  const categoryAnimations = useMemo(
    () => ANIMATION_CATALOG.filter((a) => a.category === categoryFilter),
    [categoryFilter]
  );

  const timeline = project.timelines[0] ?? { id: 'tl_default', name: 'Sequence', steps: [] };

  const updateTimelineSteps = (steps: TimelineStep[]) => {
    onUpdateProject((prev) => ({
      ...prev,
      timelines: [{ ...timeline, steps }],
    }));
  };

  const addCurrentToTimeline = () => {
    if (!targetSection) return;
    const step: TimelineStep = {
      id: createId('step'),
      targetType:
        selection.kind === 'element'
          ? 'element'
          : selection.kind === 'block'
          ? 'block'
          : 'section',
      sectionId: targetSection.id,
      elementKey: selection.kind === 'element' ? selection.elementKey : undefined,
      blockId: selection.kind === 'block' ? selection.blockId : undefined,
      targetLabel,
      startTimeMs: timeline.steps.length * 250,
      animation:
        currentAnim.category === 'none'
          ? {
              ...DEFAULT_ANIMATION,
              category: 'entrance',
              animationId: 'fade-in-up',
              delay: timeline.steps.length * 250,
            }
          : { ...currentAnim, delay: timeline.steps.length * 250 },
    };
    updateTimelineSteps([...timeline.steps, step]);
  };

  const applyTimelineToCanvas = (steps: TimelineStep[]) => {
    onUpdateProject((prev) => ({
      ...prev,
      pages: prev.pages.map((pg) => {
        if (pg.id !== activePage.id) return pg;
        return {
          ...pg,
          sections: pg.sections.map((sec) => {
            let nextSec = sec;
            for (const st of steps) {
              if (st.sectionId !== sec.id) continue;
              const syncedAnim: AnimationConfig = { ...st.animation, delay: st.startTimeMs };
              if (st.targetType === 'section') {
                nextSec = { ...nextSec, styles: { ...nextSec.styles, animation: syncedAnim } };
              } else if (st.targetType === 'element' && st.elementKey) {
                nextSec = {
                  ...nextSec,
                  elementOverrides: {
                    ...nextSec.elementOverrides,
                    [st.elementKey]: {
                      ...(nextSec.elementOverrides?.[st.elementKey] ?? {}),
                      animation: syncedAnim,
                    },
                  },
                };
              } else if (st.targetType === 'block' && st.blockId) {
                nextSec = {
                  ...nextSec,
                  blocks: nextSec.blocks.map((b) =>
                    b.id === st.blockId
                      ? { ...b, styles: { ...b.styles, animation: syncedAnim } }
                      : b
                  ),
                };
              }
            }
            return nextSec;
          }),
        };
      }),
    }));
    onReplayAnimations();
  };

  return (
    <div className="space-y-4 text-xs">
      {/* Target indicator + playback */}
      <div
        className="rounded-lg border p-2.5"
        style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
      >
        <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--app-text-muted)' }}>
          Target Element
        </div>
        <div className="mt-0.5 truncate font-semibold">{targetLabel}</div>
        <div className="mt-2 flex items-center gap-1.5">
          <button
            type="button"
            onClick={onReplayAnimations}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded px-2 py-1 text-[11px] font-semibold text-white"
            style={{ backgroundColor: 'var(--app-accent)' }}
          >
            <RotateCcw className="h-3 w-3" />
            Replay
          </button>
          <button
            type="button"
            onClick={onTogglePauseAnimations}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded border px-2 py-1 text-[11px] font-medium"
            style={{ borderColor: 'var(--app-border-strong)', backgroundColor: 'var(--app-surface)' }}
          >
            {animationsPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            {animationsPaused ? 'Resume' : 'Pause'}
          </button>
        </div>
      </div>

      {/* Mode switcher */}
      <div
        className="grid grid-cols-2 gap-1 rounded-lg border p-1"
        style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
      >
        <button
          type="button"
          onClick={() => setStudioTab('preset')}
          className="rounded-md py-1 text-[11px] font-medium"
          style={{
            backgroundColor: studioTab === 'preset' ? 'var(--app-surface)' : 'transparent',
            color: studioTab === 'preset' ? 'var(--app-text)' : 'var(--app-text-muted)',
          }}
        >
          Animations (A–K)
        </button>
        <button
          type="button"
          onClick={() => setStudioTab('timeline')}
          className="rounded-md py-1 text-[11px] font-medium"
          style={{
            backgroundColor: studioTab === 'timeline' ? 'var(--app-surface)' : 'transparent',
            color: studioTab === 'timeline' ? 'var(--app-text)' : 'var(--app-text-muted)',
          }}
        >
          Timeline ({timeline.steps.length})
        </button>
      </div>

      {studioTab === 'preset' && (
        <div className="space-y-3">
          {/* Category selector */}
          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as Exclude<AnimationCategory, 'none'>)
            }
            className="w-full rounded-lg border px-2.5 py-1.5 text-xs"
            style={{
              borderColor: 'var(--app-border)',
              backgroundColor: 'var(--app-surface-elevated)',
              color: 'var(--app-text)',
            }}
          >
            {ANIMATION_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>

          {/* Animation Picker Grid */}
          <div className="grid max-h-56 grid-cols-2 gap-1.5 overflow-y-auto pr-1">
            {categoryAnimations.map((anim) => {
              const selected = currentAnim.animationId === anim.id;
              return (
                <button
                  key={anim.id}
                  type="button"
                  onClick={() => {
                    applyAnimation({
                      ...currentAnim,
                      category: anim.category,
                      animationId: anim.id,
                      trigger: anim.defaultTrigger,
                    });
                    onReplayAnimations();
                  }}
                  className="rounded-lg border p-2 text-left transition-colors"
                  style={{
                    borderColor: selected ? 'var(--app-accent)' : 'var(--app-border)',
                    backgroundColor: selected
                      ? 'var(--app-accent-soft)'
                      : 'var(--app-surface-elevated)',
                  }}
                >
                  <div className="text-[11px] font-semibold leading-tight">{anim.name}</div>
                  <div className="mt-0.5 line-clamp-1 text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                    {anim.description}
                  </div>
                </button>
              );
            })}
          </div>

          {currentAnim.category !== 'none' && (
            <div
              className="space-y-2.5 rounded-lg border p-3"
              style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold">
                  {activeDef?.name ?? currentAnim.animationId}
                </span>
                <button
                  type="button"
                  onClick={() => applyAnimation(DEFAULT_ANIMATION)}
                  className="text-[10px]"
                  style={{ color: 'var(--app-danger)' }}
                >
                  Clear
                </button>
              </div>

              {/* Trigger & Easing */}
              <div className="grid grid-cols-2 gap-2">
                <label className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                  Trigger
                  <select
                    value={currentAnim.trigger}
                    onChange={(e) =>
                      applyAnimation({
                        ...currentAnim,
                        trigger: e.target.value as AnimationConfig['trigger'],
                      })
                    }
                    className="mt-0.5 w-full rounded border px-1.5 py-1 text-[11px]"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                  >
                    <option value="onLoad">On Load</option>
                    <option value="onScroll">On Scroll</option>
                    <option value="onHover">On Hover</option>
                    <option value="onClick">On Click</option>
                    <option value="loop">Loop</option>
                  </select>
                </label>

                <label className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                  Easing
                  <select
                    value={currentAnim.easing}
                    onChange={(e) => applyAnimation({ ...currentAnim, easing: e.target.value })}
                    className="mt-0.5 w-full rounded border px-1.5 py-1 text-[11px]"
                    style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                  >
                    <option value="cubic-bezier(0.22, 1, 0.36, 1)">Smooth Out</option>
                    <option value="ease-out">Ease Out</option>
                    <option value="ease-in-out">Ease In-Out</option>
                    <option value="linear">Linear</option>
                    <option value="cubic-bezier(0.34, 1.56, 0.64, 1)">Spring</option>
                  </select>
                </label>
              </div>

              {/* Duration & Delay */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="flex justify-between text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                    <span>Duration</span>
                    <span className="tabular-nums">{currentAnim.duration}ms</span>
                  </div>
                  <input
                    type="range"
                    min={150}
                    max={2500}
                    step={50}
                    value={currentAnim.duration}
                    onChange={(e) =>
                      applyAnimation({ ...currentAnim, duration: Number(e.target.value) })
                    }
                    className="w-full accent-violet-600"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                    <span>Delay</span>
                    <span className="tabular-nums">{currentAnim.delay}ms</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={2000}
                    step={50}
                    value={currentAnim.delay}
                    onChange={(e) =>
                      applyAnimation({ ...currentAnim, delay: Number(e.target.value) })
                    }
                    className="w-full accent-violet-600"
                  />
                </div>
              </div>

              {/* Speed */}
              <div>
                <div className="flex justify-between text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                  <span>Speed Multiplier</span>
                  <span className="tabular-nums">{currentAnim.speed}x</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={2.5}
                  step={0.25}
                  value={currentAnim.speed}
                  onChange={(e) =>
                    applyAnimation({ ...currentAnim, speed: Number(e.target.value) })
                  }
                  className="w-full accent-violet-600"
                />
              </div>

              {/* Contextual Controls ONLY when relevant */}
              {relevantControls.includes('distance') && (
                <div>
                  <div className="flex justify-between text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                    <span>Distance</span>
                    <span className="tabular-nums">{currentAnim.distance}px</span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={96}
                    value={currentAnim.distance}
                    onChange={(e) =>
                      applyAnimation({ ...currentAnim, distance: Number(e.target.value) })
                    }
                    className="w-full accent-violet-600"
                  />
                </div>
              )}

              {relevantControls.includes('scale') && (
                <div>
                  <div className="flex justify-between text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                    <span>Scale</span>
                    <span className="tabular-nums">{currentAnim.scale}</span>
                  </div>
                  <input
                    type="range"
                    min={0.6}
                    max={1.3}
                    step={0.02}
                    value={currentAnim.scale}
                    onChange={(e) =>
                      applyAnimation({ ...currentAnim, scale: Number(e.target.value) })
                    }
                    className="w-full accent-violet-600"
                  />
                </div>
              )}

              {relevantControls.includes('rotation') && (
                <div>
                  <div className="flex justify-between text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                    <span>Rotation</span>
                    <span className="tabular-nums">{currentAnim.rotation}°</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={45}
                    value={currentAnim.rotation}
                    onChange={(e) =>
                      applyAnimation({ ...currentAnim, rotation: Number(e.target.value) })
                    }
                    className="w-full accent-violet-600"
                  />
                </div>
              )}

              {relevantControls.includes('blur') && (
                <div>
                  <div className="flex justify-between text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                    <span>Blur Amount</span>
                    <span className="tabular-nums">{currentAnim.blur}px</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={24}
                    value={currentAnim.blur}
                    onChange={(e) =>
                      applyAnimation({ ...currentAnim, blur: Number(e.target.value) })
                    }
                    className="w-full accent-violet-600"
                  />
                </div>
              )}

              {relevantControls.includes('opacity') && (
                <div>
                  <div className="flex justify-between text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                    <span>Initial Opacity</span>
                    <span className="tabular-nums">{currentAnim.opacity}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.9}
                    step={0.05}
                    value={currentAnim.opacity}
                    onChange={(e) =>
                      applyAnimation({ ...currentAnim, opacity: Number(e.target.value) })
                    }
                    className="w-full accent-violet-600"
                  />
                </div>
              )}

              {relevantControls.includes('stagger') && (
                <div>
                  <div className="flex justify-between text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                    <span>Stagger Interval</span>
                    <span className="tabular-nums">{currentAnim.stagger}ms</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={300}
                    step={10}
                    value={currentAnim.stagger}
                    onChange={(e) =>
                      applyAnimation({ ...currentAnim, stagger: Number(e.target.value) })
                    }
                    className="w-full accent-violet-600"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                {relevantControls.includes('direction') && (
                  <label className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                    Direction
                    <select
                      value={currentAnim.direction}
                      onChange={(e) =>
                        applyAnimation({
                          ...currentAnim,
                          direction: e.target.value as AnimationConfig['direction'],
                        })
                      }
                      className="mt-0.5 w-full rounded border px-1.5 py-1 text-[11px]"
                      style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                    >
                      <option value="normal">Normal</option>
                      <option value="reverse">Reverse</option>
                      <option value="alternate">Alternate</option>
                    </select>
                  </label>
                )}

                {relevantControls.includes('repeat') && (
                  <label className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                    Repeat
                    <select
                      value={currentAnim.repeat}
                      onChange={(e) =>
                        applyAnimation({
                          ...currentAnim,
                          repeat: e.target.value as AnimationConfig['repeat'],
                        })
                      }
                      className="mt-0.5 w-full rounded border px-1.5 py-1 text-[11px]"
                      style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                    >
                      <option value="1">Once</option>
                      <option value="2">2 times</option>
                      <option value="3">3 times</option>
                      <option value="infinite">Infinite</option>
                    </select>
                  </label>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  addCurrentToTimeline();
                  setStudioTab('timeline');
                }}
                className="inline-flex w-full items-center justify-center gap-1 rounded border px-2 py-1.5 text-[11px] font-medium"
                style={{ borderColor: 'var(--app-border-strong)', backgroundColor: 'var(--app-surface)' }}
              >
                <Plus className="h-3 w-3" />
                Add to Timeline Sequence
              </button>
            </div>
          )}
        </div>
      )}

      {/* TIMELINE EDITOR */}
      {studioTab === 'timeline' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={addCurrentToTimeline}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium"
              style={{ borderColor: 'var(--app-border-strong)', backgroundColor: 'var(--app-surface-elevated)' }}
            >
              <Plus className="h-3 w-3" />
              Add Selected Target
            </button>
            <button
              type="button"
              onClick={() => applyTimelineToCanvas(timeline.steps)}
              disabled={timeline.steps.length === 0}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-white disabled:opacity-40"
              style={{ backgroundColor: 'var(--app-accent)' }}
            >
              <Play className="h-3 w-3" />
              Play All
            </button>
          </div>

          {timeline.steps.length === 0 ? (
            <p
              className="rounded-lg border p-3 text-center text-[11px]"
              style={{ borderColor: 'var(--app-border)', color: 'var(--app-text-muted)' }}
            >
              Select any section or element on the canvas and click "Add Selected Target" to compose a timed animation sequence.
            </p>
          ) : (
            <div className="space-y-2">
              {timeline.steps.map((step, idx) => (
                <div
                  key={step.id}
                  className="rounded-lg border p-2.5"
                  style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[11px] font-semibold">{step.targetLabel}</span>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (idx === 0) return;
                          const copy = [...timeline.steps];
                          const [item] = copy.splice(idx, 1);
                          copy.splice(idx - 1, 0, item);
                          updateTimelineSteps(copy);
                        }}
                        className="rounded p-0.5"
                        title="Move earlier"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (idx === timeline.steps.length - 1) return;
                          const copy = [...timeline.steps];
                          const [item] = copy.splice(idx, 1);
                          copy.splice(idx + 1, 0, item);
                          updateTimelineSteps(copy);
                        }}
                        className="rounded p-0.5"
                        title="Move later"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateTimelineSteps(timeline.steps.filter((s) => s.id !== step.id))
                        }
                        className="rounded p-0.5"
                        style={{ color: 'var(--app-danger)' }}
                        title="Delete step"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  {/* Timeline bar visual */}
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-black/25">
                    <div
                      className="h-full rounded-full"
                      style={{
                        backgroundColor: 'var(--app-accent)',
                        marginLeft: `${Math.min(75, Math.round((step.startTimeMs / 3000) * 100))}%`,
                        width: `${Math.min(100, Math.max(12, Math.round((step.animation.duration / 3000) * 100)))}%`,
                      }}
                    />
                  </div>

                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    <label className="text-[9px]" style={{ color: 'var(--app-text-muted)' }}>
                      Effect
                      <select
                        value={step.animation.animationId}
                        onChange={(e) => {
                          const def = getAnimationDefinition(e.target.value);
                          updateTimelineSteps(
                            timeline.steps.map((s) =>
                              s.id === step.id
                                ? {
                                    ...s,
                                    animation: {
                                      ...s.animation,
                                      animationId: e.target.value,
                                      category: def?.category ?? 'entrance',
                                    },
                                  }
                                : s
                            )
                          );
                        }}
                        className="mt-0.5 w-full rounded border px-1 py-0.5 text-[10px]"
                        style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                      >
                        {ANIMATION_CATALOG.slice(0, 28).map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="text-[9px]" style={{ color: 'var(--app-text-muted)' }}>
                      Start (ms)
                      <input
                        type="number"
                        min={0}
                        step={50}
                        value={step.startTimeMs}
                        onChange={(e) =>
                          updateTimelineSteps(
                            timeline.steps.map((s) =>
                              s.id === step.id ? { ...s, startTimeMs: Number(e.target.value) } : s
                            )
                          )
                        }
                        className="mt-0.5 w-full rounded border px-1 py-0.5 text-[10px] tabular-nums"
                        style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                      />
                    </label>

                    <label className="text-[9px]" style={{ color: 'var(--app-text-muted)' }}>
                      Dur (ms)
                      <input
                        type="number"
                        min={150}
                        step={50}
                        value={step.animation.duration}
                        onChange={(e) =>
                          updateTimelineSteps(
                            timeline.steps.map((s) =>
                              s.id === step.id
                                ? {
                                    ...s,
                                    animation: { ...s.animation, duration: Number(e.target.value) },
                                  }
                                : s
                            )
                          )
                        }
                        className="mt-0.5 w-full rounded border px-1 py-0.5 text-[10px] tabular-nums"
                        style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)', color: 'var(--app-text)' }}
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

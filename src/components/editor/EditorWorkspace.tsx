import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Columns2,
  Download,
  Eye,
  Laptop,
  Monitor,
  Moon,
  Pause,
  Pencil,
  Play,
  Redo2,
  RotateCcw,
  Save,
  Smartphone,
  Sparkles,
  Sun,
  Tablet,
  Undo2,
} from 'lucide-react';
import {
  AppThemeMode,
  DeviceBreakpoint,
  SelectionTarget,
  WebsiteProject,
} from '../../types/project';
import {
  HistoryState,
  cloneValue,
  createInitialHistory,
  pushHistory,
  redoHistory,
  undoHistory,
} from '../../services/projectHistory';
import { CanvasRenderer } from './CanvasRenderer';
import { LeftLibraryPanel, LeftStudioTab } from './LeftLibraryPanel';
import { RightInspectorPanel } from './RightInspectorPanel';
import { ExportShareModal } from './ExportShareModal';
import { AiEditorAssistantModal } from './AiEditorAssistantModal';
import { ConfirmDialog } from '../ui/ConfirmDialog';

interface EditorWorkspaceProps {
  initialProject: WebsiteProject;
  initialPreviewOnly?: boolean;
  appTheme: AppThemeMode;
  onToggleAppTheme: () => void;
  onSaveProject: (project: WebsiteProject) => Promise<void>;
  onBackToDashboard: () => void;
}

const DEVICE_WIDTHS: Record<DeviceBreakpoint, string> = {
  desktop: '100%',
  laptop: '1120px',
  tablet: '768px',
  mobile: '375px',
};

export const EditorWorkspace: React.FC<EditorWorkspaceProps> = ({
  initialProject,
  initialPreviewOnly = false,
  appTheme,
  onToggleAppTheme,
  onSaveProject,
  onBackToDashboard,
}) => {
  const [baselineProject] = useState<WebsiteProject>(() => cloneValue(initialProject));
  const [history, setHistory] = useState<HistoryState<WebsiteProject>>(() =>
    createInitialHistory(initialProject)
  );
  const project = history.present;

  const [activePageId, setActivePageId] = useState<string>(
    () => project.pages.find((p) => p.isHome)?.id ?? project.pages[0]?.id ?? ''
  );
  const [leftTab, setLeftTab] = useState<LeftStudioTab>('sections');
  const [selection, setSelection] = useState<SelectionTarget>({ kind: 'page', pageId: activePageId });
  const [device, setDevice] = useState<DeviceBreakpoint>('desktop');
  const [previewMode, setPreviewMode] = useState<boolean>(initialPreviewOnly);
  const [compareBeforeAfter, setCompareBeforeAfter] = useState<boolean>(false);
  const [animationsPaused, setAnimationsPaused] = useState<boolean>(false);
  const [replayNonce, setReplayNonce] = useState<number>(0);
  const [saveState, setSaveState] = useState<'saved' | 'unsaved' | 'saving'>('saved');
  const [exportOpen, setExportOpen] = useState(false);
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const activePage =
    project.pages.find((p) => p.id === activePageId) ?? project.pages[0];

  const baselinePage =
    baselineProject.pages.find((p) => p.id === activePage?.id) ?? baselineProject.pages[0];

  const updateProject = (updater: (prev: WebsiteProject) => WebsiteProject) => {
    setHistory((prevHistory) => {
      const nextProj = updater(prevHistory.present);
      return pushHistory(prevHistory, {
        ...nextProj,
        updatedAt: new Date().toISOString(),
      });
    });
    setSaveState('unsaved');
  };

  const handleManualSave = async () => {
    setSaveState('saving');
    await onSaveProject(project);
    setSaveState('saved');
  };

  // Auto-save debounce so changes are never lost on refresh
  useEffect(() => {
    if (saveState !== 'unsaved') return;
    const timer = setTimeout(() => {
      handleManualSave();
    }, 800);
    return () => clearTimeout(timer);
  }, [project, saveState]);

  // Keyboard shortcuts for Undo / Redo / Save
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        setHistory((h) => undoHistory(h));
        setSaveState('unsaved');
      } else if (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey)) {
        e.preventDefault();
        setHistory((h) => redoHistory(h));
        setSaveState('unsaved');
      } else if (e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleManualSave();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project]);

  const handleReorderSections = (fromIdx: number, toIdx: number) => {
    if (!activePage) return;
    updateProject((prev) => ({
      ...prev,
      pages: prev.pages.map((pg) => {
        if (pg.id !== activePage.id) return pg;
        const copy = [...pg.sections];
        const [moved] = copy.splice(fromIdx, 1);
        copy.splice(toIdx, 0, moved);
        return { ...pg, sections: copy };
      }),
    }));
  };

  const handleOpenStandalonePreview = () => {
    setPreviewMode(true);
    setExportOpen(false);
  };

  if (!activePage) return null;

  return (
    <div
      className="flex h-screen w-full flex-col overflow-hidden"
      style={{ backgroundColor: 'var(--app-bg)', color: 'var(--app-text)' }}
    >
      {/* Top Studio Bar */}
      <header
        className="flex h-13 shrink-0 items-center justify-between gap-3 border-b px-3"
        style={{ backgroundColor: 'var(--app-surface)', borderColor: 'var(--app-border)' }}
      >
        {/* Left: Back + Project Name + Page Switcher */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={async () => {
              if (saveState === 'unsaved') await handleManualSave();
              onBackToDashboard();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium"
            style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Projects</span>
          </button>

          <span className="truncate text-xs font-bold max-w-[160px]">{project.name}</span>

          <select
            value={activePage.id}
            onChange={(e) => {
              setActivePageId(e.target.value);
              setSelection({ kind: 'page', pageId: e.target.value });
            }}
            aria-label="Active page"
            className="rounded-lg border px-2.5 py-1 text-xs"
            style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)', color: 'var(--app-text)' }}
          >
            {project.pages.map((pg) => (
              <option key={pg.id} value={pg.id}>
                Page: {pg.title}
              </option>
            ))}
          </select>
        </div>

        {/* Center: Device Breakpoints + Undo/Redo/Reset + Compare + Playback */}
        <div className="flex items-center gap-2">
          <div
            className="flex items-center rounded-lg border p-0.5"
            style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
          >
            {(
              [
                ['desktop', <Monitor className="h-3.5 w-3.5" key="d" />, 'Desktop'],
                ['laptop', <Laptop className="h-3.5 w-3.5" key="l" />, 'Laptop'],
                ['tablet', <Tablet className="h-3.5 w-3.5" key="t" />, 'Tablet'],
                ['mobile', <Smartphone className="h-3.5 w-3.5" key="m" />, 'Mobile'],
              ] as const
            ).map(([bp, icon, label]) => (
              <button
                key={bp}
                type="button"
                onClick={() => setDevice(bp)}
                className="rounded-md px-2 py-1 transition-colors"
                style={{
                  backgroundColor: device === bp ? 'var(--app-surface)' : 'transparent',
                  color: device === bp ? 'var(--app-accent)' : 'var(--app-text-muted)',
                }}
                title={`${label} Preview`}
                aria-label={`${label} Preview`}
              >
                {icon}
              </button>
            ))}
          </div>

          <div
            className="flex items-center rounded-lg border p-0.5"
            style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
          >
            <button
              type="button"
              onClick={() => {
                setHistory((h) => undoHistory(h));
                setSaveState('unsaved');
              }}
              disabled={history.past.length === 0}
              className="rounded p-1 disabled:opacity-35"
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setHistory((h) => redoHistory(h));
                setSaveState('unsaved');
              }}
              disabled={history.future.length === 0}
              className="rounded p-1 disabled:opacity-35"
              title="Redo (Ctrl+Y)"
              aria-label="Redo"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setResetConfirmOpen(true)}
              className="rounded p-1"
              title="Reset to Starting Snapshot"
              aria-label="Reset changes"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setAnimationsPaused((p) => !p);
              if (animationsPaused) setReplayNonce((n) => n + 1);
            }}
            className="hidden items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium md:inline-flex"
            style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
            title={animationsPaused ? 'Play Animations' : 'Pause Animations'}
          >
            {animationsPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            <span>{animationsPaused ? 'Play' : 'Pause'}</span>
          </button>

          <button
            type="button"
            onClick={() => setCompareBeforeAfter((v) => !v)}
            className="hidden items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium lg:inline-flex"
            style={{
              borderColor: compareBeforeAfter ? 'var(--app-accent)' : 'var(--app-border)',
              backgroundColor: compareBeforeAfter
                ? 'var(--app-accent-soft)'
                : 'var(--app-surface-elevated)',
              color: compareBeforeAfter ? 'var(--app-accent)' : 'var(--app-text)',
            }}
          >
            <Columns2 className="h-3.5 w-3.5" />
            <span>Compare</span>
          </button>
        </div>

        {/* Right: Save Status + AI Assistant + Preview Mode + Export/QR + App Theme */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={handleManualSave}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-medium"
            style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
          >
            <Save className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {saveState === 'saving' ? 'Saving...' : saveState === 'unsaved' ? 'Save*' : 'Saved'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setAiAssistantOpen(true)}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-medium"
            style={{
              borderColor: aiAssistantOpen ? 'var(--app-accent)' : 'var(--app-border)',
              backgroundColor: aiAssistantOpen ? 'var(--app-accent-soft)' : 'var(--app-surface-elevated)',
              color: aiAssistantOpen ? 'var(--app-accent)' : 'var(--app-text)',
            }}
            title="AI Website Assistant"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden md:inline">AI Assistant</span>
          </button>

          <button
            type="button"
            onClick={() => setPreviewMode((m) => !m)}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-medium"
            style={{
              borderColor: previewMode ? 'var(--app-accent)' : 'var(--app-border)',
              backgroundColor: previewMode ? 'var(--app-accent-soft)' : 'var(--app-surface-elevated)',
              color: previewMode ? 'var(--app-accent)' : 'var(--app-text)',
            }}
          >
            {previewMode ? <Pencil className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{previewMode ? 'Edit' : 'Preview'}</span>
          </button>

          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1 text-xs font-semibold text-white"
            style={{ backgroundColor: 'var(--app-accent)' }}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export / QR</span>
          </button>

          <button
            type="button"
            onClick={onToggleAppTheme}
            className="rounded-lg border p-1.5"
            style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
            title={`Switch Builder UI to ${appTheme === 'dark' ? 'Light' : 'Dark'} Mode`}
            aria-label="Toggle application theme"
          >
            {appTheme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
        </div>
      </header>

      {/* Main 3-Pane Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {!previewMode && (
          <LeftLibraryPanel
            project={project}
            activePage={activePage}
            selection={selection}
            activeTab={leftTab}
            animationsPaused={animationsPaused}
            onChangeTab={setLeftTab}
            onSelectPage={(id) => {
              setActivePageId(id);
              setSelection({ kind: 'page', pageId: id });
            }}
            onSelect={setSelection}
            onTogglePauseAnimations={() => setAnimationsPaused((p) => !p)}
            onReplayAnimations={() => setReplayNonce((n) => n + 1)}
            onUpdateProject={updateProject}
          />
        )}

        {/* Central Canvas Well */}
        <main
          className="flex flex-1 justify-center overflow-auto p-4 sm:p-6"
          style={{ backgroundColor: 'var(--app-canvas-well)' }}
        >
          {compareBeforeAfter && baselinePage ? (
            <div className="grid w-full max-w-7xl grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="flex flex-col overflow-hidden rounded-xl border shadow-lg" style={{ borderColor: 'var(--app-border)' }}>
                <div className="border-b px-3 py-1.5 text-[11px] font-semibold" style={{ backgroundColor: 'var(--app-surface)', borderColor: 'var(--app-border)' }}>
                  Before (Session Start)
                </div>
                <div className="flex-1 overflow-auto bg-white">
                  <CanvasRenderer
                    project={baselineProject}
                    page={baselinePage}
                    device={device}
                    previewMode
                    animationsPaused={animationsPaused}
                    replayNonce={0}
                    selection={{ kind: 'site' }}
                    onSelect={() => {}}
                    onNavigatePage={() => {}}
                  />
                </div>
              </div>
              <div className="flex flex-col overflow-hidden rounded-xl border shadow-lg" style={{ borderColor: 'var(--app-accent)' }}>
                <div className="border-b px-3 py-1.5 text-[11px] font-semibold" style={{ backgroundColor: 'var(--app-surface)', borderColor: 'var(--app-border)' }}>
                  After (Current Design)
                </div>
                <div className="flex-1 overflow-auto bg-white">
                  <CanvasRenderer
                    project={project}
                    page={activePage}
                    device={device}
                    previewMode
                    animationsPaused={animationsPaused}
                    replayNonce={replayNonce}
                    selection={{ kind: 'site' }}
                    onSelect={() => {}}
                    onNavigatePage={setActivePageId}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div
              className="h-fit min-h-full overflow-hidden rounded-xl border shadow-2xl transition-all duration-200"
              style={{
                width: DEVICE_WIDTHS[device],
                maxWidth: '100%',
                borderColor: 'var(--app-border-strong)',
              }}
            >
              <CanvasRenderer
                project={project}
                page={activePage}
                device={device}
                previewMode={previewMode}
                animationsPaused={animationsPaused}
                replayNonce={replayNonce}
                selection={selection}
                onSelect={setSelection}
                onNavigatePage={setActivePageId}
                onReorderSections={handleReorderSections}
              />
            </div>
          )}
        </main>

        {!previewMode && (
          <RightInspectorPanel
            project={project}
            activePage={activePage}
            device={device}
            selection={selection}
            onSelect={setSelection}
            onUpdateProject={updateProject}
          />
        )}
      </div>

      <ExportShareModal
        open={exportOpen}
        project={project}
        onClose={() => setExportOpen(false)}
        onUpdateProject={updateProject}
        onOpenStandalonePreview={handleOpenStandalonePreview}
      />

      <AiEditorAssistantModal
        open={aiAssistantOpen}
        project={project}
        activePageId={activePage.id}
        onClose={() => setAiAssistantOpen(false)}
        onApplyProject={(nextProject) => updateProject(() => nextProject)}
      />

      <ConfirmDialog
        open={resetConfirmOpen}
        title="Reset edits from this session?"
        description="This reverts all changes made since you opened the editor back to your initial snapshot."
        confirmLabel="Reset Changes"
        danger
        onCancel={() => setResetConfirmOpen(false)}
        onConfirm={() => {
          setHistory(createInitialHistory(baselineProject));
          setSaveState('unsaved');
          setResetConfirmOpen(false);
        }}
      />
    </div>
  );
};

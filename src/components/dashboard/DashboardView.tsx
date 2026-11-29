import React, { useMemo, useRef, useState } from 'react';
import {
  Copy,
  Eye,
  FolderOpen,
  Layers,
  Moon,
  Pencil,
  Plus,
  Search,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { AppThemeMode, WebsiteProject } from '../../types/project';
import { getCategoryTemplate } from '../../data/categories';
import { formatRelativeDate } from '../../utils/id';
import { ConfirmDialog } from '../ui/ConfirmDialog';

interface DashboardViewProps {
  projects: WebsiteProject[];
  appTheme: AppThemeMode;
  importError: string | null;
  onToggleAppTheme: () => void;
  onCreateNew: () => void;
  onOpenProject: (project: WebsiteProject) => void;
  onPreviewProject: (project: WebsiteProject) => void;
  onRenameProject: (projectId: string, newName: string) => void;
  onDuplicateProject: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
  onImportJsonFile: (file: File) => void;
  onClearImportError: () => void;
}

type SortKey = 'updated' | 'name' | 'category' | 'status';

export const DashboardView: React.FC<DashboardViewProps> = ({
  projects,
  appTheme,
  importError,
  onToggleAppTheme,
  onCreateNew,
  onOpenProject,
  onPreviewProject,
  onRenameProject,
  onDuplicateProject,
  onDeleteProject,
  onImportJsonFile,
  onClearImportError,
}) => {
  const [tab, setTab] = useState<'all' | 'recent'>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('updated');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<WebsiteProject | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const visibleProjects = useMemo(() => {
    let list = [...projects];
    if (tab === 'recent') {
      list = list
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, 6);
    }
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter((p) => {
        const cat = getCategoryTemplate(p.category).name.toLowerCase();
        return p.name.toLowerCase().includes(q) || cat.includes(q);
      });
    }
    list.sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'category') {
        return getCategoryTemplate(a.category).name.localeCompare(
          getCategoryTemplate(b.category).name
        );
      }
      if (sortBy === 'status') return a.status.localeCompare(b.status);
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
    return list;
  }, [projects, tab, search, sortBy]);

  const startRename = (project: WebsiteProject) => {
    setRenamingId(project.id);
    setRenameDraft(project.name);
  };

  const commitRename = (projectId: string) => {
    const trimmed = renameDraft.trim();
    if (trimmed) {
      onRenameProject(projectId, trimmed);
    }
    setRenamingId(null);
  };

  return (
    <div className="flex min-h-screen flex-col" style={{ backgroundColor: 'var(--app-bg)' }}>
      {/* Top Bar */}
      <header
        className="sticky top-0 z-30 border-b px-6 py-3.5"
        style={{
          backgroundColor: 'var(--app-surface)',
          borderColor: 'var(--app-border)',
        }}
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg border"
              style={{
                borderColor: 'var(--app-border-strong)',
                backgroundColor: 'var(--app-accent-soft)',
                color: 'var(--app-accent)',
              }}
            >
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-wide">WEB PAGE CREATION</h1>
              <p className="text-[11px]" style={{ color: 'var(--app-text-muted)' }}>
                Multi-Industry Website Builder
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleAppTheme}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
              style={{
                borderColor: 'var(--app-border)',
                backgroundColor: 'var(--app-surface-elevated)',
                color: 'var(--app-text)',
              }}
              aria-label={`Switch to ${appTheme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {appTheme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span>{appTheme === 'dark' ? 'Light UI' : 'Dark UI'}</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImportJsonFile(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
              style={{
                borderColor: 'var(--app-border)',
                backgroundColor: 'var(--app-surface-elevated)',
                color: 'var(--app-text)',
              }}
            >
              <Upload className="h-3.5 w-3.5" />
              Import JSON
            </button>

            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: 'var(--app-accent)' }}
            >
              <Plus className="h-3.5 w-3.5" />
              Create New Website
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">
        {importError && (
          <div
            className="mb-6 flex items-center justify-between rounded-lg border px-4 py-3 text-xs"
            style={{
              borderColor: 'var(--app-danger)',
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              color: 'var(--app-text)',
            }}
          >
            <span>{importError}</span>
            <button
              type="button"
              onClick={onClearImportError}
              className="font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Toolbar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1 rounded-lg border p-1" style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)' }}>
            <button
              type="button"
              onClick={() => setTab('all')}
              className="rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
              style={{
                backgroundColor: tab === 'all' ? 'var(--app-surface-elevated)' : 'transparent',
                color: tab === 'all' ? 'var(--app-text)' : 'var(--app-text-muted)',
              }}
            >
              All Projects ({projects.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('recent')}
              className="rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
              style={{
                backgroundColor: tab === 'recent' ? 'var(--app-surface-elevated)' : 'transparent',
                color: tab === 'recent' ? 'var(--app-text)' : 'var(--app-text-muted)',
              }}
            >
              Recent Projects
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
                style={{ color: 'var(--app-text-subtle)' }}
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects or industries..."
                aria-label="Search projects"
                className="w-64 rounded-lg border py-1.5 pl-9 pr-3 text-xs"
                style={{
                  backgroundColor: 'var(--app-surface)',
                  borderColor: 'var(--app-border)',
                  color: 'var(--app-text)',
                }}
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="Sort projects"
              className="rounded-lg border px-3 py-1.5 text-xs"
              style={{
                backgroundColor: 'var(--app-surface)',
                borderColor: 'var(--app-border)',
                color: 'var(--app-text)',
              }}
            >
              <option value="updated">Sort: Last Modified</option>
              <option value="name">Sort: Name (A–Z)</option>
              <option value="category">Sort: Category</option>
              <option value="status">Sort: Status</option>
            </select>
          </div>
        </div>

        {/* Empty State vs Project Grid */}
        {projects.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center rounded-xl border px-6 py-16 text-center"
            style={{
              backgroundColor: 'var(--app-surface)',
              borderColor: 'var(--app-border)',
            }}
          >
            <div
              className="flex h-12 w-12 items-center justify-center rounded-xl border"
              style={{
                borderColor: 'var(--app-border-strong)',
                backgroundColor: 'var(--app-surface-elevated)',
                color: 'var(--app-accent)',
              }}
            >
              <Layers className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-semibold">No website projects yet</h2>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed" style={{ color: 'var(--app-text-muted)' }}>
              Create your first website from 24 industry architectures or import an existing `.wpc.json` project file. All projects are saved locally in your browser with full HTML & ZIP export.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onCreateNew}
                className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white"
                style={{ backgroundColor: 'var(--app-accent)' }}
              >
                <Plus className="h-3.5 w-3.5" />
                Create New Website
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-medium"
                style={{
                  borderColor: 'var(--app-border-strong)',
                  backgroundColor: 'var(--app-surface-elevated)',
                  color: 'var(--app-text)',
                }}
              >
                <Upload className="h-3.5 w-3.5" />
                Import Project JSON
              </button>
            </div>
          </div>
        ) : visibleProjects.length === 0 ? (
          <div
            className="rounded-xl border p-12 text-center"
            style={{
              backgroundColor: 'var(--app-surface)',
              borderColor: 'var(--app-border)',
            }}
          >
            <p className="text-sm font-medium">No matching projects found</p>
            <p className="mt-1 text-xs" style={{ color: 'var(--app-text-muted)' }}>
              Try clearing your search filter or switching back to All Projects.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visibleProjects.map((proj) => {
              const cat = getCategoryTemplate(proj.category);
              const home = proj.pages.find((p) => p.isHome) ?? proj.pages[0];
              const heroSection = home?.sections.find((s) => s.type === 'hero') ?? home?.sections[0];
              const isRenaming = renamingId === proj.id;

              return (
                <article
                  key={proj.id}
                  className="flex flex-col overflow-hidden rounded-xl border transition-colors"
                  style={{
                    backgroundColor: 'var(--app-surface)',
                    borderColor: 'var(--app-border)',
                  }}
                >
                  {/* Thumbnail Preview */}
                  <div
                    className="relative flex h-40 flex-col justify-between border-b p-4"
                    style={{
                      borderColor: 'var(--app-border)',
                      backgroundColor: proj.theme.colors.background,
                      color: proj.theme.colors.text,
                    }}
                  >
                    <div
                      className="flex items-center justify-between border-b pb-2 text-[10px]"
                      style={{ borderColor: proj.theme.colors.border }}
                    >
                      <span className="font-semibold truncate max-w-[140px]">
                        {proj.navigation.logoText}
                      </span>
                      <div className="flex items-center gap-1.5 opacity-70">
                        {proj.pages.slice(0, 3).map((pg) => (
                          <span key={pg.id}>{pg.title}</span>
                        ))}
                      </div>
                    </div>

                    <div className="my-auto pt-2">
                      <span
                        className="inline-block rounded-full px-2 py-0.5 text-[9px] font-semibold"
                        style={{
                          backgroundColor: proj.theme.colors.surface,
                          color: proj.theme.colors.accent,
                          border: `1px solid ${proj.theme.colors.border}`,
                        }}
                      >
                        {cat.name}
                      </span>
                      <p
                        className="mt-1.5 line-clamp-2 text-xs font-bold leading-snug"
                        style={{ fontFamily: proj.theme.typography.headingFont }}
                      >
                        {heroSection?.content.heading ?? proj.name}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-[10px] opacity-75">
                      <span>{proj.pages.length} pages · {proj.products.length} items</span>
                      <span
                        className="rounded px-1.5 py-0.5 font-semibold text-white"
                        style={{ backgroundColor: proj.theme.colors.accent }}
                      >
                        {proj.theme.presetId}
                      </span>
                    </div>
                  </div>

                  {/* Metadata & Actions */}
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        {isRenaming ? (
                          <input
                            type="text"
                            autoFocus
                            value={renameDraft}
                            onChange={(e) => setRenameDraft(e.target.value)}
                            onBlur={() => commitRename(proj.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') commitRename(proj.id);
                              if (e.key === 'Escape') setRenamingId(null);
                            }}
                            className="w-full rounded border px-2 py-1 text-sm font-semibold"
                            style={{
                              backgroundColor: 'var(--app-surface-elevated)',
                              borderColor: 'var(--app-accent)',
                              color: 'var(--app-text)',
                            }}
                          />
                        ) : (
                          <h3 className="truncate text-sm font-semibold">{proj.name}</h3>
                        )}

                        <span
                          className="shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize"
                          style={{
                            borderColor: 'var(--app-border)',
                            backgroundColor: 'var(--app-surface-elevated)',
                            color:
                              proj.status === 'exported'
                                ? 'var(--app-success)'
                                : proj.status === 'ready'
                                ? 'var(--app-accent)'
                                : 'var(--app-text-muted)',
                          }}
                        >
                          {proj.status}
                        </span>
                      </div>

                      <div
                        className="mt-1 flex items-center justify-between text-[11px] tabular-nums"
                        style={{ color: 'var(--app-text-muted)' }}
                      >
                        <span>{cat.name}</span>
                        <span>Updated {formatRelativeDate(proj.updatedAt)}</span>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t pt-3" style={{ borderColor: 'var(--app-border)' }}>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenProject(proj)}
                          className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold text-white"
                          style={{ backgroundColor: 'var(--app-accent)' }}
                        >
                          <FolderOpen className="h-3.5 w-3.5" />
                          Open
                        </button>
                        <button
                          type="button"
                          onClick={() => onPreviewProject(proj)}
                          className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium"
                          style={{
                            borderColor: 'var(--app-border)',
                            backgroundColor: 'var(--app-surface-elevated)',
                            color: 'var(--app-text)',
                          }}
                          title="Preview Website"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Preview
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startRename(proj)}
                          className="rounded-md p-1.5 transition-colors hover:opacity-80"
                          style={{ color: 'var(--app-text-muted)' }}
                          title="Rename Project"
                          aria-label={`Rename ${proj.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicateProject(proj.id)}
                          className="rounded-md p-1.5 transition-colors hover:opacity-80"
                          style={{ color: 'var(--app-text-muted)' }}
                          title="Duplicate Project"
                          aria-label={`Duplicate ${proj.name}`}
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(proj)}
                          className="rounded-md p-1.5 transition-colors hover:opacity-80"
                          style={{ color: 'var(--app-danger)' }}
                          title="Delete Project"
                          aria-label={`Delete ${proj.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.name ?? ''}"?`}
        description="This permanently removes the website project, its pages, products, and uploaded media from local storage. Consider exporting JSON first."
        confirmLabel="Delete Project"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteProject(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { AppThemeMode, WebsiteProject } from './types/project';
import {
  deleteProjectById,
  listProjects,
  loadAppTheme,
  saveAppTheme,
  saveProject,
} from './services/storage';
import { validateAndParseProjectJson } from './services/exporter';
import { cloneValue } from './services/projectHistory';
import { createId } from './utils/id';
import { DashboardView } from './components/dashboard/DashboardView';
import { CreateWebsiteWizard } from './components/dashboard/CreateWebsiteWizard';
import { EditorWorkspace } from './components/editor/EditorWorkspace';

export function App() {
  const [projects, setProjects] = useState<WebsiteProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [appTheme, setAppTheme] = useState<AppThemeMode>('dark');
  const [wizardOpen, setWizardOpen] = useState(false);
  const [activeEditor, setActiveEditor] = useState<{
    project: WebsiteProject;
    previewOnly: boolean;
  } | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([listProjects(), loadAppTheme()]).then(([rows, theme]) => {
      setProjects(rows);
      setAppTheme(theme);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-app-theme', appTheme);
  }, [appTheme]);

  const handleToggleAppTheme = () => {
    const next: AppThemeMode = appTheme === 'dark' ? 'light' : 'dark';
    setAppTheme(next);
    saveAppTheme(next);
  };

  const refreshProjects = async () => {
    const rows = await listProjects();
    setProjects(rows);
  };

  const handleCreateProject = async (project: WebsiteProject) => {
    const saved = await saveProject(project);
    await refreshProjects();
    setWizardOpen(false);
    setActiveEditor({ project: saved, previewOnly: false });
  };

  const handleSaveInEditor = async (project: WebsiteProject) => {
    await saveProject(project);
    await refreshProjects();
  };

  const handleRenameProject = async (projectId: string, newName: string) => {
    const target = projects.find((p) => p.id === projectId);
    if (!target) return;
    await saveProject({ ...target, name: newName });
    await refreshProjects();
  };

  const handleDuplicateProject = async (projectId: string) => {
    const target = projects.find((p) => p.id === projectId);
    if (!target) return;
    const now = new Date().toISOString();
    const copy: WebsiteProject = {
      ...cloneValue(target),
      id: createId('proj'),
      name: `${target.name} (Copy)`,
      status: 'draft',
      createdAt: now,
      updatedAt: now,
    };
    await saveProject(copy);
    await refreshProjects();
  };

  const handleDeleteProject = async (projectId: string) => {
    await deleteProjectById(projectId);
    await refreshProjects();
  };

  const handleImportJsonFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const result = validateAndParseProjectJson(String(reader.result ?? ''));
      if (!result.ok) {
        setImportError(result.error);
        return;
      }
      setImportError(null);
      const saved = await saveProject(result.project);
      await refreshProjects();
      setActiveEditor({ project: saved, previewOnly: false });
    };
    reader.onerror = () => {
      setImportError('Failed to read the selected file.');
    };
    reader.readAsText(file);
  };

  if (loading) {
    return (
      <div
        className="flex h-screen items-center justify-center text-xs"
        style={{ backgroundColor: 'var(--app-bg)', color: 'var(--app-text-muted)' }}
      >
        Loading workspace...
      </div>
    );
  }

  return (
    <>
      {activeEditor ? (
        <EditorWorkspace
          key={activeEditor.project.id + (activeEditor.previewOnly ? '_prev' : '_edit')}
          initialProject={activeEditor.project}
          initialPreviewOnly={activeEditor.previewOnly}
          appTheme={appTheme}
          onToggleAppTheme={handleToggleAppTheme}
          onSaveProject={handleSaveInEditor}
          onBackToDashboard={async () => {
            await refreshProjects();
            setActiveEditor(null);
          }}
        />
      ) : (
        <DashboardView
          projects={projects}
          appTheme={appTheme}
          importError={importError}
          onToggleAppTheme={handleToggleAppTheme}
          onCreateNew={() => setWizardOpen(true)}
          onOpenProject={(proj) => setActiveEditor({ project: proj, previewOnly: false })}
          onPreviewProject={(proj) => setActiveEditor({ project: proj, previewOnly: true })}
          onRenameProject={handleRenameProject}
          onDuplicateProject={handleDuplicateProject}
          onDeleteProject={handleDeleteProject}
          onImportJsonFile={handleImportJsonFile}
          onClearImportError={() => setImportError(null)}
        />
      )}

      <CreateWebsiteWizard
        open={wizardOpen}
        onClose={() => setWizardOpen(false)}
        onCreate={handleCreateProject}
      />
    </>
  );
}

export default App;

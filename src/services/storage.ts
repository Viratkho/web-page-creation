import { AppThemeMode, WebsiteProject } from '../types/project';

const DB_NAME = 'wpc_platform_db';
const DB_VERSION = 1;
const STORE_PROJECTS = 'projects';
const STORE_SETTINGS = 'settings';
const LS_PROJECTS_KEY = 'wpc_projects_fallback_v1';
const LS_THEME_KEY = 'wpc_app_theme_v1';

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
          db.createObjectStore(STORE_PROJECTS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
          db.createObjectStore(STORE_SETTINGS, { keyPath: 'key' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function readLocalFallback(): WebsiteProject[] {
  try {
    const raw = localStorage.getItem(LS_PROJECTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalFallback(projects: WebsiteProject[]): void {
  try {
    localStorage.setItem(LS_PROJECTS_KEY, JSON.stringify(projects));
  } catch {
    // Ignore storage quota errors in fallback
  }
}

export async function listProjects(): Promise<WebsiteProject[]> {
  const db = await openDatabase();
  if (!db) {
    return readLocalFallback().sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  return new Promise((resolve) => {
    const tx = db.transaction(STORE_PROJECTS, 'readonly');
    const store = tx.objectStore(STORE_PROJECTS);
    const req = store.getAll();
    req.onsuccess = () => {
      const rows = Array.isArray(req.result) ? (req.result as WebsiteProject[]) : [];
      rows.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      resolve(rows);
    };
    req.onerror = () => resolve(readLocalFallback());
  });
}

export async function getProjectById(id: string): Promise<WebsiteProject | null> {
  const db = await openDatabase();
  if (!db) {
    return readLocalFallback().find((p) => p.id === id) ?? null;
  }

  return new Promise((resolve) => {
    const tx = db.transaction(STORE_PROJECTS, 'readonly');
    const store = tx.objectStore(STORE_PROJECTS);
    const req = store.get(id);
    req.onsuccess = () => resolve((req.result as WebsiteProject) ?? null);
    req.onerror = () => resolve(null);
  });
}

export async function saveProject(project: WebsiteProject): Promise<WebsiteProject> {
  const updated: WebsiteProject = {
    ...project,
    updatedAt: new Date().toISOString(),
  };

  const db = await openDatabase();
  if (!db) {
    const existing = readLocalFallback();
    const idx = existing.findIndex((p) => p.id === updated.id);
    if (idx >= 0) existing[idx] = updated;
    else existing.unshift(updated);
    writeLocalFallback(existing);
    return updated;
  }

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readwrite');
    const store = tx.objectStore(STORE_PROJECTS);
    const req = store.put(updated);
    req.onsuccess = () => resolve(updated);
    req.onerror = () => reject(new Error('Failed to save project to browser database.'));
  });
}

export async function deleteProjectById(id: string): Promise<void> {
  const db = await openDatabase();
  if (!db) {
    const filtered = readLocalFallback().filter((p) => p.id !== id);
    writeLocalFallback(filtered);
    return;
  }

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readwrite');
    const store = tx.objectStore(STORE_PROJECTS);
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(new Error('Failed to delete project.'));
  });
}

export async function loadAppTheme(): Promise<AppThemeMode> {
  try {
    const saved = localStorage.getItem(LS_THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore
  }
  return 'dark';
}

export async function saveAppTheme(mode: AppThemeMode): Promise<void> {
  try {
    localStorage.setItem(LS_THEME_KEY, mode);
  } catch {
    // ignore
  }
}

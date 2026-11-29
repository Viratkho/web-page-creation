import React, { useState } from 'react';
import { Check, Loader2, Sparkles, X } from 'lucide-react';
import { WebsiteProject } from '../../types/project';
import {
  AiProviderConfig,
  AiProviderId,
  editWebsiteWithAi,
  loadSavedAiProviderPrefs,
  saveAiProviderPrefs,
} from '../../services/aiWebsiteGenerator';

interface AiEditorAssistantModalProps {
  open: boolean;
  project: WebsiteProject;
  activePageId: string;
  onClose: () => void;
  onApplyProject: (nextProject: WebsiteProject) => void;
}

const SUGGESTED_PROMPTS = [
  'Improve the hero section',
  'Add a manufacturing services section',
  'Change the footer design',
  'Make the website more premium',
  'Adjust the mobile layout',
];

export const AiEditorAssistantModal: React.FC<AiEditorAssistantModalProps> = ({
  open,
  project,
  activePageId,
  onClose,
  onApplyProject,
}) => {
  const [instruction, setInstruction] = useState('');
  const [providerConfig, setProviderConfig] = useState<AiProviderConfig>(() =>
    loadSavedAiProviderPrefs()
  );
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [historyLog, setHistoryLog] = useState<
    { id: string; prompt: string; summary: string; engine: string }[]
  >([]);

  if (!open) return null;

  const activePage =
    project.pages.find((p) => p.id === activePageId) ?? project.pages[0];

  const handleApplyInstruction = async (textOverride?: string) => {
    const query = (textOverride ?? instruction).trim();
    if (!query) {
      setError('Describe the change you want to make to the current website.');
      return;
    }
    setError(null);
    setRunning(true);
    saveAiProviderPrefs(providerConfig);
    try {
      const result = await editWebsiteWithAi(
        project,
        activePage.id,
        query,
        providerConfig
      );
      onApplyProject(result.project);
      setHistoryLog((prev) => [
        {
          id: `${Date.now()}`,
          prompt: query,
          summary: result.summary,
          engine: result.engineLabel,
        },
        ...prev,
      ]);
      if (!textOverride) setInstruction('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to apply AI edit.');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(9, 9, 11, 0.72)' }}
      role="dialog"
      aria-modal="true"
      aria-label="AI Website Assistant"
    >
      <div
        className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--app-surface)',
          borderColor: 'var(--app-border)',
          color: 'var(--app-text)',
        }}
      >
        <div
          className="flex items-center justify-between border-b px-5 py-3.5"
          style={{ borderColor: 'var(--app-border)' }}
        >
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" style={{ color: 'var(--app-accent)' }} />
            <div>
              <h2 className="text-sm font-semibold">AI Website Assistant</h2>
              <p className="text-[11px]" style={{ color: 'var(--app-text-muted)' }}>
                Modifies "{project.name}" ({activePage?.title}) in place — preserves manual edits.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 hover:opacity-80"
            style={{ color: 'var(--app-text-muted)' }}
            aria-label="Close AI Assistant"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          {/* Engine selection */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <label className="text-[11px]" style={{ color: 'var(--app-text-muted)' }}>
              AI Engine
              <select
                value={providerConfig.provider}
                onChange={(e) =>
                  setProviderConfig((prev) => ({
                    ...prev,
                    provider: e.target.value as AiProviderId,
                  }))
                }
                className="mt-1 w-full rounded-lg border px-2.5 py-1.5 text-xs"
                style={{
                  borderColor: 'var(--app-border)',
                  backgroundColor: 'var(--app-surface-elevated)',
                  color: 'var(--app-text)',
                }}
              >
                <option value="local-synthesizer">Local Prompt Synthesizer (Offline)</option>
                <option value="gemini">Google Gemini Free Tier (API Key)</option>
                <option value="groq">Groq Free Tier (API Key)</option>
                <option value="ollama">Local Ollama (Port 11434)</option>
              </select>
            </label>

            {(providerConfig.provider === 'gemini' || providerConfig.provider === 'groq') && (
              <label className="text-[11px]" style={{ color: 'var(--app-text-muted)' }}>
                API Key
                <input
                  type="password"
                  value={providerConfig.apiKey ?? ''}
                  onChange={(e) =>
                    setProviderConfig((prev) => ({ ...prev, apiKey: e.target.value }))
                  }
                  placeholder="Paste free API key"
                  className="mt-1 w-full rounded-lg border px-2.5 py-1.5 text-xs"
                  style={{
                    borderColor: 'var(--app-border)',
                    backgroundColor: 'var(--app-surface-elevated)',
                    color: 'var(--app-text)',
                  }}
                />
              </label>
            )}
          </div>

          {/* Prompt textarea */}
          <div>
            <label
              htmlFor="ai-edit-instruction"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--app-text-muted)' }}
            >
              Describe Changes to Apply
            </label>
            <textarea
              id="ai-edit-instruction"
              rows={3}
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder="e.g., Improve the hero section, add a manufacturing services section, change the footer design, or adjust the mobile layout..."
              className="w-full rounded-lg border px-3 py-2 text-xs leading-relaxed"
              style={{
                borderColor: 'var(--app-border-strong)',
                backgroundColor: 'var(--app-surface-elevated)',
                color: 'var(--app-text)',
              }}
            />
          </div>

          {/* Quick prompt chips */}
          <div>
            <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--app-text-muted)' }}>
              Quick Suggestions
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_PROMPTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setInstruction(p)}
                  className="rounded-full border px-2.5 py-1 text-[11px] transition-colors hover:opacity-85"
                  style={{
                    borderColor: 'var(--app-border)',
                    backgroundColor: 'var(--app-surface-elevated)',
                    color: 'var(--app-text)',
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div
              className="rounded-lg border px-3 py-2 text-xs"
              style={{
                borderColor: 'var(--app-danger)',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                color: 'var(--app-text)',
              }}
            >
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border px-3.5 py-1.5 text-xs font-medium"
              style={{
                borderColor: 'var(--app-border)',
                backgroundColor: 'var(--app-surface-elevated)',
              }}
            >
              Done
            </button>
            <button
              type="button"
              onClick={() => handleApplyInstruction()}
              disabled={running}
              className="inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
              style={{ backgroundColor: 'var(--app-accent)' }}
            >
              {running ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              {running ? 'Applying...' : 'Apply AI Changes'}
            </button>
          </div>

          {historyLog.length > 0 && (
            <div className="space-y-2 border-t pt-3" style={{ borderColor: 'var(--app-border)' }}>
              <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--app-text-muted)' }}>
                Applied AI Edits (Use Editor Undo to Revert)
              </div>
              {historyLog.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border p-2.5"
                  style={{
                    borderColor: 'var(--app-border)',
                    backgroundColor: 'var(--app-surface-elevated)',
                  }}
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                    <Check className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--app-success)' }} />
                    <span>{item.summary}</span>
                  </div>
                  <div className="mt-1 text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                    Prompt: "{item.prompt}" · {item.engine}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

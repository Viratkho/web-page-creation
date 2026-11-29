import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Loader2, Search, Sparkles, X } from 'lucide-react';
import {
  BusinessCategoryId,
  DesignPresetId,
  StartingDesignVariant,
  WebsiteProject,
} from '../../types/project';
import {
  BUSINESS_CATEGORIES,
  STARTING_DESIGNS,
  createNewProject,
  getCategoryTemplate,
} from '../../data/categories';
import { DESIGN_PRESETS } from '../../data/themes';
import {
  AiColorSelection,
  AiProviderConfig,
  AiProviderId,
  generateWebsiteWithAi,
  loadSavedAiProviderPrefs,
  saveAiProviderPrefs,
} from '../../services/aiWebsiteGenerator';
import { normalizeHex } from '../../utils/color';

interface CreateWebsiteWizardProps {
  open: boolean;
  onClose: () => void;
  onCreate: (project: WebsiteProject) => void;
}

export const CreateWebsiteWizard: React.FC<CreateWebsiteWizardProps> = ({
  open,
  onClose,
  onCreate,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [businessName, setBusinessName] = useState('');
  const [websiteDescription, setWebsiteDescription] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [requiredPages, setRequiredPages] = useState('');
  const [requiredSections, setRequiredSections] = useState('');
  const [specialRequirements, setSpecialRequirements] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');

  const [categoryFilter, setCategoryFilter] = useState('');
  const [categoryId, setCategoryId] = useState<BusinessCategoryId>('fashion');
  const [startingDesign, setStartingDesign] = useState<StartingDesignVariant>('editorial');
  const [presetId, setPresetId] = useState<DesignPresetId>('editorial');
  const [nameError, setNameError] = useState('');

  const [colors, setColors] = useState<AiColorSelection>({
    useCustomColors: false,
    primary: '#09090B',
    secondary: '#27272A',
    accent: '#DC2626',
    background: '#FFFFFF',
    text: '#09090B',
  });

  const [providerConfig, setProviderConfig] = useState<AiProviderConfig>(() =>
    loadSavedAiProviderPrefs()
  );
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const filteredCategories = useMemo(() => {
    const q = categoryFilter.trim().toLowerCase();
    if (!q) return BUSINESS_CATEGORIES;
    return BUSINESS_CATEGORIES.filter(
      (c) => c.name.toLowerCase().includes(q) || c.tagline.toLowerCase().includes(q)
    );
  }, [categoryFilter]);

  if (!open) return null;

  const selectedCategory = getCategoryTemplate(categoryId);

  const handleSelectCategory = (id: BusinessCategoryId) => {
    setCategoryId(id);
    const tpl = getCategoryTemplate(id);
    setPresetId(tpl.defaultPreset);
  };

  const handleNextFromStep1 = () => {
    if (!businessName.trim()) {
      setNameError('Enter a business or website name to continue.');
      return;
    }
    setNameError('');
    setStep(2);
  };

  const resetWizard = () => {
    setStep(1);
    setBusinessName('');
    setWebsiteDescription('');
    setTargetAudience('');
    setRequiredPages('');
    setRequiredSections('');
    setSpecialRequirements('');
    setAiPrompt('');
    setCategoryFilter('');
    setAiError(null);
    setColors((prev) => ({ ...prev, useCustomColors: false }));
  };

  const handleFinishManual = () => {
    const project = createNewProject({
      name: businessName.trim() || selectedCategory.name,
      category: categoryId,
      startingDesign,
      presetId,
    });
    if (colors.useCustomColors) {
      project.theme.colors = {
        ...project.theme.colors,
        primary: normalizeHex(colors.primary),
        secondary: normalizeHex(colors.secondary),
        accent: normalizeHex(colors.accent),
        background: normalizeHex(colors.background),
        text: normalizeHex(colors.text),
      };
    }
    resetWizard();
    onCreate(project);
  };

  const handleGenerateWithAi = async () => {
    if (!businessName.trim()) {
      setStep(1);
      setNameError('Enter a business or website name to continue.');
      return;
    }
    setAiError(null);
    setAiGenerating(true);
    saveAiProviderPrefs(providerConfig);
    try {
      const { project } = await generateWebsiteWithAi({
        businessName: businessName.trim(),
        category: categoryId,
        websiteDescription,
        targetAudience,
        requiredPages,
        requiredSections,
        specialRequirements,
        aiPrompt:
          aiPrompt.trim() ||
          websiteDescription.trim() ||
          `Create a professional ${selectedCategory.name} website for ${businessName.trim()}`,
        colors,
        providerConfig,
      });
      resetWizard();
      onCreate(project);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI generation failed.');
    } finally {
      setAiGenerating(false);
    }
  };

  const updateColorField = (
    key: 'primary' | 'secondary' | 'accent' | 'background' | 'text',
    value: string
  ) => {
    setColors((prev) => ({
      ...prev,
      useCustomColors: true,
      [key]: value,
    }));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(9, 9, 11, 0.78)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Create New Website"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--app-surface)',
          borderColor: 'var(--app-border)',
          color: 'var(--app-text)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-6 py-4"
          style={{ borderColor: 'var(--app-border)' }}
        >
          <div>
            <h2 className="text-base font-semibold tracking-tight">Create New Website</h2>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--app-text-muted)' }}>
              Step {step} of 3 —{' '}
              {step === 1
                ? 'Business info & AI website description'
                : step === 2
                ? 'Select business category & colour palette'
                : 'Generate with AI or choose starting design'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-1.5 sm:flex">
              {[1, 2, 3].map((n) => (
                <span
                  key={n}
                  className="h-1.5 w-8 rounded-full transition-colors"
                  style={{
                    backgroundColor:
                      step >= n ? 'var(--app-accent)' : 'var(--app-border-strong)',
                  }}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1.5 hover:opacity-80"
              style={{ color: 'var(--app-text-muted)' }}
              aria-label="Close creation wizard"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 1 && (
            <div className="mx-auto max-w-2xl space-y-4">
              <div>
                <label
                  htmlFor="wizard-site-name"
                  className="block text-xs font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--app-text-muted)' }}
                >
                  Business or Website Name
                </label>
                <input
                  id="wizard-site-name"
                  type="text"
                  autoFocus
                  value={businessName}
                  onChange={(e) => {
                    setBusinessName(e.target.value);
                    if (nameError) setNameError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleNextFromStep1();
                  }}
                  placeholder="e.g., Atelier Solis, Apex Garments, Oakwood Pharmacy"
                  className="mt-1.5 w-full rounded-lg border px-3.5 py-2 text-sm"
                  style={{
                    backgroundColor: 'var(--app-surface-elevated)',
                    borderColor: nameError ? 'var(--app-danger)' : 'var(--app-border-strong)',
                    color: 'var(--app-text)',
                  }}
                />
                {nameError && (
                  <p className="mt-1.5 text-xs" style={{ color: 'var(--app-danger)' }}>
                    {nameError}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="wizard-site-desc"
                    className="block text-[11px] font-semibold"
                    style={{ color: 'var(--app-text-muted)' }}
                  >
                    Description of the Website
                  </label>
                  <input
                    id="wizard-site-desc"
                    type="text"
                    value={websiteDescription}
                    onChange={(e) => setWebsiteDescription(e.target.value)}
                    placeholder="What your business offers and website goal"
                    className="mt-1 w-full rounded-lg border px-3 py-2 text-xs"
                    style={{
                      backgroundColor: 'var(--app-surface-elevated)',
                      borderColor: 'var(--app-border)',
                      color: 'var(--app-text)',
                    }}
                  />
                </div>
                <div>
                  <label
                    htmlFor="wizard-target-audience"
                    className="block text-[11px] font-semibold"
                    style={{ color: 'var(--app-text-muted)' }}
                  >
                    Target Audience
                  </label>
                  <input
                    id="wizard-target-audience"
                    type="text"
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                    placeholder="e.g., Wholesale apparel buyers, local diners"
                    className="mt-1 w-full rounded-lg border px-3 py-2 text-xs"
                    style={{
                      backgroundColor: 'var(--app-surface-elevated)',
                      borderColor: 'var(--app-border)',
                      color: 'var(--app-text)',
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="wizard-req-pages"
                    className="block text-[11px] font-semibold"
                    style={{ color: 'var(--app-text-muted)' }}
                  >
                    Required Pages
                  </label>
                  <input
                    id="wizard-req-pages"
                    type="text"
                    value={requiredPages}
                    onChange={(e) => setRequiredPages(e.target.value)}
                    placeholder="e.g., Home, Services, Gallery, Contact"
                    className="mt-1 w-full rounded-lg border px-3 py-2 text-xs"
                    style={{
                      backgroundColor: 'var(--app-surface-elevated)',
                      borderColor: 'var(--app-border)',
                      color: 'var(--app-text)',
                    }}
                  />
                </div>
                <div>
                  <label
                    htmlFor="wizard-req-sections"
                    className="block text-[11px] font-semibold"
                    style={{ color: 'var(--app-text-muted)' }}
                  >
                    Required Sections
                  </label>
                  <input
                    id="wizard-req-sections"
                    type="text"
                    value={requiredSections}
                    onChange={(e) => setRequiredSections(e.target.value)}
                    placeholder="e.g., Manufacturing, Stitching, Materials, Enquiry"
                    className="mt-1 w-full rounded-lg border px-3 py-2 text-xs"
                    style={{
                      backgroundColor: 'var(--app-surface-elevated)',
                      borderColor: 'var(--app-border)',
                      color: 'var(--app-text)',
                    }}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="wizard-special-req"
                  className="block text-[11px] font-semibold"
                  style={{ color: 'var(--app-text-muted)' }}
                >
                  Special Requirements
                </label>
                <input
                  id="wizard-special-req"
                  type="text"
                  value={specialRequirements}
                  onChange={(e) => setSpecialRequirements(e.target.value)}
                  placeholder="e.g., Bulk order enquiry focus, sticky header, clean mobile view"
                  className="mt-1 w-full rounded-lg border px-3 py-2 text-xs"
                  style={{
                    backgroundColor: 'var(--app-surface-elevated)',
                    borderColor: 'var(--app-border)',
                    color: 'var(--app-text)',
                  }}
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="wizard-ai-prompt"
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--app-text-muted)' }}
                  >
                    <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--app-accent)' }} />
                    AI Website Description (Natural Language)
                  </label>
                  <span className="text-[11px]" style={{ color: 'var(--app-text-subtle)' }}>
                    Optional for manual setup, used by AI generator
                  </span>
                </div>
                <textarea
                  id="wizard-ai-prompt"
                  rows={4}
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="Describe the website you want in natural language. Example: Create a professional garment manufacturing website for bulk clothing orders. Include our manufacturing services, stitching services, materials, product gallery, company information and enquiry form. Use a premium black and white design with red accents."
                  className="mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed"
                  style={{
                    backgroundColor: 'var(--app-surface-elevated)',
                    borderColor: 'var(--app-border-strong)',
                    color: 'var(--app-text)',
                  }}
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="relative flex-1 min-w-[220px]">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
                      style={{ color: 'var(--app-text-subtle)' }}
                    />
                    <input
                      type="text"
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      placeholder="Filter 24 business categories..."
                      className="w-full rounded-lg border py-2 pl-9 pr-3 text-xs"
                      style={{
                        backgroundColor: 'var(--app-surface-elevated)',
                        borderColor: 'var(--app-border)',
                        color: 'var(--app-text)',
                      }}
                    />
                  </div>
                  <span className="text-xs tabular-nums" style={{ color: 'var(--app-text-muted)' }}>
                    {filteredCategories.length} of {BUSINESS_CATEGORIES.length} industries
                  </span>
                </div>

                <div className="grid max-h-60 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredCategories.map((cat) => {
                    const selected = cat.id === categoryId;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleSelectCategory(cat.id)}
                        className="flex flex-col items-start rounded-lg border p-3 text-left transition-colors"
                        style={{
                          borderColor: selected ? 'var(--app-accent)' : 'var(--app-border)',
                          backgroundColor: selected
                            ? 'var(--app-accent-soft)'
                            : 'var(--app-surface-elevated)',
                        }}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="text-xs font-semibold">{cat.name}</span>
                          {selected && (
                            <Check className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--app-accent)' }} />
                          )}
                        </div>
                        <span
                          className="mt-1 line-clamp-2 text-[11px] leading-relaxed"
                          style={{ color: 'var(--app-text-muted)' }}
                        >
                          {cat.tagline}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Colour Selection */}
              <div
                className="rounded-xl border p-4"
                style={{
                  borderColor: 'var(--app-border)',
                  backgroundColor: 'var(--app-surface-elevated)',
                }}
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider">
                      Colour Selection
                    </h3>
                    <p className="text-[11px]" style={{ color: 'var(--app-text-muted)' }}>
                      Pick your exact brand colours and HEX codes for AI or starter generation.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-medium">
                    <input
                      type="checkbox"
                      checked={colors.useCustomColors}
                      onChange={(e) =>
                        setColors((prev) => ({ ...prev, useCustomColors: e.target.checked }))
                      }
                    />
                    Apply Custom Colours
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                  {(
                    [
                      ['primary', 'Primary'],
                      ['secondary', 'Secondary'],
                      ['accent', 'Accent'],
                      ['background', 'Background'],
                      ['text', 'Text'],
                    ] as const
                  ).map(([key, label]) => (
                    <div
                      key={key}
                      className="rounded-lg border p-2"
                      style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)' }}
                    >
                      <div className="mb-1.5 flex items-center justify-between">
                        <span className="text-[10px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                          {label}
                        </span>
                        <input
                          type="color"
                          aria-label={`${label} colour picker`}
                          value={normalizeHex(colors[key])}
                          onChange={(e) => updateColorField(key, e.target.value.toUpperCase())}
                          className="h-5 w-6 cursor-pointer rounded"
                        />
                      </div>
                      <input
                        type="text"
                        aria-label={`${label} HEX`}
                        value={colors[key]}
                        onChange={(e) => updateColorField(key, e.target.value)}
                        className="w-full rounded border px-1.5 py-1 font-mono text-[10px]"
                        style={{
                          borderColor: 'var(--app-border)',
                          backgroundColor: 'var(--app-surface-elevated)',
                          color: 'var(--app-text)',
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              {/* AI Generator Section */}
              <div
                className="rounded-xl border p-4 space-y-3"
                style={{
                  borderColor: 'var(--app-accent)',
                  backgroundColor: 'var(--app-accent-soft)',
                }}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold">
                      <Sparkles className="h-4 w-4" style={{ color: 'var(--app-accent)' }} />
                      AI Website Generator
                    </div>
                    <p className="mt-0.5 text-[11px]" style={{ color: 'var(--app-text-muted)' }}>
                      Composes a custom layout, navigation, sections, typography, media, and responsive rules from your description.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleGenerateWithAi}
                    disabled={aiGenerating}
                    className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                    style={{ backgroundColor: 'var(--app-accent)' }}
                  >
                    {aiGenerating ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    {aiGenerating ? 'Generating...' : 'Generate Website with AI'}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <label className="block text-[11px]" style={{ color: 'var(--app-text-muted)' }}>
                    AI Engine (100% Free Options)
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
                        borderColor: 'var(--app-border-strong)',
                        backgroundColor: 'var(--app-surface)',
                        color: 'var(--app-text)',
                      }}
                    >
                      <option value="local-synthesizer">
                        Local Prompt Synthesizer (Offline, Zero API Key)
                      </option>
                      <option value="gemini">
                        Google Gemini Free Tier (Requires Free API Key)
                      </option>
                      <option value="groq">
                        Groq Free Tier (Requires Free API Key)
                      </option>
                      <option value="ollama">
                        Local Ollama Server (Free, Localhost 11434)
                      </option>
                    </select>
                  </label>

                  {(providerConfig.provider === 'gemini' || providerConfig.provider === 'groq') && (
                    <label className="block text-[11px]" style={{ color: 'var(--app-text-muted)' }}>
                      Free-Tier API Key (Stored Locally Only)
                      <input
                        type="password"
                        value={providerConfig.apiKey ?? ''}
                        onChange={(e) =>
                          setProviderConfig((prev) => ({ ...prev, apiKey: e.target.value }))
                        }
                        placeholder={
                          providerConfig.provider === 'gemini'
                            ? 'Paste free Google AI Studio key'
                            : 'Paste free Groq API key'
                        }
                        className="mt-1 w-full rounded-lg border px-2.5 py-1.5 text-xs"
                        style={{
                          borderColor: 'var(--app-border-strong)',
                          backgroundColor: 'var(--app-surface)',
                          color: 'var(--app-text)',
                        }}
                      />
                    </label>
                  )}

                  {providerConfig.provider === 'ollama' && (
                    <label className="block text-[11px]" style={{ color: 'var(--app-text-muted)' }}>
                      Ollama Model Name
                      <input
                        type="text"
                        value={providerConfig.model ?? ''}
                        onChange={(e) =>
                          setProviderConfig((prev) => ({ ...prev, model: e.target.value }))
                        }
                        placeholder="llama3.2"
                        className="mt-1 w-full rounded-lg border px-2.5 py-1.5 text-xs"
                        style={{
                          borderColor: 'var(--app-border-strong)',
                          backgroundColor: 'var(--app-surface)',
                          color: 'var(--app-text)',
                        }}
                      />
                    </label>
                  )}
                </div>

                <p className="text-[10px]" style={{ color: 'var(--app-text-muted)' }}>
                  {providerConfig.provider === 'local-synthesizer'
                    ? 'Disclosure: Local Prompt Synthesizer composes bespoke layouts and copy offline without an external LLM or API key. Select Gemini, Groq, or Ollama above to run an LLM.'
                    : providerConfig.provider === 'ollama'
                    ? 'Disclosure: Connects directly to your local Ollama server (http://127.0.0.1:11434). Completely free with no external limits.'
                    : 'Disclosure: External free-tier LLM APIs are subject to the provider’s free rate limits and require your own free API key. Your key stays in your browser only.'}
                </p>

                {aiError && (
                  <p className="text-xs font-medium" style={{ color: 'var(--app-danger)' }}>
                    {aiError}
                  </p>
                )}
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--app-text-muted)' }}>
                  Or Choose Standard Starting Structure for {selectedCategory.name}
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
                  {STARTING_DESIGNS.map((design) => {
                    const active = startingDesign === design.id;
                    return (
                      <button
                        key={design.id}
                        type="button"
                        onClick={() => setStartingDesign(design.id)}
                        className="flex flex-col items-start rounded-lg border p-4 text-left transition-colors"
                        style={{
                          borderColor: active ? 'var(--app-accent)' : 'var(--app-border)',
                          backgroundColor: active
                            ? 'var(--app-accent-soft)'
                            : 'var(--app-surface-elevated)',
                        }}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="text-xs font-semibold">{design.name}</span>
                          {active && (
                            <Check className="h-3.5 w-3.5" style={{ color: 'var(--app-accent)' }} />
                          )}
                        </div>
                        <p className="mt-1.5 text-[11px] leading-relaxed" style={{ color: 'var(--app-text-muted)' }}>
                          {design.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--app-text-muted)' }}>
                  Visual Theme Preset
                </h3>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
                  {DESIGN_PRESETS.map((preset) => {
                    const active = presetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setPresetId(preset.id)}
                        className="flex flex-col rounded-lg border p-3 text-left transition-colors"
                        style={{
                          borderColor: active ? 'var(--app-accent)' : 'var(--app-border)',
                          backgroundColor: active
                            ? 'var(--app-accent-soft)'
                            : 'var(--app-surface-elevated)',
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold">{preset.name}</span>
                          <div className="flex items-center gap-1">
                            <span
                              className="h-3 w-3 rounded-full border"
                              style={{ backgroundColor: preset.colors.background, borderColor: 'var(--app-border-strong)' }}
                            />
                            <span
                              className="h-3 w-3 rounded-full border"
                              style={{ backgroundColor: preset.colors.accent, borderColor: 'var(--app-border-strong)' }}
                            />
                          </div>
                        </div>
                        <span
                          className="mt-1 line-clamp-2 text-[11px]"
                          style={{ color: 'var(--app-text-muted)' }}
                        >
                          {preset.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          className="flex items-center justify-between border-t px-6 py-4"
          style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
        >
          <div>
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium"
                style={{
                  borderColor: 'var(--app-border-strong)',
                  backgroundColor: 'var(--app-surface)',
                  color: 'var(--app-text)',
                }}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-3.5 py-2 text-xs font-medium"
              style={{ color: 'var(--app-text-muted)' }}
            >
              Cancel
            </button>
            {step === 1 && (
              <button
                type="button"
                onClick={handleNextFromStep1}
                className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white"
                style={{ backgroundColor: 'var(--app-accent)' }}
              >
                Continue
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
            {step === 2 && (
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white"
                style={{ backgroundColor: 'var(--app-accent)' }}
              >
                Choose Starting Design
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
            {step === 3 && (
              <button
                type="button"
                onClick={handleFinishManual}
                className="inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-semibold"
                style={{
                  borderColor: 'var(--app-border-strong)',
                  backgroundColor: 'var(--app-surface)',
                  color: 'var(--app-text)',
                }}
              >
                <Check className="h-3.5 w-3.5" />
                Open Visual Editor
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

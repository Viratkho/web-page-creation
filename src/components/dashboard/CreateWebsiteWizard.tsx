import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Moon,
  Palette,
  Search,
  Sparkles,
  Sun,
  Type,
  X,
} from 'lucide-react';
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
  AiAppearancePreference,
  AiColorSelection,
  AiProviderConfig,
  AiProviderId,
  AiTypographyPreference,
  generateWebsiteWithAi,
  loadSavedAiProviderPrefs,
  saveAiProviderPrefs,
} from '../../services/aiWebsiteGenerator';
import { getContrastText, normalizeHex } from '../../utils/color';

interface CreateWebsiteWizardProps {
  open: boolean;
  onClose: () => void;
  onCreate: (project: WebsiteProject) => void;
}

const QUICK_COLOR_COMBOS: {
  name: string;
  colors: Omit<AiColorSelection, 'useCustomColors'>;
}[] = [
  {
    name: 'Monochrome Crimson',
    colors: {
      primary: '#09090B',
      secondary: '#27272A',
      accent: '#DC2626',
      background: '#FFFFFF',
      text: '#09090B',
    },
  },
  {
    name: 'Obsidian Gold',
    colors: {
      primary: '#D4AF37',
      secondary: '#A68A38',
      accent: '#E5C158',
      background: '#09090B',
      text: '#F5F5F0',
    },
  },
  {
    name: 'Slate & Cobalt',
    colors: {
      primary: '#0F172A',
      secondary: '#334155',
      accent: '#2563EB',
      background: '#F8FAFC',
      text: '#0F172A',
    },
  },
  {
    name: 'Forest & Ivory',
    colors: {
      primary: '#1E3A2F',
      secondary: '#4A5D4E',
      accent: '#059669',
      background: '#FAF8F5',
      text: '#1C2420',
    },
  },
];

const PROMPT_CHIPS = [
  'Split hero layout',
  'Sticky navigation',
  'Product gallery',
  'Enquiry form',
  'Clean mobile view',
];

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
  const [typographyPref, setTypographyPref] = useState<AiTypographyPreference>('auto');
  const [appearancePref, setAppearancePref] = useState<AiAppearancePreference>('auto');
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
  const [generationStatus, setGenerationStatus] = useState<{
    stage: string;
    detail: string;
  } | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !aiGenerating) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, aiGenerating, onClose]);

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
    setGenerationStatus(null);
    setTypographyPref('auto');
    setAppearancePref('auto');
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
    setGenerationStatus({
      stage: 'Preparing request',
      detail: 'Validating website description and design preferences...',
    });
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
        typographyPreference: typographyPref,
        appearancePreference: appearancePref,
        visualStyle: presetId,
        providerConfig,
        onProgress: (stage, detail) => {
          setGenerationStatus({ stage, detail });
        },
      });
      setGenerationStatus({
        stage: 'Ready',
        detail: `Generated "${project.name}" (${project.pages.length} pages). Opening visual editor...`,
      });
      resetWizard();
      onCreate(project);
    } catch (err) {
      setGenerationStatus(null);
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

  const appendPromptHint = (hint: string) => {
    setAiPrompt((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return `Include ${hint.toLowerCase()}.`;
      if (trimmed.toLowerCase().includes(hint.toLowerCase())) return prev;
      return `${trimmed}${trimmed.endsWith('.') ? '' : '.'} Include ${hint.toLowerCase()}.`;
    });
  };

  const previewBg = colors.useCustomColors
    ? normalizeHex(colors.background)
    : appearancePref === 'dark'
    ? '#09090B'
    : appearancePref === 'light'
    ? '#FAFAFA'
    : getContrastText(colors.background) === '#FAFAFA'
    ? '#09090B'
    : '#FAFAFA';
  const previewText = colors.useCustomColors
    ? normalizeHex(colors.text)
    : getContrastText(previewBg);
  const previewAccent = normalizeHex(colors.accent);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4"
      style={{ backgroundColor: 'rgba(9, 9, 11, 0.78)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Create New Website"
    >
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border shadow-2xl transition-all duration-150"
        style={{
          backgroundColor: 'var(--app-surface)',
          borderColor: 'var(--app-border)',
          color: 'var(--app-text)',
        }}
      >
        {/* Header with step pills */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5 sm:px-6"
          style={{ borderColor: 'var(--app-border)' }}
        >
          <div>
            <h2 className="text-base font-semibold tracking-tight">Create New Website</h2>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--app-text-muted)' }}>
              Step {step} of 3 —{' '}
              {step === 1
                ? 'Website description & requirements'
                : step === 2
                ? 'Industry, colours, typography & visual style'
                : 'AI website generation & starting workspace'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-1.5 sm:flex" aria-label="Wizard progress">
              {[
                [1, 'Describe'],
                [2, 'Design'],
                [3, 'Generate'],
              ].map(([n, label]) => {
                const num = n as 1 | 2 | 3;
                const active = step === num;
                const done = step > num;
                return (
                  <span
                    key={num}
                    className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors"
                    style={{
                      borderColor: active || done ? 'var(--app-accent)' : 'var(--app-border)',
                      backgroundColor: active
                        ? 'var(--app-accent)'
                        : done
                        ? 'var(--app-accent-soft)'
                        : 'transparent',
                      color: active
                        ? '#FFFFFF'
                        : done
                        ? 'var(--app-accent)'
                        : 'var(--app-text-muted)',
                    }}
                  >
                    {done && <Check className="h-3 w-3" />}
                    {label}
                  </span>
                );
              })}
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={aiGenerating}
              className="inline-flex min-h-7 min-w-7 items-center justify-center rounded-md p-1.5 hover:opacity-80 disabled:opacity-40"
              style={{ color: 'var(--app-text-muted)' }}
              aria-label="Close creation wizard"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {/* STEP 1 — WEBSITE DESCRIPTION */}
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
                  className="mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm transition-colors"
                  style={{
                    backgroundColor: 'var(--app-surface-elevated)',
                    borderColor: nameError ? 'var(--app-danger)' : 'var(--app-border-strong)',
                    color: 'var(--app-text)',
                  }}
                />
                {nameError && (
                  <p className="mt-1.5 text-xs font-medium" style={{ color: 'var(--app-danger)' }}>
                    {nameError}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="wizard-site-desc"
                    className="block text-xs font-medium"
                    style={{ color: 'var(--app-text-muted)' }}
                  >
                    Description of the Website
                  </label>
                  <input
                    id="wizard-site-desc"
                    type="text"
                    value={websiteDescription}
                    onChange={(e) => setWebsiteDescription(e.target.value)}
                    placeholder="Business purpose and core offerings"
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
                    className="block text-xs font-medium"
                    style={{ color: 'var(--app-text-muted)' }}
                  >
                    Target Audience
                  </label>
                  <input
                    id="wizard-target-audience"
                    type="text"
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                    placeholder="e.g., Wholesale apparel buyers, local families"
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
                    className="block text-xs font-medium"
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
                    className="block text-xs font-medium"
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
                  className="block text-xs font-medium"
                  style={{ color: 'var(--app-text-muted)' }}
                >
                  Special Requirements & Features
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
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="wizard-ai-prompt"
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--app-text-muted)' }}
                  >
                    <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--app-accent)' }} />
                    AI Website Description (Natural Language)
                  </label>
                  <span className="text-[11px]" style={{ color: 'var(--app-text-subtle)' }}>
                    Optional for manual setup; drives AI layout & section composition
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
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px]" style={{ color: 'var(--app-text-muted)' }}>
                    Quick add:
                  </span>
                  {PROMPT_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => appendPromptHint(chip)}
                      className="rounded-full border px-2.5 py-1 text-[11px] transition-colors hover:opacity-85"
                      style={{
                        borderColor: 'var(--app-border)',
                        backgroundColor: 'var(--app-surface-elevated)',
                        color: 'var(--app-text)',
                      }}
                    >
                      + {chip}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2 — INDUSTRY & DESIGN PREFERENCES */}
          {step === 2 && (
            <div className="space-y-6">
              {/* 24 Industries */}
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

                <div className="grid max-h-52 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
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

              {/* Design Preferences: Colours + Typography + Appearance + Style */}
              <div
                className="rounded-xl border p-4 space-y-4"
                style={{
                  borderColor: 'var(--app-border)',
                  backgroundColor: 'var(--app-surface-elevated)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Palette className="h-4 w-4" style={{ color: 'var(--app-accent)' }} />
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider">
                        Colour & Design Preferences
                      </h3>
                      <p className="text-[11px]" style={{ color: 'var(--app-text-muted)' }}>
                        Select custom brand colours, typography voice, and light/dark appearance.
                      </p>
                    </div>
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

                {/* Quick harmony swatches + mini contrast bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-2.5" style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)' }}>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-[11px] font-medium" style={{ color: 'var(--app-text-muted)' }}>
                      Quick Harmonies:
                    </span>
                    {QUICK_COLOR_COMBOS.map((combo) => (
                      <button
                        key={combo.name}
                        type="button"
                        onClick={() =>
                          setColors({ useCustomColors: true, ...combo.colors })
                        }
                        className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition-colors hover:opacity-85"
                        style={{
                          borderColor: 'var(--app-border)',
                          backgroundColor: 'var(--app-surface-elevated)',
                        }}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full border"
                          style={{ backgroundColor: combo.colors.background, borderColor: 'var(--app-border-strong)' }}
                        />
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: combo.colors.accent }}
                        />
                        <span>{combo.name}</span>
                      </button>
                    ))}
                  </div>
                  <div
                    className="flex items-center gap-2 rounded-md border px-2.5 py-1 text-[11px] font-semibold"
                    style={{
                      backgroundColor: previewBg,
                      color: previewText,
                      borderColor: 'var(--app-border-strong)',
                    }}
                  >
                    <span>Sample</span>
                    <span
                      className="rounded px-1.5 py-0.5 text-[10px] text-white"
                      style={{ backgroundColor: previewAccent }}
                    >
                      CTA
                    </span>
                  </div>
                </div>

                {/* 5 Colour Pickers + HEX Inputs */}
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
                      className="rounded-lg border p-2.5"
                      style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)' }}
                    >
                      <div className="mb-1.5 flex items-center justify-between">
                        <span className="text-[11px] font-semibold" style={{ color: 'var(--app-text-muted)' }}>
                          {label}
                        </span>
                        <input
                          type="color"
                          aria-label={`${label} colour picker`}
                          value={normalizeHex(colors[key])}
                          onChange={(e) => updateColorField(key, e.target.value.toUpperCase())}
                          className="h-6 w-7 cursor-pointer rounded border-0 bg-transparent"
                        />
                      </div>
                      <input
                        type="text"
                        aria-label={`${label} HEX`}
                        value={colors[key]}
                        onChange={(e) => updateColorField(key, e.target.value)}
                        className="w-full rounded border px-2 py-1 font-mono text-[11px]"
                        style={{
                          borderColor: 'var(--app-border)',
                          backgroundColor: 'var(--app-surface-elevated)',
                          color: 'var(--app-text)',
                        }}
                      />
                    </div>
                  ))}
                </div>

                {/* Typography, Light/Dark Appearance, Overall Visual Style */}
                <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-3">
                  <label className="block text-[11px] font-medium" style={{ color: 'var(--app-text-muted)' }}>
                    <span className="inline-flex items-center gap-1">
                      <Type className="h-3.5 w-3.5" />
                      Typography Preference
                    </span>
                    <select
                      aria-label="Typography Preference"
                      value={typographyPref}
                      onChange={(e) =>
                        setTypographyPref(e.target.value as AiTypographyPreference)
                      }
                      className="mt-1 w-full rounded-lg border px-2.5 py-1.5 text-xs"
                      style={{
                        borderColor: 'var(--app-border)',
                        backgroundColor: 'var(--app-surface)',
                        color: 'var(--app-text)',
                      }}
                    >
                      <option value="auto">Auto (Match Prompt & Industry)</option>
                      <option value="modern-sans">Modern Sans (Clean & Crisp)</option>
                      <option value="editorial-serif">Editorial Serif (Playfair + Lora)</option>
                      <option value="geometric-tech">Geometric Display (Space Grotesk)</option>
                      <option value="classic-serif">Classic Serif (Merriweather)</option>
                    </select>
                  </label>

                  <div>
                    <span className="block text-[11px] font-medium" style={{ color: 'var(--app-text-muted)' }}>
                      Website Appearance
                    </span>
                    <div
                      className="mt-1 grid grid-cols-3 gap-1 rounded-lg border p-1"
                      style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface)' }}
                    >
                      {(
                        [
                          ['auto', 'Auto', null],
                          ['light', 'Light', <Sun className="h-3 w-3" key="s" />],
                          ['dark', 'Dark', <Moon className="h-3 w-3" key="m" />],
                        ] as const
                      ).map(([mode, lbl, icon]) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setAppearancePref(mode)}
                          className="inline-flex items-center justify-center gap-1 rounded py-1 text-[11px] font-medium"
                          style={{
                            backgroundColor:
                              appearancePref === mode ? 'var(--app-accent-soft)' : 'transparent',
                            color:
                              appearancePref === mode ? 'var(--app-accent)' : 'var(--app-text-muted)',
                          }}
                        >
                          {icon}
                          {lbl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="block text-[11px] font-medium" style={{ color: 'var(--app-text-muted)' }}>
                    Overall Visual Style
                    <select
                      aria-label="Overall Visual Style"
                      value={presetId}
                      onChange={(e) => setPresetId(e.target.value as DesignPresetId)}
                      className="mt-1 w-full rounded-lg border px-2.5 py-1.5 text-xs"
                      style={{
                        borderColor: 'var(--app-border)',
                        backgroundColor: 'var(--app-surface)',
                        color: 'var(--app-text)',
                      }}
                    >
                      {DESIGN_PRESETS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {p.description.slice(0, 34)}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3 — AI GENERATION & STARTING WORKSPACE */}
          {step === 3 && (
            <div className="space-y-6">
              {/* AI Generator Card */}
              <div
                className="rounded-xl border p-4 sm:p-5 space-y-3.5"
                style={{
                  borderColor: 'var(--app-accent)',
                  backgroundColor: 'var(--app-accent-soft)',
                }}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-sm font-bold">
                      <Sparkles className="h-4 w-4" style={{ color: 'var(--app-accent)' }} />
                      AI Website Generator
                    </div>
                    <p className="mt-0.5 text-xs" style={{ color: 'var(--app-text-muted)' }}>
                      Generates a customized layout, navigation, sections, typography, colour palette, and responsive rules inside the visual editor.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleGenerateWithAi}
                    disabled={aiGenerating}
                    className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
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

                {/* Generation Progress / Status Banner */}
                {generationStatus && (
                  <div
                    className="flex items-center gap-3 rounded-lg border px-3.5 py-2.5 text-xs"
                    style={{
                      borderColor: 'var(--app-border-strong)',
                      backgroundColor: 'var(--app-surface)',
                    }}
                    role="status"
                  >
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin" style={{ color: 'var(--app-accent)' }} />
                    <div>
                      <div className="font-semibold">{generationStatus.stage}</div>
                      <div className="text-[11px]" style={{ color: 'var(--app-text-muted)' }}>
                        {generationStatus.detail}
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <label className="block text-[11px] font-medium" style={{ color: 'var(--app-text-muted)' }}>
                    AI Engine (100% Free Options)
                    <select
                      value={providerConfig.provider}
                      onChange={(e) =>
                        setProviderConfig((prev) => ({
                          ...prev,
                          provider: e.target.value as AiProviderId,
                        }))
                      }
                      disabled={aiGenerating}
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
                    <label className="block text-[11px] font-medium" style={{ color: 'var(--app-text-muted)' }}>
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
                    <label className="block text-[11px] font-medium" style={{ color: 'var(--app-text-muted)' }}>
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

                <p className="text-[11px]" style={{ color: 'var(--app-text-muted)' }}>
                  {providerConfig.provider === 'local-synthesizer'
                    ? 'Disclosure: Local Prompt Synthesizer composes bespoke layouts and copy offline without an external LLM or API key. Select Gemini, Groq, or Ollama above to run an LLM.'
                    : providerConfig.provider === 'ollama'
                    ? 'Disclosure: Connects directly to your local Ollama server (http://127.0.0.1:11434). Completely free with no external limits.'
                    : 'Disclosure: External free-tier LLM APIs are subject to the provider’s free rate limits and require your own free API key. Your key stays in your browser only.'}
                </p>

                {aiError && (
                  <div
                    className="flex items-start gap-2 rounded-lg border px-3 py-2 text-xs"
                    style={{
                      borderColor: 'var(--app-danger)',
                      backgroundColor: 'var(--app-surface)',
                      color: 'var(--app-danger)',
                    }}
                    role="alert"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{aiError}</span>
                  </div>
                )}
              </div>

              {/* Manual Starting Design fallback preserved */}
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
          className="flex items-center justify-between border-t px-5 py-3.5 sm:px-6"
          style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
        >
          <div>
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                disabled={aiGenerating}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium disabled:opacity-40"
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
              disabled={aiGenerating}
              className="rounded-lg px-3.5 py-2 text-xs font-medium disabled:opacity-40"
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
                disabled={aiGenerating}
                className="inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-semibold disabled:opacity-40"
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

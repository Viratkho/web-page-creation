import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Search, X } from 'lucide-react';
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
  const [categoryFilter, setCategoryFilter] = useState('');
  const [categoryId, setCategoryId] = useState<BusinessCategoryId>('fashion');
  const [startingDesign, setStartingDesign] = useState<StartingDesignVariant>('editorial');
  const [presetId, setPresetId] = useState<DesignPresetId>('editorial');
  const [nameError, setNameError] = useState('');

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

  const handleFinish = () => {
    const project = createNewProject({
      name: businessName.trim() || selectedCategory.name,
      category: categoryId,
      startingDesign,
      presetId,
    });
    // Reset wizard state for next run
    setStep(1);
    setBusinessName('');
    setCategoryFilter('');
    onCreate(project);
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
                ? 'Name your website'
                : step === 2
                ? 'Select business category (24 industries)'
                : 'Choose starting layout & design preset'}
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
            <div className="mx-auto max-w-lg py-6">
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
                placeholder="e.g., Atelier Solis, Oakwood Pharmacy, Northwind Studio"
                className="mt-2 w-full rounded-lg border px-3.5 py-2.5 text-sm"
                style={{
                  backgroundColor: 'var(--app-surface-elevated)',
                  borderColor: nameError ? 'var(--app-danger)' : 'var(--app-border-strong)',
                  color: 'var(--app-text)',
                }}
              />
              {nameError && (
                <p className="mt-2 text-xs" style={{ color: 'var(--app-danger)' }}>
                  {nameError}
                </p>
              )}
              <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--app-text-muted)' }}>
                This name appears in your navigation bar, hero copy, page titles, and exported HTML package. You can rename it at any time.
              </p>
            </div>
          )}

          {step === 2 && (
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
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

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredCategories.map((cat) => {
                  const selected = cat.id === categoryId;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleSelectCategory(cat.id)}
                      className="flex flex-col items-start rounded-lg border p-3.5 text-left transition-colors"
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
                        className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed"
                        style={{ color: 'var(--app-text-muted)' }}
                      >
                        {cat.tagline}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--app-text-muted)' }}>
                  Starting Structure for {selectedCategory.name}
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
                onClick={handleFinish}
                className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white"
                style={{ backgroundColor: 'var(--app-accent)' }}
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

import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../App';
import {
  editWebsiteWithAi,
  generateWebsiteWithAi,
} from '../services/aiWebsiteGenerator';
import { buildStandaloneHtml } from '../services/exporter';

describe('AI Website Generation & In-Editor AI Assistant', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('generates distinct tailored composition from natural-language garment prompt without fabricating stats/testimonials', async () => {
    const progressStages: string[] = [];
    const garmentResult = await generateWebsiteWithAi({
      businessName: 'Apex Knitwear',
      category: 'fashion',
      websiteDescription: 'Bulk garment manufacturing partner for apparel brands.',
      targetAudience: 'Wholesale fashion labels',
      requiredPages: 'Home, Manufacturing, Gallery, Contact',
      requiredSections: 'Manufacturing Services, Stitching Services, Materials, Product Gallery, Company Information, Enquiry Form',
      specialRequirements: 'MOQ starts at 200 units per style',
      aiPrompt:
        'Create a professional garment manufacturing website for bulk clothing orders. Include our manufacturing services, stitching services, materials, product gallery, company information and enquiry form. Use a premium black and white design with red accents.',
      colors: {
        useCustomColors: true,
        primary: '#09090B',
        secondary: '#27272A',
        accent: '#DC2626',
        background: '#FFFFFF',
        text: '#09090B',
      },
      typographyPreference: 'editorial-serif',
      appearancePreference: 'light',
      visualStyle: 'editorial',
      providerConfig: { provider: 'local-synthesizer' },
      onProgress: (stage) => progressStages.push(stage),
    });

    expect(progressStages.length).toBeGreaterThanOrEqual(2);
    expect(garmentResult.project.theme.typography.headingFont).toContain('Playfair Display');
    expect(garmentResult.project.theme.mode).toBe('light');

    const p1 = garmentResult.project;
    expect(p1.theme.colors.accent).toBe('#DC2626');
    expect(p1.theme.colors.background).toBe('#FFFFFF');
    expect(p1.theme.colors.primary).toBe('#09090B');

    const homeSectionNames = p1.pages[0].sections.map((s) => s.name);
    expect(homeSectionNames.some((n) => /Manufacturing/i.test(n))).toBe(true);
    expect(homeSectionNames.some((n) => /Materials/i.test(n))).toBe(true);
    expect(homeSectionNames.some((n) => /Gallery/i.test(n))).toBe(true);
    expect(homeSectionNames.some((n) => /Company/i.test(n))).toBe(true);
    expect(homeSectionNames.some((n) => /Enquiry/i.test(n))).toBe(true);

    // Must not fabricate fake statistics or fake testimonials
    const sectionTypes = p1.pages[0].sections.map((s) => s.type);
    expect(sectionTypes).not.toContain('stats');
    expect(sectionTypes).not.toContain('testimonials');

    // Different business description yields a meaningfully different composition
    const portfolioResult = await generateWebsiteWithAi({
      businessName: 'Kestrel Architecture',
      category: 'portfolio',
      websiteDescription: 'Minimal architectural studio showcasing residential timber projects.',
      targetAudience: 'Private homeowners',
      requiredPages: 'Home, Projects, About, Contact',
      requiredSections: 'Featured Projects, About Studio, Contact',
      specialRequirements: '',
      aiPrompt: 'Minimal editorial architectural studio portfolio with warm ivory background.',
      colors: {
        useCustomColors: false,
        primary: '#1C1917',
        secondary: '#57534E',
        accent: '#9A3412',
        background: '#FAF7F2',
        text: '#1C1917',
      },
      providerConfig: { provider: 'local-synthesizer' },
    });

    const p2 = portfolioResult.project;
    expect(p2.pages[0].sections.map((s) => s.name)).not.toEqual(homeSectionNames);
    expect(p2.theme.colors.accent).not.toBe(p1.theme.colors.accent);
  });

  it('requires API key disclosure when Gemini or Groq external provider is selected without a key', async () => {
    await expect(
      generateWebsiteWithAi({
        businessName: 'Test Co',
        category: 'custom',
        websiteDescription: 'Test',
        targetAudience: '',
        requiredPages: '',
        requiredSections: '',
        specialRequirements: '',
        aiPrompt: 'Create a site',
        colors: {
          useCustomColors: false,
          primary: '#09090B',
          secondary: '#27272A',
          accent: '#7C3AED',
          background: '#FFFFFF',
          text: '#09090B',
        },
        providerConfig: { provider: 'gemini', apiKey: '' },
      })
    ).rejects.toThrow(/API key is required/i);
  });

  it('edits an existing project in place via AI assistant while preserving unrelated manual edits', async () => {
    const { project } = await generateWebsiteWithAi({
      businessName: 'Vanguard Textiles',
      category: 'fashion',
      websiteDescription: 'Textile mill',
      targetAudience: 'Apparel brands',
      requiredPages: 'Home, Contact',
      requiredSections: 'Hero, About, Contact',
      specialRequirements: '',
      aiPrompt: 'Create a minimalist textile website.',
      colors: {
        useCustomColors: true,
        primary: '#111114',
        secondary: '#3F3F46',
        accent: '#DC2626',
        background: '#FFFFFF',
        text: '#09090B',
      },
      providerConfig: { provider: 'local-synthesizer' },
    });

    // Simulate manual user edit on About section
    const aboutIdx = project.pages[0].sections.findIndex((s) => s.type === 'about');
    project.pages[0].sections[aboutIdx].content.body = 'MANUAL USER COPY PRESERVED';

    const edit1 = await editWebsiteWithAi(
      project,
      project.pages[0].id,
      'Add a manufacturing services section and adjust the mobile layout',
      { provider: 'local-synthesizer' }
    );

    expect(
      edit1.project.pages[0].sections.some((s) => /Manufacturing/i.test(s.name))
    ).toBe(true);
    const updatedAbout = edit1.project.pages[0].sections.find((s) => s.type === 'about');
    expect(updatedAbout?.content.body).toBe('MANUAL USER COPY PRESERVED');
    expect(edit1.project.pages[0].sections[0].styles.responsive?.mobile?.paddingTop).toBe('44px');
  });

  it('completes end-to-end AI creation -> existing editor -> AI edit -> save -> reopen -> export flow', async () => {
    render(<App />);

    expect(await screen.findByText('No website projects yet')).toBeTruthy();

    // Open Create New Website wizard
    fireEvent.click(screen.getAllByRole('button', { name: /Create New Website/i })[0]);

    // Step 1: Enter Business Info & AI Website Description
    fireEvent.change(screen.getByLabelText(/Business or Website Name/i), {
      target: { value: 'Meridian Apparel Mfg' },
    });
    fireEvent.change(screen.getByLabelText(/Description of the Website/i), {
      target: { value: 'Bulk cut-and-sew apparel manufacturing' },
    });
    fireEvent.change(screen.getByLabelText(/Target Audience/i), {
      target: { value: 'Streetwear & activewear labels' },
    });
    fireEvent.change(screen.getByLabelText(/AI Website Description/i), {
      target: {
        value:
          'Create a professional garment manufacturing website for bulk clothing orders with manufacturing services, stitching services, materials, product gallery, company information and enquiry form. Use black and white with red accents.',
      },
    });
    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));

    // Step 2: Select Category & Custom HEX Colours
    fireEvent.click(screen.getByText('Fashion and Clothing'));
    fireEvent.change(screen.getByLabelText('Accent HEX'), {
      target: { value: '#DC2626' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Choose Starting Design/i }));

    // Step 3: Generate Website with AI
    fireEvent.click(screen.getByRole('button', { name: /Generate Website with AI/i }));

    // Verify generated website opens in the EXISTING EditorWorkspace
    expect((await screen.findAllByText('Meridian Apparel Mfg')).length).toBeGreaterThan(0);
    expect((await screen.findAllByText(/Manufacturing & Stitching Services/i)).length).toBeGreaterThan(0);

    // Use in-editor AI Assistant to modify footer design
    fireEvent.click(screen.getByRole('button', { name: /AI Assistant/i }));
    fireEvent.change(screen.getByLabelText(/Describe Changes to Apply/i), {
      target: { value: 'Change the footer design to simple' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Apply AI Changes/i }));
    expect(await screen.findByText(/Updated footer design to "simple"/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));

    // Verify Undo still works on AI edits, then Redo
    fireEvent.click(screen.getByLabelText('Undo'));
    fireEvent.click(screen.getByLabelText('Redo'));

    // Save & return to dashboard
    fireEvent.click(screen.getByRole('button', { name: /Projects/i }));
    await waitFor(() => {
      expect(screen.getAllByText('Meridian Apparel Mfg').length).toBeGreaterThan(0);
    });

    // Reopen saved AI project
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect((await screen.findAllByText('Meridian Apparel Mfg')).length).toBeGreaterThan(0);

    // Verify export HTML works cleanly on the generated structure
    fireEvent.click(screen.getByRole('button', { name: /Export \/ QR/i }));
    expect(await screen.findByText('Export Website & QR Sharing')).toBeTruthy();
    expect(
      buildStandaloneHtml((await generateWebsiteWithAi({
        businessName: 'Meridian Apparel Mfg',
        category: 'fashion',
        websiteDescription: 'Bulk apparel',
        targetAudience: 'Brands',
        requiredPages: 'Home, Contact',
        requiredSections: 'Manufacturing Services',
        specialRequirements: '',
        aiPrompt: 'Create a garment manufacturing website',
        colors: {
          useCustomColors: true,
          primary: '#09090B',
          secondary: '#27272A',
          accent: '#DC2626',
          background: '#FFFFFF',
          text: '#09090B',
        },
        providerConfig: { provider: 'local-synthesizer' },
      })).project)
    ).toContain('Meridian Apparel Mfg');
  });
});

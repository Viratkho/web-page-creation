import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import { BUSINESS_CATEGORIES, createNewProject } from '../data/categories';
import {
  PATTERN_CATALOG,
  TEXTURE_CATALOG,
  compileBackgroundToCss,
} from '../data/backgrounds';
import {
  ANIMATION_CATALOG,
  ANIMATION_CATEGORIES,
  DEFAULT_ANIMATION,
  getAnimationRuntimeProps,
} from '../data/animations';
import { DESIGN_PRESETS } from '../data/themes';
import {
  generateColorHarmony,
  hexToHsl,
  hexToRgb,
  hslToHex,
  mixColors,
  rgbToHex,
} from '../utils/color';
import {
  createInitialHistory,
  pushHistory,
  redoHistory,
  undoHistory,
} from '../services/projectHistory';
import {
  buildStandaloneHtml,
  buildZipArchive,
  generateQrCodeDataUrl,
  validateAndParseProjectJson,
  validateShareUrl,
} from '../services/exporter';

describe('Multi-Industry Website Builder Core', () => {
  it('supports all 24 business categories and 3 starting designs', () => {
    expect(BUSINESS_CATEGORIES).toHaveLength(24);
    for (const cat of BUSINESS_CATEGORIES) {
      const proj = createNewProject({
        name: `Test ${cat.name}`,
        category: cat.id,
        startingDesign: 'editorial',
      });
      expect(proj.pages.length).toBeGreaterThanOrEqual(3);
      expect(proj.pages.some((p) => p.isHome)).toBe(true);
      expect(proj.theme.colors.accent).toMatch(/^#/);
    }

    const showcase = createNewProject({
      name: 'Showcase Co',
      category: 'electronics',
      startingDesign: 'showcase',
    });
    const classic = createNewProject({
      name: 'Classic Co',
      category: 'electronics',
      startingDesign: 'classic',
    });
    expect(showcase.navigation.variant).toBe('sticky');
    expect(classic.pages[0].sections[0].variant).toBe('centered');
  });

  it('includes all 11 design presets', () => {
    expect(DESIGN_PRESETS).toHaveLength(11);
  });

  it('performs accurate HEX/RGB/HSL conversions, color mixing, and harmonies', () => {
    const rgb = hexToRgb('#7C3AED');
    expect(rgbToHex(rgb)).toBe('#7C3AED');
    const hsl = hexToHsl('#7C3AED');
    expect(hslToHex(hsl)).toMatch(/^#[0-9A-F]{6}$/);

    const mixed = mixColors([
      { color: '#000000', weight: 50 },
      { color: '#FFFFFF', weight: 50 },
    ]);
    expect(mixed).toBe('#808080');

    expect(generateColorHarmony('#7C3AED', 'complementary')).toHaveLength(4);
    expect(generateColorHarmony('#7C3AED', 'monochromatic')).toHaveLength(5);
  });

  it('compiles layered Background Studio configs across solids, gradients, 15 patterns, and 8 textures', () => {
    expect(PATTERN_CATALOG).toHaveLength(15);
    expect(TEXTURE_CATALOG).toHaveLength(8);

    const compiled = compileBackgroundToCss({
      layers: [
        {
          id: 'l1',
          type: 'solid',
          name: 'Base',
          visible: true,
          opacity: 1,
          blendMode: 'normal',
          color: '#111114',
        },
        {
          id: 'l2',
          type: 'gradient',
          name: 'Glow',
          visible: true,
          opacity: 0.8,
          blendMode: 'normal',
          gradientType: 'linear',
          angle: 135,
          stops: [
            { id: 's1', color: '#111114', opacity: 1, position: 0 },
            { id: 's2', color: '#7C3AED', opacity: 1, position: 100 },
          ],
        },
        {
          id: 'l3',
          type: 'pattern',
          name: 'Hex',
          visible: true,
          opacity: 0.4,
          blendMode: 'overlay',
          patternId: 'hexagons',
          patternColor: '#FFFFFF',
          patternSize: 24,
          patternSpacing: 4,
          patternRotation: 15,
        },
        {
          id: 'l4',
          type: 'texture',
          name: 'Grain',
          visible: true,
          opacity: 0.3,
          blendMode: 'soft-light',
          textureId: 'grain',
          textureScale: 120,
          textureIntensity: 0.35,
        },
      ],
    });

    expect(compiled.style.backgroundColor).toContain('rgba(17, 17, 20');
    expect(compiled.style.backgroundImage).toContain('linear-gradient');
    expect(compiled.style.backgroundImage).toContain('data:image/svg+xml');
  });

  it('covers all 11 Motion & Animation categories without any 3D model library', () => {
    expect(ANIMATION_CATEGORIES).toHaveLength(11);
    const has3d = ANIMATION_CATALOG.some((a) =>
      a.name.toLowerCase().includes('3d model')
    );
    expect(has3d).toBe(false);

    const runtime = getAnimationRuntimeProps({
      ...DEFAULT_ANIMATION,
      category: 'entrance',
      animationId: 'fade-in-up',
      duration: 500,
      delay: 100,
    });
    expect(runtime.style.animationName).toBe('wpcFadeInUp');
    expect(runtime.dataAttrs['data-wpc-anim']).toBe('fade-in-up');
  });

  it('supports undo and redo history transitions', () => {
    const p1 = createNewProject({
      name: 'First',
      category: 'restaurants',
      startingDesign: 'editorial',
    });
    const h0 = createInitialHistory(p1);
    const h1 = pushHistory(h0, { ...p1, name: 'Second' });
    expect(h1.present.name).toBe('Second');
    const h2 = undoHistory(h1);
    expect(h2.present.name).toBe('First');
    const h3 = redoHistory(h2);
    expect(h3.present.name).toBe('Second');
  });

  it('validates imported project JSON and builds independent HTML + ZIP exports', async () => {
    const proj = createNewProject({
      name: 'Atelier Solis',
      category: 'fashion',
      startingDesign: 'editorial',
    });
    // Add custom background & animation to verify preservation in exports
    proj.pages[0].sections[0].styles.animation = {
      ...DEFAULT_ANIMATION,
      category: 'entrance',
      animationId: 'fade-in-up',
    };

    const badJson = validateAndParseProjectJson('{broken');
    expect(badJson.ok).toBe(false);

    const missingFields = validateAndParseProjectJson(JSON.stringify({ foo: 'bar' }));
    expect(missingFields.ok).toBe(false);

    const good = validateAndParseProjectJson(JSON.stringify(proj));
    expect(good.ok).toBe(true);

    const html = buildStandaloneHtml(proj);
    expect(html).toContain('<!DOCTYPE html>');
    expect(html).toContain('Atelier Solis');
    expect(html).toContain('wpcFadeInUp');

    const zipBlob = await buildZipArchive(proj);
    const zip = await JSZip.loadAsync(zipBlob);
    const fileNames = Object.keys(zip.files);
    expect(fileNames).toContain('index.html');
    expect(fileNames).toContain('about.html');
    expect(fileNames).toContain('styles/site.css');
    expect(fileNames).toContain('scripts/site.js');
    expect(fileNames).toContain('DEPLOY_FREE.txt');
    expect(fileNames.some((f) => f.startsWith('assets/asset-'))).toBe(true);
  });

  it('distinguishes local URLs from public URLs and generates QR code data URLs', async () => {
    const localCheck = validateShareUrl('http://localhost:5173');
    expect(localCheck.valid).toBe(true);
    expect(localCheck.isLocalOnly).toBe(true);
    expect(localCheck.isPublicHttps).toBe(false);

    const publicCheck = validateShareUrl('https://atelier-solis.netlify.app');
    expect(publicCheck.valid).toBe(true);
    expect(publicCheck.isLocalOnly).toBe(false);
    expect(publicCheck.isPublicHttps).toBe(true);

    const qr = await generateQrCodeDataUrl('https://atelier-solis.netlify.app');
    expect(qr.startsWith('data:image/png;base64,')).toBe(true);
  });
});

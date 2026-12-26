import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { GRID_EMPIRES, HIDDEN_BETA_PORTALS } from '../data/database.ts';
import {
  ALLOWED_CMS_SECTIONS,
  MAX_FIRESTORE_SECTION_BYTES,
  decodeCmsSectionFromFirestore,
  encodeCmsSectionForFirestore,
  estimateCmsPayloadBytes,
  getDefaultCmsContent,
  mergeCmsContent,
  sanitizeHttpUrl,
  validateCmsSectionUrls,
} from './cmsContent.ts';

describe('cmsContent pure utilities', () => {
  it('allows http, https, and hash links while blocking dangerous URL schemes', () => {
    assert.equal(sanitizeHttpUrl('https://yournotes.odoo.com/'), 'https://yournotes.odoo.com/');
    assert.equal(sanitizeHttpUrl('http://localhost:3000/test'), 'http://localhost:3000/test');
    assert.equal(sanitizeHttpUrl('#academics'), '#academics');
    assert.equal(sanitizeHttpUrl('javascript:alert(1)'), '#');
    assert.equal(sanitizeHttpUrl('data:text/html,<script>alert(1)</script>'), '#');
  });

  it('returns complete baseline database when overrides are empty', () => {
    const content = mergeCmsContent({});
    const baseline = getDefaultCmsContent();
    assert.equal(content.subjects.length, baseline.subjects.length);
    assert.equal(content.urPortals.length, 8);
    assert.equal(content.urPortals.some((p) => p.id === 'ur-clubs'), false);
    assert.equal(content.upcomingProjects.length, 6);
    assert.equal(content.upcomingProjects.some((p) => p.id === 'ur-place'), true);
    assert.equal(content.upcomingProjects.some((p) => p.id === 'ur-treat'), true);
    assert.equal(content.upcomingProjects.some((p) => p.id === 'ur-place-treat'), false);
    const urLove = content.upcomingProjects.find((p) => p.id === 'ur-love');
    assert.ok(urLove);
    assert.equal(urLove.description.toLowerCase().includes('html'), true);
    assert.equal(urLove.description.toLowerCase().includes('mini-game'), true);
    const urMap = content.upcomingProjects.find((p) => p.id === 'ur-map');
    assert.ok(urMap);
    assert.equal(urMap.name, 'UR MAP');
    assert.equal(urMap.eta, 'Coming Soon');
    assert.equal(urMap.glowTheme, 'green');
    assert.equal(urMap.accentColor, '#34d399');
    assert.equal(urMap.description.includes('3D campus navigation system'), true);
    assert.equal(urMap.description.toLowerCase().includes('classrooms and laboratories'), true);
    assert.equal(content.upcomingProjects.some((p) => p.id === 'ur-affliate'), false);
    assert.equal(content.upcomingProjects.some((p) => p.id === 'ur-welcome'), false);
    assert.equal(content.upcomingProjects.some((p) => p.id === 'ur-invictaa'), true);
    assert.equal(content.upcomingProjects.some((p) => p.id === 'ur-tools'), false);
    assert.equal(content.siteSettings.brandPrefix, 'UR');
    assert.equal(ALLOWED_CMS_SECTIONS.size, 17);

    const urTools = HIDDEN_BETA_PORTALS.find((p) => p.id === 'ur-tools');
    assert.ok(urTools);
    assert.equal(urTools.glowTheme, 'red');
    assert.equal(urTools.accentColor, '#ef4444');

    const empireNames = GRID_EMPIRES.map((e) => e.name);
    assert.deepEqual(empireNames, [
      'ECLIPSE',
      'Tech Association',
      'The Elites',
      'Agenctor',
      'Design Company',
    ]);
  });

  it('merges section overrides cleanly and sanitizes overridden portal URLs', () => {
    const merged = mergeCmsContent({
      siteSettings: {
        ...getDefaultCmsContent().siteSettings,
        heroEyebrow: 'CUSTOM MULTIVERSE EDITION',
        whatsappUrl: 'javascript:alert(9)',
      },
      urPortals: [
        {
          id: 'ur-custom',
          dimensionCode: 'DIM-99',
          name: 'UR Custom',
          subtitle: 'Custom Portal',
          url: 'https://example.org/portal',
          category: 'Utility',
          accentColor: '#34d399',
          description: 'Added by admin',
          highlights: ['Fast'],
        },
      ],
    });

    assert.equal(merged.siteSettings.heroEyebrow, 'CUSTOM MULTIVERSE EDITION');
    assert.equal(
      merged.siteSettings.whatsappUrl,
      getDefaultCmsContent().siteSettings.whatsappUrl
    );
    assert.equal(merged.urPortals.length, 1);
    assert.equal(merged.urPortals[0].name, 'UR Custom');
  });

  it('encodes and decodes hostelFees and scholarships without nested arrays for Firestore', () => {
    const baseline = getDefaultCmsContent();
    const encodedFees = encodeCmsSectionForFirestore('hostelFees', baseline.hostelFees) as {
      ay2025: Array<{ k: string; v: string }>;
    };
    assert.equal(Array.isArray(encodedFees.ay2025), true);
    assert.equal(Array.isArray(encodedFees.ay2025[0]), false);
    assert.equal(typeof encodedFees.ay2025[0].k, 'string');

    const decodedFees = decodeCmsSectionFromFirestore('hostelFees', encodedFees);
    assert.deepEqual(decodedFees, baseline.hostelFees);

    const encodedScholarships = encodeCmsSectionForFirestore(
      'scholarships',
      baseline.scholarships
    ) as Array<{ details: Array<{ k: string; v: string }> }>;
    assert.equal(Array.isArray(encodedScholarships[0].details[0]), false);

    const decodedScholarships = decodeCmsSectionFromFirestore('scholarships', encodedScholarships);
    assert.deepEqual(decodedScholarships, baseline.scholarships);
  });

  it('validates nested URL fields and keeps all encoded default sections within Firestore limits', () => {
    assert.equal(validateCmsSectionUrls({ url: 'https://example.com' }), true);
    assert.equal(validateCmsSectionUrls({ url: '#section' }), true);
    assert.equal(validateCmsSectionUrls({ whatsappUrl: 'javascript:alert(1)' }), false);
    assert.equal(
      validateCmsSectionUrls([{ logo_url: 'data:text/html,<svg onload=alert(1)>' }]),
      false
    );

    const baseline = getDefaultCmsContent();
    for (const key of ALLOWED_CMS_SECTIONS) {
      const k = key as keyof typeof baseline;
      const encoded = encodeCmsSectionForFirestore(k, baseline[k]);
      assert.ok(estimateCmsPayloadBytes(encoded) < MAX_FIRESTORE_SECTION_BYTES, `${key} fits limit`);
    }
  });
});

import { beforeEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_PORTFOLIO,
  DEFAULT_PRICING_PACKAGES,
  DEFAULT_REVIEWS,
  DEFAULT_SERVICES,
} from '../../data/demoSeed';
import { WHATSAPP_NUMBER_INTL, WHATSAPP_NUMBER_RAW, buildWhatsAppUrl } from '../../config/constants';
import { validateUploadFile } from '../storageService';
import { dataService } from '../dataService';

const store = new Map<string, string>();
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => {
    store.set(k, v);
  },
  removeItem: (k: string) => {
    store.delete(k);
  },
  clear: () => store.clear(),
  key: (i: number) => Array.from(store.keys())[i] ?? null,
  get length() {
    return store.size;
  },
};

describe('NEXORA STUDIOS Core Modules', () => {
  beforeEach(() => {
    store.clear();
  });

  it('includes all 14 specialized game development services', () => {
    expect(DEFAULT_SERVICES).toHaveLength(14);
    const titles = DEFAULT_SERVICES.map((s) => s.title);
    expect(titles).toContain('2D Game Development');
    expect(titles).toContain('3D Game Development');
    expect(titles).toContain('Cross-Platform Development');
  });

  it('configures WhatsApp contact number 9629539033', () => {
    expect(WHATSAPP_NUMBER_RAW).toBe('9629539033');
    expect(WHATSAPP_NUMBER_INTL).toBe('919629539033');
    expect(buildWhatsAppUrl('Hello')).toContain('https://wa.me/919629539033?text=Hello');
  });

  it('provides at least 5 custom game development pricing packages', () => {
    expect(DEFAULT_PRICING_PACKAGES.length).toBeGreaterThanOrEqual(5);
    expect(DEFAULT_PRICING_PACKAGES.every((p) => p.numericPrice > 0 && p.features.length > 0)).toBe(true);
  });

  it('clearly labels initial sample projects and testimonials as demo content', () => {
    expect(DEFAULT_PORTFOLIO.every((p) => p.isDemo === true)).toBe(true);
    expect(DEFAULT_REVIEWS.every((r) => r.isDemo === true)).toBe(true);
  });

  it('validates file upload extensions and size limits', () => {
    const validFile = { name: 'gdd-concept.pdf', size: 1024 * 500 } as File;
    const badExt = { name: 'malware.exe', size: 1024 } as File;
    const tooLarge = { name: 'huge.zip', size: 20 * 1024 * 1024 } as File;

    expect(validateUploadFile(validFile)).toBeNull();
    expect(validateUploadFile(badExt)).toContain('unsupported file type');
    expect(validateUploadFile(tooLarge)).toContain('exceeds the 15 MB');
  });

  it('submits, tracks by phone, and updates consultation statuses cleanly', async () => {
    const submitted = await dataService.submitConsultation({
      fullName: 'Test Client',
      email: 'client@whatsapp-client',
      phone: '9876543210',
      emailVerified: true,
      projectTitle: 'Starlight Tactics 3D',
      gameType: '3D Action & Mobile Studio',
      preferredPlatforms: ['PC (Windows / Mac / Linux)'],
      description: 'Turn-based sci-fi squad tactics game with custom 3D environments.',
      estimatedBudget: 'Studio ($12,999 — 3D Action / Mobile)',
      preferredDate: '2026-12-20',
      attachments: [],
    });

    expect(submitted.trackingId).toMatch(/^NX-CON-/);
    expect(submitted.status).toBe('pending');

    const tracked = await dataService.trackConsultation(submitted.trackingId, '9876543210');
    expect(tracked?.projectTitle).toBe('Starlight Tactics 3D');

    await dataService.updateConsultationStatus(submitted.id, 'scheduled', 'Confirmed call', 'Mon 14:00 IST');
    const updated = await dataService.trackConsultation(submitted.trackingId, '9876543210');
    expect(updated?.status).toBe('scheduled');
    expect(updated?.scheduledSlot).toBe('Mon 14:00 IST');
  });

  it('holds submitted reviews in pending moderation until approved', async () => {
    const submitted = await dataService.submitReview({
      authorName: 'Jane Doe',
      authorRoleOrCompany: 'Indie Publisher',
      projectTitle: 'Custom 2D Platformer',
      rating: 5,
      reviewText: 'Outstanding engineering quality and transparent milestone communication.',
      attachments: [],
    });

    expect(submitted.status).toBe('pending');
    const publicBefore = await dataService.getReviews(true);
    expect(publicBefore.some((r) => r.id === submitted.id)).toBe(false);

    await dataService.moderateReview(submitted.id, 'approved');
    const publicAfter = await dataService.getReviews(true);
    expect(publicAfter.some((r) => r.id === submitted.id)).toBe(true);
  });

  it('enforces one-time first-admin bootstrap without default hardcoded credentials', async () => {
    const users = [
      {
        uid: 'u1',
        name: 'Founder',
        email: 'founder@nexora.test',
        emailVerified: true,
        role: 'client' as const,
        membershipPlan: 'free' as const,
        membershipStatus: 'active' as const,
        referralCode: 'NXREF-1',
        savedProjects: [],
        recentlyViewed: [],
        notificationsEnabled: true,
        createdAt: new Date().toISOString(),
      },
    ];
    localStorage.setItem('nx_users', JSON.stringify(users));

    expect(await dataService.hasAnyAdmin()).toBe(false);
    await expect(dataService.bootstrapFirstAdmin('u1', 'short')).rejects.toThrow();
    await dataService.bootstrapFirstAdmin('u1', 'StrongSecretPassphrase99');
    expect(await dataService.hasAnyAdmin()).toBe(true);
    await expect(
      dataService.bootstrapFirstAdmin('u1', 'AnotherPassphrase99')
    ).rejects.toThrow('already exists');
  });
});

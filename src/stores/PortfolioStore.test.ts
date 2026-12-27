import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HiringApiClient } from '@/services/hiringApiClient';
import { BackendRoutingStore } from '@/stores/BackendRoutingStore';
import { PortfolioStore } from '@/stores/PortfolioStore';
import { TelemetryStore } from '@/stores/TelemetryStore';

describe('PortfolioStore (Hiring Face M2.1 + M2.2)', () => {
  let store: PortfolioStore;

  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    window.history.replaceState({}, '', '/?ref=cmp_8f92a');
    store = new PortfolioStore(
      new HiringApiClient({ mode: 'mock' }),
      new BackendRoutingStore(),
      new TelemetryStore(),
    );
  });

  afterEach(() => {
    store.dispose();
  });

  it('captures valid ?ref referral token and attaches it to HR inquiries', async () => {
    expect(store.telemetry.referralToken).toBe('cmp_8f92a');
    expect(store.telemetry.isOrganicReferral).toBe(false);

    const receipt = await store.submitHiringInquiry({
      recruiter_name: 'Jane Doe',
      recruiter_email: 'jane@example.com',
      company_name: 'Example Corp',
      role_title: 'Principal Go Architect',
      work_mode: 'remote',
      message: 'We would love to discuss a Principal Engineer role on our core API team.',
    });

    expect(receipt.tenant).toBe('hiring');
    expect(receipt.inquiry_id).toBeTruthy();
    expect(store.lastInquiryReceipt?.inquiry_id).toBe(receipt.inquiry_id);
  });

  it('switches backend target between auto, cloud, and local and updates telemetry', async () => {
    await store.refreshAll();
    expect(store.routing.latestTelemetry?.servedByPool).toBe('local_pool');
    expect(store.telemetry.glyphTheme).toBe('emerald');

    store.routing.setTarget('cloud');
    await new Promise((resolve) => setTimeout(resolve, 70));

    expect(store.routing.target).toBe('cloud');
    expect(store.routing.latestTelemetry?.servedByPool).toBe('cloud_pool');
    expect(store.telemetry.glyphTheme).toBe('cyan');
    expect(document.cookie).toContain('backend_target=cloud');
  });

  it('enforces zero B2B commercial pricing or advisory leakage in hiring payloads', async () => {
    await store.refreshAll();
    const serialized = JSON.stringify({
      projects: store.projects,
      posts: store.posts,
    }).toLowerCase();

    expect(serialized).not.toContain('retainer');
    expect(serialized).not.toContain('consulting package');
    expect(serialized).not.toContain('white-label');
    expect(serialized).not.toContain('/api/v1/public/b2b');
  });

  it('generates a persistent organic session ref token when ?ref is omitted', () => {
    store.dispose();
    window.sessionStorage.clear();
    window.history.replaceState({}, '', '/');
    const organicStore = new PortfolioStore(
      new HiringApiClient({ mode: 'mock' }),
      new BackendRoutingStore(),
      new TelemetryStore(),
    );
    expect(organicStore.telemetry.isOrganicReferral).toBe(true);
    expect(organicStore.telemetry.referralToken).toMatch(/^org_[a-z0-9]{6,10}$/);
    expect(window.sessionStorage.getItem('portfolio_referral_token')).toBe(organicStore.telemetry.referralToken);

    window.history.replaceState({}, '', '/?ref=org_spoof999');
    const antiSpoofStore = new PortfolioStore(
      new HiringApiClient({ mode: 'mock' }),
      new BackendRoutingStore(),
      new TelemetryStore(),
    );
    expect(antiSpoofStore.telemetry.referralToken).not.toBe('org_spoof999');
    expect(antiSpoofStore.telemetry.referralToken).toBe(organicStore.telemetry.referralToken);
    antiSpoofStore.dispose();
    organicStore.dispose();
  });

  it('resets FPS to 0 when Standby Mode is activated', () => {
    store.telemetry.setStandbyMode(false);
    store.telemetry.updateFps(60);
    expect(store.telemetry.currentFps).toBe(60);

    store.telemetry.toggleStandbyMode();
    expect(store.telemetry.standbyMode).toBe(true);
    expect(store.telemetry.currentFps).toBe(0);
  });
});

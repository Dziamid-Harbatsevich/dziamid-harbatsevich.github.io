import { makeAutoObservable } from 'mobx';

export type RainGlyphTheme = 'emerald' | 'cyan' | 'amber';
export type TelemetryEventName =
  | 'page_view'
  | 'switcher_toggle'
  | 'case_study_open'
  | 'standby_toggle'
  | 'inquiry_submit';

export interface TelemetryEventRecord {
  readonly id: string;
  readonly event: TelemetryEventName;
  readonly referralToken: string;
  readonly isOrganic: boolean;
  readonly meta: Record<string, string | number | boolean>;
  readonly timestamp: number;
}

const REF_STORAGE_KEY = 'portfolio_referral_token';
const REF_PATTERN = /^[a-zA-Z0-9_-]{4,32}$/;

function generateOrganicToken(): string {
  const rand =
    typeof crypto !== 'undefined' && 'getRandomValues' in crypto
      ? Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => b.toString(36).padStart(2, '0'))
          .join('')
          .slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `org_${rand}`;
}

const RESERVED_ORGANIC_PREFIX = /^org_/i;
const ORGANIC_TOKEN_PATTERN = /^org_[a-z0-9]{8}$/;

function resolveSessionAttribution(): { readonly token: string; readonly isOrganic: boolean } {
  if (typeof window === 'undefined') {
    return { token: 'org_ssr00000', isOrganic: true };
  }

  try {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get('ref');
    if (fromUrl && REF_PATTERN.test(fromUrl) && !RESERVED_ORGANIC_PREFIX.test(fromUrl)) {
      window.sessionStorage.setItem(REF_STORAGE_KEY, fromUrl);
      return { token: fromUrl, isOrganic: false };
    }

    const fromSession = window.sessionStorage.getItem(REF_STORAGE_KEY);
    if (fromSession) {
      if (ORGANIC_TOKEN_PATTERN.test(fromSession)) {
        return { token: fromSession, isOrganic: true };
      }
      if (REF_PATTERN.test(fromSession) && !RESERVED_ORGANIC_PREFIX.test(fromSession)) {
        return { token: fromSession, isOrganic: false };
      }
    }

    const organic = generateOrganicToken();
    window.sessionStorage.setItem(REF_STORAGE_KEY, organic);
    return { token: organic, isOrganic: true };
  } catch {
    return { token: generateOrganicToken(), isOrganic: true };
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export class TelemetryStore {
  public readonly referralToken: string;
  public readonly isOrganicReferral: boolean;
  public standbyMode: boolean = prefersReducedMotion();
  public showFpsHud: boolean = true;
  public currentFps: number = 0;
  public glyphTheme: RainGlyphTheme = 'emerald';
  public readonly events: TelemetryEventRecord[] = [];

  public constructor() {
    const attribution = resolveSessionAttribution();
    this.referralToken = attribution.token;
    this.isOrganicReferral = attribution.isOrganic;

    makeAutoObservable(this, {}, { autoBind: true });
    this.track('page_view', {
      path: typeof window !== 'undefined' ? window.location.pathname : '/',
      reducedMotion: this.standbyMode,
    });
  }

  public setStandbyMode(next: boolean, reason: string = 'user_toggle'): void {
    if (this.standbyMode === next) {
      return;
    }
    this.standbyMode = next;
    if (next) {
      this.currentFps = 0;
    }
    this.track('standby_toggle', { standby: next, reason });
  }

  public toggleStandbyMode(): void {
    this.setStandbyMode(!this.standbyMode, 'user_toggle');
  }

  public toggleFpsHud(): void {
    this.showFpsHud = !this.showFpsHud;
  }

  public updateFps(fps: number): void {
    this.currentFps = this.standbyMode ? 0 : Math.max(0, Math.round(fps));
  }

  public setGlyphTheme(theme: RainGlyphTheme): void {
    this.glyphTheme = theme;
  }

  public track(
    event: TelemetryEventName,
    meta: Record<string, string | number | boolean> = {},
  ): void {
    this.events.push({
      id:
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
      event,
      referralToken: this.referralToken,
      isOrganic: this.isOrganicReferral,
      meta,
      timestamp: Date.now(),
    });

    if (this.events.length > 50) {
      this.events.shift();
    }
  }
}

import { makeAutoObservable, runInAction } from 'mobx';
import { FALLBACK_HIRING_POSTS, FALLBACK_HIRING_PROJECTS } from '@/data/fallbackSnapshot';
import { type HiringApiClient, hiringApiClient } from '@/services/hiringApiClient';
import { BackendRoutingStore } from '@/stores/BackendRoutingStore';
import { TelemetryStore } from '@/stores/TelemetryStore';
import type {
  ContentLocale,
  HiringInquiryRequest,
  HiringPostDTO,
  HiringProjectDTO,
  InquiryReceipt,
} from '@/types/api';

export class PortfolioStore {
  public readonly routing: BackendRoutingStore;
  public readonly telemetry: TelemetryStore;
  private readonly api: HiringApiClient;

  public locale: ContentLocale = 'en';
  public projects: readonly HiringProjectDTO[] = FALLBACK_HIRING_PROJECTS;
  public posts: readonly HiringPostDTO[] = FALLBACK_HIRING_POSTS;
  public activeProjectSlug: string | null = null;
  public inquiryModalOpen: boolean = false;
  public isSyncing: boolean = false;
  public lastError: string | null = null;
  public lastInquiryReceipt: InquiryReceipt | null = null;

  public constructor(
    api: HiringApiClient = hiringApiClient,
    routing: BackendRoutingStore = new BackendRoutingStore(),
    telemetry: TelemetryStore = new TelemetryStore(),
  ) {
    this.api = api;
    this.routing = routing;
    this.telemetry = telemetry;

    makeAutoObservable(this, {}, { autoBind: true });

    this.routing.setOnTargetChanged((nextTarget) => {
      this.telemetry.track('switcher_toggle', { target: nextTarget });
      void this.refreshAll();
    });
  }

  public get activeProject(): HiringProjectDTO | null {
    if (!this.activeProjectSlug) {
      return null;
    }
    return this.projects.find((item) => item.slug === this.activeProjectSlug) ?? null;
  }

  public openProject(slug: string): void {
    this.activeProjectSlug = slug;
    this.telemetry.track('case_study_open', { slug });
  }

  public closeProject(): void {
    this.activeProjectSlug = null;
  }

  public openInquiryModal(): void {
    this.inquiryModalOpen = true;
  }

  public closeInquiryModal(): void {
    this.inquiryModalOpen = false;
  }

  public setLocale(nextLocale: ContentLocale): void {
    if (this.locale === nextLocale) {
      return;
    }
    this.locale = nextLocale;
    void this.refreshAll();
  }

  public async refreshAll(): Promise<void> {
    this.isSyncing = true;
    this.lastError = null;
    const requestedTarget = this.routing.target;

    try {
      const [projectsRes, postsRes] = await Promise.all([
        this.api.fetchProjects(requestedTarget, this.locale),
        this.api.fetchPosts(requestedTarget, this.locale),
      ]);

      runInAction(() => {
        this.projects = projectsRes.payload;
        this.posts = postsRes.payload;
        this.routing.recordTelemetry(projectsRes.telemetry);

        if (projectsRes.telemetry.fallbackTriggered) {
          this.telemetry.setGlyphTheme('amber');
        } else if (projectsRes.telemetry.servedByPool === 'local_pool') {
          this.telemetry.setGlyphTheme('emerald');
        } else {
          this.telemetry.setGlyphTheme('cyan');
        }
      });
    } catch (error) {
      runInAction(() => {
        this.lastError = error instanceof Error ? error.message : 'Failed to refresh portfolio data';
      });
    } finally {
      runInAction(() => {
        this.isSyncing = false;
      });
    }
  }

  public async submitHiringInquiry(
    draft: Omit<HiringInquiryRequest, 'source_utm'>,
  ): Promise<InquiryReceipt> {
    const payload: HiringInquiryRequest = {
      ...draft,
      source_utm: {
        ref: this.telemetry.referralToken,
        source_type: this.telemetry.isOrganicReferral ? 'organic' : 'referral',
      },
    };

    const result = await this.api.submitInquiry(this.routing.target, payload);
    runInAction(() => {
      this.routing.recordTelemetry(result.telemetry);
      this.lastInquiryReceipt = result.payload;
      this.telemetry.track('inquiry_submit', {
        stored_on: result.payload.stored_on,
        has_referral: Boolean(this.telemetry.referralToken),
      });
    });

    return result.payload;
  }

  public dispose(): void {
    this.routing.dispose();
  }
}

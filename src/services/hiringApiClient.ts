import { FALLBACK_HIRING_POSTS, FALLBACK_HIRING_PROJECTS } from '@/data/fallbackSnapshot';
import type {
  ApiCallResult,
  BackendTargetPreference,
  CacheStatus,
  ContentLocale,
  EdgeContentEnvelope,
  HiringInquiryRequest,
  HiringPostDTO,
  HiringProjectDTO,
  InquiryReceipt,
  RoutingTelemetrySnapshot,
  TargetPool,
} from '@/types/api';

import { APP_ENV } from '@/config/env';

export interface HiringApiConfig {
  readonly mode: 'mock' | 'live';
  readonly baseUrl: string;
}

const DEFAULT_CONFIG: HiringApiConfig = {
  mode: APP_ENV.apiMode,
  baseUrl: APP_ENV.apiBaseUrl,
};

interface EdgeRawContentItem {
  readonly slug: string;
  readonly title: string;
  readonly summary?: string;
  readonly body_markdown?: string;
  readonly metrics?: readonly { readonly label: string; readonly value: string }[];
  readonly tags?: readonly string[];
  readonly published_at?: string;
  readonly updated_at?: string;
  readonly role_focus?: string;
  readonly tech_stack?: readonly string[];
  readonly architecture_notes?: string;
  readonly architecture_diagram_url?: string | null;
  readonly links?: HiringProjectDTO['links'];
  readonly interactive_lab_id?: string | null;
  readonly excerpt?: string;
  readonly body_html?: string;
  readonly author?: HiringPostDTO['author'];
  readonly reading_time_minutes?: number;
}

const FALLBACK_PROJECTS_BY_SLUG = new Map(
  FALLBACK_HIRING_PROJECTS.map((item) => [item.slug, item] as const),
);

const FALLBACK_POSTS_BY_SLUG = new Map(
  FALLBACK_HIRING_POSTS.map((item) => [item.slug, item] as const),
);

const DEFAULT_POST_AUTHOR = {
  name: APP_ENV.authorName,
  github_url: APP_ENV.authorGithubUrl,
  linkedin_url: APP_ENV.authorLinkedinUrl,
} as unknown as HiringPostDTO['author'];

function normalizeProjectItem(raw: EdgeRawContentItem): HiringProjectDTO {
  const base = FALLBACK_PROJECTS_BY_SLUG.get(raw.slug);
  return {
    slug: raw.slug,
    title: raw.title,
    summary: raw.summary ?? base?.summary ?? '',
    role_focus: raw.role_focus ?? base?.role_focus ?? APP_ENV.defaultRoleFocus,
    tech_stack: raw.tech_stack ?? raw.tags ?? base?.tech_stack ?? [],
    metrics: Array.isArray(raw.metrics) && raw.metrics.length > 0 ? raw.metrics : (base?.metrics ?? []),
    architecture_notes: raw.architecture_notes ?? raw.body_markdown ?? base?.architecture_notes ?? '',
    architecture_diagram_url: raw.architecture_diagram_url ?? base?.architecture_diagram_url ?? null,
    links: raw.links ?? base?.links ?? {
      github_repo: APP_ENV.authorGithubUrl,
      live_demo: null,
      stack_notes_path: APP_ENV.defaultDocsPath,
    },
    interactive_lab_id:
      raw.interactive_lab_id !== undefined ? raw.interactive_lab_id : (base?.interactive_lab_id ?? null),
    updated_at: raw.updated_at ?? base?.updated_at ?? new Date().toISOString(),
  };
}

function normalizePostItem(raw: EdgeRawContentItem): HiringPostDTO {
  const base = FALLBACK_POSTS_BY_SLUG.get(raw.slug);
  const bodyMarkdown = raw.body_markdown ?? '';
  const fallbackHtml = bodyMarkdown
    ? bodyMarkdown
        .split(/\n{2,}/)
        .map((paragraph) => `<p>${paragraph.trim()}</p>`)
        .join('')
    : '';

  return {
    slug: raw.slug,
    title: raw.title,
    excerpt: raw.excerpt ?? raw.summary ?? base?.excerpt ?? '',
    body_html: raw.body_html ?? base?.body_html ?? fallbackHtml,
    author: raw.author ?? base?.author ?? DEFAULT_POST_AUTHOR,
    tags: raw.tags ?? base?.tags ?? [],
    reading_time_minutes:
      raw.reading_time_minutes ??
      base?.reading_time_minutes ??
      Math.max(3, Math.ceil(bodyMarkdown.split(/\s+/).filter(Boolean).length / 180)),
    published_at: raw.published_at ?? raw.updated_at ?? base?.published_at ?? new Date().toISOString(),
  };
}

function parseTargetPool(raw: string | null): TargetPool {
  if (raw === 'local_pool' || raw === 'cloud_pool') {
    return raw;
  }
  return 'cloud_pool';
}

function parseCacheStatus(raw: string | null): CacheStatus {
  if (raw === 'HIT' || raw === 'MISS' || raw === 'BYPASS' || raw === 'MOCK') {
    return raw;
  }
  return 'MISS';
}

function simulateMockRouting(
  target: BackendTargetPreference,
  startedAt: number,
): RoutingTelemetrySnapshot {
  const jitter = Math.round(Math.random() * 6);
  if (target === 'cloud') {
    return {
      requestedTarget: target,
      servedByPool: 'cloud_pool',
      routingReason: 'explicit_cloud_override',
      fallbackTriggered: false,
      cacheStatus: 'MOCK',
      latencyMs: 34 + jitter,
      timestamp: Date.now(),
      mode: 'mock',
    };
  }

  if (target === 'local') {
    return {
      requestedTarget: target,
      servedByPool: 'local_pool',
      routingReason: 'explicit_local_ai_server',
      fallbackTriggered: false,
      cacheStatus: 'MOCK',
      latencyMs: 12 + jitter,
      timestamp: Date.now(),
      mode: 'mock',
    };
  }

  const latencyMs = Math.max(11, Math.round(performance.now() - startedAt) + 11 + jitter);
  return {
    requestedTarget: 'auto',
    servedByPool: 'local_pool',
    routingReason: 'auto_local_healthy_under_quota',
    fallbackTriggered: false,
    cacheStatus: 'MOCK',
    latencyMs,
    timestamp: Date.now(),
    mode: 'mock',
  };
}

export class HiringApiClient {
  private readonly config: HiringApiConfig;

  public constructor(config: Partial<HiringApiConfig> = {}) {
    this.config = {
      mode: config.mode ?? DEFAULT_CONFIG.mode,
      baseUrl: (config.baseUrl ?? DEFAULT_CONFIG.baseUrl).replace(/\/+$/, ''),
    };
  }

  public get mode(): 'mock' | 'live' {
    return this.config.mode;
  }

  public async fetchProjects(
    target: BackendTargetPreference,
    locale: ContentLocale = 'en',
  ): Promise<ApiCallResult<readonly HiringProjectDTO[]>> {
    const startedAt = performance.now();

    if (this.config.mode === 'mock') {
      await new Promise((resolve) => setTimeout(resolve, 45));
      return {
        payload: FALLBACK_HIRING_PROJECTS,
        telemetry: simulateMockRouting(target, startedAt),
      };
    }

    const url = `${this.config.baseUrl}/api/v1/public/hiring/content?type=project&locale=${encodeURIComponent(locale)}`;
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'X-Backend-Target': target,
        },
      });

      const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const body = (await response.json()) as EdgeContentEnvelope<EdgeRawContentItem>;
      const items =
        Array.isArray(body.data) && body.data.length > 0
          ? body.data.map(normalizeProjectItem)
          : FALLBACK_HIRING_PROJECTS;

      return {
        payload: items,
        telemetry: {
          requestedTarget: target,
          servedByPool: parseTargetPool(response.headers.get('X-Target-Pool')),
          routingReason: response.headers.get('X-Routing-Reason') ?? 'edge_gateway_ok',
          fallbackTriggered: response.headers.get('X-Routing-Fallback') === 'true',
          cacheStatus: parseCacheStatus(response.headers.get('X-Cache')),
          latencyMs,
          timestamp: Date.now(),
          mode: 'live',
        },
      };
    } catch {
      const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));
      return {
        payload: FALLBACK_HIRING_PROJECTS,
        telemetry: {
          requestedTarget: target,
          servedByPool: 'static_fallback',
          routingReason: 'upstream_unreachable_static_snapshot',
          fallbackTriggered: true,
          cacheStatus: 'BYPASS',
          latencyMs,
          timestamp: Date.now(),
          mode: 'live',
        },
      };
    }
  }

  public async fetchPosts(
    target: BackendTargetPreference,
    locale: ContentLocale = 'en',
  ): Promise<ApiCallResult<readonly HiringPostDTO[]>> {
    const startedAt = performance.now();

    if (this.config.mode === 'mock') {
      await new Promise((resolve) => setTimeout(resolve, 35));
      return {
        payload: FALLBACK_HIRING_POSTS,
        telemetry: simulateMockRouting(target, startedAt),
      };
    }

    const url = `${this.config.baseUrl}/api/v1/public/hiring/content?type=post&locale=${encodeURIComponent(locale)}`;
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'X-Backend-Target': target,
        },
      });

      const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const body = (await response.json()) as EdgeContentEnvelope<EdgeRawContentItem>;
      const items =
        Array.isArray(body.data) && body.data.length > 0
          ? body.data.map(normalizePostItem)
          : FALLBACK_HIRING_POSTS;

      return {
        payload: items,
        telemetry: {
          requestedTarget: target,
          servedByPool: parseTargetPool(response.headers.get('X-Target-Pool')),
          routingReason: response.headers.get('X-Routing-Reason') ?? 'edge_gateway_ok',
          fallbackTriggered: response.headers.get('X-Routing-Fallback') === 'true',
          cacheStatus: parseCacheStatus(response.headers.get('X-Cache')),
          latencyMs,
          timestamp: Date.now(),
          mode: 'live',
        },
      };
    } catch {
      const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));
      return {
        payload: FALLBACK_HIRING_POSTS,
        telemetry: {
          requestedTarget: target,
          servedByPool: 'static_fallback',
          routingReason: 'upstream_unreachable_static_snapshot',
          fallbackTriggered: true,
          cacheStatus: 'BYPASS',
          latencyMs,
          timestamp: Date.now(),
          mode: 'live',
        },
      };
    }
  }

  public async submitInquiry(
    target: BackendTargetPreference,
    inquiry: HiringInquiryRequest,
  ): Promise<ApiCallResult<InquiryReceipt>> {
    const startedAt = performance.now();

    if (this.config.mode === 'mock') {
      await new Promise((resolve) => setTimeout(resolve, 80));
      const telemetry = simulateMockRouting(target, startedAt);
      return {
        payload: {
          inquiry_id: crypto.randomUUID(),
          status: 'new',
          tenant: 'hiring',
          stored_on: telemetry.servedByPool === 'local_pool' ? 'local' : 'cloud',
          queued_for_sync: telemetry.servedByPool === 'cloud_pool',
          received_at: new Date().toISOString(),
        },
        telemetry,
      };
    }

    const url = `${this.config.baseUrl}/api/v1/public/hiring/inquiries`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Backend-Target': target,
      },
      body: JSON.stringify(inquiry),
    });

    const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));
    if (!response.ok) {
      let detail = `Inquiry submission failed (HTTP ${response.status})`;
      try {
        const errBody = (await response.json()) as { error?: string };
        if (errBody.error) {
          detail = errBody.error;
        }
      } catch {
        // Ignore non-JSON error bodies
      }
      throw new Error(detail);
    }

    const servedByPool = parseTargetPool(response.headers.get('X-Target-Pool'));
    const created = (await response.json()) as {
      id: string;
      status?: string;
      created_at?: string;
      received_at?: string;
    };
    return {
      payload: {
        inquiry_id: String(created.id),
        status: created.status ?? 'new',
        tenant: 'hiring',
        stored_on: servedByPool === 'local_pool' ? 'local' : 'cloud',
        queued_for_sync: servedByPool === 'cloud_pool',
        received_at: created.created_at ?? created.received_at ?? new Date().toISOString(),
      },
      telemetry: {
        requestedTarget: target,
        servedByPool,
        routingReason: response.headers.get('X-Routing-Reason') ?? 'inquiry_accepted',
        fallbackTriggered: response.headers.get('X-Routing-Fallback') === 'true',
        cacheStatus: 'BYPASS',
        latencyMs,
        timestamp: Date.now(),
        mode: 'live',
      },
    };
  }
}

export const hiringApiClient = new HiringApiClient();

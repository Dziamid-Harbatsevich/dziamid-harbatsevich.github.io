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

export interface HiringApiConfig {
  readonly mode: 'mock' | 'live';
  readonly baseUrl: string;
}

const DEFAULT_CONFIG: HiringApiConfig = {
  mode: import.meta.env.VITE_API_MODE === 'live' ? 'live' : 'mock',
  baseUrl: (import.meta.env.VITE_API_BASE_URL?.trim() || 'http://localhost:8080').replace(/\/+$/, ''),
};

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

      const body = (await response.json()) as EdgeContentEnvelope<HiringProjectDTO>;
      const items = Array.isArray(body.data) && body.data.length > 0 ? body.data : FALLBACK_HIRING_PROJECTS;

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

      const body = (await response.json()) as EdgeContentEnvelope<HiringPostDTO>;
      const items = Array.isArray(body.data) && body.data.length > 0 ? body.data : FALLBACK_HIRING_POSTS;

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

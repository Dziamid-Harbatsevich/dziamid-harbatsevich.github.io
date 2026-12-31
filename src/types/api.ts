export type BackendTargetPreference = 'auto' | 'cloud' | 'local';
export type TargetPool = 'cloud_pool' | 'local_pool' | 'static_fallback';
export type CacheStatus = 'HIT' | 'MISS' | 'BYPASS' | 'MOCK';
export type ContentLocale = 'en' | 'ru';
export type WorkMode = 'remote' | 'hybrid' | 'relocation';

export interface RoutingTelemetrySnapshot {
  readonly requestedTarget: BackendTargetPreference;
  readonly servedByPool: TargetPool;
  readonly routingReason: string;
  readonly fallbackTriggered: boolean;
  readonly cacheStatus: CacheStatus;
  readonly latencyMs: number;
  readonly timestamp: number;
  readonly mode: 'mock' | 'live';
}

export interface ProjectMetric {
  readonly label: string;
  readonly value: string;
}

export interface ProjectLinks {
  readonly github_repo: string | null;
  readonly live_demo: string | null;
  readonly stack_notes_path: string | null;
}

export interface HiringProjectDTO {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly role_focus: string;
  readonly tech_stack: readonly string[];
  readonly metrics: readonly ProjectMetric[];
  readonly architecture_notes: string;
  readonly architecture_diagram_url?: string | null;
  readonly links: ProjectLinks;
  readonly interactive_lab_id?: string | null;
  readonly updated_at: string;
}

export interface PostAuthor {
  readonly name: 'Dziamid Harbatsevich';
  readonly github_url: 'https://github.com/Dziamid-Harbatsevich';
  readonly linkedin_url: 'https://linkedin.com/in/dziamid-harbatsevich';
}

export interface HiringPostDTO {
  readonly slug: string;
  readonly title: string;
  readonly excerpt: string;
  readonly body_html: string;
  readonly author: PostAuthor;
  readonly tags: readonly string[];
  readonly reading_time_minutes: number;
  readonly published_at: string;
}

export interface HiringInquiryRequest {
  readonly recruiter_name: string;
  readonly recruiter_email: string;
  readonly company_name: string;
  readonly role_title: string;
  readonly work_mode?: WorkMode;
  readonly compensation_band?: string | null;
  readonly tech_stack?: readonly string[];
  readonly message: string;
  readonly source_utm?: Record<string, string>;
}

export interface InquiryReceipt {
  readonly inquiry_id: string;
  readonly status: string;
  readonly tenant: 'hiring';
  readonly stored_on: 'cloud' | 'local';
  readonly queued_for_sync: boolean;
  readonly received_at: string;
}

export interface EdgeContentEnvelope<T> {
  readonly audience: 'hiring';
  readonly count: number;
  readonly data: readonly T[];
}

export interface ApiCallResult<T> {
  readonly payload: T;
  readonly telemetry: RoutingTelemetrySnapshot;
}

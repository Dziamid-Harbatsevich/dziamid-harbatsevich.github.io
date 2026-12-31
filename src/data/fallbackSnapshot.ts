import type { HiringPostDTO, HiringProjectDTO } from '@/types/api';

export const FALLBACK_HIRING_PROJECTS: readonly HiringProjectDTO[] = [
  {
    slug: 'portfolio-platform',
    title: 'Hybrid Edge-to-HomeLab Distributed Portfolio Platform',
    summary:
      'Dual-peer distributed backend architecture pairing a $0 static edge frontend with a Go 1.27 L7 router, core-edge cache tier, and a quota-shielded home-lab control plane running PHP 8.6 + OpenSwoole + Laravel 13.',
    role_focus: 'Principal Software Engineer & Distributed Systems Architect',
    tech_stack: [
      'Go 1.27.5',
      'PHP 8.6.1',
      'OpenSwoole 26.11',
      'Laravel 13.49',
      'PostgreSQL 19',
      'Valkey 9.2',
      'RabbitMQ 4.4',
      'ClickHouse',
      'React 19',
    ],
    metrics: [
      { label: 'Active Cluster Footprint', value: '1.03 GiB / 8 svc' },
      { label: 'Edge Cache Hit Latency', value: '< 4 ms' },
      { label: 'Cross-Audience Isolation', value: '100% L7 Enforced' },
    ],
    architecture_notes:
      'Implements a One-Way Cross-Traffic Firewall inside edge-router-go via Nginx auth_request, isolating personal hiring traffic from B2B funnels. Uses HMAC-SHA256 signed store-and-forward sync batches over Tailscale with an automated cellular quota shield that gracefully degrades local routing to cloud fallback without dropping writes.',
    links: {
      github_repo: 'https://github.com/Dziamid-Harbatsevich/dziamid-harbatsevich.github.io',
      live_demo: 'https://dziamid-harbatsevich.github.io/',
      stack_notes_path: '/docs/architecture/blueprints/',
    },
    interactive_lab_id: 'edge-router-telemetry',
    updated_at: '2026-12-27T09:00:00Z',
  },
  {
    slug: 'webhook-inspector-replay-engine',
    title: 'Idempotent Webhook Inspector & Exponential-Backoff Replay Engine',
    summary:
      'High-throughput event ingestion and dead-letter recovery pipeline featuring constant-time HMAC-SHA256 signature verification, Valkey idempotency locks, RabbitMQ retry topologies, and granular HTTP attempt telemetry.',
    role_focus: 'Staff Backend & API Infrastructure Engineer',
    tech_stack: [
      'Go 1.27.5',
      'PHP 8.6.1',
      'RabbitMQ 4.4',
      'Valkey 9.2',
      'PostgreSQL 19',
      'ClickHouse',
      'OpenAPI 3.1',
      'TypeScript',
    ],
    metrics: [
      { label: 'Duplicate Delivery Protection', value: '0% Replay Drift' },
      { label: 'Signature Verification', value: 'Constant-Time HMAC' },
      { label: 'Telemetry Resolution', value: 'Per-Hop Sub-ms' },
    ],
    architecture_notes:
      'Decouples ingress acknowledgement (202 Accepted in < 6 ms) from downstream delivery via RabbitMQ dead-letter exchanges with jittered exponential backoff. Stores immutable request/response headers, status transitions, and latency histograms in ClickHouse while exposing one-click single and bulk replay controls.',
    links: {
      github_repo: 'https://github.com/Dziamid-Harbatsevich/portfolio-platform',
      live_demo: null,
      stack_notes_path: '/docs/architecture/system-design/',
    },
    interactive_lab_id: 'webhook-replay-sandbox',
    updated_at: '2026-12-24T14:30:00Z',
  },
  {
    slug: 'digital-rain-engine-suite',
    title: 'Zero-Dependency High-DPI Canvas Engine & Manifest V3 Extension',
    summary:
      'Published npm package (digital-rain-canvas) and Manifest V3 browser extension engineered for sub-5ms cold boot, stateful glyph fading, pointer physics, and deterministic GPU memory budgets.',
    role_focus: 'Principal Full-Stack & Frontend Performance Engineer',
    tech_stack: [
      'TypeScript 7',
      'HTML5 Canvas 2D',
      'Web Animations / rAF',
      'Manifest V3 CSP',
      'Vite 8',
      'Vitest',
    ],
    metrics: [
      { label: 'Extension Cold Boot', value: '< 5 ms' },
      { label: 'Runtime Dependencies', value: '0 (Zero-Dep)' },
      { label: 'Standby GPU Draw Calls', value: '0 FPS Idle' },
    ],
    architecture_notes:
      'Eliminates GC pauses in 60–120Hz render loops using pre-allocated typed arrays and offscreen glyph atlases. Supports real-time telemetry modulation and automatic Page Visibility standby throttling so ambient visualizations never starve foreground application threads.',
    links: {
      github_repo: 'https://github.com/Dziamid-Harbatsevich/digital-rain-extension',
      live_demo: 'https://dziamid-harbatsevich.github.io/digital-rain-canvas',
      stack_notes_path: '/docs/frontend/',
    },
    interactive_lab_id: 'canvas-telemetry-engine',
    updated_at: '2026-12-20T18:15:00Z',
  },
];

export const FALLBACK_HIRING_POSTS: readonly HiringPostDTO[] = [
  {
    slug: 'open-swoole-vs-roadrunner-state-hygiene',
    title: 'Stateful PHP Workers in Production: OpenSwoole vs. RoadRunner Memory & Reset Hygiene',
    excerpt:
      'Architectural trade-offs when keeping Laravel 13 resident in memory across thousands of requests: worker pool isolation, coroutine leaks, static state resets, and Prometheus scraping.',
    body_html:
      '<p>Long-running PHP application servers eliminate per-request framework bootstrap overhead, cutting p95 latency by 60–75%, but shift responsibility for memory hygiene and request-scoped isolation onto application architecture.</p>',
    author: {
      name: 'Dziamid Harbatsevich',
      github_url: 'https://github.com/Dziamid-Harbatsevich',
      linkedin_url: 'https://linkedin.com/in/dziamid-harbatsevich',
    },
    tags: ['PHP 8.6', 'OpenSwoole', 'RoadRunner', 'High-Throughput APIs'],
    reading_time_minutes: 8,
    published_at: '2026-12-26T10:00:00Z',
  },
  {
    slug: 'contract-first-openapi-cross-audience-firewall',
    title: 'Contract-First OpenAPI 3.1 & L7 Cross-Audience Firewalls at the Edge',
    excerpt:
      'How a lightweight Go auth_request decision service enforces strict tenant boundaries, rate-limits abusive bursts, and dynamically shifts traffic between cloud and local nodes.',
    body_html:
      '<p>Separating L7 routing decisions from business logic allows a 64 MiB Go sidecar to inspect audience headers, enforce sliding-window rate limits, and steer traffic across heterogeneous compute pools before upstream workers allocate a single byte.</p>',
    author: {
      name: 'Dziamid Harbatsevich',
      github_url: 'https://github.com/Dziamid-Harbatsevich',
      linkedin_url: 'https://linkedin.com/in/dziamid-harbatsevich',
    },
    tags: ['Go 1.27', 'OpenAPI 3.1', 'Edge Routing', 'Security'],
    reading_time_minutes: 7,
    published_at: '2026-12-22T12:00:00Z',
  },
];

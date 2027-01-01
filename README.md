# Dziamid Harbatsevich — Personal Engineering Portfolio

> **Staff / Principal Software Engineer** | Go, PHP (OpenSwoole / Laravel), TypeScript / React & Distributed Systems

Static edge frontend for [`dziamid-harbatsevich.github.io`](https://dziamid-harbatsevich.github.io), backed by a distributed edge-to-origin API architecture and a bilingual (EN/RU) engineering knowledge base.

---

## Key Features

- **Live Telemetry-Driven Canvas:** Integrates [`digital-rain-canvas`](https://www.npmjs.com/package/digital-rain-canvas) as an interactive ambient backdrop whose speed, color palette, and GPU standby state react in real time to upstream API latency and active backend pool telemetry.
- **Multi-Node Routing Control Plane:** Lets visitors inspect and switch routing targets (`Auto | Cloud | Local`) on the fly via `X-Backend-Target` headers, with persistent preferences and real-time cross-tab synchronization via `BroadcastChannel`.
- **Resilient Hiring Inquiry Funnel:** Direct recruiter contact flow with client-side validation, rate-limited API submission, clear delivery confirmation (`Stored On: cloud | local`), and graceful offline/messenger fallback when the upstream gateway is unreachable.
- **Curated Engineering Case Studies & Stack Notes (`/stack-notes`):** Showcases production architecture metrics, system design deep dives, and indexed EN/RU technical documentation synced from verified trunk builds.
- **Interactive Engineering Labs (Roadmap):**
  - **AI Documentation Assistant (`Cmd+K`):** Semantic Q&A with source citations over `/stack-notes` served via the public API gateway.
  - **Webhook Inspector & Replay Engine:** Interactive timeline UI for inspecting HMAC-signed delivery attempts, diagnosing failures, and replaying idempotent events.
- **Zero-Secret Static Edge Delivery:** Runs purely as a static bundle on GitHub Pages with deterministic offline mock fixtures (`VITE_API_MODE=mock`) and zero exposed backend credentials.

---

## Architecture & Tech Stack

- **UI Runtime:** React 19, TypeScript, Vite, Tailwind CSS, MobX
- **Ambient Telemetry Stage:** Zero-dependency [`digital-rain-canvas`](https://www.npmjs.com/package/digital-rain-canvas) modulated live by upstream routing latency, active backend node role (`cloud` / `local`), and automatic GPU Standby Mode
- **Edge Routing Control Plane:** Interactive `Auto | Cloud | Local` target switcher (`X-Backend-Target` header + `backend_target` persistence), cross-tab state sync via `BroadcastChannel`, and live health telemetry
- **Resilient Fallback & Isolation:** Deterministic offline fixtures when unseeded and automatic direct-contact fallback if the upstream origin is unreachable

---

## Environment Configuration (`.env` Layering)

API and documentation behavior is configured via Vite environment variables (no backend credentials or signing keys are ever exposed to the client):

| Variable | Description |
| :--- | :--- |
| `VITE_API_MODE` | `live` (connects to configured API base URL) or `mock` (deterministic offline fixtures) |
| `VITE_API_BASE_URL` | Upstream API gateway base URL (injected via CI secrets in production; defaults to `http://localhost:8080` locally) |
| `VITE_DEFAULT_BACKEND_TARGET` | Initial routing preference (`auto`, `cloud`, or `local`) |
| `VITE_DEFAULT_DOCS_PATH` | Base path for `/stack-notes` documentation routes |
| `VITE_DEFAULT_DOCS_URL` | Full canonical URL to the deployed `/stack-notes` site (supports future custom domain migration) |

> Copy `.env.example` to `.env.local` (git-ignored) for local overrides.

---

## Local Development & Quality Gates

```bash
# 1. Install dependencies
npm ci

# 2. Start local dev server (uses .env.local)
npm run dev

# 3. Override API mode or target on the fly without editing .env files
VITE_API_MODE=mock npm run dev
VITE_API_MODE=live VITE_API_BASE_URL=<YOUR_GATEWAY_URL> npm run dev

# 4. Run full quality gates (TypeScript, linter, tests, Vite production build)
npm run verify
```

---

## Trunk-Based Release Workflow

- **Trunk (`main`):** All feature and fix branches merge via pull request after passing `.github/workflows/ci.yml` (`npm run verify`).
- **Tag-Gated Deployment:** `.github/workflows/pages-release.yml` injects production environment variables from GitHub Actions Secrets and deploys to GitHub Pages when a version tag (`vX.Y.Z`) is pushed.

---

## Featured Repositories & Ecosystem

### Core Architecture, Systems & Tooling

| Repository | Description | Stack |
| :--- | :--- | :--- |
| **[`dziamid-harbatsevich.github.io`](https://dziamid-harbatsevich.github.io)** | Static edge engineering portfolio & live multi-node routing control plane (`Auto \| Cloud \| Local`) | React 19, TypeScript, MobX, Vite, Tailwind CSS |
| **[`kb-notes` (Stack Notes)](https://github.com/Dziamid-Harbatsevich/`kb-notes)** | Bilingual (EN/RU) Software Architecture, Distributed Systems & Full-Stack reference (`290+` modules, [live site](https://github.io)) | VitePress, MiniSearch, CI Quality Gates |
| **[`mcp-web-search`](https://github.com/Dziamid-Harbatsevich/mcp-web-search)** | Model Context Protocol (MCP) server exposing web search capabilities for autonomous AI agent workflows | Go, MCP, HTTP/JSON-RPC |
| **[`go-ultimate-masterclass-book`](https://github.com/Dziamid-Harbatsevich/go-ultimate-masterclass-book)** | Production Go REST API & MySQL architectural guide covering concurrency, connection pools, Docker & observability | Go, MySQL, Docker, Structured Logging |
| **[`digital-rain-canvas`](https://github.com/Dziamid-Harbatsevich/digital-rain-canvas)** | Zero-dependency high-DPI HTML5 Canvas digital rain engine with stateful glyph fading & GPU standby mode | TypeScript, HTML5 Canvas |
| **[`digital-rain-extension`](https://github.com/Dziamid-Harbatsevich/digital-rain-extension)** | Sub-5ms cold-boot Manifest V3 New Tab browser extension powered by `digital-rain-canvas` | TypeScript, WebExtensions API |
| **[`docker-wp-laravel-nextjs`](https://github.com/Dziamid-Harbatsevich/docker-wp-laravel-nextjs)** | Multi-service local Docker orchestration boilerplate with Nginx reverse proxy routing Next.js, Laravel & WordPress (`backend-api`, `frontend-ui`) | Docker Compose, Nginx, Laravel, Next.js |

### Additional Domain & Systems Work

| Repository | Description | Stack |
| :--- | :--- | :--- |
| **[`trains-schedule`](https://github.com/Dziamid-Harbatsevich/trains-schedule)** | Train timetable lookup and schedule management backend service | PHP |
| **[`clike`](https://github.com/Dziamid-Harbatsevich/clike)** | Developer CLI utility for server administration and automated project backups | PHP CLI |
| **[`ordering`](https://github.com/Dziamid-Harbatsevich/ordering)** | RESTful CRUD API service for order lifecycle management | PHP |
| **[`zend-lab`](https://github.com/Dziamid-Harbatsevich/zend-lab)** | Zend Framework / PHP runtime architecture sandbox and experiments | PHP |
| **[`Blowfish64`](https://github.com/Dziamid-Harbatsevich/Blowfish64)** | Desktop cryptography utility implementing the Blowfish symmetric block cipher | C#, WPF |
| **[`CryptXi`](https://github.com/Dziamid-Harbatsevich/CryptXi)** | Native C++ implementation of the Blowfish block cipher encryption algorithm | C++ |
| **[`Test_API_swagger`](https://github.com/Dziamid-Harbatsevich/Test_API_swagger)** | OpenAPI / Swagger API specification and contract testing sandbox | JavaScript, OpenAPI |
| **[`fin-planner`](https://github.com/Dziamid-Harbatsevich/fin-planner)** | Personal finance planning and budgeting web application | TypeScript |

---

## License

Copyright © 2026–2027 Dziamid Harbatsevich. All Rights Reserved. See [LICENSE](./LICENSE) for details.

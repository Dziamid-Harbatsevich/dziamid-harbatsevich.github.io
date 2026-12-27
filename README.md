# Dziamid Harbatsevich — Personal Engineering Portfolio (`audience=hiring`)

> **Staff / Principal Software Engineer** | Go, PHP (OpenSwoole / Laravel), TypeScript / React & Distributed Systems

Static edge frontend for [`dziamid-harbatsevich.github.io`](https://github.io), backed by the hybrid edge-to-home-lab [`portfolio-platform`](https://github.com) microservices stack.

---

## Architecture & Tech Stack

- **UI Runtime:** React 19.3, TypeScript 7.1, Vite 8.4 (Rolldown), Tailwind CSS 4.3, MobX 7.1
- **Ambient Telemetry Stage:** Zero-dependency [`digital-rain-canvas`](https://github.com) modulated live by upstream L7 routing latency, active node pool, and automatic GPU Standby Mode
- **Edge Routing Control Plane:** Interactive `Auto | Cloud | Local` switcher persisted via `backend_target` cookie, synced across browser tabs via `BroadcastChannel`, and inspecting `X-Target-Pool`, `X-Routing-Reason`, and `X-Cache` headers
- **Cross-Audience Isolation:** Enforces strict `audience=hiring` boundaries with zero B2B commercial pricing or sales funnels, plus privacy-respecting `?ref=<token>` referral attribution

---

## Local Development & One-Step Live Cutover

```bash
# 1. Install dependencies
npm install

# 2. Run in deterministic mock mode (default, zero backend required)
npm run dev

# 3. Run full quality gates (TypeScript 7, Oxlint, Vitest, Vite production build)
npm run verify
```

### Connecting to Live Phase 1 Backend (`portfolio-platform`)
Flip `VITE_API_MODE=live` and point `VITE_API_BASE_URL` at your WSL2 gateway (`http://localhost:8080`) or production Cloudflare edge (`https://dziamid-harbatsevich.dev`):

```bash
VITE_API_MODE=live VITE_API_BASE_URL=http://localhost:8080 npm run dev
```

---

## Trunk-Based Release Workflow

- **Trunk (`main`):** All feature and fix branches merge via pull request after passing `.github/workflows/ci.yml` (`npm run verify`).
- **Release-Gated Deployment:** `.github/workflows/pages-release.yml` deploys to GitHub Pages **only** when a GitHub Release (`vX.Y.Z`) is published, protecting the live public presence until each milestone release is verified.

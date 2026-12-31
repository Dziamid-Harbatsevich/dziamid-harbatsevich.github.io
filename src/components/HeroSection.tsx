import { APP_ENV } from '@/config/env';
import { observer } from 'mobx-react-lite';
import { usePortfolioStore } from '@/stores/StoreContext';

export const HeroSection = observer(function HeroSection() {
  const store = usePortfolioStore();
  const { routing } = store;
  const latest = routing.latestTelemetry;

  return (
    <section id="top" className="relative mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 lg:pt-20">
      <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>Open to Staff &amp; Principal Engineering Roles · Remote / Global</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
            Architecting{' '}
            <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300 bg-clip-text text-transparent">
              High-Throughput APIs
            </span>{' '}
            &amp; Resilient Distributed Systems
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            15+ years designing fault-tolerant backend platforms, stateful worker runtimes, and
            contract-first microservices across{' '}
            <strong className="font-semibold text-white">Go</strong>,{' '}
            <strong className="font-semibold text-white">PHP (OpenSwoole / Laravel)</strong>, and{' '}
            <strong className="font-semibold text-white">TypeScript / React</strong>.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={store.openInquiryModal}
              className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              Start a Technical Conversation
            </button>

            <a
              href="#architecture"
              className="rounded-xl border border-slate-700/90 bg-slate-900/70 px-5 py-3 text-sm font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800/80 hover:text-white"
            >
              Inspect System Architecture
            </a>

            <a
              href={APP_ENV.authorGithubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 font-mono text-xs text-slate-400 transition hover:text-emerald-300"
            >
              <span>{APP_ENV.githubDisplay}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>

          <dl className="mt-9 grid grid-cols-2 gap-3 border-t border-slate-800/80 pt-6 sm:grid-cols-4">
            <div>
              <dt className="font-mono text-[11px] text-slate-400">Experience</dt>
              <dd className="mt-0.5 text-sm font-semibold text-white">{APP_ENV.experienceYears}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] text-slate-400">Core Stack</dt>
              <dd className="mt-0.5 text-sm font-semibold text-emerald-300">Go · PHP · TS</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] text-slate-400">Education</dt>
              <dd className="mt-0.5 text-sm font-semibold text-white">{APP_ENV.educationBadge}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] text-slate-400">Open Source</dt>
              <dd className="mt-0.5 text-sm font-semibold text-cyan-300">{APP_ENV.publicReposBadge}</dd>
            </div>
          </dl>
        </div>

        <aside
          id="telemetry"
          aria-label="Live Edge Router Telemetry Trace"
          className="glass-panel rounded-2xl border border-slate-800/90 p-5 shadow-2xl shadow-slate-950/80"
        >
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
              <span className="ml-1.5 font-mono text-xs font-medium text-slate-300">
                edge-router-go :: /decide trace
              </span>
            </div>
            <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-emerald-300">
              {latest?.mode === 'live' ? 'LIVE EDGE' : 'MOCK SANDBOX'}
            </span>
          </div>

          <dl className="mt-4 space-y-2.5 font-mono text-xs">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-400">X-Audience-Scope</dt>
              <dd className="text-emerald-300">hiring (firewall: isolated)</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-400">X-Backend-Target</dt>
              <dd className="text-slate-100">{routing.target}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-400">X-Target-Pool</dt>
              <dd className="text-cyan-300">{latest?.servedByPool ?? 'probing…'}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-400">X-Routing-Reason</dt>
              <dd className="truncate text-slate-200">{latest?.routingReason ?? 'initializing'}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-400">X-Cache / RTT</dt>
              <dd className="text-emerald-300">
                {latest ? `${latest.cacheStatus} · ${latest.latencyMs} ms` : '—'}
              </dd>
            </div>
          </dl>

          <p className="mt-4 border-t border-slate-800/80 pt-3 text-[11px] leading-relaxed text-slate-400">
            Toggle <strong className="text-slate-200">Auto | Cloud | Local</strong> in the header to
            observe live L7 pool steering between the 24/7 cloud anchor and the home-lab{' '}
            <code className="text-emerald-300">ai-server</code> cluster.
          </p>
        </aside>
      </div>
    </section>
  );
});

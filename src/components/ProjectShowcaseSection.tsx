import { observer } from 'mobx-react-lite';
import { usePortfolioStore } from '@/stores/StoreContext';

export const ProjectShowcaseSection = observer(function ProjectShowcaseSection() {
  const store = usePortfolioStore();

  return (
    <section
      id="architecture"
      aria-labelledby="architecture-heading"
      className="relative mx-auto max-w-6xl border-t border-slate-800/80 px-4 py-16 sm:px-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-emerald-400">
            Production Systems &amp; Architecture
          </p>
          <h2 id="architecture-heading" className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Selected Engineering Case Studies
          </h2>
        </div>
        <p className="max-w-md text-xs leading-relaxed text-slate-400">
          Served via <code className="text-slate-300">GET /api/v1/public/hiring/content</code> with
          L7 cross-audience isolation and automatic static edge snapshot resilience.
        </p>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {store.projects.map((project) => (
          <article
            key={project.slug}
            className="glass-panel group flex flex-col justify-between rounded-2xl border border-slate-800/90 p-6 transition hover:border-emerald-500/40"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-medium text-emerald-300">
                  {project.role_focus}
                </span>
                {project.interactive_lab_id && (
                  <span className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] text-cyan-300">
                    Telemetry Lab
                  </span>
                )}
              </div>

              <h3 className="mt-3 text-lg font-semibold leading-snug text-white group-hover:text-emerald-200">
                {project.title}
              </h3>

              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                {project.summary}
              </p>

              <dl className="mt-5 grid grid-cols-1 gap-2 rounded-xl border border-slate-800/80 bg-slate-900/60 p-3">
                {project.metrics.map((metric) => (
                  <div key={metric.label} className="flex items-center justify-between gap-2 text-xs">
                    <dt className="text-slate-400">{metric.label}</dt>
                    <dd className="font-mono font-semibold text-emerald-300">{metric.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {project.tech_stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-slate-800 bg-slate-900/90 px-2 py-0.5 font-mono text-[11px] text-slate-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
              <button
                type="button"
                onClick={() => store.openProject(project.slug)}
                className="font-mono text-xs font-semibold text-emerald-300 transition hover:text-emerald-200"
              >
                Read Architecture Notes →
              </button>

              {project.links.github_repo && (
                <a
                  href={project.links.github_repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-xs text-slate-400 transition hover:text-white"
                >
                  Source ↗
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
});

import { observer } from 'mobx-react-lite';
import { useEffect, useRef } from 'react';
import { usePortfolioStore } from '@/stores/StoreContext';

export const CaseStudyModal = observer(function CaseStudyModal() {
  const store = usePortfolioStore();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const project = store.activeProject;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (project && !dialog.open) {
      dialog.showModal();
    } else if (!project && dialog.open) {
      dialog.close();
    }
  }, [project]);

  return (
    <dialog
      ref={dialogRef}
      onClose={store.closeProject}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          store.closeProject();
        }
      }}
      aria-labelledby="case-study-dialog-title"
      className="m-auto w-full max-w-2xl rounded-2xl border border-slate-700/90 bg-slate-950 p-0 text-slate-100 shadow-2xl backdrop:bg-slate-950/80 backdrop:backdrop-blur-sm"
    >
      {project && (
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <p className="font-mono text-xs text-emerald-400">{project.role_focus}</p>
              <h2 id="case-study-dialog-title" className="mt-1 text-xl font-bold text-white sm:text-2xl">
                {project.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={store.closeProject}
              aria-label="Close architecture notes"
              className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-300 transition hover:border-slate-700 hover:text-white"
            >
              Esc ✕
            </button>
          </div>

          <div className="mt-5 space-y-5">
            <div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-slate-400">
                System Summary
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-200">{project.summary}</p>
            </div>

            <div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-emerald-400">
                Architecture Trade-Offs &amp; Internals
              </h3>
              <p className="mt-1.5 rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-sm leading-relaxed text-slate-200">
                {project.architecture_notes}
              </p>
            </div>

            <div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-slate-400">
                Quantified Benchmarks
              </h3>
              <dl className="mt-2 grid gap-2.5 sm:grid-cols-3">
                {project.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-xl border border-slate-800 bg-slate-900/60 p-3"
                  >
                    <dt className="text-[11px] text-slate-400">{metric.label}</dt>
                    <dd className="mt-1 font-mono text-sm font-bold text-emerald-300">
                      {metric.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-slate-400">
                Stack &amp; Runtime Components
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {project.tech_stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
            <div className="flex flex-wrap items-center gap-3">
              {project.links.github_repo && (
                <a
                  href={project.links.github_repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 font-mono text-xs font-medium text-slate-200 transition hover:border-emerald-500/40 hover:text-emerald-300"
                >
                  Inspect GitHub Repo ↗
                </a>
              )}
              {project.links.live_demo && (
                <a
                  href={project.links.live_demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 font-mono text-xs font-medium text-slate-200 transition hover:border-cyan-500/40 hover:text-cyan-300"
                >
                  Live Deployment ↗
                </a>
              )}
            </div>

            <button
              type="button"
              onClick={store.closeProject}
              className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
});

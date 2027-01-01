import { APP_ENV } from '@/config/env';

const COPYRIGHT_START_YEAR = 2026;

function getCopyrightYears(startYear: number): string {
  const currentYear = new Date().getFullYear();
  return currentYear > startYear ? `${startYear}–${currentYear}` : `${startYear}`;
}

export function FooterBar() {
  const copyrightYears = getCopyrightYears(COPYRIGHT_START_YEAR);

  return (
    <footer className="relative z-10 border-t border-slate-800/80 bg-slate-950/90">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="font-medium text-slate-200">
            © {copyrightYears} {APP_ENV.authorName} · {APP_ENV.defaultRoleFocus}
          </p>
          <p className="mt-1 font-mono text-[11px] text-slate-500">
            Zero third-party ad trackers · Strict audience=hiring edge isolation
          </p>
        </div>

        <nav aria-label="Navigation and External Profiles" className="flex flex-wrap items-center gap-4 font-mono">
          <a
            href={APP_ENV.defaultDocsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-emerald-300"
          >
            stack-notes
          </a>
          <a
            href={APP_ENV.authorGithubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-emerald-300"
          >
            GitHub
          </a>
          <a
            href={APP_ENV.authorLinkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-emerald-300"
          >
            LinkedIn
          </a>
          <a
            href={`${APP_ENV.authorGithubUrl}/digital-rain-canvas`}
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-emerald-300"
          >
            digital-rain-canvas
          </a>
        </nav>
      </div>
    </footer>
  );
}

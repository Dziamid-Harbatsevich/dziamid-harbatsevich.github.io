import { observer } from 'mobx-react-lite';
import { useEffect, useRef } from 'react';
import { BackendSwitcherPill } from '@/components/BackendSwitcherPill';
import { BrandMark } from '@/components/BrandMark';
import { usePortfolioStore } from '@/stores/StoreContext';
import { APP_ENV } from '@/config/env'

export const HeaderNav = observer(function HeaderNav() {
  const store = usePortfolioStore();
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = headerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const syncOffset = () => {
      document.documentElement.style.setProperty('--header-offset', `${Math.ceil(el.getBoundingClientRect().height)}px`);
    };
    syncOffset();
    const observer = new ResizeObserver(syncOffset);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const { telemetry } = store;

  return (
    <header ref={headerRef} className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center justify-between gap-4">
          <a
            href="#top"
            className="group flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <BrandMark />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tracking-tight text-white">
                  {APP_ENV.authorName}
                </span>
                {!telemetry.isOrganicReferral && (
                  <span
                    title="Active hiring referral session token"
                    className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300"
                  >
                    ref:{telemetry.referralToken}
                  </span>
                )}
              </div>
              <p className="font-mono text-[11px] text-slate-400">
                {APP_ENV.defaultRoleFocus}
              </p>
            </div>
          </a>

          <nav aria-label="Primary Sections" className="hidden items-center gap-5 text-xs font-medium text-slate-300 md:flex">
            <a href="#architecture" className="transition hover:text-emerald-300">
              Systems &amp; Case Studies
            </a>
            <a href="#writing" className="transition hover:text-emerald-300">
              Engineering Notes
            </a>
            <a href="#telemetry" className="transition hover:text-emerald-300">
              Edge Telemetry
            </a>
          </nav>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 lg:justify-end">
          <BackendSwitcherPill />
          <button
            type="button"
            onClick={store.openInquiryModal}
            className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-sm shadow-emerald-500/20 transition hover:bg-emerald-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
          >
            Direct Inquiry
          </button>
        </div>
      </div>
    </header>
  );
});

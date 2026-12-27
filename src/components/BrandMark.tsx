import { observer } from 'mobx-react-lite';
import { usePortfolioStore } from '@/stores/StoreContext';

export const BrandMark = observer(function BrandMark() {
  const { routing } = usePortfolioStore();
  const pool = routing.latestTelemetry?.servedByPool ?? 'local_pool';
  const isLocal = pool === 'local_pool';
  const isCloud = pool === 'cloud_pool';
  const isFallback = pool === 'static_fallback';

  return (
    <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700/90 bg-slate-900/90 shadow-inner transition group-hover:border-emerald-400/60">
      <svg
        viewBox="0 0 64 64"
        width="32"
        height="32"
        aria-hidden="true"
        className="overflow-visible"
      >
        <defs>
          <linearGradient id="nav-edge-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
        </defs>

        {/* Top branch -> Local ai-server pool */}
        <path
          d="M16 32 H26 L36 19 H49"
          fill="none"
          stroke={isLocal ? '#34d399' : isFallback ? '#fbbf24' : '#334155'}
          strokeWidth={isLocal ? '3.2' : '2.4'}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-colors duration-300"
        />

        {/* Bottom branch -> 24/7 Cloud pool */}
        <path
          d="M26 32 L36 45 H49"
          fill="none"
          stroke={isCloud ? '#22d3ee' : isFallback ? '#fbbf24' : '#334155'}
          strokeWidth={isCloud ? '3.2' : '2.4'}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-colors duration-300"
        />

        {/* Ingress L7 router diamond */}
        <polygon
          points="15,24 23,32 15,40 7,32"
          fill="#020617"
          stroke="url(#nav-edge-grad)"
          strokeWidth="2.4"
        />

        {/* Local pool node */}
        <circle
          cx="49"
          cy="19"
          r={isLocal ? '5' : '4'}
          fill={isLocal ? '#10b981' : '#334155'}
          className="transition-all duration-300"
        />

        {/* Cloud pool node */}
        <circle
          cx="49"
          cy="45"
          r={isCloud ? '5' : '4'}
          fill={isCloud ? '#06b6d4' : '#334155'}
          className="transition-all duration-300"
        />
      </svg>
    </span>
  );
});

import { observer } from 'mobx-react-lite';
import { usePortfolioStore } from '@/stores/StoreContext';
import type { BackendTargetPreference } from '@/types/api';

const TARGET_OPTIONS: readonly { readonly value: BackendTargetPreference; readonly label: string }[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'cloud', label: 'Cloud' },
  { value: 'local', label: 'Local' },
];

export const BackendSwitcherPill = observer(function BackendSwitcherPill() {
  const store = usePortfolioStore();
  const { routing, telemetry } = store;
  const latest = routing.latestTelemetry;

  const sparklinePoints = (() => {
    const samples = routing.history;
    if (samples.length < 2) {
      return '';
    }
    const maxLatency = Math.max(60, ...samples.map((s) => s.latencyMs));
    return samples
      .map((sample, index) => {
        const x = (index / (samples.length - 1)) * 56;
        const y = 18 - (sample.latencyMs / maxLatency) * 14;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  })();

  const statusIndicatorClass = (() => {
    if (!latest || store.isSyncing) {
      return 'bg-amber-400 animate-pulse';
    }
    if (latest.fallbackTriggered || latest.servedByPool === 'static_fallback') {
      return 'bg-amber-400';
    }
    if (latest.servedByPool === 'local_pool') {
      return 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]';
    }
    return 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]';
  })();

  return (
    <aside
      aria-label="Edge Routing & Telemetry Control Plane"
      className="glass-panel flex flex-wrap items-center gap-2.5 rounded-2xl border border-slate-800/90 px-3 py-2 text-xs shadow-lg shadow-slate-950/60"
    >
      <div className="flex items-center gap-2 pr-1">
        <span className={`inline-block h-2 w-2 rounded-full ${statusIndicatorClass}`} />
        <span className="font-mono text-[11px] font-medium text-slate-200">
          {routing.statusLabel}
        </span>
      </div>

      {sparklinePoints && (
        <svg
          width="56"
          height="20"
          viewBox="0 0 56 20"
          aria-label={`Latency trend, average ${routing.averageLatencyMs}ms`}
          className="hidden overflow-visible sm:block"
        >
          <polyline
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-emerald-400/80"
            points={sparklinePoints}
          />
        </svg>
      )}

      <div
        role="radiogroup"
        aria-label="Backend Routing Source"
        className="inline-flex rounded-xl border border-slate-800 bg-slate-900/90 p-0.5"
      >
        {TARGET_OPTIONS.map((option) => {
          const active = routing.target === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => routing.setTarget(option.value)}
              className={`rounded-lg px-2.5 py-1 font-mono text-[11px] font-medium transition ${
                active
                  ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => void store.refreshAll()}
        disabled={store.isSyncing}
        title="Probe active backend pool now"
        className="rounded-lg border border-slate-800 bg-slate-900/80 px-2 py-1 font-mono text-[11px] text-slate-300 transition hover:border-slate-700 hover:text-white disabled:opacity-50"
      >
        {store.isSyncing ? 'Probing…' : 'Probe'}
      </button>

      <div className="h-4 w-px bg-slate-800" aria-hidden="true" />

      <button
        type="button"
        onClick={telemetry.toggleStandbyMode}
        aria-pressed={telemetry.standbyMode}
        title="Toggle digital-rain-canvas GPU standby mode"
        className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 font-mono text-[11px] transition ${
          telemetry.standbyMode
            ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
            : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-emerald-500/40 hover:text-emerald-300'
        }`}
      >
        <span>{telemetry.standbyMode ? 'Rain: Standby' : `Rain: ${telemetry.currentFps} FPS`}</span>
      </button>
    </aside>
  );
});

import { makeAutoObservable } from 'mobx';
import type { BackendTargetPreference, RoutingTelemetrySnapshot } from '@/types/api';

const STORAGE_KEY = 'portfolio_backend_target';
const CHANNEL_NAME = 'portfolio-routing-plane';
const MAX_HISTORY_SAMPLES = 16;

function isValidTarget(value: unknown): value is BackendTargetPreference {
  return value === 'auto' || value === 'cloud' || value === 'local';
}

function readInitialTarget(): BackendTargetPreference {
  const envDefault = import.meta.env.VITE_DEFAULT_BACKEND_TARGET;
  if (typeof window === 'undefined') {
    return isValidTarget(envDefault) ? envDefault : 'auto';
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isValidTarget(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted browsing contexts
  }

  return isValidTarget(envDefault) ? envDefault : 'auto';
}

function persistTarget(target: BackendTargetPreference): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, target);
  } catch {
    // Ignore storage quota / privacy errors
  }

  document.cookie = `backend_target=${target}; Path=/; Max-Age=2592000; SameSite=Lax`;
}

export class BackendRoutingStore {
  public target: BackendTargetPreference = readInitialTarget();
  public latestTelemetry: RoutingTelemetrySnapshot | null = null;
  public readonly history: RoutingTelemetrySnapshot[] = [];
  private readonly channel: BroadcastChannel | null = null;
  private onTargetChangedCallback: ((target: BackendTargetPreference) => void) | null = null;

  public constructor() {
    makeAutoObservable(this, {}, { autoBind: true });

    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      this.channel = new BroadcastChannel(CHANNEL_NAME);
      this.channel.onmessage = (event: MessageEvent<unknown>) => {
        if (isValidTarget(event.data) && event.data !== this.target) {
          this.applyTarget(event.data, false);
        }
      };
    }
  }

  public setOnTargetChanged(callback: ((target: BackendTargetPreference) => void) | null): void {
    this.onTargetChangedCallback = callback;
  }

  public setTarget(nextTarget: BackendTargetPreference): void {
    if (nextTarget === this.target) {
      return;
    }
    this.applyTarget(nextTarget, true);
  }

  private applyTarget(nextTarget: BackendTargetPreference, broadcast: boolean): void {
    this.target = nextTarget;
    persistTarget(nextTarget);

    if (broadcast && this.channel) {
      this.channel.postMessage(nextTarget);
    }

    if (this.onTargetChangedCallback) {
      this.onTargetChangedCallback(nextTarget);
    }
  }

  public recordTelemetry(snapshot: RoutingTelemetrySnapshot): void {
    this.latestTelemetry = snapshot;
    this.history.push(snapshot);
    if (this.history.length > MAX_HISTORY_SAMPLES) {
      this.history.shift();
    }
  }

  public get statusLabel(): string {
    if (!this.latestTelemetry) {
      return 'Initializing edge probe...';
    }

    const { servedByPool, latencyMs, fallbackTriggered, mode } = this.latestTelemetry;
    const prefix = mode === 'mock' ? '[SIM] ' : '';

    if (servedByPool === 'local_pool') {
      return `${prefix}Local ai-server: Online [${latencyMs}ms]`;
    }
    if (servedByPool === 'cloud_pool') {
      return fallbackTriggered
        ? `${prefix}Sleeping / Cloud Fallback [${latencyMs}ms]`
        : `${prefix}Cloud: 24/7 Active [${latencyMs}ms]`;
    }
    return `Static Edge Snapshot [${latencyMs}ms]`;
  }

  public get averageLatencyMs(): number {
    if (this.history.length === 0) {
      return 0;
    }
    const sum = this.history.reduce((acc, item) => acc + item.latencyMs, 0);
    return Math.round(sum / this.history.length);
  }

  public dispose(): void {
    if (this.channel) {
      this.channel.close();
    }
  }
}

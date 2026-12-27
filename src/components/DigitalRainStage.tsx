import {
  type BuiltInThemeName,
  createDigitalRain,
  type DigitalRainEngine,
} from 'digital-rain-canvas';
import { observer } from 'mobx-react-lite';
import { useEffect, useRef } from 'react';
import { usePortfolioStore } from '@/stores/StoreContext';
import type { RainGlyphTheme } from '@/stores/TelemetryStore';

const THEME_MAP: Record<RainGlyphTheme, BuiltInThemeName> = {
  emerald: 'Classic',
  cyan: 'Cyber',
  amber: 'Amber',
};

export const DigitalRainStage = observer(function DigitalRainStage() {
  const { routing, telemetry } = usePortfolioStore();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<DigitalRainEngine | null>(null);

  const isStandby = telemetry.standbyMode;
  const activeTheme = THEME_MAP[telemetry.glyphTheme];
  const latencyMs = routing.latestTelemetry?.latencyMs ?? 18;
  const targetPool = routing.latestTelemetry?.servedByPool ?? 'local_pool';

  // Mount or completely unload simulation engine when Standby Mode toggles
  useEffect(() => {
    if (isStandby || !canvasRef.current) {
      engineRef.current?.destroy();
      engineRef.current = null;
      return;
    }

    const engine = createDigitalRain(canvasRef.current, {
      theme: activeTheme,
      speed: 5.4,
      density: 14,
      transparent: true,
      interactive: true,
      pointerTarget: window,
      pauseOffscreen: true,
      respectReducedMotion: false,
      config: {
        chars: targetPool === 'local_pool' ? 'katakana' : 'hex',
        fadeSpeed: 0.22,
        rippleSpeed: 165,
      },
      onStats: ({ fps }) => {
        telemetry.updateFps(fps);
      },
    });

    engineRef.current = engine;

    const handleVisibility = () => {
      engine.setPaused(document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      engine.destroy();
      engineRef.current = null;
    };
  }, [isStandby, telemetry]);

  // Modulate live engine theme, character pool, and velocity from routing telemetry
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) {
      return;
    }

    engine.setTheme(activeTheme);
    engine.setChars(targetPool === 'local_pool' ? 'katakana' : 'hex');

    // Faster stream speed for low-latency responses, calmer drift for higher latency
    const modulatedSpeed = Math.max(3.2, Math.min(8.4, 7.6 - latencyMs * 0.05));
    engine.setSpeed(Number(modulatedSpeed.toFixed(2)));
    engine.triggerRipple();
  }, [activeTheme, targetPool, latencyMs]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.12),transparent_55%),radial-gradient(circle_at_bottom_right,rgba(6,182,212,0.08),transparent_50%)]" />
      {!isStandby && (
        <canvas
          ref={canvasRef}
          className="block h-full w-full opacity-55 transition-opacity duration-700"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/55 via-slate-950/75 to-slate-950/95" />
    </div>
  );
});

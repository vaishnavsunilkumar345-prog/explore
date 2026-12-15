import { GlassSurface } from './GlassSurface';

interface ObservatoryHeaderProps {
  simDate: string;
  focusLabel: string;
  isPaused: boolean;
  speedMultiplier: number;
  showOrbits: boolean;
  showLabels: boolean;
  showAsteroids: boolean;
  showComets: boolean;
  onTogglePause: () => void;
  onChangeSpeed: (speed: number) => void;
  onToggleOrbits: () => void;
  onToggleLabels: () => void;
  onToggleAsteroids: () => void;
  onToggleComets: () => void;
  onResetView: () => void;
  onNavigateHome: () => void;
}

const SPEED_OPTIONS = [1, 8, 30] as const;

export function ObservatoryHeader({
  simDate,
  focusLabel,
  isPaused,
  speedMultiplier,
  showOrbits,
  showLabels,
  showAsteroids,
  showComets,
  onTogglePause,
  onChangeSpeed,
  onToggleOrbits,
  onToggleLabels,
  onToggleAsteroids,
  onToggleComets,
  onResetView,
  onNavigateHome,
}: ObservatoryHeaderProps) {
  return (
    <header className="absolute top-0 left-0 right-0 z-20 p-gutter-md md:p-page-margin pointer-events-none flex flex-wrap items-center justify-between gap-gutter-md">
      <GlassSurface
        borderRadius={16}
        distortionScale={-180}
        displace={0.5}
        backgroundOpacity={0.14}
        blur={11}
        saturation={1.28}
        redOffset={0}
        greenOffset={10}
        blueOffset={20}
        className="pointer-events-auto flex items-center gap-gutter-md px-gutter-md py-gutter-sm"
      >
        <button
          type="button"
          onClick={onNavigateHome}
          aria-label="Back to Exploration Home"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/[0.07] text-dark-on-surface border border-white/[0.14] hover:bg-white/[0.14] hover:border-dark-primary/60 font-label text-label-sm whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-body-md text-dark-primary" aria-hidden="true">
            arrow_back
          </span>
          <span>Home</span>
        </button>

        <div className="h-7 w-px bg-white/[0.14] shrink-0" aria-hidden="true" />

        <span
          className="material-symbols-outlined text-headline-md text-dark-primary shrink-0"
          aria-hidden="true"
        >
          planet
        </span>
        <div className="flex flex-col">
          <h1 className="font-headline text-title-md text-dark-on-surface whitespace-nowrap">
            Solar System Explorer
          </h1>
          <div className="flex items-center gap-gutter-sm flex-wrap">
            <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums whitespace-nowrap">
              {simDate} · {isPaused ? 'PAUSED' : 'LIVE ORBIT'}
            </span>
            <span className="font-label text-label-sm text-dark-primary whitespace-nowrap">
              {focusLabel}
            </span>
          </div>
        </div>
      </GlassSurface>

      <GlassSurface
        borderRadius={16}
        distortionScale={-180}
        displace={0.5}
        backgroundOpacity={0.14}
        blur={11}
        saturation={1.28}
        redOffset={0}
        greenOffset={10}
        blueOffset={20}
        className="pointer-events-auto flex items-center gap-gutter-xs sm:gap-gutter-sm px-gutter-sm py-gutter-xs overflow-x-auto max-w-full"
      >
        <div
          className="flex items-center gap-gutter-xs pr-gutter-sm border-r border-white/[0.14] shrink-0"
          role="group"
          aria-label="Simulation speed"
        >
          <button
            type="button"
            onClick={onTogglePause}
            aria-label={isPaused ? 'Resume simulation' : 'Pause simulation'}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/[0.07] text-dark-on-surface border border-white/[0.14] hover:bg-white/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt transition-colors duration-state-change ease-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {isPaused ? 'play_arrow' : 'pause'}
            </span>
          </button>

          {SPEED_OPTIONS.map((speed) => {
            const active = speedMultiplier === speed;
            return (
              <button
                key={speed}
                type="button"
                onClick={() => onChangeSpeed(speed)}
                aria-pressed={active}
                className={`px-gutter-sm py-gutter-xs rounded-lg font-mono text-mono-sm whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer ${
                  active
                    ? 'bg-dark-primary text-dark-on-primary shadow-[0_0_16px_rgba(173,198,255,0.35)]'
                    : 'bg-white/[0.06] text-dark-on-surface-variant border border-white/[0.1] hover:text-dark-on-surface hover:bg-white/[0.12]'
                }`}
              >
                {speed}×
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onToggleOrbits}
          aria-pressed={showOrbits}
          className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-lg border font-label text-label-sm whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer ${
            showOrbits
              ? 'bg-cobalt/25 border-cobalt/50 text-accent hover:bg-cobalt/35'
              : 'bg-white/[0.06] border-white/[0.12] text-dark-on-surface-variant hover:bg-white/[0.12]'
          }`}
        >
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            orbit
          </span>
          <span>Orbits</span>
        </button>

        <button
          type="button"
          onClick={onToggleLabels}
          aria-pressed={showLabels}
          className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-lg border font-label text-label-sm whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer ${
            showLabels
              ? 'bg-cobalt/25 border-cobalt/50 text-accent hover:bg-cobalt/35'
              : 'bg-white/[0.06] border-white/[0.12] text-dark-on-surface-variant hover:bg-white/[0.12]'
          }`}
        >
          <span>Labels</span>
        </button>

        <button
          type="button"
          onClick={onToggleAsteroids}
          aria-pressed={showAsteroids}
          className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-lg border font-label text-label-sm whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer ${
            showAsteroids
              ? 'bg-cobalt/25 border-cobalt/50 text-accent hover:bg-cobalt/35'
              : 'bg-white/[0.06] border-white/[0.12] text-dark-on-surface-variant hover:bg-white/[0.12]'
          }`}
        >
          <span>Asteroids</span>
        </button>

        <button
          type="button"
          onClick={onToggleComets}
          aria-pressed={showComets}
          className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-lg border font-label text-label-sm whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer ${
            showComets
              ? 'bg-cobalt/25 border-cobalt/50 text-accent hover:bg-cobalt/35'
              : 'bg-white/[0.06] border-white/[0.12] text-dark-on-surface-variant hover:bg-white/[0.12]'
          }`}
        >
          <span>Comets</span>
        </button>

        <button
          type="button"
          onClick={onResetView}
          className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-lg bg-white/[0.07] text-dark-on-surface border border-white/[0.14] font-label text-label-sm whitespace-nowrap shrink-0 hover:bg-white/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt transition-colors duration-state-change ease-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-body-md text-dark-primary" aria-hidden="true">
            center_focus_strong
          </span>
          <span>Reset View</span>
        </button>
      </GlassSurface>
    </header>
  );
}

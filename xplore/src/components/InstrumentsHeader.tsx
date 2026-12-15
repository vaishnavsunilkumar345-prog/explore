import { GlassSurface } from './GlassSurface';
import { InstrumentLightingMode } from './InstrumentsCanvas';

interface InstrumentsHeaderProps {
  focusLabel: string;
  isInspectingInstrument: boolean;
  lightingMode: InstrumentLightingMode;
  isPaused: boolean;
  isPlayingAudio: boolean;
  showLabels: boolean;
  onChangeLighting: (mode: InstrumentLightingMode) => void;
  onTogglePause: () => void;
  onToggleAudio: () => void;
  onToggleLabels: () => void;
  onResetView: () => void;
  onNavigateHome: () => void;
}

const LIGHTING_OPTIONS: { id: InstrumentLightingMode; label: string }[] = [
  { id: 'stage', label: 'Stage Warm' },
  { id: 'studio', label: 'Studio' },
  { id: 'midnight', label: 'Midnight' },
];

export function InstrumentsHeader({
  focusLabel,
  isInspectingInstrument,
  lightingMode,
  isPaused,
  isPlayingAudio,
  showLabels,
  onChangeLighting,
  onTogglePause,
  onToggleAudio,
  onToggleLabels,
  onResetView,
  onNavigateHome,
}: InstrumentsHeaderProps) {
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
          music_note
        </span>
        <div className="flex flex-col">
          <h1 className="font-headline text-title-md text-dark-on-surface whitespace-nowrap">
            Musical Instruments of the World
          </h1>
          <div className="flex items-center gap-gutter-sm flex-wrap">
            <span className="font-mono text-mono-sm text-dark-on-surface-variant whitespace-nowrap">
              {isInspectingInstrument ? '360° 3D INSTRUMENT' : '10-INSTRUMENT STAGE'} ·{' '}
              {isPaused ? 'PAUSED' : 'LIVE MOTION'}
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
        {isInspectingInstrument && (
          <button
            type="button"
            onClick={onToggleAudio}
            aria-pressed={isPlayingAudio}
            className={`inline-flex items-center gap-1.5 px-3 h-8 rounded-lg border font-label text-label-sm whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt transition-colors cursor-pointer ${
              isPlayingAudio
                ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-200 shadow-[0_0_16px_rgba(16,185,129,0.35)]'
                : 'bg-cobalt/80 border-white/25 text-white hover:bg-cobalt'
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {isPlayingAudio ? 'stop' : 'volume_up'}
            </span>
            <span>{isPlayingAudio ? 'Stop Sound' : 'Play Sound'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onTogglePause}
          aria-label={isPaused ? 'Resume animated motion' : 'Pause animated motion'}
          className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg bg-white/[0.07] text-dark-on-surface border border-white/[0.14] hover:bg-white/[0.14] font-label text-label-sm whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            {isPaused ? 'play_arrow' : 'pause'}
          </span>
          <span>{isPaused ? 'Resume' : 'Motion'}</span>
        </button>

        <div
          className="flex items-center gap-gutter-xs pl-gutter-xs border-l border-white/[0.14] shrink-0"
          role="group"
          aria-label="Stage lighting"
        >
          {LIGHTING_OPTIONS.map((opt) => {
            const active = lightingMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeLighting(opt.id)}
                aria-pressed={active}
                className={`px-gutter-sm py-gutter-xs rounded-lg font-label text-label-sm whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer ${
                  active
                    ? 'bg-dark-primary text-dark-on-primary shadow-[0_0_16px_rgba(173,198,255,0.35)]'
                    : 'bg-white/[0.06] text-dark-on-surface-variant border border-white/[0.1] hover:text-dark-on-surface hover:bg-white/[0.12]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {!isInspectingInstrument && (
          <button
            type="button"
            onClick={onToggleLabels}
            aria-pressed={showLabels}
            className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-lg border font-label text-label-sm whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer ${
              showLabels
                ? 'bg-cobalt/25 border-cobalt/50 text-accent hover:bg-cobalt/35'
                : 'bg-white/[0.06] border-white/[0.12] text-dark-on-surface-variant hover:bg-white/[0.12]'
            }`}
          >
            <span>Labels</span>
          </button>
        )}

        <button
          type="button"
          onClick={onResetView}
          className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-lg bg-white/[0.07] text-dark-on-surface border border-white/[0.14] font-label text-label-sm whitespace-nowrap shrink-0 hover:bg-white/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-body-md text-dark-primary" aria-hidden="true">
            music_video
          </span>
          <span>{isInspectingInstrument ? 'All Instruments' : 'Reset Stage'}</span>
        </button>
      </GlassSurface>
    </header>
  );
}

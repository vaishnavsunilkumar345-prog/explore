import { useState } from 'react';
import { MusicalInstrument } from '../data/instrumentsData';
import { GlassSurface } from './GlassSurface';

export type InstrumentTab = 'overview' | 'history' | 'players';

interface InstrumentDetailSheetProps {
  instrument: MusicalInstrument;
  isPaused: boolean;
  isPlayingAudio: boolean;
  onPlayToggle: () => void;
  onClose: () => void;
}

export function InstrumentDetailSheet({
  instrument,
  isPaused,
  isPlayingAudio,
  onPlayToggle,
  onClose,
}: InstrumentDetailSheetProps) {
  const [activeTab, setActiveTab] = useState<InstrumentTab>('overview');

  const tabs: { id: InstrumentTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'history', label: 'Full History' },
    { id: 'players', label: `Famous Players (${instrument.famousPlayers.length})` },
  ];

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveTab(tabs[(idx + 1) % tabs.length].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveTab(tabs[(idx - 1 + tabs.length) % tabs.length].id);
    }
  };

  return (
    <GlassSurface
      as="aside"
      aria-label="Musical instrument details"
      borderRadius={18}
      distortionScale={-180}
      displace={0.5}
      backgroundOpacity={0.22}
      blur={11}
      saturation={1.25}
      redOffset={0}
      greenOffset={10}
      blueOffset={20}
      className="absolute top-28 md:top-24 left-gutter-md md:left-page-margin bottom-24 w-[calc(100vw-2rem)] sm:w-[420px] z-30 flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="p-gutter-md border-b border-white/[0.12] flex items-start justify-between gap-gutter-sm bg-white/[0.04]">
        <div className="flex flex-col gap-1 min-w-0">
          <p className="font-mono text-mono-sm text-dark-primary">
            Instrument {instrument.order} of 10 · {instrument.family}
          </p>
          <h2 className="font-display text-headline-lg text-dark-on-surface">
            {instrument.name}
          </h2>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            {instrument.classification} · {instrument.originRegion}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Return to all instruments stage"
          className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/[0.07] text-dark-on-surface border border-white/[0.14] hover:bg-white/[0.15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt transition-colors shrink-0 cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            close
          </span>
        </button>
      </div>

      {/* Prominent Play Instrument Sound Bar */}
      <div className="px-gutter-md py-gutter-sm border-b border-white/[0.12] bg-white/[0.03] flex items-center justify-between gap-3">
        <div className="flex flex-col min-w-0">
          <span className="font-label text-label-sm text-dark-on-surface truncate">
            {instrument.soundSampleTitle}
          </span>
          <span className="font-body text-body-sm text-dark-on-surface-variant truncate">
            {instrument.soundSampleDesc}
          </span>
        </div>

        <button
          type="button"
          onClick={onPlayToggle}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-label text-label-sm whitespace-nowrap shrink-0 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer ${
            isPlayingAudio
              ? 'bg-emerald-500/25 border border-emerald-400/60 text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.35)]'
              : 'bg-cobalt/85 border border-white/25 text-white hover:bg-cobalt shadow-[0_0_20px_rgba(59,130,246,0.35)]'
          }`}
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            {isPlayingAudio ? 'stop_circle' : 'play_circle'}
          </span>
          <span>{isPlayingAudio ? 'Playing...' : 'Play Sound'}</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex-1 flex flex-col min-h-0">
        <div
          role="tablist"
          aria-label="Instrument information tabs"
          className="grid grid-cols-3 border-b border-white/[0.12] bg-white/[0.03]"
        >
          {tabs.map((tab, idx) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                id={`itab-${tab.id}`}
                aria-selected={active}
                aria-controls={`ipanel-${tab.id}`}
                tabIndex={active ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`py-gutter-sm px-gutter-sm border-b-2 font-label text-label-sm text-center whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cobalt cursor-pointer ${
                  active
                    ? 'border-cobalt text-dark-primary'
                    : 'border-transparent text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-gutter-md">
          {activeTab === 'overview' && (
            <div
              role="tabpanel"
              id="ipanel-overview"
              aria-labelledby="itab-overview"
              tabIndex={0}
              className="flex flex-col gap-gutter-md"
            >
              <p className="font-body text-body-md text-dark-on-surface-variant leading-relaxed">
                {instrument.summary}
              </p>

              <div className="p-gutter-sm rounded-lg glass-subpanel flex flex-col gap-1">
                <span className="font-mono text-mono-sm text-dark-primary">
                  {isPaused ? 'Motion Paused' : isPlayingAudio ? 'Sound Playing · Live Resonance' : 'Live 3D Motion'}
                </span>
                <p className="font-body text-body-sm text-dark-on-surface-variant">
                  {instrument.motionNote}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                {instrument.metrics.map((m) => (
                  <article
                    key={m.label}
                    className="p-gutter-sm rounded-lg glass-subpanel flex flex-col gap-1"
                  >
                    <span className="font-label text-label-sm text-dark-on-surface-variant">
                      {m.label}
                    </span>
                    <span className="font-mono text-mono-md text-dark-on-surface tabular-nums">
                      {m.value}
                    </span>
                  </article>
                ))}
              </div>

              <div className="p-gutter-md rounded-lg glass-subpanel flex flex-col gap-gutter-sm">
                <h3 className="font-label text-label-sm uppercase text-dark-on-surface-variant">
                  Acoustics &amp; Craftsmanship
                </h3>
                <dl className="flex flex-col gap-gutter-xs">
                  {instrument.facts.map((f) => (
                    <div
                      key={f.k}
                      className="flex flex-col gap-0.5 py-gutter-xs border-b border-white/[0.08] last:border-b-0"
                    >
                      <dt className="font-label text-label-sm text-dark-on-surface-variant">
                        {f.k}
                      </dt>
                      <dd className="font-body text-body-sm text-dark-on-surface">
                        {f.v}
                      </dd>
                    </div>
                  ))}
                  <div className="flex flex-col gap-0.5 pt-gutter-xs">
                    <dt className="font-label text-label-sm text-dark-on-surface-variant">
                      Materials
                    </dt>
                    <dd className="font-body text-body-sm text-dark-on-surface">
                      {instrument.materialsSummary}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div
              role="tabpanel"
              id="ipanel-history"
              aria-labelledby="itab-history"
              tabIndex={0}
              className="flex flex-col gap-gutter-sm"
            >
              <p className="font-body text-body-sm text-dark-on-surface-variant mb-1">
                {instrument.originRegion} · {instrument.eraOrigin}
              </p>
              <div className="flex flex-col gap-gutter-sm">
                {instrument.history.map((item) => (
                  <article
                    key={`${item.year}-${item.title}`}
                    className="p-gutter-md rounded-lg glass-subpanel flex flex-col gap-1.5"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="font-title text-title-md text-dark-on-surface">
                        {item.title}
                      </h4>
                      <span className="font-mono text-mono-sm text-dark-tertiary tabular-nums shrink-0">
                        {item.year}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-dark-on-surface-variant leading-relaxed">
                      {item.desc}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'players' && (
            <div
              role="tabpanel"
              id="ipanel-players"
              aria-labelledby="itab-players"
              tabIndex={0}
              className="flex flex-col gap-gutter-sm"
            >
              <p className="font-body text-body-sm text-dark-on-surface-variant mb-1">
                Iconic musicians and virtuosos who popularized the {instrument.name} worldwide.
              </p>
              <div className="flex flex-col gap-gutter-sm">
                {instrument.famousPlayers.map((player) => (
                  <article
                    key={player.name}
                    className="p-gutter-md rounded-lg glass-subpanel flex flex-col gap-1.5"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="font-title text-title-md text-dark-on-surface">
                        {player.name}
                      </h4>
                      <span className="font-mono text-mono-sm text-dark-primary shrink-0">
                        {player.era}
                      </span>
                    </div>
                    <span className="font-label text-label-sm text-dark-tertiary">
                      {player.genre}
                    </span>
                    <p className="font-body text-body-sm text-dark-on-surface-variant leading-relaxed">
                      {player.notableFor}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="px-gutter-md py-gutter-sm border-t border-white/[0.12] bg-white/[0.04] flex items-center justify-between gap-gutter-sm">
        <span className="font-body text-body-sm text-dark-on-surface-variant">
          Drag 360° · Right-drag pan · Scroll zoom
        </span>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-lg bg-white/[0.07] text-dark-primary border border-white/[0.14] font-label text-label-sm whitespace-nowrap shrink-0 hover:bg-white/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            library_music
          </span>
          <span>All Instruments</span>
        </button>
      </div>
    </GlassSurface>
  );
}

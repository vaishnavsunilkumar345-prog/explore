import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  playInstrumentSample,
  prewarmInstrumentAudio,
  stopInstrumentSound,
} from '../audio/instrumentAudio';
import { InstrumentId, INSTRUMENTS_DATA } from '../data/instrumentsData';
import { GlassSurface } from './GlassSurface';
import { InstrumentDetailSheet } from './InstrumentDetailSheet';
import { InstrumentLightingMode, InstrumentsCanvas } from './InstrumentsCanvas';
import { InstrumentsDock } from './InstrumentsDock';
import { InstrumentsHeader } from './InstrumentsHeader';

interface MusicalInstrumentsExplorerProps {
  initialInstrumentId: InstrumentId | null;
  onNavigateHome: () => void;
  onSyncInstrumentHash: (instrumentId: InstrumentId | null) => void;
}

export function MusicalInstrumentsExplorer({
  initialInstrumentId,
  onNavigateHome,
  onSyncInstrumentHash,
}: MusicalInstrumentsExplorerProps) {
  const [selectedInstrumentId, setSelectedInstrumentId] = useState<InstrumentId | null>(
    initialInstrumentId
  );
  const [lightingMode, setLightingMode] = useState<InstrumentLightingMode>('stage');
  const [isPaused, setIsPaused] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [playingId, setPlayingId] = useState<InstrumentId | null>(null);
  const [showLabels, setShowLabels] = useState(true);
  const [resetTrigger, setResetTrigger] = useState(0);

  useEffect(() => {
    setSelectedInstrumentId(initialInstrumentId);
  }, [initialInstrumentId]);

  useEffect(() => {
    prewarmInstrumentAudio();
    return () => {
      stopInstrumentSound();
    };
  }, []);

  const activeInstrument = useMemo(
    () =>
      selectedInstrumentId
        ? INSTRUMENTS_DATA.find((i) => i.id === selectedInstrumentId) ?? null
        : null,
    [selectedInstrumentId]
  );

  const handleStopAudio = useCallback(() => {
    stopInstrumentSound();
    setIsPlayingAudio(false);
    setPlayingId(null);
  }, []);

  const handlePlayInstrument = useCallback(
    (id: InstrumentId) => {
      if (isPlayingAudio && playingId === id) {
        handleStopAudio();
        return;
      }
      setIsPlayingAudio(true);
      setPlayingId(id);
      playInstrumentSample(id, () => {
        setIsPlayingAudio(false);
        setPlayingId(null);
      });
    },
    [handleStopAudio, isPlayingAudio, playingId]
  );

  const handleSelectInstrument = useCallback(
    (id: InstrumentId) => {
      handleStopAudio();
      setSelectedInstrumentId(id);
      onSyncInstrumentHash(id);
    },
    [handleStopAudio, onSyncInstrumentHash]
  );

  const handleResetToOverview = useCallback(() => {
    handleStopAudio();
    setSelectedInstrumentId(null);
    setResetTrigger((n) => n + 1);
    onSyncInstrumentHash(null);
  }, [handleStopAudio, onSyncInstrumentHash]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedInstrumentId) {
        handleResetToOverview();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedInstrumentId, handleResetToOverview]);

  const focusLabel = activeInstrument
    ? `${activeInstrument.name} · ${activeInstrument.family}`
    : '10 Instruments Acoustic Stage';

  return (
    <div className="relative h-screen w-full overflow-hidden bg-dark-surface-container-lowest">
      <InstrumentsCanvas
        selectedInstrumentId={selectedInstrumentId}
        lightingMode={lightingMode}
        isPaused={isPaused}
        isPlayingAudio={isPlayingAudio && playingId === selectedInstrumentId}
        showLabels={showLabels}
        resetTrigger={resetTrigger}
        onSelectInstrument={handleSelectInstrument}
      />

      <InstrumentsHeader
        focusLabel={focusLabel}
        isInspectingInstrument={Boolean(activeInstrument)}
        lightingMode={lightingMode}
        isPaused={isPaused}
        isPlayingAudio={isPlayingAudio && playingId === selectedInstrumentId}
        showLabels={showLabels}
        onChangeLighting={setLightingMode}
        onTogglePause={() => setIsPaused((p) => !p)}
        onToggleAudio={() => {
          if (activeInstrument) handlePlayInstrument(activeInstrument.id);
        }}
        onToggleLabels={() => setShowLabels((l) => !l)}
        onResetView={handleResetToOverview}
        onNavigateHome={onNavigateHome}
      />

      {activeInstrument ? (
        <InstrumentDetailSheet
          instrument={activeInstrument}
          isPaused={isPaused}
          isPlayingAudio={isPlayingAudio && playingId === activeInstrument.id}
          onPlayToggle={() => handlePlayInstrument(activeInstrument.id)}
          onClose={handleResetToOverview}
        />
      ) : (
        <GlassSurface
          as="aside"
          aria-label="Musical instruments stage guide"
          borderRadius={18}
          distortionScale={-180}
          displace={0.5}
          backgroundOpacity={0.16}
          blur={11}
          saturation={1.25}
          redOffset={0}
          greenOffset={10}
          blueOffset={20}
          className="hidden lg:flex flex-col gap-gutter-sm absolute top-24 left-page-margin bottom-24 w-[350px] z-20 p-gutter-md overflow-hidden"
        >
          <div className="flex flex-col gap-1 border-b border-white/[0.12] pb-gutter-sm">
            <span className="font-mono text-mono-sm text-dark-primary">
              Acoustic Gallery · 10 Instruments
            </span>
            <h2 className="font-headline text-title-md text-dark-on-surface">
              Explore, Inspect &amp; Hear Every Instrument
            </h2>
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              Click any 3D instrument on stage or below to inspect its 360° craftsmanship, full history, famous musicians, and play its sound.
            </p>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-gutter-xs pr-1">
            {INSTRUMENTS_DATA.map((inst) => {
              const isPlayingThis = isPlayingAudio && playingId === inst.id;
              return (
                <div
                  key={inst.id}
                  className="p-gutter-sm rounded-lg glass-subpanel hover:border-cobalt/60 hover:bg-white/[0.09] transition-colors flex items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => handleSelectInstrument(inst.id)}
                    className="flex-1 text-left flex flex-col min-w-0 cursor-pointer"
                  >
                    <span className="font-title text-body-md text-dark-on-surface truncate">
                      {inst.order}. {inst.name}
                    </span>
                    <span className="font-body text-body-sm text-dark-on-surface-variant truncate">
                      {inst.family} · {inst.famousPlayers[0]?.name}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePlayInstrument(inst.id)}
                    aria-label={isPlayingThis ? `Stop ${inst.name} sound` : `Play ${inst.name} sound`}
                    className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border shrink-0 transition-colors cursor-pointer ${
                      isPlayingThis
                        ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-200'
                        : 'bg-white/[0.07] border-white/[0.14] text-dark-primary hover:bg-cobalt/30'
                    }`}
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {isPlayingThis ? 'stop' : 'volume_up'}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </GlassSurface>
      )}

      <InstrumentsDock
        selectedInstrumentId={selectedInstrumentId}
        onSelectOverview={handleResetToOverview}
        onSelectInstrument={handleSelectInstrument}
      />
    </div>
  );
}

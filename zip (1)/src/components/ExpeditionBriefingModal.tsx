import { useState } from 'react';
import { ExpeditionItem } from '../data/expeditionsData';
import { GlassSurface } from './GlassSurface';

interface ExpeditionBriefingModalProps {
  expedition: ExpeditionItem;
  onClose: () => void;
  onLaunchSolarSystem: (focusBodyId?: string) => void;
  onLaunchSevenWonders: (focusWonderId?: string) => void;
  onLaunchTraditionalHouses: (focusHouseId?: string) => void;
  onLaunchMusicalInstruments: (focusInstrumentId?: string) => void;
}

export function ExpeditionBriefingModal({
  expedition,
  onClose,
  onLaunchSolarSystem,
  onLaunchSevenWonders,
  onLaunchTraditionalHouses,
  onLaunchMusicalInstruments,
}: ExpeditionBriefingModalProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const isSevenWonders = expedition.id === 'seven-wonders';
  const isTraditionalHouses = expedition.id === 'traditional-houses';
  const isMusicalInstruments = expedition.id === 'musical-instruments';
  const isSolar = expedition.id === 'solar-system';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="briefing-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#040710]/70 backdrop-blur-md"
      onClick={onClose}
    >
      <GlassSurface
        borderRadius={20}
        distortionScale={-180}
        displace={0.5}
        backgroundOpacity={0.22}
        blur={12}
        saturation={1.25}
        redOffset={0}
        greenOffset={10}
        blueOffset={20}
        className="w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-video w-full bg-dark-surface-container-low overflow-hidden shrink-0">
          {!imgFailed ? (
            <img
              src={expedition.image}
              alt={expedition.imageAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-dark-secondary-container to-dark-surface-container-lowest flex items-center justify-center">
              <span className="material-symbols-outlined text-4xl text-dark-primary">
                explore
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-dark-surface-container via-dark-surface-container/30 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close expedition briefing"
            className="absolute top-4 right-4 inline-flex items-center justify-center w-9 h-9 rounded-full glass-pill text-dark-on-surface hover:bg-white/[0.18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
          <div className="absolute bottom-4 left-6 right-6">
            <p className="font-mono text-mono-sm text-dark-primary">
              {expedition.index}. {expedition.domain} · {expedition.availability}
            </p>
            <h2
              id="briefing-title"
              className="font-display text-headline-lg text-dark-on-surface mt-1"
            >
              {expedition.title}
            </h2>
          </div>
        </div>

        <div className="p-6 overflow-y-auto custom-scrollbar flex flex-col gap-5">
          <p className="font-body text-body-md text-dark-on-surface-variant leading-relaxed">
            {expedition.description}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {expedition.stats.map((s) => (
              <div
                key={s.label}
                className="p-3 rounded-lg glass-subpanel flex flex-col gap-1"
              >
                <span className="font-label text-label-sm text-dark-on-surface-variant">
                  {s.label}
                </span>
                <span className="font-mono text-mono-md text-dark-on-surface tabular-nums">
                  {s.value}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="font-label text-label-sm uppercase text-dark-on-surface-variant">
              Research Scope
            </h3>
            <ul className="flex flex-col gap-2">
              {expedition.highlights.map((item) => (
                <li
                  key={item}
                  className="font-body text-body-sm text-dark-on-surface-variant flex items-start gap-2"
                >
                  <span className="text-dark-primary mt-0.5" aria-hidden="true">
                    ·
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-3 border-t border-white/[0.12] flex flex-wrap items-center justify-between gap-3">
            <span className="font-body text-body-sm text-dark-on-surface-variant">
              {isTraditionalHouses
                ? 'Live 3D Earth route and all 10 traditional dwellings are ready.'
                : isSevenWonders
                  ? 'Live 3D Earth route and all 7 animated monuments are ready.'
                  : isMusicalInstruments
                    ? 'Live 3D acoustic stage, histories, players, and audio samples for all 10 instruments are ready.'
                    : isSolar
                      ? 'Live 3D Solar System orbital simulation is ready.'
                      : expedition.linkedBodyId
                        ? 'Live 3D inspection available in the Solar System module.'
                        : 'Full 3D module queued; Solar System, 7 Wonders, Traditional Houses & Musical Instruments are live now.'}
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-white/[0.07] text-dark-on-surface border border-white/[0.14] font-label text-label-sm hover:bg-white/[0.14] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (isTraditionalHouses) {
                    onLaunchTraditionalHouses();
                  } else if (isSevenWonders) {
                    onLaunchSevenWonders();
                  } else if (isMusicalInstruments) {
                    onLaunchMusicalInstruments();
                  } else {
                    onLaunchSolarSystem(expedition.linkedBodyId);
                  }
                }}
                className="px-4 py-2 rounded-lg bg-cobalt text-white font-label text-label-sm hover:bg-dark-primary-container shadow-[0_0_20px_rgba(59,130,246,0.4)] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                {isTraditionalHouses
                  ? 'Open Traditional Houses 3D'
                  : isSevenWonders
                    ? 'Open Seven Wonders 3D'
                    : isMusicalInstruments
                      ? 'Open Musical Instruments 3D'
                      : expedition.linkedBodyId
                        ? 'Inspect Earth in 3D'
                        : 'Open Solar System'}
              </button>
            </div>
          </div>
        </div>
      </GlassSurface>
    </div>
  );
}

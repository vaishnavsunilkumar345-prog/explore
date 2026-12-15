import { useMemo, useState } from 'react';
import { HOUSES_DATA, TraditionalHouseSite } from '../data/housesData';
import { calculateDistanceKm, formatDistancePair } from '../data/wondersData';
import { GlassSurface } from './GlassSurface';

export type HouseTab = 'overview' | 'history' | 'distances';

interface HouseDetailSheetProps {
  house: TraditionalHouseSite;
  isPaused: boolean;
  onClose: () => void;
  onVisitHouse: (houseId: string) => void;
}

export function HouseDetailSheet({
  house,
  isPaused,
  onClose,
  onVisitHouse,
}: HouseDetailSheetProps) {
  const [activeTab, setActiveTab] = useState<HouseTab>('overview');

  const distancesList = useMemo(() => {
    return HOUSES_DATA.filter((other) => other.id !== house.id)
      .map((other) => ({
        site: other,
        km: calculateDistanceKm(house.lat, house.lon, other.lat, other.lon),
      }))
      .sort((a, b) => a.km - b.km);
  }, [house]);

  const tabs: { id: HouseTab; label: string }[] = [
    { id: 'overview', label: 'Where & When' },
    { id: 'history', label: 'History' },
    { id: 'distances', label: 'Distances (9)' },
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
      aria-label="Traditional house details"
      borderRadius={18}
      distortionScale={-180}
      displace={0.5}
      backgroundOpacity={0.22}
      blur={11}
      saturation={1.25}
      redOffset={0}
      greenOffset={10}
      blueOffset={20}
      className="absolute top-28 md:top-24 left-gutter-md md:left-page-margin bottom-24 w-[calc(100vw-2rem)] sm:w-[410px] z-30 flex flex-col overflow-hidden"
    >
      <div className="p-gutter-md border-b border-white/[0.12] flex items-start justify-between gap-gutter-sm bg-white/[0.04]">
        <div className="flex flex-col gap-1 min-w-0">
          <p className="font-mono text-mono-sm text-dark-primary">
            House {house.order} of 10 · {house.country}
          </p>
          <h2 className="font-display text-headline-lg text-dark-on-surface">
            {house.name}
          </h2>
          <p className="font-body text-body-sm text-dark-on-surface-variant tabular-nums">
            {house.nativeName} · {house.coordinatesLabel}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Return to global Earth map"
          className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/[0.07] text-dark-on-surface border border-white/[0.14] hover:bg-white/[0.15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt transition-colors shrink-0 cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            close
          </span>
        </button>
      </div>

      <div className="flex-1 flex flex-col min-h-0">
        <div
          role="tablist"
          aria-label="Traditional house information tabs"
          className="grid grid-cols-3 border-b border-white/[0.12] bg-white/[0.03]"
        >
          {tabs.map((tab, idx) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                id={`htab-${tab.id}`}
                aria-selected={active}
                aria-controls={`hpanel-${tab.id}`}
                tabIndex={active ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`py-gutter-sm px-gutter-sm border-b-2 font-label text-label-sm sm:text-label-lg text-center whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cobalt cursor-pointer ${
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
              id="hpanel-overview"
              aria-labelledby="htab-overview"
              tabIndex={0}
              className="flex flex-col gap-gutter-md"
            >
              <p className="font-body text-body-md text-dark-on-surface-variant leading-relaxed">
                {house.summary}
              </p>

              <div className="p-gutter-sm rounded-lg glass-subpanel flex flex-col gap-1.5">
                <div className="flex flex-col gap-0.5">
                  <span className="font-mono text-mono-sm text-dark-primary">Where Used</span>
                  <p className="font-body text-body-sm text-dark-on-surface">{house.whereUsed}</p>
                </div>
                <div className="flex flex-col gap-0.5 pt-1 border-t border-white/[0.08]">
                  <span className="font-mono text-mono-sm text-dark-primary">When Used</span>
                  <p className="font-body text-body-sm text-dark-on-surface">{house.whenUsed}</p>
                </div>
              </div>

              <div className="p-gutter-sm rounded-lg glass-subpanel flex flex-col gap-1">
                <span className="font-mono text-mono-sm text-dark-primary">
                  {isPaused ? 'Motion Paused' : 'Live Environment Motion'}
                </span>
                <p className="font-body text-body-sm text-dark-on-surface-variant">
                  {house.motionNote}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                {house.metrics.map((m) => (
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
                  Vernacular Engineering
                </h3>
                <dl className="flex flex-col gap-gutter-xs">
                  {house.facts.map((f) => (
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
                </dl>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div
              role="tabpanel"
              id="hpanel-history"
              aria-labelledby="htab-history"
              tabIndex={0}
              className="flex flex-col gap-gutter-sm"
            >
              <p className="font-body text-body-sm text-dark-on-surface-variant mb-1">
                {house.region} · {house.climateZone}
              </p>
              <div className="flex flex-col gap-gutter-sm">
                {house.history.map((item) => (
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

          {activeTab === 'distances' && (
            <div
              role="tabpanel"
              id="hpanel-distances"
              aria-labelledby="htab-distances"
              tabIndex={0}
              className="flex flex-col gap-gutter-sm"
            >
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                Real-world distances from {house.name} ({house.region}). Select any traditional dwelling to inspect it in 360° 3D.
              </p>

              <div className="flex flex-col gap-gutter-xs">
                {distancesList.map(({ site, km }) => (
                  <button
                    key={site.id}
                    type="button"
                    onClick={() => onVisitHouse(site.id)}
                    className="w-full text-left p-gutter-sm rounded-lg glass-subpanel hover:border-cobalt/60 hover:bg-white/[0.11] transition-colors flex items-center justify-between gap-gutter-sm cursor-pointer"
                  >
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-title text-title-md text-dark-on-surface truncate">
                        {site.order}. {site.name}
                      </span>
                      <span className="font-body text-body-sm text-dark-on-surface-variant truncate">
                        {site.region}
                      </span>
                    </div>
                    <div className="flex flex-col items-end shrink-0">
                      <span className="font-mono text-mono-sm text-dark-primary tabular-nums">
                        {formatDistancePair(km)}
                      </span>
                      <span className="font-label text-label-sm text-dark-on-surface-variant">
                        Inspect 3D
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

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
            public
          </span>
          <span>Global Map</span>
        </button>
      </div>
    </GlassSurface>
  );
}

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  calculateDistanceKm,
  formatDistancePair,
  WONDERS_DATA,
} from '../data/wondersData';
import { GlassSurface } from './GlassSurface';
import { WonderDetailSheet } from './WonderDetailSheet';
import { WondersCanvas, WonderTimeOfDay } from './WondersCanvas';
import { WondersDock } from './WondersDock';
import { WondersHeader } from './WondersHeader';

interface SevenWondersExplorerProps {
  initialWonderId: string | null;
  onNavigateHome: () => void;
  onSyncWonderHash: (wonderId: string | null) => void;
}

export function SevenWondersExplorer({
  initialWonderId,
  onNavigateHome,
  onSyncWonderHash,
}: SevenWondersExplorerProps) {
  const [selectedWonderId, setSelectedWonderId] = useState<string | null>(initialWonderId);
  const [referenceWonderId, setReferenceWonderId] = useState<string | null>(null);
  const [timeOfDay, setTimeOfDay] = useState<WonderTimeOfDay>('golden');
  const [isPaused, setIsPaused] = useState(false);
  const [showDistances, setShowDistances] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [resetTrigger, setResetTrigger] = useState(0);

  useEffect(() => {
    setSelectedWonderId(initialWonderId);
    if (initialWonderId) {
      const site = WONDERS_DATA.find((w) => w.id === initialWonderId);
      if (site) setTimeOfDay(site.defaultTimeOfDay);
    }
  }, [initialWonderId]);

  const activeWonder = useMemo(
    () => (selectedWonderId ? WONDERS_DATA.find((w) => w.id === selectedWonderId) ?? null : null),
    [selectedWonderId]
  );

  const circuitLegDistances = useMemo(() => {
    let totalKm = 0;
    const legs = [];
    for (let i = 0; i < WONDERS_DATA.length - 1; i++) {
      const a = WONDERS_DATA[i];
      const b = WONDERS_DATA[i + 1];
      const km = calculateDistanceKm(a.lat, a.lon, b.lat, b.lon);
      totalKm += km;
      legs.push({ from: a, to: b, km });
    }
    return { legs, totalKm };
  }, []);

  const referenceDistances = useMemo(() => {
    if (!referenceWonderId) return null;
    const refSite = WONDERS_DATA.find((w) => w.id === referenceWonderId);
    if (!refSite) return null;
    return {
      origin: refSite,
      targets: WONDERS_DATA.filter((w) => w.id !== refSite.id)
        .map((w) => ({
          site: w,
          km: calculateDistanceKm(refSite.lat, refSite.lon, w.lat, w.lon),
        }))
        .sort((a, b) => a.km - b.km),
    };
  }, [referenceWonderId]);

  const handleSelectWonder = useCallback(
    (wonderId: string) => {
      const site = WONDERS_DATA.find((w) => w.id === wonderId);
      if (!site) return;
      setSelectedWonderId(wonderId);
      setTimeOfDay(site.defaultTimeOfDay);
      onSyncWonderHash(wonderId);
    },
    [onSyncWonderHash]
  );

  const handleResetToOverview = useCallback(() => {
    setSelectedWonderId(null);
    setResetTrigger((n) => n + 1);
    onSyncWonderHash(null);
  }, [onSyncWonderHash]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedWonderId) {
        handleResetToOverview();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedWonderId, handleResetToOverview]);

  const focusLabel = activeWonder
    ? `${activeWonder.name} · ${activeWonder.country}`
    : referenceDistances
      ? `Measuring from ${referenceDistances.origin.name}`
      : `${formatDistancePair(circuitLegDistances.totalKm)} Circuit`;

  return (
    <div className="relative h-screen w-full overflow-hidden bg-dark-surface-container-lowest">
      <WondersCanvas
        selectedWonderId={selectedWonderId}
        referenceWonderId={referenceWonderId}
        timeOfDay={timeOfDay}
        isPaused={isPaused}
        showDistances={showDistances}
        showLabels={showLabels}
        resetTrigger={resetTrigger}
        onSelectWonder={handleSelectWonder}
      />

      <WondersHeader
        focusLabel={focusLabel}
        isInspectingWonder={Boolean(activeWonder)}
        timeOfDay={timeOfDay}
        isPaused={isPaused}
        showDistances={showDistances}
        showLabels={showLabels}
        onChangeTimeOfDay={setTimeOfDay}
        onTogglePause={() => setIsPaused((p) => !p)}
        onToggleDistances={() => setShowDistances((d) => !d)}
        onToggleLabels={() => setShowLabels((l) => !l)}
        onResetView={handleResetToOverview}
        onNavigateHome={onNavigateHome}
      />

      {activeWonder ? (
        <WonderDetailSheet
          wonder={activeWonder}
          isPaused={isPaused}
          onClose={handleResetToOverview}
          onVisitWonder={handleSelectWonder}
        />
      ) : (
        <GlassSurface
          as="aside"
          aria-label="Global wonders route and distance calculator"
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
              Global Distance Matrix
            </span>
            <h2 className="font-headline text-title-md text-dark-on-surface">
              Route &amp; Distances Between Wonders
            </h2>
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              Click any pin on the 3D Earth or below to explore the animated 3D monument and full history.
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="wonder-distance-origin"
              className="font-label text-label-sm text-dark-on-surface-variant"
            >
              Measure distances from:
            </label>
            <select
              id="wonder-distance-origin"
              value={referenceWonderId ?? ''}
              onChange={(e) => setReferenceWonderId(e.target.value || null)}
              className="w-full px-gutter-sm py-gutter-xs rounded-lg glass-subpanel text-dark-on-surface font-body text-body-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer"
            >
              <option value="">7-Wonder Global Circuit (Total {circuitLegDistances.totalKm.toLocaleString()} km)</option>
              {WONDERS_DATA.map((w) => (
                <option key={w.id} value={w.id}>
                  From {w.order}. {w.name} ({w.country})
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-gutter-xs pr-1">
            {referenceDistances
              ? referenceDistances.targets.map(({ site, km }) => (
                  <button
                    key={site.id}
                    type="button"
                    onClick={() => handleSelectWonder(site.id)}
                    className="w-full text-left p-gutter-sm rounded-lg glass-subpanel hover:border-cobalt/60 hover:bg-white/[0.11] transition-colors flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="flex flex-col min-w-0">
                      <span className="font-title text-body-md text-dark-on-surface truncate">
                        {site.order}. {site.name}
                      </span>
                      <span className="font-body text-body-sm text-dark-on-surface-variant truncate">
                        {site.country}
                      </span>
                    </div>
                    <span className="font-mono text-mono-sm text-dark-primary tabular-nums shrink-0">
                      {km.toLocaleString()} km
                    </span>
                  </button>
                ))
              : circuitLegDistances.legs.map((leg) => (
                  <div
                    key={`${leg.from.id}-${leg.to.id}`}
                    className="p-gutter-sm rounded-lg glass-subpanel flex flex-col gap-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleSelectWonder(leg.from.id)}
                        className="font-label text-label-sm text-dark-on-surface hover:text-dark-primary truncate cursor-pointer"
                      >
                        {leg.from.name}
                      </button>
                      <span className="font-mono text-mono-sm text-dark-primary tabular-nums shrink-0">
                        {leg.km.toLocaleString()} km
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-body text-body-sm text-dark-on-surface-variant">
                        →{' '}
                        <button
                          type="button"
                          onClick={() => handleSelectWonder(leg.to.id)}
                          className="hover:text-dark-primary cursor-pointer"
                        >
                          {leg.to.name}
                        </button>
                      </span>
                      <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                        {Math.round(leg.km * 0.621371).toLocaleString()} mi
                      </span>
                    </div>
                  </div>
                ))}
          </div>
        </GlassSurface>
      )}

      <WondersDock
        selectedWonderId={selectedWonderId}
        onSelectOverview={handleResetToOverview}
        onSelectWonder={handleSelectWonder}
      />
    </div>
  );
}

import { useCallback, useEffect, useMemo, useState } from 'react';
import { HOUSES_DATA } from '../data/housesData';
import { calculateDistanceKm, formatDistancePair } from '../data/wondersData';
import { GlassSurface } from './GlassSurface';
import { HouseDetailSheet } from './HouseDetailSheet';
import { HousesCanvas, HouseTimeOfDay } from './HousesCanvas';
import { HousesDock } from './HousesDock';
import { HousesHeader } from './HousesHeader';

interface TraditionalHousesExplorerProps {
  initialHouseId: string | null;
  onNavigateHome: () => void;
  onSyncHouseHash: (houseId: string | null) => void;
}

export function TraditionalHousesExplorer({
  initialHouseId,
  onNavigateHome,
  onSyncHouseHash,
}: TraditionalHousesExplorerProps) {
  const [selectedHouseId, setSelectedHouseId] = useState<string | null>(initialHouseId);
  const [referenceHouseId, setReferenceHouseId] = useState<string | null>(null);
  const [timeOfDay, setTimeOfDay] = useState<HouseTimeOfDay>('day');
  const [isPaused, setIsPaused] = useState(false);
  const [showDistances, setShowDistances] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [resetTrigger, setResetTrigger] = useState(0);

  useEffect(() => {
    setSelectedHouseId(initialHouseId);
    if (initialHouseId) {
      const site = HOUSES_DATA.find((h) => h.id === initialHouseId);
      if (site) setTimeOfDay(site.defaultTimeOfDay);
    }
  }, [initialHouseId]);

  const activeHouse = useMemo(
    () => (selectedHouseId ? HOUSES_DATA.find((h) => h.id === selectedHouseId) ?? null : null),
    [selectedHouseId]
  );

  const circuitLegDistances = useMemo(() => {
    let totalKm = 0;
    const legs = [];
    for (let i = 0; i < HOUSES_DATA.length - 1; i++) {
      const a = HOUSES_DATA[i];
      const b = HOUSES_DATA[i + 1];
      const km = calculateDistanceKm(a.lat, a.lon, b.lat, b.lon);
      totalKm += km;
      legs.push({ from: a, to: b, km });
    }
    return { legs, totalKm };
  }, []);

  const referenceDistances = useMemo(() => {
    if (!referenceHouseId) return null;
    const refSite = HOUSES_DATA.find((h) => h.id === referenceHouseId);
    if (!refSite) return null;
    return {
      origin: refSite,
      targets: HOUSES_DATA.filter((h) => h.id !== refSite.id)
        .map((h) => ({
          site: h,
          km: calculateDistanceKm(refSite.lat, refSite.lon, h.lat, h.lon),
        }))
        .sort((a, b) => a.km - b.km),
    };
  }, [referenceHouseId]);

  const handleSelectHouse = useCallback(
    (houseId: string) => {
      const site = HOUSES_DATA.find((h) => h.id === houseId);
      if (!site) return;
      setSelectedHouseId(houseId);
      setTimeOfDay(site.defaultTimeOfDay);
      onSyncHouseHash(houseId);
    },
    [onSyncHouseHash]
  );

  const handleResetToOverview = useCallback(() => {
    setSelectedHouseId(null);
    setResetTrigger((n) => n + 1);
    onSyncHouseHash(null);
  }, [onSyncHouseHash]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedHouseId) {
        handleResetToOverview();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedHouseId, handleResetToOverview]);

  const focusLabel = activeHouse
    ? `${activeHouse.name} · ${activeHouse.country}`
    : referenceDistances
      ? `Measuring from ${referenceDistances.origin.name}`
      : `${formatDistancePair(circuitLegDistances.totalKm)} Atlas Loop`;

  return (
    <div className="relative h-screen w-full overflow-hidden bg-dark-surface-container-lowest">
      <HousesCanvas
        selectedHouseId={selectedHouseId}
        referenceHouseId={referenceHouseId}
        timeOfDay={timeOfDay}
        isPaused={isPaused}
        showDistances={showDistances}
        showLabels={showLabels}
        resetTrigger={resetTrigger}
        onSelectHouse={handleSelectHouse}
      />

      <HousesHeader
        focusLabel={focusLabel}
        isInspectingHouse={Boolean(activeHouse)}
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

      {activeHouse ? (
        <HouseDetailSheet
          house={activeHouse}
          isPaused={isPaused}
          onClose={handleResetToOverview}
          onVisitHouse={handleSelectHouse}
        />
      ) : (
        <GlassSurface
          as="aside"
          aria-label="Global traditional houses route and distance calculator"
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
              Vernacular Architecture Atlas
            </span>
            <h2 className="font-headline text-title-md text-dark-on-surface">
              10 Traditional Houses Worldwide
            </h2>
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              Click any pin on Earth or below to inspect the 3D house in full 360°, history, and where &amp; when it was used.
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="house-distance-origin"
              className="font-label text-label-sm text-dark-on-surface-variant"
            >
              Inspect house or measure distances:
            </label>
            <select
              id="house-distance-origin"
              value={referenceHouseId ?? ''}
              onChange={(e) => setReferenceHouseId(e.target.value || null)}
              className="w-full px-gutter-sm py-gutter-xs rounded-lg glass-subpanel text-dark-on-surface font-body text-body-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer"
            >
              <option value="">All 10 Traditional Houses (Global Route)</option>
              {HOUSES_DATA.map((h) => (
                <option key={h.id} value={h.id}>
                  Distances from {h.order}. {h.name} ({h.country})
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
                    onClick={() => handleSelectHouse(site.id)}
                    className="w-full text-left p-gutter-sm rounded-lg glass-subpanel hover:border-cobalt/60 hover:bg-white/[0.11] transition-colors flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="flex flex-col min-w-0">
                      <span className="font-title text-body-md text-dark-on-surface truncate">
                        {site.order}. {site.name}
                      </span>
                      <span className="font-body text-body-sm text-dark-on-surface-variant truncate">
                        {site.region}
                      </span>
                    </div>
                    <span className="font-mono text-mono-sm text-dark-primary tabular-nums shrink-0">
                      {km.toLocaleString()} km
                    </span>
                  </button>
                ))
              : HOUSES_DATA.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => handleSelectHouse(h.id)}
                    className="w-full text-left p-gutter-sm rounded-lg glass-subpanel hover:border-cobalt/60 hover:bg-white/[0.11] transition-colors flex flex-col gap-0.5 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-title text-body-md text-dark-on-surface truncate">
                        {h.order}. {h.name}
                      </span>
                      <span className="font-mono text-mono-sm text-dark-primary shrink-0">
                        {h.country}
                      </span>
                    </div>
                    <span className="font-body text-body-sm text-dark-on-surface-variant truncate">
                      {h.whenUsed}
                    </span>
                  </button>
                ))}
          </div>
        </GlassSurface>
      )}

      <HousesDock
        selectedHouseId={selectedHouseId}
        onSelectOverview={handleResetToOverview}
        onSelectHouse={handleSelectHouse}
      />
    </div>
  );
}

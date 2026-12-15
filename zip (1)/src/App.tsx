import { useCallback, useEffect, useMemo, useState } from 'react';
import { DetailSheet } from './components/DetailSheet';
import { GlassSurface } from './components/GlassSurface';
import { HomePage } from './components/HomePage';
import { MusicalInstrumentsExplorer } from './components/MusicalInstrumentsExplorer';
import { ObservatoryHeader } from './components/ObservatoryHeader';
import { OrbitalDock } from './components/OrbitalDock';
import { SevenWondersExplorer } from './components/SevenWondersExplorer';
import { SolarCanvas } from './components/SolarCanvas';
import { TraditionalHousesExplorer } from './components/TraditionalHousesExplorer';
import { HOUSES_DATA } from './data/housesData';
import { InstrumentId, INSTRUMENTS_DATA } from './data/instrumentsData';
import { SOLAR_DATA } from './data/solarData';
import { WONDERS_DATA } from './data/wondersData';

type AppView =
  | 'home'
  | 'solar-system'
  | 'seven-wonders'
  | 'traditional-houses'
  | 'musical-instruments';

function parseHashRoute(): {
  view: AppView;
  bodyId: string | null;
  wonderId: string | null;
  houseId: string | null;
  instrumentId: InstrumentId | null;
} {
  const rawHash = window.location.hash || '';
  if (rawHash.startsWith('#/solar-system')) {
    const queryIdx = rawHash.indexOf('?');
    if (queryIdx !== -1) {
      const params = new URLSearchParams(rawHash.slice(queryIdx + 1));
      const candidate = params.get('body');
      const valid = candidate && SOLAR_DATA.some((b) => b.id === candidate) ? candidate : null;
      return { view: 'solar-system', bodyId: valid, wonderId: null, houseId: null, instrumentId: null };
    }
    return { view: 'solar-system', bodyId: null, wonderId: null, houseId: null, instrumentId: null };
  }

  if (rawHash.startsWith('#/seven-wonders')) {
    const queryIdx = rawHash.indexOf('?');
    if (queryIdx !== -1) {
      const params = new URLSearchParams(rawHash.slice(queryIdx + 1));
      const candidate = params.get('wonder');
      const valid = candidate && WONDERS_DATA.some((w) => w.id === candidate) ? candidate : null;
      return { view: 'seven-wonders', bodyId: null, wonderId: valid, houseId: null, instrumentId: null };
    }
    return { view: 'seven-wonders', bodyId: null, wonderId: null, houseId: null, instrumentId: null };
  }

  if (rawHash.startsWith('#/traditional-houses')) {
    const queryIdx = rawHash.indexOf('?');
    if (queryIdx !== -1) {
      const params = new URLSearchParams(rawHash.slice(queryIdx + 1));
      const candidate = params.get('house');
      const valid = candidate && HOUSES_DATA.some((h) => h.id === candidate) ? candidate : null;
      return { view: 'traditional-houses', bodyId: null, wonderId: null, houseId: valid, instrumentId: null };
    }
    return { view: 'traditional-houses', bodyId: null, wonderId: null, houseId: null, instrumentId: null };
  }

  if (rawHash.startsWith('#/musical-instruments')) {
    const queryIdx = rawHash.indexOf('?');
    if (queryIdx !== -1) {
      const params = new URLSearchParams(rawHash.slice(queryIdx + 1));
      const candidate = params.get('instrument');
      const match = candidate ? INSTRUMENTS_DATA.find((i) => i.id === candidate) : undefined;
      return {
        view: 'musical-instruments',
        bodyId: null,
        wonderId: null,
        houseId: null,
        instrumentId: match ? match.id : null,
      };
    }
    return { view: 'musical-instruments', bodyId: null, wonderId: null, houseId: null, instrumentId: null };
  }

  return { view: 'home', bodyId: null, wonderId: null, houseId: null, instrumentId: null };
}

export default function App() {
  const initialRoute = useMemo(() => parseHashRoute(), []);

  const [activeView, setActiveView] = useState<AppView>(initialRoute.view);
  const [selectedBodyId, setSelectedBodyId] = useState<string | null>(initialRoute.bodyId);
  const [selectedMoonId, setSelectedMoonId] = useState<string | null>(null);
  const [initialWonderId, setInitialWonderId] = useState<string | null>(initialRoute.wonderId);
  const [initialHouseId, setInitialHouseId] = useState<string | null>(initialRoute.houseId);
  const [initialInstrumentId, setInitialInstrumentId] = useState<InstrumentId | null>(
    initialRoute.instrumentId
  );

  const [isPaused, setIsPaused] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [showOrbits, setShowOrbits] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showAsteroids, setShowAsteroids] = useState(true);
  const [showComets, setShowComets] = useState(true);
  const [simDate, setSimDate] = useState('2026-12-15');
  const [resetTrigger, setResetTrigger] = useState(0);

  const selectedBody = useMemo(
    () => (selectedBodyId ? SOLAR_DATA.find((b) => b.id === selectedBodyId) ?? null : null),
    [selectedBodyId]
  );

  const activeMoon = useMemo(() => {
    if (!selectedBody || !selectedMoonId) return null;
    return selectedBody.moons.find((m) => m.id === selectedMoonId) ?? null;
  }, [selectedBody, selectedMoonId]);

  const focusLabel = useMemo(() => {
    if (!selectedBody) return 'Heliocentric Overview';
    if (activeMoon) return `${selectedBody.name} · ${activeMoon.name}`;
    return `Tracking ${selectedBody.name}`;
  }, [selectedBody, activeMoon]);

  const launchSolarSystem = useCallback((focusBodyId?: string) => {
    const validBodyId =
      focusBodyId && SOLAR_DATA.some((b) => b.id === focusBodyId) ? focusBodyId : null;
    setSelectedBodyId(validBodyId);
    setSelectedMoonId(null);
    setActiveView('solar-system');
    const nextHash = validBodyId
      ? `#/solar-system?body=${encodeURIComponent(validBodyId)}`
      : '#/solar-system';
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0 });
  }, []);

  const launchSevenWonders = useCallback((focusWonderId?: string) => {
    const validWonderId =
      focusWonderId && WONDERS_DATA.some((w) => w.id === focusWonderId) ? focusWonderId : null;
    setInitialWonderId(validWonderId);
    setActiveView('seven-wonders');
    const nextHash = validWonderId
      ? `#/seven-wonders?wonder=${encodeURIComponent(validWonderId)}`
      : '#/seven-wonders';
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0 });
  }, []);

  const launchTraditionalHouses = useCallback((focusHouseId?: string) => {
    const validHouseId =
      focusHouseId && HOUSES_DATA.some((h) => h.id === focusHouseId) ? focusHouseId : null;
    setInitialHouseId(validHouseId);
    setActiveView('traditional-houses');
    const nextHash = validHouseId
      ? `#/traditional-houses?house=${encodeURIComponent(validHouseId)}`
      : '#/traditional-houses';
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0 });
  }, []);

  const launchMusicalInstruments = useCallback((focusInstrumentId?: string) => {
    const match = focusInstrumentId
      ? INSTRUMENTS_DATA.find((i) => i.id === focusInstrumentId)
      : undefined;
    const validId = match ? match.id : null;
    setInitialInstrumentId(validId);
    setActiveView('musical-instruments');
    const nextHash = validId
      ? `#/musical-instruments?instrument=${encodeURIComponent(validId)}`
      : '#/musical-instruments';
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0 });
  }, []);

  const syncWonderHash = useCallback((wonderId: string | null) => {
    setInitialWonderId(wonderId);
    const nextHash = wonderId
      ? `#/seven-wonders?wonder=${encodeURIComponent(wonderId)}`
      : '#/seven-wonders';
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }, []);

  const syncHouseHash = useCallback((houseId: string | null) => {
    setInitialHouseId(houseId);
    const nextHash = houseId
      ? `#/traditional-houses?house=${encodeURIComponent(houseId)}`
      : '#/traditional-houses';
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }, []);

  const syncInstrumentHash = useCallback((instrumentId: InstrumentId | null) => {
    setInitialInstrumentId(instrumentId);
    const nextHash = instrumentId
      ? `#/musical-instruments?instrument=${encodeURIComponent(instrumentId)}`
      : '#/musical-instruments';
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }, []);

  const navigateHome = useCallback(() => {
    setActiveView('home');
    setSelectedBodyId(null);
    setSelectedMoonId(null);
    setInitialWonderId(null);
    setInitialHouseId(null);
    setInitialInstrumentId(null);
    if (window.location.hash && window.location.hash !== '#/') {
      window.location.hash = '#/';
    }
    window.scrollTo({ top: 0 });
  }, []);

  const handleSelect = useCallback((bodyId: string, moonId: string | null = null) => {
    setSelectedBodyId(bodyId);
    setSelectedMoonId(moonId);
  }, []);

  const handleResetView = useCallback(() => {
    setSelectedBodyId(null);
    setSelectedMoonId(null);
    setResetTrigger((n) => n + 1);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute();
      setActiveView(next.view);
      setSelectedBodyId(next.bodyId);
      setSelectedMoonId(null);
      setInitialWonderId(next.wonderId);
      setInitialHouseId(next.houseId);
      setInitialInstrumentId(next.instrumentId);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (activeView !== 'solar-system') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedBodyId) {
        handleResetView();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView, selectedBodyId, handleResetView]);

  if (activeView === 'home') {
    return (
      <HomePage
        onLaunchSolarSystem={launchSolarSystem}
        onLaunchSevenWonders={launchSevenWonders}
        onLaunchTraditionalHouses={launchTraditionalHouses}
        onLaunchMusicalInstruments={launchMusicalInstruments}
      />
    );
  }

  if (activeView === 'seven-wonders') {
    return (
      <SevenWondersExplorer
        initialWonderId={initialWonderId}
        onNavigateHome={navigateHome}
        onSyncWonderHash={syncWonderHash}
      />
    );
  }

  if (activeView === 'traditional-houses') {
    return (
      <TraditionalHousesExplorer
        initialHouseId={initialHouseId}
        onNavigateHome={navigateHome}
        onSyncHouseHash={syncHouseHash}
      />
    );
  }

  if (activeView === 'musical-instruments') {
    return (
      <MusicalInstrumentsExplorer
        initialInstrumentId={initialInstrumentId}
        onNavigateHome={navigateHome}
        onSyncInstrumentHash={syncInstrumentHash}
      />
    );
  }

  return (
    <div className="relative h-screen w-full overflow-hidden bg-dark-surface-container-lowest">
      <SolarCanvas
        selectedBodyId={selectedBodyId}
        selectedMoonId={selectedMoonId}
        isPaused={isPaused}
        speedMultiplier={speedMultiplier}
        showOrbits={showOrbits}
        showLabels={showLabels}
        showAsteroids={showAsteroids}
        showComets={showComets}
        resetTrigger={resetTrigger}
        onSelect={handleSelect}
        onSimDateChange={setSimDate}
      />

      <ObservatoryHeader
        simDate={simDate}
        focusLabel={focusLabel}
        isPaused={isPaused}
        speedMultiplier={speedMultiplier}
        showOrbits={showOrbits}
        showLabels={showLabels}
        showAsteroids={showAsteroids}
        showComets={showComets}
        onTogglePause={() => setIsPaused((p) => !p)}
        onChangeSpeed={setSpeedMultiplier}
        onToggleOrbits={() => setShowOrbits((o) => !o)}
        onToggleLabels={() => setShowLabels((l) => !l)}
        onToggleAsteroids={() => setShowAsteroids((a) => !a)}
        onToggleComets={() => setShowComets((c) => !c)}
        onResetView={handleResetView}
        onNavigateHome={navigateHome}
      />

      {selectedBody ? (
        <DetailSheet
          body={selectedBody}
          activeMoon={activeMoon}
          isPaused={isPaused}
          onClose={handleResetView}
          onSelectBodyOnly={(bodyId) => handleSelect(bodyId, null)}
          onSelectMoon={(bodyId, moonId) => handleSelect(bodyId, moonId)}
        />
      ) : (
        <GlassSurface
          borderRadius={14}
          distortionScale={-180}
          displace={0.5}
          backgroundOpacity={0.14}
          blur={11}
          saturation={1.25}
          redOffset={0}
          greenOffset={10}
          blueOffset={20}
          className="absolute top-28 md:top-24 left-gutter-md md:left-page-margin z-10 pointer-events-none px-gutter-md py-gutter-sm flex items-center gap-gutter-sm max-w-[calc(100vw-2rem)] sm:max-w-2xl"
        >
          <span
            className="material-symbols-outlined text-body-md text-dark-primary shrink-0"
            aria-hidden="true"
          >
            ads_click
          </span>
          <span className="font-body text-body-sm text-dark-on-surface-variant">
            Click any planet, moon, Ceres, or comet to track &amp; inspect full details and history.
            Drag to rotate 360° in any direction, right-drag to pan, scroll to zoom, or use WASD / arrow keys.
          </span>
        </GlassSurface>
      )}

      <OrbitalDock
        selectedBodyId={selectedBodyId}
        onSelectOverview={handleResetView}
        onSelectBody={(bodyId) => handleSelect(bodyId, null)}
      />
    </div>
  );
}

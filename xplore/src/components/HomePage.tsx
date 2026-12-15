import { useMemo, useState } from 'react';
import { EXPEDITIONS, ExpeditionItem } from '../data/expeditionsData';
import { HOUSES_DATA, TraditionalHouseSite } from '../data/housesData';
import { INSTRUMENTS_DATA, MusicalInstrument } from '../data/instrumentsData';
import { CelestialBody, SOLAR_DATA } from '../data/solarData';
import { calculateDistanceKm, WONDERS_DATA, WonderSite } from '../data/wondersData';
import { Aurora } from './Aurora';
import { ExpeditionBriefingModal } from './ExpeditionBriefingModal';
import { GlassSurface } from './GlassSurface';

interface HomePageProps {
  onLaunchSolarSystem: (focusBodyId?: string) => void;
  onLaunchSevenWonders: (focusWonderId?: string) => void;
  onLaunchTraditionalHouses: (focusHouseId?: string) => void;
  onLaunchMusicalInstruments: (focusInstrumentId?: string) => void;
}

type WorldFilter = 'all' | 'planet' | 'dwarf' | 'comet_star';
type CatalogDomain = 'houses' | 'wonders' | 'instruments' | 'solar';

const HERO_STATS = [
  {
    label: 'Live Explorations',
    value: '4 Modules',
    detail: 'Instruments, Houses, 7 Wonders & Solar System',
  },
  {
    label: 'Tracked Sites',
    value: '40 Destinations',
    detail: '10 instruments · 10 houses · 7 wonders · 13 worlds',
  },
  {
    label: 'Sound & Culture',
    value: '10 Instruments',
    detail: 'History, famous players & live audio samples',
  },
  {
    label: 'Interactive Camera',
    value: '360°',
    detail: 'Full rotation, pan, zoom & studio modes',
  },
] as const;

const METHODOLOGY_PILLARS = [
  {
    index: '01',
    title: 'True Scale, Orbits & Geography',
    description:
      'Celestial worlds follow Keplerian elliptical trajectories while all seven world monuments sit at their exact real-world latitude, longitude, and geodesic distances across Earth.',
  },
  {
    index: '02',
    title: 'Animated Real-World Motion',
    description:
      'Every scene moves with living physical detail: solar plasma turbulence, equinox shadow serpents, reflecting fountain jets, watchtower beacon smoke, clouds, and circling birds.',
  },
  {
    index: '03',
    title: 'Unconstrained 360° & Full History',
    description:
      'Rotate smoothly around every world or monument from any angle, toggle Daylight to Twilight lighting, study complete historical timelines, and return home with one click.',
  },
] as const;

const FILTER_OPTIONS: { id: WorldFilter; label: string }[] = [
  { id: 'all', label: 'All Worlds' },
  { id: 'planet', label: 'Planets' },
  { id: 'dwarf', label: 'Dwarf Planets' },
  { id: 'comet_star', label: 'Sun & Comets' },
];

export function HomePage({
  onLaunchSolarSystem,
  onLaunchSevenWonders,
  onLaunchTraditionalHouses,
  onLaunchMusicalInstruments,
}: HomePageProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [activeBriefing, setActiveBriefing] = useState<ExpeditionItem | null>(null);
  const [catalogDomain, setCatalogDomain] = useState<CatalogDomain>('houses');
  const [worldFilter, setWorldFilter] = useState<WorldFilter>('all');

  const filteredWorlds = useMemo(() => {
    return SOLAR_DATA.filter((body) => {
      if (worldFilter === 'all') return true;
      if (worldFilter === 'planet') return body.category === 'planet';
      if (worldFilter === 'dwarf') return body.category === 'dwarf';
      return body.category === 'star' || body.category === 'comet';
    });
  }, [worldFilter]);

  const wondersWithNextLeg = useMemo(() => {
    return WONDERS_DATA.map((w, idx) => {
      const next = WONDERS_DATA[idx + 1] ?? null;
      const nextKm = next ? calculateDistanceKm(w.lat, w.lon, next.lat, next.lon) : null;
      return { site: w, next, nextKm };
    });
  }, []);

  const housesWithNextLeg = useMemo(() => {
    return HOUSES_DATA.map((h, idx) => {
      const next = HOUSES_DATA[idx + 1] ?? null;
      const nextKm = next ? calculateDistanceKm(h.lat, h.lon, next.lat, next.lon) : null;
      return { site: h, next, nextKm };
    });
  }, []);

  const handleExpeditionAction = (item: ExpeditionItem) => {
    if (item.id === 'solar-system') {
      onLaunchSolarSystem();
    } else if (item.id === 'seven-wonders') {
      onLaunchSevenWonders();
    } else if (item.id === 'traditional-houses') {
      onLaunchTraditionalHouses();
    } else if (item.id === 'musical-instruments') {
      onLaunchMusicalInstruments();
    } else {
      setActiveBriefing(item);
    }
  };

  const liveModules = EXPEDITIONS.slice(0, 4);
  const briefings = EXPEDITIONS.slice(4);

  return (
    <div className="relative min-h-screen bg-[#060912] text-dark-on-surface flex flex-col overflow-x-clip">
      {/* Live WebGL Aurora & ambient depth backdrop so GlassSurface refracts color & light */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div style={{ width: '100%', height: '600px', position: 'relative' }}>
          <Aurora
            colorStops={['#5227FF', '#7cff67', '#5227FF']}
            amplitude={1}
            blend={0.5}
            height={0.45}
            speed={1}
            glow={0.6}
            scale={1}
            brightness={1}
            layers={1}
            direction="top"
            opacity={1}
            mouseInteraction
            intro
            lightMode={false}
          />
        </div>
        <div
          className="absolute bottom-[-14%] left-[20%] w-[760px] h-[520px] rounded-full opacity-20 blur-[150px]"
          style={{ background: 'radial-gradient(circle, rgba(82,39,255,0.42) 0%, rgba(15,23,42,0) 72%)' }}
        />
      </div>

      {/* Sticky Top Navigation Bar (Strict 3-zone contract) */}
      <GlassSurface
        as="header"
        borderRadius={0}
        distortionScale={-180}
        displace={0.5}
        backgroundOpacity={0.22}
        blur={12}
        saturation={1.3}
        redOffset={0}
        greenOffset={10}
        blueOffset={20}
        style={{ borderLeft: 'none', borderRight: 'none', borderTop: 'none' }}
        className="sticky top-0 z-30"
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-10 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt rounded cursor-pointer"
          >
            <span className="material-symbols-outlined text-headline-md text-dark-primary" aria-hidden="true">
              planet
            </span>
            <span className="font-headline text-title-md text-dark-on-surface tracking-tight">
              Cobalt Meridian
            </span>
          </button>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
            <a
              href="#expeditions"
              className="font-label text-label-lg text-dark-on-surface-variant hover:text-dark-on-surface transition-colors whitespace-nowrap shrink-0"
            >
              Expeditions
            </a>
            <button
              type="button"
              onClick={() => onLaunchSolarSystem()}
              className="font-label text-label-lg text-dark-primary hover:text-accent transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Solar System
            </button>
            <button
              type="button"
              onClick={() => onLaunchSevenWonders()}
              className="font-label text-label-lg text-dark-primary hover:text-accent transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              7 Wonders
            </button>
            <button
              type="button"
              onClick={() => onLaunchTraditionalHouses()}
              className="font-label text-label-lg text-dark-primary hover:text-accent transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Traditional Houses
            </button>
            <button
              type="button"
              onClick={() => onLaunchMusicalInstruments()}
              className="font-label text-label-lg text-dark-primary hover:text-accent transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Instruments
            </button>
            <a
              href="#worlds"
              className="font-label text-label-lg text-dark-on-surface-variant hover:text-dark-on-surface transition-colors whitespace-nowrap shrink-0"
            >
              Atlas Index
            </a>
          </nav>

          <button
            type="button"
            onClick={() => onLaunchTraditionalHouses()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cobalt/85 backdrop-blur-md border border-white/25 text-white font-label text-label-lg hover:bg-cobalt transition-colors whitespace-nowrap shrink-0 shadow-[0_0_24px_rgba(59,130,246,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
          >
            <span>Explore Houses 3D</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>
      </GlassSurface>

      <main className="relative z-10 flex-1">
        {/* Hero Split */}
        <section className="max-w-[1440px] mx-auto px-6 md:px-10 pt-10 pb-12 md:pt-14 md:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between gap-8">
              <div className="flex flex-col gap-5">
                <p className="font-mono text-mono-sm text-dark-primary tracking-wide">
                  Interactive Exploration Atlas · Four Live 3D Worlds
                </p>
                <h1
                  className="font-display font-bold tracking-tight text-dark-on-surface text-balance"
                  style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.4rem)', lineHeight: 1.06 }}
                >
                  Explore cosmic orbits, world wonders, traditional homes, and musical instruments in 3D.
                </h1>
                <p className="font-body text-body-md text-dark-on-surface-variant leading-relaxed max-w-xl">
                  Journey across our live 3D Solar System, visit all Seven Wonders of the World, examine
                  ten traditional dwellings, or step onto the Musical Instruments stage to hear live sounds,
                  histories, and legendary players.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onLaunchTraditionalHouses()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cobalt/85 backdrop-blur-md border border-white/25 text-white font-label text-label-lg hover:bg-cobalt transition-colors whitespace-nowrap shrink-0 shadow-[0_0_24px_rgba(59,130,246,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    cottage
                  </span>
                  <span>Traditional Houses</span>
                </button>
                <button
                  type="button"
                  onClick={() => onLaunchSevenWonders()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl glass-pill text-dark-on-surface hover:bg-white/[0.15] font-label text-label-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">
                    account_balance
                  </span>
                  <span>7 Wonders</span>
                </button>
                <button
                  type="button"
                  onClick={() => onLaunchSolarSystem()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl glass-pill text-dark-on-surface hover:bg-white/[0.15] font-label text-label-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">
                    planet
                  </span>
                  <span>Solar System</span>
                </button>
                <button
                  type="button"
                  onClick={() => onLaunchMusicalInstruments()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl glass-pill text-dark-on-surface hover:bg-white/[0.15] font-label text-label-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">
                    music_note
                  </span>
                  <span>Musical Instruments</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <GlassSurface
                as="button"
                type="button"
                onClick={() => onLaunchTraditionalHouses()}
                aria-label="Open interactive 3D Traditional Houses of the World exploration"
                borderRadius={18}
                distortionScale={-180}
                displace={0.5}
                backgroundOpacity={0.14}
                blur={11}
                saturation={1.25}
                redOffset={0}
                greenOffset={10}
                blueOffset={20}
                className="group relative w-full h-full min-h-[280px] aspect-video lg:aspect-auto overflow-hidden hover:border-dark-primary/70 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer block"
              >
                {!heroImgFailed ? (
                  <img
                    src="/assets/aistudio/image_cf088edd.png"
                    alt="Swiss Alpine timber chalet with slate roof and stone chimney framed by green mountain pastures"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-dark-secondary-container via-dark-surface-container to-dark-surface-container-lowest flex flex-col items-center justify-center gap-2 p-8">
                    <span className="material-symbols-outlined text-5xl text-dark-primary" aria-hidden="true">
                      cottage
                    </span>
                    <span className="font-display text-headline-md text-dark-on-surface">
                      Traditional Houses 3D Atlas
                    </span>
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-dark-surface-container-lowest/95 via-dark-surface-container-lowest/25 to-transparent" />

                <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <span className="font-mono text-mono-sm text-dark-primary">
                      New Exploration · 10 Authentic Cultural Dwellings in 3D
                    </span>
                    <span className="font-headline text-headline-md text-dark-on-surface">
                      Traditional Houses of the World
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full glass-pill text-dark-on-surface font-label text-label-sm group-hover:bg-cobalt group-hover:text-white group-hover:border-cobalt transition-colors whitespace-nowrap shrink-0">
                    <span>Enter Houses 3D</span>
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      open_in_new
                    </span>
                  </span>
                </div>
              </GlassSurface>
            </div>
          </div>

          {/* 4-Column Observatory Stats Strip */}
          <GlassSurface
            borderRadius={16}
            distortionScale={-180}
            displace={0.5}
            backgroundOpacity={0.14}
            blur={11}
            saturation={1.25}
            redOffset={0}
            greenOffset={10}
            blueOffset={20}
            className="mt-8 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.1]"
          >
            {HERO_STATS.map((stat) => (
              <div key={stat.label} className="p-5 flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase tracking-wider text-dark-on-surface-variant">
                  {stat.label}
                </span>
                <span className="font-display text-headline-lg text-dark-on-surface tabular-nums">
                  {stat.value}
                </span>
                <span className="font-body text-body-sm text-dark-on-surface-variant">
                  {stat.detail}
                </span>
              </div>
            ))}
          </GlassSurface>
        </section>

        {/* Expeditions Bento Grid */}
        <section
          id="expeditions"
          className="max-w-[1440px] mx-auto px-6 md:px-10 py-12 md:py-16 border-t border-white/[0.08]"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div className="flex flex-col gap-2">
              <p className="font-mono text-mono-sm text-dark-primary">
                Interactive 3D Realms &amp; Field Briefings
              </p>
              <h2 className="font-display text-headline-lg text-dark-on-surface text-balance">
                Expedition Realms
              </h2>
            </div>
            <p className="font-body text-body-md text-dark-on-surface-variant max-w-lg">
              Launch any of our three live 3D exploration modules directly or review scientific
              briefings for upcoming domains.
            </p>
          </div>

          {/* Primary 4-Module Live 3D Showcase Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-6">
            {liveModules.map((item) => (
              <GlassSurface
                as="article"
                key={item.id}
                borderRadius={18}
                distortionScale={-180}
                displace={0.5}
                backgroundOpacity={0.15}
                blur={11}
                saturation={1.25}
                redOffset={0}
                greenOffset={10}
                blueOffset={20}
                className="hover:border-dark-primary/60 overflow-hidden flex flex-col transition-colors"
              >
                <div className="relative aspect-video w-full bg-dark-surface-container overflow-hidden">
                  {!failedImages[item.id] ? (
                    <img
                      src={item.image}
                      alt={item.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-dark-secondary-container to-dark-surface-container-lowest flex items-center justify-center">
                      <span className="material-symbols-outlined text-4xl text-dark-primary" aria-hidden="true">
                        explore
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-surface-container-low via-transparent to-transparent" />
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="flex flex-col gap-2.5">
                    <p className="font-mono text-mono-sm text-dark-primary">
                      {item.index}. {item.domain} · {item.availability}
                    </p>
                    <h3 className="font-headline text-headline-lg text-dark-on-surface">
                      {item.title}
                    </h3>
                    <p className="font-body text-body-md text-dark-on-surface-variant leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/[0.1]">
                    {item.stats.map((stat) => (
                      <div key={stat.label} className="flex flex-col gap-0.5 pt-2">
                        <span className="font-label text-label-sm text-dark-on-surface-variant">
                          {stat.label}
                        </span>
                        <span className="font-mono text-mono-sm text-dark-on-surface tabular-nums">
                          {stat.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => handleExpeditionAction(item)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cobalt/85 backdrop-blur-md border border-white/25 text-white font-label text-label-lg hover:bg-cobalt transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Open {item.title}</span>
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        arrow_forward
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveBriefing(item)}
                      className="font-label text-label-lg text-dark-on-surface-variant hover:text-dark-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Read Briefing
                    </button>
                  </div>
                </div>
              </GlassSurface>
            ))}
          </div>

          {/* 3-Column Field Briefing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {briefings.map((item) => (
              <GlassSurface
                as="article"
                key={item.id}
                borderRadius={18}
                distortionScale={-180}
                displace={0.5}
                backgroundOpacity={0.14}
                blur={11}
                saturation={1.25}
                redOffset={0}
                greenOffset={10}
                blueOffset={20}
                className="hover:border-dark-primary/60 overflow-hidden flex flex-col transition-colors"
              >
                <div className="relative aspect-[16/10] w-full bg-dark-surface-container overflow-hidden">
                  {!failedImages[item.id] ? (
                    <img
                      src={item.image}
                      alt={item.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-dark-secondary-container to-dark-surface-container-lowest flex items-center justify-center">
                      <span className="material-symbols-outlined text-4xl text-dark-primary" aria-hidden="true">
                        explore
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-surface-container-low via-transparent to-transparent" />
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div className="flex flex-col gap-2">
                    <p className="font-mono text-mono-sm text-dark-on-surface-variant">
                      {item.index}. {item.domain} · {item.availability}
                    </p>
                    <h3 className="font-headline text-headline-md text-dark-on-surface">
                      {item.title}
                    </h3>
                    <p className="font-body text-body-md text-dark-on-surface-variant">
                      {item.summary}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-white/[0.1] flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => handleExpeditionAction(item)}
                      className="inline-flex items-center gap-1.5 font-label text-label-lg text-dark-primary hover:text-accent transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Open Field Briefing</span>
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        arrow_forward
                      </span>
                    </button>
                    {item.linkedBodyId && (
                      <button
                        type="button"
                        onClick={() => onLaunchSolarSystem(item.linkedBodyId)}
                        className="font-label text-label-sm text-dark-on-surface-variant hover:text-dark-on-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Earth 3D
                      </button>
                    )}
                  </div>
                </div>
              </GlassSurface>
            ))}
          </div>
        </section>

        {/* Interactive Atlas Index — Switch Between 7 Wonders & Solar System */}
        <section
          id="worlds"
          className="max-w-[1440px] mx-auto px-6 md:px-10 py-12 md:py-16 border-t border-white/[0.08]"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div className="flex flex-col gap-2">
              <p className="font-mono text-mono-sm text-dark-primary">
                Direct 3D Launch · Cultural, Monument &amp; World Catalog
              </p>
              <h2 className="font-display text-headline-lg text-dark-on-surface text-balance">
                {catalogDomain === 'houses'
                  ? 'Explore Ten Traditional Houses from Around the World'
                  : catalogDomain === 'wonders'
                    ? 'Visit Any of the Seven Wonders in 3D'
                    : catalogDomain === 'instruments'
                      ? 'Inspect & Hear Ten Iconic Musical Instruments in 3D'
                      : 'Jump Directly to Any Celestial World'}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <GlassSurface
                borderRadius={38}
                distortionScale={-180}
                displace={0.5}
                backgroundOpacity={0.14}
                blur={11}
                saturation={1.25}
                redOffset={0}
                greenOffset={10}
                blueOffset={20}
                className="flex flex-wrap items-center gap-1 p-1"
                role="tablist"
                aria-label="Select catalog module"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={catalogDomain === 'houses'}
                  onClick={() => setCatalogDomain('houses')}
                  className={`px-3.5 py-1.5 rounded-full font-label text-label-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    catalogDomain === 'houses'
                      ? 'bg-cobalt text-white shadow-[0_0_16px_rgba(59,130,246,0.4)]'
                      : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                  }`}
                >
                  Traditional Houses (10)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={catalogDomain === 'wonders'}
                  onClick={() => setCatalogDomain('wonders')}
                  className={`px-3.5 py-1.5 rounded-full font-label text-label-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    catalogDomain === 'wonders'
                      ? 'bg-cobalt text-white shadow-[0_0_16px_rgba(59,130,246,0.4)]'
                      : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                  }`}
                >
                  7 Wonders (7)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={catalogDomain === 'instruments'}
                  onClick={() => setCatalogDomain('instruments')}
                  className={`px-3.5 py-1.5 rounded-full font-label text-label-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    catalogDomain === 'instruments'
                      ? 'bg-cobalt text-white shadow-[0_0_16px_rgba(59,130,246,0.4)]'
                      : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                  }`}
                >
                  Instruments (10)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={catalogDomain === 'solar'}
                  onClick={() => setCatalogDomain('solar')}
                  className={`px-3.5 py-1.5 rounded-full font-label text-label-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    catalogDomain === 'solar'
                      ? 'bg-cobalt text-white shadow-[0_0_16px_rgba(59,130,246,0.4)]'
                      : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                  }`}
                >
                  Solar System (13)
                </button>
              </GlassSurface>

              {catalogDomain === 'solar' && (
                <div
                  className="flex flex-wrap items-center gap-2"
                  role="tablist"
                  aria-label="Filter celestial worlds"
                >
                  {FILTER_OPTIONS.map((opt) => {
                    const active = worldFilter === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setWorldFilter(opt.id)}
                        className={`px-3.5 py-2 rounded-full font-label text-label-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-dark-primary text-dark-on-primary shadow-[0_0_14px_rgba(173,198,255,0.35)]'
                            : 'glass-pill text-dark-on-surface-variant hover:text-dark-on-surface hover:bg-white/[0.14]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {catalogDomain === 'houses' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {housesWithNextLeg.map(({ site, next, nextKm }: { site: TraditionalHouseSite; next: TraditionalHouseSite | null; nextKm: number | null }) => (
                <GlassSurface
                  as="button"
                  key={site.id}
                  type="button"
                  renderer="css"
                  borderRadius={16}
                  backgroundOpacity={0.14}
                  blur={12}
                  onClick={() => onLaunchTraditionalHouses(site.id)}
                  className="group text-left p-5 hover:border-dark-primary/70 hover:bg-white/[0.1] transition-colors flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-mono-sm text-dark-on-surface-variant truncate">
                        {String(site.order).padStart(2, '0')} · {site.country}
                      </span>
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: site.accentColor }}
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="font-headline text-headline-md text-dark-on-surface group-hover:text-dark-primary transition-colors">
                      {site.name}
                    </h3>
                    <p className="font-mono text-mono-sm text-dark-primary line-clamp-1">
                      {site.whenUsed}
                    </p>
                    <p className="font-body text-body-sm text-dark-on-surface-variant line-clamp-2">
                      {site.whereUsed}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-dark-outline-variant flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums truncate">
                      {next && nextKm !== null
                        ? `→ ${next.name}: ${nextKm.toLocaleString()} km`
                        : `${site.coordinatesLabel}`}
                    </span>
                    <span className="inline-flex items-center gap-1 font-label text-label-sm text-dark-primary whitespace-nowrap shrink-0">
                      <span>Explore 3D</span>
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        arrow_forward
                      </span>
                    </span>
                  </div>
                </GlassSurface>
              ))}

              <GlassSurface
                as="button"
                type="button"
                borderRadius={16}
                distortionScale={-180}
                displace={0.5}
                backgroundOpacity={0.18}
                blur={11}
                onClick={() => onLaunchTraditionalHouses()}
                className="group text-left p-5 border-cobalt/50 hover:border-cobalt transition-colors flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer"
              >
                <div className="flex flex-col gap-2">
                  <span className="font-mono text-mono-sm text-dark-primary">
                    Interactive 3D Earth Atlas
                  </span>
                  <h3 className="font-headline text-headline-md text-dark-on-surface">
                    Full 10-House Global Map
                  </h3>
                  <p className="font-body text-body-sm text-dark-on-surface-variant">
                    Orbit the globe, measure distances between every culture, and inspect when and where each house was built.
                  </p>
                </div>
                <div className="pt-3 border-t border-dark-outline-variant flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm text-dark-on-surface tabular-nums">
                    5 Continents
                  </span>
                  <span className="inline-flex items-center gap-1 font-label text-label-sm text-dark-primary whitespace-nowrap shrink-0">
                    <span>Open Globe</span>
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      public
                    </span>
                  </span>
                </div>
              </GlassSurface>
            </div>
          ) : catalogDomain === 'wonders' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {wondersWithNextLeg.map(({ site, next, nextKm }: { site: WonderSite; next: WonderSite | null; nextKm: number | null }) => (
                <GlassSurface
                  as="button"
                  key={site.id}
                  type="button"
                  renderer="css"
                  borderRadius={16}
                  backgroundOpacity={0.14}
                  blur={12}
                  onClick={() => onLaunchSevenWonders(site.id)}
                  className="group text-left p-5 hover:border-dark-primary/70 hover:bg-white/[0.1] transition-colors flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                        0{site.order} · {site.country} · {site.builtYear}
                      </span>
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: site.accentColor }}
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="font-headline text-headline-md text-dark-on-surface group-hover:text-dark-primary transition-colors">
                      {site.name}
                    </h3>
                    <p className="font-body text-body-sm text-dark-on-surface-variant line-clamp-2">
                      {site.summary}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-dark-outline-variant flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums truncate">
                      {next && nextKm !== null
                        ? `→ ${next.name}: ${nextKm.toLocaleString()} km`
                        : `${site.coordinatesLabel}`}
                    </span>
                    <span className="inline-flex items-center gap-1 font-label text-label-sm text-dark-primary whitespace-nowrap shrink-0">
                      <span>Visit 3D</span>
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        arrow_forward
                      </span>
                    </span>
                  </div>
                </GlassSurface>
              ))}

              <GlassSurface
                as="button"
                type="button"
                borderRadius={16}
                distortionScale={-180}
                displace={0.5}
                backgroundOpacity={0.18}
                blur={11}
                onClick={() => onLaunchSevenWonders()}
                className="group text-left p-5 border-cobalt/50 hover:border-cobalt transition-colors flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer"
              >
                <div className="flex flex-col gap-2">
                  <span className="font-mono text-mono-sm text-dark-primary">
                    Interactive 3D Earth Route
                  </span>
                  <h3 className="font-headline text-headline-md text-dark-on-surface">
                    Full 7-Wonder Distance Map
                  </h3>
                  <p className="font-body text-body-sm text-dark-on-surface-variant">
                    Inspect all great-circle distances across the 26,768 km global expedition loop.
                  </p>
                </div>
                <div className="pt-3 border-t border-dark-outline-variant flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm text-dark-on-surface tabular-nums">
                    4 Continents
                  </span>
                  <span className="inline-flex items-center gap-1 font-label text-label-sm text-dark-primary whitespace-nowrap shrink-0">
                    <span>Open Globe</span>
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      public
                    </span>
                  </span>
                </div>
              </GlassSurface>
            </div>
          ) : catalogDomain === 'instruments' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {INSTRUMENTS_DATA.map((inst: MusicalInstrument) => (
                <GlassSurface
                  as="button"
                  key={inst.id}
                  type="button"
                  renderer="css"
                  borderRadius={16}
                  backgroundOpacity={0.14}
                  blur={12}
                  onClick={() => onLaunchMusicalInstruments(inst.id)}
                  className="group text-left p-5 hover:border-dark-primary/70 hover:bg-white/[0.1] transition-colors flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-mono-sm text-dark-on-surface-variant truncate">
                        {String(inst.order).padStart(2, '0')} · {inst.family}
                      </span>
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: inst.accentColor }}
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="font-headline text-headline-md text-dark-on-surface group-hover:text-dark-primary transition-colors">
                      {inst.name}
                    </h3>
                    <p className="font-mono text-mono-sm text-dark-primary line-clamp-1">
                      {inst.famousPlayers[0]?.name} · {inst.eraOrigin}
                    </p>
                    <p className="font-body text-body-sm text-dark-on-surface-variant line-clamp-2">
                      {inst.summary}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-dark-outline-variant flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-dark-on-surface-variant truncate">
                      {inst.originRegion}
                    </span>
                    <span className="inline-flex items-center gap-1 font-label text-label-sm text-dark-primary whitespace-nowrap shrink-0">
                      <span>Inspect &amp; Hear</span>
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        music_note
                      </span>
                    </span>
                  </div>
                </GlassSurface>
              ))}

              <GlassSurface
                as="button"
                type="button"
                borderRadius={16}
                distortionScale={-180}
                displace={0.5}
                backgroundOpacity={0.18}
                blur={11}
                onClick={() => onLaunchMusicalInstruments()}
                className="group text-left p-5 border-cobalt/50 hover:border-cobalt transition-colors flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer"
              >
                <div className="flex flex-col gap-2">
                  <span className="font-mono text-mono-sm text-dark-primary">
                    Interactive 3D Concert Stage
                  </span>
                  <h3 className="font-headline text-headline-md text-dark-on-surface">
                    All 10 Musical Instruments
                  </h3>
                  <p className="font-body text-body-sm text-dark-on-surface-variant">
                    Visit the circular 3D stage, read complete histories &amp; famous players, and play live sound samples.
                  </p>
                </div>
                <div className="pt-3 border-t border-dark-outline-variant flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm text-dark-on-surface tabular-nums">
                    10 Audio Samples
                  </span>
                  <span className="inline-flex items-center gap-1 font-label text-label-sm text-dark-primary whitespace-nowrap shrink-0">
                    <span>Open Stage</span>
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      library_music
                    </span>
                  </span>
                </div>
              </GlassSurface>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredWorlds.map((body: CelestialBody) => {
                const primaryMetric = body.metrics[0];
                const secondaryMetric = body.metrics[1];
                return (
                  <GlassSurface
                    as="button"
                    key={body.id}
                    type="button"
                    renderer="css"
                    borderRadius={16}
                    backgroundOpacity={0.14}
                    blur={12}
                    onClick={() => onLaunchSolarSystem(body.id)}
                    className="group text-left p-5 hover:border-dark-primary/70 hover:bg-white/[0.1] transition-colors flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer"
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                          {body.type}
                        </span>
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: body.color }}
                          aria-hidden="true"
                        />
                      </div>
                      <h3 className="font-headline text-headline-md text-dark-on-surface group-hover:text-dark-primary transition-colors">
                        {body.name}
                      </h3>
                      <p className="font-body text-body-sm text-dark-on-surface-variant line-clamp-2">
                        {body.summary}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-dark-outline-variant flex items-center justify-between gap-2">
                      <span className="font-mono text-mono-sm text-dark-on-surface tabular-nums">
                        {primaryMetric ? `${primaryMetric.value}` : ''}
                        {secondaryMetric ? ` · ${secondaryMetric.value}` : ''}
                      </span>
                      <span className="inline-flex items-center gap-1 font-label text-label-sm text-dark-primary whitespace-nowrap shrink-0">
                        <span>Inspect</span>
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          arrow_forward
                        </span>
                      </span>
                    </div>
                  </GlassSurface>
                );
              })}
            </div>
          )}
        </section>

        {/* Observatory Methodology */}
        <section
          id="methodology"
          className="max-w-[1440px] mx-auto px-6 md:px-10 py-12 md:py-16 border-t border-white/[0.08]"
        >
          <div className="flex flex-col gap-2 mb-8">
            <p className="font-mono text-mono-sm text-dark-primary">Simulation Architecture</p>
            <h2 className="font-display text-headline-lg text-dark-on-surface text-balance">
              Built for Real-Time Discovery
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {METHODOLOGY_PILLARS.map((pillar) => (
              <GlassSurface
                key={pillar.index}
                borderRadius={18}
                distortionScale={-180}
                displace={0.5}
                backgroundOpacity={0.14}
                blur={11}
                saturation={1.25}
                redOffset={0}
                greenOffset={10}
                blueOffset={20}
                className="p-6 flex flex-col gap-3"
              >
                <span className="font-mono text-mono-md text-dark-primary tabular-nums">
                  {pillar.index}
                </span>
                <h3 className="font-headline text-headline-md text-dark-on-surface">
                  {pillar.title}
                </h3>
                <p className="font-body text-body-md text-dark-on-surface-variant leading-relaxed">
                  {pillar.description}
                </p>
              </GlassSurface>
            ))}
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <GlassSurface
        as="footer"
        borderRadius={0}
        distortionScale={-180}
        displace={0.5}
        backgroundOpacity={0.18}
        blur={12}
        style={{ borderLeft: 'none', borderRight: 'none', borderBottom: 'none' }}
        className="relative z-10"
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">
              planet
            </span>
            <span className="font-headline text-title-md text-dark-on-surface">
              Cobalt Meridian
            </span>
            <span className="font-body text-body-sm text-dark-on-surface-variant">
              · Exploration Atlas
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <a
              href="#expeditions"
              className="font-label text-label-sm text-dark-on-surface-variant hover:text-dark-on-surface transition-colors whitespace-nowrap"
            >
              Expeditions
            </a>
            <a
              href="#worlds"
              className="font-label text-label-sm text-dark-on-surface-variant hover:text-dark-on-surface transition-colors whitespace-nowrap"
            >
              Atlas Index
            </a>
            <button
              type="button"
              onClick={() => onLaunchTraditionalHouses()}
              className="font-label text-label-sm text-dark-primary hover:text-accent transition-colors whitespace-nowrap cursor-pointer"
            >
              Traditional Houses 3D
            </button>
            <button
              type="button"
              onClick={() => onLaunchSevenWonders()}
              className="font-label text-label-sm text-dark-primary hover:text-accent transition-colors whitespace-nowrap cursor-pointer"
            >
              Seven Wonders 3D
            </button>
            <button
              type="button"
              onClick={() => onLaunchSolarSystem()}
              className="font-label text-label-sm text-dark-primary hover:text-accent transition-colors whitespace-nowrap cursor-pointer"
            >
              Solar System 3D
            </button>
            <button
              type="button"
              onClick={() => onLaunchMusicalInstruments()}
              className="font-label text-label-sm text-dark-primary hover:text-accent transition-colors whitespace-nowrap cursor-pointer"
            >
              Instruments 3D
            </button>
          </div>
        </div>
      </GlassSurface>

      {activeBriefing && (
        <ExpeditionBriefingModal
          expedition={activeBriefing}
          onClose={() => setActiveBriefing(null)}
          onLaunchSolarSystem={onLaunchSolarSystem}
          onLaunchSevenWonders={onLaunchSevenWonders}
          onLaunchTraditionalHouses={onLaunchTraditionalHouses}
          onLaunchMusicalInstruments={onLaunchMusicalInstruments}
        />
      )}
    </div>
  );
}

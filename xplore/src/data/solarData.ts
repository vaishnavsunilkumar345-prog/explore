export interface BodyMetric {
  label: string;
  value: string;
}

export interface BodyFact {
  k: string;
  v: string;
}

export interface HistoryMilestone {
  year: string;
  title: string;
  desc: string;
}

export interface MoonData {
  id: string;
  name: string;
  radius: number;
  dist: number;
  speed: number;
  inclination: number;
  color: string;
  irregular?: boolean;
  textureKind:
    | 'luna'
    | 'phobos'
    | 'deimos'
    | 'io'
    | 'europa'
    | 'ganymede'
    | 'callisto'
    | 'titan'
    | 'enceladus'
    | 'titania'
    | 'triton'
    | 'charon'
    | 'icy';
  diameter: string;
  period: string;
  gravity: string;
  desc: string;
}

export interface CelestialBody {
  id: string;
  name: string;
  category: 'star' | 'planet' | 'dwarf' | 'comet';
  type: string;
  color: string;
  glow: string;
  atmosphereColor?: string;
  atmosphereOpacity?: number;
  radius: number;
  /** Semi-major axis in scene units */
  orbitRadius: number;
  /** Orbital eccentricity (0 = circular, >0 = elliptical) */
  eccentricity: number;
  /** Orbital inclination in radians */
  inclination: number;
  /** Longitude of ascending node in radians */
  ascendingNode?: number;
  orbitSpeed: number;
  /** Axial rotation speed in rad/s */
  rotationSpeed: number;
  /** Axial tilt in degrees */
  tilt: number;
  hasRings?: boolean;
  ringStyle?: 'saturn' | 'uranus' | 'jupiter';
  summary: string;
  metrics: BodyMetric[];
  facts: BodyFact[];
  history: HistoryMilestone[];
  moons: MoonData[];
}

export const SOLAR_DATA: CelestialBody[] = [
  {
    id: 'sun',
    name: 'Sun',
    category: 'star',
    type: 'G2V Main-Sequence Star',
    color: '#FDB813',
    glow: '#F59E0B',
    radius: 18,
    orbitRadius: 0,
    eccentricity: 0,
    inclination: 0,
    orbitSpeed: 0,
    rotationSpeed: 0.12,
    tilt: 7.25,
    summary:
      'The gravitational and radiative anchor of our solar system, holding 99.86% of its total mass and fusing roughly 600 million tons of hydrogen into helium every second inside a 15-million-kelvin core.',
    metrics: [
      { label: 'Diameter', value: '1,392,700 km' },
      { label: 'Core Temp', value: '15,000,000 °C' },
      { label: 'Photosphere', value: '5,500 °C' },
      { label: 'Corona Temp', value: '1–2M °C' },
      { label: 'Surface Gravity', value: '274.0 m/s²' },
      { label: 'Galactic Orbit', value: '230M yrs' },
    ],
    facts: [
      { k: 'Composition', v: '73.46% H, 24.85% He, 1.69% Heavy' },
      { k: 'Mass', v: '1.989 × 10³⁰ kg (333,000× Earth)' },
      { k: 'Equatorial Rotation', v: '25.05 Earth days' },
      { k: 'Escape Velocity', v: '617.7 km/s' },
      { k: 'Age', v: '4.603 billion years' },
    ],
    history: [
      {
        year: '1610',
        title: 'Telescopic Sunspot Observations',
        desc: 'Galileo Galilei and Thomas Harriot independently tracked sunspots across the solar disk, proving the Sun rotates.',
      },
      {
        year: '1859',
        title: 'Carrington Event Solar Flare',
        desc: 'Richard Carrington recorded the brightest solar flare in history, triggering global telegraph disruptions and tropical auroras.',
      },
      {
        year: '1995',
        title: 'SOHO Space Observatory',
        desc: 'ESA and NASA launched the Solar and Heliospheric Observatory to continuously monitor coronal mass ejections and solar oscillations.',
      },
      {
        year: '2018',
        title: 'Parker Solar Probe',
        desc: 'Became the first spacecraft to fly directly through the Sun’s upper corona, measuring solar wind acceleration up close.',
      },
    ],
    moons: [],
  },
  {
    id: 'mercury',
    name: 'Mercury',
    category: 'planet',
    type: 'Terrestrial Planet',
    color: '#A5A19D',
    glow: '#78716C',
    radius: 2.3,
    orbitRadius: 42,
    eccentricity: 0.205,
    inclination: 0.122,
    ascendingNode: 0.84,
    orbitSpeed: 0.42,
    rotationSpeed: 0.04,
    tilt: 0.03,
    summary:
      'The smallest and innermost planet, racing around the Sun every 88 days on an eccentric orbit. Its ancient, airless silicate crust is scarred by impact basins like Caloris Planitia and colossal cooling scarps above a massive metallic iron core.',
    metrics: [
      { label: 'Distance', value: '0.39 AU' },
      { label: 'Orbital Speed', value: '47.36 km/s' },
      { label: 'Orbital Period', value: '87.97 days' },
      { label: 'Solar Day', value: '176 Earth days' },
      { label: 'Surface Gravity', value: '3.70 m/s²' },
      { label: 'Surface Temp', value: '-180 to 430 °C' },
    ],
    facts: [
      { k: 'Equatorial Diameter', v: '4,879 km' },
      { k: 'Mass', v: '3.30 × 10²³ kg (0.055× Earth)' },
      { k: 'Axial Tilt', v: '0.034°' },
      { k: 'Escape Velocity', v: '4.25 km/s' },
      { k: 'Atmosphere', v: 'Surface-bound exosphere (O₂, Na, H₂)' },
    ],
    history: [
      {
        year: '1974',
        title: 'Mariner 10 Three-Flyby Tour',
        desc: 'First spacecraft to visit Mercury, revealing a heavily cratered Moon-like world with a surprising intrinsic magnetic field.',
      },
      {
        year: '2011',
        title: 'MESSENGER Enters Orbit',
        desc: 'Spent four years mapping 100% of Mercury’s surface and confirming water-ice deposits in permanently shadowed polar craters.',
      },
      {
        year: '2018',
        title: 'BepiColombo Launch',
        desc: 'Joint ESA/JAXA dual-orbiter mission executing multiple gravity assists before entering Mercury orbit.',
      },
    ],
    moons: [],
  },
  {
    id: 'venus',
    name: 'Venus',
    category: 'planet',
    type: 'Terrestrial Planet',
    color: '#E8C37A',
    glow: '#D97706',
    atmosphereColor: '#FDE68A',
    atmosphereOpacity: 0.35,
    radius: 3.6,
    orbitRadius: 62,
    eccentricity: 0.007,
    inclination: 0.059,
    ascendingNode: 1.34,
    orbitSpeed: 0.28,
    rotationSpeed: -0.02,
    tilt: 177.4,
    summary:
      'Earth’s structural twin in size and mass, shrouded beneath thick sulfuric-acid clouds and a crushing 92-bar carbon dioxide atmosphere. A runaway greenhouse effect makes its volcanic basaltic surface hotter than Mercury.',
    metrics: [
      { label: 'Distance', value: '0.72 AU' },
      { label: 'Orbital Speed', value: '35.02 km/s' },
      { label: 'Orbital Period', value: '224.7 days' },
      { label: 'Rotation', value: '243 d (retro)' },
      { label: 'Surface Gravity', value: '8.87 m/s²' },
      { label: 'Mean Temp', value: '464 °C' },
    ],
    facts: [
      { k: 'Equatorial Diameter', v: '12,104 km' },
      { k: 'Mass', v: '4.87 × 10²⁴ kg (0.815× Earth)' },
      { k: 'Axial Tilt', v: '177.36° (retrograde spin)' },
      { k: 'Surface Pressure', v: '92 bar (92× Earth)' },
      { k: 'Atmosphere', v: '96.5% CO₂, 3.5% N₂, H₂SO₄ clouds' },
    ],
    history: [
      {
        year: '1962',
        title: 'Mariner 2 Flyby',
        desc: 'First successful interplanetary flyby in history, confirming Venus’s scorching surface temperatures via microwave radiometry.',
      },
      {
        year: '1970',
        title: 'Venera 7 Soft Landing',
        desc: 'Soviet lander became the first human probe to transmit live telemetry from the surface of another planet.',
      },
      {
        year: '1982',
        title: 'Venera 13 Color Panorama',
        desc: 'Survived 127 minutes under 89 atm pressure and 457 °C heat, returning the first color photographs of Venusian basalt.',
      },
      {
        year: '1990',
        title: 'Magellan Radar Mapping',
        desc: 'Penetrated Venus’s opaque cloud deck with synthetic aperture radar, mapping 98% of its volcanic plains and Maxwell Montes.',
      },
    ],
    moons: [],
  },
  {
    id: 'earth',
    name: 'Earth',
    category: 'planet',
    type: 'Terrestrial Planet',
    color: '#3B82F6',
    glow: '#60A5FA',
    atmosphereColor: '#60A5FA',
    atmosphereOpacity: 0.42,
    radius: 3.9,
    orbitRadius: 86,
    eccentricity: 0.017,
    inclination: 0.0,
    ascendingNode: 0,
    orbitSpeed: 0.21,
    rotationSpeed: 0.65,
    tilt: 23.44,
    summary:
      'Our home world: an active tectonic ocean planet protected by a dipolar magnetosphere and nitrogen-oxygen atmosphere within the Sun’s habitable zone—the only known world supporting liquid surface oceans and life.',
    metrics: [
      { label: 'Distance', value: '1.00 AU' },
      { label: 'Orbital Speed', value: '29.78 km/s' },
      { label: 'Orbital Period', value: '365.25 days' },
      { label: 'Sidereal Day', value: '23h 56m 4s' },
      { label: 'Surface Gravity', value: '9.81 m/s²' },
      { label: 'Mean Temp', value: '15 °C' },
    ],
    facts: [
      { k: 'Equatorial Diameter', v: '12,756 km' },
      { k: 'Mass', v: '5.972 × 10²⁴ kg' },
      { k: 'Axial Tilt', v: '23.44°' },
      { k: 'Surface Coverage', v: '71% liquid water oceans' },
      { k: 'Atmosphere', v: '78% N₂, 21% O₂, 0.93% Ar' },
    ],
    history: [
      {
        year: '1957',
        title: 'Sputnik 1 & Space Age',
        desc: 'First artificial satellite entered low Earth orbit, inaugurating orbital Earth observation and spaceflight.',
      },
      {
        year: '1968',
        title: 'Apollo 8 Earthrise',
        desc: 'Astronauts orbiting the Moon captured the iconic color photograph of Earth rising above the lunar horizon.',
      },
      {
        year: '1990',
        title: 'Voyager 1 Pale Blue Dot',
        desc: 'From 6 billion km away, Voyager 1 turned back to capture Earth suspended inside a beam of scattered sunlight.',
      },
      {
        year: '2015',
        title: 'DSCOVR L1 Climate Watch',
        desc: 'Stationed at the Sun-Earth L1 point 1.5 million km away for continuous sunlit full-disc planetary monitoring.',
      },
    ],
    moons: [
      {
        id: 'moon',
        name: 'The Moon',
        radius: 1.05,
        dist: 9.2,
        speed: 1.35,
        inclination: 0.09,
        color: '#CBD5E1',
        textureKind: 'luna',
        diameter: '3,474 km',
        period: '27.32 days',
        gravity: '1.62 m/s²',
        desc: 'Earth’s tidally locked natural satellite formed ~4.5 billion years ago, stabilizing Earth’s axial tilt and driving ocean tides.',
      },
    ],
  },
  {
    id: 'mars',
    name: 'Mars',
    category: 'planet',
    type: 'Terrestrial Planet',
    color: '#E05A47',
    glow: '#EA580C',
    atmosphereColor: '#FDBA74',
    atmosphereOpacity: 0.22,
    radius: 2.75,
    orbitRadius: 114,
    eccentricity: 0.093,
    inclination: 0.032,
    ascendingNode: 0.86,
    orbitSpeed: 0.15,
    rotationSpeed: 0.62,
    tilt: 25.19,
    summary:
      'A cold desert world tinted by iron oxide regolith, crowned by seasonal carbon-dioxide polar ice caps, the 21.9-km Olympus Mons shield volcano, and the 4,000-km Valles Marineris canyon system.',
    metrics: [
      { label: 'Distance', value: '1.52 AU' },
      { label: 'Orbital Speed', value: '24.07 km/s' },
      { label: 'Orbital Period', value: '687 days' },
      { label: 'Martian Sol', value: '24h 37m 22s' },
      { label: 'Surface Gravity', value: '3.72 m/s²' },
      { label: 'Mean Temp', value: '-65 °C' },
    ],
    facts: [
      { k: 'Equatorial Diameter', v: '6,792 km' },
      { k: 'Mass', v: '6.42 × 10²³ kg (0.107× Earth)' },
      { k: 'Axial Tilt', v: '25.19°' },
      { k: 'Escape Velocity', v: '5.03 km/s' },
      { k: 'Atmosphere', v: '95.3% CO₂, 2.6% N₂, 1.9% Ar (6 mbar)' },
    ],
    history: [
      {
        year: '1971',
        title: 'Mariner 9 Global Mapping',
        desc: 'First spacecraft to orbit another planet, discovering Olympus Mons, Valles Marineris, and dried river channels.',
      },
      {
        year: '1976',
        title: 'Viking 1 & 2 Landers',
        desc: 'Conducted the first sustained surface weather, imagery, and soil chemistry experiments on Mars.',
      },
      {
        year: '2012',
        title: 'Curiosity in Gale Crater',
        desc: 'Confirmed ancient freshwater lakebeds and organic carbon molecules capable of supporting past microbial life.',
      },
      {
        year: '2021',
        title: 'Perseverance & Ingenuity',
        desc: 'Cored Jezero Crater delta rocks and achieved the first controlled powered aerodynamic flight on another planet.',
      },
    ],
    moons: [
      {
        id: 'phobos',
        name: 'Phobos',
        radius: 0.55,
        dist: 5.5,
        speed: 2.2,
        inclination: 0.02,
        color: '#9CA3AF',
        irregular: true,
        textureKind: 'phobos',
        diameter: '22.5 km',
        period: '7.66 hrs',
        gravity: '0.0057 m/s²',
        desc: 'Innermost Martian moon dominated by Stickney Crater; orbits faster than Mars rotates and spirals slowly inward.',
      },
      {
        id: 'deimos',
        name: 'Deimos',
        radius: 0.42,
        dist: 8.2,
        speed: 1.25,
        inclination: 0.03,
        color: '#94A3B8',
        irregular: true,
        textureKind: 'deimos',
        diameter: '12.4 km',
        period: '30.3 hrs',
        gravity: '0.003 m/s²',
        desc: 'Small, dust-blanketed outer moon of Mars likely captured from the main asteroid belt.',
      },
    ],
  },
  {
    id: 'ceres',
    name: 'Ceres',
    category: 'dwarf',
    type: 'Dwarf Planet · Asteroid Belt',
    color: '#9CA3AF',
    glow: '#6B7280',
    radius: 1.55,
    orbitRadius: 142,
    eccentricity: 0.076,
    inclination: 0.185,
    ascendingNode: 1.4,
    orbitSpeed: 0.105,
    rotationSpeed: 0.95,
    tilt: 4.0,
    summary:
      'The largest body in the main Asteroid Belt between Mars and Jupiter, accounting for nearly a third of the belt’s total mass. Features bright sodium-carbonate salt domes inside Occator Crater from briny cryovolcanism.',
    metrics: [
      { label: 'Distance', value: '2.77 AU' },
      { label: 'Orbital Speed', value: '17.90 km/s' },
      { label: 'Orbital Period', value: '4.60 yrs' },
      { label: 'Rotation Day', value: '9h 04m' },
      { label: 'Surface Gravity', value: '0.28 m/s²' },
      { label: 'Mean Temp', value: '-105 °C' },
    ],
    facts: [
      { k: 'Mean Diameter', v: '939.4 km' },
      { k: 'Mass', v: '9.38 × 10²⁰ kg' },
      { k: 'Region', v: 'Main Asteroid Belt (2.2–3.2 AU)' },
      { k: 'Interior', v: 'Rocky core + hydrated icy mantle' },
      { k: 'Bright Spots', v: 'Cerealia Facula (sodium carbonate)' },
    ],
    history: [
      {
        year: '1801',
        title: 'Discovered by Giuseppe Piazzi',
        desc: 'Initially hailed as a missing planet between Mars and Jupiter before hundreds of neighboring asteroids were found.',
      },
      {
        year: '2006',
        title: 'Designated Dwarf Planet',
        desc: 'Reclassified alongside Pluto and Eris due to its spherical hydrostatic equilibrium shape.',
      },
      {
        year: '2015',
        title: 'NASA Dawn Orbiter Arrival',
        desc: 'Mapped Ceres at high resolution, uncovering Ahuna Mons ice volcano and subsurface brine deposits.',
      },
    ],
    moons: [],
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    category: 'planet',
    type: 'Gas Giant',
    color: '#D8A373',
    glow: '#D97706',
    atmosphereColor: '#FDBA74',
    atmosphereOpacity: 0.24,
    radius: 8.8,
    orbitRadius: 186,
    eccentricity: 0.049,
    inclination: 0.023,
    ascendingNode: 1.75,
    orbitSpeed: 0.068,
    rotationSpeed: 1.45,
    tilt: 3.13,
    hasRings: true,
    ringStyle: 'jupiter',
    summary:
      'The king of planets—more than twice as massive as all other planets combined. Swirling ammonia clouds race in alternating jet streams around the planet every 10 hours, framing the centuries-old Great Red Spot anticyclone.',
    metrics: [
      { label: 'Distance', value: '5.20 AU' },
      { label: 'Orbital Speed', value: '13.07 km/s' },
      { label: 'Orbital Period', value: '11.86 yrs' },
      { label: 'Rotation Day', value: '9h 55m 30s' },
      { label: 'Cloud Gravity', value: '24.79 m/s²' },
      { label: '1-Bar Temp', value: '-110 °C' },
    ],
    facts: [
      { k: 'Equatorial Diameter', v: '142,984 km' },
      { k: 'Mass', v: '1.898 × 10²⁷ kg (317.8× Earth)' },
      { k: 'Axial Tilt', v: '3.13°' },
      { k: 'Known Moons', v: '95 confirmed' },
      { k: 'Atmosphere', v: '89.8% H₂, 10.2% He, NH₃/CH₄ traces' },
    ],
    history: [
      {
        year: '1610',
        title: 'Galilean Moons Discovered',
        desc: 'Galileo Galilei tracked Io, Europa, Ganymede, and Callisto—the first bodies observed orbiting another planet.',
      },
      {
        year: '1979',
        title: 'Voyager 1 & 2 Encounters',
        desc: 'Discovered active sulfur volcanoes on Io, Jupiter’s faint gossamer ring, and lightning in Jovian storms.',
      },
      {
        year: '1995',
        title: 'Galileo Atmospheric Probe',
        desc: 'Entered Jupiter’s cloud tops while the orbiter studied Europa’s subsurface saltwater ocean.',
      },
      {
        year: '2016',
        title: 'Juno Polar Mission',
        desc: 'Mapped Jupiter’s dilute core, intense polar cyclones, and deep gravitational harmonics.',
      },
    ],
    moons: [
      {
        id: 'io',
        name: 'Io',
        radius: 0.95,
        dist: 13.5,
        speed: 1.8,
        inclination: 0.01,
        color: '#FACC15',
        textureKind: 'io',
        diameter: '3,643 km',
        period: '1.77 days',
        gravity: '1.80 m/s²',
        desc: 'Most volcanically active body in the solar system, constantly resurfaced by tidal heating from Jupiter and Europa.',
      },
      {
        id: 'europa',
        name: 'Europa',
        radius: 0.88,
        dist: 16.5,
        speed: 1.32,
        inclination: 0.01,
        color: '#E2E8F0',
        textureKind: 'europa',
        diameter: '3,121 km',
        period: '3.55 days',
        gravity: '1.31 m/s²',
        desc: 'Bright fractured water-ice shell concealing a global subsurface liquid ocean twice the volume of Earth’s oceans.',
      },
      {
        id: 'ganymede',
        name: 'Ganymede',
        radius: 1.25,
        dist: 20.0,
        speed: 0.92,
        inclination: 0.02,
        color: '#94A3B8',
        textureKind: 'ganymede',
        diameter: '5,268 km',
        period: '7.15 days',
        gravity: '1.43 m/s²',
        desc: 'Largest moon in the solar system—larger than planet Mercury—and the only moon with its own magnetosphere.',
      },
      {
        id: 'callisto',
        name: 'Callisto',
        radius: 1.15,
        dist: 24.0,
        speed: 0.62,
        inclination: 0.02,
        color: '#64748B',
        textureKind: 'callisto',
        diameter: '4,820 km',
        period: '16.69 days',
        gravity: '1.24 m/s²',
        desc: 'Ancient, heavily cratered ice-rock world orbiting beyond Jupiter’s primary radiation belts.',
      },
    ],
  },
  {
    id: 'saturn',
    name: 'Saturn',
    category: 'planet',
    type: 'Gas Giant',
    color: '#E5C98B',
    glow: '#CA8A04',
    atmosphereColor: '#FDE68A',
    atmosphereOpacity: 0.2,
    radius: 7.4,
    orbitRadius: 244,
    eccentricity: 0.057,
    inclination: 0.043,
    ascendingNode: 1.98,
    orbitSpeed: 0.045,
    rotationSpeed: 1.32,
    tilt: 26.73,
    hasRings: true,
    ringStyle: 'saturn',
    summary:
      'Jewel of the outer solar system, encircled by an immense 282,000-km-wide ring system of pure water-ice particles sculpted by shepherd moons, and crowned at its north pole by a persistent 30,000-km hexagonal jet stream.',
    metrics: [
      { label: 'Distance', value: '9.58 AU' },
      { label: 'Orbital Speed', value: '9.68 km/s' },
      { label: 'Orbital Period', value: '29.45 yrs' },
      { label: 'Rotation Day', value: '10h 33m 38s' },
      { label: 'Cloud Gravity', value: '10.44 m/s²' },
      { label: '1-Bar Temp', value: '-140 °C' },
    ],
    facts: [
      { k: 'Equatorial Diameter', v: '120,536 km' },
      { k: 'Mean Density', v: '0.687 g/cm³ (less than water)' },
      { k: 'Ring Span', v: '282,000 km (A–D Rings)' },
      { k: 'Known Moons', v: '146 confirmed' },
      { k: 'Atmosphere', v: '96.3% H₂, 3.25% He' },
    ],
    history: [
      {
        year: '1610',
        title: 'Galileo Spots "Handles"',
        desc: 'Through early optics, Galileo mistook Saturn’s rings for two large flanking companions.',
      },
      {
        year: '1655',
        title: 'Huygens Resolves Rings & Titan',
        desc: 'Christiaan Huygens correctly deduced a thin flat ring surrounding Saturn and discovered its giant moon Titan.',
      },
      {
        year: '2004',
        title: 'Cassini-Huygens Mission',
        desc: 'Studied Saturn for 13 years, landing Huygens on Titan and discovering cryo-geysers venting from Enceladus.',
      },
    ],
    moons: [
      {
        id: 'enceladus',
        name: 'Enceladus',
        radius: 0.65,
        dist: 17.0,
        speed: 1.65,
        inclination: 0.01,
        color: '#F8FAFC',
        textureKind: 'enceladus',
        diameter: '504 km',
        period: '1.37 days',
        gravity: '0.113 m/s²',
        desc: 'Reflective icy moon erupting plumes of water vapor and organic molecules from a warm global subsurface ocean.',
      },
      {
        id: 'titan',
        name: 'Titan',
        radius: 1.25,
        dist: 22.0,
        speed: 0.92,
        inclination: 0.02,
        color: '#F59E0B',
        textureKind: 'titan',
        diameter: '5,150 km',
        period: '15.95 days',
        gravity: '1.35 m/s²',
        desc: 'Only moon with a dense nitrogen atmosphere (1.45 bar) and liquid methane-ethane lakes, rivers, and rain.',
      },
    ],
  },
  {
    id: 'uranus',
    name: 'Uranus',
    category: 'planet',
    type: 'Ice Giant',
    color: '#7DD3FC',
    glow: '#38BDF8',
    atmosphereColor: '#67E8F9',
    atmosphereOpacity: 0.28,
    radius: 5.0,
    orbitRadius: 300,
    eccentricity: 0.046,
    inclination: 0.013,
    ascendingNode: 1.29,
    orbitSpeed: 0.028,
    rotationSpeed: -0.88,
    tilt: 97.77,
    hasRings: true,
    ringStyle: 'uranus',
    summary:
      'An ice giant composed predominantly of water, ammonia, and methane ices beneath a tranquil cyan hydrogen-helium atmosphere. Its extreme 97.77° axial tilt causes it to roll sideways with 42-year-long polar summers and winters.',
    metrics: [
      { label: 'Distance', value: '19.22 AU' },
      { label: 'Orbital Speed', value: '6.80 km/s' },
      { label: 'Orbital Period', value: '84.02 yrs' },
      { label: 'Rotation Day', value: '17h 14m (retro)' },
      { label: 'Cloud Gravity', value: '8.69 m/s²' },
      { label: '1-Bar Temp', value: '-195 °C' },
    ],
    facts: [
      { k: 'Equatorial Diameter', v: '51,118 km' },
      { k: 'Mass', v: '8.68 × 10²⁵ kg (14.5× Earth)' },
      { k: 'Axial Tilt', v: '97.77° (sideways)' },
      { k: 'Known Moons', v: '28 confirmed' },
      { k: 'Atmosphere', v: '82.5% H₂, 15.2% He, 2.3% CH₄' },
    ],
    history: [
      {
        year: '1781',
        title: 'William Herschel Discovery',
        desc: 'First planet discovered with a telescope, doubling the known boundaries of the solar system overnight.',
      },
      {
        year: '1977',
        title: 'Rings Detected by Occultation',
        desc: 'Kuiper Airborne Observatory detected Uranus’s narrow dark ring system as it passed in front of a background star.',
      },
      {
        year: '1986',
        title: 'Voyager 2 Flyby',
        desc: 'Only spacecraft to visit Uranus, uncovering 10 moons, two new rings, and a severely tilted off-center magnetosphere.',
      },
    ],
    moons: [
      {
        id: 'titania',
        name: 'Titania',
        radius: 0.78,
        dist: 10.5,
        speed: 1.25,
        inclination: 0.02,
        color: '#CBD5E1',
        textureKind: 'titania',
        diameter: '1,578 km',
        period: '8.71 days',
        gravity: '0.379 m/s²',
        desc: 'Uranus’s largest moon, carved by 1,500-km-long Messina Chasmata fault canyons.',
      },
      {
        id: 'oberon',
        name: 'Oberon',
        radius: 0.72,
        dist: 13.8,
        speed: 0.85,
        inclination: 0.03,
        color: '#94A3B8',
        textureKind: 'icy',
        diameter: '1,523 km',
        period: '13.46 days',
        gravity: '0.346 m/s²',
        desc: 'Outermost major Uranian moon marked by ancient dark carbonaceous crater floors.',
      },
    ],
  },
  {
    id: 'neptune',
    name: 'Neptune',
    category: 'planet',
    type: 'Ice Giant',
    color: '#3B82F6',
    glow: '#2563EB',
    atmosphereColor: '#3B82F6',
    atmosphereOpacity: 0.34,
    radius: 4.85,
    orbitRadius: 348,
    eccentricity: 0.009,
    inclination: 0.031,
    ascendingNode: 2.29,
    orbitSpeed: 0.02,
    rotationSpeed: 0.96,
    tilt: 28.32,
    summary:
      'The outermost major planet and windiest world in the solar system, swept by supersonic 2,100 km/h storms and bright methane-ice cirrus clouds across a deep azure atmosphere 30 astronomical units from the Sun.',
    metrics: [
      { label: 'Distance', value: '30.05 AU' },
      { label: 'Orbital Speed', value: '5.43 km/s' },
      { label: 'Orbital Period', value: '164.8 yrs' },
      { label: 'Rotation Day', value: '16h 06m' },
      { label: 'Cloud Gravity', value: '11.15 m/s²' },
      { label: '1-Bar Temp', value: '-200 °C' },
    ],
    facts: [
      { k: 'Equatorial Diameter', v: '49,528 km' },
      { k: 'Mass', v: '1.024 × 10²⁶ kg (17.1× Earth)' },
      { k: 'Peak Winds', v: '2,100 km/h (supersonic)' },
      { k: 'Known Moons', v: '16 confirmed' },
      { k: 'Atmosphere', v: '80% H₂, 19% He, 1.5% CH₄' },
    ],
    history: [
      {
        year: '1846',
        title: 'Predicted by Mathematics',
        desc: 'Urbain Le Verrier and John Couch Adams computed Neptune’s location from perturbations in Uranus’s orbit before Johann Galle observed it.',
      },
      {
        year: '1989',
        title: 'Voyager 2 & Great Dark Spot',
        desc: 'Captured close-up imagery of Neptune’s azure storm systems, faint rings, and nitrogen geysers erupting on Triton.',
      },
      {
        year: '2011',
        title: 'First Full Orbit Completed',
        desc: 'Neptune completed its very first 165-year orbit around the Sun since its discovery in 1846.',
      },
    ],
    moons: [
      {
        id: 'triton',
        name: 'Triton',
        radius: 0.92,
        dist: 11.2,
        speed: -1.15,
        inclination: 0.4,
        color: '#E2E8F0',
        textureKind: 'triton',
        diameter: '2,707 km',
        period: '5.88 days (retro)',
        gravity: '0.779 m/s²',
        desc: 'Retrograde Kuiper Belt capture featuring pink nitrogen frost plains and active cryovolcanic nitrogen geysers.',
      },
    ],
  },
  {
    id: 'pluto',
    name: 'Pluto',
    category: 'dwarf',
    type: 'Dwarf Planet · Kuiper Belt',
    color: '#D6C4B0',
    glow: '#A8A29E',
    atmosphereColor: '#93C5FD',
    atmosphereOpacity: 0.16,
    radius: 1.75,
    orbitRadius: 392,
    eccentricity: 0.249,
    inclination: 0.299,
    ascendingNode: 1.92,
    orbitSpeed: 0.014,
    rotationSpeed: -0.25,
    tilt: 122.5,
    summary:
      'A geologically active icy dwarf planet in the Kuiper Belt showcasing the vast heart-shaped Sputnik Planitia nitrogen-ice glacier, towering water-ice mountain ranges, reddish tholin terrains, and a binary dance with Charon.',
    metrics: [
      { label: 'Distance', value: '39.48 AU' },
      { label: 'Orbital Speed', value: '4.74 km/s' },
      { label: 'Orbital Period', value: '247.9 yrs' },
      { label: 'Rotation Day', value: '6.39 days (retro)' },
      { label: 'Surface Gravity', value: '0.62 m/s²' },
      { label: 'Surface Temp', value: '-229 °C' },
    ],
    facts: [
      { k: 'Diameter', v: '2,377 km' },
      { k: 'Mass', v: '1.30 × 10²² kg' },
      { k: 'Orbital Inclination', v: '17.16° to ecliptic' },
      { k: 'Region', v: 'Kuiper Belt (30–50 AU)' },
      { k: 'Atmosphere', v: 'Tenuous N₂, CH₄, CO haze' },
    ],
    history: [
      {
        year: '1930',
        title: 'Discovered at Lowell Observatory',
        desc: 'Clyde Tombaugh identified Pluto by comparing photographic plates of Gemini with a blink comparator.',
      },
      {
        year: '1978',
        title: 'Charon Discovered',
        desc: 'James Christy spotted Pluto’s massive companion moon, revealing Pluto’s true small mass.',
      },
      {
        year: '2006',
        title: 'Reclassified as Dwarf Planet',
        desc: 'Following the discovery of Eris and hundreds of Kuiper Belt objects, the IAU established the dwarf planet class.',
      },
      {
        year: '2015',
        title: 'New Horizons Historic Flyby',
        desc: 'Revealed Pluto’s young convecting nitrogen glaciers in Tombaugh Regio and multi-layered blue atmospheric haze.',
      },
    ],
    moons: [
      {
        id: 'charon',
        name: 'Charon',
        radius: 0.72,
        dist: 5.2,
        speed: 1.05,
        inclination: 0.01,
        color: '#94A3B8',
        textureKind: 'charon',
        diameter: '1,212 km',
        period: '6.39 days',
        gravity: '0.288 m/s²',
        desc: 'Half the diameter of Pluto—both worlds orbit a shared barycenter outside Pluto in mutual tidal lock.',
      },
      {
        id: 'nix',
        name: 'Nix',
        radius: 0.34,
        dist: 7.8,
        speed: 0.65,
        inclination: 0.04,
        color: '#CBD5E1',
        irregular: true,
        textureKind: 'icy',
        diameter: '49.8 km',
        period: '24.9 days',
        gravity: '0.005 m/s²',
        desc: 'Small chaotic-tumbling icy moon discovered by Hubble in 2005 with a reddish surface crater.',
      },
    ],
  },
  {
    id: 'halley',
    name: "Halley's Comet",
    category: 'comet',
    type: 'Short-Period Comet · 1P/Halley',
    color: '#93C5FD',
    glow: '#38BDF8',
    radius: 0.95,
    orbitRadius: 218,
    eccentricity: 0.78,
    inclination: 0.31,
    ascendingNode: 1.02,
    orbitSpeed: -0.055,
    rotationSpeed: 0.4,
    tilt: 0,
    summary:
      'The most famous periodic comet in human history, returning to the inner solar system every ~76 years on a retrograde, highly elliptical orbit. Outgassing water, CO, and silicate dust creates its luminous coma and dual ion/dust tails.',
    metrics: [
      { label: 'Perihelion', value: '0.586 AU' },
      { label: 'Aphelion', value: '35.1 AU' },
      { label: 'Orbital Period', value: '75.3 yrs' },
      { label: 'Eccentricity', value: '0.967 (retro)' },
      { label: 'Nucleus Size', value: '15 × 8 km' },
      { label: 'Next Return', value: 'July 2061' },
    ],
    facts: [
      { k: 'Designation', v: '1P/Halley' },
      { k: 'Peak Velocity', v: '54.55 km/s at perihelion' },
      { k: 'Composition', v: 'Water ice, CO, CH₄, dark organics' },
      { k: 'Albedo', v: '0.04 (darker than coal)' },
      { k: 'Associated Showers', v: 'Eta Aquariids & Orionids' },
    ],
    history: [
      {
        year: '240 BCE',
        title: 'Earliest Recorded Sightings',
        desc: 'Chinese astronomers in the Records of the Grand Historian documented Halley’s bright apparition across the sky.',
      },
      {
        year: '1705',
        title: 'Edmond Halley’s Prediction',
        desc: 'Calculated that comets of 1531, 1607, and 1682 were the same body returning periodically—proving Newton’s gravity.',
      },
      {
        year: '1986',
        title: 'Halley Armada & Giotto Flyby',
        desc: 'ESA’s Giotto probe flew within 596 km of the icy nucleus, capturing the first close-up images of active cometary jets.',
      },
    ],
    moons: [],
  },
  {
    id: 'halebopp',
    name: 'Comet Hale-Bopp',
    category: 'comet',
    type: 'Long-Period Comet · C/1995 O1',
    color: '#FDE68A',
    glow: '#F59E0B',
    radius: 1.15,
    orbitRadius: 278,
    eccentricity: 0.72,
    inclination: -0.58,
    ascendingNode: 4.9,
    orbitSpeed: 0.036,
    rotationSpeed: 0.3,
    tilt: 0,
    summary:
      'One of the brightest and largest comets of the twentieth century—nicknamed the Great Comet of 1997—visible to the naked eye for a record 18 months thanks to an unusually massive ~60-km icy nucleus.',
    metrics: [
      { label: 'Perihelion', value: '0.914 AU' },
      { label: 'Aphelion', value: '~370 AU' },
      { label: 'Orbital Period', value: '~2,533 yrs' },
      { label: 'Nucleus Size', value: '~60 km' },
      { label: 'Inclination', value: '89.4° (near polar)' },
      { label: 'Peak Magnitude', value: '-1.8 mag' },
    ],
    facts: [
      { k: 'Designation', v: 'C/1995 O1 (Hale-Bopp)' },
      { k: 'Discovery', v: 'July 23, 1995 (Alan Hale & Thomas Bopp)' },
      { k: 'Tail Types', v: 'Blue ionized CO⁺, yellow dust, sodium' },
      { k: 'Origin', v: 'Oort Cloud' },
    ],
    history: [
      {
        year: '1995',
        title: 'Independent Amateur Discovery',
        desc: 'Spotted beyond Jupiter’s orbit at 7.2 AU—already bright with an active coma.',
      },
      {
        year: '1997',
        title: 'Great Comet Apparition',
        desc: 'Blazed across northern skies for 18 months, revealing a rare third sodium-atom tail alongside its ion and dust tails.',
      },
    ],
    moons: [],
  },
];

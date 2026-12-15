export interface ExpeditionStat {
  label: string;
  value: string;
}

export interface ExpeditionItem {
  id: string;
  index: string;
  title: string;
  domain: string;
  availability: 'Interactive 3D Live' | 'Field Briefing';
  image: string;
  imageAlt: string;
  summary: string;
  description: string;
  stats: ExpeditionStat[];
  highlights: string[];
  linkedBodyId?: string;
}

export const EXPEDITIONS: ExpeditionItem[] = [
  {
    id: 'solar-system',
    index: '01',
    title: 'Solar System',
    domain: 'Planetary Astronomy · Orbital Mechanics',
    availability: 'Interactive 3D Live',
    image: '/src/assets/images/hero_solar_system_1797297132361.jpg',
    imageAlt:
      'Solar System planets including Earth and ringed Saturn illuminated by the Sun against the Milky Way',
    summary:
      'Real-time 3D WebGL simulation of our Sun, eight planets, Ceres, Pluto, 14 major moons, 2,000 belt asteroids, and active comets.',
    description:
      'Navigate freely in 360 degrees around the Sun and every planetary system. Inspect procedural continents, night-side city lights, Saturn’s Cassini Division rings, and active comet tails alongside mission history.',
    stats: [
      { label: 'Tracked Bodies', value: '13 Worlds' },
      { label: 'Natural Moons', value: '14 Satellites' },
      { label: 'Belt Objects', value: '2,000 Instanced' },
      { label: 'Span', value: '39.5 AU' },
    ],
    highlights: [
      'Keplerian elliptical orbits with axial tilt and real-time solar illumination',
      'Enlarged 360-degree close-up inspection on click with full mission timelines',
      'Main Asteroid Belt, Kuiper Belt, Halley’s Comet, and Comet Hale-Bopp',
    ],
    linkedBodyId: undefined,
  },
  {
    id: 'seven-wonders',
    index: '02',
    title: 'Seven Wonders of the World',
    domain: 'Global Heritage · 3D Architecture & Geodesic Distances',
    availability: 'Interactive 3D Live',
    image: '/src/assets/images/expedition_seven_wonders_1797297650936.jpg',
    imageAlt:
      'Photorealistic architectural panorama featuring Taj Mahal, Roman Colosseum, Petra Treasury, and Machu Picchu',
    summary:
      'Explore photorealistic animated 3D reconstructions of all seven world wonders with 360-degree camera freedom, full historical timelines, and exact Earth geodesic distances.',
    description:
      'Orbit a real-world geographic Earth globe tracing exact distances between all seven landmarks, then enter each site in full 3D motion—from Chichén Itzá’s equinox serpent shadow to Taj Mahal’s reflecting fountains.',
    stats: [
      { label: 'Wonders in 3D', value: '7 Monuments' },
      { label: 'Global Circuit', value: '26,768 km' },
      { label: 'Rotation Freedom', value: '360° Free' },
      { label: 'Time Modes', value: 'Day · Dusk' },
    ],
    highlights: [
      'Real-world Haversine distance arcs & interactive matrix linking every wonder across continents',
      'Multi-part animated 3D monuments with water ripples, drifting valley mist, lantern glow & circling birds',
      'Complete chronological histories spanning ancient origins, engineering, rediscovery, and conservation',
    ],
  },
  {
    id: 'traditional-houses',
    index: '03',
    title: 'Traditional Houses of the World',
    domain: 'Vernacular Architecture · Cultural History & Geography',
    availability: 'Interactive 3D Live',
    image: '/assets/aistudio/image_cf088edd.png',
    imageAlt:
      'Authentic wooden Swiss Alpine chalet with stone chimney and slate roof set against green mountain slopes',
    summary:
      'Explore photorealistic 3D vernacular homes from ten cultures across five continents—from Plains Teepees and Arctic Igloos to Swiss Chalets, Japanese Minka, and Toraja Tongkonan.',
    description:
      'Inspect how climate, local timber, stone, snow, woven reed, and felt shaped iconic human dwellings across centuries. Rotate 360 degrees around every house, switch between Daylight, Golden Hour, and Twilight, and trace when and where each tradition arose.',
    stats: [
      { label: 'Houses in 3D', value: '10 Dwellings' },
      { label: 'Global Reach', value: '5 Continents' },
      { label: 'Rotation Freedom', value: '360° Free' },
      { label: 'Time Modes', value: 'Day · Gold · Dusk' },
    ],
    highlights: [
      'Full 360° photorealistic 3D reconstructions of Teepee, Igloo, Palloza, Swiss Chalet, Trulli, Palafitos, Zulu iQugu, Yurt/Ger, Minka & Tongkonan',
      'Detailed timelines explaining when each dwelling evolved, where it is built, and how local climate shaped its structure',
      'Living animated detail including hearth smoke, alpine breeze, fjord ripples, swaying steppe grass, and birds',
    ],
  },
  {
    id: 'musical-instruments',
    index: '04',
    title: 'Musical Instruments of the World',
    domain: 'Acoustics · Organology & Cultural Heritage',
    availability: 'Interactive 3D Live',
    image: '/assets/expedition_musical_instruments.jpg',
    imageAlt:
      'Concert stage displaying cello, brass euphonium, accordion, sunburst electric bass guitar, banjo, clarinet, bronze cymbals, bamboo flute, and drum kit',
    summary:
      'Inspect all 10 iconic instruments in interactive 360° 3D motion, explore their complete history and legendary performers, and hear live synthesized musical samples.',
    description:
      'Step onto an acoustic 3D concert stage featuring Accordion, Banjo, Bass Guitar, Clarinet, Euphonium, Bongo, Cello, Cymbal, Flute, and Drum Kit. Rotate every instrument in 360°, read its full historical evolution and famous players, and press Play Sound to hear each instrument perform.',
    stats: [
      { label: 'Instruments', value: '10 in 3D' },
      { label: 'Live Audio', value: '10 Samples' },
      { label: 'Rotation Freedom', value: '360° Free' },
      { label: 'Stage Modes', value: '3 Lighting' },
    ],
    highlights: [
      'Full 360° animated 3D models for Accordion, Banjo, Bass Guitar, Clarinet, Euphonium, Bongo, Cello, Cymbal, Flute & Drum Kit',
      'Built-in Web Audio API musical synthesizer letting you hear a characteristic short phrase played by any instrument',
      'Complete chronological histories alongside famous virtuosos and legends who popularized each instrument',
    ],
  },
  {
    id: 'earth-biosphere',
    index: '05',
    title: 'Earth Biosphere & Atmosphere',
    domain: 'Planetary Science · Climate Systems',
    availability: 'Field Briefing',
    image: '/src/assets/images/realm_earth_biosphere_1797297133219.jpg',
    imageAlt:
      'Orbital view of Earth horizon showing swirling cyclone clouds, oceans, and blue Rayleigh atmosphere',
    summary:
      'Tropospheric weather dynamics, ocean thermohaline circulation, and atmospheric Rayleigh scattering from low Earth orbit.',
    description:
      'Examine the thin protective envelope sustaining liquid water and life on Earth—from stratospheric ozone shielding to hurricane cyclogenesis and nocturnal urban light footprints.',
    stats: [
      { label: 'Mean Radius', value: '6,371 km' },
      { label: 'Ocean Coverage', value: '71.0 %' },
      { label: 'Sea-Level Pressure', value: '101.3 kPa' },
      { label: 'Kármán Line', value: '100 km' },
    ],
    highlights: [
      'Real-time 3D Earth globe with rotating cloud deck and ocean specular reflection available now inside Solar System',
      'Dipolar magnetosphere deflecting high-energy solar wind particles',
      'Nitrogen-oxygen atmospheric composition calibrated at 1.00 AU',
    ],
    linkedBodyId: 'earth',
  },
  {
    id: 'deep-ocean',
    index: '06',
    title: 'Abyssal & Hadal Oceans',
    domain: 'Marine Science · Tectonic Vents',
    availability: 'Field Briefing',
    image: '/src/assets/images/realm_deep_ocean_1797297133073.jpg',
    imageAlt:
      'Deep-sea hydrothermal black smoker chimney illuminated by a research submersible floodlight',
    summary:
      'Hydrothermal black smoker ecosystems, mid-ocean tectonic ridges, and extreme-pressure trenches down to Challenger Deep.',
    description:
      'More than 80% of Earth’s ocean floor remains unmapped at high resolution. Explore how chemosynthetic life thrives around 400 °C volcanic vents miles beneath sunlight’s reach.',
    stats: [
      { label: 'Max Depth', value: '10,935 m' },
      { label: 'Bottom Pressure', value: '1,086 bar' },
      { label: 'Vent Temp', value: 'Up to 407 °C' },
      { label: 'Sunlight Limit', value: '~200 m' },
    ],
    highlights: [
      'Chemosynthetic tube-worm and extremophile colonies independent of photosynthesis',
      'Basaltic oceanic crust formation along 65,000 km of mid-ocean ridges',
      'Analog environments for subsurface oceans on Europa and Enceladus',
    ],
  },
  {
    id: 'galactic-atlas',
    index: '07',
    title: 'Galactic & Deep-Field Atlas',
    domain: 'Extragalactic Astrophysics · Nebulae',
    availability: 'Field Briefing',
    image: '/src/assets/images/realm_galactic_atlas_1797297133130.jpg',
    imageAlt:
      'Deep-field space telescope view of a spiral galaxy with luminous star-forming arms and background galaxies',
    summary:
      'Beyond the heliopause: spiral density waves, stellar nurseries, Sagittarius A*, and the Local Group galaxy cluster.',
    description:
      'Trace our Sun’s 230-million-year galactic orbit around the Milky Way core and survey emission nebulae, globular clusters, and high-redshift galaxies across cosmic time.',
    stats: [
      { label: 'Milky Way Span', value: '105,700 ly' },
      { label: 'Galactic Center', value: '26,670 ly' },
      { label: 'Stellar Population', value: '100–400B' },
      { label: 'Solar Orbit Speed', value: '230 km/s' },
    ],
    highlights: [
      'Orion Spur star-forming region hosting our local stellar neighborhood',
      'Supermassive black hole Sagittarius A* at 4.3 million solar masses',
      'Deep-field infrared spectroscopy revealing early galaxy assembly',
    ],
  },
];

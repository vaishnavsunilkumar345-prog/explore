export interface WonderMetric {
  label: string;
  value: string;
}

export interface WonderFact {
  k: string;
  v: string;
}

export interface WonderHistoryMilestone {
  year: string;
  title: string;
  desc: string;
}

export interface WonderSite {
  id: string;
  order: number;
  name: string;
  nativeName: string;
  location: string;
  country: string;
  continent: string;
  lat: number;
  lon: number;
  coordinatesLabel: string;
  era: string;
  builtYear: string;
  civilization: string;
  unescoYear: string;
  accentColor: string;
  summary: string;
  motionNote: string;
  defaultTimeOfDay: 'day' | 'golden' | 'twilight';
  skyPalette: {
    dayTop: string;
    dayHorizon: string;
    goldenTop: string;
    goldenHorizon: string;
    twilightTop: string;
    twilightHorizon: string;
  };
  metrics: WonderMetric[];
  facts: WonderFact[];
  history: WonderHistoryMilestone[];
}

const EARTH_RADIUS_KM = 6371;

export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c);
}

export function kmToMiles(km: number): number {
  return Math.round(km * 0.621371);
}

export function formatDistancePair(km: number): string {
  return `${km.toLocaleString()} km · ${kmToMiles(km).toLocaleString()} mi`;
}

export const WONDERS_DATA: WonderSite[] = [
  {
    id: 'chichen-itza',
    order: 1,
    name: 'Chichén Itzá',
    nativeName: "Chi'ch'èen Ìitsha'",
    location: 'Yucatán Peninsula',
    country: 'Mexico',
    continent: 'North America',
    lat: 20.6843,
    lon: -88.5678,
    coordinatesLabel: '20.6843° N, 88.5678° W',
    era: 'Terminal Classic Maya–Toltec',
    builtYear: 'c. 800–1100 CE',
    civilization: 'Maya Civilization',
    unescoYear: '1988',
    accentColor: '#EAB308',
    summary:
      'Anchored by the 30-meter Temple of Kukulcán (El Castillo), Chichén Itzá was a sacred Maya astronomical, political, and ceremonial metropolis engineered as a giant three-dimensional stone calendar inside the Yucatán limestone forest.',
    motionNote:
      'Real-time equinox solar progression casts the undulating shadow serpent down the northern balustrade alongside rising copal brazier smoke and circling tropical swifts.',
    defaultTimeOfDay: 'golden',
    skyPalette: {
      dayTop: '#1D4ED8',
      dayHorizon: '#93C5FD',
      goldenTop: '#1E293B',
      goldenHorizon: '#EA580C',
      twilightTop: '#0B1120',
      twilightHorizon: '#312E81',
    },
    metrics: [
      { label: 'Pyramid Height', value: '30 m (98 ft)' },
      { label: 'Base Footprint', value: '55.3 × 55.3 m' },
      { label: 'Total Steps', value: '365 Steps' },
      { label: 'Tiered Platforms', value: '9 Terraces' },
      { label: 'Elevation', value: '27 m ASL' },
      { label: 'Site Span', value: '15.4 km²' },
    ],
    facts: [
      { k: 'Solar Calendar', v: 'Four staircases × 91 steps + top platform = 365 days' },
      { k: 'Equinox Phenomenon', v: 'Seven sunlit triangles descend the north staircase every March & Sept 21' },
      { k: 'Acoustic Engineering', v: 'Handclap at staircase base echoes back as a quetzal bird chirp' },
      { k: 'Hidden Structure', v: 'Contains an older buried inner pyramid with a red jaguar throne inside' },
      { k: 'Construction Material', v: 'Quarried Yucatán karst limestone faced with carved stucco' },
    ],
    history: [
      {
        year: 'c. 600 CE',
        title: 'Founding Around the Sacred Cenotes',
        desc: 'Maya settlers established the early city ("At the Mouth of the Well of the Itza") beside Cenote Xtoloc and the Sacred Cenote—natural limestone sinkholes providing year-round water.',
      },
      {
        year: 'c. 800–900 CE',
        title: 'Puuc Architectural Rise',
        desc: 'Early ceremonial compounds including the Monjas, Akab Dzib, and the Caracol astronomical observatory were built in ornate Puuc Maya carved-stone lattice style.',
      },
      {
        year: 'c. 900–1100 CE',
        title: 'Temple of Kukulcán & Cosmopolitan Golden Age',
        desc: 'Chichén Itzá emerged as the dominant regional power across northern Yucatán. Builders erected El Castillo, the Great Ballcourt, and the Temple of the Warriors, blending Maya astronomy with central Mexican Toltec feathered-serpent iconography.',
      },
      {
        year: 'c. 1200–1450 CE',
        title: 'Political Shift to Mayapán',
        desc: 'After regional rivalries and shifting maritime trade routes, elite Maya leadership relocated to Mayapán, though pilgrims continued offering jade, gold, and incense into the Sacred Cenote well into the Spanish colonial era.',
      },
      {
        year: '1841',
        title: 'Stephens & Catherwood Documentation',
        desc: 'Explorer John Lloyd Stephens and illustrator Frederick Catherwood published accurate measured drawings of the overgrown jungle ruins, igniting global archaeological interest.',
      },
      {
        year: '1923–1936',
        title: 'Carnegie Institution Restoration',
        desc: 'Mexican archaeologist José Erosa Peniche and Sylvanus Morley cleared the forest canopy, stabilized El Castillo’s northern and western facades, and discovered the intact inner jaguar-throne temple.',
      },
      {
        year: '2007',
        title: 'Designated New Seven Wonder',
        desc: 'Protected as a UNESCO World Heritage Site (1988) and elected one of the New Seven Wonders of the World.',
      },
    ],
  },
  {
    id: 'machu-picchu',
    order: 2,
    name: 'Machu Picchu',
    nativeName: 'Machu Pikchu',
    location: 'Cordillera Vilcabamba, Cusco',
    country: 'Peru',
    continent: 'South America',
    lat: -13.1631,
    lon: -72.545,
    coordinatesLabel: '13.1631° S, 72.5450° W',
    era: 'Inca Empire (Tawantinsuyu)',
    builtYear: 'c. 1450 CE',
    civilization: 'Inca Civilization',
    unescoYear: '1983',
    accentColor: '#10B981',
    summary:
      'Perched 2,430 meters high on a narrow granite ridge between Huayna Picchu and Machu Picchu Mountain above the roaring Urubamba River canyon, this imperial Inca citadel displays dry-stone ashlar masonry joined without a drop of mortar.',
    motionNote:
      'Cloud-forest mist drifts dynamically between the granite peaks and stepped terraces while Andean llamas graze across the lower agricultural tiers.',
    defaultTimeOfDay: 'day',
    skyPalette: {
      dayTop: '#1E40AF',
      dayHorizon: '#BAE6FD',
      goldenTop: '#1E293B',
      goldenHorizon: '#F59E0B',
      twilightTop: '#090D16',
      twilightHorizon: '#1E3A5F',
    },
    metrics: [
      { label: 'Elevation', value: '2,430 m (7,972 ft)' },
      { label: 'Peak Coordinates', value: '13.16° S, 72.55° W' },
      { label: 'Terrace Count', value: '600+ Terraces' },
      { label: 'Built Area', value: '32,592 ha Sanctuary' },
      { label: 'Buildings', value: '~200 Structures' },
      { label: 'Masonry Style', value: 'Mortarless Ashlar' },
    ],
    facts: [
      { k: 'Seismic Engineering', v: 'Interlocking polygonal stones dance and resettle during earthquakes' },
      { k: 'Drainage System', v: 'Subsurface gravel strata prevent monsoon landslides across 60% terraced slopes' },
      { k: 'Intihuatana Stone', v: 'Astronomical hitching post aligned precisely with solstices and mountains' },
      { k: 'Temple of the Sun', v: 'Curved granite wall built directly atop a sacred bedrock cavern' },
      { k: 'Water Engineering', v: '749-meter stone canal feeding 16 gravity-driven cascading ceremonial fountains' },
    ],
    history: [
      {
        year: 'c. 1450 CE',
        title: 'Commissioned by Sapa Inca Pachacuti',
        desc: 'Built at the height of the Inca Empire as an imperial royal estate and sacred solar retreat along an alignment of sacred peaks (apus) overlooking the Vilcanota-Urubamba gorge.',
      },
      {
        year: 'c. 1450–1530',
        title: 'Royal Estate & Astronomical Center',
        desc: 'Inhabited seasonally by hundreds of artisans, astronomers, and retainers sustained by terraced maize, potato farms, and terraced mountain springs.',
      },
      {
        year: 'c. 1572',
        title: 'Depopulation Following Spanish Conquest',
        desc: 'Following smallpox epidemics and the fall of the Neo-Inca state in Vilcabamba, Machu Picchu was gradually abandoned and cloaked by emerald cloud-forest vegetation—escaping Spanish destruction.',
      },
      {
        year: '1911',
        title: 'Hiram Bingham Expedition',
        desc: 'Guided by local farmer Melchor Arteaga and 11-year-old Pablito Álvarez, Yale explorer Hiram Bingham III reached the overgrown citadel and brought global attention to the site.',
      },
      {
        year: '1983',
        title: 'UNESCO Mixed World Heritage Site',
        desc: 'Recognized globally both for its unmatched Inca architectural mastery and the surrounding cloud-forest biodiversity sanctuary.',
      },
      {
        year: '2007–Present',
        title: 'Wonder Status & Sustainable Conservation',
        desc: 'Named one of the New Seven Wonders of the World with strict visitor capacity limits and stone conservation protecting the site for future centuries.',
      },
    ],
  },
  {
    id: 'christ-the-redeemer',
    order: 3,
    name: 'Christ the Redeemer',
    nativeName: 'Cristo Redentor',
    location: 'Mount Corcovado, Rio de Janeiro',
    country: 'Brazil',
    continent: 'South America',
    lat: -22.9519,
    lon: -43.2105,
    coordinatesLabel: '22.9519° S, 43.2105° W',
    era: 'Art Deco Monumental Architecture',
    builtYear: '1922–1931 CE',
    civilization: 'Modern Brazil / Franco-Brazilian Engineering',
    unescoYear: '2012 (Rio Cultural Landscape)',
    accentColor: '#38BDF8',
    summary:
      'Standing 30 meters tall atop an 8-meter pedestal crowning the 710-meter granite peak of Mount Corcovado, the world’s largest Art Deco sculpture stretches 28 meters from fingertip to fingertip overlooking Guanabara Bay and the Atlantic Tijuca Rainforest.',
    motionNote:
      'High-altitude Atlantic trade clouds glide past the outstretched soapstone arms above gentle ripples across Guanabara Bay while frigatebirds soar around the summit granite dome.',
    defaultTimeOfDay: 'day',
    skyPalette: {
      dayTop: '#0369A1',
      dayHorizon: '#BAE6FD',
      goldenTop: '#1E293B',
      goldenHorizon: '#FB923C',
      twilightTop: '#070B14',
      twilightHorizon: '#1D4ED8',
    },
    metrics: [
      { label: 'Statue Height', value: '30 m (98 ft)' },
      { label: 'Arm Span', value: '28 m (92 ft)' },
      { label: 'Pedestal Height', value: '8 m (26 ft)' },
      { label: 'Summit Altitude', value: '710 m (2,329 ft)' },
      { label: 'Total Weight', value: '635 Metric Tons' },
      { label: 'Outer Tiles', value: '~6M Soapstone' },
    ],
    facts: [
      { k: 'Architects & Sculptor', v: 'Designed by Heitor da Silva Costa; sculpted by Paul Landowski & Gheorghe Leonida' },
      { k: 'Outer Cladding', v: 'Six million triangular steatite (soapstone) mosaic tiles resist thermal cracking & rain' },
      { k: 'Internal Skeleton', v: 'Reinforced concrete cross-beam truss engineered by Albert Caquot for 250 km/h winds' },
      { k: 'Lightning Protection', v: 'Copper lightning arresters embedded in the crown, shoulders, and fingertips' },
      { k: 'Cog Railway', v: 'Parts were hauled up Mount Corcovado by the historic electric Corcovado Rack Railway' },
    ],
    history: [
      {
        year: '1859',
        title: 'First Proposal by Pedro Maria Boss',
        desc: 'Vincentian priest Pedro Maria Boss first envisioned a hilltop Christian monument atop Corcovado to honor Princess Isabel, though funding never materialized.',
      },
      {
        year: '1921',
        title: 'Centennial Movement & Design Competition',
        desc: 'Ahead of Brazil’s Independence Centennial, the Catholic Circle of Rio de Janeiro raised nationwide public donations and selected engineer Heitor da Silva Costa’s open-armed cross design.',
      },
      {
        year: '1926–1931',
        title: 'Art Deco Sculpting in Paris & Summit Assembly',
        desc: 'French-Polish sculptor Paul Landowski crafted full-scale plaster head and hand casts in Paris while Romanian artist Gheorghe Leonida sculpted the face. Volunteers glued six million soapstone tiles on linen sheets on-site atop Corcovado.',
      },
      {
        year: 'Oct 12, 1931',
        title: 'Inauguration & Wireless Illumination',
        desc: 'Opened on October 12, 1931; Guglielmo Marconi famously attempted to trigger its inaugural floodlights remotely via shortwave radio signal from Rome.',
      },
      {
        year: '2003–2010',
        title: 'Access Upgrades & Weather Restoration',
        desc: 'Panoramic escalators and elevators were added to the summit terraces alongside comprehensive soapstone mosaic restoration following tropical storms.',
      },
      {
        year: '2007',
        title: 'Elected to New Seven Wonders',
        desc: 'Chosen as the most iconic 20th-century landmark among the New Seven Wonders of the World.',
      },
    ],
  },
  {
    id: 'colosseum',
    order: 4,
    name: 'Colosseum',
    nativeName: 'Amphitheatrum Flavium',
    location: 'Piazza del Colosseo, Rome',
    country: 'Italy',
    continent: 'Europe',
    lat: 41.8902,
    lon: 12.4922,
    coordinatesLabel: '41.8902° N, 12.4922° E',
    era: 'Imperial Roman Flavian Dynasty',
    builtYear: '70–80 CE',
    civilization: 'Roman Empire',
    unescoYear: '1980',
    accentColor: '#F59E0B',
    summary:
      'The largest ancient amphitheatre ever constructed, seating over 50,000 Roman spectators across four arcaded tiers of travertine limestone, volcanic tuff, and concrete vaulting above a multi-level subterranean stage machine known as the hypogeum.',
    motionNote:
      'Roman swifts wheel gracefully above the elliptical travertine bowl while warm torchlight and architectural uplighting illuminate the interior hypogeum labyrinth and arches.',
    defaultTimeOfDay: 'golden',
    skyPalette: {
      dayTop: '#1D4ED8',
      dayHorizon: '#BFDBFE',
      goldenTop: '#1E293B',
      goldenHorizon: '#EA580C',
      twilightTop: '#090D16',
      twilightHorizon: '#1E293B',
    },
    metrics: [
      { label: 'Major Axis', value: '189 m (620 ft)' },
      { label: 'Minor Axis', value: '156 m (512 ft)' },
      { label: 'Facade Height', value: '48.5 m (159 ft)' },
      { label: 'Seating Capacity', value: '50,000–65,000' },
      { label: 'Outer Arches', value: '80 Ground Portals' },
      { label: 'Arena Floor', value: '83 × 48 m' },
    ],
    facts: [
      { k: 'Classical Orders', v: 'Stacked Tuscan-Doric (1st), Ionic (2nd), Corinthian (3rd), and Pilaster attic (4th)' },
      { k: 'Crowd Evacuation', v: '76 numbered vomitoria allowed 50,000 spectators to exit in under 15 minutes' },
      { k: 'Hypogeum Mechanics', v: '24–28 counterweight wooden elevators raised gladiators & lions through arena trapdoors' },
      { k: 'Velarium Awning', v: 'Roman sailors of the Misenum fleet rigged 240 wooden masts to shade spectators' },
      { k: 'Structural Core', v: '100,000 m³ of Tivoli travertine locked together with 300 tons of forged iron clamps' },
    ],
    history: [
      {
        year: '70–72 CE',
        title: 'Vespasian Reclaims Nero’s Private Lake',
        desc: 'Emperor Vespasian drained the artificial lake of Nero’s unpopular Domus Aurea palace to dedicate a monumental civic amphitheatre to the Roman public, financed by spoils from Judea.',
      },
      {
        year: '80 CE',
        title: 'Titus Inauguration & 100-Day Games',
        desc: 'Emperor Titus dedicated the completed Flavian Amphitheatre with 100 days of spectacles including staged naval battles (naumachiae) before Emperor Domitian added the permanent stone hypogeum basement.',
      },
      {
        year: '217–443 CE',
        title: 'Lightning Fires, Quakes & Late Empire Repairs',
        desc: 'Struck by lightning in 217 CE and repaired under Severan emperors, then restored repeatedly by Roman senatorial prefects until the final recorded games around 523 CE.',
      },
      {
        year: '1349',
        title: 'Great Southern Collapse Earthquake',
        desc: 'A severe Apennine earthquake caused the entire outer southern ring wall—resting on softer alluvial soil of the old lakebed—to collapse, giving the Colosseum its iconic stepped profile.',
      },
      {
        year: '1749',
        title: 'Pope Benedict XIV Consecrates the Arena',
        desc: 'To halt centuries of stone quarrying for Renaissance palaces and St. Peter’s, Benedict XIV declared the Colosseum a sacred Christian monument, preserving the surviving northern facade.',
      },
      {
        year: '1980–Present',
        title: 'Hypogeum Excavation & Global Icon',
        desc: 'Inscribed as a UNESCO World Heritage Site (1980) and cleaned inside and out for millions of visitors, serving today as both archaeological marvel and monument against capital punishment.',
      },
    ],
  },
  {
    id: 'petra',
    order: 5,
    name: 'Petra',
    nativeName: 'Raqmu / Al-Khazneh',
    location: "Ma'an Governorate Canyon",
    country: 'Jordan',
    continent: 'Asia',
    lat: 30.3285,
    lon: 35.4444,
    coordinatesLabel: '30.3285° N, 35.4444° E',
    era: 'Nabataean Kingdom',
    builtYear: 'c. 312 BCE – 100 CE',
    civilization: 'Nabataean Civilization',
    unescoYear: '1985',
    accentColor: '#F97316',
    summary:
      'Nicknamed the Rose City, Petra’s dramatic narrow Siq sandstone gorge opens onto Al-Khazneh (The Treasury)—a 40-meter Hellenistic rock-cut mausoleum chiselled straight from living rose-red Nubian cliff faces by Nabataean water masters.',
    motionNote:
      'Sunbeams sweep across the rose-sandstone Corinthian facade as flickering courtyard oil lanterns glow at dusk and fine desert dust motes drift through the Siq gorge.',
    defaultTimeOfDay: 'golden',
    skyPalette: {
      dayTop: '#1D4ED8',
      dayHorizon: '#FDE68A',
      goldenTop: '#2D1B2E',
      goldenHorizon: '#EA580C',
      twilightTop: '#0B0F1A',
      twilightHorizon: '#7C2D12',
    },
    metrics: [
      { label: 'Treasury Height', value: '39.2 m (129 ft)' },
      { label: 'Facade Width', value: '25.3 m (83 ft)' },
      { label: 'Siq Gorge Length', value: '1.2 km' },
      { label: 'Rock City Span', value: '264 km² Park' },
      { label: 'Carved Tombs', value: '800+ Monuments' },
      { label: 'Elevation', value: '810 m ASL' },
    ],
    facts: [
      { k: 'Top-Down Carving', v: 'Masons cut scaffolding ledges directly into cliffs and sculpted top-to-bottom' },
      { k: 'Hydraulic Mastery', v: 'Ceramic aqueduct pipes, flash-flood dams & rock cisterns sustained 30,000 desert dwellers' },
      { k: 'Trade Crossroads', v: 'Controlled frankincense, myrrh, and spice routes linking Arabia, Egypt & Rome' },
      { k: 'Upper Tholos', v: 'Crowned by a conical rotunda and stone funerary urn between broken pediments' },
      { k: 'Sandstone Palette', v: 'Iron oxide and manganese bands swirl pink, ochre, crimson, and violet across cliff rock' },
    ],
    history: [
      {
        year: 'c. 4th Century BCE',
        title: 'Rise of the Nabataean Capital',
        desc: 'Nomadic Arab Nabataeans fortified the canyon stronghold of Raqmu, turning mastery of desert flash floods and oasis storage into vast caravan wealth.',
      },
      {
        year: 'c. 9 BCE – 40 CE',
        title: 'Reign of Aretas IV & Al-Khazneh Carved',
        desc: 'Under King Aretas IV Philopatris, master Nabataean-Hellenistic stonemasons chiselled The Treasury (likely Aretas IV’s royal mausoleum), the 8,000-seat theater, and Ad-Deir monastery.',
      },
      {
        year: '106 CE',
        title: 'Roman Annexation (Arabia Petraea)',
        desc: 'Emperor Trajan peacefully absorbed the Nabataean Kingdom into the Roman Empire; Petra remained prosperous under Hadrian with paved colonnaded streets and baths.',
      },
      {
        year: '363 CE',
        title: 'Galilee Earthquake & Maritime Shift',
        desc: 'A devastating earthquake destroyed half of Petra’s free-standing urban structures and shattered aqueduct networks, accelerating decline as trade shifted to sea routes and Palmyra.',
      },
      {
        year: '1812',
        title: 'Rediscovery by Johann Ludwig Burckhardt',
        desc: 'Disguised as an Arab scholar named Sheikh Ibrahim, Swiss traveler Burckhardt convinced a local Bedouin guide to lead him down the secret Siq canyon, revealing Petra to the Western world.',
      },
      {
        year: '1985–Present',
        title: 'UNESCO Site & Ongoing Subsurface Discoveries',
        desc: 'Declared a UNESCO World Heritage Site (1985) and named a New Seven Wonder; recent ground-penetrating radar continues uncovering buried ceremonial chambers beneath the Treasury courtyard.',
      },
    ],
  },
  {
    id: 'taj-mahal',
    order: 6,
    name: 'Taj Mahal',
    nativeName: 'ताज महल · تاج محل',
    location: 'Agra, Yamuna Riverbank',
    country: 'India',
    continent: 'Asia',
    lat: 27.1751,
    lon: 78.0421,
    coordinatesLabel: '27.1751° N, 78.0421° E',
    era: 'Mughal Imperial Architecture',
    builtYear: '1632–1653 CE',
    civilization: 'Mughal Empire',
    unescoYear: '1983',
    accentColor: '#E2E8F0',
    summary:
      'Constructed of translucent Makrana marble inlaid with semi-precious jasper, jade, and lapis lazuli across a riverside Charbagh paradise garden, the Taj Mahal synthesizes Persian, Islamic, and Indian architectural symmetry at monumental scale.',
    motionNote:
      'Gentle ripples shimmer along the marble Charbagh reflecting pool beside pulsing central fountain plumes, Yamuna morning mist, and soaring white egrets.',
    defaultTimeOfDay: 'golden',
    skyPalette: {
      dayTop: '#1D4ED8',
      dayHorizon: '#BAE6FD',
      goldenTop: '#1E293B',
      goldenHorizon: '#FB923C',
      twilightTop: '#090D16',
      twilightHorizon: '#312E81',
    },
    metrics: [
      { label: 'Dome Finial Height', value: '73 m (240 ft)' },
      { label: 'Marble Plinth', value: '95 × 95 m' },
      { label: 'Minaret Height', value: '40 m (4 Towers)' },
      { label: 'Complex Grounds', value: '17 Hectares' },
      { label: 'Workforce', value: '~20,000 Artisans' },
      { label: 'Construction Span', value: '22 Years' },
    ],
    facts: [
      { k: 'Pietra Dura Inlay', v: 'Over 28 varieties of semi-precious gemstones carved flush into white marble panels' },
      { k: 'Optical Minarets', v: 'All four corner minarets tilt slightly outward so earthquakes collapse them away from the tomb' },
      { k: 'Double Onion Dome', v: 'Outer bulbous dome rises 35 m above a flat interior burial chamber ceiling for proportion' },
      { k: 'Well Foundations', v: 'Supported along the Yamuna bank by deep masonry wells filled with stone and river-soaked sal wood' },
      { k: 'Calligraphy Scaling', v: 'Thuluth script increases subtly upward so letters appear uniform in size from ground level' },
    ],
    history: [
      {
        year: '1631',
        title: 'Passing of Empress Mumtaz Mahal',
        desc: 'Following the death of his beloved wife Arjumand Banu Begum (Mumtaz Mahal) in Burhanpur, Mughal Emperor Shah Jahan vowed to build a matchless marble mausoleum ("Crown of Palaces") along the Yamuna River in Agra.',
      },
      {
        year: '1632–1648',
        title: 'Imperial Construction Led by Ustad Ahmad Lahori',
        desc: 'Roughly 20,000 masons, stonecutters, calligraphers, and dome builders from across India, Persia, and Central Asia carved Makrana marble hauled 400 km from Rajasthan to erect the central tomb and plinth.',
      },
      {
        year: '1648–1653',
        title: 'Charbagh Gardens, Mosque, Jawab & Great Gate',
        desc: 'Red sandstone flanking buildings—the western mosque, symmetrical eastern Jawab guest house, and Darwaza-i-Rauza entrance—completed the 17-hectare walled riverfront complex.',
      },
      {
        year: '1658–1666',
        title: 'Shah Jahan’s Final Years & Reunion',
        desc: 'Deposed by his son Aurangzeb and confined within nearby Agra Fort, Shah Jahan spent his final eight years gazing across the Yamuna bend toward the Taj before being laid to rest beside Mumtaz Mahal.',
      },
      {
        year: '1900–1908',
        title: 'Early 20th-Century Restoration & Courtyard Lamp',
        desc: 'Following 19th-century neglect, conservation teams restored the weathered pietra dura stonework, gardens, and fountains, installing the ornate Cairo bronze sanctuary lamp.',
      },
      {
        year: '1983–Present',
        title: 'UNESCO Site & Air-Quality Taj Trapezium Protection',
        desc: 'Protected by UNESCO and a strict Taj Trapezium Zone restricting polluting fuels around Agra so the Makrana marble retains its luminous blush from dawn to moonlight.',
      },
    ],
  },
  {
    id: 'great-wall',
    order: 7,
    name: 'Great Wall of China',
    nativeName: '万里长城 · Wànlǐ Chángchéng',
    location: 'Yan Mountains (Mutianyu / Jinshanling)',
    country: 'China',
    continent: 'Asia',
    lat: 40.4319,
    lon: 116.5704,
    coordinatesLabel: '40.4319° N, 116.5704° E',
    era: 'Qin to Ming Dynasties',
    builtYear: 'c. 221 BCE – 1644 CE',
    civilization: 'Imperial Chinese Dynasties',
    unescoYear: '1987',
    accentColor: '#EF4444',
    summary:
      'Spanning over 21,196 kilometers across deserts, steppes, and knife-edge mountain crests from Shanhaiguan on the Bohai Sea to Jiayuguan in Gansu, the Great Wall fuses stone fortress walls, crenellated battlements, and beacon watchtowers into the landscape itself.',
    motionNote:
      'Mountain mist drifts gently between emerald Yan peaks while watchtower beacon smoke curls skyward and warm twilight lanterns glow along the crenellated ridge.',
    defaultTimeOfDay: 'day',
    skyPalette: {
      dayTop: '#1D4ED8',
      dayHorizon: '#BFDBFE',
      goldenTop: '#1E293B',
      goldenHorizon: '#EA580C',
      twilightTop: '#090D16',
      twilightHorizon: '#334155',
    },
    metrics: [
      { label: 'Total System', value: '21,196 km' },
      { label: 'Ming Brick Section', value: '8,851 km' },
      { label: 'Wall Height', value: '6–9 m Avg' },
      { label: 'Crest Width', value: '4–6 m Wide' },
      { label: 'Watchtowers', value: '25,000+ Towers' },
      { label: 'Elevation (Ridge)', value: '1,000+ m ASL' },
    ],
    facts: [
      { k: 'Sticky-Rice Mortar', v: 'Ming builders mixed amylopectin sticky rice soup into slaked lime for earthquake-tough mortar' },
      { k: 'Optical Relay System', v: 'Daytime wolf-dung smoke and nighttime wood fires relayed warnings 500+ km in hours' },
      { k: 'Topography Strategy', v: 'Engineered strictly along razor-sharp mountain ridge lines—turn peaks into vertical walls' },
      { k: 'Multi-Dynasty Build', v: 'Rammed earth under Qin & Han; kiln-fired brick and dressed granite under the Ming' },
      { k: 'Crenellated Design', v: 'Two-sided merlons at Mutianyu permitted defense across both inner and outer mountain flanks' },
    ],
    history: [
      {
        year: '7th–3rd Century BCE',
        title: 'Warring States Frontier Walls',
        desc: 'Northern feudal states including Chu, Qi, Wei, Zhao, and Yan erected independent rammed-earth defensive walls to protect fertile river valleys from northern cavalry.',
      },
      {
        year: '221–206 BCE',
        title: 'Qin Shi Huang Unifies the "Long Wall"',
        desc: 'China’s first Emperor ordered General Meng Tian to link and extend the fractured northern border ramparts into a unified defensive frontier spanning thousands of li.',
      },
      {
        year: '202 BCE – 220 CE',
        title: 'Han Dynasty Silk Road Expansion',
        desc: 'Han emperors pushed fortified desert ramparts westward across the Hexi Corridor to Dunhuang and the Jade Gate (Yumenguan), guarding Silk Road caravan routes.',
      },
      {
        year: '1368–1644 CE',
        title: 'Ming Brick & Watchtower Engineering Golden Age',
        desc: 'Architects including General Qi Jiguang rebuilt the Beijing-area sections (Badaling, Mutianyu, Jinshanling, Simatai) in granite foundations, fired kiln brick, vaulted watchtowers, and sticky-rice lime mortar.',
      },
      {
        year: '1957–1987',
        title: 'National Preservation & UNESCO World Heritage',
        desc: 'Badaling and Mutianyu underwent meticulous brick conservation starting in the 1950s before the entire Great Wall system was inscribed as a UNESCO World Heritage Site in 1987.',
      },
      {
        year: '2012',
        title: 'Comprehensive Archaeological Survey',
        desc: 'China’s State Administration of Cultural Heritage completed a five-year GPS and infrared survey measuring all historical walls, trenches, and beacon barriers at 21,196.18 km total.',
      },
    ],
  },
];

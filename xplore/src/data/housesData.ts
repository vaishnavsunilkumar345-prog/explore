export interface HouseMetric {
  label: string;
  value: string;
}

export interface HouseFact {
  k: string;
  v: string;
}

export interface HouseHistoryEvent {
  year: string;
  title: string;
  desc: string;
}

export interface TraditionalHouseSite {
  id: string;
  order: number;
  name: string;
  nativeName: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
  coordinatesLabel: string;
  whenUsed: string;
  whereUsed: string;
  climateZone: string;
  materialsSummary: string;
  accentColor: string;
  defaultTimeOfDay: 'day' | 'golden' | 'twilight';
  summary: string;
  motionNote: string;
  metrics: HouseMetric[];
  facts: HouseFact[];
  history: HouseHistoryEvent[];
  skyPalette: {
    dayTop: string;
    dayHorizon: string;
    goldenTop: string;
    goldenHorizon: string;
    twilightTop: string;
    twilightHorizon: string;
  };
}

export const HOUSES_DATA: TraditionalHouseSite[] = [
  {
    id: 'teepee',
    order: 1,
    name: 'Teepee / Tipi',
    nativeName: 'Thípi (Lakota · "Dwelling")',
    region: 'Great Plains & Canadian Prairies',
    country: 'North America',
    lat: 44.1,
    lon: -102.5,
    coordinatesLabel: '44.10° N, 102.50° W',
    whenUsed: 'Centuries old — Pre-Columbian to 19th C. & living ceremonial use',
    whereUsed: 'North American Great Plains (Lakota, Blackfoot, Cheyenne, Crow)',
    climateZone: 'Continental Wind-Swept Steppe & Prairie',
    materialsSummary: 'Tanned buffalo hides (later canvas) lashed over slender peeled lodgepole pines',
    accentColor: '#EA580C',
    defaultTimeOfDay: 'golden',
    summary:
      'Aerodynamic conical lodge pitched slightly off-center against prevailing plains gales, anchored by tall crossing lodgepole pine rafters and crowned with adjustable smoke flaps over a central hearth.',
    motionNote:
      'Prairie wind gusts ripple banner ties while hearth embers crackle and lift sparks through the crossing smoke-flap poles.',
    metrics: [
      { label: 'Diameter', value: '4.5–6.0 m' },
      { label: 'Apex Poles', value: '12–18 Pines' },
      { label: 'Pack Weight', value: '~180 kg' },
      { label: 'Setup Time', value: '< 1 Hour' },
    ],
    facts: [
      { k: 'Where Used', v: 'Great Plains of the United States and Southern Canadian Prairies' },
      { k: 'When Used', v: 'Pre-European Plains nomadic era (~1500s–1880s) & modern cultural ceremonies' },
      { k: 'Thermal & Airflow', v: 'Tilted asymmetric cone resists 100 km/h winds; inner dew cloth induces upward chimney draft' },
      { k: 'Visual Symbolism', v: 'Upper band symbolizes sky/stars, middle animals & visions, lower earth circles' },
    ],
    history: [
      {
        year: 'Pre-1700',
        title: 'Dog-Travois Era Compact Lodges',
        desc: 'Before the reintroduction of horses to the Plains, tipis stood shorter (~3 m) using 8 to 10 stitched bison hides so dogs could haul the poles across grasslands.',
      },
      {
        year: '1700–1850',
        title: 'Equine Mobility & Monumental Tipis',
        desc: 'With horses hauling longer 6–7 meter lodgepole pines harvested from the Rocky Mountains, tipis doubled in height and volume, creating luminous stained-glass-like interior glow.',
      },
      {
        year: '1860s',
        title: 'Transition to Heavy Cotton Duck Canvas',
        desc: 'As commercial bison herds were decimated, Plains families adapted heavy sailcloth canvas while preserving traditional painted heraldic geometric motifs and willow backrests.',
      },
      {
        year: 'Present Day',
        title: 'Living Heritage & Powwow Gatherings',
        desc: 'Tipis continue to be erected across sovereign nations for seasonal gatherings, ceremonies, and architectural workshops teaching passive ventilation geometry.',
      },
    ],
    skyPalette: {
      dayTop: '#1d4ed8',
      dayHorizon: '#dbeafe',
      goldenTop: '#7c2d12',
      goldenHorizon: '#fb923c',
      twilightTop: '#0f172a',
      twilightHorizon: '#312e81',
    },
  },
  {
    id: 'igloo',
    order: 2,
    name: 'Igloo',
    nativeName: 'Iglu ("House" · Inuktitut)',
    region: 'Canadian Arctic & Greenland',
    country: 'Arctic Circle',
    lat: 69.12,
    lon: -105.06,
    coordinatesLabel: '69.12° N, 105.06° W',
    whenUsed: 'Ancestral Thule/Inuit winter hunting shelters across millennia',
    whereUsed: 'Central Canadian Arctic, Baffin Island, Nunavut & Northern Greenland',
    climateZone: 'Polar Ice Cap & Arctic Tundra (-45 °C winds)',
    materialsSummary: 'Hard wind-packed snow blocks carved cleanly & laid in an ascending spiral catenary arch',
    accentColor: '#38BDF8',
    defaultTimeOfDay: 'twilight',
    summary:
      'Self-supporting paraboloid dome built exclusively from wind-compacted snow blocks. A sunken cold-trap entrance tunnel keeps freezing outside air from entering while interior body heat and a seal-oil lamp warm air to +15 °C.',
    motionNote:
      'Drifting Arctic spindrift blows across snowdrifts while a seal-oil qulliq lamp radiates soft amber light through translucent ice blocks.',
    metrics: [
      { label: 'Wall Temp Inside', value: '-7 to +16 °C' },
      { label: 'Outside Temp', value: '-45 °C' },
      { label: 'Build Time', value: '~1–2 Hours' },
      { label: 'Arch Form', value: 'Catenary Spiral' },
    ],
    facts: [
      { k: 'Where Used', v: 'Central Canadian Arctic (Nunavut) & coastal Greenland sea-ice hunting camps' },
      { k: 'When Used', v: 'Winter hunting seasons spanning ~1000 CE Thule culture through mid-20th century' },
      { k: 'Structural Physics', v: 'Single continuous rising helix locks blocks in compression without scaffolding' },
      { k: 'Microclimate Glaze', v: 'Body warmth melts the inner face slightly, refreezing into a windproof ice sheet' },
    ],
    history: [
      {
        year: 'c. 1000 CE',
        title: 'Thule Ancestors Master Snow Compression',
        desc: 'While semi-subterranean whalebone-and-turf sod houses served permanent coastal villages, Inuit hunters perfected the portable compressed snow dome for sea-ice seal hunting.',
      },
      {
        year: '1820s',
        title: 'Documentation by Polar Expeditions',
        desc: 'Inuit builders astonished European explorers by constructing multi-chambered snow villages connected by vaulted passages capable of holding dozens of people.',
      },
      {
        year: '1920s–1950s',
        title: 'Qulliq Lamps & Cold-Air Sinks',
        desc: 'Ethnographers recorded the precise thermal zoning inside every igloo: upper sleeping benches sat in warm rising air while sunken tunnel entrances trapped dense freezing drafts.',
      },
      {
        year: 'Present Day',
        title: 'Arctic Survival & Cultural Transmission',
        desc: 'Elders still teach emergency snow-block knife construction and spiral-arch beveling across Nunavut schools and winter sea-ice expeditions.',
      },
    ],
    skyPalette: {
      dayTop: '#0369a1',
      dayHorizon: '#e0f2fe',
      goldenTop: '#1e3a5f',
      goldenHorizon: '#fdba74',
      twilightTop: '#020617',
      twilightHorizon: '#0f4c5c',
    },
  },
  {
    id: 'palloza',
    order: 3,
    name: 'Palloza',
    nativeName: 'Palloza (Celtic-Galician)',
    region: 'Ancares Mountains · Galicia & León',
    country: 'Spain',
    lat: 42.81,
    lon: -6.88,
    coordinatesLabel: '42.81° N, 6.88° W',
    whenUsed: 'Pre-Roman Iron Age (~2nd C. BCE) continuously inhabited until 1970s',
    whereUsed: 'Os Ancares & Bierzo highlands, Northwest Spain',
    climateZone: 'Highland Atlantic Cloud Mist & Heavy Winter Snow',
    materialsSummary: 'Thick dry-laid granite stone circular plinth wall & towering conical rye-straw thatch',
    accentColor: '#D97706',
    defaultTimeOfDay: 'day',
    summary:
      'Circular Celtic-heritage mountain farmhouse sheltering people and livestock under a single monolithic blanket of hand-layered rye straw that deflects howling mountain snowstorms and preserves shared animal warmth.',
    motionNote:
      'Atlantic mountain fog banks drift across mossy granite walls and golden rye-straw eaves as smoke curls gently from the hearth vent.',
    metrics: [
      { label: 'Diameter', value: '10–20 m' },
      { label: 'Wall Thickness', value: '0.7–1.0 m' },
      { label: 'Roof Pitch', value: '45°–52°' },
      { label: 'Origins', value: 'Iron Age Castro' },
    ],
    facts: [
      { k: 'Where Used', v: 'Sierra de los Ancares (Galicia / Castilla y León highlands, NW Spain)' },
      { k: 'When Used', v: 'Continuous Pre-Roman Castro lineage, still lived in year-round until the 1970s' },
      { k: 'Heating Strategy', v: 'No chimney pipe — woodsmoke filters slowly through the thatch, waterproofing & curing straw' },
      { k: 'Spatial Plan', v: 'Shared single shell houses cows along one arc (generating radiant winter heat) & kitchen hearth' },
    ],
    history: [
      {
        year: 'c. 200 BCE',
        title: 'Castro Culture Roundhouses',
        desc: 'Celtic-Iberian tribes across Galicia built fortified hilltop villages (castros) of round stone huts adapted to steep windy slopes without vulnerable right-angle corners.',
      },
      {
        year: 'Medieval Era',
        title: 'Feudal Mountain Resilience',
        desc: 'Isolated high valleys preserved the round castro plan even as Romanesque towns standardized rectangular masonry homes on the plains.',
      },
      {
        year: '18th–20th C.',
        title: 'O Cebreiro & Piornedo Refuges',
        desc: 'Pilgrims crossing the Camino de Santiago into O Cebreiro sought shelter inside communal pallozas buried up to their steep rye-straw eaves in winter blizzards.',
      },
      {
        year: '1975–Present',
        title: 'Architectural Preservation & Ecomuseums',
        desc: 'Master thatchers (*teitadores*) still renew rye-straw roofs bundle by bundle in Piornedo and O Cebreiro as protected heritage monuments.',
      },
    ],
    skyPalette: {
      dayTop: '#2563eb',
      dayHorizon: '#cbd5e1',
      goldenTop: '#78350f',
      goldenHorizon: '#fbbf24',
      twilightTop: '#0f172a',
      twilightHorizon: '#334155',
    },
  },
  {
    id: 'swiss-chalet',
    order: 4,
    name: 'Swiss Chalet',
    nativeName: 'Alphütte / Chalet Suisse',
    region: 'Valais & Bernese Alps',
    country: 'Switzerland',
    lat: 46.02,
    lon: 7.75,
    coordinatesLabel: '46.02° N, 7.75° E',
    whenUsed: '14th–19th Century seasonal Alpine pasture dairy & mountain farms',
    whereUsed: 'Valais, Graubünden, Bernese Oberland (high Alpine meadows)',
    climateZone: 'High Alpine Meadow & Sub-Nival Snowbelt',
    materialsSummary: 'Sun-darkened Alpine larch logs, split granite stone-slate roof slabs & masonry chimney',
    accentColor: '#B45309',
    defaultTimeOfDay: 'day',
    summary:
      'Authentic sun-blackened horizontal larch timber mountain chalet built into a steep flowering meadow slope, capped with heavy split gneiss stone-slate roof slabs to anchor against alpine storms and bear thick winter snowpacks.',
    motionNote:
      'High-altitude clouds glide over surrounding glacier ridges while woodsmoke rises gently from the stacked stone chimney above wildflower window boxes.',
    metrics: [
      { label: 'Altitude', value: '1,400–2,200 m' },
      { label: 'Roof Load', value: 'Heavy Gneiss Slate' },
      { label: 'Timber Life', value: '300+ Years' },
      { label: 'Joinery', value: 'Interlocking Log' },
    ],
    facts: [
      { k: 'Where Used', v: 'Swiss Alps (Valais / Zermatt / Bernese valleys above tree-line pasturelands)' },
      { k: 'When Used', v: '14th century onward — seasonal summer cheese-making huts (*Sennhütte*) & year-round farms' },
      { k: 'Weather Armor', v: 'Deep projecting eaves shed snow clear of timber walls; heavy stone slates lock against Föhn gales' },
      { k: 'Detail Craft', v: 'Carved window shutters, flower troughs, and stacked fieldstone hearths radiating warmth' },
    ],
    history: [
      {
        year: '1300s–1500s',
        title: 'Walser High-Altitude Log Houses',
        desc: 'Alpine herdsmen perfected interlocked *Blockbau* larch-log cabins whose resin-rich heartwood turns deep burnished chestnut-black under intense high-altitude UV sunlight.',
      },
      {
        year: '1600s–1700s',
        title: 'Split Stone Slate Roofs & Masonry Hearths',
        desc: 'To resist gale-force winter gusts, builders weighted shallowly pitched timber rafters with thick overlapping plates of split Valais gneiss slate and tall stone chimneys.',
      },
      {
        year: '1850–1910',
        title: 'Golden Age of Mountaineering & Preservation',
        desc: 'Early Alpinists photographed Valais meadows dotted with timeless stone-roofed larch huts overlooking the Matterhorn and Monte Rosa massifs.',
      },
      {
        year: 'Present Day',
        title: 'Icon of Vernacular Timber Engineering',
        desc: 'Original 17th-century larch chalets still stand across Valais pastures, proving interlocking dry timber outlasts unmaintained concrete in freeze-thaw climates.',
      },
    ],
    skyPalette: {
      dayTop: '#1d4ed8',
      dayHorizon: '#e2e8f0',
      goldenTop: '#7c2d12',
      goldenHorizon: '#fdba74',
      twilightTop: '#0f172a',
      twilightHorizon: '#3b4f78',
    },
  },
  {
    id: 'trulli',
    order: 5,
    name: 'Trulli House',
    nativeName: 'Trullo (Alberobello · Apulia)',
    region: 'Itria Valley · Puglia',
    country: 'Italy',
    lat: 40.783,
    lon: 17.237,
    coordinatesLabel: '40.78° N, 17.24° E',
    whenUsed: '16th–19th Century dry-stone farming dwellings (UNESCO Heritage)',
    whereUsed: 'Alberobello & Valle d’Itria, Apulia, Southern Italy',
    climateZone: 'Sun-Baked Limestone Karst Mediterranean Basin',
    materialsSummary: 'Whitewashed thick limestone fieldstone walls & dry-laid corbelled grey stone cones',
    accentColor: '#60A5FA',
    defaultTimeOfDay: 'day',
    summary:
      'Cluster of stark whitewashed limestone rooms crowned by steeply stacked dry-stone corbelled cones (*chiancarelle*) without mortar, topped by carved chalk pinnacles and painted with ancient mystical whitewashed symbols.',
    motionNote:
      'Warm Mediterranean breeze stirs courtyard olive branches while pigeons circle above the whitewashed conical limestone skyline.',
    metrics: [
      { label: 'Wall Thickness', value: '0.8–1.5 m' },
      { label: 'Roof System', value: 'Dry-Laid Corbel' },
      { label: 'UNESCO Listed', value: '1996 CE' },
      { label: 'Cones / Home', value: '3–7 Linked' },
    ],
    facts: [
      { k: 'Where Used', v: 'Valle d’Itria (Alberobello, Cisternino, Locorotondo) in Apulia, Italy' },
      { k: 'When Used', v: 'Around 1600s–19th century (oldest surviving urban districts date to early 1700s)' },
      { k: 'Mortarless Origins', v: 'Dry-stone construction allowed roofs to be rapidly dismantled when Neapolitan tax inspectors arrived' },
      { k: 'Thermal Mass', v: 'Meter-thick limestone walls keep interiors cool through 40 °C Apulian summers and retain hearth warmth' },
    ],
    history: [
      {
        year: 'c. 1630',
        title: 'Count Acquaviva’s Tax Evasion Decree',
        desc: 'To evade steep taxes levied by the Kingdom of Naples on permanent towns, local lords ordered peasants in Alberobello to clear fields and build houses strictly using mortarless stacked limestone.',
      },
      {
        year: '1700s',
        title: 'Master Trullari Corbel Technique',
        desc: 'Craftsmen layered rough inner boulder rings with outer waterproof grey *chiancarelle* tiles angled downward to shed scarce rainwater into underground cisterns.',
      },
      {
        year: '1797',
        title: 'Royal Freedom & Town Charter',
        desc: 'King Ferdinand IV liberated Alberobello from feudal rule, allowing residents to formalize permanent mortarless streets crowned with signature white solar symbols.',
      },
      {
        year: '1996–Present',
        title: 'UNESCO World Heritage District',
        desc: 'Over 1,500 surviving trulli in Rione Monti remain inhabited residences, artisan studios, and living architectural marvels.',
      },
    ],
    skyPalette: {
      dayTop: '#0284c7',
      dayHorizon: '#e0f2fe',
      goldenTop: '#92400e',
      goldenHorizon: '#fdba74',
      twilightTop: '#0f172a',
      twilightHorizon: '#312e81',
    },
  },
  {
    id: 'palafitos',
    order: 6,
    name: 'Palafitos',
    nativeName: 'Palafitos de Chiloé',
    region: 'Castro Fjord · Chiloé Island',
    country: 'Chile',
    lat: -42.482,
    lon: -73.764,
    coordinatesLabel: '42.48° S, 73.76° W',
    whenUsed: 'Late 19th Century to present — Maritime stilt architecture',
    whereUsed: 'Castro & Ancud tidal fjords, Chiloé Archipelago, Southern Chile',
    climateZone: 'Temperate Oceanic Fjordland & 6 m Tidal Range',
    materialsSummary: 'Rot-resistant larch & coigüe underwater pilings, colorful painted cypress planks & zinc sheets',
    accentColor: '#3B82F6',
    defaultTimeOfDay: 'day',
    summary:
      'Vibrant timber-clad fishermen’s dwellings poised above shimmering tidal waters on gnarled underwater *coigüe* and larch pilings—allowing canoes to dock straight beneath the kitchen porch at high tide while resisting tsunami swells.',
    motionNote:
      'Gently undulating Pacific fjord tides lap against mossy pilings while a moored wooden fishing skiff sways beside the wharf pier.',
    metrics: [
      { label: 'Piling Life', value: '60+ Years' },
      { label: 'Tidal Swings', value: 'Up to 6.0 m' },
      { label: 'Origin Era', value: '~1880s CE' },
      { label: 'Wood Core', value: 'Luma & Larch' },
    ],
    facts: [
      { k: 'Where Used', v: 'Gamboa & Pedro Montt waterfronts in Castro, Chiloé Island, Southern Chile' },
      { k: 'When Used', v: 'Built from late 1800s onward as farmers & fishermen settled crowded coastal ports' },
      { k: 'Dual Access', v: 'Street entrance connects to town hills in front while rear balcony opens directly onto tidal ocean water' },
      { k: 'Vibrant Pigments', v: 'Ocean-mist salt winds prompted weathered coats of cobalt, ochre, turquoise, and vermilion' },
    ],
    history: [
      {
        year: 'Pre-1880',
        title: 'Indigenous Chono & Huilliche Pile Tradition',
        desc: 'Maritime peoples of Chiloé’s fjords pioneered coastal wooden piers to store kelp, shellfish, and dugout *dalca* plank boats out of reach of rushing tides.',
      },
      {
        year: '1880–1920',
        title: 'Urban Expansion Over the Fjord',
        desc: 'As Chiloé’s fishing commerce boomed in Castro, families drove dense groves of rot-proof native *luma* and *alerce* trunks into the tidal mud to expand free waterfront space.',
      },
      {
        year: '1960',
        title: 'Surviving the Great Valdivia Earthquake',
        desc: 'The flexible post-and-beam timber joinery absorbed the 9.5 magnitude Valdivia earthquake and tsunami swells far better than rigid brick waterfront buildings.',
      },
      {
        year: 'Present Day',
        title: 'Iconic Living Maritime Streetscapes',
        desc: 'Castro’s vividly painted palafitos still float above every tide change, welcoming wooden fishing skiffs directly under terraced verandas.',
      },
    ],
    skyPalette: {
      dayTop: '#0369a1',
      dayHorizon: '#bae6fd',
      goldenTop: '#7c2d12',
      goldenHorizon: '#fb923c',
      twilightTop: '#0f172a',
      twilightHorizon: '#1e3a5f',
    },
  },
  {
    id: 'zulu-hut',
    order: 7,
    name: 'Zulu Beehive Hut',
    nativeName: 'iQugu (isiZulu)',
    region: 'KwaZulu-Natal · Zululand',
    country: 'South Africa',
    lat: -28.32,
    lon: 31.42,
    coordinatesLabel: '28.32° S, 31.42° E',
    whenUsed: 'Bantu Iron Age (~1400s CE) through 19th C. Zulu Kingdom & heritage kraals',
    whereUsed: 'KwaZulu-Natal hills & rolling grasslands, South Africa',
    climateZone: 'Subtropical Savanna Highlands',
    materialsSummary: 'Interlaced bent sapling arches lashed with reed & overlapping dry savannah grass mats',
    accentColor: '#EAB308',
    defaultTimeOfDay: 'golden',
    summary:
      'Seamless woven hemisphere constructed without walls or nails: supple wattle saplings arc into a dense geodesic grid thatched with tiered mats of golden savannah grass that breathe in summer and shed torrential rains.',
    motionNote:
      'Warm savanna breezes ripple across surrounding acacia grass plains while evening hearth light glows warmly inside the woven threshold.',
    metrics: [
      { label: 'Interior Span', value: '4.5–6.0 m' },
      { label: 'Low Doorway', value: '~0.85 m High' },
      { label: 'Core Temp', value: '20 °C Stable' },
      { label: 'Materials', value: '100% Botanical' },
    ],
    facts: [
      { k: 'Where Used', v: 'KwaZulu-Natal highlands across traditional family homesteads (*umuzi*)' },
      { k: 'When Used', v: 'Centuries old (peak Royal *ikhanda* capitals under King Shaka ~1816–1828 & living heritage)' },
      { k: 'Low Door Design', v: 'Short arched portal forces visitors to stoop respectfully, keeps heat in & aids security' },
      { k: 'Kraal Layout', v: 'Multiple beehive huts arranged in a protective circle around the central cattle enclosure (*isibaya*)' },
    ],
    history: [
      {
        year: 'c. 1500s',
        title: 'Pastoral Kraal Tradition',
        desc: 'Early Nguni communities settled the fertile valleys of KwaZulu-Natal, engineering lightweight domed huts from abundant river reeds, termite-mound clay floors, and wattle poles.',
      },
      {
        year: '1816–1828',
        title: 'Royal Homesteads of King Shaka',
        desc: 'At grand royal military settlements like Bulawayo, over a thousand immaculate woven *iQugu* huts encircled vast central cattle parades.',
      },
      {
        year: 'Late 19th C.',
        title: 'Intricate Mat-Weaving Craft',
        desc: 'Women harvested & braided tough *umqungu* savanna grass into overlapping mats crowned by ornamental woven finials (*ingqongqo*) shielding the apex against storms.',
      },
      {
        year: 'Present Day',
        title: 'Biomimetic Cooling Heritage',
        desc: 'Architectural researchers celebrate the *iQugu* dome for zero-carbon materials, aerodynamic wind resistance, and natural stack cooling.',
      },
    ],
    skyPalette: {
      dayTop: '#0284c7',
      dayHorizon: '#fef3c7',
      goldenTop: '#78350f',
      goldenHorizon: '#f59e0b',
      twilightTop: '#0f172a',
      twilightHorizon: '#3f2e4f',
    },
  },
  {
    id: 'yurt-ger',
    order: 8,
    name: 'Yurt / Ger',
    nativeName: 'Ger (Монгол гэр · "Home")',
    region: 'Eurasian & Mongolian Steppe',
    country: 'Mongolia & Central Asia',
    lat: 47.2,
    lon: 102.8,
    coordinatesLabel: '47.20° N, 102.80° E',
    whenUsed: '3,000+ Years Old (Scythian/Xiongnu nomads to modern Mongolian herders)',
    whereUsed: 'Mongolia, Kazakhstan, Kyrgyzstan & Central Asian steppes',
    climateZone: 'Extreme Continental Steppe (-40 °C winters, +35 °C summers)',
    materialsSummary: 'Collapsible willow wood lattice walls (*khana*), horsehair ropes & insulating sheep wool felt',
    accentColor: '#EF4444',
    defaultTimeOfDay: 'day',
    summary:
      'Masterpiece of nomadic engineering: an accordion-fold wooden trellis cylinder wrapped in thick pressed sheep-wool felt and taut horsehair tension belts, with roof rafters converging on the sacred sunlit wooden crown ring (*toono*).',
    motionNote:
      'Endless steppe grass sways beneath wind-whipped ceremonial silk ribbons while woodsmoke curls through the open *toono* skylight.',
    metrics: [
      { label: 'Diameter', value: '5.5–7.5 m' },
      { label: 'Packing Crew', value: '2–3 Hours' },
      { label: 'Insulation', value: 'Pressed Wool Felt' },
      { label: 'UNESCO Heritage', value: '2013 CE' },
    ],
    facts: [
      { k: 'Where Used', v: 'Eurasian Steppe across Mongolia, Kyrgyzstan (*boz üy*), and Kazakhstan (*kiiz üy*)' },
      { k: 'When Used', v: '3,000+ years continuously — over 30% of Mongolia’s population still lives in *gers* today' },
      { k: 'Sacred Alignment', v: 'Carved bright wooden doorway almost always faces South toward warmth & away from north winds' },
      { k: 'Cosmic Blueprint', v: 'Circular plan acts as a living sundial as sunlight beams rotate around the interior furniture' },
    ],
    history: [
      {
        year: 'c. 600 BCE',
        title: 'Herodotus Records Felt Steppe Tents',
        desc: 'Early Eurasian Steppe pastoralists invented collapsible willow trellises light enough for camels or ox-carts to carry between seasonal grazing pastures.',
      },
      {
        year: '1206 CE',
        title: 'Palace Gers of the Mongol Empire',
        desc: 'Under Genghis Khan and his successors, colossal royal gers mounted on massive wheeled wagons traveled across Asia housing entire imperial assemblies.',
      },
      {
        year: '17th–19th C.',
        title: 'Buddhist Cosmological Ornamentation',
        desc: 'Herders painted roof poles (*uni*) and central crown pillars (*bagana*) in vivid vermilion, cobalt, and auspicious endless knots symbolizing cosmic harmony.',
      },
      {
        year: '2013–Present',
        title: 'UNESCO Intangible Cultural Heritage',
        desc: 'Modern gers continue across Mongolia’s steppes and Ulaanbaatar, integrating solar panels seamlessly alongside 3,000-year-old wooden tension geometry.',
      },
    ],
    skyPalette: {
      dayTop: '#1d4ed8',
      dayHorizon: '#e0f2fe',
      goldenTop: '#7c2d12',
      goldenHorizon: '#fbbf24',
      twilightTop: '#0f172a',
      twilightHorizon: '#312e81',
    },
  },
  {
    id: 'minka',
    order: 9,
    name: 'Minka (Gasshō)',
    nativeName: '合掌造り (Gasshō-zukuri Minka)',
    region: 'Shirakawa-go · Hida Alps',
    country: 'Japan',
    lat: 36.257,
    lon: 136.906,
    coordinatesLabel: '36.26° N, 136.91° E',
    whenUsed: 'Edo Period (~1600s–1868) through present living mountain villages',
    whereUsed: 'Shirakawa-go & Gokayama valleys (snow-belt rural Japan)',
    climateZone: 'Heavy Mountain Snowbelt (Up to 4 m snow accumulation)',
    materialsSummary: 'Steep braided *kaya* miscanthus thatch roof bound solely with vine ropes over heavy cedar beams',
    accentColor: '#10B981',
    defaultTimeOfDay: 'golden',
    summary:
      'Dramatic 60-degree "hands-in-prayer" cedar-and-thatch farmhouse built without a single iron nail, allowing multi-ton winter snowpacks to slide clear while cavernous three-story attics nourished thriving family silkworm farms.',
    motionNote:
      'Lantern light warms translucent *shoji* paper lattice windows beside a clear flowing mountain stream and drifting alpine valley mist.',
    metrics: [
      { label: 'Roof Pitch', value: '60° Praying' },
      { label: 'Attic Levels', value: '3–4 Stories' },
      { label: 'Metal Nails', value: 'Zero' },
      { label: 'UNESCO Listed', value: '1995 CE' },
    ],
    facts: [
      { k: 'Where Used', v: 'Mountain valleys of Shirakawa-go (Gifu) & Gokayama (Toyama), Japan' },
      { k: 'When Used', v: 'Originated around 1600s Edo Period; many surviving houses exceed 250 years old' },
      { k: 'Nail-Free Flexibility', v: 'Interlocking cedar mortise-and-tenon joints + *neso* witch-hazel ropes flex cleanly during earthquakes' },
      { k: 'Warmth Economy', v: 'Ground floor sunken hearth (*irori*) warmed living spaces and dried silkworm trays tucked in the attic' },
    ],
    history: [
      {
        year: 'c. 1680',
        title: 'Adapting to Snow & Sericulture',
        desc: 'To survive brutal winter isolation in the Shōgawa river valley, rural architects steepened traditional *minka* roofs to 60°, simultaneously shedding meters of snow and unlocking huge attic lofts.',
      },
      {
        year: '1750–1850',
        title: 'Yui Communal Re-Thatching',
        desc: 'Because re-thatching a colossal roof every 30 years requires 150–200 workers, entire villages practiced *yui*—cooperative neighbor labor bonding the community for generations.',
      },
      {
        year: '1971',
        title: 'Historic Preservation Charter',
        desc: 'Villagers in Ogimachi drafted a strict citizen pledge—"Never sell, never rent, never destroy"—saving their living minka heritage from hydroelectric dams and modernization.',
      },
      {
        year: '1995–Present',
        title: 'UNESCO Living Heritage Village',
        desc: 'Dozens of authentic Edo-period *Gasshō-zukuri* homes remain active family homes overlooking terraced mountain rice paddies.',
      },
    ],
    skyPalette: {
      dayTop: '#0369a1',
      dayHorizon: '#e2e8f0',
      goldenTop: '#4c1d95',
      goldenHorizon: '#fb923c',
      twilightTop: '#020617',
      twilightHorizon: '#1e293b',
    },
  },
  {
    id: 'tongkonan',
    order: 10,
    name: 'Tongkonan',
    nativeName: 'Tongkonan ("Place to Sit")',
    region: 'Tana Toraja · Sulawesi',
    country: 'Indonesia',
    lat: -2.976,
    lon: 119.898,
    coordinatesLabel: '2.98° S, 119.90° E',
    whenUsed: 'Centuries-old Austronesian noble ancestral clan houses still erected today',
    whereUsed: 'Tana Toraja highlands, South Sulawesi, Indonesia',
    climateZone: 'Equatorial Tropical Highlands & Monsoon Forests',
    materialsSummary: 'Soaring saddleback split-bamboo roof & intricately carved polychrome ironwood timber post frame',
    accentColor: '#F43F5E',
    defaultTimeOfDay: 'golden',
    summary:
      'Monumental Austronesian ancestral clan house crowned by an astonishing soaring boat-prow roof sweeping high above carved scarlet, ochre, and ebony wall panels, with proud rows of water buffalo horns lining its towering front mast.',
    motionNote:
      'Lush tropical highland mist drifts past swaying coconut palms while warm ritual lamps flicker inside the elevated carved ancestral porch.',
    metrics: [
      { label: 'Roof Sweep', value: '12–16 m Span' },
      { label: 'Stilt Height', value: '2.5–3.5 m' },
      { label: 'Metal Fasteners', value: 'Zero Nails' },
      { label: 'Horn Trophy Rows', value: 'Noble Status' },
    ],
    facts: [
      { k: 'Where Used', v: 'Tana Toraja volcanic highlands in South Sulawesi, Indonesia' },
      { k: 'When Used', v: 'Centuries-old living Austronesian architectural lineage, still built for grand clan ceremonies' },
      { k: 'Boat Mythos', v: 'Sweeping arched saddleback roof commemorates sea-faring ancestors arriving in Sulawesi by outrigger ship' },
      { k: 'Four Sacred Colors', v: 'Carved reliefs use earth ochre (blessing), black (mortality), red (life force), and white (purity)' },
    ],
    history: [
      {
        year: 'Ancient Austronesian',
        title: 'Maritime Boat-Roof Lineage',
        desc: 'According to Torajan oral history, settlers sailed upstream along the Sa’dan River from ancestral homelands and roofed their highland homes like inverted ships resting upon sacred timber piles.',
      },
      {
        year: '16th–18th C.',
        title: 'Aristocratic Buffalo Horn Archives',
        desc: 'Mounted horns of sacrificial water buffalo (*kerbau*) ascending the soaring front pillar (*tulak somba*) visibly recorded a clan’s generational nobility and ceremonial feasts.',
      },
      {
        year: '20th Century',
        title: 'Master Woodcarving Revitalization',
        desc: 'Artisans refined more than 70 named symbolic woodcarving patterns (*pa’ssura*) across every plank, encoding proverbs, roosters, sun wheels, and fertility emblems.',
      },
      {
        year: 'Present Day',
        title: 'Sacred Center of Torajan Society',
        desc: 'Facing strictly North toward ancestral origins, modern Tongkonan compounds continue hosting major family rites and preserving nail-free interlocking joinery.',
      },
    ],
    skyPalette: {
      dayTop: '#0284c7',
      dayHorizon: '#dcfce7',
      goldenTop: '#7f1d1d',
      goldenHorizon: '#fb923c',
      twilightTop: '#0f172a',
      twilightHorizon: '#3b0764',
    },
  },
];

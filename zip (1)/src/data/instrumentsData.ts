export type InstrumentId =
  | 'accordion'
  | 'banjo'
  | 'bass-guitar'
  | 'clarinet'
  | 'euphonium'
  | 'bongo'
  | 'cello'
  | 'cymbal'
  | 'flute'
  | 'drum-kit';

export interface InstrumentMetric {
  label: string;
  value: string;
}

export interface InstrumentFact {
  k: string;
  v: string;
}

export interface InstrumentHistoryEvent {
  year: string;
  title: string;
  desc: string;
}

export interface FamousPlayer {
  name: string;
  era: string;
  genre: string;
  notableFor: string;
}

export interface MusicalInstrument {
  id: InstrumentId;
  order: number;
  name: string;
  classification: string;
  family: string;
  originRegion: string;
  eraOrigin: string;
  accentColor: string;
  materialsSummary: string;
  soundSampleTitle: string;
  soundSampleDesc: string;
  summary: string;
  motionNote: string;
  metrics: InstrumentMetric[];
  facts: InstrumentFact[];
  history: InstrumentHistoryEvent[];
  famousPlayers: FamousPlayer[];
}

export const INSTRUMENTS_DATA: MusicalInstrument[] = [
  {
    id: 'accordion',
    order: 1,
    name: 'Accordion',
    classification: 'Free-Reed Aerophone · Bellows-Driven',
    family: 'Keyboard & Free-Reed',
    originRegion: 'Vienna / Berlin, Central Europe',
    eraOrigin: '1822–1829 (Patent 1829)',
    accentColor: '#EF4444',
    materialsSummary: 'Seasoned spruce & mahogany casing, pleated cardboard-leather bellows, tempered Swedish steel reeds, celluloid keys',
    soundSampleTitle: 'Parisian Musette & Tango Reed Phrase',
    soundSampleDesc: 'Dual-detuned treble reeds with warm bass-chord accompaniment',
    summary:
      'A portable bellows-driven free-reed instrument uniting melody piano keys on the right hand with a Stradella bass-and-chord button matrix on the left—allowing a single musician to perform melody, harmony, and bass simultaneously.',
    motionNote:
      'Pleated crimson bellows expand and compress rhythmically while treble piano keys and bass chord buttons depress in cadence.',
    metrics: [
      { label: 'Pitch Range', value: 'F3 – A6 (41 keys)' },
      { label: 'Bass Matrix', value: '120 Stradella' },
      { label: 'Reed Sets', value: '4 Treble / 5 Bass' },
      { label: 'First Patent', value: '1829 · Vienna' },
    ],
    facts: [
      { k: 'Acoustic Principle', v: 'Pressurized air from hand-pumped bellows vibrates riveted steel free-reeds tuned in octave & musette pairs' },
      { k: 'Treble & Bass Layout', v: 'Right-hand piano keyboard (or chromatic buttons) paired with left-hand circle-of-fifths bass and chord buttons' },
      { k: 'Global Folk Adoption', v: 'Cornerstone of French musette, Argentine tango (bandoneón/accordion), Cajun zydeco, Norteño, and Balkan folk' },
      { k: 'Expression Control', v: 'Dynamic volume, vibrato, and bellows shake are shaped directly by arm pressure rather than key velocity' },
    ],
    history: [
      {
        year: 'c. 3000 BCE / 1777',
        title: 'Chinese Sheng Free-Reed Inspiration',
        desc: 'European instrument makers in St. Petersburg and Paris studied the ancient Chinese sheng mouth organ, discovering that free-vibrating metal tongues maintain pitch stability under changing air pressure.',
      },
      {
        year: '1822',
        title: 'Buschmann’s Handäoline in Berlin',
        desc: 'Christian Friedrich Ludwig Buschmann attached hand-operated leather bellows to a small frame of metal reeds, creating the direct precursor to the modern accordion.',
      },
      {
        year: '1829',
        title: 'Cyrill Demian’s Vienna Patent',
        desc: 'Armenian-Austrian maker Cyrill Demian patented the "Accordion" in Vienna—named because each left-hand key sounded a complete pre-arranged musical chord ("Akkord").',
      },
      {
        year: '1850s–1920s',
        title: 'Stradella Bass & Italian Castelfidardo Boom',
        desc: 'Paolo Soprani and Mariano Dallapé established industrial accordion crafting in Castelfidardo, Italy, pairing the 120-button Stradella bass with piano keyboards for touring orchestras.',
      },
      {
        year: '1950s–Present',
        title: 'Tango Nuevo, Zydeco & Jazz Virtuosity',
        desc: 'Accordionists and free-reed masters elevated the instrument into concert halls, film scores, jazz ensembles, rock, and Latin folk traditions across every continent.',
      },
    ],
    famousPlayers: [
      {
        name: 'Richard Galliano',
        era: 'b. 1950 · France',
        genre: 'New Musette & Jazz',
        notableFor: 'Mentored by Astor Piazzolla; transformed French musette into a modern jazz concert idiom.',
      },
      {
        name: 'Clifton Chenier',
        era: '1925–1987 · USA',
        genre: 'Zydeco & Blues',
        notableFor: 'Crowned the "King of Zydeco," blending Cajun waltzes with R&B and blues on piano accordion.',
      },
      {
        name: 'Myron Floren',
        era: '1919–2005 · USA',
        genre: 'Polka & Television Pop',
        notableFor: 'Virtuoso featured soloist on The Lawrence Welk Show, bringing accordion music to millions weekly.',
      },
      {
        name: 'Julieta Venegas',
        era: 'b. 1970 · Mexico',
        genre: 'Latin Pop & Alternative',
        notableFor: 'Grammy-winning singer-songwriter who anchored modern Latin pop hits around accordion hooks.',
      },
    ],
  },
  {
    id: 'banjo',
    order: 2,
    name: 'Banjo',
    classification: 'Plucked Membrane Chordophone',
    family: 'Plucked Strings',
    originRegion: 'West Africa → Caribbean → American South',
    eraOrigin: '17th Century Diaspora → 1840s Resonator',
    accentColor: '#F59E0B',
    materialsSummary: 'Curly maple rim & resonator, stretched Mylar/calfskin drumhead, ebony fingerboard, chrome tension hoop, 5 steel strings',
    soundSampleTitle: 'Bluegrass Three-Finger Scruggs Roll',
    soundSampleDesc: 'Crisp, percussive syncopated 5-string picking roll',
    summary:
      'A bright, incisive stringed instrument whose stretched drumhead membrane radiates crisp attack and shimmering overtones—born from West African gourd lutes carried across the Atlantic and transformed into a pillar of folk, bluegrass, and early jazz.',
    motionNote:
      'Five steel strings shimmer across the ivory drumhead while the maple resonator rim subtly catches warm stage reflections.',
    metrics: [
      { label: 'Tuning (5-Str)', value: 'g – D – G – B – D' },
      { label: 'Head Diameter', value: '27.9 cm (11 in)' },
      { label: 'Short 5th String', value: 'High Drone Peg' },
      { label: 'Acoustic Peak', value: 'Fast Decay Snap' },
    ],
    facts: [
      { k: 'Drumhead Resonance', v: 'Unlike hollow wood guitars, strings press a wooden bridge directly onto a taut membrane, producing sharp percussive snap' },
      { k: 'The Drone 5th String', v: 'A shortened high-pitched thumb string pegged halfway up the neck provides continuous rhythmic pedal harmony' },
      { k: 'Clawhammer vs Scruggs', v: 'Old-time downstroke "frailing" contrasts with Earl Scruggs’ rapid 3-finger upward picking rolls' },
      { k: 'Variants', v: '5-string open-back, 5-string resonator bluegrass, 4-string tenor (Irish/jazz), and 6-string banjitar' },
    ],
    history: [
      {
        year: 'Pre-1600s',
        title: 'West African Akonting & Ngoni Ancestors',
        desc: 'Jola, Mandinka, and Akan peoples crafted calabash gourd lutes covered in animal skin with a short thumb drone string—called akonting, xalam, and molo.',
      },
      {
        year: '1670s–1780s',
        title: 'Caribbean & Colonial "Banza" Emergence',
        desc: 'Enslaved African musicians in Jamaica, Martinique, and Virginia built skin-headed gourd instruments documented as "strums," "banza," and "banjar" by Thomas Jefferson in 1781.',
      },
      {
        year: '1830s–1880s',
        title: 'Wooden Rim, Frets & Metal Tension Hoops',
        desc: 'Joel Walker Sweeney and New York/Boston workshops replaced gourds with bent wooden drum rims, added frets, and introduced geared tuners and steel strings.',
      },
      {
        year: '1920s–1940s',
        title: 'Dixieland Jazz & Resonator Invention',
        desc: 'Four-string plectrum and tenor banjos cut through loud brass bands in New Orleans jazz, while Gibson’s Mastertone wooden resonator projected volume for bluegrass stages.',
      },
      {
        year: '1945–Present',
        title: 'Scruggs Style, Folk Revival & Cross-Genre Fusion',
        desc: 'Earl Scruggs’ 1945 Grand Ole Opry debut ignited modern bluegrass, while Béla Fleck later expanded the banjo into jazz, classical concertos, and African-American roots collaborations.',
      },
    ],
    famousPlayers: [
      {
        name: 'Earl Scruggs',
        era: '1924–2012 · USA',
        genre: 'Bluegrass',
        notableFor: 'Pioneered high-speed 3-finger syncopated picking ("Scruggs style") and composed Foggy Mountain Breakdown.',
      },
      {
        name: 'Béla Fleck',
        era: 'b. 1958 · USA',
        genre: 'Jazz, Bluegrass & Classical',
        notableFor: '18-time Grammy winner who pushed the 5-string banjo into bebop jazz and orchestral concertos.',
      },
      {
        name: 'Pete Seeger',
        era: '1919–2014 · USA',
        genre: 'American Folk',
        notableFor: 'Popularized the long-neck 5-string banjo and wrote the definitive folk instruction manual.',
      },
      {
        name: 'Rhiannon Giddens',
        era: 'b. 1977 · USA',
        genre: 'Americana & Roots Revival',
        notableFor: 'Pulitzer-winning scholar and performer reclaiming the banjo’s African-American heritage.',
      },
    ],
  },
  {
    id: 'bass-guitar',
    order: 3,
    name: 'Bass Guitar',
    classification: 'Electromagnetic Plucked Chordophone',
    family: 'Electric Strings',
    originRegion: 'Fullerton, California, USA',
    eraOrigin: '1936 (Tutmarc) → 1951 (Fender Precision)',
    accentColor: '#EA580C',
    materialsSummary: 'Alder sunburst body, bolt-on maple neck, rosewood fingerboard, split-coil magnetic pickup, 4 steel-wound strings',
    soundSampleTitle: 'Groovy Fingerstyle Electric Bassline',
    soundSampleDesc: 'Warm, punchy low-end groove with resonant string harmonics',
    summary:
      'The low-frequency rhythmic and harmonic anchor of modern music—replacing the bulky upright double bass with a solid-body, fretted, magnetically amplified instrument that transformed rock, funk, Motown, jazz, and pop.',
    motionNote:
      'Four thick nickel-wound strings vibrate above the split-coil magnetic pickups as subtle light sweeps across the tobacco sunburst lacquer.',
    metrics: [
      { label: 'Standard Tuning', value: 'E1 – A1 – D2 – G2' },
      { label: 'Scale Length', value: '86.4 cm (34 in)' },
      { label: 'Lowest Note', value: '41.2 Hz (E1)' },
      { label: 'Breakthrough', value: '1951 · Precision' },
    ],
    facts: [
      { k: 'Electromagnetic Pickup', v: 'Steel string vibrations disturb permanent magnet coils, generating an AC audio signal fed to high-wattage bass amplifiers' },
      { k: 'Fretted Intonation', v: 'Metal frets gave bassists pinpoint pitch accuracy ("Precision") and faster horizontal mobility than upright string basses' },
      { k: 'Playing Techniques', v: 'Fingerstyle plucking, plectrum picking, Larry Graham’s thumb-slap & pop, palm muting, and Jaco’s fretless harmonics' },
      { k: 'Harmonic Bridge', v: 'Sits between drum kit rhythm and guitar/keyboard harmony, locking groove pocket via root-fifth-octave motion' },
    ],
    history: [
      {
        year: '1936',
        title: 'Paul Tutmarc’s Audiovox Model 736',
        desc: 'Seattle musician Paul Tutmarc built the first horizontal solid-body fretted electric bass guitar, though only ~100 units were produced.',
      },
      {
        year: '1951',
        title: 'Leo Fender’s Precision Bass',
        desc: 'Leo Fender introduced the mass-produced Precision Bass alongside the Bassman amp, letting bassists travel in a car trunk and compete in volume with electric guitars and horns.',
      },
      {
        year: '1960–1968',
        title: 'Jazz Bass, Motown & Beatlemania',
        desc: 'Fender’s dual-pickup Jazz Bass and Paul McCartney’s melodic Höfner violin bass elevated the instrument from background timekeeper to melodic lead voice.',
      },
      {
        year: '1970s',
        title: 'Slap Funk & Fretless Virtuosity',
        desc: 'Larry Graham invented percussive slap-and-pop bass in Sly & the Family Stone, while Jaco Pastorius ripped the frets out of his Jazz Bass to unleash singing horn-like jazz solos.',
      },
      {
        year: '1980s–Present',
        title: '5/6-String Extended Range & Active Electronics',
        desc: 'Low-B 5-string basses, active preamps, and synth-bass hybrids extended sub-bass reach down to 31 Hz across R&B, metal, fusion, and pop.',
      },
    ],
    famousPlayers: [
      {
        name: 'James Jamerson',
        era: '1936–1983 · USA',
        genre: 'Motown Soul & R&B',
        notableFor: 'Uncredited Funk Brothers architect who played legendary syncopated lines on dozens of #1 Motown hits.',
      },
      {
        name: 'Jaco Pastorius',
        era: '1951–1987 · USA',
        genre: 'Jazz Fusion',
        notableFor: 'Redefined electric bass as a solo instrument with fretless lyricism, false harmonics, and Weather Report.',
      },
      {
        name: 'Paul McCartney',
        era: 'b. 1942 · UK',
        genre: 'Rock & Pop',
        notableFor: 'Crafted counterpoint melodic basslines for The Beatles that changed pop arrangement forever.',
      },
      {
        name: 'Flea (Michael Balzary)',
        era: 'b. 1962 · Australia / USA',
        genre: 'Funk Rock',
        notableFor: 'Explosive slap-bass and melodic punk-funk energy driving the Red Hot Chili Peppers.',
      },
    ],
  },
  {
    id: 'clarinet',
    order: 4,
    name: 'Clarinet',
    classification: 'Single-Reed Cylindrical Woodwind',
    family: 'Woodwind Aerophone',
    originRegion: 'Nuremberg, Germany',
    eraOrigin: 'c. 1700 (J.C. Denner)',
    accentColor: '#60A5FA',
    materialsSummary: 'African Blackwood (grenadilla) bore, silver-plated Boehm keywork, ebonite mouthpiece, cane reed',
    soundSampleTitle: 'Clarinet Chalumeau-to-Clarion Melody',
    soundSampleDesc: 'Woody, warm low-register glissando rising into bright clarion tones',
    summary:
      'A cylindrical-bore single-reed woodwind celebrated for its extraordinarily wide ~3.5-octave range—shifting effortlessly from dark, velvet chalumeau lows to expressive, singing clarion and sparkling altissimo highs.',
    motionNote:
      'Silver Boehm key cups articulate rapidly down the ebony grenadilla body while subtle air shimmer dances from the flared bell.',
    metrics: [
      { label: 'Pitch Range', value: 'D3 – Bb6 (~3.5 Oct)' },
      { label: 'Acoustic Bore', value: 'Cylindrical · Closed' },
      { label: 'Overblows At', value: '12th (Octave + 5th)' },
      { label: 'Key System', value: '17-Key Boehm (1844)' },
    ],
    facts: [
      { k: 'Odd-Harmonic Pipe', v: 'Acting as a closed cylindrical tube, the clarinet suppresses even harmonics in its low register, creating its warm hollow timbre' },
      { k: 'Overblowing the 12th', v: 'Unlike flutes or oboes that jump an octave on the register key, the clarinet jumps a twelfth (octave plus fifth), requiring complex keywork' },
      { k: 'Four Expressive Registers', v: 'Dark Chalumeau, veiled Throat, clear singing Clarion, and piercing Altissimo' },
      { k: 'Multi-Genre Ubiquity', v: 'Essential in symphony orchestras, Mozart/Brahms chamber works, New Orleans/Swing jazz, and Klezmer music' },
    ],
    history: [
      {
        year: 'c. 1690–1700',
        title: 'Denner Transforms the Chalumeau',
        desc: 'Nuremberg master Johann Christoph Denner added a speaker/register key and flared bell to the simple folk chalumeau, unlocking the bright trumpet-like "clarino" upper register—giving the "clarinetto" its name.',
      },
      {
        year: '1791',
        title: 'Mozart’s Clarinet Concerto',
        desc: 'Enamored by virtuoso Anton Stadler’s basset clarinet, Wolfgang Amadeus Mozart composed his Clarinet Quintet and Concerto in A major, cementing the instrument in classical repertoire.',
      },
      {
        year: '1839–1844',
        title: 'Hyacinthe Klosé & the Boehm System',
        desc: 'Adapting Theobald Boehm’s ring-key mechanics with Louis-Auguste Buffet, Klosé created the 17-key, 6-ring Boehm clarinet still standard across most of the world today.',
      },
      {
        year: '1920s–1940s',
        title: 'Swing Era & Klezmer Spotlight',
        desc: 'Benny Goodman ("The King of Swing") and Artie Shaw made the clarinet the star solo voice of the Big Band era while Klezmer masters preserved its vocal sighing bends.',
      },
    ],
    famousPlayers: [
      {
        name: 'Benny Goodman',
        era: '1909–1986 · USA',
        genre: 'Swing Jazz & Classical',
        notableFor: 'The "King of Swing" who broke Carnegie Hall’s jazz barrier in 1938 and commissioned Bartók & Copland.',
      },
      {
        name: 'Artie Shaw',
        era: '1910–2004 · USA',
        genre: 'Big Band Swing',
        notableFor: 'Iconic fluid altissimo tone and chart-topping "Begin the Beguine" clarinet solos.',
      },
      {
        name: 'Sabine Meyer',
        era: 'b. 1959 · Germany',
        genre: 'Classical & Chamber',
        notableFor: 'World-renowned concert soloist whose appointment at the Berlin Philharmonic became historic.',
      },
      {
        name: 'Giora Feidman',
        era: 'b. 1936 · Argentina / Israel',
        genre: 'Klezmer & World',
        notableFor: 'Global ambassador of expressive Klezmer clarinet phrasing and Schindler’s List soundtrack solos.',
      },
    ],
  },
  {
    id: 'euphonium',
    order: 5,
    name: 'Euphonium',
    classification: 'Conical-Bore Valved Brass Aerophone',
    family: 'Low Brass',
    originRegion: 'Weimar / London, Europe',
    eraOrigin: '1843 (Ferdinand Sommer)',
    accentColor: '#FBBF24',
    materialsSummary: 'Yellow & rose brass conical tubing, silver/gold lacquer finish, 4 compensating stainless-steel piston valves',
    soundSampleTitle: 'Velvety Brass Lyrical Solo',
    soundSampleDesc: 'Warm, mellow baritone-tenor conical brass phrase',
    summary:
      'Named from the Greek "euphonos" meaning "sweet-voiced," the euphonium is a wide conical-bore tenor-baritone brass horn prized for a lush, cello-like warmth that bridges orchestral brass and woodwind choirs.',
    motionNote:
      'Three top-action and fourth side compensating brass pistons cycle gracefully while specular light glides over the wide bell flare.',
    metrics: [
      { label: 'Fundamental Pitch', value: 'Bb1 (9 ft Tubing)' },
      { label: 'Bore Profile', value: 'Wide Conical Flare' },
      { label: 'Valve Layout', value: '3+1 Compensating' },
      { label: 'Coined In', value: '1843 · "Sweet-Voiced"' },
    ],
    facts: [
      { k: 'Conical vs Cylindrical Brass', v: 'Unlike the bright cylindrical trombone or trumpet, the euphonium’s continuously expanding cone produces mellow, dark overtones' },
      { k: '3+1 Compensating System', v: 'Invented by David Blaikley in 1874, the 4th valve routes air through extra compensating loops so low pedal notes stay dead in tune' },
      { k: 'Lead Voice of Wind Bands', v: 'Acts as the "cello of the concert band," carrying sweeping countermelodies in Holst, Grainger, and Sousa works' },
      { k: 'Orchestral Appearances', v: 'Featured memorably in Gustav Holst’s "The Planets" (Mars & Jupiter), Mahler’s 7th Symphony, and Strauss’s "Don Quixote"' },
    ],
    history: [
      {
        year: '1817–1830s',
        title: 'From Ophicleide to Valved Horns',
        desc: 'Prior to piston valves, keyed brass ophicleides and serpents carried low harmonies—until Heinrich Stölzel and Friedrich Blühmel’s valve patents unlocked smooth chromatic brass.',
      },
      {
        year: '1843',
        title: 'Sommer’s Euphonion in Weimar',
        desc: 'Ferdinand Sommer designed a wide-bore valved brass instrument called the "Sommerophone" or "Euphonion," prized immediately for its singing solo beauty.',
      },
      {
        year: '1874',
        title: 'Boosey & Co. Compensating Valves',
        desc: 'David Blaikley patented the automatic compensating piston system in London, giving the British brass band euphonium unmatched low-register intonation.',
      },
      {
        year: '1900s–Present',
        title: 'Sousa Bands, British Brass & Solo Virtuosos',
        desc: 'From Simone Mantia in John Philip Sousa’s band to modern soloists Steven Mead and Brian Bowman, the euphonium became a premiere concert solo horn.',
      },
    ],
    famousPlayers: [
      {
        name: 'Simone Mantia',
        era: '1873–1951 · Italy / USA',
        genre: 'Concert Band Soloist',
        notableFor: 'Star soloist for John Philip Sousa and Arthur Pryor, setting early virtuoso standards.',
      },
      {
        name: 'Steven Mead',
        era: 'b. 1962 · UK',
        genre: 'Classical & Brass Band',
        notableFor: 'Internationally acclaimed British virtuoso who premiered dozens of contemporary euphonium concertos.',
      },
      {
        name: 'Brian Bowman',
        era: 'b. 1946 · USA',
        genre: 'Symphonic Wind & Solo',
        notableFor: 'Former U.S. Navy & Air Force soloist and pioneering educator who shaped American euphonium pedagogy.',
      },
      {
        name: 'Bastien Baumet',
        era: 'b. 1988 · France',
        genre: 'Classical & Contemporary',
        notableFor: 'Principal soloist of the French Police Band and winner of major international brass competitions.',
      },
    ],
  },
  {
    id: 'bongo',
    order: 6,
    name: 'Bongo',
    classification: 'Rope-Tensioned Hand Drum · Membranophone',
    family: 'Hand Percussion',
    originRegion: 'Eastern Cuba & World Folk Traditions',
    eraOrigin: 'Late 19th Century (Oriente, Cuba)',
    accentColor: '#D97706',
    materialsSummary: 'Hand-carved hardwood barrel shell, natural calfskin/rawhide heads, braided tension lacing ropes',
    soundSampleTitle: 'Syncopated Afro-Cuban Hand-Drum Martillo',
    soundSampleDesc: 'Alternating crisp high pops and warm resonant bass thumps',
    summary:
      'A classic rope-laced wooden hand drum delivering rapid, expressive conversations between crisp open slaps, muted heel-toe strokes, and warm deep bass tones across Latin, folk, and world percussion ensembles.',
    motionNote:
      'Braided rawhide tension cords frame the taut drumheads as subtle rhythmic membrane pulses ripple across the top skin.',
    metrics: [
      { label: 'Stroke Palette', value: 'Open · Slap · Bass' },
      { label: 'Classic Pattern', value: '8-Stroke Martillo' },
      { label: 'Head Material', value: 'Cured Calfskin' },
      { label: 'Origin', value: 'c. 1890 · Cuba' },
    ],
    facts: [
      { k: 'The Martillo ("Hammer") Groove', v: 'Standard 8-beat thumb-and-finger alternating pattern anchoring salsa, son cubano, and Latin jazz rhythms' },
      { k: 'Hand-Tuned Tension', v: 'Rawhide rope lacing (and later metal lugs) tensions the skins high enough to project crisp slaps over brass and guitars' },
      { k: 'Macho & Hembra Roles', v: 'In twin bongo sets and double-headed folk barrel drums, smaller high skins articulate solos while larger skins anchor pulse' },
      { k: 'Global Percussion Cousins', v: 'Shares rope-laced barrel-shell craftsmanship with West African djembe/talking drums and South Asian dholak/mridangam' },
    ],
    history: [
      {
        year: 'Pre-1890s',
        title: 'Central African Bantu & Yoruba Drum Heritage',
        desc: 'Enslaved African communities in eastern Cuba preserved hollowed log drums with pegged or laced animal skins used in Abakuá and Bantu ceremonial rhythms.',
      },
      {
        year: 'c. 1890–1910',
        title: 'Birth of Son Cubano in Oriente',
        desc: 'Musicians in Santiago and Guantánamo adapted small twin and barrel-laced hand drums to accompany the tres guitar in early Son Cubano.',
      },
      {
        year: '1920s–1940s',
        title: 'Sexteto Habanero & Mechanical Lugs',
        desc: 'As Son swept Havana and New York, bongoseros swapped fire-heated tacked heads for tunable hardware and drove mambo & Afro-Cuban jazz orchestras.',
      },
      {
        year: '1950s–Present',
        title: 'Beatnik Poetry, Salsa & Global Fusion',
        desc: 'From Mongo Santamaría and Jack Kerouac’s Beat coffeehouses to stadium salsa and acoustic pop, hand drums became universal icons of rhythmic expression.',
      },
    ],
    famousPlayers: [
      {
        name: 'Mongo Santamaría',
        era: '1917–2003 · Cuba / USA',
        genre: 'Afro-Cuban Jazz & Salsa',
        notableFor: 'Master percussionist who composed "Afro Blue" and fused Cuban percussion with jazz and soul.',
      },
      {
        name: 'Chano Pozo',
        era: '1915–1948 · Cuba',
        genre: 'Bebop & Cubop',
        notableFor: 'Co-created Afro-Cuban bebop with Dizzy Gillespie ("Manteca"), transforming jazz percussion forever.',
      },
      {
        name: 'Giovanni Hidalgo',
        era: 'b. 1963 · Puerto Rico',
        genre: 'Latin Jazz Virtuoso',
        notableFor: 'Renowned for jaw-dropping speed, ambidextrous independence, and melodic hand-drum phrasing.',
      },
      {
        name: 'Jack Costanzo',
        era: '1919–2018 · USA',
        genre: 'Mambo & Hollywood Jazz',
        notableFor: 'Known as "Mr. Bongo," bringing Afro-Cuban hand drumming to Stan Kenton, Nat King Cole, and film scores.',
      },
    ],
  },
  {
    id: 'cello',
    order: 7,
    name: 'Cello',
    classification: 'Bowed String Chordophone · Violoncello',
    family: 'Orchestral Strings',
    originRegion: 'Cremona / Brescia, Northern Italy',
    eraOrigin: 'c. 1550 (Andrea Amati)',
    accentColor: '#C2410C',
    materialsSummary: 'Carved European spruce top, flamed maple back & scroll, ebony fingerboard, boxwood pegs, steel endpin, Pernambuco bow',
    soundSampleTitle: 'Solo Cello Bach-Inspired Arpeggio',
    soundSampleDesc: 'Deep, singing bowed-string melody with warm wooden resonance',
    summary:
      'Short for "violoncello" ("small large viol"), the cello is revered for possessing the closest acoustic range and emotional nuance to the human voice—anchoring symphony orchestras, string quartets, and breathtaking solo repertoire.',
    motionNote:
      'A Pernambuco horsehair bow glides gracefully across the four strings above carved f-holes while subtle string shimmer vibrates over the maple bridge.',
    metrics: [
      { label: 'Open Strings', value: 'C2 – G2 – D3 – A3' },
      { label: 'Body Length', value: '~75.5 cm' },
      { label: 'Compass', value: '4+ Octaves' },
      { label: 'Golden Makers', value: 'Stradivari · 1710s' },
    ],
    facts: [
      { k: 'Human Voice Timbre', v: 'Its C2–A5 vocal register and rich woody formants mirror both baritone warmth and soprano lyricism' },
      { k: 'Spruce & Maple Acoustics', v: 'Carved resonant spruce top with an internal bass bar and spruce soundpost transfers bow energy into air projected through twin f-holes' },
      { k: 'Forma B Breakthrough', v: 'Antonio Stradivari’s ~1707–1710 "Forma B" proportions shrunk earlier oversized bass violins into the agile modern concert cello' },
      { k: 'Pizzicato & Arco', v: 'Combines sustained singing bowed legato (arco) with rich plucked basslines (pizzicato) across classical, film, and rock music' },
    ],
    history: [
      {
        year: 'c. 1530–1560',
        title: 'Andrea Amati’s Cremona Bass Violins',
        desc: 'Northern Italian luthiers Andrea Amati and Gasparo da Salò crafted early three- and four-string bass violins to support Renaissance church and court ensembles.',
      },
      {
        year: '1707–1720',
        title: 'Stradivari’s "Forma B" & Bach’s Six Suites',
        desc: 'Antonio Stradivari perfected the sleek Forma B cello silhouette just as J.S. Bach composed his immortal Six Suites for Unaccompanied Cello (BWV 1007–1012).',
      },
      {
        year: '1845–1880',
        title: 'Adrien-François Servais & the Endpin',
        desc: 'Belgian virtuoso Servais popularized the telescoping floor endpin, freeing cellists from gripping the instrument solely with their knees and unleashing Romantic virtuosity.',
      },
      {
        year: '1936–Present',
        title: 'Casals Rediscovery & Global Stardom',
        desc: 'Pablo Casals’ landmark recordings of the Bach Cello Suites, followed by Rostropovich, Jacqueline du Pré, and Yo-Yo Ma, made the cello one of the most beloved solo instruments worldwide.',
      },
    ],
    famousPlayers: [
      {
        name: 'Yo-Yo Ma',
        era: 'b. 1955 · France / USA',
        genre: 'Classical & Silkroad Cross-Cultural',
        notableFor: '19-time Grammy winner celebrated worldwide for Bach Suites, film scores, and global musical diplomacy.',
      },
      {
        name: 'Pablo Casals',
        era: '1876–1973 · Catalonia / Spain',
        genre: 'Classical',
        notableFor: 'Discovered J.S. Bach’s Cello Suites in a Barcelona thrift shop at age 13 and brought them back to concert stages.',
      },
      {
        name: 'Jacqueline du Pré',
        era: '1945–1987 · UK',
        genre: 'Romantic Classical',
        notableFor: 'Legendary 1965 recording of Elgar’s Cello Concerto, renowned for fearless emotional intensity.',
      },
      {
        name: 'Mstislav Rostropovich',
        era: '1927–2007 · Russia / Azerbaijan',
        genre: 'Classical',
        notableFor: 'Inspired over 100 major commissions from Shostakovich, Prokofiev, and Britten.',
      },
    ],
  },
  {
    id: 'cymbal',
    order: 8,
    name: 'Cymbal',
    classification: 'Concussion / Struck Metallic Idiophone',
    family: 'Metallic Percussion',
    originRegion: 'Anatolia / Constantinople → Global',
    eraOrigin: 'c. 1200 BCE (Ancient Bronze) · 1623 Zildjian',
    accentColor: '#EAB308',
    materialsSummary: 'Hand-hammered B20 bell bronze (80% copper, 20% tin + trace silver), concentric lathed grooves, stitched leather hand strap',
    soundSampleTitle: 'Dramatic Orchestral Cymbal Swell & Crash',
    soundSampleDesc: 'Luminous shimmering bronze harmonics rising into a crisp crash',
    summary:
      'A spun dome-centered bronze alloy disc whose complex, inharmonic metallic overtones produce everything from whispered brush shimmers and sparkling ride patterns to thunderous orchestral crashes.',
    motionNote:
      'The hand-lathed B20 bronze disc shimmers with concentric metallic reflections and gentle resonant oscillation.',
    metrics: [
      { label: 'Classic Alloy', value: 'B20 (80 Cu / 20 Sn)' },
      { label: 'Diameter Range', value: '36–56 cm (14–22 in)' },
      { label: 'Spectrum', value: 'Inharmonic Shimmer' },
      { label: 'Foundry Legacy', value: '1623 · Constantinople' },
    ],
    facts: [
      { k: 'B20 Bell Bronze Secret', v: 'Combining 80% copper with 20% tin—and slow rolling/annealing—creates crystalline grain structure capable of sustaining bright shimmer without cracking' },
      { k: 'Bell, Bow & Edge Zones', v: 'The raised central dome (bell) produces a clear high ping, the mid-bow gives wash, and the tapered rim explodes into wide white-noise crash' },
      { k: 'Hand Hammering & Lathing', v: 'Thousands of hammer strikes create irregular density pockets that scatter partials into complex, warm musical "trash" and sustain' },
      { k: 'Forms', v: 'Handheld crash pairs, suspended orchestral cymbals, drum-kit ride, crash, hi-hat pairs, and splash/china accents' },
    ],
    history: [
      {
        year: 'c. 1200 BCE–300 CE',
        title: 'Ancient Assyrian, Greek & Roman Cymbala',
        desc: 'Bronze percussion discs appeared in Mesopotamian reliefs, Greek Dionysian rites ("kymbalon"), and Roman military ensembles across the Mediterranean.',
      },
      {
        year: '1623',
        title: 'Avedis Zildjian’s Constantinople Foundry',
        desc: 'Armenian alchemist Avedis perfected a secret copper-tin-silver smelting process for Ottoman Janissary bands; the Sultan named him "Zildjian" ("cymbal maker").',
      },
      {
        year: '1770s–1880s',
        title: 'Turkish Janissary Craze in Europe',
        desc: 'Mozart, Haydn, Beethoven (9th Symphony), and Berlioz imported Turkish cymbals into European symphony orchestras for dramatic climax color.',
      },
      {
        year: '1920s–Present',
        title: 'Jazz Ride & Modern Drum Kit Revolution',
        desc: 'Avedis Zildjian III moved production to Quincy, Massachusetts in 1929 and partnered with Gene Krupa and Papa Jo Jones to invent the Ride, Crash, Hi-Hat, and Splash cymbals.',
      },
    ],
    famousPlayers: [
      {
        name: 'Papa Jo Jones',
        era: '1911–1985 · USA',
        genre: 'Swing & Jazz',
        notableFor: 'Shifted jazz timekeeping from heavy bass drum to a soaring, swinging hi-hat and ride cymbal pulse.',
      },
      {
        name: 'Dame Evelyn Glennie',
        era: 'b. 1965 · Scotland',
        genre: 'Orchestral & Solo Percussion',
        notableFor: 'Grammy-winning solo percussionist famed for extraordinarily nuanced suspended cymbal swells and dynamics.',
      },
      {
        name: 'Tony Williams',
        era: '1945–1997 · USA',
        genre: 'Post-Bop & Fusion',
        notableFor: 'Transformed the Miles Davis Quintet with explosive, conversational ride-cymbal phrasing at age 17.',
      },
      {
        name: 'Elvin Jones',
        era: '1927–2004 · USA',
        genre: 'Modal & Avant-Garde Jazz',
        notableFor: 'Created swirling oceans of polyrhythmic cymbal wash behind John Coltrane’s classic quartet.',
      },
    ],
  },
  {
    id: 'flute',
    order: 9,
    name: 'Flute',
    classification: 'Edge-Blown Open Aerophone',
    family: 'Woodwind Aerophone',
    originRegion: 'Prehistoric Eurasia & Global Cultures',
    eraOrigin: 'c. 40,000 BCE (Bone Flutes) → Bamboo & Boehm',
    accentColor: '#10B981',
    materialsSummary: 'Seasoned golden bamboo body, crimson silk/thread bindings, precision embouchure blow-hole & 6–7 tone holes',
    soundSampleTitle: 'Serene Bamboo & Concert Flute Melody',
    soundSampleDesc: 'Pure, airy breath-driven lyrical flute improvisation',
    summary:
      'Humanity’s oldest known pitched melody instrument—producing luminous, breathy pure tones when a focused airstream splits across a sharp bevelled embouchure edge, spanning from ancient bamboo bansuri and shakuhachi to silver concert flutes.',
    motionNote:
      'Warm golden bamboo gleams with crimson silk bindings while gentle breath-note particles drift smoothly from the embouchure and tone holes.',
    metrics: [
      { label: 'Oldest Known', value: '~40,000 BCE' },
      { label: 'Acoustic Tube', value: 'Open Both Ends' },
      { label: 'Pitch Range', value: 'C4 – D7 (3+ Oct)' },
      { label: 'Overblows At', value: 'Octave (2:1)' },
    ],
    facts: [
      { k: 'Edge-Tone Physics', v: 'An air jet oscillating across the embouchure hole edge excites standing waves inside an open-ended cylindrical pipe' },
      { k: 'Microtonal Expressiveness', v: 'Simple-system bamboo flutes (like Indian bansuri or Irish flutes) allow silky pitch bends (meend) by sliding fingers across holes' },
      { k: 'Open Cylindrical Harmonics', v: 'Unlike the clarinet, a flute is open at both ends, supporting all harmonics and overblowing cleanly at the octave' },
      { k: 'Universal Cultural Presence', v: 'Found independently across ancient China (dizi), India (bansuri), Japan (shakuhachi), Andes (quena), and Europe (Boehm flute)' },
    ],
    history: [
      {
        year: 'c. 40,000 BCE',
        title: 'Hohle Fels Paleolithic Bone Flutes',
        desc: 'Archaeologists in southern Germany uncovered 40,000-year-old vulture-bone and mammoth-ivory flutes—proving Homo sapiens crafted pitched music during the Ice Age.',
      },
      {
        year: 'c. 1500 BCE–500 CE',
        title: 'Bamboo Bansuri, Dizi & Transverse Traditions',
        desc: 'Transverse bamboo flutes became sacred and classical emblems across South and East Asia, celebrated in Indian classical ragas and Chinese court ensembles.',
      },
      {
        year: '1670s–1750s',
        title: 'Baroque Conical Wooden Traverso',
        desc: 'French makers (Hotteterre) divided the wooden flute into jointed sections with a single D# key, inspiring concertos by Bach, Vivaldi, and Quantz.',
      },
      {
        year: '1847',
        title: 'Theobald Boehm’s Cylindrical Metal Flute',
        desc: 'Munich goldsmith and flutist Theobald Boehm redesigned finger-hole acoustics mathematically and added keywork axles, yielding today’s silver concert flute.',
      },
    ],
    famousPlayers: [
      {
        name: 'Pandit Hariprasad Chaurasia',
        era: 'b. 1938 · India',
        genre: 'Hindustani Classical (Bansuri)',
        notableFor: 'Brought the simple bamboo bansuri to global concert status with breathtaking microtonal raga mastery.',
      },
      {
        name: 'Sir James Galway',
        era: 'b. 1939 · Northern Ireland',
        genre: 'Classical & Crossover',
        notableFor: 'Known as "The Man with the Golden Flute," former Berlin Philharmonic principal and global solo icon.',
      },
      {
        name: 'Jean-Pierre Rampal',
        era: '1922–2000 · France',
        genre: 'Classical',
        notableFor: 'Pioneered the modern solo flute recital and recorded virtually the entire classical flute canon.',
      },
      {
        name: 'Ian Anderson',
        era: 'b. 1947 · Scotland',
        genre: 'Progressive Rock (Jethro Tull)',
        notableFor: 'Turned the flute into a fiery, percussive rock lead instrument with iconic one-legged stage solos.',
      },
    ],
  },
  {
    id: 'drum-kit',
    order: 10,
    name: 'Drum Kit',
    classification: 'Multi-Piece Membranophone & Idiophone Rig',
    family: 'Ensemble Percussion',
    originRegion: 'New Orleans & Chicago, USA',
    eraOrigin: '1909 (Bass Drum Pedal) → 1930s Standard Kit',
    accentColor: '#3B82F6',
    materialsSummary: 'Ply maple shells, coated/clear Mylar batter heads, chrome steel lugs & tripod stands, wire snares, B20 bronze cymbals',
    soundSampleTitle: 'Live Acoustic Drum Kit Groove',
    soundSampleDesc: 'Punchy kick, crisp snare backbeat, hi-hat drive, tom fill & crash',
    summary:
      'A brilliant early-20th-century American invention that consolidated an entire multi-person marching percussion section—bass drum, snare, toms, and cymbals—so one seated drummer could drive music using all four limbs.',
    motionNote:
      'Dual wooden drumsticks alternate over the snare, rack toms, and hi-hat while the bass drum pedal pulses and bronze cymbals shimmer.',
    metrics: [
      { label: 'Core Shells', value: 'Kick · Snare · 2 Toms' },
      { label: 'Foot Pedals', value: 'Kick & Hi-Hat Clutch' },
      { label: 'First Pedal', value: '1909 · Ludwig Patent' },
      { label: 'Limb Control', value: '4-Way Independence' },
    ],
    facts: [
      { k: 'Double Drumming Origins', v: 'In 1890s vaudeville theaters and New Orleans halls, one drummer learned to cover both bass and snare ("double drumming") to save stage space and wages' },
      { k: '1909 Ludwig Bass Pedal', v: 'William F. Ludwig’s fast spring-loaded floor pedal freed both hands to focus on snare, tom-toms, woodblocks, and cymbals' },
      { k: 'Four-Way Limb Coordination', v: 'Right foot drives bass kick, left foot works hi-hat pedal, left hand strikes snare backbeat, right hand rides hi-hat/ride cymbal' },
      { k: 'Genre Foundation', v: 'Drives jazz swing, rock & roll backbeats, funk syncopation, reggae one-drop, heavy metal double-kick, and pop grooves' },
    ],
    history: [
      {
        year: '1890s–1909',
        title: 'Traps Console & Ludwig Spring Pedal',
        desc: 'Early theatre drummers hung cowbells, woodblocks, and Chinese tom-toms off their bass drum rim; William F. Ludwig’s 1909 pedal made foot-driven kick rhythms effortless.',
      },
      {
        year: '1920s–1930s',
        title: 'Hi-Hat Stand & Gene Krupa’s Standard Kit',
        desc: 'The foot-operated hi-hat ("sock cymbal") evolved in 1926, and Slingerland/Gene Krupa standardized tunable tom-toms in the 1930s—putting drummers front-and-center as soloists.',
      },
      {
        year: '1950s–1960s',
        title: 'Mylar Heads & Rock Backbeat Explosion',
        desc: 'Remo Belli’s weatherproof Mylar plastic drumheads (1957) replaced fragile calfskin just as Ringo Starr, Charlie Watts, and Keith Moon catapulted drums to rock stardom.',
      },
      {
        year: '1970s–Present',
        title: 'Arena Rock Power, Fusion & Hybrid Kits',
        desc: 'John Bonham’s thunderous grooves, Neil Peart’s progressive 360° kits, and modern electronic triggers pushed four-limb percussion into unprecedented technical heights.',
      },
    ],
    famousPlayers: [
      {
        name: 'Buddy Rich',
        era: '1917–1987 · USA',
        genre: 'Big Band Jazz',
        notableFor: 'Widely hailed for superhuman single-stroke speed, precision, and explosive big-band soloing.',
      },
      {
        name: 'John Bonham',
        era: '1948–1980 · UK',
        genre: 'Hard Rock (Led Zeppelin)',
        notableFor: 'Legendary pocket, thunderous bass-drum triplets, and monumental acoustic tone ("When the Levee Breaks").',
      },
      {
        name: 'Neil Peart',
        era: '1952–2020 · Canada',
        genre: 'Progressive Rock (Rush)',
        notableFor: 'Master of odd-time compositions, orchestral drum solos, and lyrical songwriting.',
      },
      {
        name: 'Ringo Starr',
        era: 'b. 1940 · UK',
        genre: 'Rock & Pop (The Beatles)',
        notableFor: 'Inventive left-handed fills and rock-solid musicality that inspired an entire generation of drummers.',
      },
    ],
  },
];

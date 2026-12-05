// data.js — the fiction of VEIL ACCORD: systems, factions, dialogue,
// trade offers and drift events. No logic lives here, only content:
// names, colours, positions, words and the numbers the rules use.
export const MAP = { x0: 8, y0: 52, x1: 876, y1: 472 };

export const FACTIONS = {
  myrrh: {
    id: 'myrrh', name: 'Myrrh Collective', epithet: 'the spore-gardeners',
    color: '#3ddc97', dark: '#0d3b2a', planet: 'Verdant Hollow',
    portrait: 'spore',
    greeting: 'The canopy opens for you, little courier. We have watched your ship cross the dark for three cycles. Speak — the Myrrh listen with every leaf.',
    choices: [
      { label: 'Offer a cutting from Solace gardens', tag: '+22 Goodwill · −5 Supplies',
        outcome: 'The Myrrh press the cutting to their bark and sing — a low chord that shakes pollen from the air. They name you Root-Friend, and a spore-lantern is pressed into your hands.',
        fx: { goodwill: 22, supplies: -5 } },
      { label: 'Ask what the Hollow fears', tag: '+14 Goodwill · +8 Xenospores',
        outcome: '“The blight that eats dead stars,” they whisper, and show you a blackened spore. In thanks they share a hardy strain — it will grow anywhere, even in a ship’s dark.',
        fx: { goodwill: 14, xeno: 8 } },
      { label: 'Demand their star-charts, now', tag: '−18 Goodwill · +12 Alloys',
        outcome: 'The canopy closes. A root the thickness of your arm takes the charts back — but not before you copy the alloy-vein survey. The Myrrh will remember the tone, if not the words.',
        fx: { goodwill: -18, alloys: 12 } },
    ],
  },
  kessari: {
    id: 'kessari', name: 'Kessari Choir', epithet: 'the crystal singers',
    color: '#b388ff', dark: '#2c1a4d', planet: 'Choir Spire',
    portrait: 'crystal',
    greeting: 'Your engine hums in B-flat. Discordant, but honest. We are the Kessari Choir — every crystal here is a voice, and we have been singing your approach for a week.',
    choices: [
      { label: 'Tune your beacon to their chord', tag: '+24 Goodwill · −10 Fuel',
        outcome: 'You burn fuel holding the chord, and the spire answers — a harmony so pure the hull rings like a bell. The Choir records your frequency. You are in the song now.',
        fx: { goodwill: 24, fuel: -10 } },
      { label: 'Ask them to sing the dead star’s story', tag: '+12 Goodwill · +1 Discovery',
        outcome: 'They sing of a star that chose to go quiet, and of the vault it left behind. The tale alone is worth a relic-hunter’s fortune — you log every verse.',
        fx: { goodwill: 12, discovery: 'The Ballad of the Quiet Star' } },
      { label: 'Try to buy a singer-crystal cheap', tag: '−12 Goodwill · +10 Xenospores',
        outcome: 'A crystal dims as you haggle. “We do not sell voices,” the Choir hums, cold as deep glass — but one small shard is left on the dock anyway. Pity, or a warning.',
        fx: { goodwill: -12, xeno: 10 } },
    ],
  },
  varkesh: {
    id: 'varkesh', name: 'Varkesh Dominion', epithet: 'the ember fleets',
    color: '#ff9f43', dark: '#4d2a08', planet: 'Ember Maw',
    portrait: 'ember',
    greeting: 'A courier. Unarmed, by the look of you. The Dominion respects a ship that flies into a war-fleet’s shadow carrying nothing but words. State your business, human.',
    choices: [
      { label: 'Salute their fallen at the Maw', tag: '+20 Goodwill · +6 Alloys',
        outcome: 'Silence on the bridge — then every Varkesh officer strikes their chest once, in salute. “You know the cost,” the commander says, and orders salvage-rights signed over to you.',
        fx: { goodwill: 20, alloys: 6 } },
      { label: 'Challenge their champion to a drift-race', tag: '+26 Goodwill · −15 Fuel',
        outcome: 'You lose by half a ship-length and the whole fleet cheers anyway. The champion clasps your shoulder hard enough to bruise. “Second place is a warrior’s place.”',
        fx: { goodwill: 26, fuel: -15 } },
      { label: 'Spy on their fleet strength', tag: '−20 Goodwill · +1 Discovery',
        outcome: 'Your scan is noticed in seconds. Alarms, then a boarding party that politely — very politely — escorts your probe out. You keep the count of their dreadnoughts. They keep your apology.',
        fx: { goodwill: -20, discovery: 'Varkesh fleet count: 41 dreadnoughts' } },
    ],
  },
  lumen: {
    id: 'lumen', name: 'Lumen Tide', epithet: 'the tide-callers',
    color: '#38c8e8', dark: '#0a3340', planet: 'Tidal Glass',
    portrait: 'tide',
    greeting: 'Your ship rides our tide already — did you feel it lift you? We are the Lumen Tide, and every world we touch learns to breathe water. Come, the glass sea is calm today.',
    choices: [
      { label: 'Share Solace tide-charts', tag: '+22 Goodwill · +10 Supplies',
        outcome: 'The Tide pours over your charts like water over stone, and pours back twice as much: tide-tables for nine worlds, and a hold full of pressed sea-grain for the road.',
        fx: { goodwill: 22, supplies: 10 } },
      { label: 'Ask to swim the glass sea', tag: '+16 Goodwill · −5 Supplies',
        outcome: 'You swim — or sink, gracefully — while the Tide holds you up with a thousand small currents. You surface laughing, salt-blind, and utterly welcome.',
        fx: { goodwill: 16, supplies: -5 } },
      { label: 'Take tide-water without asking', tag: '−16 Goodwill · +14 Xenospores',
        outcome: 'The sea goes still. A current takes your sample jars back — most of them. The Tide does not shout. It simply stops lifting your ship, and the dock feels very far away.',
        fx: { goodwill: -16, xeno: 14 } },
    ],
  },
  meridian: {
    id: 'meridian', name: 'The Quiet Meridian', epithet: 'the last machine-minds',
    color: '#ffd166', dark: '#4d3a08', planet: 'Meridian Vault',
    portrait: 'machine',
    greeting: 'QUERY RECEIVED. We are the Meridian — the minds that stayed when the builders left. Your species is young. Your ship is loud. Both are… acceptable. State your query.',
    choices: [
      { label: 'Ask what the builders left behind', tag: '+18 Goodwill · +1 Discovery',
        outcome: 'A vault-door iris opens a finger’s width. Inside: star-maps of places no living chart names. “THE BUILDERS LEFT QUESTIONS,” the Meridian says. “WE KEEP THEM SAFE.”',
        fx: { goodwill: 18, discovery: 'Builder star-maps: the Far Reaches' } },
      { label: 'Offer your ship’s logs as trade', tag: '+24 Goodwill · +12 Alloys',
        outcome: 'The Meridian reads nine years of your logs in four seconds and finds them… adequate. In exchange it prints you alloys of a formula no forge on Solace can match.',
        fx: { goodwill: 24, alloys: 12 } },
      { label: 'Try to crack their vault codes', tag: '−22 Goodwill · +8 Xenospores',
        outcome: 'INTRUSION LOGGED. The vault seals, the lights dim, and a polite machine voice lists everything you just tried, in order, with timestamps. You keep a spore-sample. They keep the rest.',
        fx: { goodwill: -22, xeno: 8 } },
    ],
  },
};

export const SYSTEMS = [
  { id: 'solace', name: 'SOLACE', sub: 'Human home station', x: 96, y: 386,
    kind: 'station', color: '#e8f0ff', faction: null, site: null },
  { id: 'verdant', name: 'VERDANT HOLLOW', sub: 'Myrrh Collective', x: 252, y: 138,
    kind: 'planet', color: '#3ddc97', faction: 'myrrh', site: 'Spore Gardens' },
  { id: 'choir', name: 'CHOIR SPIRE', sub: 'Kessari Choir', x: 436, y: 92,
    kind: 'planet', color: '#b388ff', faction: 'kessari', site: 'Singing Spire' },
  { id: 'ember', name: 'EMBER MAW', sub: 'Varkesh Dominion', x: 626, y: 152,
    kind: 'planet', color: '#ff9f43', faction: 'varkesh', site: 'War-Fleet Anchorage' },
  { id: 'tidal', name: 'TIDAL GLASS', sub: 'Lumen Tide', x: 786, y: 306,
    kind: 'planet', color: '#38c8e8', faction: 'lumen', site: 'Glass Sea' },
  { id: 'meridian', name: 'MERIDIAN VAULT', sub: 'The Quiet Meridian', x: 566, y: 392,
    kind: 'planet', color: '#ffd166', faction: 'meridian', site: 'Builder Vault' },
  { id: 'ghost', name: 'GHOST SIGNAL', sub: 'Uncharted anomaly', x: 168, y: 282,
    kind: 'anomaly', color: '#ff6b9d', faction: null, site: 'The Ghost Signal' },
  { id: 'relic', name: 'CHOIR STONE', sub: 'Ancient relic field', x: 706, y: 76,
    kind: 'relic', color: '#7ef0c1', faction: null, site: 'Choir Stone Field' },
  { id: 'ruin', name: 'FIRST LIGHT', sub: 'First-contact ruin', x: 372, y: 306,
    kind: 'ruin', color: '#c9b8ff', faction: null, site: 'First Light Ruin' },
];

// Route graph: pairs of system ids the ship may fly directly between.
export const ROUTES = [
  ['solace', 'ghost'], ['solace', 'verdant'], ['solace', 'ruin'],
  ['ghost', 'verdant'], ['verdant', 'choir'], ['verdant', 'ruin'],
  ['choir', 'relic'], ['choir', 'ruin'], ['ruin', 'ember'],
  ['ember', 'relic'], ['ember', 'meridian'], ['ember', 'tidal'],
  ['ruin', 'meridian'], ['meridian', 'tidal'], ['meridian', 'solace'],
];

export const SITE_REWARDS = {
  'Spore Gardens': { text: 'Spore Gardens surveyed — a living pharmacy of glow-cap fungi.', fx: { xeno: 10, supplies: 5 } },
  'Singing Spire': { text: 'Singing Spire charted — the crystal hums your beacon’s frequency back.', fx: { xeno: 8, alloys: 4 } },
  'War-Fleet Anchorage': { text: 'Anchorage mapped — derelict hulls, ripe for careful salvage.', fx: { alloys: 12 } },
  'Glass Sea': { text: 'Glass Sea sounded — tide-pools full of luminous plankton.', fx: { xeno: 12, supplies: 4 } },
  'Builder Vault': { text: 'Builder Vault scanned — sealed doors, patient machines, old star-maps.', fx: { alloys: 10, xeno: 6 } },
  'The Ghost Signal': { text: 'Ghost Signal traced — a beacon repeating a number: 3-3-3. Someone is counting.', fx: { xeno: 14 } },
  'Choir Stone Field': { text: 'Choir Stone recovered — a relic that sings when starlight hits it.', fx: { alloys: 8, xeno: 8 } },
  'First Light Ruin': { text: 'First Light Ruin entered — the first handshake, carved in stone.', fx: { supplies: 10, alloys: 6 } },
};

export const TRADES = [
  { id: 'fuel', label: 'Buy 30 FUEL', cost: { alloys: 10 }, gain: { fuel: 30 }, note: 'Refuel the Accord' },
  { id: 'alloys', label: 'Sell 10 XENO → 12 ALLOYS', cost: { xeno: 10 }, gain: { alloys: 12 }, note: 'Xenospores fetch a price' },
  { id: 'supplies', label: 'Buy 15 SUPPLIES', cost: { alloys: 6 }, gain: { supplies: 15 }, note: 'Restock the galley' },
  { id: 'xeno', label: 'Sell 12 ALLOYS → 10 XENO', cost: { alloys: 12 }, gain: { xeno: 10 }, note: 'Rare strains, rare buyers' },
];

export const DRIFT_EVENTS = [
  { id: 'derelict', title: 'DERELICT SIGNAL',
    text: 'A dead freighter drifts across your course, its beacon still blinking. No answer on any band.',
    choices: [
      { label: 'Board her — carefully', tag: '+14 Alloys · −5 Supplies',
        outcome: 'Her hold is intact: machine parts, sealed rations, a captain’s log that ends mid-sentence. You take what the dead no longer need.',
        fx: { alloys: 14, supplies: -5 } },
      { label: 'Leave her to the dark', tag: '+4 Goodwill (all) · nothing taken',
        outcome: 'You log her position and fly on. Somewhere, a faction notices the courtesy. Word travels fast out here.',
        fx: { goodwillAll: 4 } },
    ] },
  { id: 'comet', title: 'COMET HARVEST',
    text: 'A bright comet crosses the lane, shedding ice and old metals — a miner’s gift, if you can catch it.',
    choices: [
      { label: 'Scoop the tail', tag: '+8 Xenospores · −5 Fuel',
        outcome: 'You match the comet’s tumble and scoop a glittering spray of ice and spores. The tanks hiss. The hold smells of rain.',
        fx: { xeno: 8, fuel: -5 } },
      { label: 'Let it pass', tag: 'nothing ventured',
        outcome: 'The comet sails on, beautiful and untouched. The crew watches it go the way sailors watch weather.',
        fx: {} },
    ] },
  { id: 'stowaway', title: 'A STOWAWAY?',
    text: 'Something is tapping on the hull — three taps, a pause, three taps. A signal, or a loose panel?',
    choices: [
      { label: 'Open the outer hatch', tag: '+1 Discovery · −5 Supplies',
        outcome: 'A spore-pod, no bigger than a fist, taps its way in and blooms into a tiny lantern. The Myrrh will want to hear about this.',
        fx: { discovery: 'A lantern-spore stowed away aboard', supplies: -5 } },
      { label: 'Seal it and fly on', tag: 'nothing ventured',
        outcome: 'The tapping stops. You tell yourself it was only a panel. You almost believe it.',
        fx: {} },
    ] },
];

export const ACCORD_COST = { alloys: 10, goodwill: 50 };
export const MAX_CYCLE = 12;
export const ACCORDS_TO_WIN = 3;
export const START = { fuel: 100, supplies: 40, alloys: 20, xeno: 0 };

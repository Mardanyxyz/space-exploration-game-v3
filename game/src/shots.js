// shots.js — staged screenshot scenes for VEIL ACCORD.
// One job: when the page loads with ?shot=<name>, drive the game into
// a fixed, lively state (mid-flight, first contact, trade, victory)
// so screenshots are real renders of the game's own code, not mocks.
import { FACTIONS } from './data.js';
import { addLog, addDiscovery, applyFx } from './world.js';

function seedMidGame(g) {
  g.mode = 'map';
  g.cycle = 4;
  g.res = { fuel: 62, supplies: 33, alloys: 26, xeno: 18 };
  g.goodwill = { myrrh: 64, kessari: 38, varkesh: 12, lumen: 0, meridian: 0 };
  g.contacted = { myrrh: true, kessari: true, varkesh: true };
  g.accords = ['myrrh'];
  g.current = 'choir';
  g.scanned = { verdant: true, ghost: true, relic: true };
  g.discovered = [
    'Spore Gardens surveyed — a living pharmacy of glow-cap fungi.',
    'Ghost Signal traced — a beacon repeating a number: 3-3-3. Someone is counting.',
    'Choir Stone recovered — a relic that sings when starlight hits it.',
    'ACCORD SIGNED — Myrrh Collective joins the Veil Accord.',
  ];
  g.log = [
    { cycle: 4, text: 'ACCORD SIGNED — Myrrh Collective joins the Veil Accord.', kind: 'discovery' },
    { cycle: 4, text: 'Arrived at CHOIR SPIRE — cycle 4.', kind: 'travel' },
    { cycle: 3, text: 'Choir Stone recovered — a relic that sings when starlight hits it.', kind: 'discovery' },
    { cycle: 3, text: 'First contact: Kessari Choir — Tune your beacon to their chord.', kind: 'discovery' },
    { cycle: 2, text: 'Ghost Signal traced — a beacon repeating a number: 3-3-3.', kind: 'discovery' },
    { cycle: 2, text: 'Arrived at GHOST SIGNAL — cycle 2.', kind: 'travel' },
  ];
  g.ship.x = 436; g.ship.y = 92 - 34;
  g.target = 'ember';
  g.pulses.push({ x: 436, y: 92, age: 0.4, life: 1.4, r: 130 });
}

export function applyShot(game, name) {
  const g = game.state;
  if (name === 'cover') {
    // Title screen: the game boots in title mode already.
    g.mode = 'title';
    return true;
  }
  if (name === 'map') {
    seedMidGame(g);
    return true;
  }
  if (name === 'contact') {
    seedMidGame(g);
    g.current = 'verdant';
    g.ship.x = 252; g.ship.y = 138 - 34;
    g.target = null;
    g._speaking = 'myrrh';
    g.modal = { kind: 'encounter', faction: 'myrrh', accent: FACTIONS.myrrh.color };
    return true;
  }
  if (name === 'trade') {
    seedMidGame(g);
    g.current = 'tidal';
    g.contacted.lumen = true;
    g.goodwill.lumen = 47;
    g.ship.x = 786; g.ship.y = 306 - 34;
    g.target = null;
    g.modal = { kind: 'trade', faction: 'lumen', accent: FACTIONS.lumen.color };
    return true;
  }
  if (name === 'victory') {
    seedMidGame(g);
    g.accords = ['myrrh', 'kessari', 'lumen'];
    g.contacted = { myrrh: true, kessari: true, varkesh: true, lumen: true, meridian: true };
    g.goodwill = { myrrh: 82, kessari: 71, varkesh: 44, lumen: 66, meridian: 30 };
    g.discovered.push('ACCORD SIGNED — Kessari Choir joins the Veil Accord.');
    g.discovered.push('ACCORD SIGNED — Lumen Tide joins the Veil Accord.');
    g.cycle = 9;
    g.res = { fuel: 41, supplies: 22, alloys: 8, xeno: 24 };
    g.mode = 'over';
    g.endReason = 'win';
    g.score = 3 * 1000 + 293 + g.discovered.length * 50 + 20;
    return true;
  }
  return false;
}

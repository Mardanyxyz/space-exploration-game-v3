// world.js — the rules and state of VEIL ACCORD.
// One job: hold the game state and answer every rules question —
// where the ship is, what a jump costs, what a choice does, when an
// accord can be forged and when the expedition ends. No drawing here.
import {
  SYSTEMS, ROUTES, FACTIONS, SITE_REWARDS, TRADES,
  ACCORD_COST, MAX_CYCLE, ACCORDS_TO_WIN, START,
} from './data.js';

export function systemById(id) {
  return SYSTEMS.find((s) => s.id === id);
}

export function neighbours(id) {
  return ROUTES.filter((r) => r.includes(id))
    .map((r) => (r[0] === id ? r[1] : r[0]));
}

export function jumpCost(from, to) {
  const a = systemById(from);
  const b = systemById(to);
  const d = Math.hypot(a.x - b.x, a.y - b.y);
  return Math.max(6, Math.round(d / 22));
}

export function newGame() {
  return {
    mode: 'title', // title | map | over
    cycle: 1,
    res: { ...START },
    goodwill: { myrrh: 0, kessari: 0, varkesh: 0, lumen: 0, meridian: 0 },
    current: 'solace',
    target: null,
    flying: null, // {from,to,t,dur} while the ship is in transit
    contacted: {}, // factionId -> true
    accords: [], // faction ids with a signed accord
    scanned: {}, // systemId -> true
    discovered: [], // log entries {cycle, text, kind}
    log: [], // full discovery log lines shown in the panel
    modal: null, // {kind:'encounter'|'trade'|'event'|'outcome'|'refuel', ...}
    outcome: null, // last choice outcome text (shown in modal)
    banner: null, // {text, until} floating announcement
    score: 0,
    endReason: '',
    ship: { x: 96, y: 386, vx: 0, vy: 0, angle: -Math.PI / 2, thrust: 0 },
    particles: [],
    pulses: [],
    drift: { x: 0, y: 0 },
    eventCount: 0,
  };
}

export function totalGoodwill(g) {
  return Object.values(g.goodwill).reduce((a, b) => a + b, 0);
}

export function addLog(g, text, kind = 'info') {
  g.log.unshift({ cycle: g.cycle, text, kind });
  if (g.log.length > 40) g.log.length = 40;
}

export function addDiscovery(g, text) {
  g.discovered.push(text);
  addLog(g, text, 'discovery');
}

export function applyFx(g, fx) {
  if (!fx) return;
  if (fx.fuel) g.res.fuel = Math.max(0, g.res.fuel + fx.fuel);
  if (fx.supplies) g.res.supplies = Math.max(0, g.res.supplies + fx.supplies);
  if (fx.alloys) g.res.alloys = Math.max(0, g.res.alloys + fx.alloys);
  if (fx.xeno) g.res.xeno = Math.max(0, g.res.xeno + fx.xeno);
  if (fx.goodwill) {
    // A choice's goodwill applies to the faction being spoken to;
    // the caller sets g._speaking first.
    const f = g._speaking;
    if (f) g.goodwill[f] = Math.max(0, Math.min(100, g.goodwill[f] + fx.goodwill));
  }
  if (fx.goodwillAll) {
    for (const k of Object.keys(g.goodwill)) {
      g.goodwill[k] = Math.max(0, Math.min(100, g.goodwill[k] + fx.goodwillAll));
    }
  }
  if (fx.discovery) addDiscovery(g, fx.discovery);
}

export function canFly(g, to) {
  if (g.mode !== 'map' || g.flying || g.modal) return false;
  if (to === g.current) return false;
  if (!neighbours(g.current).includes(to)) return false;
  return g.res.fuel >= jumpCost(g.current, to);
}

export function startFlight(g, to) {
  const cost = jumpCost(g.current, to);
  if (g.res.fuel < cost) return false;
  g.res.fuel -= cost;
  const a = systemById(g.current);
  const b = systemById(to);
  g.flying = { from: g.current, to, t: 0, dur: 0.9, ax: a.x, ay: a.y, bx: b.x, by: b.y };
  g.target = to;
  return true;
}

export function arrive(g) {
  const to = g.flying.to;
  g.current = to;
  g.flying = null;
  g.target = null;
  g.cycle += 1;
  const sys = systemById(to);
  addLog(g, `Arrived at ${sys.name} — cycle ${g.cycle}.`, 'travel');
  return sys;
}

export function scanSite(g) {
  const sys = systemById(g.current);
  if (!sys.site || g.scanned[sys.id] || g.mode !== 'map') return null;
  g.scanned[sys.id] = true;
  const reward = SITE_REWARDS[sys.site];
  if (reward) {
    applyFx(g, reward.fx);
    addDiscovery(g, reward.text);
    return reward;
  }
  return null;
}

export function canAccord(g, factionId) {
  return g.contacted[factionId]
    && !g.accords.includes(factionId)
    && g.goodwill[factionId] >= ACCORD_COST.goodwill
    && g.res.alloys >= ACCORD_COST.alloys;
}

export function proposeAccord(g, factionId) {
  if (!canAccord(g, factionId)) return false;
  g.res.alloys -= ACCORD_COST.alloys;
  g.accords.push(factionId);
  const f = FACTIONS[factionId];
  addDiscovery(g, `ACCORD SIGNED — ${f.name} joins the Veil Accord.`);
  return true;
}

export function trade(g, tradeId) {
  const t = TRADES.find((x) => x.id === tradeId);
  if (!t) return false;
  for (const [k, v] of Object.entries(t.cost)) {
    if ((g.res[k] ?? 0) < v) return false;
  }
  for (const [k, v] of Object.entries(t.cost)) g.res[k] -= v;
  for (const [k, v] of Object.entries(t.gain)) g.res[k] = (g.res[k] ?? 0) + v;
  return true;
}

export function refuelAtSolace(g) {
  if (g.current !== 'solace') return false;
  if (g.res.alloys < 10 || g.res.fuel >= 100) return false;
  g.res.alloys -= 10;
  g.res.fuel = Math.min(100, g.res.fuel + 40);
  return true;
}

export function computeScore(g) {
  return g.accords.length * 1000
    + totalGoodwill(g)
    + g.discovered.length * 50
    + Math.round(g.res.fuel / 2);
}

export function checkEnd(g) {
  if (g.accords.length >= ACCORDS_TO_WIN) {
    g.mode = 'over';
    g.endReason = 'win';
    g.score = computeScore(g);
    return 'win';
  }
  if (g.cycle > MAX_CYCLE) {
    g.mode = 'over';
    g.endReason = 'time';
    g.score = computeScore(g);
    return 'time';
  }
  if (g.res.fuel <= 0 && g.current !== 'solace' && !g.flying) {
    g.mode = 'over';
    g.endReason = 'stranded';
    g.score = computeScore(g);
    return 'stranded';
  }
  return null;
}

export function factionOfCurrent(g) {
  const sys = systemById(g.current);
  return sys.faction ? FACTIONS[sys.faction] : null;
}

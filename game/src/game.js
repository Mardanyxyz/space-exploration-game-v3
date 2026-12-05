// game.js — the controller of VEIL ACCORD.
// One job: own the loop and every player action — start, fly, scan,
// hail, trade, accord, refuel, drift events, restart — and keep the
// ship, particles and pulses moving. Rendering lives in render.js.
import { SYSTEMS, FACTIONS, DRIFT_EVENTS } from './data.js';
import {
  newGame, systemById, neighbours, jumpCost, canFly, startFlight, arrive,
  scanSite, canAccord, proposeAccord, trade, refuelAtSolace, applyFx,
  checkEnd, factionOfCurrent, addLog, addDiscovery,
} from './world.js';
import { render, W, H, PANEL_X } from './render.js';
import { createInput } from './input.js';
import { sfx, unlockAudio, toggleMute } from './audio.js';
import { mulberry32 } from './rng.js';

export function createGame(canvas) {
  let g = newGame();
  const input = createInput(canvas);
  const ctx = canvas.getContext('2d');
  const rng = mulberry32(424242);
  let t = 0;
  let last = performance.now();
  let raf = 0;

  function banner(text) {
    g.banner = { text, until: t + 3.2 };
  }

  function maybeDriftEvent() {
    // 35% of arrivals (not the first) trigger a drift event.
    if (g.eventCount >= 3) return;
    if (rng() < 0.35) {
      const ev = DRIFT_EVENTS[g.eventCount % DRIFT_EVENTS.length];
      g.eventCount += 1;
      g.modal = { kind: 'event', event: ev, accent: '#ff9f43' };
    }
  }

  function doFly() {
    if (!g.target) return;
    if (startFlight(g, g.target)) {
      sfx.fly();
    } else {
      sfx.bad();
      banner('NOT ENOUGH FUEL — TRADE OR REFUEL FIRST');
    }
  }

  function doScan() {
    const reward = scanSite(g);
    if (reward) {
      sfx.scan();
      g.pulses.push({ x: g.ship.x, y: g.ship.y, age: 0, life: 1.4, r: 130 });
      banner('SITE SURVEYED — LOGGED');
      setTimeout(() => sfx.discovery(), 350);
    }
  }

  function doHail() {
    const fac = factionOfCurrent(g);
    if (!fac) return;
    sfx.click();
    g._speaking = fac.id;
    g.modal = { kind: 'encounter', faction: fac.id, accent: fac.color };
  }

  function doTrade() {
    const fac = factionOfCurrent(g);
    if (!fac || !g.contacted[fac.id]) return;
    sfx.click();
    g.modal = { kind: 'trade', faction: fac.id, accent: fac.color };
  }

  function doAccord() {
    const fac = factionOfCurrent(g);
    if (!fac) return;
    if (proposeAccord(g, fac.id)) {
      sfx.accord();
      banner(`★ ACCORD SIGNED — ${fac.name.toUpperCase()} ★`);
      g.modal = {
        kind: 'outcome', good: true, title: 'ACCORD SIGNED',
        text: `${fac.name} signs the Veil Accord. Their ships, songs and star-charts are now humanity’s to share — and yours to carry home. ${3 - g.accords.length} more accord${3 - g.accords.length === 1 ? '' : 's'} to win the expedition.`,
      };
      checkEnd(g);
    } else {
      sfx.bad();
    }
  }

  function doRefuel() {
    if (refuelAtSolace(g)) {
      sfx.dock();
      banner('REFUELLED AT SOLACE (+40 FUEL)');
    } else sfx.bad();
  }

  function chooseDialogue(i) {
    const fac = FACTIONS[g.modal.faction];
    const c = fac.choices[i];
    if (!c) return;
    applyFx(g, c.fx);
    g.contacted[fac.id] = true;
    if (c.fx.goodwill >= 0) sfx.discovery(); else sfx.bad();
    addLog(g, `First contact: ${fac.name} — ${c.label}.`, 'discovery');
    g.modal = { kind: 'outcome', good: (c.fx.goodwill ?? 0) >= 0, title: fac.name.toUpperCase(), text: c.outcome };
    checkEnd(g);
  }

  function chooseEvent(i) {
    const ev = g.modal.event;
    const c = ev.choices[i];
    if (!c) return;
    applyFx(g, c.fx);
    g.modal = { kind: 'outcome', good: true, title: ev.title, text: c.outcome };
  }

  function doTradePick(id) {
    if (trade(g, id)) {
      const fac = FACTIONS[g.modal.faction];
      g.goodwill[fac.id] = Math.min(100, g.goodwill[fac.id] + 2);
      sfx.dock();
    } else sfx.bad();
  }

  function clickAt(x, y) {
    unlockAudio();
    if (g.mode === 'title') {
      g.mode = 'map';
      addLog(g, 'Expedition begins at SOLACE. Nine systems wait in the Veil.', 'travel');
      sfx.fly();
      return;
    }
    if (g.mode === 'over') return;

    // Modal buttons first.
    if (g.modal && g._modalButtons) {
      for (const b of g._modalButtons) {
        if (!b.disabled && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
          if (b.id === 'close') { g.modal = null; sfx.click(); return; }
          if (b.id.startsWith('choice-')) { chooseDialogue(+b.id.slice(7)); return; }
          if (b.id.startsWith('event-')) { chooseEvent(+b.id.slice(6)); return; }
          if (b.id.startsWith('trade-')) { doTradePick(b.id.slice(6)); return; }
        }
      }
      return; // clicks outside modal buttons are swallowed while a modal is open
    }
    if (g.modal) return;

    // Panel buttons.
    if (g._buttons) {
      for (const b of g._buttons) {
        if (!b.disabled && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
          if (b.id === 'fly') return doFly();
          if (b.id === 'scan') return doScan();
          if (b.id === 'hail') return doHail();
          if (b.id === 'trade') return doTrade();
          if (b.id === 'accord') return doAccord();
          if (b.id === 'refuel') return doRefuel();
        }
      }
    }

    // Map: click a system to target it (or fly at once with a second click).
    if (x < PANEL_X) {
      for (const sys of SYSTEMS) {
        if (Math.hypot(sys.x - x, sys.y - y) < 30) {
          if (g.target === sys.id && canFly(g, sys.id)) return doFly();
          if (neighbours(g.current).includes(sys.id)) {
            g.target = sys.id;
            sfx.click();
          } else if (sys.id !== g.current) {
            sfx.bad();
            banner('NO DIRECT ROUTE — FLY VIA A NEIGHBOUR SYSTEM');
          }
          return;
        }
      }
      g.target = null;
    }
  }

  function key(k) {
    unlockAudio();
    if (k === 'm') { toggleMute(); return; }
    if (k === 'r') {
      const keep = g.mode;
      g = newGame();
      if (keep === 'title') g.mode = 'title';
      else { g.mode = 'map'; addLog(g, 'Expedition begins at SOLACE. Nine systems wait in the Veil.', 'travel'); }
      return;
    }
    if (g.mode === 'title' && (k === 'enter' || k === ' ')) {
      g.mode = 'map';
      addLog(g, 'Expedition begins at SOLACE. Nine systems wait in the Veil.', 'travel');
      sfx.fly();
      return;
    }
    if (g.mode !== 'map') return;
    if (k === 'escape') { g.modal = null; return; }
    if (g.modal) return;
    if (k === 'f') doFly();
    else if (k === 's') doScan();
    else if (k === 'h') doHail();
    else if (k === 't') doTrade();
  }

  function update(dt) {
    t += dt;
    const hov = input.hover;
    // Hover tracking.
    hov.systemId = null;
    hov.buttonId = null;
    if (g.mode === 'map' && !g.modal) {
      for (const sys of SYSTEMS) {
        if (Math.hypot(sys.x - hov.x, sys.y - hov.y) < 30) hov.systemId = sys.id;
      }
      for (const b of (g._buttons || [])) {
        if (!b.disabled && hov.x >= b.x && hov.x <= b.x + b.w && hov.y >= b.y && hov.y <= b.y + b.h) hov.buttonId = b.id;
      }
    }
    if (g.modal && g._modalButtons) {
      for (const b of g._modalButtons) {
        if (!b.disabled && hov.x >= b.x && hov.x <= b.x + b.w && hov.y >= b.y && hov.y <= b.y + b.h) hov.buttonId = b.id;
      }
    }

    // Flight.
    if (g.flying) {
      const f = g.flying;
      f.t += dt;
      const p = Math.min(1, f.t / f.dur);
      const ease = p * p * (3 - 2 * p);
      g.ship.x = f.ax + (f.bx - f.ax) * ease;
      g.ship.y = f.ay + (f.by - f.ay) * ease;
      g.ship.angle = Math.atan2(f.by - f.ay, f.bx - f.ax);
      g.ship.thrust = 1;
      if (Math.random() < 0.6) {
        g.particles.push({
          x: g.ship.x - Math.cos(g.ship.angle) * 10,
          y: g.ship.y - Math.sin(g.ship.angle) * 10,
          life: 1,
        });
      }
      if (p >= 1) {
        const sys = arrive(g);
        g.ship.x = sys.x; g.ship.y = sys.y;
        g.ship.angle = -Math.PI / 2;
        g.ship.thrust = 0;
        sfx.dock();
        const end = checkEnd(g);
        if (!end) maybeDriftEvent();
      }
    } else {
      // Gentle drift around the current system + idle thrust shimmer.
      const sys = systemById(g.current);
      const idle = 0.35;
      g.ship.x += (sys.x + Math.sin(t * 0.5) * 26 - g.ship.x) * idle * dt * 2;
      g.ship.y += (sys.y - 34 + Math.cos(t * 0.4) * 8 - g.ship.y) * idle * dt * 2;
      g.ship.angle += (-Math.PI / 2 - g.ship.angle) * dt * 2;
      g.ship.thrust = Math.max(0, g.ship.thrust - dt * 2);
    }

    for (const pt of g.particles) pt.life -= dt * 1.6;
    g.particles = g.particles.filter((pt) => pt.life > 0);
    for (const p of g.pulses) p.age += dt;
    g.pulses = g.pulses.filter((p) => p.age < p.life);
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    render(ctx, g, t, input.hover);
    raf = requestAnimationFrame(frame);
  }

  input.onClick(clickAt);
  input.onKey(key);

  return {
    start() { raf = requestAnimationFrame(frame); },
    stop() { cancelAnimationFrame(raf); },
    get state() { return g; },
    set state(v) { g = v; },
    actions: { doFly, doScan, doHail, doTrade, doAccord, doRefuel, chooseDialogue, chooseEvent, clickAt, key },
  };
}

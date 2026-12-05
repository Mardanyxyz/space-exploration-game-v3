// input.js — mouse and keyboard for VEIL ACCORD.
// One job: translate pointer position into canvas coordinates, track
// what the pointer hovers, and hand clicks and keys to the controller.
import { W, H } from './render.js';

export function createInput(canvas) {
  const hover = { x: -1, y: -1, systemId: null, buttonId: null };
  const handlers = { click: null, key: null };

  function toCanvas(e) {
    const r = canvas.getBoundingClientRect();
    const sx = W / r.width;
    const sy = H / r.height;
    return { x: (e.clientX - r.left) * sx, y: (e.clientY - r.top) * sy };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toCanvas(e);
    hover.x = p.x; hover.y = p.y;
  });
  canvas.addEventListener('mouseleave', () => {
    hover.x = -1; hover.y = -1; hover.systemId = null; hover.buttonId = null;
  });
  canvas.addEventListener('click', (e) => {
    const p = toCanvas(e);
    handlers.click && handlers.click(p.x, p.y);
  });
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    handlers.key && handlers.key(e.key.toLowerCase());
  });

  return {
    hover,
    onClick(fn) { handlers.click = fn; },
    onKey(fn) { handlers.key = fn; },
  };
}

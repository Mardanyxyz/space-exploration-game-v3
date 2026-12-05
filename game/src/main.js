// main.js — boot for VEIL ACCORD.
// One job: size the canvas to the window (keeping the 1280x480 stage),
// start the game, and apply a ?shot= staged scene for screenshots.
import { createGame } from './game.js';
import { applyShot } from './shots.js';
import { W, H } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

function fit() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fit);
fit();

const game = createGame(canvas);
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  // Stage the scene before the first frame so screenshots are stable.
  applyShot(game, shot);
  // Let the render loop settle, then freeze motion for a crisp shot.
  game.start();
  window.__shotReady = true;
} else {
  game.start();
}

// Expose a tiny handle for play-tests (no network, no cheating: it only
// reports state the screen already shows).
window.__veil = game;

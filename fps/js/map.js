// map.js — arena layout and spatial queries

// 16×16 grid.  1 = solid wall,  0 = open floor.
// The arena is symmetric so both players have equal cover.
const MAP_DATA = [
  1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,
  1,0,0,0,0,0,0,1,1,0,0,0,0,0,0,1,
  1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,
  1,0,0,1,1,0,0,0,0,0,0,1,1,0,0,1,
  1,0,0,1,0,0,0,0,0,0,0,0,1,0,0,1,
  1,0,0,0,0,1,1,0,0,1,1,0,0,0,0,1,
  1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1,
  1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,
  1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,
  1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1,
  1,0,0,0,0,1,1,0,0,1,1,0,0,0,0,1,
  1,0,0,1,0,0,0,0,0,0,0,0,1,0,0,1,
  1,0,0,1,1,0,0,0,0,0,0,1,1,0,0,1,
  1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,
  1,0,0,0,0,0,0,1,1,0,0,0,0,0,0,1,
  1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,
];

// ── Queries ──────────────────────────────────────────────────────────────────

function isWall(wx, wy) {
  const mx = Math.floor(wx / CONFIG.CELL);
  const my = Math.floor(wy / CONFIG.CELL);
  if (mx < 0 || mx >= CONFIG.MAP_W || my < 0 || my >= CONFIG.MAP_H) return true;
  return MAP_DATA[my * CONFIG.MAP_W + mx] === 1;
}

// Straight-line visibility check (50 sample points)
function hasLineOfSight(ax, ay, bx, by) {
  const STEPS = 50;
  for (let i = 1; i < STEPS; i++) {
    const t = i / STEPS;
    if (isWall(ax + (bx - ax) * t, ay + (by - ay) * t)) return false;
  }
  return true;
}

// ── Math helpers ─────────────────────────────────────────────────────────────

function dist(ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  return Math.sqrt(dx * dx + dy * dy);
}

function angleTo(ax, ay, bx, by) {
  return Math.atan2(by - ay, bx - ax);
}

// Wrap angle into [-π, π]
function normalizeAngle(a) {
  while (a >  Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function randBetween(min, max) {
  return min + Math.random() * (max - min);
}

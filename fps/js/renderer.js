// renderer.js — assembles the full 3D scene each frame

// Projection plane distance for a 60° FOV
// Formula: (WIDTH / 2) / tan(FOV / 2) ≈ WIDTH / 1.155
const PROJ_PLANE = CONFIG.WIDTH / 1.155;

function renderScene(ctx) {
  const W = CONFIG.WIDTH, H = CONFIG.HEIGHT, C = CONFIG.CELL;

  // ── Sky ──────────────────────────────────────────────────────────────────
  const sky = ctx.createLinearGradient(0, 0, 0, H / 2);
  sky.addColorStop(0, '#04040c');
  sky.addColorStop(1, '#0e0e28');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H / 2);

  // ── Floor ────────────────────────────────────────────────────────────────
  const floor = ctx.createLinearGradient(0, H / 2, 0, H);
  floor.addColorStop(0, '#141414');
  floor.addColorStop(1, '#0a0a0a');
  ctx.fillStyle = floor;
  ctx.fillRect(0, H / 2, W, H);

  // ── Walls — one vertical strip per screen column ──────────────────────────
  const zBuf = new Float32Array(W);

  for (let col = 0; col < W; col++) {
    const angle          = player.angle - CONFIG.FOV / 2 + (col / W) * CONFIG.FOV;
    const { dist, side } = castRay(player.x, player.y, angle);
    zBuf[col]            = dist;

    const wallH = Math.min(H * 3, C / dist * PROJ_PLANE);
    const top   = Math.floor((H - wallH) / 2);

    // Fog: walls further away are darker
    const fog    = Math.max(0, 1 - dist / (C * 10));
    // Y-side walls are drawn slightly darker to give a pseudo-shading effect
    const shade  = fog * (side === 1 ? 0.58 : 1.0);

    const r = Math.floor(155 * shade);
    const g = Math.floor(22  * shade);
    const b = Math.floor(22  * shade);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(col, top, 1, wallH);
  }

  // ── Sprites — drawn on top of walls, clipped by z-buffer ─────────────────
  renderEnemy(ctx, zBuf);
  renderPickups(ctx, zBuf);
  renderBullets(ctx, zBuf);
  renderParticles(ctx, zBuf);
}

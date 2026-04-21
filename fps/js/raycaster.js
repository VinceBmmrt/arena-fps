// raycaster.js — DDA ray casting (one ray per screen column)
//
// Returns the perpendicular wall distance for a ray so that the wall strip
// drawn on screen has the correct height without fisheye distortion.

function castRay(px, py, rayAngle) {
  const C   = CONFIG.CELL;
  const cos = Math.cos(rayAngle) || 1e-10;
  const sin = Math.sin(rayAngle) || 1e-10;

  // Current map cell
  let mx = Math.floor(px / C);
  let my = Math.floor(py / C);

  // How far along the ray to cross one full cell in X and Y
  const ddx = Math.abs(1 / cos);
  const ddy = Math.abs(1 / sin);

  // Step direction and initial distance to next cell boundary
  const stepX = cos < 0 ? -1 : 1;
  const stepY = sin < 0 ? -1 : 1;
  let sdx = cos < 0 ? (px / C - mx) * ddx : (mx + 1 - px / C) * ddx;
  let sdy = sin < 0 ? (py / C - my) * ddy : (my + 1 - py / C) * ddy;

  let side = 0;   // 0 = hit an X wall, 1 = hit a Y wall

  // Walk until we hit a wall (max 32 steps)
  for (let i = 0; i < 32; i++) {
    if (sdx < sdy) { sdx += ddx; mx += stepX; side = 0; }
    else           { sdy += ddy; my += stepY; side = 1; }

    if (mx < 0 || mx >= CONFIG.MAP_W || my < 0 || my >= CONFIG.MAP_H) break;
    if (MAP_DATA[my * CONFIG.MAP_W + mx] === 1) break;
  }

  // Perpendicular distance (cell units → pixels)
  // This formula avoids the fisheye effect without needing cos correction later.
  const perpCells = side === 0
    ? (mx - px / C + (1 - stepX) / 2) / cos
    : (my - py / C + (1 - stepY) / 2) / sin;

  return {
    dist: Math.max(0.1, perpCells) * C,
    side,   // side=1 (Y walls) are drawn slightly darker for depth cue
  };
}

// Build the z-buffer (perpendicular wall distance per screen column)
function buildZBuffer() {
  const W    = CONFIG.WIDTH;
  const zBuf = new Float32Array(W);
  for (let col = 0; col < W; col++) {
    const angle = player.angle - CONFIG.FOV / 2 + (col / W) * CONFIG.FOV;
    zBuf[col]   = castRay(player.x, player.y, angle).dist;
  }
  return zBuf;
}

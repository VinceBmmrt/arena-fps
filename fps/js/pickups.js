// pickups.js — ammo crates scattered around the arena

const PICKUP_POSITIONS = [
  { cellX: 7,  cellY: 4  },
  { cellX: 4,  cellY: 7  },
  { cellX: 11, cellY: 7  },
  { cellX: 7,  cellY: 11 },
];

// Build the live pickup objects from the position list
const pickups = PICKUP_POSITIONS.map(p => ({
  x:            (p.cellX + 0.5) * CONFIG.CELL,
  y:            (p.cellY + 0.5) * CONFIG.CELL,
  active:       true,
  respawnTimer: 0,
}));

// ── Update ────────────────────────────────────────────────────────────────────

function updatePickups() {
  if (game.state !== 'playing') return;

  const { AMMO_AMOUNT, RESPAWN_FRAMES, PICKUP_RADIUS } = CONFIG.PICKUP;
  const { MAX_AMMO } = CONFIG.PLAYER;

  for (const p of pickups) {
    if (!p.active) {
      p.respawnTimer--;
      if (p.respawnTimer <= 0) p.active = true;
      continue;
    }

    // Player walks over pickup
    if (player.ammo < MAX_AMMO && dist(player.x, player.y, p.x, p.y) < PICKUP_RADIUS) {
      player.ammo      = Math.min(MAX_AMMO, player.ammo + AMMO_AMOUNT);
      player.reloading = false;   // cancel any reload in progress
      p.active         = false;
      p.respawnTimer   = RESPAWN_FRAMES;
      game.pickupFlash = 40;      // brief HUD notification
    }
  }
}

// ── Render (world-space billboards) ───────────────────────────────────────────

function renderPickups(ctx, zBuf) {
  const pulse = 0.8 + 0.2 * Math.sin(game.frameCount * 0.08);  // gentle bob

  for (const p of pickups) {
    if (!p.active) continue;
    renderWorldDot(ctx, zBuf, p.x, p.y, `rgba(255,220,0,${pulse})`, '#ffff00', 7);
  }
}

// ── Reset ─────────────────────────────────────────────────────────────────────

function resetPickups() {
  for (const p of pickups) {
    p.active       = true;
    p.respawnTimer = 0;
  }
}

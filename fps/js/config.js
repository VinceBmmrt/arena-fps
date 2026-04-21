// config.js — all game-wide constants in one place

const CONFIG = {

  // ── Screen ───────────────────────────────────────────────
  WIDTH:  640,
  HEIGHT: 480,

  // ── World ────────────────────────────────────────────────
  FOV:   Math.PI / 3,   // 60° field of view
  CELL:  64,            // one map tile = 64 px
  MAP_W: 16,
  MAP_H: 16,

  // ── Player ───────────────────────────────────────────────
  PLAYER: {
    SPEED:          3.2,
    TURN_SPEED:     0.05,
    MAX_HP:         100,
    MAX_AMMO:       30,
    RELOAD_FRAMES:  90,   // ~1.5 s at 60 fps
    SHOOT_CD:       14,   // frames between shots
    BULLET_DAMAGE:  25,
    HIT_RADIUS:     18,
  },

  // ── Enemy ────────────────────────────────────────────────
  ENEMY: {
    MAX_HP:         150,
    SPEED_PATROL:   1.0,
    SPEED_CHASE:    2.5,
    SPEED_BERSERK:  3.4,
    SHOOT_CD_MIN:   38,   // frames (harder = shorter)
    SHOOT_CD_MAX:   60,
    SHOOT_RANGE:    448,  // 7 cells
    SIGHT_RANGE:    640,  // 10 cells
    BULLET_DAMAGE:  12,
    SPREAD:         0.07, // radians of inaccuracy
    HIT_RADIUS:     20,
  },

  // ── Bullets ──────────────────────────────────────────────
  BULLET: {
    PLAYER_SPEED: 11,
    ENEMY_SPEED:  8,
    LIFETIME:     220,
  },

  // ── Ammo pickups ─────────────────────────────────────────
  PICKUP: {
    AMMO_AMOUNT:   12,
    RESPAWN_FRAMES: 1200,  // 20 s
    PICKUP_RADIUS:  22,
  },

};

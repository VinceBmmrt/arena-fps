// player.js — player state, keyboard input, movement, shooting

const player = {
  x:         1.5 * CONFIG.CELL,
  y:         1.5 * CONFIG.CELL,
  angle:     Math.PI / 4,        // facing south-east at start
  hp:        CONFIG.PLAYER.MAX_HP,
  ammo:      CONFIG.PLAYER.MAX_AMMO,
  shootCD:   0,
  reloading: false,
  reloadCD:  0,
  bobPhase:  0,                  // controls weapon sway animation
};

// ── Keyboard state ────────────────────────────────────────────────────────────

const keys = {};

document.addEventListener('keydown', e => {
  keys[e.code] = true;
  // Prevent arrow keys and space from scrolling the page
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) {
    e.preventDefault();
  }
});

document.addEventListener('keyup', e => {
  keys[e.code] = false;
});

// ── Update ────────────────────────────────────────────────────────────────────

function updatePlayer() {
  if (game.state !== 'playing') return;

  const { SPEED, TURN_SPEED, SHOOT_CD, RELOAD_FRAMES, MAX_AMMO } = CONFIG.PLAYER;

  // Turn
  if (keys['ArrowLeft'])  player.angle -= TURN_SPEED;
  if (keys['ArrowRight']) player.angle += TURN_SPEED;

  // Move — slide along walls instead of stopping dead
  let moving = false;
  if (keys['ArrowUp'] || keys['ArrowDown']) {
    const dir = keys['ArrowUp'] ? 1 : -1;
    const nx = player.x + Math.cos(player.angle) * SPEED * dir;
    const ny = player.y + Math.sin(player.angle) * SPEED * dir;
    if (!isWall(nx, player.y)) player.x = nx;
    if (!isWall(player.x, ny)) player.y = ny;
    moving = true;
  }
  if (moving) player.bobPhase += 0.14;

  // Reload countdown (blocks shooting)
  if (player.reloading) {
    player.reloadCD--;
    if (player.reloadCD <= 0) {
      player.ammo      = MAX_AMMO;
      player.reloading = false;
    }
    return;
  }

  if (player.shootCD > 0) player.shootCD--;

  // Shoot on SPACE
  if (keys['Space'] && player.shootCD === 0 && player.ammo > 0) {
    spawnBullet(player.x, player.y, player.angle, true);
    player.ammo--;
    player.shootCD        = SHOOT_CD;
    game.weaponFireTimer  = 8;
    if (player.ammo === 0) startReload();
  }
}

function startReload() {
  player.reloading = true;
  player.reloadCD  = CONFIG.PLAYER.RELOAD_FRAMES;
}

// ── Reset ─────────────────────────────────────────────────────────────────────

function resetPlayer() {
  player.x         = 1.5 * CONFIG.CELL;
  player.y         = 1.5 * CONFIG.CELL;
  player.angle     = Math.PI / 4;
  player.hp        = CONFIG.PLAYER.MAX_HP;
  player.ammo      = CONFIG.PLAYER.MAX_AMMO;
  player.shootCD   = 0;
  player.reloading = false;
  player.reloadCD  = 0;
  player.bobPhase  = 0;
}

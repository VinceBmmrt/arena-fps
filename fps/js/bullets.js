// bullets.js — projectiles, impact particles, and their world-space rendering

const bullets   = [];
const particles = [];

// ── Spawn ─────────────────────────────────────────────────────────────────────

function spawnBullet(x, y, angle, fromPlayer) {
  const speed = fromPlayer ? CONFIG.BULLET.PLAYER_SPEED : CONFIG.BULLET.ENEMY_SPEED;
  bullets.push({ x, y, angle, speed, fromPlayer, life: CONFIG.BULLET.LIFETIME });
}

function spawnImpact(x, y) {
  for (let i = 0; i < 6; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 5,
      vy: (Math.random() - 0.5) * 5,
      life:    20 + Math.floor(Math.random() * 15),
      maxLife: 35,
      g: Math.floor(Math.random() * 110),   // random orange-red shade
    });
  }
}

// ── Update ────────────────────────────────────────────────────────────────────

function updateBullets() {
  const { PLAYER, ENEMY } = CONFIG;

  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.x += Math.cos(b.angle) * b.speed;
    b.y += Math.sin(b.angle) * b.speed;
    b.life--;

    if (b.life <= 0 || isWall(b.x, b.y)) {
      spawnImpact(b.x, b.y);
      bullets.splice(i, 1);
      continue;
    }

    // Player bullet hits enemy
    if (b.fromPlayer && enemy.hp > 0) {
      if (dist(b.x, b.y, enemy.x, enemy.y) < ENEMY.HIT_RADIUS) {
        enemy.hp -= PLAYER.BULLET_DAMAGE;
        spawnImpact(b.x, b.y);
        bullets.splice(i, 1);
        if (enemy.hp <= 0) game.state = 'won';
        continue;
      }
    }

    // Enemy bullet hits player
    if (!b.fromPlayer) {
      if (dist(b.x, b.y, player.x, player.y) < PLAYER.HIT_RADIUS) {
        player.hp -= ENEMY.BULLET_DAMAGE;
        game.flashTimer  = 25;
        game.hitAngle    = angleTo(player.x, player.y, b.x, b.y);
        game.shakeFrames = 8;
        spawnImpact(b.x, b.y);
        bullets.splice(i, 1);
        if (player.hp <= 0) { player.hp = 0; game.state = 'lost'; }
        continue;
      }
    }
  }
}

function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x  += p.vx;
    p.y  += p.vy;
    p.vx *= 0.84;
    p.vy *= 0.84;
    p.life--;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

// ── Render ────────────────────────────────────────────────────────────────────

function renderBullets(ctx, zBuf) {
  for (const b of bullets) {
    const color = b.fromPlayer ? '#ffe200' : '#ff4400';
    const glow  = b.fromPlayer ? '#ffff00' : '#ff2200';
    renderWorldDot(ctx, zBuf, b.x, b.y, color, glow, 5);
  }
}

function renderParticles(ctx, zBuf) {
  for (const p of particles) {
    const alpha = p.life / p.maxLife;
    const color = `rgba(255, ${p.g}, 0, ${alpha})`;
    renderWorldDot(ctx, zBuf, p.x, p.y, color, null, 3);
  }
}

// Project a world-space point onto the screen and draw a dot (respects z-buffer)
function renderWorldDot(ctx, zBuf, wx, wy, color, glowColor, baseSize) {
  const dx = wx - player.x;
  const dy = wy - player.y;
  const d  = Math.sqrt(dx * dx + dy * dy);
  if (d < 1) return;

  const HALF_FOV  = CONFIG.FOV / 2;
  const angleDiff = normalizeAngle(Math.atan2(dy, dx) - player.angle);
  if (Math.abs(angleDiff) > HALF_FOV) return;

  const W = CONFIG.WIDTH, H = CONFIG.HEIGHT;
  const sx       = Math.floor((W / 2) * (1 + angleDiff / HALF_FOV));
  const corrDist = d * Math.cos(angleDiff);
  if (sx < 0 || sx >= W || zBuf[sx] <= corrDist) return;

  const size = Math.min(20, baseSize * CONFIG.CELL / corrDist);
  if (glowColor) { ctx.shadowBlur = 8; ctx.shadowColor = glowColor; }
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(sx, H / 2, size, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}

// ── Reset ─────────────────────────────────────────────────────────────────────

function resetBullets() {
  bullets.length   = 0;
  particles.length = 0;
}

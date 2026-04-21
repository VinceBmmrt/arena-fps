// sprites.js — draws the enemy sprite onto an offscreen canvas, then renders
//              it column-by-column on the 3D view respecting the z-buffer.
//
// The enemy has three visual phases that change with health:
//   normal   (> 60 % HP) — dark armour, red eyes
//   damaged  (30-60 % HP) — cracked armour with glowing fissures
//   berserk  (< 30 % HP)  — full red aura, orange eyes, prominent cracks

// ── Sprite canvas cache ───────────────────────────────────────────────────────

const spriteCache = { canvas: null, phase: null };

function getEnemyCanvas(healthPct) {
  const phase =
    healthPct > 0.60 ? 'normal'  :
    healthPct > 0.30 ? 'damaged' : 'berserk';

  if (spriteCache.phase === phase) return spriteCache.canvas;

  const c = document.createElement('canvas');
  c.width  = 64;
  c.height = 96;
  drawEnemySprite(c.getContext('2d'), c.width, c.height, phase);
  spriteCache.canvas = c;
  spriteCache.phase  = phase;
  return c;
}

// ── Sprite drawing ────────────────────────────────────────────────────────────

function drawEnemySprite(ctx, w, h, phase) {
  const isNormal  = phase === 'normal';
  const isDamaged = phase === 'damaged';
  const isBerserk = phase === 'berserk';

  // Colour palette shifts with damage
  const armor      = isBerserk ? '#5a0a0a' : '#1c1228';
  const armorLight = isBerserk ? '#7a1818' : '#38264a';
  const metal      = '#3a3248';
  const skin       = '#2a4610';          // sickly green — visible on neck/hands
  const eyeColor   = isBerserk ? '#ff7700' : '#ff1500';
  const energy     = isBerserk ? '#ff4400' : '#990800';

  ctx.clearRect(0, 0, w, h);

  // ── Horns ────────────────────────────────────────────────────────────────
  ctx.fillStyle = metal;
  ctx.beginPath();
  ctx.moveTo(w * 0.22, h * 0.15);
  ctx.lineTo(w * 0.07, h * 0.00);
  ctx.lineTo(w * 0.32, h * 0.11);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(w * 0.78, h * 0.15);
  ctx.lineTo(w * 0.93, h * 0.00);
  ctx.lineTo(w * 0.68, h * 0.11);
  ctx.closePath();
  ctx.fill();

  // Secondary inner horns
  ctx.fillStyle = armor;
  ctx.beginPath();
  ctx.moveTo(w * 0.30, h * 0.17);
  ctx.lineTo(w * 0.22, h * 0.05);
  ctx.lineTo(w * 0.38, h * 0.13);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w * 0.70, h * 0.17);
  ctx.lineTo(w * 0.78, h * 0.05);
  ctx.lineTo(w * 0.62, h * 0.13);
  ctx.closePath();
  ctx.fill();

  // ── Head / helmet ────────────────────────────────────────────────────────
  ctx.fillStyle = armor;
  ctx.beginPath();
  ctx.ellipse(w * 0.50, h * 0.20, w * 0.27, h * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Helmet brow ridge
  ctx.fillStyle = metal;
  ctx.fillRect(w * 0.23, h * 0.24, w * 0.54, h * 0.025);

  // Helmet ear guards
  ctx.fillStyle = armorLight;
  ctx.fillRect(w * 0.20, h * 0.17, w * 0.06, h * 0.09);
  ctx.fillRect(w * 0.74, h * 0.17, w * 0.06, h * 0.09);

  // ── Eyes (glowing) ───────────────────────────────────────────────────────
  ctx.shadowBlur  = 10;
  ctx.shadowColor = eyeColor;
  ctx.fillStyle   = eyeColor;
  ctx.beginPath();
  ctx.ellipse(w * 0.36, h * 0.19, w * 0.075, h * 0.045, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(w * 0.64, h * 0.19, w * 0.075, h * 0.045, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Eye pupils (white slit)
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.beginPath();
  ctx.ellipse(w * 0.36, h * 0.19, w * 0.020, h * 0.025, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(w * 0.64, h * 0.19, w * 0.020, h * 0.025, 0, 0, Math.PI * 2);
  ctx.fill();

  // ── Mouth grille + teeth ─────────────────────────────────────────────────
  ctx.fillStyle = '#000';
  ctx.fillRect(w * 0.30, h * 0.265, w * 0.40, h * 0.040);

  ctx.fillStyle = '#ccc';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(w * (0.315 + i * 0.078), h * 0.265, w * 0.042, h * 0.032);
  }

  // ── Neck ─────────────────────────────────────────────────────────────────
  ctx.fillStyle = skin;
  ctx.fillRect(w * 0.41, h * 0.31, w * 0.18, h * 0.05);

  // ── Shoulder pads ────────────────────────────────────────────────────────
  // Left pad
  ctx.fillStyle = armorLight;
  ctx.beginPath();
  ctx.moveTo(w * 0.01, h * 0.38);
  ctx.lineTo(w * 0.27, h * 0.34);
  ctx.lineTo(w * 0.27, h * 0.52);
  ctx.lineTo(w * 0.01, h * 0.54);
  ctx.closePath();
  ctx.fill();

  // Left shoulder spike
  ctx.fillStyle = metal;
  ctx.beginPath();
  ctx.moveTo(w * 0.01, h * 0.36);
  ctx.lineTo(w * -0.04, h * 0.25);
  ctx.lineTo(w * 0.14,  h * 0.36);
  ctx.closePath();
  ctx.fill();

  // Right pad
  ctx.fillStyle = armorLight;
  ctx.beginPath();
  ctx.moveTo(w * 0.99, h * 0.38);
  ctx.lineTo(w * 0.73, h * 0.34);
  ctx.lineTo(w * 0.73, h * 0.52);
  ctx.lineTo(w * 0.99, h * 0.54);
  ctx.closePath();
  ctx.fill();

  // Right shoulder spike
  ctx.fillStyle = metal;
  ctx.beginPath();
  ctx.moveTo(w * 0.99, h * 0.36);
  ctx.lineTo(w * 1.04, h * 0.25);
  ctx.lineTo(w * 0.86, h * 0.36);
  ctx.closePath();
  ctx.fill();

  // ── Chest armour ─────────────────────────────────────────────────────────
  ctx.fillStyle = armor;
  ctx.fillRect(w * 0.27, h * 0.34, w * 0.46, h * 0.33);

  // Centre chest ridge
  ctx.fillStyle = metal;
  ctx.fillRect(w * 0.472, h * 0.34, w * 0.056, h * 0.33);

  // Armour panel lines
  ctx.strokeStyle = armorLight;
  ctx.lineWidth   = 1;
  ctx.strokeRect(w * 0.29, h * 0.36, w * 0.18, h * 0.13);
  ctx.strokeRect(w * 0.53, h * 0.36, w * 0.18, h * 0.13);
  ctx.strokeRect(w * 0.29, h * 0.51, w * 0.18, h * 0.14);
  ctx.strokeRect(w * 0.53, h * 0.51, w * 0.18, h * 0.14);

  // Chest energy rune (inverted triangle = evil symbol)
  ctx.shadowBlur  = 5;
  ctx.shadowColor = energy;
  ctx.strokeStyle = energy;
  ctx.lineWidth   = 1.5;
  ctx.beginPath();
  ctx.moveTo(w * 0.50, h * 0.535);
  ctx.lineTo(w * 0.41, h * 0.385);
  ctx.lineTo(w * 0.59, h * 0.385);
  ctx.closePath();
  ctx.stroke();
  ctx.shadowBlur = 0;

  // ── Damage cracks (visible from 60 % downward) ────────────────────────────
  if (!isNormal) {
    ctx.shadowBlur  = isBerserk ? 6 : 0;
    ctx.shadowColor = '#ff2200';
    ctx.strokeStyle = isBerserk ? '#ff5500' : '#882200';
    ctx.lineWidth   = isBerserk ? 1.5 : 1;
    ctx.beginPath();
    ctx.moveTo(w * 0.34, h * 0.37); ctx.lineTo(w * 0.29, h * 0.49);
    ctx.moveTo(w * 0.64, h * 0.41); ctx.lineTo(w * 0.70, h * 0.55);
    ctx.moveTo(w * 0.46, h * 0.54); ctx.lineTo(w * 0.42, h * 0.64);
    ctx.moveTo(w * 0.55, h * 0.56); ctx.lineTo(w * 0.59, h * 0.65);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  // ── Left arm — holds the gun ──────────────────────────────────────────────
  ctx.fillStyle = armorLight;
  ctx.fillRect(w * 0.04, h * 0.52, w * 0.22, h * 0.22);

  // Forearm (skin showing)
  ctx.fillStyle = skin;
  ctx.fillRect(w * 0.04, h * 0.66, w * 0.16, h * 0.08);

  // Gun body
  ctx.fillStyle = '#101010';
  ctx.fillRect(w * -0.04, h * 0.615, w * 0.28, h * 0.055);

  // Gun barrel
  ctx.fillStyle = '#0d0d0d';
  ctx.fillRect(w * -0.06, h * 0.580, w * 0.20, h * 0.038);

  // Gun detail — ejection port
  ctx.fillStyle = '#1e1e1e';
  ctx.fillRect(w * 0.06, h * 0.600, w * 0.08, h * 0.018);

  // ── Right arm — clawed fist ───────────────────────────────────────────────
  ctx.fillStyle = armorLight;
  ctx.fillRect(w * 0.74, h * 0.52, w * 0.22, h * 0.22);

  // Fist (green skin)
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(w * 0.88, h * 0.69, w * 0.07, 0, Math.PI * 2);
  ctx.fill();

  // Claws
  ctx.fillStyle = metal;
  for (let i = 0; i < 3; i++) {
    const ox = w * (0.82 + i * 0.055);
    ctx.beginPath();
    ctx.moveTo(ox,         h * 0.63);
    ctx.lineTo(ox - w*0.03, h * 0.54);
    ctx.lineTo(ox + w*0.03, h * 0.54);
    ctx.closePath();
    ctx.fill();
  }

  // ── Legs ─────────────────────────────────────────────────────────────────
  ctx.fillStyle = armor;
  ctx.fillRect(w * 0.29, h * 0.67, w * 0.19, h * 0.27);
  ctx.fillRect(w * 0.52, h * 0.67, w * 0.19, h * 0.27);

  // Knee guards
  ctx.fillStyle = armorLight;
  ctx.fillRect(w * 0.30, h * 0.76, w * 0.17, h * 0.04);
  ctx.fillRect(w * 0.53, h * 0.76, w * 0.17, h * 0.04);

  // Leg panel lines
  ctx.strokeStyle = metal;
  ctx.lineWidth   = 0.5;
  ctx.beginPath();
  ctx.moveTo(w * 0.295, h * 0.695); ctx.lineTo(w * 0.295, h * 0.94);
  ctx.moveTo(w * 0.525, h * 0.695); ctx.lineTo(w * 0.525, h * 0.94);
  ctx.stroke();

  // ── Boots ─────────────────────────────────────────────────────────────────
  ctx.fillStyle = metal;
  ctx.fillRect(w * 0.26, h * 0.91, w * 0.24, h * 0.09);
  ctx.fillRect(w * 0.50, h * 0.91, w * 0.24, h * 0.09);

  // Boot toe spikes
  ctx.fillStyle = armor;
  ctx.beginPath();
  ctx.moveTo(w * 0.24, h * 0.935); ctx.lineTo(w * 0.18, h * 0.945); ctx.lineTo(w * 0.24, h * 0.96);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w * 0.76, h * 0.935); ctx.lineTo(w * 0.82, h * 0.945); ctx.lineTo(w * 0.76, h * 0.96);
  ctx.fill();

  // ── Berserk aura (red radial glow over whole body) ────────────────────────
  if (isBerserk) {
    const aura = ctx.createRadialGradient(w * 0.5, h * 0.45, 5, w * 0.5, h * 0.45, w * 0.75);
    aura.addColorStop(0.0, 'rgba(220,30,0,0.0)');
    aura.addColorStop(1.0, 'rgba(200,0,0,0.35)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, w, h);
  }
}

// ── Render enemy in 3D view ───────────────────────────────────────────────────

function renderEnemy(ctx, zBuf) {
  if (enemy.hp <= 0) return;

  const dx = enemy.x - player.x;
  const dy = enemy.y - player.y;
  const d  = Math.sqrt(dx * dx + dy * dy);
  if (d < 1) return;

  const HALF_FOV  = CONFIG.FOV / 2;
  const angleDiff = normalizeAngle(Math.atan2(dy, dx) - player.angle);
  if (Math.abs(angleDiff) > HALF_FOV + 0.15) return;

  const W = CONFIG.WIDTH, H = CONFIG.HEIGHT;
  const corrDist = d * Math.cos(angleDiff);
  const screenX  = Math.floor((W / 2) * (1 + angleDiff / HALF_FOV));

  // Match wall height formula: CELL / dist * projectionPlane
  const PROJ     = W / 1.155;
  const spriteH  = Math.min(H * 2.5, CONFIG.CELL / corrDist * PROJ);
  const spriteW  = spriteH * (64 / 96);    // keep sprite aspect ratio
  const top      = (H - spriteH) / 2;
  const left     = screenX - spriteW / 2;

  const healthPct = enemy.hp / CONFIG.ENEMY.MAX_HP;
  const sprite    = getEnemyCanvas(healthPct);

  // Draw the sprite column-by-column so the z-buffer clips it behind walls
  for (let col = 0; col < Math.ceil(spriteW); col++) {
    const sc = Math.floor(left + col);
    if (sc < 0 || sc >= W) continue;
    if (zBuf[sc] <= corrDist) continue;    // wall is in front — skip this column

    const srcX = (col / spriteW) * sprite.width;
    ctx.drawImage(sprite, srcX, 0, 1, sprite.height, sc, top, 1, spriteH);
  }
}

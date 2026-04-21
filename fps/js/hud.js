// hud.js — all heads-up display elements

function renderHUD(ctx) {
  drawWeapon(ctx);
  drawPlayerHealth(ctx);
  drawAmmoCounter(ctx);
  drawEnemyHealth(ctx);
  drawMinimap(ctx);
  drawCrosshair(ctx);
  drawDamageFlash(ctx);
  drawHitDirectionArc(ctx);
  drawStateAlerts(ctx);
  if (player.reloading) drawReloadBar(ctx);
}

// ── Weapon ────────────────────────────────────────────────────────────────────

function drawWeapon(ctx) {
  const W = CONFIG.WIDTH, H = CONFIG.HEIGHT;
  const bob    = Math.sin(player.bobPhase) * 6;
  const recoil = game.weaponFireTimer > 0 ? (game.weaponFireTimer / 8) * 18 : 0;
  const bx = W / 2 - 50;
  const by = H - 98 + bob + recoil;

  // Main body
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(bx + 18, by + 22, 65, 44);
  ctx.fillStyle = '#505050';
  ctx.fillRect(bx + 22, by + 16, 57, 30);

  // Barrel
  ctx.fillStyle = '#252525';
  ctx.fillRect(bx + 40, by - 2, 20, 22);

  // Handle
  ctx.fillStyle = '#5e3e22';
  ctx.fillRect(bx + 28, by + 58, 22, 28);

  // Trigger guard
  ctx.strokeStyle = '#303030';
  ctx.lineWidth   = 2.5;
  ctx.beginPath();
  ctx.arc(bx + 39, by + 65, 11, 0, Math.PI);
  ctx.stroke();

  // Slide serrations
  ctx.strokeStyle = '#666';
  ctx.lineWidth   = 1;
  for (let i = 0; i < 5; i++) {
    const x = bx + 55 + i * 5;
    ctx.beginPath();
    ctx.moveTo(x, by + 17); ctx.lineTo(x, by + 28);
    ctx.stroke();
  }

  // Side panel line
  ctx.beginPath();
  ctx.moveTo(bx + 22, by + 32); ctx.lineTo(bx + 83, by + 32);
  ctx.stroke();

  // Iron sight
  ctx.fillStyle = '#222';
  ctx.fillRect(bx + 46, by - 7, 8, 5);
  ctx.fillStyle = '#ff2200';
  ctx.fillRect(bx + 49, by - 6, 2, 3);   // red dot sight

  // Muzzle flash
  if (game.weaponFireTimer > 0) {
    const a = game.weaponFireTimer / 8;
    ctx.shadowBlur  = 22; ctx.shadowColor = '#ffff00';
    ctx.fillStyle   = `rgba(255,220,50,${a})`;
    ctx.beginPath(); ctx.arc(bx + 50, by - 14, 15 * a, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle   = `rgba(255,255,200,${a * 0.9})`;
    ctx.beginPath(); ctx.arc(bx + 50, by - 14, 6 * a, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur  = 0;
    game.weaponFireTimer--;
  }
}

// ── Player health bar (bottom-left) ──────────────────────────────────────────

function drawPlayerHealth(ctx) {
  const H   = CONFIG.HEIGHT;
  const pct = player.hp / CONFIG.PLAYER.MAX_HP;
  const bx = 10, by = H - 52;

  // Panel
  ctx.fillStyle   = 'rgba(0,0,0,0.65)';
  ctx.fillRect(bx, by, 210, 36);
  ctx.strokeStyle = '#3a3a3a';
  ctx.lineWidth   = 1;
  ctx.strokeRect(bx, by, 210, 36);

  // Coloured fill
  const color = pct > 0.50 ? '#00bb44' : pct > 0.25 ? '#ddaa00' : '#ee1a00';
  ctx.fillStyle = color;
  ctx.fillRect(bx + 4, by + 4, Math.max(0, pct * 202), 28);

  // Label
  ctx.fillStyle = '#fff';
  ctx.font      = 'bold 13px monospace';
  ctx.fillText(`♥  ${Math.max(0, player.hp)} HP`, bx + 9, by + 23);
}

// ── Ammo counter (bottom-right, near weapon) ──────────────────────────────────

function drawAmmoCounter(ctx) {
  const W = CONFIG.WIDTH, H = CONFIG.HEIGHT;
  const bx = W - 140, by = H - 52;

  ctx.fillStyle   = 'rgba(0,0,0,0.65)';
  ctx.fillRect(bx, by, 130, 36);
  ctx.strokeStyle = '#3a3a3a';
  ctx.lineWidth   = 1;
  ctx.strokeRect(bx, by, 130, 36);

  const color = player.ammo > 10 ? '#ffcc00' : player.ammo > 0 ? '#ff8800' : '#ff2200';
  ctx.fillStyle   = color;
  ctx.font        = 'bold 17px monospace';
  ctx.textAlign   = 'right';
  ctx.fillText(`⬡ ${player.ammo} / ${CONFIG.PLAYER.MAX_AMMO}`, bx + 125, by + 23);
  ctx.textAlign   = 'left';
}

// ── Enemy health bar (top-centre) ────────────────────────────────────────────

function drawEnemyHealth(ctx) {
  const W = CONFIG.WIDTH;
  if (enemy.hp <= 0) return;

  const pct  = enemy.hp / CONFIG.ENEMY.MAX_HP;
  const barW = 230;
  const bx   = (W - barW) / 2;

  ctx.fillStyle   = 'rgba(0,0,0,0.65)';
  ctx.fillRect(bx - 6, 8, barW + 12, 34);
  ctx.strokeStyle = '#3a3a3a';
  ctx.lineWidth   = 1;
  ctx.strokeRect(bx - 6, 8, barW + 12, 34);

  const color = pct > 0.50 ? '#cc2222' : pct > 0.30 ? '#cc7700' : '#ffaa00';
  ctx.fillStyle = color;
  ctx.fillRect(bx, 12, pct * barW, 26);

  // Berserk label pulses
  const label = enemy.hp < CONFIG.ENEMY.MAX_HP * 0.30 ? '☠  BERSERK' : '☠  ENEMY';
  ctx.fillStyle   = '#eee';
  ctx.font        = 'bold 12px monospace';
  ctx.textAlign   = 'center';
  ctx.fillText(`${label}  ${Math.max(0, enemy.hp)} / ${CONFIG.ENEMY.MAX_HP}`, W / 2, 30);
  ctx.textAlign   = 'left';
}

// ── Minimap (top-right) ───────────────────────────────────────────────────────

function drawMinimap(ctx) {
  const W  = CONFIG.WIDTH;
  const SC = 5;    // pixels per map cell
  const ox = W - CONFIG.MAP_W * SC - 10;
  const oy = 48;   // below enemy HP bar

  // Background
  ctx.fillStyle = 'rgba(0,0,0,0.58)';
  ctx.fillRect(ox - 2, oy - 2, CONFIG.MAP_W * SC + 4, CONFIG.MAP_H * SC + 4);

  // Walls
  for (let y = 0; y < CONFIG.MAP_H; y++) {
    for (let x = 0; x < CONFIG.MAP_W; x++) {
      if (MAP_DATA[y * CONFIG.MAP_W + x] === 1) {
        ctx.fillStyle = '#5a3030';
        ctx.fillRect(ox + x * SC, oy + y * SC, SC, SC);
      }
    }
  }

  // Ammo pickups
  for (const p of pickups) {
    if (!p.active) continue;
    ctx.fillStyle = '#ffcc00';
    const mx = ox + (p.x / CONFIG.CELL) * SC;
    const my = oy + (p.y / CONFIG.CELL) * SC;
    ctx.fillRect(mx - 1, my - 1, 3, 3);
  }

  // Player dot + FOV cone lines
  const px = ox + (player.x / CONFIG.CELL) * SC;
  const py = oy + (player.y / CONFIG.CELL) * SC;
  ctx.fillStyle = '#00ff88';
  ctx.fillRect(px - 2, py - 2, 4, 4);

  ctx.strokeStyle = 'rgba(0,255,136,0.30)';
  ctx.lineWidth   = 1;
  const fovLen = 15;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(px + Math.cos(player.angle - CONFIG.FOV / 2) * fovLen,
             py + Math.sin(player.angle - CONFIG.FOV / 2) * fovLen);
  ctx.moveTo(px, py);
  ctx.lineTo(px + Math.cos(player.angle + CONFIG.FOV / 2) * fovLen,
             py + Math.sin(player.angle + CONFIG.FOV / 2) * fovLen);
  ctx.stroke();

  // Enemy dot (blinks in berserk phase)
  if (enemy.hp > 0) {
    const blink = enemy.hp < CONFIG.ENEMY.MAX_HP * 0.30 && Math.floor(game.frameCount / 15) % 2;
    if (!blink) {
      const ex = ox + (enemy.x / CONFIG.CELL) * SC;
      const ey = oy + (enemy.y / CONFIG.CELL) * SC;
      ctx.fillStyle = '#ff3333';
      ctx.fillRect(ex - 2, ey - 2, 4, 4);
    }
  }
}

// ── Crosshair ────────────────────────────────────────────────────────────────

function drawCrosshair(ctx) {
  const W = CONFIG.WIDTH, H = CONFIG.HEIGHT;
  const cx = W / 2, cy = H / 2;
  // Crosshair opens up while the shoot cooldown drains (visual spread indicator)
  const spread = (player.shootCD / CONFIG.PLAYER.SHOOT_CD) * 8;

  ctx.strokeStyle = 'rgba(255,255,255,0.80)';
  ctx.lineWidth   = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 13 - spread, cy); ctx.lineTo(cx - 4, cy);
  ctx.moveTo(cx + 4,  cy);          ctx.lineTo(cx + 13 + spread, cy);
  ctx.moveTo(cx, cy - 13 - spread); ctx.lineTo(cx, cy - 4);
  ctx.moveTo(cx, cy + 4);           ctx.lineTo(cx, cy + 13 + spread);
  ctx.stroke();

  // Centre dot
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath(); ctx.arc(cx, cy, 2, 0, Math.PI * 2); ctx.fill();
}

// ── Hit flash (full-screen red) ───────────────────────────────────────────────

function drawDamageFlash(ctx) {
  if (game.flashTimer <= 0) return;
  ctx.fillStyle = `rgba(200,0,0,${(game.flashTimer / 25) * 0.38})`;
  ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
  game.flashTimer--;
}

// ── Hit direction arc ─────────────────────────────────────────────────────────

function drawHitDirectionArc(ctx) {
  if (game.hitAngle === null || game.flashTimer <= 0) return;

  const W = CONFIG.WIDTH, H = CONFIG.HEIGHT;
  const cx = W / 2, cy = H / 2;
  const r  = 145;

  // Rotate hit angle into screen space relative to where the player is facing
  const viewAngle = normalizeAngle(game.hitAngle - player.angle) + Math.PI;

  ctx.strokeStyle = `rgba(255, 0, 0, ${game.flashTimer / 25})`;
  ctx.lineWidth   = 6;
  ctx.lineCap     = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, r, viewAngle - 0.38, viewAngle + 0.38);
  ctx.stroke();
  ctx.lineCap = 'butt';
}

// ── Reload progress bar (centre-bottom) ──────────────────────────────────────

function drawReloadBar(ctx) {
  const W = CONFIG.WIDTH, H = CONFIG.HEIGHT;
  const progress = 1 - (player.reloadCD / CONFIG.PLAYER.RELOAD_FRAMES);
  const barW = 160;
  const bx   = (W - barW) / 2;
  const by   = H - 105;

  ctx.fillStyle   = 'rgba(0,0,0,0.72)';
  ctx.fillRect(bx - 5, by - 4, barW + 10, 22);
  ctx.strokeStyle = '#444';
  ctx.lineWidth   = 1;
  ctx.strokeRect(bx - 5, by - 4, barW + 10, 22);

  ctx.fillStyle = '#ffaa00';
  ctx.fillRect(bx, by, progress * barW, 14);

  ctx.fillStyle   = '#ddd';
  ctx.font        = '11px monospace';
  ctx.textAlign   = 'center';
  ctx.fillText('RELOADING…', W / 2, by + 11);
  ctx.textAlign   = 'left';
}

// ── State alerts (pickup collected, berserk warning) ─────────────────────────

function drawStateAlerts(ctx) {
  const W = CONFIG.WIDTH, H = CONFIG.HEIGHT;

  // Ammo pickup notification
  if (game.pickupFlash > 0) {
    const alpha = game.pickupFlash / 40;
    ctx.fillStyle   = `rgba(255, 220, 0, ${alpha})`;
    ctx.font        = 'bold 16px monospace';
    ctx.textAlign   = 'center';
    ctx.fillText('+ AMMO', W / 2, H / 2 - 40);
    ctx.textAlign   = 'left';
    game.pickupFlash--;
  }

  // Controls reminder (top-left, subtle)
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(10, 8, 182, 70);
  ctx.fillStyle = 'rgba(255,255,255,0.38)';
  ctx.font      = '11px monospace';
  ctx.fillText('↑↓  Move',           16, 24);
  ctx.fillText('←→  Turn',           16, 38);
  ctx.fillText('SPACE  Shoot',        16, 52);
  ctx.fillText('R  Restart (on death)', 16, 66);
}

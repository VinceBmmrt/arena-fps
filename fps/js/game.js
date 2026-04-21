// game.js — main loop, state machine, title/end screens, entry point

// Shared game state used by multiple modules
const game = {
  state:           'title',   // 'title' | 'playing' | 'won' | 'lost'
  frameCount:      0,
  weaponFireTimer: 0,         // drives muzzle flash
  flashTimer:      0,         // drives red hit flash
  hitAngle:        null,      // world angle of last hit (for direction arc)
  shakeFrames:     0,         // remaining screen-shake frames
  pickupFlash:     0,         // ammo-pickup notification timer
};

// ── Canvas setup ──────────────────────────────────────────────────────────────

const canvas  = document.getElementById('game');
canvas.width  = CONFIG.WIDTH;
canvas.height = CONFIG.HEIGHT;
const ctx     = canvas.getContext('2d');

// ── Global key handlers (state transitions, not movement) ─────────────────────

document.addEventListener('keydown', e => {
  if (e.code === 'Space' && game.state === 'title') {
    game.state = 'playing';
  }
  if (e.code === 'KeyR' && (game.state === 'won' || game.state === 'lost')) {
    resetGame();
  }
});

// ── Reset ─────────────────────────────────────────────────────────────────────

function resetGame() {
  resetPlayer();
  resetEnemy();
  resetBullets();
  resetPickups();

  game.state           = 'playing';
  game.frameCount      = 0;
  game.weaponFireTimer = 0;
  game.flashTimer      = 0;
  game.hitAngle        = null;
  game.shakeFrames     = 0;
  game.pickupFlash     = 0;
}

// ── Main loop ─────────────────────────────────────────────────────────────────

function loop() {
  game.frameCount++;

  if (game.state === 'title') {
    drawTitleScreen();
    requestAnimationFrame(loop);
    return;
  }

  // ── Update ────────────────────────────────────────────────────────────────
  if (game.state === 'playing') {
    updatePlayer();
    updateEnemy();
    updateBullets();
    updateParticles();
    updatePickups();
  }

  // ── Render ────────────────────────────────────────────────────────────────
  // Screen shake: translate the canvas slightly when the player takes a hit
  let shakeX = 0, shakeY = 0;
  if (game.shakeFrames > 0) {
    shakeX = (Math.random() - 0.5) * game.shakeFrames * 1.8;
    shakeY = (Math.random() - 0.5) * game.shakeFrames * 1.8;
    game.shakeFrames--;
  }

  ctx.save();
  ctx.translate(shakeX, shakeY);
  renderScene(ctx);
  renderHUD(ctx);
  ctx.restore();

  // Overlay end screens on top of the game view
  if (game.state === 'won')  drawEndScreen(true);
  if (game.state === 'lost') drawEndScreen(false);

  requestAnimationFrame(loop);
}

// ── Title screen ──────────────────────────────────────────────────────────────

function drawTitleScreen() {
  const W = CONFIG.WIDTH, H = CONFIG.HEIGHT;
  const t = game.frameCount;

  ctx.fillStyle = '#050508';
  ctx.fillRect(0, 0, W, H);

  // Subtle scanline effect
  for (let y = 0; y < H; y += 4) {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(0, y, W, 2);
  }

  // Title glow
  ctx.textAlign   = 'center';
  ctx.shadowBlur  = 35;
  ctx.shadowColor = '#ff1100';
  ctx.fillStyle   = '#ff3322';
  ctx.font        = 'bold 84px monospace';
  ctx.fillText('ARENA', W / 2, H / 2 - 58);

  ctx.shadowBlur  = 12;
  ctx.shadowColor = '#ff6600';
  ctx.fillStyle   = '#ff7733';
  ctx.font        = 'bold 30px monospace';
  ctx.fillText('DEATHMATCH', W / 2, H / 2 - 6);
  ctx.shadowBlur  = 0;

  // Controls
  ctx.fillStyle = '#555';
  ctx.font      = '13px monospace';
  ctx.fillText('↑ ↓  Move     ← →  Turn     SPACE  Shoot', W / 2, H / 2 + 42);
  ctx.fillText('Auto-reload when empty  •  Walk over ⬡ for ammo',  W / 2, H / 2 + 62);

  // Blinking start prompt
  if (Math.floor(t / 28) % 2 === 0) {
    ctx.fillStyle = '#ffffff';
    ctx.font      = 'bold 20px monospace';
    ctx.fillText('PRESS SPACE TO START', W / 2, H / 2 + 104);
  }

  ctx.textAlign = 'left';
}

// ── End screens ───────────────────────────────────────────────────────────────

function drawEndScreen(won) {
  const W = CONFIG.WIDTH, H = CONFIG.HEIGHT;

  ctx.fillStyle = 'rgba(0,0,0,0.75)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';

  if (won) {
    ctx.shadowBlur  = 22; ctx.shadowColor = '#00ff88';
    ctx.fillStyle   = '#00ff88';
    ctx.font        = 'bold 62px monospace';
    ctx.fillText('VICTORY!', W / 2, H / 2 - 28);
    ctx.shadowBlur  = 0;
    ctx.fillStyle   = '#aaffcc';
    ctx.font        = '20px monospace';
    ctx.fillText('The demon has been destroyed.', W / 2, H / 2 + 22);
  } else {
    ctx.shadowBlur  = 22; ctx.shadowColor = '#ff2200';
    ctx.fillStyle   = '#ff3322';
    ctx.font        = 'bold 62px monospace';
    ctx.fillText('YOU DIED', W / 2, H / 2 - 28);
    ctx.shadowBlur  = 0;
    ctx.fillStyle   = '#ffaaaa';
    ctx.font        = '20px monospace';
    ctx.fillText('The demon got you.', W / 2, H / 2 + 22);
  }

  ctx.fillStyle = '#777';
  ctx.font      = '16px monospace';
  ctx.fillText('Press R to play again', W / 2, H / 2 + 62);

  ctx.textAlign  = 'left';
  ctx.shadowBlur = 0;
}

// ── Start ─────────────────────────────────────────────────────────────────────

loop();

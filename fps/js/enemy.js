// enemy.js — enemy AI with four distinct behavioural states

// State names
const STATE = {
  PATROL:  'patrol',   // wandering, no player sighted
  CHASE:   'chase',    // running toward player
  SHOOT:   'shoot',    // in range, firing + strafing
  BERSERK: 'berserk',  // below 30 % HP — faster, double-tap, tighter spread
};

const enemy = {
  x:            14.5 * CONFIG.CELL,
  y:            14.5 * CONFIG.CELL,
  angle:        Math.PI + Math.PI / 4,   // facing north-west at start
  hp:           CONFIG.ENEMY.MAX_HP,
  state:        STATE.PATROL,

  shootCD:      60,
  pendingShots: [],    // queued double-tap bullets { framesLeft, angle }

  patrolAngle:  Math.PI,
  patrolTimer:  0,

  strafeDir:    1,
  strafeTimer:  0,
};

// ── Update ────────────────────────────────────────────────────────────────────

function updateEnemy() {
  if (enemy.hp <= 0 || game.state !== 'playing') return;

  const { SIGHT_RANGE, SHOOT_RANGE, SPEED_PATROL, SPEED_CHASE, SPEED_BERSERK,
          SHOOT_CD_MIN, SHOOT_CD_MAX, SPREAD, MAX_HP } = CONFIG.ENEMY;

  const d       = dist(player.x, player.y, enemy.x, enemy.y);
  const los     = hasLineOfSight(enemy.x, enemy.y, player.x, player.y);
  const toPlayer = angleTo(enemy.x, enemy.y, player.x, player.y);
  const berserk = enemy.hp < MAX_HP * 0.30;

  // ── State machine ──────────────────────────────────────────────────────────
  if (berserk) {
    enemy.state = STATE.BERSERK;
  } else if (los && d < SHOOT_RANGE) {
    enemy.state = STATE.SHOOT;
  } else if (los && d < SIGHT_RANGE) {
    enemy.state = STATE.CHASE;
  } else {
    enemy.state = STATE.PATROL;
  }

  // ── Choose movement speed ──────────────────────────────────────────────────
  const speed =
    enemy.state === STATE.BERSERK ? SPEED_BERSERK :
    enemy.state === STATE.CHASE   ? SPEED_CHASE   :
    enemy.state === STATE.SHOOT   ? SPEED_CHASE * 0.45 :
    SPEED_PATROL;

  // ── Rotation ───────────────────────────────────────────────────────────────
  let targetAngle;

  if (enemy.state === STATE.PATROL) {
    // Pick a new random direction every so often
    enemy.patrolTimer--;
    if (enemy.patrolTimer <= 0) {
      enemy.patrolAngle = Math.random() * Math.PI * 2;
      enemy.patrolTimer = 80 + Math.floor(Math.random() * 60);
    }
    targetAngle = enemy.patrolAngle;
  } else {
    targetAngle = toPlayer;
  }

  const rotSpeed = berserk ? 0.11 : 0.07;
  enemy.angle += normalizeAngle(targetAngle - enemy.angle) * rotSpeed;

  // ── Strafing (shoot / berserk states) ─────────────────────────────────────
  if (enemy.state === STATE.SHOOT || enemy.state === STATE.BERSERK) {
    enemy.strafeTimer--;
    if (enemy.strafeTimer <= 0) {
      enemy.strafeDir   = Math.random() < 0.5 ? 1 : -1;
      enemy.strafeTimer = 35 + Math.floor(Math.random() * 30);
    }
    const sAngle = toPlayer + Math.PI / 2 * enemy.strafeDir;
    const sx = enemy.x + Math.cos(sAngle) * speed * 1.3;
    const sy = enemy.y + Math.sin(sAngle) * speed * 1.3;
    if (!isWall(sx, enemy.y)) enemy.x = sx;
    if (!isWall(enemy.x, sy)) enemy.y = sy;
  }

  // ── Forward movement ───────────────────────────────────────────────────────
  const nx = enemy.x + Math.cos(enemy.angle) * speed;
  const ny = enemy.y + Math.sin(enemy.angle) * speed;
  if (!isWall(nx, enemy.y)) enemy.x = nx;
  if (!isWall(enemy.x, ny)) enemy.y = ny;

  // ── Fire primary shot ──────────────────────────────────────────────────────
  if (enemy.shootCD > 0) {
    enemy.shootCD--;
  } else if (los && d < SHOOT_RANGE) {
    const accuracy = berserk ? SPREAD * 0.4 : SPREAD;
    spawnBullet(enemy.x, enemy.y, toPlayer + randBetween(-accuracy, accuracy), false);

    // Berserk double-tap — queue a follow-up shot 10 frames later
    if (berserk) {
      enemy.pendingShots.push({
        framesLeft: 10,
        angle: toPlayer + randBetween(-accuracy * 1.5, accuracy * 1.5),
      });
    }

    const cd = berserk
      ? SHOOT_CD_MIN
      : Math.floor(randBetween(SHOOT_CD_MIN, SHOOT_CD_MAX));
    enemy.shootCD = cd;
  }

  // ── Fire pending (delayed) shots ───────────────────────────────────────────
  for (let i = enemy.pendingShots.length - 1; i >= 0; i--) {
    enemy.pendingShots[i].framesLeft--;
    if (enemy.pendingShots[i].framesLeft <= 0) {
      spawnBullet(enemy.x, enemy.y, enemy.pendingShots[i].angle, false);
      enemy.pendingShots.splice(i, 1);
    }
  }
}

// ── Reset ─────────────────────────────────────────────────────────────────────

function resetEnemy() {
  enemy.x            = 14.5 * CONFIG.CELL;
  enemy.y            = 14.5 * CONFIG.CELL;
  enemy.angle        = Math.PI + Math.PI / 4;
  enemy.hp           = CONFIG.ENEMY.MAX_HP;
  enemy.state        = STATE.PATROL;
  enemy.shootCD      = 60;
  enemy.pendingShots = [];
  enemy.patrolTimer  = 0;
  enemy.strafeDir    = 1;
  enemy.strafeTimer  = 0;
}

window.createInvadersGame = function createInvadersGame(host) {
  const { canvas, ctx } = host;
  const W = canvas.width;
  const H = canvas.height;

  let level = 1;
  let playerX = W / 2 - 20;
  let bullets = [];
  let aliens = [];
  let alienDir = 1;
  let score = 0;
  let over = false;
  let rafId = null;
  let frame = 0;
  const keys = {};

  function spawnWave(lvl) {
    level = lvl;
    aliens = [];
    bullets = [];
    alienDir = 1;
    const rows = Math.min(6, 3 + lvl);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < 9; c++) {
        aliens.push({ x: 70 + c * 54, y: 44 + r * 34, w: 28, h: 20, alive: true });
      }
    }
  }

  function shoot() {
    if (over || bullets.length >= 3) return;
    bullets.push({ x: playerX + 18, y: H - 46, vy: -8 });
  }

  function update() {
    if (over) return;
    frame++;
    if (keys.ArrowLeft) playerX -= 5;
    if (keys.ArrowRight) playerX += 5;
    playerX = Math.max(10, Math.min(W - 50, playerX));

    bullets.forEach((b) => (b.y += b.vy));
    bullets = bullets.filter((b) => b.y > 0);

    const stepRate = Math.max(6, 18 - (level - 1) * 2);
    if (frame % stepRate === 0) {
      let hitEdge = false;
      for (const a of aliens) {
        if (!a.alive) continue;
        a.x += alienDir * (12 + level);
        if (a.x <= 12 || a.x + a.w >= W - 12) hitEdge = true;
      }
      if (hitEdge) {
        alienDir *= -1;
        for (const a of aliens) {
          a.y += 18;
          if (a.alive && a.y + a.h >= H - 40) {
            over = true;
            host.showOverlay('GAME OVER', `Wave ${level} • Score: ${score}`);
          }
        }
      }
    }

    for (const b of bullets) {
      for (const a of aliens) {
        if (!a.alive) continue;
        if (b.x > a.x && b.x < a.x + a.w && b.y > a.y && b.y < a.y + a.h) {
          a.alive = false;
          b.y = -100;
          score += 25;
          host.setScore(score);
          break;
        }
      }
    }

    if (aliens.every((a) => !a.alive)) {
      spawnWave(level + 1);
    }
  }

  function render() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(playerX, H - 36, 40, 14);
    ctx.fillRect(playerX + 16, H - 44, 8, 8);

    for (const b of bullets) ctx.fillRect(b.x, b.y, 4, 12);

    for (const a of aliens) {
      if (!a.alive) continue;
      ctx.fillRect(a.x, a.y, a.w, a.h);
      ctx.fillStyle = '#000000';
      ctx.fillRect(a.x + 6, a.y + 6, 4, 4);
      ctx.fillRect(a.x + a.w - 10, a.y + 6, 4, 4);
      ctx.fillStyle = '#FFFFFF';
    }

    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`WAVE ${level}`, W - 12, 22);
  }

  function loop() { update(); render(); rafId = requestAnimationFrame(loop); }

  return {
    start() { spawnWave(1); rafId = requestAnimationFrame(loop); },
    destroy() { if (rafId) cancelAnimationFrame(rafId); },
    onKeyDown(key) { keys[key] = true; if (key === 'Space' || key === 'ArrowUp') shoot(); },
    onKeyUp(key) { keys[key] = false; }
  };
};

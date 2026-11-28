window.createBounceGame = function createBounceGame(host) {
  const { canvas, ctx } = host;
  const W = canvas.width;
  const H = canvas.height;

  let player = { x: W / 2 - 12, y: H - 80, vx: 0, vy: -9, w: 24, h: 24 };
  let platforms = [];
  let score = 0;
  let over = false;
  let rafId = null;
  const keys = {};

  for (let i = 0; i < 8; i++) {
    platforms.push({
      x: Math.random() * (W - 80),
      y: H - 40 - i * 62,
      w: 80,
      h: 10
    });
  }

  function update() {
    if (over) return;
    if (keys.ArrowLeft) player.vx = -5.5;
    else if (keys.ArrowRight) player.vx = 5.5;
    else player.vx *= 0.85;

    player.x += player.vx;
    if (player.x < -player.w) player.x = W;
    if (player.x > W) player.x = -player.w;

    player.vy += 0.32;
    player.y += player.vy;

    if (player.vy > 0) {
      for (const p of platforms) {
        if (
          player.x + player.w > p.x &&
          player.x < p.x + p.w &&
          player.y + player.h >= p.y &&
          player.y + player.h <= p.y + p.h + 8
        ) {
          player.vy = -9.5;
          break;
        }
      }
    }

    if (player.y < H / 2) {
      const diff = H / 2 - player.y;
      player.y = H / 2;
      score += Math.floor(diff);
      host.setScore(score);
      for (const p of platforms) {
        p.y += diff;
        if (p.y > H) {
          p.y = 0;
          p.x = Math.random() * (W - p.w);
        }
      }
    }

    if (player.y > H) {
      over = true;
      host.showOverlay('GAME OVER', `Final Score: ${score}`);
    }
  }

  function render() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#FFFFFF';
    for (const p of platforms) {
      ctx.fillRect(p.x, p.y, p.w, p.h);
    }
    ctx.fillRect(player.x, player.y, player.w, player.h);

    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`LVL ${1 + Math.floor(score / 600)}`, W - 12, 22);
  }

  function loop() {
    update();
    render();
    rafId = requestAnimationFrame(loop);
  }

  return {
    start() { rafId = requestAnimationFrame(loop); },
    destroy() { if (rafId) cancelAnimationFrame(rafId); },
    onKeyDown(key) { keys[key] = true; },
    onKeyUp(key) { keys[key] = false; }
  };
};

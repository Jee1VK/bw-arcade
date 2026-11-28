window.createFlappyGame = function createFlappyGame(host) {
  const { canvas, ctx } = host;
  const W = canvas.width;
  const H = canvas.height;

  let bird = { x: 140, y: H / 2, vy: 0, size: 20 };
  let pipes = [];
  let frame = 0;
  let score = 0;
  let over = false;
  let rafId = null;

  function flap() {
    if (!over) bird.vy = -6.8;
  }

  function update() {
    if (over) return;
    frame++;
    bird.vy += 0.35;
    bird.y += bird.vy;

    if (frame % Math.max(60, 95 - Math.floor(score / 50) * 6) === 0) {
      const gap = Math.max(95, 135 - Math.floor(score / 50) * 6);
      const topH = 60 + Math.random() * (H - gap - 120);
      pipes.push({ x: W, topH, gap, passed: false });
    }

    for (const p of pipes) {
      p.x -= 3.2;
      if (!p.passed && p.x + 48 < bird.x) {
        p.passed = true;
        score += 10;
        host.setScore(score);
      }

      const inX = bird.x + bird.size > p.x && bird.x < p.x + 48;
      const hitTop = bird.y < p.topH;
      const hitBottom = bird.y + bird.size > p.topH + p.gap;
      if (inX && (hitTop || hitBottom)) {
        over = true;
        host.showOverlay('GAME OVER', `Final Score: ${score}`);
      }
    }

    pipes = pipes.filter((p) => p.x + 48 > 0);

    if (bird.y < 0 || bird.y + bird.size > H) {
      over = true;
      host.showOverlay('GAME OVER', `Final Score: ${score}`);
    }
  }

  function render() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#FFFFFF';
    for (const p of pipes) {
      ctx.fillRect(p.x, 0, 48, p.topH);
      ctx.fillRect(p.x, p.topH + p.gap, 48, H - (p.topH + p.gap));
    }

    ctx.fillRect(bird.x, bird.y, bird.size, bird.size);

    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`LVL ${1 + Math.floor(score / 50)}`, W - 12, 22);
  }

  function loop() {
    update();
    render();
    rafId = requestAnimationFrame(loop);
  }

  return {
    start() { rafId = requestAnimationFrame(loop); },
    destroy() { if (rafId) cancelAnimationFrame(rafId); },
    onKeyDown(key) {
      if (key === 'Space' || key === 'ArrowUp') flap();
    }
  };
};

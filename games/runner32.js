window.createRunner32Game = function createRunner32Game(host) {
  const { canvas, ctx } = host;
  const W = canvas.width;
  const H = canvas.height;
  const GROUND = H - 70;

  let player = { x: 80, y: GROUND - 40, vy: 0, w: 28, h: 40, jumps: 0 };
  let obstacles = [];
  let frame = 0;
  let speed = 5.5;
  let score = 0;
  let over = false;
  let rafId = null;

  function jump() {
    if (over || player.jumps >= 2) return;
    player.vy = -10.5;
    player.jumps++;
  }

  function update() {
    if (over) return;
    frame++;
    speed = Math.min(11, 5.5 + frame * 0.0015);

    player.vy += 0.55;
    player.y += player.vy;
    if (player.y >= GROUND - player.h) {
      player.y = GROUND - player.h;
      player.vy = 0;
      player.jumps = 0;
    }

    if (frame % 75 === 0) {
      const h = 28 + Math.random() * 34;
      obstacles.push({ x: W, y: GROUND - h, w: 22, h });
    }

    for (const o of obstacles) {
      o.x -= speed;
      if (
        player.x < o.x + o.w &&
        player.x + player.w > o.x &&
        player.y < o.y + o.h &&
        player.y + player.h > o.y
      ) {
        over = true;
        host.showOverlay('GAME OVER', `Final Score: ${score}`);
      }
    }

    obstacles = obstacles.filter((o) => o.x + o.w > 0);
    if (frame % 6 === 0) {
      score += 5;
      host.setScore(score);
    }
  }

  function render() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    // Ground
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, GROUND);
    ctx.lineTo(W, GROUND);
    ctx.stroke();

    // Player
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(player.x, player.y, player.w, player.h);

    // Obstacles
    for (const o of obstacles) {
      ctx.fillRect(o.x, o.y, o.w, o.h);
    }

    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`LVL ${1 + Math.floor(score / 150)}`, W - 12, 22);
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
      if (key === 'Space' || key === 'ArrowUp') jump();
    }
  };
};

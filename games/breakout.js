window.createBreakoutGame = function createBreakoutGame(host) {
  const { canvas, ctx } = host;
  const W = canvas.width;
  const H = canvas.height;
  const PADDLE_W = 96;
  const PADDLE_H = 14;
  const ROWS = 5;
  const COLS = 10;
  const BRICK_W = (W - 40) / COLS;
  const BRICK_H = 22;

  let paddleX = W / 2 - PADDLE_W / 2;
  let ball = { x: W / 2, y: H - 60, vx: 4, vy: -4, r: 7 };
  let score = 0;
  let over = false;
  let rafId = null;
  const keys = {};

  const bricks = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      bricks.push({ x: 20 + c * BRICK_W, y: 40 + r * (BRICK_H + 6), alive: true });
    }
  }

  function update() {
    if (over) return;
    if (keys.ArrowLeft) paddleX -= 7;
    if (keys.ArrowRight) paddleX += 7;
    paddleX = Math.max(0, Math.min(W - PADDLE_W, paddleX));

    ball.x += ball.vx;
    ball.y += ball.vy;

    if (ball.x - ball.r < 0 || ball.x + ball.r > W) ball.vx *= -1;
    if (ball.y - ball.r < 0) ball.vy *= -1;

    if (
      ball.y + ball.r >= H - 30 &&
      ball.y + ball.r <= H - 30 + PADDLE_H &&
      ball.x >= paddleX &&
      ball.x <= paddleX + PADDLE_W
    ) {
      ball.vy = -Math.abs(ball.vy);
      const hit = (ball.x - (paddleX + PADDLE_W / 2)) / (PADDLE_W / 2);
      ball.vx = hit * 5.5;
    }

    for (const b of bricks) {
      if (!b.alive) continue;
      if (
        ball.x + ball.r > b.x &&
        ball.x - ball.r < b.x + BRICK_W - 4 &&
        ball.y + ball.r > b.y &&
        ball.y - ball.r < b.y + BRICK_H
      ) {
        b.alive = false;
        ball.vy *= -1;
        score += 20;
        host.setScore(score);
        break;
      }
    }

    if (bricks.every((b) => !b.alive)) {
      over = true;
      host.showOverlay('YOU WIN!', `All bricks cleared! Score: ${score}`);
    } else if (ball.y > H) {
      over = true;
      host.showOverlay('GAME OVER', `Final Score: ${score}`);
    }
  }

  function render() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#FFFFFF';
    for (const b of bricks) {
      if (b.alive) ctx.fillRect(b.x, b.y, BRICK_W - 4, BRICK_H);
    }

    ctx.fillRect(paddleX, H - 30, PADDLE_W, PADDLE_H);
    ctx.fillRect(ball.x - ball.r, ball.y - ball.r, ball.r * 2, ball.r * 2);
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

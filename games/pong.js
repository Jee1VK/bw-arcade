window.createPongGame = function createPongGame(host) {
  const { canvas, ctx } = host;
  const W = canvas.width;
  const H = canvas.height;
  const PADDLE_W = 12;
  const PADDLE_H = 80;

  let playerY = H / 2 - PADDLE_H / 2;
  let aiY = H / 2 - PADDLE_H / 2;
  let ball = { x: W / 2, y: H / 2, vx: 4.5, vy: 3.2, r: 7 };
  let score = 0;
  let aiScore = 0;
  let over = false;
  let rafId = null;
  const keys = {};

  function resetBall(dir) {
    ball.x = W / 2;
    ball.y = H / 2;
    ball.vx = dir * 4.5;
    ball.vy = (Math.random() > 0.5 ? 1 : -1) * (2.5 + Math.random() * 2);
  }

  function update() {
    if (over) return;
    if (keys.ArrowUp) playerY -= 6;
    if (keys.ArrowDown) playerY += 6;
    playerY = Math.max(0, Math.min(H - PADDLE_H, playerY));

    // Simple AI
    const aiCenter = aiY + PADDLE_H / 2;
    if (aiCenter < ball.y - 10) aiY += 4.2;
    else if (aiCenter > ball.y + 10) aiY -= 4.2;
    aiY = Math.max(0, Math.min(H - PADDLE_H, aiY));

    ball.x += ball.vx;
    ball.y += ball.vy;

    if (ball.y - ball.r < 0 || ball.y + ball.r > H) {
      ball.vy *= -1;
      ball.y = Math.max(ball.r, Math.min(H - ball.r, ball.y));
    }

    // Player paddle
    if (
      ball.x - ball.r <= 24 + PADDLE_W &&
      ball.x - ball.r >= 24 &&
      ball.y >= playerY &&
      ball.y <= playerY + PADDLE_H
    ) {
      ball.vx = Math.abs(ball.vx) * 1.04;
      const offset = (ball.y - (playerY + PADDLE_H / 2)) / (PADDLE_H / 2);
      ball.vy = offset * 5.5;
    }

    // AI paddle
    if (
      ball.x + ball.r >= W - 24 - PADDLE_W &&
      ball.x + ball.r <= W - 24 &&
      ball.y >= aiY &&
      ball.y <= aiY + PADDLE_H
    ) {
      ball.vx = -Math.abs(ball.vx) * 1.04;
    }

    if (ball.x < 0) {
      aiScore++;
      if (aiScore >= 5) {
        over = true;
        host.showOverlay('CPU WINS', `Final Score: ${score / 100} - ${aiScore}`);
        return;
      }
      resetBall(1);
    } else if (ball.x > W) {
      score += 100;
      host.setScore(score);
      if (score >= 500) {
        over = true;
        host.showOverlay('YOU WIN!', `Final Score: ${score / 100} - ${aiScore}`);
        return;
      }
      resetBall(-1);
    }
  }

  function render() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    // Center dashed line
    ctx.fillStyle = '#333333';
    for (let y = 0; y < H; y += 24) {
      ctx.fillRect(W / 2 - 2, y, 4, 12);
    }

    // Match score HUD on canvas
    ctx.fillStyle = '#666666';
    ctx.font = 'bold 36px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(score / 100), W / 2 - 60, 48);
    ctx.fillText(String(aiScore), W / 2 + 60, 48);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`ROUND ${1 + Math.floor((score / 100 + aiScore) / 2)}`, W - 12, 22);

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(24, playerY, PADDLE_W, PADDLE_H);
    ctx.fillRect(W - 24 - PADDLE_W, aiY, PADDLE_W, PADDLE_H);
    ctx.fillRect(ball.x - ball.r, ball.y - ball.r, ball.r * 2, ball.r * 2);
  }

  function loop() {
    update();
    render();
    rafId = requestAnimationFrame(loop);
  }

  return {
    start() {
      rafId = requestAnimationFrame(loop);
    },
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
    },
    onKeyDown(key) { keys[key] = true; },
    onKeyUp(key) { keys[key] = false; }
  };
};

window.createTunnel64Game = function createTunnel64Game(host) {
  const { canvas, ctx } = host;
  const W = canvas.width;
  const H = canvas.height;

  let shipX = 0; // -1 to 1
  let shipY = 0; // -1 to 1
  let blocks = [];
  let frame = 0;
  let score = 0;
  let over = false;
  let rafId = null;
  const keys = {};

  function update() {
    if (over) return;
    frame++;
    if (keys.ArrowLeft) shipX -= 0.045;
    if (keys.ArrowRight) shipX += 0.045;
    if (keys.ArrowUp) shipY -= 0.045;
    if (keys.ArrowDown) shipY += 0.045;
    shipX = Math.max(-0.85, Math.min(0.85, shipX));
    shipY = Math.max(-0.85, Math.min(0.85, shipY));

    if (frame % 22 === 0) {
      blocks.push({
        x: (Math.random() - 0.5) * 1.5,
        y: (Math.random() - 0.5) * 1.5,
        z: 10
      });
    }

    for (const b of blocks) {
      b.z -= 0.14 + Math.floor(score / 200) * 0.025;
      if (b.z <= 0.35 && b.z > 0.05) {
        if (Math.abs(b.x - shipX) < 0.28 && Math.abs(b.y - shipY) < 0.28) {
          over = true;
          host.showOverlay('CRASHED!', `64-Bit Tunnel Score: ${score}`);
        }
      }
    }

    blocks = blocks.filter((b) => b.z > 0.05);
    if (frame % 5 === 0) {
      score += 10;
      host.setScore(score);
    }
  }

  function render() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    // 3D wireframe tunnel rings
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 1;
    for (let z = 1; z <= 8; z++) {
      const scale = 1 / z;
      const rw = W * scale;
      const rh = H * scale;
      ctx.strokeRect(W / 2 - rw / 2, H / 2 - rh / 2, rw, rh);
    }

    // Incoming 3D blocks
    for (const b of blocks) {
      const scale = 1 / b.z;
      const sx = W / 2 + b.x * (W / 2) * scale;
      const sy = H / 2 + b.y * (H / 2) * scale;
      const size = 90 * scale;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.strokeRect(sx - size / 2, sy - size / 2, size, size);
    }

    // Player reticle
    const px = W / 2 + shipX * (W / 2 - 40);
    const py = H / 2 + shipY * (H / 2 - 40);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(px - 10, py - 10, 20, 20);

    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`LVL ${1 + Math.floor(score / 200)}`, W - 12, 22);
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

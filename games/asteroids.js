window.createAsteroidsGame = function createAsteroidsGame(host) {
  const { canvas, ctx } = host;
  const W = canvas.width;
  const H = canvas.height;

  let level = 1;
  let ship = { x: W / 2, y: H / 2, vx: 0, vy: 0, angle: -Math.PI / 2 };
  let bullets = [];
  let rocks = [];
  let score = 0;
  let over = false;
  let rafId = null;
  const keys = {};

  function spawnSector(lvl) {
    level = lvl;
    const count = 4 + lvl * 2;
    const spd = 2.5 + lvl * 0.4;
    rocks = Array.from({ length: count }, () => {
      let x, y;
      do {
        x = Math.random() * W;
        y = Math.random() * H;
      } while (Math.hypot(x - ship.x, y - ship.y) < 120);
      return { x, y, vx: (Math.random() - 0.5) * spd, vy: (Math.random() - 0.5) * spd, r: 26 };
    });
  }

  function wrap(obj) {
    if (obj.x < 0) obj.x += W;
    if (obj.x > W) obj.x -= W;
    if (obj.y < 0) obj.y += H;
    if (obj.y > H) obj.y -= H;
  }

  function shoot() {
    if (over || bullets.length >= 5) return;
    bullets.push({
      x: ship.x + Math.cos(ship.angle) * 14,
      y: ship.y + Math.sin(ship.angle) * 14,
      vx: Math.cos(ship.angle) * 8,
      vy: Math.sin(ship.angle) * 8,
      life: 55
    });
  }

  function update() {
    if (over) return;
    if (keys.ArrowLeft) ship.angle -= 0.08;
    if (keys.ArrowRight) ship.angle += 0.08;
    if (keys.ArrowUp) {
      ship.vx += Math.cos(ship.angle) * 0.18;
      ship.vy += Math.sin(ship.angle) * 0.18;
    }
    ship.vx *= 0.985;
    ship.vy *= 0.985;
    ship.x += ship.vx;
    ship.y += ship.vy;
    wrap(ship);

    bullets.forEach((b) => { b.x += b.vx; b.y += b.vy; b.life--; wrap(b); });
    bullets = bullets.filter((b) => b.life > 0);

    for (const r of rocks) {
      r.x += r.vx; r.y += r.vy; wrap(r);
      if (Math.hypot(r.x - ship.x, r.y - ship.y) < r.r + 10) {
        over = true;
        host.showOverlay('GAME OVER', `Sector ${level} • Score: ${score}`);
      }
    }

    const nextRocks = [];
    for (const r of rocks) {
      let hit = false;
      for (const b of bullets) {
        if (Math.hypot(r.x - b.x, r.y - b.y) < r.r) {
          hit = true; b.life = 0; score += 50; host.setScore(score);
          if (r.r > 14) {
            nextRocks.push(
              { x: r.x, y: r.y, vx: r.vx + 1.2, vy: r.vy - 1, r: r.r / 2 },
              { x: r.x, y: r.y, vx: r.vx - 1.2, vy: r.vy + 1, r: r.r / 2 }
            );
          }
          break;
        }
      }
      if (!hit) nextRocks.push(r);
    }
    rocks = nextRocks;

    if (rocks.length === 0) spawnSector(level + 1);
  }

  function render() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.angle);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, 0); ctx.lineTo(-10, -9); ctx.lineTo(-6, 0); ctx.lineTo(-10, 9);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#FFFFFF';
    for (const b of bullets) ctx.fillRect(b.x - 2, b.y - 2, 4, 4);

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    for (const r of rocks) {
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`SECTOR ${level}`, W - 12, 22);
  }

  function loop() { update(); render(); rafId = requestAnimationFrame(loop); }

  return {
    start() { spawnSector(1); rafId = requestAnimationFrame(loop); },
    destroy() { if (rafId) cancelAnimationFrame(rafId); },
    onKeyDown(key) { keys[key] = true; if (key === 'Space') shoot(); },
    onKeyUp(key) { keys[key] = false; }
  };
};

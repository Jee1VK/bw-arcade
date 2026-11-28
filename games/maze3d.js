window.createMaze3DGame = function createMaze3DGame(host) {
  const { canvas, ctx } = host;
  const W = canvas.width;
  const H = canvas.height;

  let level = 1;
  let score = 0;
  let map = [];
  let size = 7;
  let px = 1.5;
  let py = 1.5;
  let exitX = 5.5;
  let exitY = 5.5;
  let angle = 0;
  let flash = 0;
  let frame = 0;
  let rafId = null;
  const keys = {};

  function generateMaze(n) {
    const grid = Array.from({ length: n }, () => Array(n).fill(1));
    function carve(cx, cy) {
      grid[cy][cx] = 0;
      const dirs = [[0,-2],[2,0],[0,2],[-2,0]].sort(() => Math.random() - 0.5);
      for (const [dx, dy] of dirs) {
        const nx = cx + dx, ny = cy + dy;
        if (ny > 0 && ny < n - 1 && nx > 0 && nx < n - 1 && grid[ny][nx] === 1) {
          grid[cy + dy / 2][cx + dx / 2] = 0;
          carve(nx, ny);
        }
      }
    }
    carve(1, 1);
    grid[n - 2][n - 2] = 2; // Exit portal
    return grid;
  }

  function loadLevel(lvl) {
    level = lvl;
    size = Math.min(13, 7 + Math.floor((lvl - 1) / 2) * 2);
    map = generateMaze(size);
    px = 1.5;
    py = 1.5;
    exitX = size - 1.5;
    exitY = size - 1.5;
    // Face an open corridor immediately
    angle = map[1][2] === 0 ? 0 : Math.PI / 2;
    flash = 1.0;
  }

  function isWall(x, y) {
    const mx = Math.floor(x), my = Math.floor(y);
    if (my < 0 || my >= size || mx < 0 || mx >= size) return true;
    return map[my][mx] === 1;
  }

  function update() {
    frame++;
    if (flash > 0) flash = Math.max(0, flash - 0.06);

    const moveSpeed = 0.085;
    const rotSpeed = 0.065;

    if (keys.ArrowLeft) angle -= rotSpeed;
    if (keys.ArrowRight) angle += rotSpeed;

    let move = 0;
    if (keys.ArrowUp) move = 1;
    if (keys.ArrowDown) move = -0.8;

    if (move !== 0) {
      const dx = Math.cos(angle) * moveSpeed * move;
      const dy = Math.sin(angle) * moveSpeed * move;
      const pad = 0.22;
      if (!isWall(px + dx + Math.sign(dx) * pad, py)) px += dx;
      if (!isWall(px, py + dy + Math.sign(dy) * pad)) py += dy;
    }

    if (map[Math.floor(py)]?.[Math.floor(px)] === 2) {
      score += 250;
      host.setScore(score);
      loadLevel(level + 1);
    }
  }

  function render() {
    // Ceiling & floor gradient in crisp monochrome
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, W, H / 2);
    ctx.fillStyle = '#141414';
    ctx.fillRect(0, H / 2, W, H / 2);

    const fov = Math.PI / 2.6;
    const numRays = 200;
    const stripW = W / numRays;

    for (let i = 0; i < numRays; i++) {
      const rayAngle = angle - fov / 2 + (i / numRays) * fov;
      const cos = Math.cos(rayAngle);
      const sin = Math.sin(rayAngle);

      let dist = 0;
      let hit = 0;
      let hitX = 0;
      let hitY = 0;
      while (dist < 16) {
        dist += 0.03;
        hitX = px + cos * dist;
        hitY = py + sin * dist;
        const cell = map[Math.floor(hitY)]?.[Math.floor(hitX)] ?? 1;
        if (cell === 1 || cell === 2) {
          hit = cell;
          break;
        }
      }

      const corrected = dist * Math.cos(rayAngle - angle);
      const wallH = Math.min(H * 1.2, (H / Math.max(0.18, corrected)) * 0.92);
      const top = (H - wallH) / 2;

      if (hit === 2) {
        const pulse = 200 + Math.floor(Math.sin(frame * 0.15 + i * 0.1) * 55);
        ctx.fillStyle = `rgb(${pulse},${pulse},${pulse})`;
      } else {
        // Subtle architectural stripe texture + distance fog
        const tex = Math.floor((hitX + hitY) * 8) % 2 === 0 ? 1 : 0.86;
        const shade = Math.max(18, Math.min(245, Math.floor((250 - corrected * 26) * tex)));
        ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      }
      ctx.fillRect(i * stripW, top, stripW + 1, wallH);
    }

    // Top-center EXIT COMPASS for effortless flow
    const toExit = Math.atan2(exitY - py, exitX - px);
    let diff = toExit - angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const arrow = Math.abs(diff) < 0.35 ? '▲ EXIT AHEAD' : diff > 0 ? 'EXIT ▶' : '◀ EXIT';

    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(W / 2 - 74, 8, 148, 26);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1;
    ctx.strokeRect(W / 2 - 74, 8, 148, 26);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(arrow, W / 2, 21);

    // Compact Mini-map (top-left)
    const cs = 7;
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(8, 8, size * cs + 4, size * cs + 4);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (map[y][x] === 1) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(10 + x * cs, 10 + y * cs, cs - 1, cs - 1);
        } else if (map[y][x] === 2) {
          ctx.fillStyle = '#888888';
          ctx.fillRect(10 + x * cs, 10 + y * cs, cs - 1, cs - 1);
        }
      }
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(10 + px * cs - 2, 10 + py * cs - 2, 4, 4);

    // Level indicator (top-right)
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(`LVL ${level}`, W - 12, 24);

    // Warp transition flash
    if (flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${flash * 0.7})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  function loop() {
    update();
    render();
    rafId = requestAnimationFrame(loop);
  }

  return {
    start() {
      loadLevel(1);
      host.setScore(0);
      rafId = requestAnimationFrame(loop);
    },
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
    },
    onKeyDown(key) { keys[key] = true; },
    onKeyUp(key) { keys[key] = false; }
  };
};

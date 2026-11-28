window.createMaze3DGame = function createMaze3DGame(host) {
  const { canvas, ctx } = host;
  const W = canvas.width;
  const H = canvas.height;

  const LEVELS = [
    [
      [1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,1,0,0,0,0,0,0,1],
      [1,0,1,0,1,0,1,1,1,1,0,1],
      [1,0,1,0,0,0,0,0,0,1,0,1],
      [1,0,1,1,1,1,1,1,0,1,0,1],
      [1,0,0,0,0,0,0,1,0,0,0,1],
      [1,1,1,0,1,1,0,1,1,1,0,1],
      [1,0,0,0,1,0,0,0,0,1,0,1],
      [1,0,1,1,1,0,1,1,0,1,0,1],
      [1,0,0,0,0,0,1,2,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1,1]
    ],
    [
      [1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,1,0,0,0,2,1],
      [1,1,1,1,1,0,1,0,1,1,1,1],
      [1,0,0,0,1,0,0,0,1,0,0,1],
      [1,0,1,0,1,1,1,0,1,0,1,1],
      [1,0,1,0,0,0,1,0,0,0,0,1],
      [1,0,1,1,1,0,1,1,1,1,0,1],
      [1,0,0,0,1,0,0,0,0,1,0,1],
      [1,1,1,0,1,1,1,1,0,1,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1,1]
    ],
    [
      [1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,1,0,0,0,1,0,0,0,0,1],
      [1,0,1,0,1,0,1,0,1,1,0,1],
      [1,0,0,0,1,0,0,0,1,2,0,1],
      [1,1,1,0,1,1,1,1,1,1,0,1],
      [1,0,0,0,0,0,0,0,0,1,0,1],
      [1,0,1,1,1,1,1,1,0,1,0,1],
      [1,0,1,0,0,0,0,1,0,0,0,1],
      [1,0,1,0,1,1,0,1,1,1,0,1],
      [1,0,0,0,1,0,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1,1]
    ]
  ];

  let level = 0;
  let totalScore = 0;
  let px = 1.5, py = 1.5, angle = 0, steps = 0;
  let won = false;
  let rafId = null;
  const keys = {};

  function loadLevel(idx) {
    level = idx;
    px = 1.5; py = 1.5; angle = 0; steps = 0;
  }

  function isWall(x, y) {
    const MAP = LEVELS[level];
    const mx = Math.floor(x), my = Math.floor(y);
    if (my < 0 || my >= MAP.length || mx < 0 || mx >= MAP[0].length) return true;
    return MAP[my][mx] === 1;
  }

  function update() {
    if (won) return;
    const moveSpeed = 0.055;
    const rotSpeed = 0.045;
    let moved = false;

    if (keys.ArrowLeft) angle -= rotSpeed;
    if (keys.ArrowRight) angle += rotSpeed;

    let nx = px, ny = py;
    if (keys.ArrowUp) { nx += Math.cos(angle) * moveSpeed; ny += Math.sin(angle) * moveSpeed; moved = true; }
    if (keys.ArrowDown) { nx -= Math.cos(angle) * moveSpeed; ny -= Math.sin(angle) * moveSpeed; moved = true; }

    if (!isWall(nx, py)) px = nx;
    if (!isWall(px, ny)) py = ny;
    if (moved) steps += 1;

    if (LEVELS[level][Math.floor(py)][Math.floor(px)] === 2) {
      totalScore += Math.max(200, 1000 - Math.floor(steps / 4));
      host.setScore(totalScore);
      if (level + 1 < LEVELS.length) {
        loadLevel(level + 1);
      } else {
        won = true;
        host.showOverlay('ALL 3 MAZES CLEARED!', `Total Score: ${totalScore}`);
      }
    }
  }

  function render() {
    const MAP = LEVELS[level];
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H / 2);
    ctx.fillStyle = '#141414';
    ctx.fillRect(0, H / 2, W, H / 2);

    const fov = Math.PI / 3;
    const numRays = 160;
    const stripW = W / numRays;

    for (let i = 0; i < numRays; i++) {
      const rayAngle = angle - fov / 2 + (i / numRays) * fov;
      const cos = Math.cos(rayAngle), sin = Math.sin(rayAngle);
      let dist = 0, hit = 0;
      while (dist < 16) {
        dist += 0.04;
        const cell = MAP[Math.floor(py + sin * dist)]?.[Math.floor(px + cos * dist)] ?? 1;
        if (cell === 1 || cell === 2) { hit = cell; break; }
      }
      const corrected = dist * Math.cos(rayAngle - angle);
      const wallH = Math.min(H, (H / Math.max(0.2, corrected)) * 0.9);
      const shade = Math.max(25, Math.min(255, Math.floor(255 - corrected * 24)));
      ctx.fillStyle = hit === 2 ? '#FFFFFF' : `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(i * stripW, (H - wallH) / 2, stripW + 1, wallH);
    }

    const cellSize = 8;
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(8, 8, MAP[0].length * cellSize + 4, MAP.length * cellSize + 4);
    for (let y = 0; y < MAP.length; y++) {
      for (let x = 0; x < MAP[y].length; x++) {
        if (MAP[y][x] === 1) { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(10 + x * cellSize, 10 + y * cellSize, cellSize - 1, cellSize - 1); }
        else if (MAP[y][x] === 2) { ctx.fillStyle = '#888888'; ctx.fillRect(10 + x * cellSize, 10 + y * cellSize, cellSize - 1, cellSize - 1); }
      }
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(10 + px * cellSize - 2, 10 + py * cellSize - 2, 4, 4);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`LVL ${level + 1}/${LEVELS.length}`, W - 12, 24);
  }

  function loop() { update(); render(); rafId = requestAnimationFrame(loop); }

  return {
    start() { host.setScore(0); rafId = requestAnimationFrame(loop); },
    destroy() { if (rafId) cancelAnimationFrame(rafId); },
    onKeyDown(key) { keys[key] = true; },
    onKeyUp(key) { keys[key] = false; }
  };
};

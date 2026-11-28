window.createPacmanGame = function createPacmanGame(host) {
  const { canvas, ctx } = host;
  const TILE = 32;
  // 20x15 grid = 640x480
  // 1=wall, 0=dot, 2=empty, 3=power pellet
  const BASE_MAP = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,3,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,3,1],
    [1,0,1,1,0,1,1,1,0,1,1,0,1,1,1,0,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,0,1,1,1,1,1,1,0,1,0,1,1,0,1],
    [1,0,0,0,0,1,0,0,0,1,1,0,0,0,1,0,0,0,0,1],
    [1,1,1,1,0,1,1,1,2,1,1,2,1,1,1,0,1,1,1,1],
    [1,0,0,0,0,0,0,0,2,2,2,2,0,0,0,0,0,0,0,1],
    [1,1,1,1,0,1,0,1,1,2,2,1,1,0,1,0,1,1,1,1],
    [1,0,0,0,0,1,0,0,0,0,0,0,0,0,1,0,0,0,0,1],
    [1,0,1,1,0,1,0,1,1,1,1,1,1,0,1,0,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,1,1,0,1,1,0,1,1,1,0,1,1,0,1],
    [1,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ];

  let level = 1;
  let map = BASE_MAP.map((r) => [...r]);
  let pac = { x: 9, y: 11, dx: 0, dy: 0, nextDx: 0, nextDy: 0 };
  let ghosts = [
    { x: 9, y: 7, dx: 1, dy: 0 },
    { x: 10, y: 7, dx: -1, dy: 0 },
    { x: 8, y: 7, dx: 0, dy: -1 }
  ];
  let score = 0;
  let powerTimer = 0;
  let over = false;
  let timer = null;
  let mouthOpen = true;

  function nextLevel() {
    level++;
    map = BASE_MAP.map((r) => [...r]);
    pac = { x: 9, y: 11, dx: 0, dy: 0, nextDx: 0, nextDy: 0 };
    ghosts = [
      { x: 9, y: 7, dx: 1, dy: 0 },
      { x: 10, y: 7, dx: -1, dy: 0 },
      { x: 8, y: 7, dx: 0, dy: -1 }
    ];
    powerTimer = 0;
    if (timer) clearInterval(timer);
    timer = setInterval(step, Math.max(95, 160 - (level - 1) * 15));
  }

  function canMove(x, y) {
    return map[y]?.[x] !== 1;
  }

  function dotsLeft() {
    let count = 0;
    for (const row of map) {
      for (const c of row) {
        if (c === 0 || c === 3) count++;
      }
    }
    return count;
  }

  function step() {
    if (over) return;
    mouthOpen = !mouthOpen;

    if (canMove(pac.x + pac.nextDx, pac.y + pac.nextDy)) {
      pac.dx = pac.nextDx;
      pac.dy = pac.nextDy;
    }
    if (canMove(pac.x + pac.dx, pac.y + pac.dy)) {
      pac.x += pac.dx;
      pac.y += pac.dy;
    }

    const cell = map[pac.y][pac.x];
    if (cell === 0) {
      map[pac.y][pac.x] = 2;
      score += 10;
      host.setScore(score);
    } else if (cell === 3) {
      map[pac.y][pac.x] = 2;
      score += 50;
      powerTimer = 30;
      host.setScore(score);
    }

    if (powerTimer > 0) powerTimer--;

    function checkGhostCollision(g) {
      if (g.x === pac.x && g.y === pac.y) {
        if (powerTimer > 0) {
          score += 200;
          host.setScore(score);
          g.x = 9;
          g.y = 7;
        } else {
          over = true;
          host.showOverlay('GAME OVER', `Final Score: ${score}`);
        }
      }
    }

    for (const g of ghosts) {
      checkGhostCollision(g);
      if (over) break;

      const dirs = [
        { dx: 1, dy: 0 },
        { dx: -1, dy: 0 },
        { dx: 0, dy: 1 },
        { dx: 0, dy: -1 }
      ].filter((d) => canMove(g.x + d.dx, g.y + d.dy));

      const nonReverse = dirs.filter((d) => !(d.dx === -g.dx && d.dy === -g.dy));
      const choices = nonReverse.length ? nonReverse : dirs;
      const pick = choices[Math.floor(Math.random() * choices.length)];
      if (pick) {
        g.dx = pick.dx;
        g.dy = pick.dy;
        g.x += g.dx;
        g.y += g.dy;
      }

      checkGhostCollision(g);
      if (over) break;
    }

    if (!over && dotsLeft() === 0) {
      nextLevel();
    }

    render();
  }

  function render() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let y = 0; y < map.length; y++) {
      for (let x = 0; x < map[y].length; x++) {
        const c = map[y][x];
        if (c === 1) {
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2;
          ctx.strokeRect(x * TILE + 2, y * TILE + 2, TILE - 4, TILE - 4);
        } else if (c === 0) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(x * TILE + TILE / 2 - 2, y * TILE + TILE / 2 - 2, 4, 4);
        } else if (c === 3) {
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(x * TILE + TILE / 2, y * TILE + TILE / 2, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Pac-Man
    const cx = pac.x * TILE + TILE / 2;
    const cy = pac.y * TILE + TILE / 2;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    if (mouthOpen) {
      let start = 0.25 * Math.PI;
      if (pac.dx === -1) start = 1.25 * Math.PI;
      else if (pac.dy === 1) start = 0.75 * Math.PI;
      else if (pac.dy === -1) start = 1.75 * Math.PI;
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, TILE / 2 - 4, start, start + 1.5 * Math.PI);
      ctx.closePath();
    } else {
      ctx.arc(cx, cy, TILE / 2 - 4, 0, Math.PI * 2);
    }
    ctx.fill();

    // Ghosts
    for (const g of ghosts) {
      const gx = g.x * TILE + 4;
      const gy = g.y * TILE + 4;
      const s = TILE - 8;
      if (powerTimer > 0) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.strokeRect(gx, gy, s, s);
      } else {
        ctx.fillStyle = '#CCCCCC';
        ctx.fillRect(gx, gy, s, s);
        ctx.fillStyle = '#000000';
        ctx.fillRect(gx + 4, gy + 6, 4, 4);
        ctx.fillRect(gx + s - 8, gy + 6, 4, 4);
      }
    }
  }

  return {
    start() {
      render();
      timer = setInterval(step, 160);
    },
    destroy() {
      if (timer) clearInterval(timer);
    },
    onKeyDown(key) {
      if (key === 'ArrowUp') { pac.nextDx = 0; pac.nextDy = -1; }
      if (key === 'ArrowDown') { pac.nextDx = 0; pac.nextDy = 1; }
      if (key === 'ArrowLeft') { pac.nextDx = -1; pac.nextDy = 0; }
      if (key === 'ArrowRight') { pac.nextDx = 1; pac.nextDy = 0; }
    }
  };
};

window.create2048Game = function create2048Game(host) {
  const { canvas, ctx } = host;
  const SIZE = 4;
  const TILE = 96;
  const GAP = 12;
  const BOARD_W = SIZE * TILE + (SIZE + 1) * GAP;
  const OFFSET_X = (canvas.width - BOARD_W) / 2;
  const OFFSET_Y = (canvas.height - BOARD_W) / 2;

  let grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
  let score = 0;

  function addTile() {
    const empty = [];
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (grid[r][c] === 0) empty.push({ r, c });
      }
    }
    if (!empty.length) return;
    const pick = empty[Math.floor(Math.random() * empty.length)];
    grid[pick.r][pick.c] = Math.random() < 0.9 ? 2 : 4;
  }

  function slideRow(row) {
    const filtered = row.filter((v) => v !== 0);
    for (let i = 0; i < filtered.length - 1; i++) {
      if (filtered[i] === filtered[i + 1]) {
        filtered[i] *= 2;
        score += filtered[i];
        filtered.splice(i + 1, 1);
      }
    }
    while (filtered.length < SIZE) filtered.push(0);
    return filtered;
  }

  function move(dir) {
    const prev = JSON.stringify(grid);
    if (dir === 'ArrowLeft') {
      grid = grid.map((r) => slideRow(r));
    } else if (dir === 'ArrowRight') {
      grid = grid.map((r) => slideRow([...r].reverse()).reverse());
    } else if (dir === 'ArrowUp') {
      for (let c = 0; c < SIZE; c++) {
        const col = slideRow([grid[0][c], grid[1][c], grid[2][c], grid[3][c]]);
        for (let r = 0; r < SIZE; r++) grid[r][c] = col[r];
      }
    } else if (dir === 'ArrowDown') {
      for (let c = 0; c < SIZE; c++) {
        const col = slideRow([grid[3][c], grid[2][c], grid[1][c], grid[0][c]]).reverse();
        for (let r = 0; r < SIZE; r++) grid[r][c] = col[r];
      }
    }

    if (JSON.stringify(grid) !== prev) {
      host.setScore(score);
      addTile();
      render();
      if (!canMove()) {
        host.showOverlay('GAME OVER', `Final Score: ${score}`);
      }
    }
  }

  function canMove() {
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (grid[r][c] === 0) return true;
        if (r < SIZE - 1 && grid[r][c] === grid[r + 1][c]) return true;
        if (c < SIZE - 1 && grid[r][c] === grid[r][c + 1]) return true;
      }
    }
    return false;
  }

  function render() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.strokeRect(OFFSET_X, OFFSET_Y, BOARD_W, BOARD_W);

    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const val = grid[r][c];
        const x = OFFSET_X + GAP + c * (TILE + GAP);
        const y = OFFSET_Y + GAP + r * (TILE + GAP);

        if (val === 0) {
          ctx.fillStyle = '#141414';
          ctx.fillRect(x, y, TILE, TILE);
        } else {
          ctx.fillStyle = val >= 64 ? '#FFFFFF' : '#222222';
          ctx.fillRect(x, y, TILE, TILE);
          ctx.strokeStyle = '#FFFFFF';
          ctx.strokeRect(x, y, TILE, TILE);

          ctx.fillStyle = val >= 64 ? '#000000' : '#FFFFFF';
          ctx.font = 'bold 28px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(val), x + TILE / 2, y + TILE / 2);
        }
      }
    }

    const maxTile = Math.max(...grid.flat());
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`TIER ${maxTile}`, canvas.width - 12, 22);
  }

  return {
    start() {
      addTile();
      addTile();
      render();
    },
    destroy() {},
    onKeyDown(key) {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)) {
        move(key);
      }
    }
  };
};

window.createMinesweeperGame = function createMinesweeperGame(host) {
  const { canvas, ctx } = host;
  const ROWS = 10;
  const COLS = 10;
  const MINES = 12;
  const TILE = 40;
  const OFFSET_X = (canvas.width - COLS * TILE) / 2;
  const OFFSET_Y = (canvas.height - ROWS * TILE) / 2;

  let grid = [];
  let cursor = { r: 0, c: 0 };
  let over = false;
  let revealedCount = 0;

  function init() {
    grid = Array.from({ length: ROWS }, () =>
      Array.from({ length: COLS }, () => ({ mine: false, rev: false, flag: false, adj: 0 }))
    );
    let placed = 0;
    while (placed < MINES) {
      const r = Math.floor(Math.random() * ROWS);
      const c = Math.floor(Math.random() * COLS);
      if (!grid[r][c].mine) {
        grid[r][c].mine = true;
        placed++;
      }
    }
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (grid[r][c].mine) continue;
        let count = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (grid[r + dr]?.[c + dc]?.mine) count++;
          }
        }
        grid[r][c].adj = count;
      }
    }
  }

  function reveal(r, c) {
    const cell = grid[r]?.[c];
    if (!cell || cell.rev || cell.flag || over) return;
    cell.rev = true;
    revealedCount++;
    host.setScore(revealedCount * 10);

    if (cell.mine) {
      over = true;
      host.showOverlay('BOOM!', 'You hit a mine!');
      render();
      return;
    }

    if (cell.adj === 0) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          reveal(r + dr, c + dc);
        }
      }
    }

    if (revealedCount === ROWS * COLS - MINES) {
      over = true;
      host.showOverlay('CLEARED!', `All mines avoided! Score: ${revealedCount * 10}`);
    }
  }

  function render() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = grid[r][c];
        const x = OFFSET_X + c * TILE;
        const y = OFFSET_Y + r * TILE;

        if (cell.rev) {
          ctx.fillStyle = cell.mine ? '#FFFFFF' : '#141414';
          ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
          if (cell.mine) {
            ctx.fillStyle = '#000000';
            ctx.font = 'bold 20px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('*', x + TILE / 2, y + TILE / 2);
          } else if (cell.adj > 0) {
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 18px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(cell.adj), x + TILE / 2, y + TILE / 2);
          }
        } else {
          ctx.fillStyle = '#2A2A2A';
          ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
          if (cell.flag) {
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 16px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('F', x + TILE / 2, y + TILE / 2);
          }
        }

        if (r === cursor.r && c === cursor.c) {
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 2, y + 2, TILE - 4, TILE - 4);
        }
      }
    }
  }

  return {
    start() {
      init();
      render();
    },
    destroy() {},
    onKeyDown(key) {
      if (over) return;
      if (key === 'ArrowUp') cursor.r = Math.max(0, cursor.r - 1);
      if (key === 'ArrowDown') cursor.r = Math.min(ROWS - 1, cursor.r + 1);
      if (key === 'ArrowLeft') cursor.c = Math.max(0, cursor.c - 1);
      if (key === 'ArrowRight') cursor.c = Math.min(COLS - 1, cursor.c + 1);
      if (key === 'Space') reveal(cursor.r, cursor.c);
      render();
    }
  };
};

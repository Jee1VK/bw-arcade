window.createTetrisGame = function createTetrisGame(host) {
  const { canvas, ctx } = host;
  const COLS = 10;
  const ROWS = 20;
  const BLOCK = 24;
  const OFFSET_X = (canvas.width - COLS * BLOCK) / 2;

  const SHAPES = [
    [[1, 1, 1, 1]],
    [[1, 1], [1, 1]],
    [[0, 1, 0], [1, 1, 1]],
    [[1, 0, 0], [1, 1, 1]],
    [[0, 0, 1], [1, 1, 1]],
    [[0, 1, 1], [1, 1, 0]],
    [[1, 1, 0], [0, 1, 1]]
  ];

  const board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  let piece = null;
  let score = 0;
  let level = 1;
  let over = false;
  let timer = null;

  function spawn() {
    const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)].map((r) => [...r]);
    piece = {
      shape,
      x: Math.floor(COLS / 2) - Math.ceil(shape[0].length / 2),
      y: 0
    };
    if (collides(piece.x, piece.y, piece.shape)) {
      over = true;
      host.showOverlay('GAME OVER', `Final Score: ${score}`);
    }
  }

  function collides(nx, ny, shape) {
    for (let y = 0; y < shape.length; y++) {
      for (let x = 0; x < shape[y].length; x++) {
        if (!shape[y][x]) continue;
        const bx = nx + x;
        const by = ny + y;
        if (bx < 0 || bx >= COLS || by >= ROWS) return true;
        if (by >= 0 && board[by][bx]) return true;
      }
    }
    return false;
  }

  function merge() {
    piece.shape.forEach((row, y) => {
      row.forEach((val, x) => {
        if (val && piece.y + y >= 0) {
          board[piece.y + y][piece.x + x] = 1;
        }
      });
    });
  }

  function clearLines() {
    let lines = 0;
    for (let y = ROWS - 1; y >= 0; y--) {
      if (board[y].every((v) => v === 1)) {
        board.splice(y, 1);
        board.unshift(Array(COLS).fill(0));
        lines++;
        y++;
      }
    }
    if (lines > 0) {
      score += lines * 100;
      host.setScore(score);
      const nextLvl = 1 + Math.floor(score / 400);
      if (nextLvl > level) {
        level = nextLvl;
        if (timer) clearInterval(timer);
        timer = setInterval(drop, Math.max(120, 450 - (level - 1) * 45));
      }
    }
  }

  function rotate(shape) {
    return shape[0].map((_, i) => shape.map((row) => row[i]).reverse());
  }

  function drop() {
    if (over) return;
    if (!collides(piece.x, piece.y + 1, piece.shape)) {
      piece.y++;
    } else {
      merge();
      clearLines();
      spawn();
    }
    render();
  }

  function render() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Board border
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.strokeRect(OFFSET_X - 2, 0, COLS * BLOCK + 4, ROWS * BLOCK);

    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (board[y][x]) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(OFFSET_X + x * BLOCK + 1, y * BLOCK + 1, BLOCK - 2, BLOCK - 2);
        }
      }
    }

    if (piece) {
      ctx.fillStyle = '#FFFFFF';
      piece.shape.forEach((row, y) => {
        row.forEach((val, x) => {
          if (val) {
            ctx.fillRect(
              OFFSET_X + (piece.x + x) * BLOCK + 1,
              (piece.y + y) * BLOCK + 1,
              BLOCK - 2,
              BLOCK - 2
            );
          }
        });
      });
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`LVL ${level}`, canvas.width - 12, 22);
  }

  return {
    start() {
      spawn();
      render();
      timer = setInterval(drop, 450);
    },
    destroy() {
      if (timer) clearInterval(timer);
    },
    onKeyDown(key) {
      if (over || !piece) return;
      if (key === 'ArrowLeft' && !collides(piece.x - 1, piece.y, piece.shape)) piece.x--;
      if (key === 'ArrowRight' && !collides(piece.x + 1, piece.y, piece.shape)) piece.x++;
      if (key === 'ArrowDown') drop();
      if (key === 'ArrowUp') {
        const next = rotate(piece.shape);
        if (!collides(piece.x, piece.y, next)) {
          piece.shape = next;
        } else if (!collides(piece.x - 1, piece.y, next)) {
          piece.x--;
          piece.shape = next;
        } else if (!collides(piece.x + 1, piece.y, next)) {
          piece.x++;
          piece.shape = next;
        }
      }
      if (key === 'Space') {
        while (!collides(piece.x, piece.y + 1, piece.shape)) piece.y++;
        drop();
      }
      render();
    }
  };
};

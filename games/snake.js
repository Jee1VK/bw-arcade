window.createSnakeGame = function createSnakeGame(host) {
  const { canvas, ctx } = host;
  const GRID = 20;
  const COLS = canvas.width / GRID;
  const ROWS = canvas.height / GRID;

  let snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
  let dir = { x: 1, y: 0 };
  let nextDir = { x: 1, y: 0 };
  let food = spawnFood();
  let score = 0;
  let over = false;
  let timer = null;

  function spawnFood() {
    let pos;
    let tries = 0;
    do {
      pos = {
        x: Math.floor(Math.random() * COLS),
        y: Math.floor(Math.random() * ROWS)
      };
      tries++;
    } while (tries < 200 && snake.some((s) => s.x === pos.x && s.y === pos.y));
    return pos;
  }

  function step() {
    if (over) return;
    dir = nextDir;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    if (
      head.x < 0 ||
      head.x >= COLS ||
      head.y < 0 ||
      head.y >= ROWS ||
      snake.some((s) => s.x === head.x && s.y === head.y)
    ) {
      over = true;
      host.showOverlay('GAME OVER', `Final Score: ${score}`);
      return;
    }

    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += 10;
      host.setScore(score);
      food = spawnFood();
    } else {
      snake.pop();
    }
    render();
  }

  function render() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Food
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.strokeRect(food.x * GRID + 3, food.y * GRID + 3, GRID - 6, GRID - 6);

    // Snake
    snake.forEach((seg, idx) => {
      ctx.fillStyle = idx === 0 ? '#FFFFFF' : '#CCCCCC';
      ctx.fillRect(seg.x * GRID + 1, seg.y * GRID + 1, GRID - 2, GRID - 2);
    });
  }

  return {
    start() {
      render();
      timer = setInterval(step, 110);
    },
    destroy() {
      if (timer) clearInterval(timer);
    },
    onKeyDown(key) {
      if (key === 'ArrowUp' && dir.y !== 1) nextDir = { x: 0, y: -1 };
      if (key === 'ArrowDown' && dir.y !== -1) nextDir = { x: 0, y: 1 };
      if (key === 'ArrowLeft' && dir.x !== 1) nextDir = { x: -1, y: 0 };
      if (key === 'ArrowRight' && dir.x !== -1) nextDir = { x: 1, y: 0 };
    }
  };
};

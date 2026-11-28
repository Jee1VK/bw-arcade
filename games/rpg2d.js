window.createRpg2DGame = function createRpg2DGame(host) {
  const { canvas, ctx } = host;
  const TILE = 40;

  const FLOORS = [
    [
      '################',
      '#..#.......#..X#',
      '#..#..###..#.D##',
      '#.....#....#...#',
      '###.###.####.#.#',
      '#K..#...#....#.#',
      '#...#.E.#.##...#',
      '#####...#..#...#',
      '#.......##.###.#',
      '#.#####........#',
      '#.....#...E....#',
      '################'
    ],
    [
      '################',
      '#....#....#K..E#',
      '####.#.##.#.##.#',
      '#K...#..#.#....#',
      '#.#####.#.####.#',
      '#...E...#....#.#',
      '###.###.####.#.#',
      '#...#......#D#.#',
      '#.###.####.#.#.#',
      '#.....#..E.#D#X#',
      '#.#####....#...#',
      '################'
    ],
    [
      '################',
      '#..E.#K...#...X#',
      '#.##.#.##.#.##D#',
      '#....#..#...#..#',
      '####.##.###.##.#',
      '#K...#..E.#....#',
      '#.####.##.#.####',
      '#....#....#E...#',
      '##.#.######.##.#',
      '#..#....E...#D.#',
      '#..####...K.#..#',
      '################'
    ]
  ];

  let floor = 0;
  let map = [];
  let player = { x: 1, y: 1, keys: 0 };
  let score = 0;
  let over = false;

  function loadFloor(idx) {
    floor = idx;
    map = FLOORS[floor].map((r) => r.split(''));
    player = { x: 1, y: 1, keys: 0 };
  }

  function move(dx, dy) {
    if (over) return;
    const nx = player.x + dx, ny = player.y + dy;
    const cell = map[ny]?.[nx];
    if (!cell || cell === '#') return;

    if (cell === 'D') {
      if (player.keys > 0) { player.keys--; map[ny][nx] = '.'; score += 50; host.setScore(score); }
      else return;
    } else if (cell === 'K') {
      player.keys++; map[ny][nx] = '.'; score += 100; host.setScore(score);
    } else if (cell === 'E') {
      map[ny][nx] = '.'; score += 150; host.setScore(score);
    } else if (cell === 'X') {
      score += 300;
      host.setScore(score);
      if (floor + 1 < FLOORS.length) {
        loadFloor(floor + 1);
        render();
        return;
      } else {
        over = true;
        host.showOverlay('ALL 3 FLOORS CLEARED!', `Final Score: ${score}`);
      }
    }
    player.x = nx; player.y = ny;
    render();
  }

  function render() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let y = 0; y < map.length; y++) {
      for (let x = 0; x < map[y].length; x++) {
        const c = map[y][x], px = x * TILE, py = y * TILE;
        if (c === '#') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
        } else if (c === 'K' || c === 'D' || c === 'E' || c === 'X') {
          ctx.strokeStyle = '#FFFFFF';
          ctx.strokeRect(px + 4, py + 4, TILE - 8, TILE - 8);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(c, px + TILE / 2, py + TILE / 2);
        }
      }
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(player.x * TILE + 8, player.y * TILE + 8, TILE - 16, TILE - 16);

    ctx.fillStyle = '#000000';
    ctx.fillRect(canvas.width - 150, 4, 142, 24);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`LVL ${floor + 1}/${FLOORS.length} • KEYS:${player.keys}`, canvas.width - 12, 16);
  }

  return {
    start() { loadFloor(0); render(); },
    destroy() {},
    onKeyDown(key) {
      if (key === 'ArrowUp') move(0, -1);
      if (key === 'ArrowDown') move(0, 1);
      if (key === 'ArrowLeft') move(-1, 0);
      if (key === 'ArrowRight') move(1, 0);
    }
  };
};

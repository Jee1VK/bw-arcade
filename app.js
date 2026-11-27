(() => {
  const menuView = document.getElementById('menu-view');
  const gameView = document.getElementById('game-view');
  const btnHome = document.getElementById('btn-home');
  const btnRestart = document.getElementById('btn-restart');
  const btnOverlayAction = document.getElementById('btn-overlay-action');
  const gameTitleEl = document.getElementById('game-title');
  const gameHintEl = document.getElementById('game-hint');
  const hudScoreEl = document.getElementById('hud-score');
  const hudBestEl = document.getElementById('hud-best');
  const overlayEl = document.getElementById('overlay');
  const overlayTitleEl = document.getElementById('overlay-title');
  const overlayMsgEl = document.getElementById('overlay-msg');
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const GAMES = {
    maze3d: { title: '3D MAZE', hint: 'W/A/S/D, Arrows, or D-Pad', factory: window.createMaze3DGame },
    pacman: { title: 'PAC-MAN', hint: 'Arrows, Swipe, or D-Pad', factory: window.createPacmanGame },
    tetris: { title: 'TETRIS', hint: 'Left/Right move • Up rotate • Space drop', factory: window.createTetrisGame },
    snake: { title: 'SNAKE', hint: 'Arrows, Swipe, or D-Pad', factory: window.createSnakeGame },
    pong: { title: 'PONG', hint: 'Up/Down or D-Pad to move paddle', factory: window.createPongGame },
    breakout: { title: 'BREAKOUT', hint: 'Left/Right or D-Pad to move paddle', factory: window.createBreakoutGame },
    game2048: { title: '2048', hint: 'Swipe or use Arrows/D-Pad to merge', factory: window.create2048Game },
    flappy: { title: 'FLAPPY', hint: 'Tap screen, Space, or ACTION to flap', factory: window.createFlappyGame },
    invaders: { title: 'SPACE INVADERS (8-BIT)', hint: 'Left/Right move • Space/ACTION fire', factory: window.createInvadersGame },
    asteroids: { title: 'ASTEROIDS (16-BIT)', hint: 'Left/Right rotate • Up thrust • Space fire', factory: window.createAsteroidsGame },
    runner32: { title: '32-BIT RUNNER', hint: 'Tap screen, Space, or Up to jump (2x)', factory: window.createRunner32Game },
    tunnel64: { title: '64-BIT TUNNEL', hint: 'Arrows or D-Pad to dodge 3D blocks', factory: window.createTunnel64Game },
    minesweeper: { title: 'MINESWEEPER', hint: 'Arrows move cursor • Space/ACTION reveal', factory: window.createMinesweeperGame },
    bounce: { title: 'BOUNCE IT', hint: 'Left/Right or D-Pad to steer', factory: window.createBounceGame },
    rpg2d: { title: '2D TILE RPG', hint: 'Arrows or D-Pad to explore dungeon', factory: window.createRpg2DGame }
  };

  let activeGame = null;
  let activeKey = null;

  function getBest(key) {
    return Number(localStorage.getItem(`bw_arcade_best_${key}`) || 0);
  }

  function setBest(key, score) {
    const prev = getBest(key);
    if (score > prev) {
      localStorage.setItem(`bw_arcade_best_${key}`, String(score));
      hudBestEl.textContent = String(score);
    }
  }

  const host = {
    canvas,
    ctx,
    setScore(score) {
      hudScoreEl.textContent = String(score);
      if (activeKey) setBest(activeKey, score);
    },
    showOverlay(title, msg, btnLabel = 'PLAY AGAIN') {
      overlayTitleEl.textContent = title;
      overlayMsgEl.textContent = msg;
      btnOverlayAction.textContent = btnLabel;
      overlayEl.classList.remove('hidden');
    },
    hideOverlay() {
      overlayEl.classList.add('hidden');
    }
  };

  function startGame(key) {
    if (activeGame && activeGame.destroy) {
      activeGame.destroy();
    }
    activeKey = key;
    const meta = GAMES[key];
    gameTitleEl.textContent = meta.title;
    gameHintEl.textContent = meta.hint;
    hudScoreEl.textContent = '0';
    hudBestEl.textContent = String(getBest(key));
    host.hideOverlay();

    menuView.classList.add('hidden');
    gameView.classList.remove('hidden');
    btnHome.classList.remove('hidden');

    activeGame = meta.factory(host);
    activeGame.start();
  }

  function showMenu() {
    if (activeGame && activeGame.destroy) {
      activeGame.destroy();
      activeGame = null;
    }
    activeKey = null;
    gameView.classList.add('hidden');
    btnHome.classList.add('hidden');
    menuView.classList.remove('hidden');
    refreshCardBests();
  }

  const CATEGORIES = {
    maze3d: 'puzzle',
    pacman: 'classic',
    tetris: 'puzzle',
    snake: 'classic',
    pong: 'classic',
    breakout: 'classic',
    game2048: 'puzzle',
    flappy: 'classic',
    invaders: 'era',
    asteroids: 'era',
    runner32: 'era',
    tunnel64: 'era',
    minesweeper: 'puzzle',
    bounce: 'classic',
    rpg2d: 'puzzle'
  };

  function refreshCardBests() {
    document.querySelectorAll('.game-card').forEach((card) => {
      const key = card.dataset.game;
      const best = getBest(key);
      let badge = card.querySelector('.card-best');
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'card-best';
        const top = document.createElement('div');
        top.className = 'card-top';
        const num = card.querySelector('.card-badge');
        num.parentNode.insertBefore(top, num);
        top.appendChild(num);
        top.appendChild(badge);
      }
      badge.textContent = best > 0 ? `BEST ${best}` : '';
    });
  }

  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      document.querySelectorAll('.game-card').forEach((card) => {
        const cat = CATEGORIES[card.dataset.game];
        card.classList.toggle('hidden', filter !== 'all' && cat !== filter);
      });
    });
  });

  refreshCardBests();

  document.querySelectorAll('.play-btn').forEach((btn) => {
    btn.addEventListener('click', () => startGame(btn.dataset.game));
  });

  btnHome.addEventListener('click', showMenu);
  btnRestart.addEventListener('click', () => {
    if (activeKey) startGame(activeKey);
  });
  btnOverlayAction.addEventListener('click', () => {
    if (activeKey) startGame(activeKey);
  });

  function normalizeKey(raw) {
    const map = { w: 'ArrowUp', s: 'ArrowDown', a: 'ArrowLeft', d: 'ArrowRight', ' ': 'Space' };
    return map[raw.toLowerCase()] || raw;
  }

  window.addEventListener('keydown', (e) => {
    if (!activeGame) return;
    if (e.key === 'Escape') {
      showMenu();
      return;
    }
    const key = normalizeKey(e.key);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(key)) {
      e.preventDefault();
      if (activeGame.onKeyDown) activeGame.onKeyDown(key);
    }
  });

  window.addEventListener('keyup', (e) => {
    if (!activeGame || !activeGame.onKeyUp) return;
    const key = normalizeKey(e.key);
    activeGame.onKeyUp(key);
  });

  document.querySelectorAll('.dpad-btn, .action-btn').forEach((btn) => {
    const key = btn.dataset.key;
    const down = (e) => {
      e.preventDefault();
      if (activeGame && activeGame.onKeyDown) activeGame.onKeyDown(key);
    };
    const up = (e) => {
      e.preventDefault();
      if (activeGame && activeGame.onKeyUp) activeGame.onKeyUp(key);
    };
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointerleave', up);
    btn.addEventListener('pointercancel', up);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  });

  // Phone touch swipe & tap support on the canvas
  let touchStartX = 0;
  let touchStartY = 0;
  canvas.addEventListener('touchstart', (e) => {
    if (!activeGame) return;
    const t = e.touches[0];
    touchStartX = t.clientX;
    touchStartY = t.clientY;
  }, { passive: true });

  canvas.addEventListener('touchend', (e) => {
    if (!activeGame) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartX;
    const dy = t.clientY - touchStartY;
    if (Math.abs(dx) < 20 && Math.abs(dy) < 20) {
      if (activeGame.onKeyDown) activeGame.onKeyDown('Space');
      return;
    }
    const key = Math.abs(dx) > Math.abs(dy)
      ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft')
      : (dy > 0 ? 'ArrowDown' : 'ArrowUp');
    if (activeGame.onKeyDown) activeGame.onKeyDown(key);
    if (activeGame.onKeyUp) setTimeout(() => activeGame.onKeyUp(key), 120);
  }, { passive: true });
})();

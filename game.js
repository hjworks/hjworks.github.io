(() => {
  const canvas = document.querySelector('#snake-canvas');
  if (!canvas) return;

  const context = canvas.getContext('2d');
  const levelSelect = document.querySelector('#game-level');
  const startButton = document.querySelector('#game-start');
  const pauseButton = document.querySelector('#game-pause');
  const restartButton = document.querySelector('#game-restart');
  const status = document.querySelector('#game-status');
  const scoreElement = document.querySelector('#game-score');
  const bestElement = document.querySelector('#game-best');
  const foodElement = document.querySelector('#game-food');
  const scoreList = document.querySelector('#high-score-list');
  const scoreEntry = document.querySelector('#score-entry');
  const scoreName = document.querySelector('#score-name');
  const storageKey = 'hjworks-snake-scores-v1';
  const boardSize = 600;
  const cellSize = 20;
  const cells = boardSize / cellSize;
  const guaranteedSafeTicks = 5;
  const speeds = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 };
  const directions = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };
  const opposite = { up: 'down', down: 'up', left: 'right', right: 'left' };

  let snake = [];
  let food = null;
  let direction = 'right';
  let queuedDirection = 'right';
  let timerId = null;
  let running = false;
  let paused = false;
  let gameOver = false;
  let foodCount = 0;
  let startedAt = 0;
  let elapsedBeforePause = 0;
  let swipeStart = null;
  let pendingScore = 0;

  function readScores() {
    try {
      const scores = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (!Array.isArray(scores)) return [];
      return scores.map((entry) => {
        if (Number.isFinite(entry)) return { name: 'Player', score: Math.min(999999, Math.max(0, Math.floor(entry))) };
        if (!entry || !Number.isFinite(entry.score)) return null;
        return { name: String(entry.name || 'Player').slice(0, 6) || 'Player', score: Math.min(999999, Math.max(0, Math.floor(entry.score))) };
      }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 10);
    } catch {
      return [];
    }
  }

  function writeScore(name, score) {
    const scores = [...readScores(), { name: name.slice(0, 6), score: Math.min(999999, score) }].sort((a, b) => b.score - a.score).slice(0, 10);
    try { localStorage.setItem(storageKey, JSON.stringify(scores)); } catch { /* local storage may be unavailable */ }
    renderScores(scores);
  }

  function renderScores(scores = readScores()) {
    const best = scores[0]?.score || 0;
    bestElement.textContent = best.toLocaleString();
    scoreList.replaceChildren();
    if (!scores.length) {
      const empty = document.createElement('li');
      empty.textContent = 'No scores yet';
      scoreList.append(empty);
      return;
    }
    scores.forEach((score) => {
      const item = document.createElement('li');
      item.textContent = `${score.name} — ${score.score.toLocaleString()}`;
      scoreList.append(item);
    });
  }

  function randomCell() {
    return { x: Math.floor(Math.random() * cells), y: Math.floor(Math.random() * cells) };
  }

  function placeFood() {
    let candidate = randomCell();
    while (snake.some((segment) => segment.x === candidate.x && segment.y === candidate.y)) candidate = randomCell();
    food = candidate;
  }

  function resetState() {
    const maxSafeHeadX = cells - 1 - guaranteedSafeTicks;
    const head = { x: 2 + Math.floor(Math.random() * (maxSafeHeadX - 1)), y: Math.floor(Math.random() * cells) };
    snake = [head, { x: Math.max(0, head.x - 1), y: head.y }, { x: Math.max(0, head.x - 2), y: head.y }];
    direction = 'right';
    queuedDirection = 'right';
    foodCount = 0;
    scoreElement.textContent = '0';
    foodElement.textContent = '0';
    paused = false;
    gameOver = false;
    pendingScore = 0;
    scoreEntry.hidden = true;
    scoreName.value = '';
    placeFood();
    draw();
  }

  function setStatus(text) { status.textContent = text; }

  function intervalForLevel() { return 170 / speeds[levelSelect.value]; }

  function clearTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startTimer() {
    clearTimer();
    timerId = setInterval(tick, intervalForLevel());
  }

  function startGame() {
    if (running && !paused) return;
    if (gameOver || !running) {
      resetState();
      startedAt = performance.now();
      elapsedBeforePause = 0;
    } else if (paused) {
      startedAt = performance.now() - elapsedBeforePause;
    }
    running = true;
    paused = false;
    startTimer();
    startButton.disabled = true;
    pauseButton.disabled = false;
    setStatus('Playing');
  }

  function pauseGame() {
    if (!running || paused || gameOver) return;
    elapsedBeforePause = performance.now() - startedAt;
    paused = true;
    clearTimer();
    pauseButton.disabled = true;
    startButton.disabled = false;
    setStatus('Paused');
    draw();
  }

  function restartGame() {
    clearTimer();
    running = false;
    paused = false;
    gameOver = false;
    startButton.disabled = false;
    pauseButton.disabled = true;
    setStatus('Ready');
    resetState();
  }

  function scoreForRun() {
    const seconds = Math.max(0, (performance.now() - startedAt) / 1000);
    const levelWeight = Math.max(0, Number(levelSelect.value) - 1);
    return Math.min(999999, Math.floor(foodCount * levelWeight * Math.log(1 + seconds)));
  }

  function finishGame() {
    clearTimer();
    running = false;
    gameOver = true;
    paused = false;
    const score = scoreForRun();
    scoreElement.textContent = score.toLocaleString();
    pendingScore = score;
    scoreEntry.hidden = false;
    startButton.disabled = false;
    pauseButton.disabled = true;
    setStatus('Game over');
    draw();
    scoreName.focus();
  }

  function queueDirection(nextDirection) {
    if (!directions[nextDirection] || nextDirection === opposite[direction] || nextDirection === opposite[queuedDirection]) return;
    queuedDirection = nextDirection;
  }

  function tick() {
    if (!running || paused || gameOver) return;
    direction = queuedDirection;
    const vector = directions[direction];
    const head = { x: snake[0].x + vector.x, y: snake[0].y + vector.y };
    const ateFood = food && head.x === food.x && head.y === food.y;
    const bodyToCheck = ateFood ? snake : snake.slice(0, -1);
    const hitWall = head.x < 0 || head.x >= cells || head.y < 0 || head.y >= cells;
    const hitSelf = bodyToCheck.some((segment) => segment.x === head.x && segment.y === head.y);
    if (hitWall || hitSelf) {
      finishGame();
      return;
    }
    snake.unshift(head);
    if (ateFood) {
      foodCount += 1;
      foodElement.textContent = String(foodCount);
      scoreElement.textContent = scoreForRun().toLocaleString();
      placeFood();
    } else {
      snake.pop();
    }
    draw();
  }

  function draw() {
    context.fillStyle = '#f5f5f5';
    context.fillRect(0, 0, boardSize, boardSize);
    context.strokeStyle = '#e2e2e2';
    context.lineWidth = 1;
    for (let i = 0; i <= cells; i += 1) {
      context.beginPath(); context.moveTo(i * cellSize, 0); context.lineTo(i * cellSize, boardSize); context.stroke();
      context.beginPath(); context.moveTo(0, i * cellSize); context.lineTo(boardSize, i * cellSize); context.stroke();
    }
    if (food) {
      context.fillStyle = '#171717';
      context.fillRect(food.x * cellSize + 4, food.y * cellSize + 4, cellSize - 8, cellSize - 8);
    }
    snake.forEach((segment, index) => {
      context.fillStyle = index === 0 ? '#171717' : '#686868';
      context.fillRect(segment.x * cellSize + 2, segment.y * cellSize + 2, cellSize - 4, cellSize - 4);
    });
    if (paused || gameOver) {
      context.fillStyle = 'rgba(255, 255, 255, 0.78)';
      context.fillRect(0, 0, boardSize, boardSize);
      context.fillStyle = '#171717';
      context.font = '700 28px Georgia, serif';
      context.textAlign = 'center';
      context.fillText(gameOver ? 'Game over' : 'Paused', boardSize / 2, boardSize / 2);
    }
  }

  document.addEventListener('keydown', (event) => {
    if (event.target.matches('input, textarea, select, [contenteditable="true"]')) return;
    const key = event.key.toLowerCase();
    const keyDirections = { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right' };
    if (event.code === 'Space') { event.preventDefault(); pauseGame(); return; }
    if (key === 'p') { event.preventDefault(); paused ? startGame() : pauseGame(); return; }
    if (keyDirections[key]) { event.preventDefault(); queueDirection(keyDirections[key]); }
  });

  document.querySelectorAll('[data-direction]').forEach((button) => {
    button.addEventListener('click', () => queueDirection(button.dataset.direction));
  });

  canvas.addEventListener('touchstart', (event) => { swipeStart = event.changedTouches[0]; }, { passive: true });
  canvas.addEventListener('touchend', (event) => {
    if (!swipeStart) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - swipeStart.clientX;
    const dy = touch.clientY - swipeStart.clientY;
    swipeStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
    queueDirection(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  }, { passive: true });

  startButton.addEventListener('click', startGame);
  pauseButton.addEventListener('click', pauseGame);
  restartButton.addEventListener('click', restartGame);
  scoreEntry.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!pendingScore && foodCount === 0) return;
    const name = scoreName.value.trim().slice(0, 6) || 'Player';
    writeScore(name, pendingScore);
    scoreEntry.hidden = true;
    scoreName.value = '';
    setStatus('Score saved');
  });
  levelSelect.addEventListener('change', () => { if (!running) setStatus(`Level ${levelSelect.value} ready`); });

  renderScores();
  resetState();
})();

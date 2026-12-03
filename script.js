const MAX_SIZE = 20;
const MAX_SHUFFLES = 2;
const game = {
  mode: "cpu",
  size: 3,
  level: 1,
  board: [],
  currentPlayer: "X",
  moves: 0,
  shuffles: 0,
  gameOver: false,
  cpuThinking: false,
  cpuTimer: null,
  isShuffling: false,
  nextShuffleMap: null,
  shuffleTimer: null,
};

const elements = {
  modeCpu: document.getElementById("mode-cpu"),
  modePvp: document.getElementById("mode-pvp"),
  board: document.getElementById("board"),
  level: document.getElementById("level"),
  boardSize: document.getElementById("board-size"),
  winLength: document.getElementById("win-length"),
  turn: document.getElementById("turn"),
  shuffleLabel: document.getElementById("shuffle-label"),
  shuffleCount: document.getElementById("shuffle-count"),
  message: document.getElementById("game-message"),
  instructionsText: document.getElementById("instructions-text"),
  newGame: document.getElementById("new-game-btn"),
  restart: document.getElementById("restart-btn"),
  next: document.getElementById("next-btn"),
  overlay: document.getElementById("overlay"),
  resultTitle: document.getElementById("result-title"),
  resultDescription: document.getElementById("result-description"),
  continue: document.getElementById("continue-btn"),
};

function getWinLength(size) {
  return Math.min(5, Math.max(3, Math.ceil(size / 4) + 2));
}
function getShuffleThreshold() {
  return game.size;
}

function startGame() {
  if (game.cpuTimer) {
    clearTimeout(game.cpuTimer);
    game.cpuTimer = null;
  }
  if(game.shuffleTimer){
    clearTimeout(game.shuffleTimer);
    game.shuffleTimer = null;
  }
  game.board = Array(game.size * game.size).fill(null);
  game.currentPlayer = "X";
  game.moves = 0;
  game.shuffles = 0;
  game.gameOver = false;
  game.cpuThinking = false;
  game.isShuffling = false;
  game.nextShuffleMap = null;
  elements.board.classList.remove("is-shuffling");
  elements.message.classList.remove("shuffle-soon");
  elements.overlay.hidden = true;
  elements.next.hidden = true;

  updateUI();
  renderBoard();

  elements.message.textContent =
    game.mode === "cpu"
      ? "Your Turn! Place X on the board."
      : "Player X: Place your first mark";
}

function setMode(newMode) {
  if (game.mode === newMode) return;
  game.mode = newMode;
  elements.modeCpu.classList.toggle("active", newMode === "cpu");
  elements.modePvp.classList.toggle("active", newMode === "pvp");
  startGame();
}
function updateUI() {
  const threshold = getShuffleThreshold();
  elements.level.textContent = game.level;
  elements.boardSize.textContent = `${game.size} x ${game.size}`;
  elements.winLength.textContent = getWinLength(game.size);
  if (game.mode === "cpu") {
    elements.turn.textContent =
      game.currentPlayer === "X" ? "Your Turn (X)" : "CPU Thinking (O)";
  } else {
    elements.turn.textContent = `Player ${game.currentPlayer}`;
  }

  elements.turn.classList.toggle("turn-o", game.currentPlayer === "O");
  elements.shuffleLabel.textContent = `SHUFFLES (EVERY ${threshold})`;
  elements.shuffleCount.textContent = `${game.shuffles} / ${MAX_SHUFFLES}`;
  elements.instructionsText.textContent = `Get ${getWinLength(game.size)} consecutive marks to win. Every ${threshold} moves on this ${game.size} x ${game.size} board, all placed marks shuffle randomly (increasing by 1 move per grid size). You get ${MAX_SHUFFLES} shuffles per level.`;
}

function renderBoard(winningCells = [], animateShuffle = false) {
  elements.board.innerHTML = "";
  elements.board.style.setProperty("--grid-size", game.size);
  const lockBoard = game.gameOver || game.cpuThinking || game.isShuffling;
  
  const threshold = getShuffleThreshold();
  const movesLeft = threshold * (game.shuffles + 1) - game.moves;
  const showPreview = !game.gameOver && !game.isShuffling && game.shuffles < MAX_SHUFFLES
                        && movesLeft === 1 && game.nextShuffleMap;
  game.board.forEach((mark, index) => {
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "cell";
    cell.dataset.index = index;
    cell.setAttribute(
      "aria-label",
      mark ? `Cell ${index + 1}: ${mark}` : `Empty cell ${index + 1}`,
    );

    if (mark) {
      cell.textContent = mark;
      cell.classList.add(mark.toLowerCase());
      if(animateShuffle) cell.classList.add("cell-shuffled");
    }else if(showPreview && game.nextShuffleMap.has(index)){
        cell.classList.add("preview-cell");
        cell.dataset.ghost = game.nextShuffleMap.get(index);
    }

    if (winningCells.includes(index)) {
      cell.classList.add("winning-cell");
    }
    cell.disabled = Boolean(mark) || lockBoard;
    elements.board.appendChild(cell);
  });
}
function makeMove(index) {
  if (game.gameOver || game.isShuffling) return;
  if (game.board[index] !== null) return;
  game.board[index] = game.currentPlayer;
  game.moves++;

  const winner = checkWinner();
  if (winner) {
    finishGame(winner);
    return;
  }
  if (game.board.every((cell) => cell !== null)) {
    finishDraw();
    return;
  }
  const threshold = getShuffleThreshold();

  if (
    game.shuffles < MAX_SHUFFLES &&
    game.moves >= threshold * (game.shuffles + 1)
  ) {
    triggerShuffle();
    return;
  }
  const movesLeft = threshold * (game.shuffles + 1) - game.moves;
  if(game.shuffles < MAX_SHUFFLES && movesLeft === 1 && !game.nextShuffleMap){
    game.nextShuffleMap= createShufflePlan();
  }
  advanceTurn(false);
}
function advanceTurn(shuffledThisTurn){
    game.currentPlayer = game.currentPlayer === "X" ? "O" : "X";
    if(game.mode === "cpu" && game.currentPlayer==="O"){
        game.cpuThinking = true;
        updateUI();
        renderBoard();

        if(!shuffledThisTurn){
            elements.message.textContent = "CPU is calculating its move";
        }
        game.cpuTimer = setTimeout(()=>{
            game.cpuThinking = false;
            game.cpuTimer = null;
            const cpuIndex = getBestCpuMove();
            if(cpuIndex!==-1){
                makeMove(cpuIndex);
            }
        },1000);
        return;
    }
    game.cpuThinking = false;
    updateUI();
    renderBoard();
    if(!shuffledThisTurn){
        elements.message.textContent = game.mode === "cpu" ? "Your turn! Place X."
                                    : `Player ${game.currentPlayer}'s turn.`;
    }
}

elements.board.addEventListener("click", (event) => {
  if (game.cpuThinking || game.isShuffling) return;
  const cell = event.target.closest(".cell");
  if (!cell) return;
  makeMove(Number(cell.dataset.index));
});

function getBestCpuMove() {
  const emptyIndices = [];
  for (let i = 0; i < game.board.length; i++) {
    if (game.board[i] === null) emptyIndices.push(i);
  }
  if (emptyIndices.length === 0) return -1;

  for (const idx of emptyIndices) {
    game.board[idx] = "O";
    const win = checkWinner();
    game.board[idx] = null;
    if (win && win.player === "O") return idx;
  }

  for (const idx of emptyIndices) {
    game.board[idx] = "X";
    const win = checkWinner();
    game.board[idx] = null;
    if (win && win.player === "X") return idx;
  }

  const size = game.size;
  const needed = getWinLength(size);
  const center = (size - 1) / 2;
  const directions = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];

  let bestScore = -Infinity;
  let bestCandidates = [];
  for (const idx of emptyIndices) {
    const r = Math.floor(idx / size);
    const c = idx % size;
    const dist = Math.abs(r - center) + Math.abs(c - center);
    let score = (size - dist) * 1.5;
    for (const [dr, dc] of directions) {
      const oStats = countLinePotential(r, c, dr, dc, "O", needed);
      const xStats = countLinePotential(r, c, dr, dc, "X", needed);
      if (oStats.maxPossible >= needed) {
        score += Math.pow(oStats.consecutive, 2.6) * 4 + oStats.openEnds * 2;
      }
      if (xStats.maxPossible >= needed) {
        score +=
          Math.pow(xStats.consecutive, 2.5) * 3.5 + xStats.openEnds * 1.5;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestCandidates = [idx];
    } else if (Math.abs(score - bestScore) < 0.01) {
      bestCandidates.push(idx);
    }
  }
  return bestCandidates[Math.floor(Math.random() * bestCandidates.length)];
}

function countLinePotential(row, col, dr, dc, player, needed) {
  const size = game.size;
  let consecutive = 1;
  let maxPossible = 1;
  let openEnds = 0;

  let r = row + dr;
  let c = col + dc;
  let blocked = false;
  let steps = 1;
  while (r >= 0 && r < size && c >= 0 && c < size && steps < needed) {
    const val = game.board[r * size + c];
    if (val == player) {
      if (!blocked) consecutive++;
      maxPossible++;
    } else if (val === null) {
      if (!blocked) {
        openEnds++;
        blocked = true;
      }
      maxPossible++;
    } else {
      break;
    }
    r += dr;
    c += dc;
    steps++;
  }
  r = row - dr;
  c = col - dc;
  blocked = false;
  steps = 1;
  while (r >= 0 && r < size && c >= 0 && c < size && steps < needed) {
    const val = game.board[r * size + c];
    if (val === player) {
      if (!blocked) consecutive++;
      maxPossible++;
    } else if (val === null) {
      if (!blocked) {
        openEnds++;
        blocked = true;
      }
      maxPossible++;
    } else {
      break;
    }
    r -= dr;
    c -= dc;
    steps++;
  }
  return { consecutive, maxPossible, openEnds };
}

function checkWinner() {
  const directions = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  const needed = getWinLength(game.size);
  const size = game.size;
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const index = row * size + col;
      const player = game.board[index];
      if (!player) continue;
      for (const [dr, dc] of directions) {
        const cells = [index];
        let count = 1;
        let r = row + dr;
        let c = col + dc;

        while (
          r >= 0 &&
          r < size &&
          c >= 0 &&
          c < size &&
          game.board[r * size + c] === player
        ) {
          cells.push(r * size + c);
          count++;

          if (count === needed) {
            return { player, cells };
          }
          r += dr;
          c += dc;
        }
      }
    }
  }
  return null;
}
function createShufflePlan(){
    const occupiedIndices = [];
    const marks = [];
    game.board.forEach((mark,index)=>{
        if(mark!=null){
            occupiedIndices.push(index);
            marks.push(mark);
        }
    });
    if(marks.length === 0) return null;
    const targetPositions = Array.from(
        {length:game.board.length},
        (_,index)=>index
    );
    shuffleArray(targetPositions);
    shuffleArray(marks);
    const plan = new Map();
    marks.forEach((mark,i)=>{plan.set(targetPositions[i],mark)});
    return plan;
}
function triggerShuffle(){
    game.isShuffling = true;
    game.cpuThinking = false;
    if(game.cpuTimer){
        clearTimeout(game.cpuTimer);
        game.cpuTimer = null;
    }
    const plan = game.nextShuffleMap || createShufflePlan();
    game.nextShuffleMap = null;
    const newBoard = Array(game.board.length).fill(null);
    if(plan){
        plan.forEach((mark,targetIndex)=>{newBoard[targetIndex] = mark;})
    }
    game.board = newBoard;
    game.shuffles++;
    elements.board.classList.remove("is-shuffling");
    void elements.board.offsetWidth;
    elements.board.classList.add("is-shuffling");
    elements.message.classList.remove("shuffle-soon");
    elements.message.textContent = `Board shuffled after ${game.moves} moves! ${MAX_SHUFFLES - game.shuffles} shuffle(s) left.`;
    updateUI();
    renderBoard([],true);

    game.shuffleTimer = setTimeout(()=>{
        game.isShuffling = false;
        game.shuffleTimer = null;
        elements.board.classList.remove("is-shuffling");
        const shuffleWinner = checkWinner();
        if(shuffleWinner){
            finishGame(shuffleWinner);
            return;
        }
        if(game.board.every((cell) => cell!==null)){
            finishDraw();
            return;
        }
        advanceTurn(true);
    },420);
}
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function finishGame(result) {
  game.gameOver = true;
  game.cpuThinking = false;
  renderBoard(result.cells);
  updateUI();

  if (game.mode === "cpu") {
    if (result.player === "X") {
      elements.resultTitle.textContent = "You Win";
      elements.message.textContent = "Victory! You outsmarted the CPU.";
      if (game.size < MAX_SIZE) {
        elements.resultDescription.textContent = `Level ${game.level}
                cleared! Next:${game.size + 1} x ${game.size + 1} grid (shuffles every ${game.size + 1}moves).`;
        elements.continue.textContent = "Next Level ->";
        elements.next.hidden = false;
      } else {
        elements.resultDescription.textContent =
          "Incredible! You beat the CPU on all 20 levels.";
        elements.continue.textContent = "Play Again";
      }
    } else {
      elements.resultTitle.textContent = "CPU wins!";
      elements.resultDescription.textContent =
        "The CPU lined up a win. Retry this level";
      elements.continue.textContent = "Retry Level";
      elements.message.textContent = "CPU wins this round.";
    }
  } else {
    elements.resultTitle.textContent = `Player ${result.player} wins!`;
    elements.message.textContent = `Player ${result.player} wins!`;
    if (game.size < MAX_SIZE) {
      elements.resultDescription.textContent = `Level ${game.level} completed! Next: ${game.size + 1} x ${game.size + 1} grid (shuffles every ${game.size + 1} moves).`;
      elements.continue.textContent = "Next Level ->";
      elements.next.hidden = false;
    } else {
      elements.resultDescription.textContent =
        "Amazing! You conquered all 20 levels.";
      elements.continue.textContent = "Play Again";
    }
  }
  elements.overlay.hidden = false;
}

function finishDraw(){
    game.gameOver = true;
    game.cpuThinking = false;
    renderBoard();
    updateUI();

    elements.resultTitle.textContent = "It's a draw!";
    elements.resultDescription.textContent = "No empty spaces left. Try this level again!";
    elements.continue.textContent = "retry Level";
    elements.overlay.hidden = false;
    elements.message.textContent = "Round ended in a draw.";
}

function nextLevel(){
    const win = checkWinner();
        if(game.gameOver && win){
            if(game.mode === "cpu" && win.player === "O"){
                startGame();
                return;
            }
            if(game.size < MAX_SIZE){
                game.size++;
                game.level++;
                startGame();
                return;
            }
            game.level = 1;
            game.size = 3;
            startGame();
            return;
    }
        startGame();
}
elements.modeCpu.addEventListener("click", () => setMode("cpu"));
elements.modePvp.addEventListener("click", () => setMode("pvp"));
elements.newGame.addEventListener("click",()=>{
    game.level = 1; game.size = 3;
    startGame();
});
elements.restart.addEventListener("click", () => startGame());
elements.next.addEventListener("click", nextLevel);
elements.continue.addEventListener("click",nextLevel);
startGame();

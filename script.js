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
    cpuTimer: null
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
    restart: document.getElementById("restart-btn"),
    next: document.getElementById("next-btn"),
    overlay: document.getElementById("overlay"),
    resultTitle: document.getElementById("result-title"),
    resultDescription: document.getElementById("result-description"),
    continue: document.getElementById("continue-btn")
};

function getWinLength(size){
    return Math.min(5,Math.max(3, Math.ceil(size/4)+2));
}
function getShuffleThreshold(){
    return game.size;
}

function startGame(){
    if(game.cpuTimer){
        clearTimeout(game.cpuTimer);
        game.cpuTimer = null;
    }
    game.board = Array(game.size * game.size).fill(null);
    game.currentPlayer = "x";
    game.moves = 0;
    game.shuffles = 0;
    game.gameOver = false;
    game.cpuThinking = false;
    elements.overlay.hidden = true;
    elements.next.hidden = true;

    updateUI();
    renderBoard();

    elements.message.textContent = game.mode === "cpu"
    ? "Your Turn! Place X on the board."
    : "Player X: Place your first mark";
}

function setmode(newMode){
    if(game.mode === newMode) return;
    game.mode = newMode;
    elements.modeCpu.classList.toggle("active", newMode === "cpu");
    elements.modePvp.classList.toggle("active", newMode === "pvp");
    startGame();
}
function updateUI(){
    const threshold = getShuffleThreshold();
    elements.level.textContent = game.level;
    elements.boardSize.textContent = '${game.size} x ${game.size}';
    elements.winLength.textContent = getWinLength(game.size);
    if(game.mode === "cpu"){
        elements.turn.textContent = game.currentPlayer === "X"
        ? "Your Turn (X)"
        : "CPU Thinking (O)";
    } else {
        elements.turn.textContent = 'Player ${game.currentPlayer}';
    }

    elements.turn.classList.toggle("toggle-o",game.currentPlayer === "O");
    elements.shuffleLabel.textContent = 'SHUFFLES (EVERY ${threshold})';
    elements.shuffleCount.textContent = '${game.shuffles} / ${MAX_SHUFFLES}';
    elements.instructionsText.textContent = 'Get ${getWinLength(game.size)} consecutive marks to win. Every ${threshold} moves on this ${game.size} x ${game.size} board, all placed marks shuffle randomly (increasing by 1 move per grid size). You get ${MAX_SHUFFLES} shuffles per level.';
}

function renderBoard(winningCells = []){
    elements.board.innerHTML = "";
    elements.board.style.setProperty("--grid-size",game.size);
    const lockBoard = game.gameOver || game.cpuThinking;

    game.board.forEach((mark, index) => {
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "cell";
        cell.dataset.index = index;
        cell.setAttribute(
            "aria-label", mark ? 'Cell ${index + 1}: ${mark}' : 'Empty cell ${index + 1}');
    
    if(mark){
        cell.textContent = mark;
        cell.classList.add(mark.toLowerCase());
    }

    if(winningCells.includes(index)){
        cell.classList.add("winning-cell");
    }
    cell.disabled = Boolean(mark) || lockBoard;
    elements.board.appendChild(cell);
    });
}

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
// Gomoku Game Logic
class GomokuGame {
    constructor() {
        this.boardSize = 15;
        this.cellSize = 500 / this.boardSize;
        this.board = Array(this.boardSize).fill().map(() => Array(this.boardSize).fill(0));
        this.currentPlayer = 1; // 1 for black, 2 for white
        this.gameMode = 'ai'; // 'ai' or 'multiplayer'
        this.gameOver = false;
        this.moveHistory = [];
        
        this.initBoard();
        this.setupEventListeners();
    }

    initBoard() {
        const gameBoard = document.getElementById('game-board');
        gameBoard.innerHTML = '';
        
        // Draw grid
        for (let i = 0; i < this.boardSize; i++) {
            // Horizontal lines
            const hLine = document.createElement('div');
            hLine.className = 'grid-line horizontal-line';
            hLine.style.top = (i * this.cellSize) + 'px';
            gameBoard.appendChild(hLine);
            
            // Vertical lines
            const vLine = document.createElement('div');
            vLine.className = 'grid-line vertical-line';
            vLine.style.left = (i * this.cellSize) + 'px';
            gameBoard.appendChild(vLine);
        }
    }

    setupEventListeners() {
        const gameBoard = document.getElementById('game-board');
        gameBoard.addEventListener('click', this.handleBoardClick.bind(this));
        
        document.getElementById('ai-mode-btn').addEventListener('click', () => {
            this.setGameMode('ai');
        });
        
        document.getElementById('multiplayer-mode-btn').addEventListener('click', () => {
            this.setGameMode('multiplayer');
        });
        
        document.getElementById('undo-btn').addEventListener('click', () => {
            this.undoMove();
        });
        
        document.getElementById('surrender-btn').addEventListener('click', () => {
            this.surrender();
        });
    }

    handleBoardClick(event) {
        if (this.gameOver) return;
        
        const rect = event.currentTarget.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        
        // Find nearest intersection point
        const col = Math.round(x / this.cellSize);
        const row = Math.round(y / this.cellSize);
        
        if (row >= 0 && row < this.boardSize && col >= 0 && col < this.boardSize) {
            if (this.makeMove(row, col)) {
                // If it's AI mode and game is not over, let AI make a move after a delay
                if (this.gameMode === 'ai' && !this.gameOver && this.currentPlayer === 2) {
                    setTimeout(() => this.aiMove(), 500);
                }
            }
        }
    }

    makeMove(row, col) {
        if (this.board[row][col] !== 0 || this.gameOver) {
            return false;
        }
        
        // Place stone
        this.board[row][col] = this.currentPlayer;
        this.addStoneToBoard(row, col, this.currentPlayer);
        
        // Save move to history
        this.moveHistory.push({row, col, player: this.currentPlayer});
        
        // Check for win
        if (this.checkWin(row, col)) {
            this.endGame(this.currentPlayer);
            return true;
        }
        
        // Check for draw (board full)
        if (this.isBoardFull()) {
            this.endGame(null);
            return true;
        }
        
        // Switch player
        this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
        this.updateCurrentPlayerDisplay();
        
        return true;
    }

    addStoneToBoard(row, col, player) {
        const gameBoard = document.getElementById('game-board');
        const stone = document.createElement('div');
        stone.className = `stone ${player === 1 ? 'black-stone' : 'white-stone'}`;
        stone.style.left = (col * this.cellSize) + 'px';
        stone.style.top = (row * this.cellSize) + 'px';
        stone.style.width = (this.cellSize * 0.8) + 'px';
        stone.style.height = (this.cellSize * 0.8) + 'px';
        gameBoard.appendChild(stone);
    }

    checkWin(row, col) {
        const player = this.board[row][col];
        if (player === 0) return false;

        // Directions: [row, col] pairs for 8 directions
        const directions = [
            [0, 1],   // right
            [1, 0],   // down
            [1, 1],   // down-right
            [1, -1]   // down-left
        ];

        for (const [dr, dc] of directions) {
            let count = 1; // Count the current stone
            
            // Check in positive direction
            for (let i = 1; i <= 4; i++) {
                const r = row + dr * i;
                const c = col + dc * i;
                
                if (r >= 0 && r < this.boardSize && c >= 0 && c < this.boardSize && this.board[r][c] === player) {
                    count++;
                } else {
                    break;
                }
            }
            
            // Check in negative direction
            for (let i = 1; i <= 4; i++) {
                const r = row - dr * i;
                const c = col - dc * i;
                
                if (r >= 0 && r < this.boardSize && c >= 0 && c < this.boardSize && this.board[r][c] === player) {
                    count++;
                } else {
                    break;
                }
            }
            
            if (count >= 5) {
                return true;
            }
        }
        
        return false;
    }

    isBoardFull() {
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (this.board[row][col] === 0) {
                    return false;
                }
            }
        }
        return true;
    }

    aiMove() {
        if (this.gameOver || this.currentPlayer !== 2) return;
        
        // Simple AI: find the first available spot
        // In a real implementation, you'd want a more sophisticated algorithm
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (this.board[row][col] === 0) {
                    // Add some basic strategy - prefer center positions
                    if (this.board[Math.floor(this.boardSize/2)][Math.floor(this.boardSize/2)] === 0) {
                        this.makeMove(Math.floor(this.boardSize/2), Math.floor(this.boardSize/2));
                    } else {
                        this.makeMove(row, col);
                    }
                    return;
                }
            }
        }
    }

    undoMove() {
        if (this.moveHistory.length === 0 || this.gameOver) return;
        
        // Remove last 1 or 2 moves depending on game mode
        const movesToRemove = this.gameMode === 'ai' ? 2 : 1;
        
        for (let i = 0; i < movesToRemove && this.moveHistory.length > 0; i++) {
            const lastMove = this.moveHistory.pop();
            this.board[lastMove.row][lastMove.col] = 0;
            
            // Remove the corresponding stone from the DOM
            const stones = document.querySelectorAll('.stone');
            if (stones.length > 0) {
                stones[stones.length - 1].remove();
            }
        }
        
        // Update current player
        this.currentPlayer = this.moveHistory.length % 2 === 0 ? 1 : 2;
        this.updateCurrentPlayerDisplay();
        this.gameOver = false;
        document.getElementById('game-status').textContent = '';
    }

    surrender() {
        if (this.gameOver) return;
        
        const winner = this.currentPlayer === 1 ? 2 : 1; // Current player surrenders, so opponent wins
        this.endGame(winner);
    }

    endGame(winner) {
        this.gameOver = true;
        
        const statusElement = document.getElementById('game-status');
        if (winner === null) {
            statusElement.textContent = 'Game ended in a draw!';
        } else {
            const winnerName = winner === 1 ? 'Black' : 'White';
            const reason = this.moveHistory.length > 0 ? `${winnerName} wins!` : `${winnerName} wins by surrender!`;
            statusElement.textContent = winner ? `${winnerName} wins!` : 'Game ended in a draw!';
        }
    }

    setGameMode(mode) {
        this.gameMode = mode;
        document.getElementById('game-mode').textContent = mode === 'ai' ? 'AI Mode' : 'Multiplayer Mode';
        
        // Reset the game when changing modes
        this.resetGame();
    }

    updateCurrentPlayerDisplay() {
        if (!this.gameOver) {
            document.getElementById('current-player').textContent = this.currentPlayer === 1 ? 'Black' : 'White';
        }
    }

    resetGame() {
        this.board = Array(this.boardSize).fill().map(() => Array(this.boardSize).fill(0));
        this.currentPlayer = 1;
        this.gameOver = false;
        this.moveHistory = [];
        
        document.getElementById('current-player').textContent = 'Black';
        document.getElementById('game-status').textContent = '';
        
        this.initBoard();
    }
}

// Start the game when the page loads
window.onload = () => {
    new GomokuGame();
};
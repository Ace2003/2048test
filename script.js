class Game2048 {
    constructor() {
        this.gridSize = 4;
        this.grid = [];
        this.score = 0;
        this.bestScore = this.getBestScore();
        this.gameOver = false;
        this.gameWon = false;
        this.keepPlaying = false;
        
        this.tileContainer = document.getElementById('tile-container');
        this.scoreElement = document.getElementById('score');
        this.bestScoreElement = document.getElementById('best-score');
        this.gameMessage = document.getElementById('game-message');
        this.messageText = document.getElementById('message-text');
        this.continueButton = document.getElementById('continue-button');
        this.tryAgainButton = document.getElementById('try-again-button');
        this.newGameButton = document.getElementById('new-game');
        
        this.initializeEventListeners();
        this.startNewGame();
    }
    
    getBestScore() {
        const stored = localStorage.getItem('bestScore2048');
        return stored ? parseInt(stored, 10) : 0;
    }
    
    setBestScore(score) {
        if (score > this.bestScore) {
            this.bestScore = score;
            localStorage.setItem('bestScore2048', score.toString());
            this.updateBestScoreDisplay();
        }
    }
    
    initializeEventListeners() {
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        this.newGameButton.addEventListener('click', () => this.startNewGame());
        this.continueButton.addEventListener('click', () => this.continueGame());
        this.tryAgainButton.addEventListener('click', () => this.startNewGame());
        
        document.getElementById('btn-up').addEventListener('click', () => this.move('up'));
        document.getElementById('btn-down').addEventListener('click', () => this.move('down'));
        document.getElementById('btn-left').addEventListener('click', () => this.move('left'));
        document.getElementById('btn-right').addEventListener('click', () => this.move('right'));
        
        let touchStartX, touchStartY;
        
        document.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        });
        
        document.addEventListener('touchend', (e) => {
            if (!touchStartX || !touchStartY) return;
            
            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;
            
            const diffX = touchEndX - touchStartX;
            const diffY = touchEndY - touchStartY;
            
            const minSwipeDistance = 30;
            
            if (Math.abs(diffX) > Math.abs(diffY)) {
                if (Math.abs(diffX) > minSwipeDistance) {
                    if (diffX > 0) {
                        this.move('right');
                    } else {
                        this.move('left');
                    }
                }
            } else {
                if (Math.abs(diffY) > minSwipeDistance) {
                    if (diffY > 0) {
                        this.move('down');
                    } else {
                        this.move('up');
                    }
                }
            }
            
            touchStartX = null;
            touchStartY = null;
        });
    }
    
    handleKeyPress(e) {
        const keyMap = {
            'ArrowUp': 'up',
            'ArrowDown': 'down',
            'ArrowLeft': 'left',
            'ArrowRight': 'right',
            'w': 'up',
            's': 'down',
            'a': 'left',
            'd': 'right',
            'W': 'up',
            'S': 'down',
            'A': 'left',
            'D': 'right'
        };
        
        const direction = keyMap[e.key];
        if (direction) {
            e.preventDefault();
            this.move(direction);
        }
    }
    
    startNewGame() {
        this.grid = Array(this.gridSize).fill(null).map(() => Array(this.gridSize).fill(0));
        this.score = 0;
        this.gameOver = false;
        this.gameWon = false;
        this.keepPlaying = false;
        
        this.updateScoreDisplay();
        this.updateBestScoreDisplay();
        this.hideGameMessage();
        
        this.addRandomTile();
        this.addRandomTile();
        this.render();
    }
    
    continueGame() {
        this.keepPlaying = true;
        this.hideGameMessage();
    }
    
    addRandomTile() {
        const emptyCells = [];
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                if (this.grid[row][col] === 0) {
                    emptyCells.push({ row, col });
                }
            }
        }
        
        if (emptyCells.length > 0) {
            const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            this.grid[randomCell.row][randomCell.col] = Math.random() < 0.9 ? 2 : 4;
            return randomCell;
        }
        return null;
    }
    
    move(direction) {
        if (this.gameOver && !this.keepPlaying) return;
        if (this.gameWon && !this.keepPlaying) return;
        
        let moved = false;
        const previousGrid = this.grid.map(row => [...row]);
        
        switch (direction) {
            case 'left':
                moved = this.moveLeft();
                break;
            case 'right':
                moved = this.moveRight();
                break;
            case 'up':
                moved = this.moveUp();
                break;
            case 'down':
                moved = this.moveDown();
                break;
        }
        
        if (moved) {
            const newTile = this.addRandomTile();
            this.render(newTile, previousGrid);
            this.checkGameState();
        }
    }
    
    moveLeft() {
        let moved = false;
        for (let row = 0; row < this.gridSize; row++) {
            const originalRow = [...this.grid[row]];
            this.grid[row] = this.slideAndMerge(this.grid[row]);
            if (JSON.stringify(originalRow) !== JSON.stringify(this.grid[row])) {
                moved = true;
            }
        }
        return moved;
    }
    
    moveRight() {
        let moved = false;
        for (let row = 0; row < this.gridSize; row++) {
            const originalRow = [...this.grid[row]];
            this.grid[row] = this.slideAndMerge(this.grid[row].reverse()).reverse();
            if (JSON.stringify(originalRow) !== JSON.stringify(this.grid[row])) {
                moved = true;
            }
        }
        return moved;
    }
    
    moveUp() {
        let moved = false;
        for (let col = 0; col < this.gridSize; col++) {
            const column = [];
            for (let row = 0; row < this.gridSize; row++) {
                column.push(this.grid[row][col]);
            }
            
            const originalColumn = [...column];
            const mergedColumn = this.slideAndMerge(column);
            
            for (let row = 0; row < this.gridSize; row++) {
                this.grid[row][col] = mergedColumn[row];
            }
            
            if (JSON.stringify(originalColumn) !== JSON.stringify(mergedColumn)) {
                moved = true;
            }
        }
        return moved;
    }
    
    moveDown() {
        let moved = false;
        for (let col = 0; col < this.gridSize; col++) {
            const column = [];
            for (let row = 0; row < this.gridSize; row++) {
                column.push(this.grid[row][col]);
            }
            
            const originalColumn = [...column];
            const mergedColumn = this.slideAndMerge(column.reverse()).reverse();
            
            for (let row = 0; row < this.gridSize; row++) {
                this.grid[row][col] = mergedColumn[row];
            }
            
            if (JSON.stringify(originalColumn) !== JSON.stringify(mergedColumn)) {
                moved = true;
            }
        }
        return moved;
    }
    
    slideAndMerge(row) {
        let filtered = row.filter(val => val !== 0);
        
        for (let i = 0; i < filtered.length - 1; i++) {
            if (filtered[i] === filtered[i + 1]) {
                filtered[i] *= 2;
                this.score += filtered[i];
                this.updateScoreDisplay();
                this.setBestScore(this.score);
                filtered[i + 1] = 0;
            }
        }
        
        filtered = filtered.filter(val => val !== 0);
        
        while (filtered.length < this.gridSize) {
            filtered.push(0);
        }
        
        return filtered;
    }
    
    checkGameState() {
        if (!this.gameWon && !this.keepPlaying) {
            for (let row = 0; row < this.gridSize; row++) {
                for (let col = 0; col < this.gridSize; col++) {
                    if (this.grid[row][col] === 2048) {
                        this.gameWon = true;
                        this.showWinMessage();
                        return;
                    }
                }
            }
        }
        
        if (!this.canMove()) {
            this.gameOver = true;
            this.showLoseMessage();
        }
    }
    
    canMove() {
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                if (this.grid[row][col] === 0) return true;
                
                if (col < this.gridSize - 1 && this.grid[row][col] === this.grid[row][col + 1]) {
                    return true;
                }
                
                if (row < this.gridSize - 1 && this.grid[row][col] === this.grid[row + 1][col]) {
                    return true;
                }
            }
        }
        return false;
    }
    
    updateScoreDisplay() {
        this.scoreElement.textContent = this.score;
    }
    
    updateBestScoreDisplay() {
        this.bestScoreElement.textContent = this.bestScore;
    }
    
    showWinMessage() {
        this.gameMessage.className = 'game-message show win';
        this.messageText.textContent = '你赢了！';
        this.continueButton.classList.add('show');
    }
    
    showLoseMessage() {
        this.gameMessage.className = 'game-message show lose';
        this.messageText.textContent = '游戏结束！';
        this.continueButton.classList.remove('show');
    }
    
    hideGameMessage() {
        this.gameMessage.className = 'game-message';
        this.continueButton.classList.remove('show');
    }
    
    render(newTile = null, previousGrid = null) {
        this.tileContainer.innerHTML = '';
        
        const mergedPositions = [];
        if (previousGrid) {
            mergedPositions.push(...this.findMergedPositions(previousGrid));
        }
        
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                const value = this.grid[row][col];
                if (value !== 0) {
                    const tile = document.createElement('div');
                    
                    let tileClass = 'tile';
                    if (value <= 2048) {
                        tileClass += ` tile-${value}`;
                    } else {
                        tileClass += ' tile-super';
                        tileClass += ` tile-${value}`;
                    }
                    tile.className = tileClass;
                    
                    tile.textContent = value;
                    
                    tile.style.gridRow = (row + 1).toString();
                    tile.style.gridColumn = (col + 1).toString();
                    
                    if (newTile && newTile.row === row && newTile.col === col) {
                        tile.classList.add('tile-new');
                    }
                    
                    const isMerged = mergedPositions.some(
                        pos => pos.row === row && pos.col === col
                    );
                    if (isMerged) {
                        tile.classList.add('tile-merged');
                    }
                    
                    this.tileContainer.appendChild(tile);
                }
            }
        }
    }
    
    findMergedPositions(previousGrid) {
        const mergedPositions = [];
        
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                const currentValue = this.grid[row][col];
                const previousValue = previousGrid[row][col];
                
                if (currentValue !== 0 && currentValue !== previousValue) {
                    let foundMerge = false;
                    
                    for (let r = 0; r < this.gridSize && !foundMerge; r++) {
                        for (let c = 0; c < this.gridSize && !foundMerge; c++) {
                            if (previousGrid[r][c] === currentValue / 2) {
                                let count = 0;
                                for (let r2 = 0; r2 < this.gridSize; r2++) {
                                    for (let c2 = 0; c2 < this.gridSize; c2++) {
                                        if (previousGrid[r2][c2] === currentValue / 2) {
                                            count++;
                                        }
                                    }
                                }
                                if (count >= 2) {
                                    mergedPositions.push({ row, col });
                                    foundMerge = true;
                                }
                            }
                        }
                    }
                    
                    if (!foundMerge && previousValue === 0 && currentValue > 0) {
                        let countSame = 0;
                        for (let r = 0; r < this.gridSize; r++) {
                            for (let c = 0; c < this.gridSize; c++) {
                                if (previousGrid[r][c] === currentValue) {
                                    countSame++;
                                }
                            }
                        }
                        if (countSame >= 2) {
                            mergedPositions.push({ row, col });
                        }
                    }
                }
            }
        }
        
        return mergedPositions;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new Game2048();
});
import { ENTITIES, GRID_SIZE, DIRECTIONS } from './dataStructures';

// Helper to check if row/col is in bounds
export const isValidPos = (r, c) => r >= 0 && r < GRID_SIZE && c >= 0 && c < GRID_SIZE;

// Simple distance metric
export const manhattanDistance = (p1, p2) => Math.abs(p1.r - p2.r) + Math.abs(p1.c - p2.c);

export const generateInitialBoard = () => {
    let board = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(ENTITIES.EMPTY));
    
    // Fixed positions
    const playerPos = { r: 0, c: 0 };
    const exitPos = { r: GRID_SIZE - 1, c: GRID_SIZE - 1 };
    
    // AI starting position (bottom left area)
    const aiPos = { r: GRID_SIZE - 2, c: 1 };
    
    // We will track items outside the flat 2D string grid to keep them manageable (like bomb timers).
    // Or we can store objects in the grid: { type: ENTITIES.BOMB, timer: 2 }
    // Let's store objects.
    for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
            board[r][c] = { type: ENTITIES.EMPTY };
        }
    }
    
    board[exitPos.r][exitPos.c] = { type: ENTITIES.EXIT };
    
    const getRandomEmptyPos = () => {
        let r, c;
        while (true) {
            r = Math.floor(Math.random() * GRID_SIZE);
            c = Math.floor(Math.random() * GRID_SIZE);
            if (r === playerPos.r && c === playerPos.c) continue;
            if (r === aiPos.r && c === aiPos.c) continue;
            if (board[r][c].type === ENTITIES.EMPTY) return { r, c };
        }
    };

    // Add Walls (4-5)
    for (let i = 0; i < 5; i++) {
        const { r, c } = getRandomEmptyPos();
        board[r][c] = { type: ENTITIES.WALL };
    }

    // Add Black Holes (1-2)
    for (let i = 0; i < 2; i++) {
        const { r, c } = getRandomEmptyPos();
        board[r][c] = { type: ENTITIES.BLACK_HOLE };
    }

    // Add Treasures (2-3)
    const numTreasures = Math.floor(Math.random() * 2) + 2; // 2 or 3
    for (let i = 0; i < numTreasures; i++) {
        const { r, c } = getRandomEmptyPos();
        board[r][c] = { type: ENTITIES.TREASURE };
    }

    // Add Stars (1-2)
    for (let i = 0; i < 2; i++) {
        const { r, c } = getRandomEmptyPos();
        board[r][c] = { type: ENTITIES.STAR };
    }

    // Add a Bomb (1)
    const bombPos = getRandomEmptyPos();
    board[bombPos.r][bombPos.c] = { type: ENTITIES.BOMB, timer: 2 };

    return { board, playerPos, aiPos };
};

export const getValidMoves = (pos, board, isPlayer = true) => {
    const validMoves = [];
    DIRECTIONS.forEach(dir => {
        const newR = pos.r + dir.r;
        const newC = pos.c + dir.c;
        if (isValidPos(newR, newC)) {
            const cellType = board[newR][newC].type;
            if (cellType !== ENTITIES.WALL) {
                validMoves.push({ r: newR, c: newC });
            }
        }
    });

    // Option to stay in place (commented out unless we want the player/AI to be able to wait)
    // validMoves.push({ r: pos.r, c: pos.c });

    return validMoves;
};

// Handle board updates at end of turn (bomb timers, etc)
export const processTurnEndBoard = (board) => {
    let newBoard = JSON.parse(JSON.stringify(board)); // deep copy safely
    let explosionHappened = false;
    let explosionSpots = [];

    for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
            if (newBoard[r][c].type === ENTITIES.BOMB) {
                newBoard[r][c].timer -= 1;
                if (newBoard[r][c].timer <= 0) {
                    // Explode!
                    explosionHappened = true;
                    explosionSpots.push({ r, c });
                    // Explosion blocks its own cell
                    newBoard[r][c] = { type: ENTITIES.WALL }; 
                    // Explosion blocks adjacent cells (turns them to walls)
                    DIRECTIONS.forEach(dir => {
                        const nr = r + dir.r;
                        const nc = c + dir.c;
                        if (isValidPos(nr, nc)) {
                            // Only destroy empty, treasure, or stars/holes. We make it a wall.
                            if (newBoard[nr][nc].type !== ENTITIES.EXIT) {
                                newBoard[nr][nc] = { type: ENTITIES.WALL };
                                explosionSpots.push({ r: nr, c: nc });
                            }
                        }
                    });
                }
            }
        }
    }
    return { newBoard, explosionHappened, explosionSpots };
};

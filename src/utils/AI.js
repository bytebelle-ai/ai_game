import { getValidMoves, manhattanDistance, isValidPos } from './GameLogic';
import { ENTITIES, DIRECTIONS, GRID_SIZE } from './dataStructures';

// Evaluation Function for Minimax
const evaluateBoard = (board, aiPos, playerPos, playerStats) => {
    // 1. Distance between AI and Player
    // The AI wants to minimize this (closer to player is better)
    const distAItoPlayer = manhattanDistance(aiPos, playerPos);
    let score = -distAItoPlayer * 20;

    // 2. Distance of player from exit
    // The AI wants to maximize this (keep player away from exit)
    const exitPos = { r: GRID_SIZE - 1, c: GRID_SIZE - 1 };
    const distPlayerToExit = manhattanDistance(playerPos, exitPos);
    score += distPlayerToExit * 15;

    // 3. Number of safe paths available for player
    // AI wants to minimize this
    const playerValidMoves = getValidMoves(playerPos, board, true);
    const safeMovesCount = playerValidMoves.filter(move => {
        const cell = board[move.r][move.c];
        return cell.type !== ENTITIES.BLACK_HOLE && cell.type !== ENTITIES.WALL && cell.type !== ENTITIES.BOMB;
    }).length;
    score -= safeMovesCount * 5;

    // 4. Proximity to bombs and black holes
    // AI wants to push player towards danger, or benefit if player is near danger
    let dangerBonus = 0;
    DIRECTIONS.forEach(dir => {
        const nr = playerPos.r + dir.r;
        const nc = playerPos.c + dir.c;
        if (isValidPos(nr, nc)) {
            const type = board[nr][nc].type;
            if (type === ENTITIES.BLACK_HOLE || type === ENTITIES.BOMB) {
                dangerBonus += 20; // High bonus if player is near danger
            }
        }
    });

    // Reduce benefit of danger if player has shields
    if (playerStats.shields > 0) {
        dangerBonus /= 2; 
    }
    score += dangerBonus;

    // 5. Number of stars collected (AI wants to penalize state if player has many stars)
    score -= playerStats.shields * 10;

    // Winning/Losing state overrides
    if (aiPos.r === playerPos.r && aiPos.c === playerPos.c) {
        score += 10000; // AI wins by catching player
    }
    const playerCell = board[playerPos.r][playerPos.c];
    if (playerCell && playerCell.type === ENTITIES.BLACK_HOLE && playerStats.shields === 0) {
        score += 8000; // AI wins by player dying
    }

    if (playerPos.r === exitPos.r && playerPos.c === exitPos.c && playerStats.treasures >= 2) {
        score -= 10000; // AI loses if player escapes with treasures
    }

    return score;
};

// Minimax with Alpha-Beta Pruning
export const getBestMove = (board, currentAIPos, currentPlayerPos, playerStats) => {
    const depth = 3; // Keep < 100ms
    let bestScore = -Infinity;
    let bestMove = null;

    const validMoves = getValidMoves(currentAIPos, board, false);
    
    // If no valid moves, just stay where you are or pick a random move if possible
    if (validMoves.length === 0) return currentAIPos;

    for (const move of validMoves) {
        // Simulate AI move
        const score = minimax(board, depth - 1, false, move, currentPlayerPos, playerStats, -Infinity, Infinity);
        
        if (score > bestScore) {
            bestScore = score;
            bestMove = move;
        }
    }

    return bestMove || validMoves[0]; 
};

const minimax = (board, depth, isMaximizingAI, aiPos, playerPos, playerStats, alpha, beta) => {
    if (depth === 0) {
        return evaluateBoard(board, aiPos, playerPos, playerStats);
    }

    if (aiPos.r === playerPos.r && aiPos.c === playerPos.c) {
        return evaluateBoard(board, aiPos, playerPos, playerStats); // End state
    }

    if (isMaximizingAI) {
        let maxEval = -Infinity;
        const validMoves = getValidMoves(aiPos, board, false);
        if (validMoves.length === 0) return evaluateBoard(board, aiPos, playerPos, playerStats);

        for (const move of validMoves) {
            const ev = minimax(board, depth - 1, false, move, playerPos, playerStats, alpha, beta);
            maxEval = Math.max(maxEval, ev);
            alpha = Math.max(alpha, ev);
            if (beta <= alpha) break;
        }
        return maxEval;
    } else {
        let minEval = Infinity;
        const validMoves = getValidMoves(playerPos, board, true);
        if (validMoves.length === 0) return evaluateBoard(board, aiPos, playerPos, playerStats);

        for (const move of validMoves) {
            // Assume player stats don't change in deep search for simplicity, just position
            const ev = minimax(board, depth - 1, true, aiPos, move, playerStats, alpha, beta);
            minEval = Math.min(minEval, ev);
            beta = Math.min(beta, ev);
            if (beta <= alpha) break;
        }
        return minEval;
    }
};

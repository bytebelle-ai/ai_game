import React, { useState, useEffect, useCallback } from 'react';
import GameBoard from './components/GameBoard';
import Stats from './components/Stats';
import Controls from './components/Controls';
import { generateInitialBoard, getValidMoves, processTurnEndBoard } from './utils/GameLogic';
import { getBestMove } from './utils/AI';
import { ENTITIES, REQUIRED_TREASURES, MAX_MOVES } from './utils/dataStructures';

function App() {
  const [board, setBoard] = useState([]);
  const [playerPos, setPlayerPos] = useState({ r: 0, c: 0 });
  const [aiPos, setAiPos] = useState({ r: 5, c: 5 });
  const [stats, setStats] = useState({ moves: 0, treasures: 0, shields: 0 });
  const [elapsedTime, setElapsedTime] = useState(0);
  const [turnTimeLeft, setTurnTimeLeft] = useState(15);
  const [gameStatus, setGameStatus] = useState('loading'); // loading, playing, won, lost
  const [loseMessage, setLoseMessage] = useState('');
  const [explosions, setExplosions] = useState([]);
  const [turn, setTurn] = useState('player'); // player, ai

  const initializeGame = useCallback(() => {
    const { board: initialBoard, playerPos: pPos, aiPos: aPos } = generateInitialBoard();
    setBoard(initialBoard);
    setPlayerPos(pPos);
    setAiPos(aPos);
    setStats({ moves: 0, treasures: 0, shields: 0 });
    setElapsedTime(0);
    setTurnTimeLeft(15);
    setGameStatus('playing');
    setLoseMessage('');
    setExplosions([]);
    setTurn('player');
  }, []);

  useEffect(() => {
    initializeGame();
  }, [initializeGame]);

  useEffect(() => {
    if (gameStatus !== 'playing') return;
    const timer = setInterval(() => setElapsedTime(prev => prev + 1), 1000);
    return () => clearInterval(timer);
  }, [gameStatus]);

  useEffect(() => {
    if (gameStatus !== 'playing' || turn !== 'player') return;
    const timer = setInterval(() => {
      setTurnTimeLeft(prev => {
        if (prev <= 1) {
          setGameStatus('lost');
          setLoseMessage('Turn timed out. Mission failed.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameStatus, turn]);

  const checkCollisionsPlayer = (newPPos, currentBoard, currentStats, currentAiPos) => {
    const cell = currentBoard[newPPos.r][newPPos.c];
    let newStatus = 'playing';
    let msg = '';
    let newStats = { ...currentStats };
    let newBrd = JSON.parse(JSON.stringify(currentBoard));

    if (newPPos.r === currentAiPos.r && newPPos.c === currentAiPos.c) {
      if (newStats.shields > 0) {
        newStats.shields -= 1;
      } else {
        newStatus = 'lost';
        msg = 'Captured by AI!';
      }
    } else if (cell.type === ENTITIES.BLACK_HOLE) {
      if (newStats.shields > 0) {
        newStats.shields -= 1;
        newBrd[newPPos.r][newPPos.c] = { type: ENTITIES.EMPTY }; // Black hole consumed
      } else {
        newStatus = 'lost';
        msg = 'Consumed by Black Hole!';
      }
    } else if (cell.type === ENTITIES.TREASURE) {
      newStats.treasures += 1;
      newBrd[newPPos.r][newPPos.c] = { type: ENTITIES.EMPTY };
    } else if (cell.type === ENTITIES.STAR) {
      newStats.shields += 1;
      newBrd[newPPos.r][newPPos.c] = { type: ENTITIES.EMPTY };
    } else if (cell.type === ENTITIES.EXIT) {
      if (newStats.treasures >= REQUIRED_TREASURES) {
        newStatus = 'won';
      } else {
        window.alert(`You need at least ${REQUIRED_TREASURES} diamonds to open the finish box!`);
      }
    }

    return { newBrd, newStats, newStatus, msg };
  };

  const checkCollisionsAI = (newAPos, currentPPos, currentStats) => {
    if (newAPos.r === currentPPos.r && newAPos.c === currentPPos.c) {
      if (currentStats.shields > 0) {
        return { status: 'shield_hit', msg: '' };
      }
      return { status: 'lost', msg: 'Captured by AI!' };
    }
    return { status: 'playing', msg: '' };
  };

  const handlePlayerMove = useCallback((dir) => {
    if (gameStatus !== 'playing' || turn !== 'player') return;
    if (stats.moves >= MAX_MOVES) {
      setGameStatus('lost');
      setLoseMessage(`Move limit of ${MAX_MOVES} reached.`);
      return;
    }

    const newPPos = { r: playerPos.r + dir.r, c: playerPos.c + dir.c };
    
    // Validate Move
    const validMoves = getValidMoves(playerPos, board, true);
    const isValid = validMoves.some(m => m.r === newPPos.r && m.c === newPPos.c);
    if (!isValid) return;

    const { newBrd, newStats, newStatus, msg } = checkCollisionsPlayer(newPPos, board, stats, aiPos);
    const nextMoveCount = stats.moves + 1;
    const updatedStats = { ...newStats, moves: nextMoveCount };

    setBoard(newBrd);
    setPlayerPos(newPPos);
    setStats(updatedStats);
    
    if (newStatus !== 'playing') {
      setGameStatus(newStatus);
      setLoseMessage(msg);
    } else if (nextMoveCount >= MAX_MOVES) {
      setGameStatus('lost');
      setLoseMessage(`Move limit of ${MAX_MOVES} reached.`);
    } else {
      setTurn('ai');
      setTurnTimeLeft(15);
    }
  }, [board, playerPos, aiPos, stats, gameStatus, turn]);

  const processAITurn = useCallback(() => {
    if (gameStatus !== 'playing') return;

    // AI gets best move based on current state (player already moved)
    setTimeout(() => {
      const bestMove = getBestMove(board, aiPos, playerPos, stats);
      const newAPos = bestMove;
      
      const { status, msg } = checkCollisionsAI(newAPos, playerPos, stats);
      
      setAiPos(newAPos);

      if (status === 'shield_hit') {
        setStats(s => ({ ...s, shields: s.shields - 1 }));
      } else if (status !== 'playing') {
        setGameStatus(status);
        setLoseMessage(msg);
        return;
      }

      // End of turn (Player + AI moved). Process map changes like bombs ticking.
      const { newBoard, explosionHappened, explosionSpots } = processTurnEndBoard(board);
      setBoard(newBoard);
      
      if (explosionHappened) {
        setExplosions(explosionSpots);
        setTimeout(() => setExplosions([]), 500); // Clear effect after animation

        // Check if player caught in explosion
        const playerHit = explosionSpots.some(e => e.r === playerPos.r && e.c === playerPos.c);
        if (playerHit) {
          if (stats.shields > 0) {
            setStats(s => ({ ...s, shields: s.shields - 1 }));
          } else {
            setGameStatus('lost');
            setLoseMessage('Caught in Bomb Explosion!');
            return;
          }
        }
        
        // Wait, what if AI caught in explosion?
        const aiHit = explosionSpots.some(e => e.r === newAPos.r && e.c === newAPos.c);
        if (aiHit) {
          // You could have AI die. The rules didn't explicitly specify AI dying from bombs. Let's let it die or survive. I'll just not kill it.
        }
      }

      setTurn('player');
      setTurnTimeLeft(15);
    }, 200); // Small delay to let player animation finish and feel more natural
  }, [board, aiPos, playerPos, stats, gameStatus]);

  useEffect(() => {
    if (turn === 'ai') {
      processAITurn();
    }
  }, [turn, processAITurn]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      switch (e.key) {
        case 'ArrowUp': handlePlayerMove({ r: -1, c: 0 }); break;
        case 'ArrowDown': handlePlayerMove({ r: 1, c: 0 }); break;
        case 'ArrowLeft': handlePlayerMove({ r: 0, c: -1 }); break;
        case 'ArrowRight': handlePlayerMove({ r: 0, c: 1 }); break;
        default: break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlePlayerMove]);

  if (board.length === 0) return <div>Loading...</div>;

  return (
    <div className="game-container">
      <div className="header">
        <h1>Cosmic Blockade</h1>
        <p style={{ color: 'var(--text-muted)' }}>Collect 2 diamonds and reach the finish (📦) to escape!</p>
      </div>

      <Stats 
        moves={stats.moves} 
        treasures={stats.treasures} 
        shields={stats.shields} 
        timeElapsed={elapsedTime}
        turnTimeLeft={turnTimeLeft}
        maxMoves={MAX_MOVES}
      />

      <GameBoard 
        board={board} 
        playerPos={playerPos} 
        aiPos={aiPos} 
        explosions={explosions}
      />

      <Controls handleMove={handlePlayerMove} handleRestart={initializeGame} />

      {gameStatus !== 'playing' && (
        <div className="modal-overlay">
          <div className={`modal-content ${gameStatus}`}>
            <h2>{gameStatus === 'won' ? 'Successful!' : 'Mission Failed'}</h2>
            <p>{gameStatus === 'won' ? 'You successfully escaped the blockade with the diamonds.' : loseMessage}</p>
            <button className="btn btn-primary" onClick={initializeGame} style={{ marginTop: '1.5rem', width: '100%', justifyContent: 'center' }}>
              Play Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

import React from 'react';
import { motion } from 'framer-motion';
import { ENTITIES, GRID_SIZE } from '../utils/dataStructures';
import { Shield, Sparkles, Target, Zap } from 'lucide-react';

const GameBoard = ({ board, playerPos, aiPos, explosions }) => {

  const renderEntity = (type, bombTimer = 0) => {
    switch (type) {
      case ENTITIES.TREASURE:
        return <div className="entity treasure">💎</div>;
      case ENTITIES.STAR:
        return <div className="entity star">⭐</div>;
      case ENTITIES.BOMB:
        return (
          <div className="entity bomb">
            💣
            <span className="timer">{bombTimer}</span>
          </div>
        );
      case ENTITIES.BLACK_HOLE:
        return <div className="entity black_hole"></div>;
      case ENTITIES.WALL:
        return <div className="entity wall"></div>;
      case ENTITIES.EXIT:
        return <div className="entity exit">📦</div>;
      default:
        return null;
    }
  };

  return (
    <div className="grid-wrapper">
      <div className="grid">
        {/* Render base cells and static entities */}
        {board.map((row, r) =>
          row.map((cell, c) => (
            <div key={`cell-${r}-${c}`} className="cell">
              {renderEntity(cell.type, cell.timer)}
              
              {/* Overlay explosion effect if this spot just exploded */}
              {explosions.some(e => e.r === r && e.c === c) && (
                <div className="explosion-effect"></div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Render Player and AI as floating entities for motion animations */}
      <motion.div
        className="entity player"
        initial={false}
        animate={{
          x: playerPos.c * 64 + 2, // 60px cell + 4px gap, +2 offset
          y: playerPos.r * 64 + 2
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        style={{ width: "56px", height: "56px" }}
      >
        👦
      </motion.div>

      <motion.div
        className="entity ai"
        initial={false}
        animate={{
          x: aiPos.c * 64 + 2,
          y: aiPos.r * 64 + 2
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        style={{ width: "56px", height: "56px" }}
      >
        A
      </motion.div>

    </div>
  );
};

export default GameBoard;

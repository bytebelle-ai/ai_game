import React from 'react';
import { Diamond, Shield, Activity, Clock } from 'lucide-react';
import { REQUIRED_TREASURES } from '../utils/dataStructures';

const formatTime = (seconds) => {
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
};

const Stats = ({ moves, treasures, shields, timeElapsed, turnTimeLeft, maxMoves }) => {
  return (
    <div className="stats-panel">
      <div className="stat-item">
        <Activity className="stat-icon" style={{ color: "var(--text-muted)" }} />
        <span>Moves: {moves} / {maxMoves}</span>
      </div>
      <div className="stat-item">
        <Clock className="stat-icon" style={{ color: "var(--text-muted)" }} />
        <span>Time: {formatTime(timeElapsed)}</span>
      </div>
      <div className="stat-item">
        <Clock className="stat-icon" style={{ color: "var(--ai-color)" }} />
        <span>Turn Timer: {turnTimeLeft}s</span>
      </div>
      <div className="stat-item">
        <Diamond className="stat-icon" style={{ color: "var(--treasure-color)" }} />
        <span>Diamonds: {treasures} / {REQUIRED_TREASURES}</span>
      </div>
      <div className="stat-item">
        <Shield className="stat-icon" style={{ color: "var(--star-color)" }} />
        <span>Shields: {shields}</span>
      </div>
    </div>
  );
};

export default Stats;

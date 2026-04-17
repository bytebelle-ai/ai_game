import React from 'react';
import { Diamond, Shield, Activity, HardDrive } from 'lucide-react';
import { REQUIRED_TREASURES } from '../utils/dataStructures';

const Stats = ({ moves, treasures, shields, aiAssist, setAiAssist }) => {
  return (
    <div className="stats-panel">
      <div className="stat-item">
        <Activity className="stat-icon" style={{ color: "var(--text-muted)" }} />
        <span>Moves: {moves}</span>
      </div>
      <div className="stat-item">
        <Diamond className="stat-icon" style={{ color: "var(--treasure-color)" }} />
        <span>Diamonds: {treasures} / {REQUIRED_TREASURES}</span>
      </div>
      <div className="stat-item">
        <Shield className="stat-icon" style={{ color: "var(--star-color)" }} />
        <span>Shields: {shields}</span>
      </div>
      
      {/* Settings / Toggles */}
      <div className="stat-item">
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem' }}>
          <input 
            type="checkbox" 
            checked={aiAssist} 
            onChange={(e) => setAiAssist(e.target.checked)} 
          />
          AI Hint
        </label>
      </div>
    </div>
  );
};

export default Stats;

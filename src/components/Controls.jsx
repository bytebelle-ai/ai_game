import React from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';

const Controls = ({ handleMove, handleRestart }) => {
  return (
    <div className="controls">
      <button className="btn" onClick={() => handleMove({ r: -1, c: 0 })} title="Up">
        <ArrowUp size={20} />
      </button>
      <button className="btn" onClick={() => handleMove({ r: 1, c: 0 })} title="Down">
        <ArrowDown size={20} />
      </button>
      <button className="btn" onClick={() => handleMove({ r: 0, c: -1 })} title="Left">
        <ArrowLeft size={20} />
      </button>
      <button className="btn" onClick={() => handleMove({ r: 0, c: 1 })} title="Right">
        <ArrowRight size={20} />
      </button>

      <button className="btn btn-primary" onClick={handleRestart} style={{ marginLeft: '2rem' }}>
        <RotateCcw size={20} /> Restart
      </button>
    </div>
  );
};

export default Controls;

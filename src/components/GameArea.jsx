import { useState, useRef, useEffect, useCallback } from 'react';
import './GameArea.css';

export default function GameArea({ position, currentPlayer, started, onStrike, onStart }) {
  const [flash, setFlash] = useState(null);
  const areaRef = useRef(null);

  const showFlash = useCallback((type) => {
    setFlash(type);
    setTimeout(() => setFlash(null), 400);
  }, []);

  useEffect(() => {
    window.__showFlash = showFlash;
    return () => { delete window.__showFlash; };
  }, [showFlash]);

  const barTop = position * 100;

  const handleClick = () => {
    if (!started) {
      onStart();
    } else {
      onStrike();
    }
  };

  return (
    <div className="game-area" ref={areaRef} onClick={handleClick}>
      <div className="ok-zone" />
      <div className="good-zone" />
      <div className="perfect-zone" />
      <div className="target-zone" />
      <div className="target-line" />

      <div
        className={`bar p${currentPlayer}-turn`}
        style={{ top: `calc(${barTop}% - 2px)` }}
      />

      {flash && (
        <div className={`hit-flash show ${flash}-flash`} />
      )}

      {!started && (
        <div className="start-overlay">
          <h2>Ready?</h2>
          <p>Click or press Space to stop the bar at the center</p>
          <button
            className="btn"
            onClick={(e) => { e.stopPropagation(); onStart(); }}
          >
            Start Game
          </button>
        </div>
      )}
    </div>
  );
}

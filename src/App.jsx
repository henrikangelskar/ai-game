import { useEffect, useCallback } from 'react';
import { useGame } from './hooks/useGame';
import Scoreboard from './components/Scoreboard';
import GameArea from './components/GameArea';
import Feedback from './components/Feedback';
import SpeedIndicator from './components/SpeedIndicator';
import WinOverlay from './components/WinOverlay';
import './App.css';

export default function App() {
  const game = useGame();

  const handleStrike = useCallback(() => {
    if (window.__showFlash) {
      const pos = game.position;
      const dist = Math.abs(pos - 0.5);
      if (dist <= 0.03) window.__showFlash('perfect');
      else if (dist <= 0.08) window.__showFlash('good');
      else if (dist <= 0.18) window.__showFlash('ok');
      else window.__showFlash('miss');
    }
    game.strike();
  }, [game]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (!game.started) {
          game.startGame();
        } else {
          handleStrike();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [game, handleStrike]);

  return (
    <div className="container">
      <h1 className="title">Middle Strike</h1>
      <p className="subtitle">Hit the center. Don't miss.</p>

      <Scoreboard scores={game.scores} currentPlayer={game.currentPlayer} />

      <div className={`turn-indicator p${game.currentPlayer}`}>
        Player {game.currentPlayer}'s Turn
      </div>

      <GameArea
        position={game.position}
        currentPlayer={game.currentPlayer}
        started={game.started}
        onStrike={handleStrike}
        onStart={game.startGame}
      />

      <Feedback feedback={game.feedback} />

      <SpeedIndicator
        speed={game.speed}
        baseSpeed={game.BASE_SPEED}
        maxSpeed={game.MAX_SPEED}
        round={game.round}
        totalRounds={game.TOTAL_ROUNDS}
      />

      <div className="controls-hint">
        Click the game area or press <strong>Space</strong> to strike
      </div>

      <WinOverlay
        winner={game.winner}
        scores={game.scores}
        onRestart={game.resetGame}
      />
    </div>
  );
}

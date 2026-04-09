import './Scoreboard.css';

export default function Scoreboard({ scores, currentPlayer }) {
  return (
    <div className="scoreboard">
      <div className={`player-score p1 ${currentPlayer === 1 ? 'active' : ''}`}>
        <div className="player-label">Player 1</div>
        <div className="score-value">{scores[0]}</div>
      </div>
      <div className="vs">VS</div>
      <div className={`player-score p2 ${currentPlayer === 2 ? 'active' : ''}`}>
        <div className="player-label">Player 2</div>
        <div className="score-value">{scores[1]}</div>
      </div>
    </div>
  );
}

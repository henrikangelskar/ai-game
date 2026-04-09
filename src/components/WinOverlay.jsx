import './WinOverlay.css';

export default function WinOverlay({ winner, scores, onRestart }) {
  if (!winner) return null;

  return (
    <div className="win-overlay visible">
      <h2 className={`p${winner}-win`}>Player {winner} Wins!</h2>
      <div className="final-score">{scores[0]} – {scores[1]}</div>
      <button className="btn" onClick={onRestart}>Play Again</button>
    </div>
  );
}

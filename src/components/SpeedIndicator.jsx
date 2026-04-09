import './SpeedIndicator.css';

export default function SpeedIndicator({ speed, baseSpeed, maxSpeed, round, totalRounds }) {
  const displaySpeed = speed / baseSpeed;
  const speedPercent = Math.min(((speed - baseSpeed) / (maxSpeed - baseSpeed)) * 100, 100);

  return (
    <>
      <div className="info-row">
        <span className="round-label">Round {round} / {totalRounds}</span>
        <span>Speed: {displaySpeed.toFixed(1)}x</span>
      </div>
      <div className="speed-bar-container">
        <div className="speed-bar-fill" style={{ width: `${speedPercent}%` }} />
      </div>
    </>
  );
}

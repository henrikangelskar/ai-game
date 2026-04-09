import './Feedback.css';

const labels = {
  perfect: 'PERFECT',
  good: 'GOOD',
  ok: 'OK',
  miss: 'MISS',
};

export default function Feedback({ feedback }) {
  if (!feedback) return <div className="feedback" />;

  const { type, points } = feedback;

  return (
    <div className={`feedback ${type}`}>
      {labels[type]}!{' '}
      <span className="points">+{points}</span>
    </div>
  );
}

import './Feedback.css';

const labels = {
  perfect: 'PERFECT!',
  good: 'GOOD!',
  miss: 'MISS!',
};

export default function Feedback({ type }) {
  if (!type) return <div className="feedback" />;

  return (
    <div className={`feedback ${type}`}>
      {labels[type]}
    </div>
  );
}

'use client';

const messages = [
  'Analyzing your meal...',
  'Identifying food items...',
  'Estimating portions...',
  'Calculating nutrition...',
];

export default function LoadingAnalysis() {
  return (
    <div className="loading-analysis animate-fade-in">
      <div className="loading-icon">🍽️</div>

      <div className="loading-dots">
        <div className="loading-dot" />
        <div className="loading-dot" />
        <div className="loading-dot" />
      </div>

      <div>
        <div className="loading-text">{messages[Math.floor(Math.random() * messages.length)]}</div>
        <div className="loading-subtext mt-2">This usually takes a few seconds</div>
      </div>
    </div>
  );
}

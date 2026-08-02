'use client';

interface DailyProgressProps {
  current: number;
  goal: number;
  label: string;
  color: string;
  colorClass: string;
  unit?: string;
}

export default function DailyProgress({
  current,
  goal,
  label,
  color,
  colorClass,
  unit = 'kcal',
}: DailyProgressProps) {
  const percentage = Math.min((current / goal) * 100, 100);
  const isOver = current > goal;

  return (
    <div className="daily-progress">
      <div className="daily-progress-header">
        <span className="daily-progress-label" style={{ color }}>{label}</span>
        <div className="daily-progress-values">
          <span className="daily-progress-current" style={{ color: isOver ? 'var(--accent-danger)' : color }}>
            {current.toLocaleString()}
          </span>
          <span className="daily-progress-divider">/</span>
          <span className="daily-progress-goal">{goal.toLocaleString()} {unit}</span>
        </div>
      </div>
      <div className="progress-bar">
        <div
          className={`progress-bar-fill ${colorClass}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

'use client';

interface MacroRingProps {
  current: number;
  goal: number;
  label: string;
  color: string;
  size?: 'sm' | 'lg';
  unit?: string;
}

export default function MacroRings({
  calories,
  protein,
  carbs,
  fat,
  goals,
}: {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  goals: { calories: number; protein: number; carbs: number; fat: number };
}) {
  return (
    <div className="animate-scale-in">
      {/* Main calorie ring */}
      <div className="calorie-ring-container mb-2">
        <SingleRing
          current={calories}
          goal={goals.calories}
          label="Calories"
          color="var(--color-calories)"
          size="lg"
          unit="kcal"
        />
      </div>

      {/* Macro rings */}
      <div className="macro-rings-container">
        <SingleRing
          current={protein}
          goal={goals.protein}
          label="Protein"
          color="var(--color-protein)"
          unit="g"
        />
        <SingleRing
          current={carbs}
          goal={goals.carbs}
          label="Carbs"
          color="var(--color-carbs)"
          unit="g"
        />
        <SingleRing
          current={fat}
          goal={goals.fat}
          label="Fat"
          color="var(--color-fat)"
          unit="g"
        />
      </div>
    </div>
  );
}

function SingleRing({ current, goal, label, color, size = 'sm', unit = 'g' }: MacroRingProps) {
  const isLarge = size === 'lg';
  const svgSize = isLarge ? 120 : 72;
  const strokeWidth = isLarge ? 8 : 5;
  const radius = (svgSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(current / goal, 1);
  const offset = circumference - progress * circumference;

  return (
    <div className={isLarge ? 'calorie-ring-wrapper' : 'macro-ring'}>
      <div className={isLarge ? '' : 'macro-ring-wrapper'} style={isLarge ? { position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' } : undefined}>
        <svg
          className="macro-ring-svg"
          width={svgSize}
          height={svgSize}
          viewBox={`0 0 ${svgSize} ${svgSize}`}
        >
          <circle
            className="macro-ring-bg"
            cx={svgSize / 2}
            cy={svgSize / 2}
            r={radius}
            strokeWidth={strokeWidth}
          />
          <circle
            className="macro-ring-progress"
            cx={svgSize / 2}
            cy={svgSize / 2}
            r={radius}
            strokeWidth={strokeWidth}
            stroke={color}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        {isLarge && (
          <div className="calorie-ring-center">
            <span className="calorie-ring-value">{current.toLocaleString()}</span>
            <span className="calorie-ring-unit">{unit}</span>
          </div>
        )}
        {!isLarge && (
          <div className="macro-ring-center">
            <span className="macro-ring-value" style={{ fontSize: '0.75rem' }}>
              {current}
            </span>
          </div>
        )}
      </div>
      <div style={{ textAlign: 'center' }}>
        <div className="macro-ring-label" style={{ color }}>{label}</div>
        {isLarge && (
          <div className="calorie-ring-goal">of {goal.toLocaleString()} {unit}</div>
        )}
        {!isLarge && (
          <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-tertiary)' }}>
            {current}/{goal}{unit}
          </div>
        )}
      </div>
    </div>
  );
}

'use client';

import type { Meal } from '@/types';

const mealTypeEmoji: Record<string, string> = {
  breakfast: '🌅',
  lunch: '☀️',
  dinner: '🌙',
  snack: '🍿',
};

interface MealCardProps {
  meal: Meal;
  onClick?: () => void;
}

export default function MealCard({ meal, onClick }: MealCardProps) {
  const totalCalories = meal.items.reduce((sum, item) => sum + item.calories, 0);
  const totalProtein = meal.items.reduce((sum, item) => sum + item.protein_g, 0);
  const totalCarbs = meal.items.reduce((sum, item) => sum + item.carbs_g, 0);
  const totalFat = meal.items.reduce((sum, item) => sum + item.fat_g, 0);

  const time = new Date(meal.logged_at).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const itemNames = meal.items.map((i) => i.food_name).join(', ');

  return (
    <div className="meal-card" onClick={onClick} role="button" tabIndex={0}>
      {meal.photo_url ? (
        <img src={meal.photo_url} alt={itemNames} className="meal-card-thumb" />
      ) : (
        <div className="meal-card-thumb-placeholder">
          {mealTypeEmoji[meal.meal_type] || '🍽️'}
        </div>
      )}

      <div className="meal-card-info">
        <div className="meal-card-title">
          {meal.meal_type.charAt(0).toUpperCase() + meal.meal_type.slice(1)}
        </div>
        <div className="meal-card-meta">
          {time} · {itemNames.length > 40 ? itemNames.substring(0, 40) + '...' : itemNames}
        </div>
        <div className="meal-card-macros">
          <span className="meal-card-macro">
            <span className="meal-card-macro-dot" style={{ background: 'var(--color-protein)' }} />
            {totalProtein.toFixed(0)}g P
          </span>
          <span className="meal-card-macro">
            <span className="meal-card-macro-dot" style={{ background: 'var(--color-carbs)' }} />
            {totalCarbs.toFixed(0)}g C
          </span>
          <span className="meal-card-macro">
            <span className="meal-card-macro-dot" style={{ background: 'var(--color-fat)' }} />
            {totalFat.toFixed(0)}g F
          </span>
        </div>
      </div>

      <div className="meal-card-calories">{totalCalories}</div>
    </div>
  );
}

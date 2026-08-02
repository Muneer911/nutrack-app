'use client';

import type { MealItem } from '@/types';

interface FoodItemEditorProps {
  items: MealItem[];
  onChange: (items: MealItem[]) => void;
}

export default function FoodItemEditor({ items, onChange }: FoodItemEditorProps) {
  const updateItem = (index: number, field: keyof MealItem, value: string | number | boolean) => {
    const updated = [...items];
    updated[index] = {
      ...updated[index],
      [field]: value,
      is_user_corrected: true,
    };
    onChange(updated);
  };

  const removeItem = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const addItem = () => {
    onChange([
      ...items,
      {
        food_name: 'New Item',
        quantity: '1 serving',
        calories: 0,
        protein_g: 0,
        carbs_g: 0,
        fat_g: 0,
        is_ai_estimate: false,
        is_user_corrected: false,
      },
    ]);
  };

  const totalCalories = items.reduce((sum, item) => sum + item.calories, 0);
  const totalProtein = items.reduce((sum, item) => sum + item.protein_g, 0);
  const totalCarbs = items.reduce((sum, item) => sum + item.carbs_g, 0);
  const totalFat = items.reduce((sum, item) => sum + item.fat_g, 0);

  return (
    <div className="flex flex-col gap-3">
      {/* Totals summary */}
      <div className="card-accent">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold">Meal Total</span>
          <span style={{ fontSize: 'var(--font-lg)', fontWeight: 800, color: 'var(--accent-primary)' }}>
            {totalCalories} kcal
          </span>
        </div>
        <div className="flex gap-4" style={{ fontSize: 'var(--font-xs)' }}>
          <span style={{ color: 'var(--color-protein)' }}>P: {totalProtein.toFixed(1)}g</span>
          <span style={{ color: 'var(--color-carbs)' }}>C: {totalCarbs.toFixed(1)}g</span>
          <span style={{ color: 'var(--color-fat)' }}>F: {totalFat.toFixed(1)}g</span>
        </div>
      </div>

      {/* Item list */}
      <div className="stagger-children flex flex-col gap-2">
        {items.map((item, index) => (
          <div key={index} className="food-item-row">
            <div className="food-item-info">
              <input
                className="input-inline"
                value={item.food_name}
                onChange={(e) => updateItem(index, 'food_name', e.target.value)}
                style={{ width: '100%', textAlign: 'left', fontWeight: 600, fontSize: 'var(--font-base)' }}
              />
              <input
                className="input-inline"
                value={item.quantity}
                onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                style={{ width: '100%', textAlign: 'left', fontSize: 'var(--font-xs)', color: 'var(--text-secondary)' }}
              />
              <div className="food-item-macros-grid mt-2">
                <div className="food-item-macro-input">
                  <label className="food-item-macro-label" style={{ color: 'var(--color-calories)' }}>Cal</label>
                  <input
                    className="input-inline"
                    type="number"
                    value={item.calories}
                    onChange={(e) => updateItem(index, 'calories', parseInt(e.target.value) || 0)}
                    style={{ width: '60px' }}
                  />
                </div>
                <div className="food-item-macro-input">
                  <label className="food-item-macro-label" style={{ color: 'var(--color-protein)' }}>Pro</label>
                  <input
                    className="input-inline"
                    type="number"
                    step="0.1"
                    value={item.protein_g}
                    onChange={(e) => updateItem(index, 'protein_g', parseFloat(e.target.value) || 0)}
                    style={{ width: '60px' }}
                  />
                </div>
                <div className="food-item-macro-input">
                  <label className="food-item-macro-label" style={{ color: 'var(--color-carbs)' }}>Carb</label>
                  <input
                    className="input-inline"
                    type="number"
                    step="0.1"
                    value={item.carbs_g}
                    onChange={(e) => updateItem(index, 'carbs_g', parseFloat(e.target.value) || 0)}
                    style={{ width: '60px' }}
                  />
                </div>
                <div className="food-item-macro-input">
                  <label className="food-item-macro-label" style={{ color: 'var(--color-fat)' }}>Fat</label>
                  <input
                    className="input-inline"
                    type="number"
                    step="0.1"
                    value={item.fat_g}
                    onChange={(e) => updateItem(index, 'fat_g', parseFloat(e.target.value) || 0)}
                    style={{ width: '60px' }}
                  />
                </div>
              </div>
            </div>
            <button
              className="food-item-delete"
              onClick={() => removeItem(index)}
              aria-label="Remove item"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* Add item button */}
      <button className="btn btn-secondary w-full" onClick={addItem}>
        + Add Item
      </button>
    </div>
  );
}

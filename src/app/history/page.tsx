'use client';

import { useState, useEffect, useMemo } from 'react';
import MealCard from '@/components/MealCard';
import DailyProgress from '@/components/DailyProgress';
import type { Meal, MacroGoals } from '@/types';

const DEFAULT_GOALS: MacroGoals = {
  calories: 2000,
  protein: 150,
  carbs: 250,
  fat: 65,
};

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function HistoryPage() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [allMeals, setAllMeals] = useState<Meal[]>([]);
  const [goals] = useState<MacroGoals>(DEFAULT_GOALS);

  useEffect(() => {
    const stored = localStorage.getItem('nutrack_meals');
    if (stored) {
      setAllMeals(JSON.parse(stored));
    }
  }, []);

  // Filter meals for the selected date
  const dayMeals = useMemo(() => {
    return allMeals.filter(
      (m) => new Date(m.logged_at).toDateString() === selectedDate.toDateString()
    );
  }, [allMeals, selectedDate]);

  // Calculate day totals
  const dayTotals = useMemo(() => {
    return dayMeals.reduce(
      (acc, meal) => {
        meal.items.forEach((item) => {
          acc.calories += item.calories;
          acc.protein += item.protein_g;
          acc.carbs += item.carbs_g;
          acc.fat += item.fat_g;
        });
        return acc;
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }, [dayMeals]);

  // Calculate weekly data for the bar chart
  const weeklyData = useMemo(() => {
    const data = [];
    const startOfWeek = new Date(selectedDate);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());

    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(day.getDate() + i);
      const dayStr = day.toDateString();

      const dayTotal = allMeals
        .filter((m) => new Date(m.logged_at).toDateString() === dayStr)
        .reduce((sum, meal) => sum + meal.items.reduce((s, item) => s + item.calories, 0), 0);

      data.push({
        label: DAY_LABELS[i],
        calories: dayTotal,
        isToday: day.toDateString() === new Date().toDateString(),
        isSelected: day.toDateString() === selectedDate.toDateString(),
      });
    }
    return data;
  }, [allMeals, selectedDate]);

  const maxCalories = Math.max(goals.calories, ...weeklyData.map((d) => d.calories));

  const isToday = selectedDate.toDateString() === new Date().toDateString();

  function goToPrevDay() {
    const prev = new Date(selectedDate);
    prev.setDate(prev.getDate() - 1);
    setSelectedDate(prev);
  }

  function goToNextDay() {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + 1);
    setSelectedDate(next);
  }

  function handleDeleteMeal(mealId: string) {
    const updated = allMeals.filter((m) => m.id !== mealId);
    setAllMeals(updated);
    localStorage.setItem('nutrack_meals', JSON.stringify(updated));
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="page-header animate-fade-in">
        <div>
          <div className="page-title">History</div>
          <div className="page-subtitle">Track your nutrition journey</div>
        </div>
      </div>

      {/* Date navigation */}
      <div className="date-nav animate-fade-in">
        <button className="date-nav-btn" onClick={goToPrevDay}>←</button>
        <div className="date-nav-label">
          {selectedDate.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'long',
            day: 'numeric',
          })}
          {isToday && <span className="date-today-badge">Today</span>}
        </div>
        <button className="date-nav-btn" onClick={goToNextDay}>→</button>
      </div>

      {/* Weekly Bar Chart */}
      <div className="card animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <div className="section-title" style={{ marginBottom: 'var(--space-2)' }}>Weekly Overview</div>
        <div className="weekly-chart">
          {weeklyData.map((day, i) => (
            <div key={i} className="weekly-bar-col">
              <div className="weekly-bar-value">{day.calories > 0 ? day.calories : ''}</div>
              <div
                className={`weekly-bar ${day.calories > goals.calories ? 'over-goal' : ''}`}
                style={{
                  height: `${maxCalories > 0 ? (day.calories / maxCalories) * 100 : 0}%`,
                  opacity: day.isSelected ? 1 : 0.5,
                }}
              />
              <div
                className="weekly-bar-label"
                style={{
                  color: day.isToday ? 'var(--accent-primary)' : undefined,
                  fontWeight: day.isToday ? 700 : undefined,
                }}
              >
                {day.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Day Summary */}
      <div className="card flex flex-col gap-4 animate-fade-in" style={{ animationDelay: '0.15s' }}>
        <div className="section-title" style={{ marginBottom: 0 }}>Day Summary</div>
        <DailyProgress
          current={dayTotals.calories}
          goal={goals.calories}
          label="Calories"
          color="var(--color-calories)"
          colorClass="calories"
        />
        <DailyProgress
          current={Math.round(dayTotals.protein)}
          goal={goals.protein}
          label="Protein"
          color="var(--color-protein)"
          colorClass="protein"
          unit="g"
        />
        <DailyProgress
          current={Math.round(dayTotals.carbs)}
          goal={goals.carbs}
          label="Carbs"
          color="var(--color-carbs)"
          colorClass="carbs"
          unit="g"
        />
        <DailyProgress
          current={Math.round(dayTotals.fat)}
          goal={goals.fat}
          label="Fat"
          color="var(--color-fat)"
          colorClass="fat"
          unit="g"
        />
      </div>

      {/* Meals for the Day */}
      <div className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <div className="section-title">Meals</div>
        {dayMeals.length > 0 ? (
          <div className="stagger-children flex flex-col gap-2">
            {dayMeals.map((meal) => (
              <div key={meal.id} style={{ position: 'relative' }}>
                <MealCard meal={meal} />
                <button
                  className="food-item-delete"
                  style={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    zIndex: 2,
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteMeal(meal.id);
                  }}
                  aria-label="Delete meal"
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <div className="empty-state-title">No meals logged</div>
            <div className="empty-state-text">
              {isToday
                ? 'No meals logged today yet. Tap + to get started!'
                : 'No meals were logged on this day.'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

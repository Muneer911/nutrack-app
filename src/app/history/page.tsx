'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import MealCard from '@/components/MealCard';
import DailyProgress from '@/components/DailyProgress';
import { getCurrentUser, getUserProfile, getMealsForDate, getMealsForRange, deleteMeal } from '@/lib/supabase';
import type { Meal, MacroGoals } from '@/types';
import type { User } from '@supabase/supabase-js';

const DEFAULT_GOALS: MacroGoals = {
  calories: 2000,
  protein: 150,
  carbs: 200,
  fat: 65,
};

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function HistoryPage() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [user, setUser] = useState<User | null>(null);
  const [dayMeals, setDayMeals] = useState<Meal[]>([]);
  const [weeklyMeals, setWeeklyMeals] = useState<Meal[]>([]);
  const [goals, setGoals] = useState<MacroGoals>(DEFAULT_GOALS);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);

      if (currentUser) {
        // Load profile goals
        const profile = await getUserProfile();
        if (profile) {
          setGoals({
            calories: profile.daily_calorie_goal || DEFAULT_GOALS.calories,
            protein: profile.daily_protein_goal || DEFAULT_GOALS.protein,
            carbs: profile.daily_carbs_goal || DEFAULT_GOALS.carbs,
            fat: profile.daily_fat_goal || DEFAULT_GOALS.fat,
          });
        }

        // Selected day date string
        const dateStr = selectedDate.toISOString().split('T')[0];
        const mealsForDay = await getMealsForDate(dateStr);
        setDayMeals(mealsForDay as Meal[]);

        // Weekly range for chart
        const startOfWeek = new Date(selectedDate);
        startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(endOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);

        const rangeMeals = await getMealsForRange(startOfWeek.toISOString(), endOfWeek.toISOString());
        setWeeklyMeals(rangeMeals as Meal[]);
      } else {
        // Fallback to localStorage
        const stored = localStorage.getItem('nutrack_meals');
        if (stored) {
          const allMeals: Meal[] = JSON.parse(stored);
          const filterDayStr = selectedDate.toDateString();
          setDayMeals(allMeals.filter((m) => new Date(m.logged_at).toDateString() === filterDayStr));
          setWeeklyMeals(allMeals);
        }
      }
    } catch (err) {
      console.error('Error loading history:', err);
    }
    setLoading(false);
  }, [selectedDate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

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

      const dayTotal = weeklyMeals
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
  }, [weeklyMeals, selectedDate]);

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

  async function handleDeleteMeal(mealId: string) {
    if (confirm('Are you sure you want to delete this meal?')) {
      try {
        if (user) {
          await deleteMeal(mealId);
        } else {
          const stored = localStorage.getItem('nutrack_meals');
          if (stored) {
            const allMeals: Meal[] = JSON.parse(stored);
            const updated = allMeals.filter((m) => m.id !== mealId);
            localStorage.setItem('nutrack_meals', JSON.stringify(updated));
          }
        }
        loadData();
      } catch (err) {
        console.error('Error deleting meal:', err);
      }
    }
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
        {loading ? (
          <div className="card text-center" style={{ padding: 'var(--space-6)', color: 'var(--text-tertiary)' }}>
            Loading meals...
          </div>
        ) : dayMeals.length > 0 ? (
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

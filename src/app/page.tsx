'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import MacroRings from '@/components/MacroRings';
import DailyProgress from '@/components/DailyProgress';
import MealCard from '@/components/MealCard';
import type { Meal, MacroGoals } from '@/types';

// Default goals (will be loaded from profile later)
const DEFAULT_GOALS: MacroGoals = {
  calories: 2000,
  protein: 150,
  carbs: 250,
  fat: 65,
};

export default function HomePage() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [goals] = useState<MacroGoals>(DEFAULT_GOALS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTodaysMeals();
  }, []);

  async function loadTodaysMeals() {
    setIsLoading(true);
    try {
      // Try loading from localStorage (works without Supabase)
      const stored = localStorage.getItem('nutrack_meals');
      if (stored) {
        const allMeals: Meal[] = JSON.parse(stored);
        const today = new Date().toDateString();
        const todaysMeals = allMeals.filter(
          (m) => new Date(m.logged_at).toDateString() === today
        );
        setMeals(todaysMeals);
      }
    } catch (err) {
      console.error('Error loading meals:', err);
    }
    setIsLoading(false);
  }

  // Calculate daily totals
  const totals = meals.reduce(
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

  const remaining = Math.max(0, goals.calories - totals.calories);
  const greeting = getGreeting();

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="page-header animate-fade-in">
        <div>
          <div className="page-title">
            <span style={{ 
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-primary-light))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              fontWeight: 900,
              fontSize: 'var(--font-2xl)',
              letterSpacing: '-0.03em'
            }}>
              Nutrack
            </span>
          </div>
          <div className="page-subtitle">{greeting}</div>
        </div>
        <div style={{ fontSize: 'var(--font-xs)', color: 'var(--text-tertiary)' }}>
          {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
        </div>
      </div>

      {/* Calorie & Macro Rings */}
      <div className="card-glass">
        <MacroRings
          calories={totals.calories}
          protein={Math.round(totals.protein)}
          carbs={Math.round(totals.carbs)}
          fat={Math.round(totals.fat)}
          goals={goals}
        />
        <div className="text-center mt-4" style={{ fontSize: 'var(--font-sm)', color: 'var(--text-secondary)' }}>
          <span style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>{remaining.toLocaleString()}</span> kcal remaining today
        </div>
      </div>

      {/* Progress Bars */}
      <div className="card flex flex-col gap-4 animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <DailyProgress
          current={totals.calories}
          goal={goals.calories}
          label="Calories"
          color="var(--color-calories)"
          colorClass="calories"
        />
        <DailyProgress
          current={Math.round(totals.protein)}
          goal={goals.protein}
          label="Protein"
          color="var(--color-protein)"
          colorClass="protein"
          unit="g"
        />
        <DailyProgress
          current={Math.round(totals.carbs)}
          goal={goals.carbs}
          label="Carbs"
          color="var(--color-carbs)"
          colorClass="carbs"
          unit="g"
        />
        <DailyProgress
          current={Math.round(totals.fat)}
          goal={goals.fat}
          label="Fat"
          color="var(--color-fat)"
          colorClass="fat"
          unit="g"
        />
      </div>

      {/* Log Meal CTA */}
      <Link href="/log" className="animate-fade-in" style={{ animationDelay: '0.2s', textDecoration: 'none' }}>
        <div className="card-accent" style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 'var(--space-4)',
          cursor: 'pointer',
          transition: 'all var(--transition-base)',
        }}>
          <div style={{ 
            width: 48, 
            height: 48, 
            borderRadius: '50%', 
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-primary-light))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.5rem',
            flexShrink: 0,
          }}>
            📸
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 'var(--font-md)' }}>Log a Meal</div>
            <div style={{ fontSize: 'var(--font-sm)', color: 'var(--text-secondary)' }}>
              Snap a photo and let AI do the counting
            </div>
          </div>
          <div style={{ marginLeft: 'auto', fontSize: '1.2rem', color: 'var(--text-tertiary)' }}>→</div>
        </div>
      </Link>

      {/* Recent Meals */}
      <div className="animate-fade-in" style={{ animationDelay: '0.3s' }}>
        <div className="section-title">Today&apos;s Meals</div>
        {isLoading ? (
          <div className="card" style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--text-tertiary)' }}>
            Loading...
          </div>
        ) : meals.length > 0 ? (
          <div className="stagger-children flex flex-col gap-2">
            {meals.map((meal) => (
              <MealCard key={meal.id} meal={meal} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">🍽️</div>
            <div className="empty-state-title">No meals logged today</div>
            <div className="empty-state-text">
              Tap the + button below to snap a photo of your first meal
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning ☀️';
  if (hour < 17) return 'Good afternoon 🌤️';
  return 'Good evening 🌙';
}

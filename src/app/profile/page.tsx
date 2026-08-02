'use client';

import { useState, useEffect } from 'react';
import type { MacroGoals, Meal } from '@/types';

const DEFAULT_GOALS: MacroGoals = {
  calories: 2000,
  protein: 150,
  carbs: 250,
  fat: 65,
};

export default function ProfilePage() {
  const [goals, setGoals] = useState<MacroGoals>(DEFAULT_GOALS);
  const [saved, setSaved] = useState(false);
  const [stats, setStats] = useState({ totalMeals: 0, daysTracked: 0 });

  useEffect(() => {
    // Load saved goals
    const savedGoals = localStorage.getItem('nutrack_goals');
    if (savedGoals) {
      setGoals(JSON.parse(savedGoals));
    }

    // Compute stats
    const stored = localStorage.getItem('nutrack_meals');
    if (stored) {
      const meals: Meal[] = JSON.parse(stored);
      const uniqueDays = new Set(meals.map((m) => new Date(m.logged_at).toDateString()));
      setStats({ totalMeals: meals.length, daysTracked: uniqueDays.size });
    }
  }, []);

  function handleSaveGoals() {
    localStorage.setItem('nutrack_goals', JSON.stringify(goals));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleClearData() {
    if (confirm('Are you sure you want to clear all meal data? This cannot be undone.')) {
      localStorage.removeItem('nutrack_meals');
      setStats({ totalMeals: 0, daysTracked: 0 });
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="page-header animate-fade-in">
        <div>
          <div className="page-title">Profile</div>
          <div className="page-subtitle">Your goals & settings</div>
        </div>
      </div>

      {/* Avatar & Stats */}
      <div className="card-glass animate-fade-in profile-section">
        <div className="profile-avatar">N</div>
        <div className="text-center mt-4">
          <div style={{ fontSize: 'var(--font-lg)', fontWeight: 700 }}>Nutrack User</div>
          <div style={{ fontSize: 'var(--font-sm)', color: 'var(--text-secondary)', marginTop: 4 }}>
            Tracking since {new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
          </div>
        </div>

        {/* Quick stats */}
        <div className="flex gap-4 mt-6" style={{ justifyContent: 'center' }}>
          <div className="text-center">
            <div style={{ fontSize: 'var(--font-2xl)', fontWeight: 800, color: 'var(--accent-primary)' }}>
              {stats.totalMeals}
            </div>
            <div className="text-xs text-secondary">Meals Logged</div>
          </div>
          <div style={{ width: 1, background: 'var(--border-subtle)' }} />
          <div className="text-center">
            <div style={{ fontSize: 'var(--font-2xl)', fontWeight: 800, color: 'var(--accent-primary)' }}>
              {stats.daysTracked}
            </div>
            <div className="text-xs text-secondary">Days Tracked</div>
          </div>
        </div>
      </div>

      {/* Daily Goals */}
      <div className="card animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <div className="section-title">Daily Goals</div>

        <div className="goal-input-grid">
          <div className="goal-input-item">
            <label className="goal-input-label" style={{ color: 'var(--color-calories)' }}>
              🔥 Calories
            </label>
            <input
              className="goal-input-field"
              type="number"
              value={goals.calories}
              onChange={(e) => setGoals({ ...goals, calories: parseInt(e.target.value) || 0 })}
            />
            <span className="goal-input-unit">kcal</span>
          </div>

          <div className="goal-input-item">
            <label className="goal-input-label" style={{ color: 'var(--color-protein)' }}>
              💪 Protein
            </label>
            <input
              className="goal-input-field"
              type="number"
              value={goals.protein}
              onChange={(e) => setGoals({ ...goals, protein: parseInt(e.target.value) || 0 })}
            />
            <span className="goal-input-unit">grams</span>
          </div>

          <div className="goal-input-item">
            <label className="goal-input-label" style={{ color: 'var(--color-carbs)' }}>
              🌾 Carbs
            </label>
            <input
              className="goal-input-field"
              type="number"
              value={goals.carbs}
              onChange={(e) => setGoals({ ...goals, carbs: parseInt(e.target.value) || 0 })}
            />
            <span className="goal-input-unit">grams</span>
          </div>

          <div className="goal-input-item">
            <label className="goal-input-label" style={{ color: 'var(--color-fat)' }}>
              🥑 Fat
            </label>
            <input
              className="goal-input-field"
              type="number"
              value={goals.fat}
              onChange={(e) => setGoals({ ...goals, fat: parseInt(e.target.value) || 0 })}
            />
            <span className="goal-input-unit">grams</span>
          </div>
        </div>

        <button className="btn btn-primary w-full mt-4" onClick={handleSaveGoals}>
          {saved ? '✓ Saved!' : 'Save Goals'}
        </button>
      </div>

      {/* Data Management */}
      <div className="card animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <div className="section-title">Data</div>
        <p style={{ fontSize: 'var(--font-sm)', color: 'var(--text-secondary)', marginBottom: 'var(--space-4)' }}>
          Your meal data is stored locally on this device. Connect Supabase for cloud sync.
        </p>
        <button className="btn btn-danger w-full" onClick={handleClearData}>
          🗑️ Clear All Meal Data
        </button>
      </div>

      {/* App Info */}
      <div className="text-center mb-6 animate-fade-in" style={{ animationDelay: '0.3s' }}>
        <div style={{
          fontSize: 'var(--font-lg)',
          fontWeight: 900,
          letterSpacing: '-0.03em',
          background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-primary-light))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>
          Nutrack
        </div>
        <div className="text-xs text-tertiary mt-2">
          AI-Powered Nutrition Tracking · v1.0.0
        </div>
      </div>
    </div>
  );
}

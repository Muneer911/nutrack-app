'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser, getUserProfile, upsertProfile, signOutUser, getMealsForRange } from '@/lib/supabase';
import type { MacroGoals } from '@/types';
import type { User } from '@supabase/supabase-js';

const DEFAULT_GOALS: MacroGoals = {
  calories: 2000,
  protein: 150,
  carbs: 200,
  fat: 65,
};

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [fullName, setFullName] = useState('');
  const [goals, setGoals] = useState<MacroGoals>(DEFAULT_GOALS);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalMeals: 0, daysTracked: 0 });

  useEffect(() => {
    loadProfileData();
  }, []);

  async function loadProfileData() {
    setLoading(true);
    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);

      if (currentUser) {
        const profile = await getUserProfile();
        if (profile) {
          setFullName(profile.full_name || '');
          setGoals({
            calories: profile.daily_calorie_goal || DEFAULT_GOALS.calories,
            protein: profile.daily_protein_goal || DEFAULT_GOALS.protein,
            carbs: profile.daily_carbs_goal || DEFAULT_GOALS.carbs,
            fat: profile.daily_fat_goal || DEFAULT_GOALS.fat,
          });
        } else if (currentUser.user_metadata?.full_name) {
          setFullName(currentUser.user_metadata.full_name);
        }

        // Compute stats for range
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const meals = await getMealsForRange(thirtyDaysAgo.toISOString(), new Date().toISOString());
        const uniqueDays = new Set(meals.map((m) => new Date(m.logged_at).toDateString()));
        setStats({ totalMeals: meals.length, daysTracked: uniqueDays.size });
      }
    } catch (err) {
      console.error('Error loading profile:', err);
    }
    setLoading(false);
  }

  async function handleSaveGoals() {
    if (!user) {
      router.push('/auth?redirect=/profile');
      return;
    }

    try {
      await upsertProfile({
        full_name: fullName,
        daily_calorie_goal: goals.calories,
        daily_protein_goal: goals.protein,
        daily_carbs_goal: goals.carbs,
        daily_fat_goal: goals.fat,
      });

      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error('Failed to save profile:', err);
      alert('Failed to save goals to Supabase.');
    }
  }

  async function handleSignOut() {
    await signOutUser();
    setUser(null);
    router.push('/auth');
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="page-header animate-fade-in">
        <div>
          <div className="page-title">Profile</div>
          <div className="page-subtitle">Your goals & account settings</div>
        </div>
      </div>

      {/* Avatar & User Status */}
      <div className="card-glass animate-fade-in profile-section">
        <div className="profile-avatar">
          {fullName ? fullName.charAt(0).toUpperCase() : user?.email ? user.email.charAt(0).toUpperCase() : 'N'}
        </div>
        <div className="text-center mt-4">
          <div style={{ fontSize: 'var(--font-lg)', fontWeight: 700 }}>
            {fullName || user?.email?.split('@')[0] || 'Guest User'}
          </div>
          <div style={{ fontSize: 'var(--font-sm)', color: 'var(--text-secondary)', marginTop: 4 }}>
            {user ? user.email : 'Not signed in'}
          </div>
        </div>

        {user ? (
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
        ) : (
          <div className="text-center mt-4">
            <button className="btn btn-primary btn-sm" onClick={() => router.push('/auth')}>
              Sign In / Sign Up
            </button>
          </div>
        )}
      </div>

      {/* User Info & Daily Goals */}
      <div className="card animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <div className="section-title">Daily Macro & Calorie Targets</div>

        {user && (
          <div className="mb-4">
            <label className="input-label" htmlFor="profile-full-name">Display Name</label>
            <input
              id="profile-full-name"
              className="input"
              type="text"
              placeholder="Your Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
        )}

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

        <button
          className="btn btn-primary w-full mt-4"
          onClick={handleSaveGoals}
          disabled={loading}
        >
          {saved ? '✓ Targets Saved!' : 'Save Goal Targets'}
        </button>
      </div>

      {/* Account Management */}
      {user && (
        <div className="card animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <div className="section-title">Account</div>
          <button className="btn btn-danger w-full" onClick={handleSignOut}>
            🚪 Sign Out of Nutrack
          </button>
        </div>
      )}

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
          AI-Powered Nutrition Tracking · Supabase Cloud Sync
        </div>
      </div>
    </div>
  );
}

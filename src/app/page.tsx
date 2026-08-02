'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import MacroRings from '@/components/MacroRings';
import DailyProgress from '@/components/DailyProgress';
import MealCard from '@/components/MealCard';
import { getCurrentUser, getUserProfile, getMealsForDate, signOutUser } from '@/lib/supabase';
import type { Meal, MacroGoals } from '@/types';
import type { User } from '@supabase/supabase-js';

const DEFAULT_GOALS: MacroGoals = {
  calories: 2000,
  protein: 150,
  carbs: 200,
  fat: 65,
};

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [goals, setGoals] = useState<MacroGoals>(DEFAULT_GOALS);
  const [isLoading, setIsLoading] = useState(true);

  const loadUserDataAndMeals = useCallback(async () => {
    setIsLoading(true);
    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);

      if (currentUser) {
        // Fetch profile goals from Supabase
        const profile = await getUserProfile();
        if (profile) {
          setUserName(profile.full_name || currentUser.email?.split('@')[0] || 'User');
          setGoals({
            calories: profile.daily_calorie_goal || DEFAULT_GOALS.calories,
            protein: profile.daily_protein_goal || DEFAULT_GOALS.protein,
            carbs: profile.daily_carbs_goal || DEFAULT_GOALS.carbs,
            fat: profile.daily_fat_goal || DEFAULT_GOALS.fat,
          });
        } else {
          setUserName(currentUser.user_metadata?.full_name || currentUser.email?.split('@')[0] || 'User');
        }

        // Fetch today's meals from Supabase
        const todayStr = new Date().toISOString().split('T')[0];
        const supabaseMeals = await getMealsForDate(todayStr);
        setMeals(supabaseMeals as Meal[]);
      } else {
        // Fallback to localStorage if unauthenticated
        const stored = localStorage.getItem('nutrack_meals');
        if (stored) {
          const allMeals: Meal[] = JSON.parse(stored);
          const today = new Date().toDateString();
          const todaysMeals = allMeals.filter(
            (m) => new Date(m.logged_at).toDateString() === today
          );
          setMeals(todaysMeals);
        }
      }
    } catch (err) {
      console.error('Error loading user data or meals:', err);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadUserDataAndMeals();
  }, [loadUserDataAndMeals]);

  async function handleSignOut() {
    await signOutUser();
    setUser(null);
    setMeals([]);
    loadUserDataAndMeals();
  }

  // Calculate daily totals dynamically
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
  const greeting = getGreeting(userName);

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

        <div className="flex items-center gap-2">
          {user ? (
            <button
              className="btn btn-ghost text-xs"
              onClick={handleSignOut}
              style={{ color: 'var(--text-tertiary)' }}
            >
              Sign Out
            </button>
          ) : (
            <Link href="/auth" className="btn btn-primary btn-sm" style={{ textDecoration: 'none' }}>
              Sign In
            </Link>
          )}
        </div>
      </div>

      {/* Unauthenticated Alert Banner */}
      {!user && !isLoading && (
        <div className="card animate-fade-in" style={{
          background: 'rgba(234, 179, 8, 0.1)',
          border: '1px solid rgba(234, 179, 8, 0.3)',
          color: 'var(--text-primary)',
          fontSize: 'var(--font-sm)',
        }}>
          <div className="flex items-center justify-between gap-2">
            <div>
              <strong>👋 Welcome to Nutrack!</strong>
              <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-xs)', marginTop: 2 }}>
                Sign up to save your meal photo logs & track daily calorie status across devices.
              </div>
            </div>
            <Link href="/auth?redirect=/log" className="btn btn-primary btn-sm" style={{ whiteSpace: 'nowrap' }}>
              Sign Up
            </Link>
          </div>
        </div>
      )}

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
            <div style={{ fontWeight: 700, fontSize: 'var(--font-md)' }}>Analyze & Log Meal</div>
            <div style={{ fontSize: 'var(--font-sm)', color: 'var(--text-secondary)' }}>
              Snap a photo and let AI calculate your calories
            </div>
          </div>
          <div style={{ marginLeft: 'auto', fontSize: '1.2rem', color: 'var(--text-tertiary)' }}>→</div>
        </div>
      </Link>

      {/* Today's Meals */}
      <div className="animate-fade-in" style={{ animationDelay: '0.3s' }}>
        <div className="section-title">Today&apos;s Meals ({meals.length})</div>
        {isLoading ? (
          <div className="card" style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--text-tertiary)' }}>
            Loading your meals...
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
              Tap the &quot;Analyze & Log Meal&quot; button above to snap a photo of your first meal
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function getGreeting(name: string | null): string {
  const hour = new Date().getHours();
  const timeGreeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  return name ? `${timeGreeting}, ${name}! 👋` : `${timeGreeting} ☀️`;
}

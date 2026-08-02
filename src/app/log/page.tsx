'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import CameraCapture from '@/components/CameraCapture';
import FoodItemEditor from '@/components/FoodItemEditor';
import LoadingAnalysis from '@/components/LoadingAnalysis';
import { getCurrentUser, saveMeal, signUpUser, signInUser } from '@/lib/supabase';
import type { MealItem, MealType } from '@/types';
import type { User } from '@supabase/supabase-js';

type LogStep = 'auth_check' | 'capture' | 'analyzing' | 'review' | 'saved';

const mealTypes: { value: MealType; emoji: string; label: string }[] = [
  { value: 'breakfast', emoji: '🌅', label: 'Breakfast' },
  { value: 'lunch', emoji: '☀️', label: 'Lunch' },
  { value: 'dinner', emoji: '🌙', label: 'Dinner' },
  { value: 'snack', emoji: '🍿', label: 'Snack' },
];

export default function LogMealPage() {
  const router = useRouter();
  const [step, setStep] = useState<LogStep>('auth_check');
  const [user, setUser] = useState<User | null>(null);
  const [mealType, setMealType] = useState<MealType>(getDefaultMealType());
  const [items, setItems] = useState<MealItem[]>([]);
  const [confidence, setConfidence] = useState(0);
  const [description, setDescription] = useState('');
  const [imageData, setImageData] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Auth modal form state
  const [isSignUp, setIsSignUp] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    checkUser();
  }, []);

  async function checkUser() {
    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
      setStep(currentUser ? 'capture' : 'auth_check');
    } catch {
      setStep('auth_check');
    }
  }

  async function handleInlineAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthLoading(true);
    setError(null);

    try {
      if (isSignUp) {
        if (!authName.trim()) throw new Error('Please enter your full name');
        await signUpUser(authEmail, authPassword, authName.trim());
      } else {
        await signInUser(authEmail, authPassword);
      }

      const authenticatedUser = await getCurrentUser();
      setUser(authenticatedUser);
      setStep('capture');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    }
    setAuthLoading(false);
  }

  async function handleCapture(base64Image: string, mimeType: string) {
    // Double-check authentication before proceeding to AI analysis
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      setUser(null);
      setStep('auth_check');
      setError('Please log in or sign up before analyzing your meal.');
      return;
    }

    setImageData(base64Image);
    setStep('analyzing');
    setError(null);

    try {
      const res = await fetch('/api/analyze-meal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64Image, mimeType }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to analyze meal');
      }

      const data = await res.json();
      setItems(data.items);
      setConfidence(data.confidence);
      setDescription(data.description);
      setStep('review');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during analysis');
      setStep('capture');
    }
  }

  async function handleSave() {
    if (items.length === 0) return;
    setIsSaving(true);
    setError(null);

    try {
      const currentUser = await getCurrentUser();
      if (!currentUser) {
        setStep('auth_check');
        throw new Error('Please log in to save your meal.');
      }

      const photoUrl = imageData ? `data:image/jpeg;base64,${imageData}` : undefined;

      // Save directly to Supabase attached to user's account
      await saveMeal(mealType, items, photoUrl);

      setStep('saved');
      setTimeout(() => router.push('/'), 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save meal');
    }
    setIsSaving(false);
  }

  const confidenceLabel = confidence >= 0.8 ? 'High' : confidence >= 0.5 ? 'Medium' : 'Low';
  const confidenceClass = confidence >= 0.8 ? 'confidence-high' : confidence >= 0.5 ? 'confidence-medium' : 'confidence-low';

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="page-header">
        <div>
          <div className="page-title">Log Meal</div>
          <div className="page-subtitle">
            {step === 'auth_check' && 'Sign in to analyze & track meals'}
            {step === 'capture' && 'Take a photo of your meal'}
            {step === 'analyzing' && 'AI is analyzing your meal...'}
            {step === 'review' && 'Review & adjust results'}
            {step === 'saved' && 'Meal saved!'}
          </div>
        </div>
        {step !== 'saved' && (
          <button className="btn btn-ghost" onClick={() => router.push('/')}>
            ✕
          </button>
        )}
      </div>

      {/* Error display */}
      {error && (
        <div className="auth-error animate-fade-in">
          ⚠️ {error}
        </div>
      )}

      {/* Step: Auth Required Prompt */}
      {step === 'auth_check' && !user && (
        <div className="auth-container animate-scale-in" style={{ padding: 0 }}>
          <div className="auth-card card-glass w-full">
            <div className="auth-logo">Nutrack</div>
            <div className="auth-tagline" style={{ marginBottom: 'var(--space-4)' }}>
              🔒 Please sign up or log in to analyze your meal and track your daily calorie goals.
            </div>

            <form className="auth-form" onSubmit={handleInlineAuth}>
              {isSignUp && (
                <div className="input-group">
                  <label className="input-label" htmlFor="inline-auth-name">Full Name</label>
                  <input
                    id="inline-auth-name"
                    className="input"
                    type="text"
                    placeholder="John Doe"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    required={isSignUp}
                  />
                </div>
              )}

              <div className="input-group">
                <label className="input-label" htmlFor="inline-auth-email">Email</label>
                <input
                  id="inline-auth-email"
                  className="input"
                  type="email"
                  placeholder="you@example.com"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <label className="input-label" htmlFor="inline-auth-password">Password</label>
                <input
                  id="inline-auth-password"
                  className="input"
                  type="password"
                  placeholder="••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  required
                  minLength={6}
                />
              </div>

              <button
                className="btn btn-primary btn-lg w-full"
                type="submit"
                disabled={authLoading}
              >
                {authLoading ? 'Authenticating...' : isSignUp ? 'Create Account & Continue' : 'Sign In & Continue'}
              </button>
            </form>

            <div className="auth-toggle" style={{ marginTop: 'var(--space-4)' }}>
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
              <span
                className="auth-toggle-link"
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setError(null);
                }}
              >
                {isSignUp ? 'Sign In' : 'Sign Up'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Step: Camera Capture */}
      {step === 'capture' && (
        <div className="animate-fade-in">
          {/* Meal Type Selector */}
          <div className="mb-4">
            <div className="section-title">Meal Type</div>
            <div className="meal-type-selector">
              {mealTypes.map((type) => (
                <button
                  key={type.value}
                  className={`meal-type-option ${mealType === type.value ? 'active' : ''}`}
                  onClick={() => setMealType(type.value)}
                >
                  <span className="meal-type-emoji">{type.emoji}</span>
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {/* Camera */}
          <CameraCapture
            onCapture={handleCapture}
            onCancel={() => router.push('/')}
          />
        </div>
      )}

      {/* Step: Analyzing */}
      {step === 'analyzing' && <LoadingAnalysis />}

      {/* Step: Review Results */}
      {step === 'review' && (
        <div className="flex flex-col gap-4 animate-slide-up">
          {/* AI confidence */}
          <div className="flex items-center justify-between">
            <span className={`confidence-badge ${confidenceClass}`}>
              🤖 AI Confidence: {confidenceLabel} ({Math.round(confidence * 100)}%)
            </span>
          </div>

          {description && (
            <div className="card" style={{ fontSize: 'var(--font-sm)', color: 'var(--text-secondary)' }}>
              {description}
            </div>
          )}

          {/* Meal type (editable) */}
          <div className="meal-type-selector">
            {mealTypes.map((type) => (
              <button
                key={type.value}
                className={`meal-type-option ${mealType === type.value ? 'active' : ''}`}
                onClick={() => setMealType(type.value)}
              >
                <span className="meal-type-emoji">{type.emoji}</span>
                {type.label}
              </button>
            ))}
          </div>

          {/* Editable food items */}
          <FoodItemEditor items={items} onChange={setItems} />

          {/* Action buttons */}
          <div className="flex gap-3 mt-2">
            <button
              className="btn btn-secondary w-full"
              onClick={() => {
                setStep('capture');
                setItems([]);
                setImageData(null);
              }}
            >
              ↩ Retake
            </button>
            <button
              className="btn btn-primary btn-lg w-full"
              onClick={handleSave}
              disabled={items.length === 0 || isSaving}
            >
              {isSaving ? 'Saving to Database...' : '✓ Save Meal'}
            </button>
          </div>

          <p style={{ fontSize: 'var(--font-xs)', color: 'var(--text-tertiary)', textAlign: 'center' }}>
            Tap any value above to adjust the AI estimates
          </p>
        </div>
      )}

      {/* Step: Saved */}
      {step === 'saved' && (
        <div className="empty-state animate-scale-in">
          <div className="empty-state-icon" style={{ fontSize: '4rem' }}>✅</div>
          <div className="empty-state-title">Meal Saved to Your Profile!</div>
          <div className="empty-state-text">
            Updating your daily calorie status...
          </div>
        </div>
      )}
    </div>
  );
}

function getDefaultMealType(): MealType {
  const hour = new Date().getHours();
  if (hour < 11) return 'breakfast';
  if (hour < 15) return 'lunch';
  if (hour < 20) return 'dinner';
  return 'snack';
}

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import CameraCapture from '@/components/CameraCapture';
import FoodItemEditor from '@/components/FoodItemEditor';
import LoadingAnalysis from '@/components/LoadingAnalysis';
import type { MealItem, MealType, Meal } from '@/types';

type LogStep = 'capture' | 'analyzing' | 'review' | 'saved';

const mealTypes: { value: MealType; emoji: string; label: string }[] = [
  { value: 'breakfast', emoji: '🌅', label: 'Breakfast' },
  { value: 'lunch', emoji: '☀️', label: 'Lunch' },
  { value: 'dinner', emoji: '🌙', label: 'Dinner' },
  { value: 'snack', emoji: '🍿', label: 'Snack' },
];

export default function LogMealPage() {
  const router = useRouter();
  const [step, setStep] = useState<LogStep>('capture');
  const [mealType, setMealType] = useState<MealType>(getDefaultMealType());
  const [items, setItems] = useState<MealItem[]>([]);
  const [confidence, setConfidence] = useState(0);
  const [description, setDescription] = useState('');
  const [imageData, setImageData] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleCapture(base64Image: string, mimeType: string) {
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

    try {
      const meal: Meal = {
        id: crypto.randomUUID(),
        user_id: 'local-user',
        meal_type: mealType,
        photo_url: imageData ? `data:image/jpeg;base64,${imageData}` : null,
        logged_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        items: items,
      };

      // Save to localStorage
      const stored = localStorage.getItem('nutrack_meals');
      const allMeals: Meal[] = stored ? JSON.parse(stored) : [];
      allMeals.push(meal);
      localStorage.setItem('nutrack_meals', JSON.stringify(allMeals));

      // Also try saving to Supabase if configured
      try {
        await fetch('/api/meals', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ meal_type: mealType, items }),
        });
      } catch {
        // Supabase not configured, that's fine — localStorage is working
      }

      setStep('saved');
      setTimeout(() => router.push('/'), 1500);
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
              {isSaving ? 'Saving...' : '✓ Save Meal'}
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
          <div className="empty-state-title">Meal Saved!</div>
          <div className="empty-state-text">
            Redirecting to your dashboard...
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

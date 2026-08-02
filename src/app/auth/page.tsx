'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { signUpUser, signInUser, getCurrentUser } from '@/lib/supabase';

function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check if user is already logged in
    getCurrentUser().then((user) => {
      if (user) {
        router.push(redirect);
      }
    });
  }, [router, redirect]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isSignUp) {
        if (!name.trim()) {
          throw new Error('Please enter your full name');
        }
        await signUpUser(email, password, name.trim());
      } else {
        await signInUser(email, password);
      }

      router.push(redirect);
    } catch (err) {
      console.error('Auth error:', err);
      setError(err instanceof Error ? err.message : 'An authentication error occurred');
    }
    setLoading(false);
  }

  return (
    <div className="auth-container">
      <div className="auth-card card-glass animate-scale-in">
        <div className="auth-logo">Nutrack</div>
        <div className="auth-tagline">
          Snap a photo, know your meal — effortless calorie tracking powered by AI.
        </div>

        {redirect === '/log' && (
          <div style={{
            background: 'var(--accent-primary-transparent, rgba(16, 185, 129, 0.15))',
            border: '1px solid var(--accent-primary)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-3) var(--space-4)',
            fontSize: 'var(--font-xs)',
            color: 'var(--accent-primary)',
            marginBottom: 'var(--space-4)',
            textAlign: 'center',
            fontWeight: 600,
          }}>
            🔒 Please sign in or create an account to analyze & save your meal.
          </div>
        )}

        {error && <div className="auth-error mb-4">⚠️ {error}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          {isSignUp && (
            <div className="input-group">
              <label className="input-label" htmlFor="auth-name">Full Name</label>
              <input
                id="auth-name"
                className="input"
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required={isSignUp}
              />
            </div>
          )}

          <div className="input-group">
            <label className="input-label" htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              className="input"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              className="input"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          <button
            className="btn btn-primary btn-lg w-full"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Authenticating...' : isSignUp ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div className="auth-toggle">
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
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="auth-container"><div className="auth-card card-glass">Loading...</div></div>}>
      <AuthContent />
    </Suspense>
  );
}

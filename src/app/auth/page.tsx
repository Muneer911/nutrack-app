'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AuthPage() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // For now, since Supabase might not be configured, just save user info locally
      if (isSignUp) {
        localStorage.setItem('nutrack_user', JSON.stringify({ email, name }));
      } else {
        const stored = localStorage.getItem('nutrack_user');
        if (stored) {
          const user = JSON.parse(stored);
          if (user.email !== email) {
            throw new Error('Invalid email or password');
          }
        }
        localStorage.setItem('nutrack_user', JSON.stringify({ email, name: name || email.split('@')[0] }));
      }

      router.push('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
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

        {error && <div className="auth-error mb-4">{error}</div>}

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
            {loading ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In'}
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

        {/* Skip auth for now */}
        <div className="text-center mt-6">
          <button
            className="btn btn-ghost text-xs"
            onClick={() => router.push('/')}
            style={{ color: 'var(--text-tertiary)' }}
          >
            Skip for now →
          </button>
        </div>
      </div>
    </div>
  );
}

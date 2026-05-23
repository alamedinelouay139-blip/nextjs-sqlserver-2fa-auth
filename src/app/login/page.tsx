'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      if (!response.ok) {
        if (result.errors) {
          const firstErrorField = Object.keys(result.errors)[0];
          const firstErrorMessage = result.errors[firstErrorField][0];
          throw new Error(`${firstErrorMessage}`);
        }
        throw new Error(result.message || 'Login credentials failed.');
      }

      const { requiresOtp, tempToken } = result.data;

      if (requiresOtp && tempToken) {
        setSuccess('Credentials verified. Redirecting to 2FA verification...');
        setTimeout(() => {
          router.push(`/verify-otp?token=${encodeURIComponent(tempToken)}`);
        }, 1200);
      } else {
        // Fallback for standard login (if 2FA was bypassable, but here it's mandatory)
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Welcome Back</h1>
          <p>Login to your account to verify session</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="email">
              Email Address
            </label>
            <input
              className="form-input"
              type="email"
              id="email"
              placeholder="test@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">
              Password
            </label>
            <input
              className="form-input"
              type="password"
              id="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <button className="btn btn-primary mt-4" type="submit" disabled={loading}>
            {loading ? 'Verifying Credentials...' : 'Log In'}
          </button>
        </form>

        <p className="text-center mt-6 text-muted" style={{ fontSize: '14px' }}>
          Don&apos;t have an account?{' '}
          <Link href="/register" className="link">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}

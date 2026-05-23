'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function VerifyOtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tempToken = searchParams.get('token') || '';

  const [otp, setOtp] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Resend Timer State
  const [cooldown, setCooldown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  // Tick the countdown timer every second
  useEffect(() => {
    if (cooldown > 0 && !canResend) {
      const timer = setTimeout(() => {
        setCooldown((prev) => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (cooldown === 0 && !canResend) {
      setCanResend(true);
    }
  }, [cooldown, canResend]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tempToken) {
      setError('Verification token is missing. Please return to the login screen.');
      return;
    }

    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const response = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ tempToken, otp }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'OTP verification failed.');
      }

      setSuccess('Verification successful! Access granted.');
      setTimeout(() => {
        router.push('/dashboard');
      }, 1000);
    } catch (err: any) {
      setError(err.message || 'An error occurred during verification.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend || !tempToken) return;

    setError(null);
    setSuccess(null);
    setResendLoading(true);

    try {
      const response = await fetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ tempToken }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to resend OTP.');
      }

      setSuccess('A new verification code has been dispatched.');
      setCooldown(60);
      setCanResend(false);
    } catch (err: any) {
      setError(err.message || 'Error occurred while resending code.');
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <div className="auth-header">
        <h1>Two-Factor Verification</h1>
        <p>Please enter the 6-digit verification code sent to your email.</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {!tempToken ? (
        <div className="text-center">
          <p className="text-muted">Invalid or missing token. Please start the login process again.</p>
          <button className="btn btn-secondary mt-4" onClick={() => router.push('/login')}>
            Return to Login
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="form-group text-center">
            <div className="otp-input-wrapper">
              <input
                className="otp-numeric-input"
                type="text"
                maxLength={6}
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                required
                disabled={loading}
                autoFocus
              />
            </div>
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading || otp.length !== 6}>
            {loading ? 'Verifying Code...' : 'Verify & Log In'}
          </button>

          <button
            className="btn btn-secondary mt-4"
            type="button"
            onClick={handleResend}
            disabled={!canResend || resendLoading}
          >
            {resendLoading ? 'Resending...' : canResend ? 'Resend Verification Code' : `Resend Code in ${cooldown}s`}
          </button>
        </form>
      )}
    </div>
  );
}

export default function VerifyOtpPage() {
  return (
    <div className="app-container">
      <Suspense fallback={<div className="auth-card"><p className="text-center">Loading verification modules...</p></div>}>
        <VerifyOtpForm />
      </Suspense>
    </div>
  );
}

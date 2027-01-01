'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, CheckCircle2 } from 'lucide-react';
import Image from 'next/image';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [success, setSuccess] = useState(false);
  const [hasSession, setHasSession] = useState(false);
  const [checking, setChecking] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) setHasSession(true);
      setChecking(false);
    };
    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || session) {
        setHasSession(true);
        setChecking(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleReset = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setSuccess(true);
    setTimeout(() => router.push('/dashboard'), 1800);
  };

  return (
    <div className="auth-page">
      <div className="auth-wrapper">
        <div className="auth-banner">
          <div className="auth-pill">
            <span style={{ opacity: 0.8 }}>|</span> SHRI MADHWA VADIRAJA INSTITUTE OF TECHNOLOGY &amp; MANAGEMENT <span style={{ opacity: 0.8 }}>|</span>
          </div>
          <div className="auth-logo-wrap" style={{ position: 'relative', width: '160px', height: '160px' }}>
            <Image
              src="https://sode-edu.in/smvitm/wp-content/uploads/2026/04/SMVITM-White-Logo.webp"
              alt="SMVITM Logo"
              fill
              style={{ objectFit: 'contain' }}
            />
          </div>
          <h1>Reset Password</h1>
          <p>Set a new password for your SMVITM Alumni Portal account.</p>
        </div>

        <div className="auth-form-area">
          <div className="auth-form-head">
            <h2>Create New Password</h2>
            <p>Enter and confirm your new password below.</p>
          </div>

          {checking ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem 0' }}>Verifying recovery session...</p>
          ) : success ? (
            <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
              <CheckCircle2 size={44} style={{ color: '#16a34a', marginBottom: '0.75rem' }} />
              <h3 style={{ margin: '0 0 0.5rem', color: 'var(--accent-dark)' }}>Password Updated!</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Redirecting to your dashboard...</p>
            </div>
          ) : !hasSession ? (
            <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                Your recovery link is missing or expired. Please request a new password reset from the login page.
              </p>
              <Link href="/login" className="auth-btn" style={{ display: 'inline-block', textDecoration: 'none', textAlign: 'center' }}>
                Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleReset}>
              {errorMsg && (
                <div style={{ margin: '10px 0 16px', padding: '10px 12px', borderRadius: '12px', background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.25)', color: '#b91c1c', fontSize: '13px', textAlign: 'center' }}>
                  {errorMsg}
                </div>
              )}

              <div className="auth-field">
                <label className="auth-label">New Password</label>
                <div className="auth-input-wrap">
                  <div className="icon"><Lock size={20} /></div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: '12px' }}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <div className="auth-field">
                <label className="auth-label">Confirm Password</label>
                <div className="auth-input-wrap">
                  <div className="icon"><Lock size={20} /></div>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: '12px' }}
                  >
                    {showConfirmPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="auth-btn" style={{ marginTop: '0.75rem' }}>
                {loading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

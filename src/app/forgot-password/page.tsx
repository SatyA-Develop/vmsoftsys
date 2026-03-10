'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { LuMail, LuArrowRight, LuArrowLeft, LuCircleCheck, LuRefreshCw, LuCircleAlert } from 'react-icons/lu';
import { assetUrl } from '@/lib/paths';
import { WP_URL } from '@/lib/wordpress';
import SEO from '@/components/SEO';
import styles from '../login/page.module.css';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email address');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${WP_URL}/vmsoftsys/v1/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Something went wrong');
      
      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'Failed to connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = () => {
    setSubmitted(false);
    handleSubmit({ preventDefault: () => {} } as React.FormEvent);
  };

  return (
    <>
      <SEO title="Forgot Password - VM SoftSys" />
      <div className={styles.container}>
        <div className={styles.loginCard}>
          <div className={styles.header}>
            <Link href="/">
              <Image src={assetUrl("/logo.png")} alt="VM SoftSys" width={180} height={50} className={styles.logo} />
            </Link>
            {!submitted ? (
              <>
                <h1>Reset Password</h1>
                <p>Enter your registered email address and we'll send you a temporary password.</p>
              </>
            ) : (
                <>
                <h1>Check Your Inbox</h1>
                <p>We've sent a temporary password to <strong>{email}</strong></p>
                </>
            )}
          </div>

          {!submitted ? (
            <form className={styles.form} onSubmit={handleSubmit}>
              {error && <div className={styles.error} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><LuCircleAlert size={16} /> {error}</div>}
              
              <div className={styles.inputGroup}>
                <label htmlFor="email">Email Address</label>
                <div className={styles.inputWrapper}>
                  <LuMail size={20} className={styles.icon} />
                  <input 
                    type="email" 
                    id="email" 
                    placeholder="name@company.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required 
                  />
                </div>
              </div>

              <button type="submit"  className="btn-brand btn-large" disabled={loading}>
                {loading ? 'Sending...' : 'Send Temporary Password'}
                <LuArrowRight size={20} />
              </button>

              <Link href="/login" style={{display: 'flex', alignItems:"center", justifyContent: 'center', gap:'0.5rem', marginTop: '1rem', color: 'var(--text-secondary)'}} className={styles.backLink}>
                <LuArrowLeft size={16} />
                Back to Login
              </Link>
            </form>
          ) : (
            <div className={styles.successState} style={{ textAlign: 'center', padding: '1rem 0' }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
                <LuCircleCheck size={64} color="#10b981" />
              </div>
              
              <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                <p style={{ color: '#10b981', fontWeight: 500, margin: 0 }}>Email Sent Successfully!</p>
              </div>

              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '2rem', lineHeight: 1.6 }}>
                Please check your email inbox and spam folder. Use the temporary password to login and update your credentials.
              </p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <Link href="/login" className="btn-brand btn-large" style={{ display: 'flex', justifyContent: 'center' }}>
                  Return to Login
                </Link>
                
                <button 
                  onClick={() => setSubmitted(false)}
                  style={{ 
                    background: 'transparent', 
                    border: 'none', 
                    color: 'var(--primary-blue)', 
                    cursor: 'pointer', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    gap: '0.5rem',
                    fontSize: '0.9rem' 
                  }}
                >
                  <LuRefreshCw size={16} /> Didn't receive it? Try again
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}


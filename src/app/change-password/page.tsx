'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LuLock, LuArrowRight, LuShieldCheck, LuCircleAlert } from 'react-icons/lu';
import { WP_URL } from '@/lib/wordpress';
import SEO from '@/components/SEO';
import PasswordInput from '@/components/ui/PasswordInput';
import styles from '../login/page.module.css';
import { motion } from 'framer-motion';

export default function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('New passwords do not match');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${WP_URL}/vmsoftsys/v1/user/update-password`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ 
          current_password: currentPassword,
          new_password: password,
          confirm_new_password: confirmPassword
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Update failed');
      
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO title="Update Password - VM Softsys" />
      <div className={styles.container}>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={styles.loginCard}
        >
          <div className={styles.header}>
            <div style={{ 
              width: '80px', 
              height: '80px', 
              background: 'rgba(31, 136, 201, 0.1)', 
              borderRadius: '50%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              margin: '0 auto 1.5rem',
              border: '1px solid rgba(31, 136, 201, 0.2)'
            }}>
              <LuShieldCheck size={40} color="var(--primary-blue)" />
            </div>
            <h1>Update Security</h1>
            <p>Please reset your temporary password to secure your account.</p>
          </div>

          <form className={styles.form} onSubmit={handleSubmit}>
            {error && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                style={{ 
                  color: '#ef4444', 
                  background: 'rgba(239, 68, 68, 0.1)', 
                  padding: '1rem', 
                  borderRadius: 'var(--radius-md)', 
                  fontSize: '0.9rem', 
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
              >
                <LuCircleAlert size={18} />
                {error}
              </motion.div>
            )}
            
            <div className={styles.inputGroup}>
              <label htmlFor="currentPassword">Current Temporary Password</label>
              <PasswordInput
                id="currentPassword"
                placeholder="Enter current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
              <div className={styles.inputGroup}>
                <label htmlFor="password">New Strong Password</label>
                <PasswordInput
                  id="password"
                  placeholder="Create new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="confirmPassword">Confirm New Password</label>
                <PasswordInput
                  id="confirmPassword"
                  placeholder="Repeat new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn-brand btn-large" disabled={loading} style={{ marginTop: '1rem' }}>
              {loading ? 'Updating Security...' : 'Activate Account'}
              <LuArrowRight size={20} />
            </button>
          </form>
        </motion.div>
      </div>
    </>
  );
}

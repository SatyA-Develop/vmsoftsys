'use client';

import { useState } from 'react';
import { LuLock, LuSave, LuKeyRound, LuCircleAlert } from 'react-icons/lu';
import { WP_URL } from '@/lib/wordpress';
import PasswordInput from './ui/PasswordInput';
import { motion, AnimatePresence } from 'framer-motion';

export default function ResetPasswordForm() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match');
      return;
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const res = await fetch(`${WP_URL}/vmsoftsys/v1/user/update-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
          confirm_new_password: confirmPassword
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update password');

      setMessage('Security credentials updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ width: '100%', marginTop: '0' }}>
      <div style={{ marginBottom: '2rem', borderBottom: '2px dashed rgba(27, 117, 186, 0.2)', paddingBottom: '1.5rem' }}>
        <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <LuKeyRound size={24} /> Security Credentials
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 600 }}>Update your account security with a strong, unique password.</p>
      </div>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <AnimatePresence mode="wait">
          {message && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{ padding: '1rem', borderRadius: '0.75rem', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', fontSize: '0.9rem', fontWeight: 600, border: '1px solid rgba(16, 185, 129, 0.2)' }}
            >
              {message}
            </motion.div>
          )}
          {error && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{ padding: '1rem', borderRadius: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', fontSize: '0.9rem', fontWeight: 600, border: '1px solid rgba(239, 68, 68, 0.2)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <LuCircleAlert size={18} />
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <label style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--primary-blue)', marginLeft: '0.25rem' }}>Current Password</label>
          <PasswordInput
            placeholder="Verify current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            icon={<LuLock size={18} />}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.25rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--primary-blue)', marginLeft: '0.25rem' }}>New Password</label>
            <PasswordInput
              placeholder="Min. 6 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              icon={<LuKeyRound size={18} />}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--primary-blue)', marginLeft: '0.25rem' }}>Confirm New Password</label>
            <PasswordInput
              placeholder="Repeat new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              icon={<LuKeyRound size={18} />}
            />
          </div>
        </div>
        
        <div style={{ marginTop: '1.5rem' }}>
          <button 
            type="submit" 
            disabled={loading}
            style={{ 
              width: '100%',
              padding: '1.1rem',
              background: 'var(--gradient-brand)',
              color: 'white',
              border: 'none',
              borderRadius: 'var(--radius-xl)',
              fontWeight: 800,
              fontSize: '1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem',
              boxShadow: 'var(--shadow-primary)',
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
          >
            {loading ? 'Updating Security...' : 'Save New Password'}
            <LuSave size={18} />
          </button>
        </div>
      </form>
    </div>
  );
}

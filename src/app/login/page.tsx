'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { LuMail, LuLock, LuArrowRight, LuLoader } from 'react-icons/lu';
import * as Icons from 'react-icons/fi';
import { assetUrl } from '@/lib/paths';
import SEO from '@/components/SEO';
import { login } from '@/lib/wordpress';
import { useToast } from '@/components/ui/Toast';
import { useRouter } from 'next/navigation';
import PasswordInput from '@/components/ui/PasswordInput';
import styles from './page.module.css';

export default function LoginPage() {
  const { showToast } = useToast();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = await login({ email, password });
      
      if (data.success) {
        showToast('success', 'Logged in successfully!');
        // Simple session storage for demo
        const userWithToken = { ...data.user, token: data.token };
        localStorage.setItem('user', JSON.stringify(userWithToken));
        localStorage.setItem('token', data.token);
        
        // Dispatch custom event to notify UserProvider immediately
        window.dispatchEvent(new Event('userUpdate'));
        
        if (data.user.reset_required) {
          router.push('/change-password');
          return;
        }

        router.push('/dashboard');
      }
    } catch (err: any) {
      showToast('error', err.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO 
        title="Portal Login - VM SoftSys"
        description="Employee and client portal login for VM SoftSys."
      />

      <div className={styles.container}>
        <div className={styles.loginCard}>
          <div className={styles.header}>
            <Link href="/">
              <Image src={assetUrl("/logo.png")} alt="VM SoftSys" width={180} height={50} className={styles.logo} />
            </Link>
            <h1>Welcome Back</h1>
            <p>Please enter your details to access your dashboard</p>
          </div>

          <form className={styles.form} onSubmit={handleLogin}>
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

            <div className={styles.inputGroup}>
              <div className={styles.labelRow}>
                <label htmlFor="password">Password</label>
                <Link href="/forgot-password" className={styles.forgot}>Forgot password?</Link>
              </div>
              <PasswordInput 
                id="password" 
                placeholder="••••••••" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
            </div>

            <div className={styles.remember}>
              <input type="checkbox" id="remember" />
              <label htmlFor="remember">Remember me for 30 days</label>
            </div>

            <button type="submit" className="btn-brand btn-large" disabled={loading}>
              {loading ? (
                <>
                  <LuLoader className={styles.spinner} size={20} />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <LuArrowRight size={20} />
                </>
              )}
            </button>
          </form>

          <div className={styles.footer}>
            <p>Don't have an account? <Link href="/register">Register for Access</Link></p>
          </div>
        </div>
      </div>
    </>
  );
}


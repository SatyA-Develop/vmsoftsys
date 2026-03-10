'use client';

import { useState } from 'react';
import { LuUserPlus, LuMail, LuBriefcase, LuArrowRight, LuCircleCheck, LuShieldCheck } from 'react-icons/lu';
import Link from 'next/link';
import SEO from '@/components/SEO';
import { WP_URL } from '@/lib/wordpress';
import styles from './page.module.css';

export default function AddEmployeePage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    job_profile: 'Software Engineer',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${WP_URL}/vmsoftsys/v1/employees/add`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}` // Assume admin token
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to add employee');
      
      setSuccess(true);
      setFormData({ name: '', email: '', job_profile: 'Software Engineer' });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO title="Add New Employee - Admin" />
      <div className={styles.container}>
        <div className={styles.adminCard}>
          <div className={styles.header}>
            <div className={styles.iconCircle}>
              <LuUserPlus size={32} color="white" />
            </div>
            <h1>Add New Employee</h1>
            <p>Onboard a new team member to VM SoftSys</p>
          </div>

          {!success ? (
            <form className={styles.form} onSubmit={handleSubmit}>
              {error && <div className={styles.alertError}>{error}</div>}
              
              <div className={styles.inputGroup}>
                <label>Full Name</label>
                <div className={styles.inputWrapper}>
                  <LuUserPlus size={20} className={styles.inputIcon} />
                  <input 
                    type="text" 
                    placeholder="John Doe" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required 
                  />
                </div>
              </div>

              <div className={styles.inputGroup}>
                <label>Work Email</label>
                <div className={styles.inputWrapper}>
                  <LuMail size={20} className={styles.inputIcon} />
                  <input 
                    type="email" 
                    placeholder="john@vmsoftsys.com" 
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    required 
                  />
                </div>
              </div>

              <div className={styles.inputGroup}>
                <label>Job Profile</label>
                <div className={styles.inputWrapper}>
                  <LuBriefcase size={20} className={styles.inputIcon} />
                  <select 
                    value={formData.job_profile}
                    onChange={(e) => setFormData({...formData, job_profile: e.target.value})}
                  >
                    <option>Software Engineer</option>
                    <option>UI/UX Designer</option>
                    <option>Project Manager</option>
                    <option>DevOps Engineer</option>
                    <option>Quality Analyst</option>
                    <option>Marketing Specialist</option>
                  </select>
                </div>
              </div>

              <div className={styles.notice}>
                <LuShieldCheck size={18} />
                <span>A temporary password will be emailed to the employee.</span>
              </div>

              <button type="submit" className="btn-brand btn-large" disabled={loading}>
                {loading ? 'Processing...' : 'Add Employee'}
                <LuArrowRight size={20} />
              </button>
            </form>
          ) : (
            <div className={styles.successState}>
              <LuCircleCheck size={60} color="var(--primary-green)" />
              <h2>Employee Added!</h2>
              <p>The welcome email has been sent successfully. You can now add another or go back to management.</p>
              <button onClick={() => setSuccess(false)} className="btn-brand">
                Add Another
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

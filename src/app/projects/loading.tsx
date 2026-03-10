import React from 'react';
import { LuLoader } from 'react-icons/lu';
import styles from './page.module.css';

export default function Loading() {
  return (
    <div className={styles.loadingState} style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <LuLoader size={60} className="animate-spin" style={{ color: 'var(--primary-blue)', marginBottom: '1.5rem' }} />
      <h2 style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>Loading Projects...</h2>
      <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Please wait while we fetch our latest success stories.</p>
    </div>
  );
}

'use client';

import Link from 'next/link';
import { LuHouse, LuArrowLeft } from 'react-icons/lu';

export default function NotFound() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#0a0a0a',
      color: 'white',
      fontFamily: 'system-ui, sans-serif',
      textAlign: 'center',
      padding: '2rem'
    }}>
      <div style={{
        fontSize: '12rem',
        fontWeight: 900,
        lineHeight: 1,
        background: 'linear-gradient(to right, #1478B4, #FAB446)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        marginBottom: '1rem'
      }}>
        404
      </div>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '1.5rem' }}>Lost in Space?</h1>
      <p style={{ fontSize: '1.25rem', color: '#888', maxWidth: '500px', marginBottom: '3rem' }}>
        The page you're looking for doesn't exist or has been moved to another dimension.
      </p>
      
      <div style={{ display: 'flex', gap: '1.5rem' }}>
        <button 
          onClick={() => window.history.back()}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            color: 'white',
            padding: '1rem 2rem',
            borderRadius: '12px',
            fontSize: '1rem',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.3s'
          }}
        >
          <LuArrowLeft size={20} />
          Go Back
        </button>
        
        <Link href="/" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          background: 'linear-gradient(135deg, #1478B4, #1E3A8A)',
          color: 'white',
          padding: '1rem 2rem',
          borderRadius: '12px',
          fontSize: '1rem',
          fontWeight: 600,
          textDecoration: 'none',
          transition: 'all 0.3s',
          boxShadow: '0 10px 20px -5px rgba(20, 120, 180, 0.4)'
        }}>
          <LuHouse size={20} />
          Back to Home
        </Link>
      </div>
    </div>
  );
}

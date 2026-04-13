'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LuHouse, LuArrowLeft, LuLoader } from 'react-icons/lu';

// Dynamic Resolvers
import ProjectDetailClient from './projects/[slug]/ProjectDetailClient';
import BlogDetailClient from './blog/[slug]/BlogDetailClient';
import ServiceDetailClient from './services/[slug]/ServiceDetailClient';

export default function NotFound() {
  const pathname = usePathname();
  const [resolving, setResolving] = useState(true);
  const [resolvedType, setResolvedType] = useState<'project' | 'blog' | 'service' | 'none'>('none');
  const [slug, setSlug] = useState('');

  useEffect(() => {
    // Determine if this is a path that COULD be dynamic
    // Paths are like /projects/my-slug/ or /vmsoftsys/projects/my-slug/
    const parts = pathname.split('/').filter(p => p !== '' && p !== 'vmsoftsys');
    
    if (parts.length >= 2) {
      const folder = parts[0];
      const s = parts[1];
      
      if (folder === 'projects') {
        setResolvedType('project');
        setSlug(s);
      } else if (folder === 'blog') {
        setResolvedType('blog');
        setSlug(s);
      } else if (folder === 'services') {
        setResolvedType('service');
        setSlug(s);
      } else {
        setResolving(false);
      }
    } else {
      setResolving(false);
    }
    
    // Safety timeout to prevent infinite loading if resolver component hangs
    const timer = setTimeout(() => setResolving(false), 3000);
    return () => clearTimeout(timer);
  }, [pathname]);

  // If we found a potential slug, we render the corresponding client component 
  // embedded inside the 404 page. The components themselves handle the "Not Found" 
  // state if WordPress also doesn't have the data.
  if (resolving || resolvedType !== 'none') {
    if (resolvedType === 'project') return <ProjectDetailClient slug={slug} />;
    if (resolvedType === 'blog') return <BlogDetailClient params={{ slug }} />;
    if (resolvedType === 'service') return <ServiceDetailClient params={{ slug }} />;
    
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0a' }}>
        <LuLoader size={48} className="animate-spin" style={{ color: '#1478B4' }} />
      </div>
    );
  }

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

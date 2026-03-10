'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { LuBriefcase, LuMapPin, LuClock, LuArrowRight, LuUserPlus, LuZap, LuHeart, LuGlobe } from 'react-icons/lu';
import { getJobs } from '@/lib/wordpress';
import SEO from '@/components/SEO';
import styles from './page.module.css';

export default function CareersPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const wpJobs = await getJobs();
        if (Array.isArray(wpJobs) && wpJobs.length > 0) {
          const formatted = wpJobs.filter((j: any) => j.status === 'publish').map((j: any) => ({
            id: j.id,
            title: j.title.rendered,
            type: j.job_type || 'Full-time',
            location: j.job_location || 'Bangalore, India',
            category: j.job_department || 'Development',
            posted: new Date(j.date).toLocaleDateString()
          }));
          setJobs(formatted);
        }
      } catch (err) {
        console.error('Failed to fetch jobs:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  return (
    <>
      <SEO 
        title="Careers"
        description="Join the team at VM SoftSys - We're looking for passionate individuals to help us build the future of digital marketing."
      />

      <div className="container">
        {/* Hero Section */}
        <section className={styles.hero}>
          <span className={styles.tag}>We're Hiring</span>
          <h1>Build Your <span className="gradient-text">Future</span> with Us</h1>
          <p className={styles.heroSubtitle}>
            Join a team of passionate innovators, creators, and problem solvers dedicated to making a difference in the digital world.
          </p>
        </section>

        {/* Perks Section */}
        <section className={styles.perks}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Why Join VM Softsys?</h2>
            <p>We believe in nurturing talent and providing an environment where you can grow both professionally and personally.</p>
          </div>
          <div className={styles.perksGrid}>
            <div className={styles.perkCard}>
              <div className={styles.perkIcon}><LuZap size={32} /></div>
              <h3>Fast Growth</h3>
              <p>Work on challenging projects that push your boundaries and accelerate your career.</p>
            </div>
            <div className={styles.perkCard}>
              <div className={styles.perkIcon}><LuHeart size={32} /></div>
              <h3>Great Culture</h3>
              <p>A friendly, inclusive, and collaborative environment where every voice is heard.</p>
            </div>
            <div className={styles.perkCard}>
              <div className={styles.perkIcon}><LuGlobe size={32} /></div>
              <h3>Flexible Workplace</h3>
              <p>We believe in flexibility and maintaining a healthy work-life balance for our team.</p>
            </div>
            <div className={styles.perkCard}>
              <div className={styles.perkIcon}><LuUserPlus size={32} /></div>
              <h3>Mentorship</h3>
              <p>Learn from industry experts and get the guidance you need to succeed.</p>
            </div>
          </div>
        </section>

        {/* Jobs Section */}
        <section className={styles.jobs}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Open Positions</h2>
            <p>Find the role that's right for you.</p>
          </div>
          
          <div className={styles.jobsList}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '3rem', width: '100%' }}>
                <p>Loading open positions...</p>
              </div>
            ) : jobs.length > 0 ? (
              jobs.map((job) => (
                <div key={job.id} className={styles.jobCard}>
                  <div className={styles.jobInfo}>
                    <div className={styles.jobHeader}>
                      <span className={styles.jobCategory}>{job.category}</span>
                      <span className={styles.postedDate}><LuClock size={14} /> {job.posted}</span>
                    </div>
                    <h3>{job.title}</h3>
                    <div className={styles.jobMeta}>
                      <span><LuBriefcase size={16} /> {job.type}</span>
                      <span><LuMapPin size={16} /> {job.location}</span>
                    </div>
                  </div>
                  <Link href={`/careers/apply?job_id=${job.id}`} className={styles.applyBtn} prefetch={false}>
                    Apply Now <LuArrowRight size={18} />
                  </Link>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: '3rem', width: '100%', background: 'var(--glass)', borderRadius: '16px', border: '1px solid var(--glass-border)' }}>
                <LuBriefcase size={48} style={{ margin: '0 auto 1.5rem', color: 'var(--text-muted)' }} />
                <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>No Open Roles Currently</h3>
                <p style={{ color: 'var(--text-secondary)' }}>We don't have any active openings right now, but we are always looking for great talent.</p>
              </div>
            )}
          </div>
        </section>

        {/* Culture Section */}
        <section className={styles.ctaBanner}>
          <div className={styles.ctaContent}>
            <h2>Don't see a perfect fit?</h2>
            <p>We're always looking for talented individuals. Send us your resume and we'll keep you in mind for future openings.</p>
            <Link href="mailto:careers@vmsoftsys.com" className="btn-brand" prefetch={false}>Send Your Resume</Link>
          </div>
        </section>
      </div>
    </>
  );
}

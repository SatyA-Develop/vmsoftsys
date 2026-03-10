'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { LuCircleCheck, LuHouse, LuArrowRight, LuMessageSquare } from 'react-icons/lu';
import SEO from '@/components/SEO';
import styles from './thank-you.module.css';

export default function ThankYouPage() {
  return (
    <>
      <SEO 
        title="Thank You"
        description="Thank you for contacting VM SoftSys. We'll get back to you shortly."
      />

      <div className={styles.container}>
        <motion.div 
          className={styles.card}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className={styles.iconWrapper}>
            <LuCircleCheck size={80} strokeWidth={1.5} />
          </div>
          
          <h1>Thank You!</h1>
          <p>Your message has been received successfully. Our team will review your inquiry and get back to you within 24 hours.</p>
          
          <div className={styles.actions}>
            <Link href="/" className="btn-brand" style={{ borderRadius: '40px', padding: '1rem 2rem', fontWeight: 800 }}>
              <LuHouse size={18} /> Back to Home
            </Link>
            <Link href="/blog" style={{ color: 'var(--primary-blue)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
              Read Our Blog <LuArrowRight size={18} />
            </Link>
          </div>

          <div className={styles.supportInfo}>
             <LuMessageSquare size={16} /> Need urgent help? Call us at <a href="tel:+919019543005" style={{color: 'inherit', textDecoration: 'underline'}}>+91 90195 43005</a>
          </div>
        </motion.div>
      </div>
    </>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiAward, FiHeart, FiStar } from 'react-icons/fi';
import confetti from 'canvas-confetti';
import styles from './AnniversaryPopup.module.css';
import { assetUrl } from '@/lib/paths';

export default function AnniversaryPopup() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if it's the 5th Anniversary (April 13th)
    const today = new Date();
    const isAnniversaryDay = today.getMonth() === 3 && today.getDate() === 13;
    
    // Check if it's already been shown in this session
    const hasBeenShown = sessionStorage.getItem('anniversary_shown');

    if (isAnniversaryDay && !hasBeenShown) {
      // Small delay to let the page load first
      const timer = setTimeout(() => {
        setIsVisible(true);
        triggerConfetti();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const triggerConfetti = () => {
    const duration = 5 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 10001 };

    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250);
  };

  const handleClose = () => {
    setIsVisible(false);
    sessionStorage.setItem('anniversary_shown', 'true');
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <div className={styles.overlay}>
          <motion.div 
            className={styles.modal}
            initial={{ opacity: 0, scale: 0.8, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 50 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          >
            <button className={styles.closeBtn} onClick={handleClose} aria-label="Close">
              <FiX size={24} />
            </button>

            <div className={styles.content}>
              <div className={styles.premiumBadge}>
                <FiAward />
                <span>5 YEARS OF EXCELLENCE</span>
              </div>

              <div className={styles.mainLayout}>
                <div className={styles.imageSection}>
                  <div className={styles.imageContainer}>
                    <Image 
                      src={assetUrl("/images/siddu-metri.png")} 
                      alt="Siddu Metri" 
                      width={300} 
                      height={350}
                      className={styles.profileImage}
                    />
                    <div className={styles.floatingTag}>
                      <FiStar className={styles.starIcon} />
                      <span>Founder & CEO</span>
                    </div>
                  </div>
                </div>

                <div className={styles.textSection}>
                  <h2 className={styles.title}>
                    Celebrate Our <br />
                    <span>5th Anniversary</span>
                  </h2>
                  <p className={styles.greeting}>
                    "This milestone belongs to our clients and team who believed in our vision from day one."
                  </p>
                  
                  <div className={styles.ceoInfo}>
                    <h3 className={styles.ceoName}>Siddu Metri</h3>
                    <p className={styles.ceoTitle}>VM Softsys</p>
                  </div>

                  <div className={styles.stats}>
                    <div className={styles.statItem}>
                      <h4>100+</h4>
                      <span>Projects</span>
                    </div>
                    <div className={styles.statItem}>
                      <h4>15+</h4>
                      <span>Experts</span>
                    </div>
                    <div className={styles.statItem}>
                      <h4>100%</h4>
                      <span>Success</span>
                    </div>
                  </div>

                  <button className={styles.ctaBtn} onClick={handleClose}>
                    Join the Celebration <FiHeart className={styles.heartIcon} />
                  </button>
                </div>
              </div>
            </div>

            {/* Decorative Elements */}
            <div className={styles.glow} />
            <div className={styles.blob1} />
            <div className={styles.blob2} />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

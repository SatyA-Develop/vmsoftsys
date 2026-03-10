'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LuX, LuSparkles, LuRocket, LuShield, LuZap, LuCircleCheck } from 'react-icons/lu';
import { basePath } from '@/lib/paths';
import styles from './WelcomePopup.module.css';

export default function WelcomePopup() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Check if user has seen the popup before
    const hasSeenPopup = localStorage.getItem('hasSeenWelcomePopup');
    
    if (!hasSeenPopup) {
      // Show popup after 1 second
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleClose = () => {
    setIsOpen(false);
    localStorage.setItem('hasSeenWelcomePopup', 'true');
  };

  const features = [
    {
      icon: <LuRocket size={24} />,
      title: 'Expert SEO Solutions',
      description: 'Boost your organic visibility and drive sustainable traffic with top-tier SEO.',
    },
    {
      icon: <LuShield size={24} />,
      title: 'Stunning Web Design',
      description: 'High-performance web solutions engineered for optimal user experience.',
    },
    {
      icon: <LuZap size={24} />,
      title: 'Result-Driven Marketing',
      description: 'Performance Marketing focused on ROI and meaningful business growth.',
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className={styles.overlay}>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={styles.backdrop}
            onClick={handleClose}
          />

          {/* Popup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 50 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={styles.popup}
          >
            {/* Close Button */}
            <button onClick={handleClose} className={styles.closeBtn} aria-label="Close popup">
              <LuX size={24} />
            </button>

            {/* Header */}
            <div className={styles.header}>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                className={styles.iconWrapper}
              >
                <LuSparkles size={40} />
              </motion.div>
              <h2 className={styles.title}>Welcome to VM SoftSys!</h2>
              <p className={styles.subtitle}>Leading Digital Marketing Agency in Bangalore</p>
            </div>

            {/* Features */}
            <div className={styles.features}>
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className={styles.feature}
                >
                  <div className={styles.featureIcon}>{feature.icon}</div>
                  <div className={styles.featureContent}>
                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                  </div>
                  <LuCircleCheck size={20} className={styles.checkIcon} />
                </motion.div>
              ))}
            </div>

            {/* Important Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className={styles.infoBox}
            >
              <h3>📌 Important Information</h3>
              <ul>
                <li><strong>Strategy Session:</strong> Get a Free SEO Strategy Call with our experts</li>
                <li><strong>Proven Track Record:</strong> 5000+ Keyword Rankings & 3000+ Designs</li>
                <li><strong>Trusted by Leaders:</strong> Partnered with clients like Apollo Hospitals</li>
                <li><strong>Support:</strong> Reach us at <a href="mailto:contact@vmsoftsys.com">contact@vmsoftsys.com</a></li>
              </ul>
            </motion.div>

            {/* CTA Buttons */}
            <div className={styles.actions}>
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                onClick={handleClose}
                className={styles.primaryBtn}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Get Started
              </motion.button>
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                onClick={handleClose}
                className={styles.secondaryBtn}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Maybe Later
              </motion.button>
            </div>

            {/* Footer */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              className={styles.footer}
            >
              This message will only show once. You can always find help in the dashboard.
            </motion.p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

'use client';

import { motion } from 'framer-motion';
import { LuMail, LuPhone, LuMapPin, LuClock, LuSend, LuCircleCheck, LuHouse, LuArrowRight, LuMessageSquare } from 'react-icons/lu';
import SEO from '@/components/SEO';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { WP_URL } from '@/lib/wordpress';
import styles from './page.module.css';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const response = await fetch(`${WP_URL}/vmsoftsys/v1/contact/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setSubmitStatus('success');
        setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
        router.push('/thank-you');
      } else {
        setSubmitStatus('error');
      }
    } catch (error) {
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <>
      <SEO 
        title="Contact Us"
        description="Get in touch with VM SoftSys. We're here to help with your digital transformation journey."
      />

      <div className={styles.container}>
        {/* Floating Elements - Keeping Framer Motion for subtle professional feel as requested */}
        <div className={styles.floatingElements}>
          <motion.div
            className={styles.floatingCircle}
            style={{ top: '10%', left: '5%' }}
            animate={{ y: [0, -20, 0], rotate: [0, 180, 360] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className={styles.floatingSquare}
            style={{ top: '60%', right: '8%' }}
            animate={{ y: [0, 30, 0], rotate: [0, -90, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className={styles.floatingTriangle}
            style={{ bottom: '15%', left: '10%' }}
            animate={{ y: [0, -25, 0], x: [0, 15, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className={styles.floatingDot}
            style={{ top: '30%', right: '15%' }}
            animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 4, repeat: Infinity }}
          />
        </div>

        {/* Hero Section */}
        <section className={styles.hero}>
          <h1>Get In Touch</h1>
          <p>Have a project in mind? Let's discuss how we can help you achieve your goals.</p>
        </section>

        {/* Contact Info Cards */}
        <section className={styles.infoSection}>
          <div className={styles.infoCard}>
            <div className={styles.iconWrapper}>
              <LuPhone size={28} />
            </div>
            <h3>Call Us</h3>
            <p><a href="tel:+919019543005" style={{color: 'inherit', textDecoration: 'none'}}>+91 90195 43005</a></p>
            <p className={styles.subtext}>Mon-Fri 9am-6pm IST</p>
          </div>

          <div className={styles.infoCard}>
            <div className={styles.iconWrapper}>
              <LuMail size={28} />
            </div>
            <h3>Email Us</h3>
            <p><a href="mailto:contact@vmsoftsys.com" style={{color: 'inherit', textDecoration: 'none'}}>contact@vmsoftsys.com</a></p>
            <p className={styles.subtext}>We reply within 24 hours</p>
          </div>

          <div className={styles.infoCard}>
            <div className={styles.iconWrapper}>
              <LuMapPin size={28} />
            </div>
            <h3>Visit Us</h3>
            <p>Basaveshwar Nagar</p>
            <p className={styles.subtext}>#75, Sirimudi Complex, Bangalore</p>
          </div>

          <div className={styles.infoCard}>
            <div className={styles.iconWrapper}>
              <LuClock size={28} />
            </div>
            <h3>Working Hours</h3>
            <p>Mon - Fri: 9:00 AM - 6:00 PM</p>
            <p className={styles.subtext}>Sat: 10:00 AM - 2:00 PM</p>
          </div>
        </section>

        {/* Contact Form */}
        <section className={styles.formSection}>
          <div className={styles.formContainer}>
            {submitStatus === 'success' ? (
              <div className={styles.successMessage}>
                <div className={styles.successIconWrapper}>
                  <LuCircleCheck size={64} />
                </div>
                <h3>Thank You!</h3>
                <p>Your message has been received successfully. Our team will review your inquiry and get back to you within 24 hours.</p>
                <div className={styles.successActions}>
                  <Link href="/" className="btn-brand" prefetch={false}>
                    <LuHouse size={18} /> Back to Home
                  </Link>
                  <Link href="/blog" className={styles.textLink} prefetch={false}>
                    Read Our Blog <LuArrowRight size={18} />
                  </Link>
                </div>
                <div className={styles.successFooter}>
                  <LuMessageSquare size={16} /> Need urgent help? Call us at <a href="tel:+919019543005">+91 90195 43005</a>
                </div>
              </div>
            ) : (
              <>
                <div className={styles.formHeader}>
                  <h2>Send Us a Message</h2>
                  <p>Fill out the form below and we'll get back to you as soon as possible.</p>
                </div>
                <form onSubmit={handleSubmit} className={styles.form}>
                  <div className={styles.formRow}>
                    <div className={styles.formGroup}>
                      <label htmlFor="name">Full Name *</label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        placeholder="John Doe"
                      />
                    </div>

                    <div className={styles.formGroup}>
                    <label htmlFor="email">Email Address *</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="john@example.com"
                    />
                  </div>
                </div>

                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label htmlFor="phone">Phone Number</label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+91 12345 67890"
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="subject">Subject *</label>
                    <input
                      type="text"
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                      placeholder="How can we help?"
                    />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="message">Message *</label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={6}
                    placeholder="Tell us about your project..."
                  />
                </div>

                {submitStatus === 'error' && (
                  <div className={styles.errorMessage}>
                    Failed to send message. Please try again or email us directly.
                  </div>
                )}

                <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
                  {isSubmitting ? (
                    <span className={styles.spinner} />
                  ) : (
                    <>
                      <LuSend size={20} />
                      Send Message
                    </>
                  )}
                </button>
              </form>
            </>
            )}
          </div>

          <div className={styles.mapContainer}>
            <div className={styles.map}>
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3887.6985894267845!2d77.56015931482178!3d12.992389990849308!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae3d6411bfffff%3A0x1a4ca3c828db9!2sBasaveshwara%20Nagar%2C%20Bengaluru%2C%20Karnataka!5e0!3m2!1sen!2sin!4v1234567890"
                width="100%"
                height="100%"
                style={{ border: 0, borderRadius: 'var(--radius-2xl)' }}
                allowFullScreen
                loading="lazy"
              />
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

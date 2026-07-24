'use client';

import React, { useState, useEffect } from 'react';
import { WP_URL, getServices } from '@/lib/wordpress';
import { useToast } from '@/components/ui/Toast';
import { LuLoaderCircle, LuSend } from 'react-icons/lu';
import styles from './ProjectForm.module.css';

// Decode HTML entities for clean dropdown options
const decodeHTML = (html: string) => {
  if (typeof document === 'undefined') return html;
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.documentElement.textContent || html;
};

interface ProjectFormProps {
  title?: string;
  subtitle?: string;
  compact?: boolean;
  defaultService?: string;
}

export default function ProjectForm({ 
  title = "Start New Project With Us", 
  subtitle,
  compact = false,
  defaultService = ""
}: ProjectFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    subject: defaultService,
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dynamicServices, setDynamicServices] = useState<string[]>([]);
  const { showToast } = useToast();

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const services = await getServices();
        if (Array.isArray(services) && services.length > 0) {
          const names = services.map((s: any) => decodeHTML(s.title.rendered));
          setDynamicServices(names);
        }
      } catch (error) {
        console.error("Failed to fetch services for form:", error);
      }
    };
    fetchServices();
  }, []);

  // Sync subject when defaultService changes
  useEffect(() => {
    if (defaultService) {
      setFormData(prev => ({ ...prev, subject: defaultService }));
    }
  }, [defaultService]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch(`${WP_URL}/vmsoftsys/v1/contact/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        showToast('success', 'Your message has been sent successfully!');
        setFormData({ name: '', phone: '', email: '', subject: defaultService, message: '' });
      } else {
        const error = await response.json().catch(() => null);
        showToast('error', error?.message || 'Failed to send message. Please try again.');
      }
    } catch (error) {
      showToast('error', 'An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`${styles.formContainer} ${compact ? styles.compact : ''}`} id="enquiry-form">
      {title && <h3>{title}</h3>}
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.formGrid}>
          <div className={styles.formGroup}>
            <input 
              type="text" 
              name="name"
              placeholder="Enter Your Name *" 
              className={styles.formInput} 
              required 
              value={formData.name}
              onChange={handleChange}
            />
          </div>
          <div className={styles.formGroup}>
            <input 
              type="tel" 
              name="phone"
              placeholder="Enter Mobile Number *" 
              className={styles.formInput} 
              required 
              value={formData.phone}
              onChange={handleChange}
            />
          </div>
          <div className={styles.formGroup}>
            <input 
              type="email" 
              name="email"
              placeholder="Enter Your Email Id *" 
              className={styles.formInput} 
              required 
              value={formData.email}
              onChange={handleChange}
            />
          </div>
          <div className={styles.formGroup}>
            <select 
              name="subject"
              className={styles.formSelect} 
              required 
              value={formData.subject}
              onChange={handleChange}
            >
              <option value="" disabled>Select Service</option>
              {dynamicServices.length > 0 ? (
                dynamicServices.map((serviceName) => (
                  <option key={serviceName} value={serviceName}>{serviceName}</option>
                ))
              ) : (
                <>
                  <option value="SEO">SEO</option>
                  <option value="SEM">SEM</option>
                  <option value="Social Media">Social Media</option>
                  <option value="Web Development">Web Development</option>
                  <option value="UI & UX Design">UI & UX Design</option>
                  <option value="Branding">Branding</option>
                  <option value="ORM">ORM</option>
                  <option value="Content Marketing">Content Marketing</option>
                </>
              )}
            </select>
          </div>
        </div>
        <div className={styles.formGroup}>
          <textarea 
            name="message"
            placeholder="Your Message *" 
            rows={3} 
            className={styles.formTextarea}
            required
            value={formData.message}
            onChange={handleChange}
          ></textarea>
        </div>
        <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
          {isSubmitting ? (
            <><LuLoaderCircle className="animate-spin" size={20} /> SENDING...</>
          ) : (
            <><LuSend size={20} /> SEND MESSAGE</>
          )}
        </button>
      </form>
    </div>
  );
}

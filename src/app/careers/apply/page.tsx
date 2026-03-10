'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
  LuBriefcase, LuMapPin, LuClock, LuUpload, LuSend, 
  LuChevronLeft, LuLoader, LuCircleCheck, LuUser, 
  LuMail, LuPhone, LuLink as LuLinkIcon, LuFileText
} from 'react-icons/lu';
import Link from 'next/link';
import { getJobs, WP_URL } from '@/lib/wordpress';
import SEO from '@/components/SEO';
import { useToast } from '@/components/ui/Toast';
import styles from './apply.module.css';

interface ApplicationData {
  name: string;
  email: string;
  phone: string;
  experience: string;
  portfolio: string;
  message: string;
  resume_url?: string;
}

function ApplicationForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { showToast } = useToast();
  
  const jobId = searchParams.get('job_id');
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Form State
  const [formData, setFormData] = useState<ApplicationData>({
    name: '',
    email: '',
    phone: '',
    experience: '',
    portfolio: '',
    message: '',
  });
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeError, setResumeError] = useState('');

  useEffect(() => {
    const fetchJobData = async () => {
      if (!jobId) {
        setLoading(false);
        return;
      }
      try {
        const allJobs = await getJobs();
        const found = allJobs.find((j: any) => j.id.toString() === jobId);
        if (found) {
          setJob({
            id: found.id,
            title: found.title.rendered,
            location: found.job_location || 'Bangalore',
            type: found.job_type || 'Full-time'
          });
        }
      } catch (err) {
        console.error('Error fetching job:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchJobData();
  }, [jobId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setResumeError('');
    if (file) {
      if (file.type !== 'application/pdf') {
        setResumeError('Please upload only PDF files.');
        setResumeFile(null);
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        setResumeError('File size must be less than 2MB.');
        setResumeFile(null);
        return;
      }
      setResumeFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobId) return;
    if (!resumeFile) {
      setResumeError('Please upload your resume (PDF).');
      return;
    }

    setSubmitting(true);
    try {
      // Create FormData to send both text and file
      const formDataToSend = new FormData();
      formDataToSend.append('job_id', jobId);
      formDataToSend.append('name', formData.name);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('phone', formData.phone);
      formDataToSend.append('experience', formData.experience);
      formDataToSend.append('portfolio', formData.portfolio);
      formDataToSend.append('message', formData.message);
      formDataToSend.append('resume', resumeFile);

      // Submit Application (Endpoint handles upload internally)
      const response = await fetch(`${WP_URL}/vmsoftsys/v1/jobs/apply`, {
        method: 'POST',
        // Note: Do not set Content-Type header when sending FormData; 
        // the browser will set it automatically with the correct boundary.
        body: formDataToSend
      });

      const result = await response.json();
      if (response.ok && result.success) {
        setSubmitted(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        showToast('error', result.message || 'Failed to submit application');
      }
    } catch (err) {
      showToast('error', 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };


  if (loading) {
    return (
      <div className={styles.loadingState}>
        <LuLoader className="animate-spin" size={48} />
        <p>Loading job details...</p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className={styles.successState}>
        <div className={styles.successIcon}>
          <LuCircleCheck size={80} />
        </div>
        <h1>Application Received!</h1>
        <p>Thank you for applying for the <strong>{job?.title}</strong> position. Our HR team will review your profile and get back to you shortly.</p>
        <div className={styles.successActions}>
          <Link href="/careers" className="btn-brand" prefetch={false}>Back to Careers</Link>
          <Link href="/" className="btn-brandSecondary" prefetch={false}>Go to Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.applyContainer}>
      <Link href="/careers" className={styles.backLink} prefetch={false}>
        <LuChevronLeft size={20} /> Back to Careers
      </Link>

      <div className={styles.applyGrid}>
        {/* Job Info */}
        <div className={styles.jobSidebar}>
          <div className={styles.jobBrief}>
            <span className={styles.applyTag}>Applying For</span>
            <h1>{job?.title || 'Open Position'}</h1>
            <div className={styles.jobMeta}>
              <div className={styles.metaItem}><LuMapPin size={18} /> {job?.location}</div>
              <div className={styles.metaItem}><LuBriefcase size={18} /> {job?.type}</div>
            </div>
            <div className={styles.benefits}>
              <h3>Why VM Softsys?</h3>
              <ul>
                <li>Innovative environment</li>
                <li>Professional growth</li>
                <li>Health & Wellness perks</li>
                <li>Flexible work culture</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Application Form */}
        <div className={styles.formCard}>
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.formSection}>
              <h3>Personal Information</h3>
              <div className={styles.inputGrid}>
                <div className={styles.formGroup}>
                  <label htmlFor="name"><LuUser size={16} /> Full Name *</label>
                  <input 
                    type="text" id="name" name="name" required 
                    placeholder="Enter your full name"
                    value={formData.name} onChange={handleChange}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="email"><LuMail size={16} /> Email Address *</label>
                  <input 
                    type="email" id="email" name="email" required 
                    placeholder="john@example.com"
                    value={formData.email} onChange={handleChange}
                  />
                </div>
              </div>
              <div className={styles.inputGrid}>
                <div className={styles.formGroup}>
                  <label htmlFor="phone"><LuPhone size={16} /> Phone Number *</label>
                  <input 
                    type="tel" id="phone" name="phone" required 
                    placeholder="+91 98765 43210"
                    value={formData.phone} onChange={handleChange}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="experience"><LuClock size={16} /> Total Experience *</label>
                  <input 
                    type="text" id="experience" name="experience" required 
                    placeholder="e.g. 3 Years"
                    value={formData.experience} onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            <div className={styles.formSection}>
              <h3>Professional Details</h3>
              <div className={styles.formGroup}>
                <label htmlFor="resume"><LuUpload size={16} /> Resume (PDF, Max 2MB) *</label>
                <input 
                  type="file" id="resume" name="resume" accept=".pdf" 
                  required onChange={handleFileChange}
                  className={resumeError ? styles.inputError : ''}
                />
                {resumeError && <p className={styles.errorMessage}>{resumeError}</p>}
                {resumeFile && <p className={styles.fileName}>Selected: {resumeFile.name}</p>}
              </div>
               <div className={styles.formGroup}>
                <label htmlFor="portfolio"><LuLinkIcon size={16} /> Portfolio / LinkedIn URL</label>
                <input 
                  type="url" id="portfolio" name="portfolio" 
                  placeholder="https://..."
                  value={formData.portfolio} onChange={handleChange}
                />
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="message"><LuFileText size={16} /> Why should we hire you? (Optional Cover Letter)</label>
                <textarea 
                  id="message" name="message" rows={4}
                  placeholder="Briefly describe your skills and achievements..."
                  value={formData.message} onChange={handleChange}
                ></textarea>
              </div>
            </div>


            <button type="submit" className={styles.submitBtn} disabled={submitting}>
              {submitting ? (
                <><LuLoader className="animate-spin" size={20} /> Submitting...</>
              ) : (
                <><LuSend size={20} /> Submit Application</>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function ApplyPage() {
  return (
    <>
      <SEO 
        title="Apply for Job"
        description="Join our team of experts at VM SoftSys"
      />
      <div className="container">
        <Suspense fallback={<div className={styles.loadingState}><LuLoader className="animate-spin" size={48} /></div>}>
          <ApplicationForm />
        </Suspense>
      </div>
    </>
  );
}

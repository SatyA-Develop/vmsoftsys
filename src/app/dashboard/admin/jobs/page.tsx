'use client';

import React, { useState, useEffect } from 'react';
import {
  LuPlus, LuPencil, LuTrash2, LuSearch, LuX, LuImage as LuImageIcon,
  LuLoaderCircle, LuMapPin, LuBriefcase, LuClock, LuDollarSign, LuCalendar, LuBuilding2,
  LuUsers, LuPhone, LuMail, LuExternalLink, LuFileText
} from 'react-icons/lu';
import 'react-quill-new/dist/quill.snow.css';
import { getJobs, manageJob, uploadMedia, getJobApplicants } from '@/lib/wordpress';
import { useToast } from '@/components/ui/Toast';
import styles from '../../content/content.module.css';
import { customConfirm } from '@/components/ui/ConfirmDialog';
import { decodeHTML } from '@/lib/dom-utils';

import RichTextEditor from '@/components/ui/RichTextEditor';

interface Job {
  id: number;
  title: { rendered: string };
  content: { rendered: string };
  excerpt: { rendered: string };
  status: string;
  date: string;
  featured_image: string;
  featured_media: number;
  job_location: string;
  job_type: string;
  job_experience: string;
  job_salary: string;
  job_deadline: string;
  job_department: string;
}

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship', 'Remote'];

export default function JobsManagement() {
  const { showToast } = useToast();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [user, setUser] = useState<any>(null);

  // Applicants view state
  const [isApplicantsModalOpen, setIsApplicantsModalOpen] = useState(false);
  const [applicants, setApplicants] = useState<any[]>([]);
  const [viewingJobId, setViewingJobId] = useState<number | null>(null);
  const [viewingJobTitle, setViewingJobTitle] = useState('');
  const [applicantsLoading, setApplicantsLoading] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState('publish');
  const [featuredImage, setFeaturedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [featuredMediaId, setFeaturedMediaId] = useState(0);
  const [jobLocation, setJobLocation] = useState('');
  const [jobType, setJobType] = useState('Full-time');
  const [jobExperience, setJobExperience] = useState('');
  const [jobSalary, setJobSalary] = useState('');
  const [jobDeadline, setJobDeadline] = useState('');
  const [jobDepartment, setJobDepartment] = useState('');


  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) setUser(JSON.parse(savedUser));
    fetchJobs();
  }, []);

  // Role guard — only admin & hr_management
  const canManage = user?.role === 'administrator' || user?.role === 'hr_management';

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token') || undefined;
      const data = await getJobs(token);
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch jobs:', err);
      showToast('error', 'Failed to load job listings');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setContent('');
    setStatus('publish');
    setFeaturedImage(null);
    setImagePreview('');
    setFeaturedMediaId(0);
    setJobLocation('');
    setJobType('Full-time');
    setJobExperience('');
    setJobSalary('');
    setJobDeadline('');
    setJobDepartment('');
  };

  const handleOpenModal = (job: Job | null = null) => {
    resetForm();
    if (job) {
      setEditingJob(job);
      setTitle(decodeHTML(job.title.rendered));
      setContent(job.content.rendered);
      setStatus(job.status);
      setFeaturedMediaId(job.featured_media || 0);
      setImagePreview(job.featured_image || '');
      setJobLocation(job.job_location || '');
      setJobType(job.job_type || 'Full-time');
      setJobExperience(job.job_experience || '');
      setJobSalary(job.job_salary || '');
      setJobDeadline(job.job_deadline || '');
      setJobDepartment(job.job_department || '');
    } else {
      setEditingJob(null);
    }
    setIsModalOpen(true);
  };

  const handleViewApplicants = async (job: Job) => {
    setViewingJobId(job.id);
    setViewingJobTitle(decodeHTML(job.title.rendered));
    setIsApplicantsModalOpen(true);
    setApplicantsLoading(true);
    try {
      const token = localStorage.getItem('token') || undefined;
      const data = await getJobApplicants(job.id, token);
      setApplicants(data);
    } catch (err) {
      console.error(err);
      showToast('error', 'Failed to load applicants');
    } finally {
      setApplicantsLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFeaturedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { showToast('error', 'Job title is required'); return; }
    setFormLoading(true);
    try {
      const token = localStorage.getItem('token') || undefined;
      let mediaId = featuredMediaId;

      if (featuredImage) {
        try {
          const mediaRes = await uploadMedia(featuredImage, token);
          if (mediaRes?.id) mediaId = mediaRes.id;
        } catch {
          showToast('error', 'Image upload failed, saving without new image.');
        }
      }

      const payload = {
        id: editingJob?.id,
        title,
        content,
        status,
        featured_media: mediaId,
        job_location: jobLocation,
        job_type: jobType,
        job_experience: jobExperience,
        job_salary: jobSalary,
        job_deadline: jobDeadline,
        job_department: jobDepartment,
      };

      const result = await manageJob(editingJob ? 'update' : 'create', payload, token);
      if (result?.success || result?.id) {
        await fetchJobs();
        setIsModalOpen(false);
        showToast('success', `Job ${editingJob ? 'updated' : 'created'} successfully!`);
      }
    } catch (err: any) {
      showToast('error', err.message || 'Failed to save job');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (jobId: number) => {
    if (!(await customConfirm('Delete this job opening? This cannot be undone.'))) return;
    try {
      const token = localStorage.getItem('token') || undefined;
      await manageJob('delete', { id: jobId }, token);
      setJobs(prev => prev.filter(j => j.id !== jobId));
      showToast('success', 'Job deleted successfully!');
    } catch (err: any) {
      showToast('error', err.message || 'Failed to delete job');
    }
  };

  const filteredJobs = jobs.filter(j =>
    j.title.rendered.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (j.job_department || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (j.job_location || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getJobTypeBadgeColor = (type: string) => {
    const map: Record<string, string> = {
      'Full-time': '#22c55e',
      'Part-time': '#f59e0b',
      'Contract': '#3b82f6',
      'Freelance': '#8b5cf6',
      'Internship': '#ec4899',
      'Remote': '#06b6d4',
    };
    return map[type] || '#6b7280';
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Job Openings</h1>
          <p className={styles.subtitle}>
            Manage career opportunities — {filteredJobs.length} job{filteredJobs.length !== 1 ? 's' : ''} listed
          </p>
        </div>
        {canManage && (
          <button className={styles.addButton} onClick={() => handleOpenModal()}>
            <LuPlus size={20} />
            Post New Job
          </button>
        )}
      </header>

      {/* Search */}
      <div className={styles.searchBar}>
        <LuSearch size={20} className={styles.searchIcon} />
        <input
          type="text"
          placeholder="Search by title, department, or location..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Jobs Grid */}
      {loading ? (
        <div className={styles.loadingState}>
          <LuLoaderCircle size={40} className="animate-spin" />
          <p>Loading job openings...</p>
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className={styles.loadingState}>
          <LuBriefcase size={48} style={{ opacity: 0.3 }} />
          <p style={{ color: 'var(--text-muted)' }}>No job openings found.</p>
          {canManage && (
            <button className={styles.addButton} onClick={() => handleOpenModal()} style={{ marginTop: '1rem' }}>
              <LuPlus size={18} /> Post First Job
            </button>
          )}
        </div>
      ) : (
        <div className={styles.cardGrid}>
          {filteredJobs.map(job => (
            <div key={job.id} className={styles.card}>
              <div className={styles.cardImage}>
                {job.featured_image ? (
                  <img src={job.featured_image} alt={job.title.rendered}
                    onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                ) : (
                  <div className={styles.imagePlaceholder}>
                    <LuBriefcase size={40} />
                  </div>
                )}
                <span className={`${styles.statusBadge} ${job.status === 'publish' ? styles.statusPublished : styles.statusDraft}`}>
                  {job.status}
                </span>
                {job.job_type && (
                  <span style={{
                    position: 'absolute', bottom: 10, left: 10,
                    background: getJobTypeBadgeColor(job.job_type),
                    color: 'white', padding: '0.2rem 0.65rem',
                    borderRadius: '20px', fontSize: '0.7rem', fontWeight: 700,
                  }}>
                    {job.job_type}
                  </span>
                )}
              </div>

              <div className={styles.cardContent}>
                <h2 className={styles.cardTitle}>{decodeHTML(job.title.rendered)}</h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '0.75rem' }}>
                  {job.job_department && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      <LuBuilding2 size={13} /> {job.job_department}
                    </div>
                  )}
                  {job.job_location && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      <LuMapPin size={13} /> {job.job_location}
                    </div>
                  )}
                  {job.job_experience && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      <LuClock size={13} /> {job.job_experience}
                    </div>
                  )}
                  {job.job_salary && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: 'var(--primary)' }}>
                      <LuDollarSign size={13} /> {job.job_salary}
                    </div>
                  )}
                  {job.job_deadline && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      <LuCalendar size={13} /> Apply by: {job.job_deadline}
                    </div>
                  )}
                </div>

                <div className={styles.cardMeta}>
                  <span>Posted: {new Date(job.date).toLocaleDateString()}</span>
                </div>
              </div>

              {canManage && (
                <div className={styles.cardActions}>
                  <button className={`${styles.actionBtn} ${styles.viewBtn}`} onClick={() => handleViewApplicants(job)} style={{ background: 'var(--primary-blue)', color: 'white' }}>
                    <LuUsers size={15} /> Applicants
                  </button>
                  <button className={`${styles.actionBtn} ${styles.editBtn}`} onClick={() => handleOpenModal(job)}>
                    <LuPencil size={15} /> Edit
                  </button>
                  <button className={`${styles.actionBtn} ${styles.deleteBtn}`} onClick={() => handleDelete(job.id)}>
                    <LuTrash2 size={15} /> Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <header className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>{editingJob ? 'Edit Job Opening' : 'Post New Job Opening'}</h2>
              <button className={styles.closeBtn} onClick={() => setIsModalOpen(false)}><LuX size={24} /></button>
            </header>

            {formLoading && (
              <div className={styles.loadingOverlay}>
                <LuLoaderCircle size={40} className="animate-spin" />
              </div>
            )}

            <form className={styles.form} onSubmit={handleSubmit}>
              {/* Title */}
              <div className={styles.formGroup}>
                <label>Job Title *</label>
                <input type="text" value={title} onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Senior React Developer" required />
              </div>

              {/* Row: Department + Status */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className={styles.formGroup}>
                  <label>Department</label>
                  <input type="text" value={jobDepartment} onChange={e => setJobDepartment(e.target.value)}
                    placeholder="e.g. Engineering" />
                </div>
                <div className={styles.formGroup}>
                  <label>Status</label>
                  <select value={status} onChange={e => setStatus(e.target.value)}>
                    <option value="publish">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              {/* Row: Location + Job Type */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className={styles.formGroup}>
                  <label>Location</label>
                  <input type="text" value={jobLocation} onChange={e => setJobLocation(e.target.value)}
                    placeholder="e.g. Bengaluru, India / Remote" />
                </div>
                <div className={styles.formGroup}>
                  <label>Job Type</label>
                  <select value={jobType} onChange={e => setJobType(e.target.value)}>
                    {JOB_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              {/* Row: Experience + Salary */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className={styles.formGroup}>
                  <label>Experience Required</label>
                  <input type="text" value={jobExperience} onChange={e => setJobExperience(e.target.value)}
                    placeholder="e.g. 2–4 years" />
                </div>
                <div className={styles.formGroup}>
                  <label>Salary / CTC</label>
                  <input type="text" value={jobSalary} onChange={e => setJobSalary(e.target.value)}
                    placeholder="e.g. ₹6–10 LPA" />
                </div>
              </div>

              {/* Deadline */}
              <div className={styles.formGroup}>
                <label>Application Deadline</label>
                <input type="date" value={jobDeadline} onChange={e => setJobDeadline(e.target.value)} />
              </div>

              {/* Featured Image */}
              <div className={styles.formGroup}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label>Featured Image</label>
                  {imagePreview && (
                    <button type="button" onClick={() => { setFeaturedImage(null); setFeaturedMediaId(0); setImagePreview(''); }}
                      style={{ fontSize: '0.8rem', color: '#ff4d4d', background: 'none', border: 'none', cursor: 'pointer' }}>
                      Remove Image
                    </button>
                  )}
                </div>
                <div className={styles.imageUpload} onClick={() => document.getElementById('jobFeaturedImage')?.click()}>
                  <input type="file" id="jobFeaturedImage" hidden accept="image/*" onChange={handleImageChange} />
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className={styles.imagePreview} />
                  ) : (
                    <>
                      <LuImageIcon size={36} style={{ margin: '0 auto 0.75rem', display: 'block', opacity: 0.4 }} />
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Click to upload a featured image</p>
                    </>
                  )}
                </div>
              </div>

              {/* Job Description */}
              <div className={styles.formGroup}>
                <label>Job Description</label>
                <div className={styles.editorWrapper}>
                    <RichTextEditor 
                      value={content}
                      onChange={setContent}
                      placeholder="Describe the role, responsibilities, qualifications, and benefits..."
                    />
                </div>
              </div>

              <div className={styles.formActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className={styles.submitBtn} disabled={formLoading}>
                  {formLoading ? <LuLoaderCircle size={16} className="animate-spin" /> : (editingJob ? 'Update Job' : 'Post Job')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Applicants Modal */}
      {isApplicantsModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal} style={{ maxWidth: '900px' }}>
            <header className={styles.modalHeader}>
              <div>
                <h2 className={styles.modalTitle}>Applicants for {viewingJobTitle}</h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{applicants.length} total applications</p>
              </div>
              <button className={styles.closeBtn} onClick={() => setIsApplicantsModalOpen(false)}><LuX size={24} /></button>
            </header>

            <div style={{ padding: '1.5rem', maxHeight: '70vh', overflowY: 'auto' }}>
              {applicantsLoading ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '3rem', gap: '1rem' }}>
                  <LuLoaderCircle size={40} className="animate-spin" />
                  <p>Fetching applicants...</p>
                </div>
              ) : applicants.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '4rem' }}>
                  <LuUsers size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                  <p>No applications received for this position yet.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {applicants.map((app, i) => (
                    <div key={i} style={{
                      background: '#f8fafc', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border-light)',
                      display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem'
                    }}>
                      <div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '0.5rem' }}>{app.name}</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><LuMail size={14} /> {app.email}</span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><LuPhone size={14} /> {app.phone}</span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><LuClock size={14} /> {app.experience} Experience</span>
                        </div>
                      </div>
                      <div>
                        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                          <a href={app.resume_url} target="_blank" rel="noopener noreferrer" style={{
                            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                            padding: '0.6rem', background: 'white', border: '1px solid var(--border-light)', borderRadius: '8px',
                            fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary-blue)', textDecoration: 'none'
                          }}>
                            <LuFileText size={14} /> Resume
                          </a>
                          {app.portfolio && (
                            <a href={app.portfolio} target="_blank" rel="noopener noreferrer" style={{
                              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                              padding: '0.6rem', background: 'white', border: '1px solid var(--border-light)', borderRadius: '8px',
                              fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', textDecoration: 'none'
                            }}>
                              <LuExternalLink size={14} /> Portfolio
                            </a>
                          )}
                        </div>
                        <div style={{ background: 'white', padding: '1rem', borderRadius: '12px', fontSize: '0.85rem', border: '1px solid var(--border-light)' }}>
                          <strong style={{ display: 'block', marginBottom: '0.4rem' }}>Message/Cover Letter:</strong>
                          <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{app.message || 'No message provided.'}</p>
                        </div>
                        <div style={{ borderTop: '1px solid var(--border-light)', marginTop: '1rem', paddingTop: '0.75rem', textAlign: 'right', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          Applied on: {new Date(app.date).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

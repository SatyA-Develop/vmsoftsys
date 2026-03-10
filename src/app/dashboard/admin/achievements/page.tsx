'use client';

import React, { useState, useEffect } from 'react';
import { LuPlus, LuAward, LuTrash2, LuPencil, LuCalendar, LuUser, LuSearch, LuLoaderCircle, LuX, LuImage as ImageIcon } from 'react-icons/lu';
import { getAchievements, manageAchievement, deleteAchievement, getUsers, uploadMedia } from '@/lib/wordpress';
import { useToast } from '@/components/ui/Toast';
import Modal from '@/components/ui/Modal';
import styles from './achievements.module.css';
import { customConfirm } from '@/components/ui/ConfirmDialog';

export default function AchievementManagement() {
  const { showToast } = useToast();
  const [achievements, setAchievements] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAchievement, setEditingAchievement] = useState<any>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Form State
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [assignedUsers, setAssignedUsers] = useState<number[]>([]);
  const [featuredImage, setFeaturedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [featuredMediaId, setFeaturedMediaId] = useState<number>(0);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token') || undefined;
      const [achData, empData] = await Promise.all([
        getAchievements(token),
        getUsers(token)
      ]);
      setAchievements(Array.isArray(achData) ? achData : []);
      setEmployees(Array.isArray(empData) ? empData : []);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (achievement: any = null) => {
    if (achievement) {
      setEditingAchievement(achievement);
      setTitle(achievement.title);
      setContent(achievement.content);
      setAssignedUsers(achievement.assigned_users || []);
      setFeaturedMediaId(achievement.featured_media || 0);
      setImagePreview(achievement.image || '');
    } else {
      setEditingAchievement(null);
      setTitle('');
      setContent('');
      setAssignedUsers([]);
      setFeaturedMediaId(0);
      setImagePreview('');
    }
    setFeaturedImage(null);
    setIsModalOpen(true);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFeaturedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleEmployee = (id: number) => {
    setAssignedUsers(prev => 
      prev.includes(id) ? prev.filter(uid => uid !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (assignedUsers.length === employees.length) {
      setAssignedUsers([]);
    } else {
      setAssignedUsers(employees.map(emp => emp.id));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      const token = localStorage.getItem('token') || undefined;
      
      let mediaId = featuredMediaId;
      if (featuredImage) {
        try {
          const mediaRes = await uploadMedia(featuredImage, token);
          if (mediaRes && mediaRes.id) {
            mediaId = mediaRes.id;
          }
        } catch (uploadError) {
          console.error('Image upload failed:', uploadError);
          showToast('error', 'Failed to upload image. Saving achievement without new image.');
        }
      }

      const achievementData = {
        id: editingAchievement?.id,
        title,
        content,
        assigned_users: assignedUsers,
        featured_media: mediaId
      };

      await manageAchievement(
        editingAchievement ? 'update' : 'create',
        achievementData,
        token
      );

      setIsModalOpen(false);
      fetchData();
      showToast('success', editingAchievement ? 'Achievement updated' : 'Achievement published successfully!');
    } catch (err) {
      showToast('error', 'Error saving achievement');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!(await customConfirm('Are you sure you want to delete this achievement?'))) return;
    try {
      const token = localStorage.getItem('token') || undefined;
      await deleteAchievement(id, token);
      fetchData();
      showToast('success', 'Achievement deleted');
    } catch (err) {
      showToast('error', 'Error deleting achievement');
    }
  };

  const filteredEmployees = employees.filter(emp => 
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Achievement <span className="gradient-text">Management</span></h1>
          <p className={styles.subtitle}>Recognize and reward employee excellence</p>
        </div>
        <button className={styles.addBtn} onClick={() => handleOpenModal()}>
          <LuPlus size={20} />
          <span>Post Achievement</span>
        </button>
      </header>

      <div className={styles.grid}>
        <div className={`${styles.card} glass`}>
          <div className={styles.cardHeader}>
            <h3>Recent Achievements</h3>
          </div>
          
          <div className={styles.achievementList}>
            {loading ? (
              <div className={styles.loadingState}>
                <LuLoaderCircle className="animate-spin" />
                <p>Loading achievements...</p>
              </div>
            ) : achievements.length === 0 ? (
              <div className={styles.emptyState}>No achievements posted yet.</div>
            ) : (
              achievements.map((ach) => (
                <div key={ach.id} className={styles.achievementItem}>
                  {ach.image ? (
                    <img src={ach.image} className={styles.achievementImage} alt="" />
                  ) : (
                    <div className={styles.placeholderImg}>
                      <LuAward size={32} />
                    </div>
                  )}
                  <div className={styles.achievementInfo}>
                    <h4 className={styles.achievementTitle}>{ach.title}</h4>
                    <div className={styles.achievementDate}>
                      <LuCalendar size={14} />
                      <span>{new Date(ach.date).toLocaleDateString()}</span>
                    </div>
                    <div className={styles.assignedBadge}>
                      {ach.assigned_users.length} Employees Recognized
                    </div>
                  </div>
                  <div className={styles.actions}>
                    <button className={`${styles.actionBtn} ${styles.editBtn}`} onClick={() => handleOpenModal(ach)}>
                      <LuPencil size={18} />
                    </button>
                    <button className={`${styles.actionBtn} ${styles.deleteBtn}`} onClick={() => handleDelete(ach.id)}>
                      <LuTrash2 size={18} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className={`${styles.card} glass`}>
          <h3>Quick Stats</h3>
          <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '15px' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Total Achievements</p>
              <h2 style={{ fontSize: '2rem', marginTop: '0.5rem' }}>{achievements.length}</h2>
            </div>
            <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '15px' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Recognitions This Month</p>
              <h2 style={{ fontSize: '2rem', marginTop: '0.5rem' }}>
                {achievements.filter(a => new Date(a.date).getMonth() === new Date().getMonth()).length}
              </h2>
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={`${styles.modal} glass`}>
            <div className={styles.cardHeader}>
              <h2>{editingAchievement ? 'Edit Achievement' : 'Post New Achievement'}</h2>
              <button 
                className={styles.actionBtn} 
                onClick={() => setIsModalOpen(false)}
                style={{ border: 'none' }}
              >
                <LuX size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.inputGroup}>
                <label>Achievement Title</label>
                <input 
                  type="text" 
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g., Outstanding Performance Q1"
                  required 
                />
              </div>

              <div className={styles.inputGroup}>
                <label>Achievement Content</label>
                <textarea 
                  rows={4}
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  placeholder="Describe the clinical achievement or excellence shown by the staff..."
                  required
                />
              </div>

              <div className={styles.inputGroup}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <label>Achievement Badge/Image (Optional)</label>
                  {imagePreview && (
                      <button 
                      type="button" 
                      onClick={(e) => {
                          e.stopPropagation();
                          setFeaturedImage(null);
                          setFeaturedMediaId(0);
                          setImagePreview('');
                      }}
                      style={{ fontSize: '0.8rem', color: '#ff4d4d', background: 'none', border: 'none', cursor: 'pointer' }}
                      >
                      Remove Image
                      </button>
                  )}
                </div>
                <div 
                  className={styles.imageUpload} 
                  onClick={() => document.getElementById('featuredImage')?.click()}
                  style={{ minHeight: '150px', cursor: 'pointer' }}
                >
                  <input 
                    type="file" 
                    id="featuredImage" 
                    hidden 
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className={styles.imagePreview} style={{ maxHeight: '180px', objectFit: 'contain', margin: '0 auto' }} />
                  ) : (
                    <div style={{ textAlign: 'center', padding: '2rem' }}>
                      <ImageIcon size={32} style={{ margin: '0 auto 0.5rem', display: 'block', color: 'var(--text-secondary)' }} />
                      <p style={{ color: 'var(--text-secondary)' }}>Click to upload badge</p>
                    </div>
                  )}
                </div>
              </div>

              <div className={styles.inputGroup}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <label>Assign Employees ({assignedUsers.length})</label>
                  <button type="button" onClick={handleSelectAll} style={{ fontSize: '0.8rem', color: '#818cf8', background: 'none', border: 'none', cursor: 'pointer' }}>
                    {assignedUsers.length === employees.length ? 'Deselect All' : 'Select All'}
                  </button>
                </div>
                
                <div className={styles.searchBar} style={{ marginBottom: '1rem', position: 'relative' }}>
                  <LuSearch size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                  <input 
                    type="text" 
                    placeholder="Search employees..." 
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    style={{ paddingLeft: '3rem', width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '10px' }}
                  />
                </div>

                <div className={styles.employeeSelector}>
                  <div className={styles.employeeGrid}>
                    {filteredEmployees.map(emp => (
                      <label key={emp.id} className={styles.employeeCheckbox}>
                        <input 
                          type="checkbox" 
                          checked={assignedUsers.includes(emp.id)}
                          onChange={() => toggleEmployee(emp.id)}
                        />
                        <span className={styles.empName}>{emp.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className={styles.modalActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className={styles.createBtn} disabled={formLoading}>
                  {formLoading ? <LuLoaderCircle className="animate-spin" /> : (editingAchievement ? 'Update Achievement' : 'Publish Achievement')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

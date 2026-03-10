'use client';

import React, { useState, useEffect } from 'react';
import { 
  LuPlus, 
  LuPencil, 
  LuTrash2, 
  LuSearch, 
  LuX, 
  LuImage as ImageIcon, 
  LuLoaderCircle,
  LuUsers
} from 'react-icons/lu';
import 'react-quill-new/dist/quill.snow.css';

import RichTextEditor from '@/components/ui/RichTextEditor';
import { getTeamMembers, manageTeamMember, uploadMedia } from '@/lib/wordpress';
import { useToast } from '@/components/ui/Toast';
import styles from '../content.module.css';
import { customConfirm } from '@/components/ui/ConfirmDialog';
import { decodeHTML } from '@/lib/dom-utils';

interface TeamMember {
  id: number;
  title: { rendered: string };
  content: { rendered: string };
  excerpt: { rendered: string };
  status: string;
  date: string;
  _embedded?: {
    'wp:featuredmedia'?: Array<{ source_url: string }>;
  };
  featured_media?: number;
  priority?: number;
}

export default function TeamManagement() {
  const { showToast } = useToast();
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Form states
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [bio, setBio] = useState('');
  const [priority, setPriority] = useState<number | string>(99);
  const [status, setStatus] = useState('publish');
  const [featuredImage, setFeaturedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [featuredMediaId, setFeaturedMediaId] = useState<number | 0>(0);


  useEffect(() => {
    fetchTeam();
  }, []);

  const fetchTeam = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token') || undefined;
      const data = await getTeamMembers();
      setTeam(data);
    } catch (error) {
      console.error('Failed to fetch team members:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (member: TeamMember | null = null) => {
    if (member) {
      setEditingMember(member);
      setName(decodeHTML(member.title.rendered));
      setRole(decodeHTML(member.excerpt.rendered.replace(/<[^>]*>?/gm, '')));
      setBio(member.content.rendered);
      setPriority(member.priority ?? 99);
      setStatus(member.status);
      setFeaturedMediaId(member.featured_media || 0);
      setImagePreview(member._embedded?.['wp:featuredmedia']?.[0]?.source_url || '');
    } else {
      setEditingMember(null);
      setName('');
      setRole('');
      setBio('');
      setPriority(99);
      setStatus('publish');
      setFeaturedMediaId(0);
      setImagePreview('');
    }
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
        } catch (uploadError: any) {
          console.error('Image upload failed:', uploadError);
          showToast('error', 'Failed to upload image.');
        }
      }

      const memberData = {
        id: editingMember?.id,
        title: name,
        content: bio,
        excerpt: role,
        status: status,
        featured_media: mediaId,
        meta: { priority: Number(priority) || 99 }
      };

      const result = await manageTeamMember(
        editingMember ? 'update' : 'create',
        memberData,
        token
      );

      if (result.id || result.success) {
        await fetchTeam();
        setIsModalOpen(false);
        showToast('success', `Team member ${editingMember ? 'updated' : 'created'} successfully!`);
      }
    } catch (error: any) {
      console.error('Failed to save team member:', error);
      showToast('error', error.message || 'Error saving team member.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!(await customConfirm('Are you sure you want to delete this team member?'))) return;

    try {
      const token = localStorage.getItem('token') || undefined;
      await manageTeamMember('delete', { id }, token);
      await fetchTeam();
    } catch (error) {
      console.error('Failed to delete team member:', error);
    }
  };

  const filteredTeam = team.filter(m => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;
    return m.title.rendered.toLowerCase().includes(term) || 
           m.excerpt.rendered.toLowerCase().includes(term);
  });

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Team Members</h1>
          <p className={styles.subtitle}>Manage your team for the About page</p>
        </div>
        <button className={styles.addButton} onClick={() => handleOpenModal()}>
          <LuPlus size={20} />
          Add New Member
        </button>
      </header>

      <div className={styles.searchBar}>
        <LuSearch size={20} className={styles.searchIcon} />
        <input 
          type="text" 
          placeholder="Search team members..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <div className={styles.loadingState}>
          <LuLoaderCircle size={40} className="animate-spin" />
          <p>Loading members...</p>
        </div>
      ) : (
        <div className={styles.cardGrid}>
          {filteredTeam.map((m) => (
            <div key={m.id} className={styles.card}>
              <div className={styles.cardImage}>
                {m._embedded?.['wp:featuredmedia']?.[0]?.source_url ? (
                  <img src={m._embedded['wp:featuredmedia'][0].source_url} alt={m.title.rendered} />
                ) : (
                  <div className={styles.imagePlaceholder}>
                    <LuUsers size={40} />
                  </div>
                )}
                <span className={`${styles.statusBadge} ${m.status === 'publish' ? styles.statusPublished : styles.statusDraft}`}>
                  {m.status} (Priority: {m.priority ?? 99})
                </span>
              </div>
              <div className={styles.cardContent}>
                <h2 className={styles.cardTitle}>{decodeHTML(m.title.rendered)}</h2>
                <span className={styles.itemRole} style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem' }}>
                  {m.excerpt.rendered.replace(/<[^>]*>?/gm, '')}
                </span>
              </div>
              <div className={styles.cardActions}>
                <button className={`${styles.actionBtn} ${styles.editBtn}`} onClick={() => handleOpenModal(m)}>
                  <LuPencil size={16} />
                  Edit
                </button>
                <button className={`${styles.actionBtn} ${styles.deleteBtn}`} onClick={() => handleDelete(m.id)}>
                  <LuTrash2 size={16} />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <header className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>{editingMember ? 'Edit Member' : 'Add New Member'}</h2>
              <button className={styles.closeBtn} onClick={() => setIsModalOpen(false)}>
                <LuX size={24} />
              </button>
            </header>

            {formLoading && (
              <div className={styles.loadingOverlay}>
                <LuLoaderCircle size={40} className="animate-spin" />
              </div>
            )}

            <form className={styles.form} onSubmit={handleSubmit}>
              <div className={styles.formGroup}>
                <label>Member Name</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  placeholder="e.g. Satyabrata Dash"
                  required 
                />
              </div>

              <div className={styles.formGroup}>
                <label>Job Title (Role)</label>
                <input 
                  type="text" 
                  value={role} 
                  onChange={(e) => setRole(e.target.value)} 
                  placeholder="e.g. Full Stack Tech Lead"
                  required 
                />
              </div>

              <div className={styles.formGroup} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label>Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #ddd' }}>
                    <option value="publish">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
                <div>
                  <label>Display Priority (1 = First)</label>
                  <input 
                    type="number" 
                    value={priority} 
                    onChange={(e) => setPriority(e.target.value)} 
                    placeholder="99"
                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #ddd' }}
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label>Profile Photo</label>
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
                      Remove Photo
                    </button>
                  )}
                </div>
                <div className={styles.imageUpload} onClick={() => document.getElementById('featuredImage')?.click()}>
                  <input 
                    type="file" 
                    id="featuredImage" 
                    hidden 
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className={styles.imagePreview} style={{ objectFit: 'cover' }} />
                  ) : (
                    <>
                      <ImageIcon size={40} style={{ margin: '0 auto 1rem', display: 'block' }} />
                      <p>Click to upload photo</p>
                    </>
                  )}
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Bio (About the member)</label>
                <div className={styles.editorWrapper}>
                    <RichTextEditor 
                      value={bio}
                      onChange={setBio}
                      placeholder="Write a short bio..."
                    />
                </div>
              </div>

              <div className={styles.formActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className={styles.submitBtn}>
                  {editingMember ? 'Update Member' : 'Save Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

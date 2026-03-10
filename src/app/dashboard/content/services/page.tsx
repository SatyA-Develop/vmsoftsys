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
  LuBriefcase
} from 'react-icons/lu';
import 'react-quill-new/dist/quill.snow.css';

import RichTextEditor from '@/components/ui/RichTextEditor';
import { getServices, manageService, uploadMedia } from '@/lib/wordpress';
import { useToast } from '@/components/ui/Toast';
import styles from '../content.module.css';
import { customConfirm } from '@/components/ui/ConfirmDialog';
import { decodeHTML } from '@/lib/dom-utils';

interface Service {
  id: number;
  title: { rendered: string };
  content: { rendered: string };
  status: string;
  date: string;
  _embedded?: {
    'wp:featuredmedia'?: Array<{ source_url: string }>;
  };
  featured_media?: number;
  meta?: {
    service_icon?: string;
  };
}

export default function ServicesManagement() {
  const { showToast } = useToast();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Form states
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState('publish');
  const [featuredImage, setFeaturedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [featuredMediaId, setFeaturedMediaId] = useState<number | 0>(0);
  const [serviceIcon, setServiceIcon] = useState('');


  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token') || undefined;
      const data = await getServices(token);
      setServices(data);
    } catch (error) {
      console.error('Failed to fetch services:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (service: Service | null = null) => {
    if (service) {
      setEditingService(service);
      setTitle(decodeHTML(service.title.rendered));
      setContent(service.content.rendered);
      setStatus(service.status);
      setFeaturedMediaId(service.featured_media || 0);
      setImagePreview(service._embedded?.['wp:featuredmedia']?.[0]?.source_url || '');
      setServiceIcon(service.meta?.service_icon || '');
    } else {
      setEditingService(null);
      setTitle('');
      setContent('');
      setStatus('publish');
      setFeaturedMediaId(0);
      setImagePreview('');
      setServiceIcon('');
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
          showToast('error', 'Failed to upload image. Service will save without new image.');
        }
      }

      const serviceData = {
        id: editingService?.id,
        title: title,
        content: content,
        status: status,
        featured_media: mediaId,
        meta: {
          service_icon: serviceIcon
        }
      };

      const result = await manageService(
        editingService ? 'update' : 'create',
        serviceData,
        token
      );

      if (result.id || result.success) {
        await fetchServices();
        setIsModalOpen(false);
        showToast('success', `Service ${editingService ? 'updated' : 'created'} successfully!`);
      }
    } catch (error: any) {
      console.error('Failed to save service:', error);
      showToast('error', error.message || 'Error saving service. Please check your permissions.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!(await customConfirm('Are you sure you want to delete this service?'))) return;

    try {
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      const token = user?.token || localStorage.getItem('token') || undefined;
      await manageService('delete', { id }, token);
      await fetchServices();
    } catch (error) {
      console.error('Failed to delete service:', error);
    }
  };

  const filteredServices = services.filter(service => 
    service.title.rendered.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Services</h1>
          <p className={styles.subtitle}>Manage your company services</p>
        </div>
        <button className={styles.addButton} onClick={() => handleOpenModal()}>
          <LuPlus size={20} />
          Add New Service
        </button>
      </header>

      <div className={styles.searchBar}>
        <LuSearch size={20} className={styles.searchIcon} />
        <input 
          type="text" 
          placeholder="Search services..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <div className={styles.loadingState}>
          <LuLoaderCircle size={40} className="animate-spin" />
          <p>Loading services...</p>
        </div>
      ) : (
        <div className={styles.cardGrid}>
          {filteredServices.map((service) => (
            <div key={service.id} className={styles.card}>
              <div className={styles.cardImage}>
                {service._embedded?.['wp:featuredmedia']?.[0]?.source_url ? (
                  <img src={service._embedded['wp:featuredmedia'][0].source_url} alt={service.title.rendered} />
                ) : (
                  <div className={styles.imagePlaceholder}>
                    <LuBriefcase size={40} />
                  </div>
                )}
                <span className={`${styles.statusBadge} ${service.status === 'publish' ? styles.statusPublished : styles.statusDraft}`}>
                  {service.status}
                </span>
              </div>
              <div className={styles.cardContent}>
                <h2 className={styles.cardTitle}>{decodeHTML(service.title.rendered)}</h2>
                <div className={styles.cardMeta}>
                  <span>{new Date(service.date).toLocaleDateString()}</span>
                </div>
              </div>
              <div className={styles.cardActions}>
                <button className={`${styles.actionBtn} ${styles.editBtn}`} onClick={() => handleOpenModal(service)}>
                  <LuPencil size={16} />
                  Edit
                </button>
                <button className={`${styles.actionBtn} ${styles.deleteBtn}`} onClick={() => handleDelete(service.id)}>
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
              <h2 className={styles.modalTitle}>{editingService ? 'Edit Service' : 'Create New Service'}</h2>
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
                <label>Service Title</label>
                <input 
                  type="text" 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  placeholder="Enter service title"
                  required 
                />
              </div>

              <div className={styles.formGroup}>
                <label>Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="publish">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>

              <div className={styles.formGroup}>
                <label>Service Icon (Emoji or Lucide icon name)</label>
                <input 
                  type="text" 
                  value={serviceIcon} 
                  onChange={(e) => setServiceIcon(e.target.value)} 
                  placeholder="e.g. 💻 or Monitor"
                />
              </div>

              <div className={styles.formGroup}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label>Service Featured Image</label>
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
                <div className={styles.imageUpload} onClick={() => document.getElementById('featuredImage')?.click()}>
                  <input 
                    type="file" 
                    id="featuredImage" 
                    hidden 
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className={styles.imagePreview} />
                  ) : (
                    <>
                      <ImageIcon size={40} style={{ margin: '0 auto 1rem', display: 'block' }} />
                      <p>Click to upload service image</p>
                    </>
                  )}
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Description</label>
                <div className={styles.editorWrapper}>
                    <RichTextEditor 
                      value={content}
                      onChange={setContent}
                      placeholder="Describe the service..."
                    />
                </div>
              </div>

              <div className={styles.formActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className={styles.submitBtn}>
                  {editingService ? 'Update Service' : 'Create Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

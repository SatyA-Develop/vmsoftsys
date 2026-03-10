'use client';

import React, { useState, useEffect } from 'react';
import { 
  LuPlus, 
  LuTrash2, 
  LuImage as ImageIcon, 
  LuLoaderCircle,
  LuSave,
  LuLibrary,
  LuArrowRight,
  LuGripHorizontal,
  LuFolderOpen
} from 'react-icons/lu';
import { motion, AnimatePresence } from 'framer-motion';
import { getClientLogos, manageClientLogo, uploadMedia, getMedia } from '@/lib/wordpress';
import { useToast } from '@/components/ui/Toast';
import styles from './assets.module.css';
import { customConfirm } from '@/components/ui/ConfirmDialog';

interface ClientLogo {
  id: number;
  title: { rendered: string };
  menu_order: number;
  _embedded?: {
    'wp:featuredmedia'?: Array<{ source_url: string }>;
  };
  featured_media?: number;
}

interface MediaItem {
  id: number;
  source_url: string;
  title: { rendered: string };
  mime_type: string;
}

export default function AssetsManagement() {
  const { showToast } = useToast();
  const [logos, setLogos] = useState<ClientLogo[]>([]);
  const [mediaLibrary, setMediaLibrary] = useState<MediaItem[]>([]);
  const [showLibrary, setShowLibrary] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [draggedItemIndex, setDraggedItemIndex] = useState<number | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token') || undefined;
      const [logoData, mediaData] = await Promise.all([
        getClientLogos(token),
        getMedia(token)
      ]);
      setLogos(logoData);
      setMediaLibrary(mediaData.filter((m: any) => m.mime_type.startsWith('image/')));
    } catch (error) {
      console.error('Failed to fetch data:', error);
      showToast('error', 'Failed to load assets');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const token = localStorage.getItem('token') || undefined;

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const mediaRes = await uploadMedia(file, token);
        if (mediaRes && mediaRes.id) {
          await manageClientLogo('create', {
            title: file.name.split('.')[0],
            featured_media: mediaRes.id,
            menu_order: logos.length + i
          }, token);
        }
      }
      showToast('success', 'Logos uploaded successfully');
      fetchData();
    } catch (error) {
      console.error('Upload failed:', error);
      showToast('error', 'Some uploads failed');
    } finally {
      setIsUploading(false);
    }
  };

  const addFromLibrary = async (media: MediaItem) => {
    const token = localStorage.getItem('token') || undefined;
    try {
      setSaving(true);
      await manageClientLogo('create', {
        title: media.title.rendered || 'Logo',
        featured_media: media.id,
        menu_order: logos.length
      }, token);
      showToast('success', 'Added to portfolio');
      fetchData();
    } catch (error) {
      showToast('error', 'Failed to add from library');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!(await customConfirm('Are you sure you want to delete this logo from the portfolio?'))) return;

    try {
      const token = localStorage.getItem('token') || undefined;
      await manageClientLogo('delete', { id }, token);
      setLogos(logos.filter(l => l.id !== id));
      showToast('success', 'Logo removed');
    } catch (error) {
      showToast('error', 'Failed to delete logo');
    }
  };

  // Swapping Logic
  const handleDragStart = (index: number) => {
    setDraggedItemIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
  };

  const handleDrop = (index: number) => {
    if (draggedItemIndex === null || draggedItemIndex === index) return;

    const newLogos = [...logos];
    const itemToMove = newLogos[draggedItemIndex];
    newLogos.splice(draggedItemIndex, 1);
    newLogos.splice(index, 0, itemToMove);
    
    setLogos(newLogos);
    setDraggedItemIndex(null);
  };

  const saveOrder = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('token') || undefined;
      await Promise.all(
        logos.map((logo, index) => 
          manageClientLogo('update', { id: logo.id, menu_order: index }, token)
        )
      );
      showToast('success', 'Positions updated!');
    } catch (error) {
      showToast('error', 'Failed to save positions');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.titleArea}>
          <h1 className={styles.title}>Asset Management</h1>
          <p className={styles.subtitle}>Manage your portfolio and previous logo assets</p>
        </div>
        <div className={styles.topActions}>
          <button className={styles.libToggle} onClick={() => setShowLibrary(!showLibrary)}>
            {showLibrary ? <LuFolderOpen size={18} /> : <LuLibrary size={18} />}
            {showLibrary ? 'Back to Portfolio' : 'Media Library'}
          </button>
          <button className={styles.saveBtn} onClick={saveOrder} disabled={saving}>
            {saving ? <LuLoaderCircle size={18} className="animate-spin" /> : <LuSave size={18} />}
            Save Order
          </button>
          <label className={styles.uploadBtn}>
            {isUploading ? <LuLoaderCircle size={18} className="animate-spin" /> : <LuPlus size={18} />}
            Upload New
            <input type="file" multiple hidden accept="image/*" onChange={handleUpload} disabled={isUploading} />
          </label>
        </div>
      </header>

      {loading ? (
        <div className={styles.loadingState}>
          <LuLoaderCircle size={40} className="animate-spin" />
          <p>Initializing asset manager...</p>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {!showLibrary ? (
            <motion.div 
              key="portfolio"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className={styles.portfolioSection}
            >
              <div className={styles.sectionHeader}>
                <h2>Active Portfolio logos</h2>
                <p>Drag images to interchange positions. The first one will appear first.</p>
              </div>

              <div className={styles.grid}>
                {logos.map((logo, index) => (
                  <motion.div 
                    key={logo.id} 
                    layout
                    draggable
                    onDragStart={() => handleDragStart(index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDrop={() => handleDrop(index)}
                    className={`${styles.logoCard} ${draggedItemIndex === index ? styles.dragging : ''}`}
                  >
                    <div className={styles.cardInfo}>
                       <LuGripHorizontal size={14} className={styles.grip} />
                       <span>Slot {index + 1}</span>
                    </div>
                    <div className={styles.cardImage}>
                      {logo._embedded?.['wp:featuredmedia']?.[0]?.source_url ? (
                        <img src={logo._embedded['wp:featuredmedia'][0].source_url} alt="" />
                      ) : (
                        <ImageIcon size={30} />
                      )}
                    </div>
                    <div className={styles.cardFooter}>
                      <button className={styles.deleteBtn} onClick={() => handleDelete(logo.id)}>
                        <LuTrash2 size={16} />
                      </button>
                    </div>
                  </motion.div>
                ))}
                
                <label className={styles.addCard}>
                    <LuPlus size={32} />
                    <span>Upload Logo</span>
                    <input type="file" hidden accept="image/*" onChange={handleUpload} />
                </label>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="library"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className={styles.librarySection}
            >
              <div className={styles.sectionHeader}>
                <h2>Previous Assets (Media Library)</h2>
                <p>Select any previous logos to add them to your active portfolio.</p>
              </div>

              <div className={styles.grid}>
                {mediaLibrary.map((media) => {
                  const alreadyUsed = logos.some(l => l.featured_media === media.id);
                  return (
                    <div key={media.id} className={`${styles.logoCard} ${styles.libraryCard}`}>
                      <div className={styles.cardImage}>
                        <img src={media.source_url} alt="" />
                      </div>
                      <div className={styles.cardOverlay}>
                        {alreadyUsed ? (
                          <span className={styles.usedBadge}>In Portfolio</span>
                        ) : (
                          <button onClick={() => addFromLibrary(media)} className={styles.addToBtn}>
                            Add to Portfolio <LuArrowRight size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}

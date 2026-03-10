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
  LuExternalLink,
  LuChevronRight
} from 'react-icons/lu';
import 'react-quill-new/dist/quill.snow.css';

import RichTextEditor from '@/components/ui/RichTextEditor';
import { getPosts, managePost, uploadMedia, getCategories, manageCategory, deleteCategory } from '@/lib/wordpress';
import { useToast } from '@/components/ui/Toast';
import { LuFolderPlus, LuSettings2, LuTrash } from 'react-icons/lu';
import styles from '../content.module.css';
import { customConfirm } from '@/components/ui/ConfirmDialog';
import { decodeHTML } from '@/lib/dom-utils';

interface Post {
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
  featured_image?: string; // Flattened version from our custom endpoint
  categories?: number[];
  category_names?: string[];
}

interface Category {
  id: number;
  name: string;
  slug?: string;
  description: string;
  count: number;
}

export default function BlogManagement() {
  const { showToast } = useToast();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Form states
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState('publish');
  const [featuredImage, setFeaturedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [featuredMediaId, setFeaturedMediaId] = useState<number | 0>(0);
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);

  // Category management states
  const [categories, setCategories] = useState<Category[]>([]);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [catName, setCatName] = useState('');
  const [catDescription, setCatDescription] = useState('');
  const [catLoading, setCatLoading] = useState(false);
  const [quickCatName, setQuickCatName] = useState('');
  const [showQuickAdd, setShowQuickAdd] = useState(false);


  useEffect(() => {
    fetchPosts();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const token = localStorage.getItem('token') || undefined;
      const data = await getCategories(token);
      setCategories(data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token') || undefined;
      const data = await getPosts(token);
      setPosts(data);
    } catch (error) {
      console.error('Failed to fetch posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (post: Post | null = null) => {
    setFeaturedImage(null); // reset file input state
    if (post) {
      setEditingPost(post);
      setTitle(decodeHTML(post.title.rendered));
      setContent(post.content.rendered);
      setStatus(post.status);
      setFeaturedMediaId(post.featured_media || 0);
      // Use featured_image from the custom endpoint, fallback to _embedded
      const existingImg = post.featured_image || post._embedded?.['wp:featuredmedia']?.[0]?.source_url || '';
      setImagePreview(existingImg);
      setSelectedCategories(post.categories || []);
    } else {
      setEditingPost(null);
      setTitle('');
      setContent('');
      setStatus('publish');
      setFeaturedMediaId(0);
      setImagePreview('');
      setSelectedCategories([]);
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
      
      // If a new image was selected, upload it first
      if (featuredImage) {
        try {
          const mediaRes = await uploadMedia(featuredImage, token);
          if (mediaRes && mediaRes.id) {
            mediaId = mediaRes.id;
          }
        } catch (uploadError: any) {
          console.error('Image upload failed:', uploadError);
          showToast('error', 'Failed to upload image. Post will save without new image.');
          // Don't stop, just proceed with existing mediaId
        }
      }

      const postData = {
        id: editingPost?.id,
        title: title,
        content: content,
        status: status,
        featured_media: mediaId,
        categories: selectedCategories
      };

      const result = await managePost(
        editingPost ? 'update' : 'create',
        postData,
        token
      );

      if (result.id || result.success) {
        await fetchPosts();
        setIsModalOpen(false);
        showToast('success', `Blog post ${editingPost ? 'updated' : 'created'} successfully!`);
      }
    } catch (error: any) {
      console.error('Failed to save post:', error);
      showToast('error', error.message || 'Error saving post. Please check your permissions.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (postId: number) => {
    if (!(await customConfirm('Are you sure you want to delete this post?'))) return;

    try {
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      const token = user?.token || localStorage.getItem('token') || undefined;
      await managePost('delete', { id: postId }, token);
      await fetchPosts();
    } catch (error) {
      console.error('Failed to delete post:', error);
    }
  };

  const filteredPosts = posts.filter(post => 
    post.title.rendered.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleCategory = (catId: number) => {
    setSelectedCategories(prev => 
      prev.includes(catId) 
        ? prev.filter(id => id !== catId) 
        : [...prev, catId]
    );
  };

  const handleOpenCategoryModal = (cat: Category | null = null) => {
    if (cat) {
      setEditingCategory(cat);
      setCatName(cat.name);
      setCatDescription(cat.description);
    } else {
      setEditingCategory(null);
      setCatName('');
      setCatDescription('');
    }
    setIsCategoryModalOpen(true);
  };

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCatLoading(true);
    try {
      const token = localStorage.getItem('token') || undefined;
      await manageCategory(
        editingCategory ? 'update' : 'create',
        { id: editingCategory?.id, name: catName, description: catDescription },
        token
      );
      showToast('success', `Category ${editingCategory ? 'updated' : 'created'} successfully!`);
      await fetchCategories();
      setIsCategoryModalOpen(false);
    } catch (error: any) {
      showToast('error', error.message || 'Error saving category');
    } finally {
      setCatLoading(false);
    }
  };

  const handleDeleteCategory = async (id: number) => {
    if (!(await customConfirm('Are you sure you want to delete this category?'))) return;
    try {
      const token = localStorage.getItem('token') || undefined;
      await deleteCategory(id, token);
      showToast('success', 'Category deleted successfully!');
      await fetchCategories();
    } catch (error: any) {
      showToast('error', error.message || 'Error deleting category');
    }
  };

  const handleQuickAddCategory = async () => {
    if (!quickCatName.trim()) return;
    setCatLoading(true);
    try {
      const token = localStorage.getItem('token') || undefined;
      const result = await manageCategory('create', { name: quickCatName }, token);
      if (result.id) {
        await fetchCategories();
        setSelectedCategories(prev => [...prev, result.id]);
        setQuickCatName('');
        setShowQuickAdd(false);
        showToast('success', 'Category added and selected!');
      }
    } catch (error: any) {
      showToast('error', error.message || 'Error adding category');
    } finally {
      setCatLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Blog Posts</h1>
          <p className={styles.subtitle}>Manage your website's blog content</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className={`${styles.addButton} ${styles.secondaryButton}`} style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }} onClick={() => handleOpenCategoryModal()}>
            <LuFolderPlus size={20} />
            Categories
          </button>
          <button className={styles.addButton} onClick={() => handleOpenModal()}>
            <LuPlus size={20} />
            Add New Post
          </button>
        </div>
      </header>

      <div className={styles.searchBar}>
        <LuSearch size={20} className={styles.searchIcon} />
        <input 
          type="text" 
          placeholder="Search posts..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <div className={styles.loadingState}>
          <LuLoaderCircle size={40} className="animate-spin" />
          <p>Loading posts...</p>
        </div>
      ) : (
        <div className={styles.cardGrid}>
          {filteredPosts.map((post) => (
            <div key={post.id} className={styles.card}>
              <div className={styles.cardImage}>
                {(post.featured_image || post._embedded?.['wp:featuredmedia']?.[0]?.source_url) ? (
                  <img 
                    src={post.featured_image || post._embedded?.['wp:featuredmedia']?.[0]?.source_url} 
                    alt={post.title.rendered} 
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/vmsoftsys/images/blog-placeholder.jpg';
                    }}
                  />
                ) : (
                  <div className={styles.imagePlaceholder}>
                    <ImageIcon size={40} />
                  </div>
                )}
                <span className={`${styles.statusBadge} ${post.status === 'publish' ? styles.statusPublished : styles.statusDraft}`}>
                  {post.status}
                </span>
              </div>
              <div className={styles.cardContent}>
                <h2 className={styles.cardTitle}>{decodeHTML(post.title.rendered)}</h2>
                <div className={styles.cardMeta}>
                  <span>{new Date(post.date).toLocaleDateString()}</span>
                  {post.categories && post.categories.length > 0 && (
                    <span className={styles.categoryInfo}>
                      • {post.categories.map(catId => categories.find(c => c.id === catId)?.name).filter(Boolean).join(', ')}
                    </span>
                  )}
                </div>
              </div>
              <div className={styles.cardActions}>
                <button className={`${styles.actionBtn} ${styles.editBtn}`} onClick={() => handleOpenModal(post)}>
                  <LuPencil size={16} />
                  Edit
                </button>
                <button className={`${styles.actionBtn} ${styles.deleteBtn}`} onClick={() => handleDelete(post.id)}>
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
              <h2 className={styles.modalTitle}>{editingPost ? 'Edit Post' : 'Create New Post'}</h2>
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
                <label>Post Title</label>
                <input 
                  type="text" 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  placeholder="Enter post title"
                  required 
                />
              </div>

              <div className={styles.formGroup}>
                <label>Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="publish">Published</option>
                  <option value="draft">Draft</option>
                  <option value="private">Private</option>
                </select>
              </div>

              <div className={styles.formGroup}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label>Featured Image</label>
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
                      <p>Click to upload featured image</p>
                    </>
                  )}
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Content</label>
                <div className={styles.editorWrapper}>
                    <RichTextEditor 
                      value={content}
                      onChange={setContent}
                      placeholder="Write your post content here..."
                    />
                </div>
              </div>

              <div className={styles.formGroup}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                  <label style={{ margin: 0 }}>Categories</label>
                  <button 
                    type="button" 
                    onClick={() => setShowQuickAdd(!showQuickAdd)}
                    style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                  >
                    <LuPlus size={14} />
                    {showQuickAdd ? 'Cancel' : 'Add New'}
                  </button>
                </div>
                
                {showQuickAdd && (
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', padding: '0.75rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--glass-border)' }}>
                    <input 
                      type="text" 
                      value={quickCatName}
                      onChange={(e) => setQuickCatName(e.target.value)}
                      placeholder="New category name..."
                      style={{ flex: 1, padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}
                    />
                    <button 
                      type="button" 
                      onClick={handleQuickAddCategory}
                      disabled={catLoading}
                      style={{ padding: '0.4rem 1rem', background: 'var(--primary)', color: 'white', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 600 }}
                    >
                      {catLoading ? <LuLoaderCircle size={14} className="animate-spin" /> : 'Add'}
                    </button>
                  </div>
                )}

                <div className={styles.checkboxGroup}>
                  {categories.map(cat => (
                    <label key={cat.id} className={styles.checkboxItem}>
                      <input 
                        type="checkbox" 
                        checked={selectedCategories.includes(cat.id)}
                        onChange={() => toggleCategory(cat.id)}
                      />
                      {cat.name}
                    </label>
                  ))}
                  {categories.length === 0 && !showQuickAdd && <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No categories found.</p>}
                </div>
              </div>

              <div className={styles.formActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className={styles.submitBtn}>
                  {editingPost ? 'Update Post' : 'Publish Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Management Modal */}
      {isCategoryModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal} style={{ maxWidth: '600px' }}>
            <header className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>Manage Categories</h2>
              <button className={styles.closeBtn} onClick={() => setIsCategoryModalOpen(false)}>
                <LuX size={24} />
              </button>
            </header>

            <div style={{ padding: '2rem' }}>
              <form onSubmit={handleCategorySubmit} style={{ marginBottom: '2rem', padding: '1.5rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-lg)' }}>
                <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>{editingCategory ? 'Edit Category' : 'Add New Category'}</h3>
                <div className={styles.formGroup} style={{ marginBottom: '1rem' }}>
                  <label>Name</label>
                  <input 
                    type="text" 
                    value={catName} 
                    onChange={(e) => setCatName(e.target.value)} 
                    placeholder="Category name"
                    required 
                  />
                </div>
                <div className={styles.formGroup} style={{ marginBottom: '1.5rem' }}>
                  <label>Description (Optional)</label>
                  <textarea 
                    value={catDescription} 
                    onChange={(e) => setCatDescription(e.target.value)} 
                    placeholder="Brief description"
                    rows={2}
                  />
                </div>
                <div className={styles.formActions}>
                  {editingCategory && (
                    <button type="button" className={styles.cancelBtn} onClick={() => setEditingCategory(null)}>
                      Cancel Edit
                    </button>
                  )}
                  <button type="submit" className={styles.submitBtn} disabled={catLoading}>
                    {catLoading ? <LuLoaderCircle size={16} className="animate-spin" /> : (editingCategory ? 'Update' : 'Add Category')}
                  </button>
                </div>
              </form>

              <div className={styles.tableContainer}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Posts</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map(cat => (
                      <tr key={cat.id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{cat.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{cat.description}</div>
                        </td>
                        <td>{cat.count}</td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                            <button onClick={() => handleOpenCategoryModal(cat)} style={{ color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer' }}>
                              <LuSettings2 size={16} />
                            </button>
                            <button onClick={() => handleDeleteCategory(cat.id)} style={{ color: '#ff4d4d', background: 'none', border: 'none', cursor: 'pointer' }}>
                              <LuTrash size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {categories.length === 0 && (
                      <tr>
                        <td colSpan={3} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No categories found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

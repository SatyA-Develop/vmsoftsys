'use client';

import React, { useState, useEffect } from 'react';
import { 
  LuPlus, 
  LuPencil, 
  LuTrash2, 
  LuSearch, 
  LuX, 
  LuLoaderCircle,
  LuFolderPlus,
  LuSettings2,
  LuTrash
} from 'react-icons/lu';
import { getCategories, manageCategory, deleteCategory } from '@/lib/wordpress';
import { useToast } from '@/components/ui/Toast';
import { customConfirm } from '@/components/ui/ConfirmDialog';
import styles from '../content.module.css';

interface Category {
  id: number;
  name: string;
  slug?: string;
  description: string;
  count: number;
}

export default function CategoryManagement() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token') || undefined;
      const data = await getCategories(token);
      setCategories(data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      showToast('error', 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (cat: Category | null = null) => {
    if (cat) {
      setEditingCategory(cat);
      setName(cat.name);
      setDescription(cat.description || '');
    } else {
      setEditingCategory(null);
      setName('');
      setDescription('');
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      const token = localStorage.getItem('token') || undefined;
      await manageCategory(
        editingCategory ? 'update' : 'create',
        { id: editingCategory?.id, name, description },
        token
      );
      showToast('success', `Category ${editingCategory ? 'updated' : 'created'} successfully!`);
      await fetchCategories();
      setIsModalOpen(false);
    } catch (error: any) {
      console.error('Failed to save category:', error);
      showToast('error', error.message || 'Error saving category');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!(await customConfirm('Are you sure you want to delete this category? This might affect blog posts using it.'))) return;
    try {
      const token = localStorage.getItem('token') || undefined;
      await deleteCategory(id, token);
      showToast('success', 'Category deleted successfully!');
      await fetchCategories();
    } catch (error: any) {
      console.error('Failed to delete category:', error);
      showToast('error', error.message || 'Error deleting category');
    }
  };

  const filteredCategories = categories.filter(cat => 
    cat.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Categories</h1>
          <p className={styles.subtitle}>Manage blog and content categories</p>
        </div>
        <button className={styles.addButton} onClick={() => handleOpenModal()}>
          <LuPlus size={20} />
          Add New Category
        </button>
      </header>

      <div className={styles.searchBar}>
        <LuSearch size={20} className={styles.searchIcon} />
        <input 
          type="text" 
          placeholder="Search categories..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <div className={styles.loadingState}>
          <LuLoaderCircle size={40} className="animate-spin" />
          <p>Loading categories...</p>
        </div>
      ) : (
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
                <th style={{ textAlign: 'center' }}>Usage Count</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCategories.map((cat) => (
                <tr key={cat.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{cat.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>slug: {cat.slug}</div>
                  </td>
                  <td>
                    <div className={styles.cardMeta} style={{ marginBottom: 0 }}>
                      {cat.description || <span style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>No description</span>}
                    </div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className={styles.roleBadge}>
                      {cat.count} Posts
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                      <button 
                        className={`${styles.actionBtn} ${styles.editBtn}`} 
                        onClick={() => handleOpenModal(cat)}
                        style={{ padding: '0.4rem 0.75rem', flex: 'none' }}
                      >
                        <LuPencil size={14} />
                        Edit
                      </button>
                      <button 
                        className={`${styles.actionBtn} ${styles.deleteBtn}`} 
                        onClick={() => handleDelete(cat.id)}
                        style={{ padding: '0.4rem 0.75rem', flex: 'none' }}
                      >
                        <LuTrash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredCategories.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                    No categories found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal} style={{ maxWidth: '500px' }}>
            <header className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>{editingCategory ? 'Edit Category' : 'Create New Category'}</h2>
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
                <label>Category Name</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  placeholder="e.g. Technology"
                  required 
                />
              </div>

              <div className={styles.formGroup}>
                <label>Description (Optional)</label>
                <textarea 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  placeholder="Describe this category..."
                  rows={3}
                />
              </div>

              <div className={styles.formActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className={styles.submitBtn}>
                  {editingCategory ? 'Update Category' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { 
  LuCalendar, 
  LuClock, 
  LuChevronLeft, 
  LuFileText, 
  LuPrinter, 
  LuSend, 
  LuTrash2, 
  LuPencil,
  LuMessageSquare
} from 'react-icons/lu';
import { 
  getWorksheets, 
  WP_URL, 
  addTaskComment, 
  updateTaskComment, 
  deleteTaskComment 
} from '@/lib/wordpress';
import Link from 'next/link';
import { useToast } from '@/components/ui/Toast';
import styles from '../worksheet.module.css';
import { customConfirm } from '@/components/ui/ConfirmDialog';

function WorksheetDetailContent() {
  const { showToast } = useToast();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const [worksheet, setWorksheet] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [editingComment, setEditingComment] = useState<{ id: string, text: string } | null>(null);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      setCurrentUserId(user.id);
    }
  }, []);

  const fetchWorksheet = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token') || undefined;
      const res = await fetch(`${WP_URL}/vmsoftsys/v1/worksheets/${id}`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: 'include',
      });
      const data = await res.json();
      setWorksheet(data);
    } catch (err) {
      console.error('Error fetching worksheet:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchWorksheet();
  }, [id]);

  const handleAddComment = async () => {
    if (!newComment || !id) return;
    try {
      const token = localStorage.getItem('token') || undefined;
      await addTaskComment(id, newComment, token);
      setNewComment('');
      fetchWorksheet();
      showToast('success', 'Comment added!');
    } catch (err) {
      showToast('error', 'Error adding comment');
    }
  };

  const handleUpdateComment = async () => {
    if (!editingComment || !id) return;
    try {
      const token = localStorage.getItem('token') || undefined;
      await updateTaskComment(id, editingComment.id, editingComment.text, token);
      setEditingComment(null);
      fetchWorksheet();
      showToast('success', 'Comment updated!');
    } catch (err) {
      showToast('error', 'Error updating comment');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!(await customConfirm('Are you sure you want to delete this comment?')) || !id) return;
    try {
      const token = localStorage.getItem('token') || undefined;
      await deleteTaskComment(id, commentId, token);
      fetchWorksheet();
      showToast('success', 'Comment deleted');
    } catch (err) {
      showToast('error', 'Error deleting comment');
    }
  };

  if (isLoading) return <div className={styles.loading}>Loading worksheet...</div>;
  if (!worksheet) return <div className={styles.error}>Worksheet not found.</div>;

  const entries = worksheet.worksheet_entries || [];

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <Link href="/dashboard/worksheet" className={styles.backLink} prefetch={false}>
            <LuChevronLeft size={20} /> Back to History
          </Link>
          <h2 className={styles.title}>{worksheet.title.rendered}</h2>
          <div className={styles.wsMeta}>
             <span><LuCalendar size={14} /> {new Date(worksheet.date).toLocaleDateString()}</span>
             <span>•</span>
             <span><LuClock size={14} /> Total Time: {worksheet.total_hours || '8h'}</span>
          </div>
        </div>
        <button onClick={() => window.print()} className={styles.saveBtn}>
          <LuPrinter size={18} /> Print Worksheet
        </button>
      </header>

      <div className={styles.detailGrid}>
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Time</th>
                <th>Task Description</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {entries.length === 0 ? (
                <tr>
                  <td colSpan={3} className={styles.emptyRow}>No entries found for this worksheet.</td>
                </tr>
              ) : (
                entries.map((entry: any, index: number) => (
                  <tr key={index}>
                    <td>{entry.time}</td>
                    <td>{entry.task}</td>
                    <td>
                      <span className={`${styles.status} ${styles[entry.status?.toLowerCase()?.replace(/\s/g, '') || 'completed']}`}>
                        {entry.status || 'Completed'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className={`${styles.sidebar} glass`}>
          <div className={styles.section}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <LuMessageSquare size={18} /> Progress Comments
            </h3>
            <div className={styles.commentsList}>
              {(worksheet.progress_comments || []).map((c: any, i: number) => {
                const isOwner = currentUserId && (String(c.userId) === String(currentUserId));
                const isEditing = editingComment?.id === c.id;

                return (
                  <div key={c.id || i} className={styles.comment}>
                    <div className={styles.commentMeta}>
                      <div className={styles.metaLeft}>
                        <span className={styles.commentAuthor}>{c.userName || 'Author'}</span>
                        <span className={styles.commentTime}>
                          {c.time ? new Date(c.time).toLocaleString() : 'N/A'}
                        </span>
                      </div>
                      {isOwner && !isEditing && (
                        <div className={styles.commentActions}>
                          <button onClick={() => setEditingComment({ id: c.id || '', text: c.text || '' })} title="Edit">
                            <LuPencil size={14} />
                          </button>
                          <button onClick={() => handleDeleteComment(c.id || '')} title="Delete" className={styles.deleteBtn}>
                            <LuTrash2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                    {isEditing ? (
                      <div className={styles.editSection}>
                        <textarea 
                          value={editingComment?.text || ''}
                          onChange={(e) => setEditingComment(prev => prev ? { ...prev, text: e.target.value } : null)}
                        />
                        <div className={styles.editActions}>
                          <button onClick={() => setEditingComment(null)}>Cancel</button>
                          <button onClick={handleUpdateComment} className={styles.saveBtn}>Save</button>
                        </div>
                      </div>
                    ) : (
                      <p className={styles.commentText}>{c.text}</p>
                    )}
                  </div>
                );
              })}
              {(!worksheet.progress_comments || worksheet.progress_comments.length === 0) && (
                <p className={styles.mutedText}>No progress updates yet.</p>
              )}
            </div>
            <div className={styles.commentBox}>
              <textarea 
                placeholder="Add a progress update..." 
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
              />
              <button onClick={handleAddComment} className={styles.sendBtn}>
                <LuSend size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function WorksheetDetailPage() {
  return (
    <Suspense fallback={<div>Loading worksheet details...</div>}>
      <WorksheetDetailContent />
    </Suspense>
  );
}

'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
  LuCircleCheck, 
  LuMessageSquare, 
  LuClock, 
  LuSend, 
  LuChevronLeft, 
  LuCalendar, 
  LuUser,
  LuTrash2,
  LuPencil
} from 'react-icons/lu';
import { 
  manageTask, 
  WP_URL, 
  addTaskComment, 
  updateTaskComment, 
  deleteTaskComment 
} from '@/lib/wordpress';
import { useToast } from '@/components/ui/Toast';
import Link from 'next/link';
import PageLoader from '@/components/ui/PageLoader';
import styles from '../tasks.module.css';
import { customConfirm } from '@/components/ui/ConfirmDialog';

const PHASES = [
  'Requirement Analysis',
  'Design & Development',
  'Testing',
  'Client Review',
  'Completed'
];

function TaskDetailContent() {
  const { showToast } = useToast();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const router = useRouter();
  const [task, setTask] = useState<any>(null);
  const [newComment, setNewComment] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [editingComment, setEditingComment] = useState<{ id: string, text: string } | null>(null);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      setCurrentUserId(user.id);
    }
  }, []);

  const fetchTask = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token') || undefined;
      // First try fetching all user tasks to get the full formatted data
      const res = await fetch(`${WP_URL}/vmsoftsys/v1/user-tasks`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const allTasks = await res.json();
      
      if (Array.isArray(allTasks)) {
          const foundTask = allTasks.find(t => String(t.id) === String(id));
          if (foundTask) {
              setTask(foundTask);
              setIsLoading(false);
              return;
          }
      }

      // Fallback to standard API if not found in user-tasks
      const type = searchParams.get('type') || 'task';
      const res2 = await fetch(`${WP_URL}/wp/v2/${type}/${id}`);
      const data = await res2.json();
      
      // Normalize data structure if needed
      if (data && !data.progress_comments && data.meta?.progress_comments) {
          data.progress_comments = data.meta.progress_comments;
      }
      
      setTask(data);
    } catch (err) {
      console.error('Error fetching task:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchTask();
  }, [id]);

  const handleUpdatePhase = async (phase: string) => {
    try {
      const token = localStorage.getItem('token') || undefined;
      const type = task?.post_type || task?.type || 'task';
      await manageTask('update', { id: task?.id, phase, type: type, post_type: type }, token);
      fetchTask();
      showToast('success', `Phase updated to: ${phase}`);
    } catch (err) {
      showToast('error', 'Error updating phase');
    }
  };

  const handleAddComment = async () => {
    if (!newComment) return;
    try {
      const token = localStorage.getItem('token') || undefined;
      await addTaskComment(task?.id, newComment, token);
      setNewComment('');
      fetchTask();
      showToast('success', 'Progress update added!');
    } catch (err) {
      showToast('error', 'Error adding comment');
    }
  };

  const handleUpdateComment = async () => {
    if (!editingComment) return;
    try {
      const token = localStorage.getItem('token') || undefined;
      await updateTaskComment(task?.id, editingComment.id, editingComment.text, token);
      setEditingComment(null);
      fetchTask();
      showToast('success', 'Comment updated!');
    } catch (err) {
      showToast('error', 'Error updating comment');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!(await customConfirm('Are you sure you want to delete this comment?'))) return;
    try {
      const token = localStorage.getItem('token') || undefined;
      await deleteTaskComment(task?.id, commentId, token);
      fetchTask();
      showToast('success', 'Comment deleted');
    } catch (err) {
      showToast('error', 'Error deleting comment');
    }
  };

  if (!isLoading && !task) return <div className={styles.error}>Task not found.</div>;

  return (
    <div className={styles.container}>
      <PageLoader isLoading={isLoading} />
      
      {!isLoading && task && (
        <>
          <header className={styles.header}>
            <Link href="/dashboard/tasks" className={styles.backLink} prefetch={false}>
              <LuChevronLeft size={20} /> Back to Tasks
            </Link>
            <h1 className={styles.title}>{task?.title?.rendered || task?.title || 'Task Details'}</h1>
            <div className={styles.taskMetaHeader}>
              <span className={styles.statusBadge}>{task?.phase || 'Requirement Analysis'}</span>
              <div className={styles.metaItem}>
                <LuCalendar size={16} />
                <span>Assigned: {task?.date ? new Date(task.date).toLocaleDateString() : 'N/A'}</span>
              </div>
            </div>
          </header>

          <div className={styles.detailGrid}>
            <div className={`${styles.mainContent} glass`}>
              <div className={styles.section}>
                <h3>Task Description</h3>
                <div 
                  className={styles.description}
                  dangerouslySetInnerHTML={{ __html: task.content?.rendered || 'No description provided.' }}
                />
              </div>

              <div className={styles.section}>
                <h3>Update Progress</h3>
                <div className={styles.phaseSelector}>
                  {PHASES.map((phase) => (
                    <button 
                      key={phase}
                      className={`${styles.phaseBtn} ${(task.phase || 'Requirement Analysis') === phase ? styles.phaseActive : ''}`}
                      onClick={() => handleUpdatePhase(phase)}
                    >
                      {(task.phase || 'Requirement Analysis') === phase && <LuCircleCheck size={16} />}
                      <span>{phase}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className={`${styles.sidebar} glass`}>
              <div className={styles.section}>
                <h3>Progress Comments</h3>
                <div className={styles.commentsList}>
                  {(task.progress_comments || []).map((c: any, i: number) => {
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
                  {(!task.progress_comments || task.progress_comments.length === 0) && (
                    <p className={styles.muted}>No comments yet.</p>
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
        </>
      )}
    </div>
  );
}

export default function TaskDetailPage() {
  return (
    <Suspense fallback={<div>Loading task details...</div>}>
      <TaskDetailContent />
    </Suspense>
  );
}

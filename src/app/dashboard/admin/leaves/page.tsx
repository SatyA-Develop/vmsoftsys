'use client';

import { useState, useEffect } from 'react';
import { useToast } from '@/components/ui/Toast';
import { getLeaves, manageLeave } from '@/lib/wordpress';
import { LuCircleCheck, LuCircleX, LuPencil, LuFilter, LuClock } from 'react-icons/lu';
import PageLoader from '@/components/ui/PageLoader';
import styles from './admin-leaves.module.css';

interface Leave {
  id: number;
  employee_name: string;
  employee_id: number;
  start_date: string;
  end_date: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  leave_type: string;
  approver_name?: string;
  approval_date?: string;
  last_edited_by?: string;
  created_at: string;
}

export default function AdminLeaveManagement() {
  const { showToast } = useToast();
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [filteredLeaves, setFilteredLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  
  // Modal State
  const [selectedLeave, setSelectedLeave] = useState<Leave | null>(null);
  const [modalAction, setModalAction] = useState<'review' | 'edit' | null>(null);
  const [editType, setEditType] = useState('');
  const [editReason, setEditReason] = useState('');

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || undefined;
      const data = await getLeaves(token);
      setLeaves(data);
      applyFilter(data, filter);
    } catch (e) {
      console.error(e);
    } finally {
      setTimeout(() => setLoading(false), 800);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const applyFilter = (data: Leave[], status: string) => {
    if (status === 'all') {
      setFilteredLeaves(data);
    } else {
      setFilteredLeaves(data.filter(l => l.status === status));
    }
  };

  const handleFilterChange = (status: string) => {
    setFilter(status);
    applyFilter(leaves, status);
  };

  const openReviewModal = (leave: Leave) => {
    setSelectedLeave(leave);
    setModalAction('review');
  };

  const openEditModal = (leave: Leave) => {
    setSelectedLeave(leave);
    setEditType(leave.leave_type);
    setEditReason(leave.reason);
    setModalAction('edit');
  };

  const handleAction = async (action: 'approve' | 'reject') => {
    if (!selectedLeave) return;
    try {
      const token = localStorage.getItem('token') || undefined;
      await manageLeave({ 
          id: selectedLeave.id, 
          action 
      }, token);
      
      showToast('success', `Leave request ${action}ed successfully`);
      setModalAction(null);
      fetchLeaves();
    } catch (err: any) {
      showToast('error', err.message || 'Action failed');
    }
  };

  const handleUpdate = async () => {
    if (!selectedLeave) return;
    try {
      const token = localStorage.getItem('token') || undefined;
      await manageLeave({ 
          id: selectedLeave.id, 
          action: 'update',
          leave_type: editType,
          reason: editReason
      }, token);
      
      showToast('success', 'Leave record updated successfully');
      setModalAction(null);
      fetchLeaves();
    } catch (err: any) {
      showToast('error', err.message || 'Update failed');
    }
  };

  const getStatusBadge = (status: string) => {
      let color = '#94a3b8';
      let bg = 'rgba(148, 163, 184, 0.1)';
      let icon = <LuClock size={14} />;

      if (status === 'approved') {
          color = '#10b981';
          bg = 'rgba(16, 185, 129, 0.2)';
          icon = <LuCircleCheck size={14} />;
      } else if (status === 'rejected') {
          color = '#ef4444';
          bg = 'rgba(239, 68, 68, 0.2)';
          icon = <LuCircleX size={14} />;
      }

      return (
          <span className={styles.statusBadge} style={{ color, background: bg }}>
              {icon} {status.charAt(0).toUpperCase() + status.slice(1)}
          </span>
      );
  };

  return (
    <div className={styles.container}>
      <PageLoader isLoading={loading} />
      <header className={styles.header}>
        <h1 className={styles.title}>All Leave <span className="gradient-text">Requests</span></h1>
        
        <div className={styles.filters}>
            {['all', 'pending', 'approved', 'rejected'].map((f) => (
                <button 
                    key={f}
                    className={`${styles.filterBtn} ${filter === f ? styles.active : ''}`}
                    onClick={() => handleFilterChange(f)}
                >
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
            ))}
        </div>
      </header>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Dates</th>
              <th>Type</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
                <tr><td colSpan={6} style={{textAlign:'center', padding:'3rem'}}>Loading request data...</td></tr>
            ) : filteredLeaves.length === 0 ? (
                <tr><td colSpan={6} style={{textAlign:'center', padding:'3rem'}}>No requests found.</td></tr>
            ) : (
                filteredLeaves.map((leave) => (
                    <tr key={leave.id}>
                        <td>
                            <div className={styles.userCell}>
                                <div className={styles.avatar}>{leave.employee_name?.charAt(0) || 'U'}</div>
                                <div>
                                    <div style={{fontWeight:'bold', color:'var(--text-primary)'}}>{leave.employee_name}</div>
                                    <div style={{fontSize:'0.8rem', color:'var(--text-muted)'}}>ID: {leave.employee_id}</div>
                                </div>
                            </div>
                        </td>
                        <td style={{color:'var(--text-secondary)'}}>
                            <div>{new Date(leave.start_date).toLocaleDateString()}</div>
                            <div style={{fontSize:'0.8rem', color:'var(--text-muted)'}}>to {new Date(leave.end_date).toLocaleDateString()}</div>
                        </td>
                        <td style={{color:'var(--text-primary)'}}>{leave.leave_type}</td>
                        <td style={{maxWidth:'200px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', color:'var(--text-muted)'}}>
                            {leave.reason}
                        </td>
                        <td>{getStatusBadge(leave.status)}</td>
                        <td>
                            <div style={{display:'flex', gap:'0.5rem'}}>
                                <button className={styles.actionBtn} title="Review" onClick={() => openReviewModal(leave)}>
                                    <LuCircleCheck size={18} />
                                </button>
                                <button className={styles.actionBtn} title="Edit" onClick={() => openEditModal(leave)}>
                                    <LuPencil size={18} />
                                </button>
                            </div>
                        </td>
                    </tr>
                ))
            )}
          </tbody>
        </table>
      </div>

      {/* Review Modal */}
      {modalAction === 'review' && selectedLeave && (
          <div className={styles.modalOverlay}>
              <div className={`${styles.modal} glass`}>
                  <h2 style={{marginBottom:'1rem'}}>Review Leave Request</h2>
                  
                  <div className={styles.detailRow}>
                      <strong>Employee:</strong> {selectedLeave.employee_name}
                  </div>
                  <div className={styles.detailRow}>
                      <strong>Date:</strong> {selectedLeave.start_date} to {selectedLeave.end_date}
                  </div>
                  <div className={styles.detailRow}>
                      <strong>Type:</strong> {selectedLeave.leave_type}
                  </div>
                  <div className={styles.detailRow}>
                      <strong>Reason:</strong>
                      <p style={{background:'rgba(255,255,255,0.05)', padding:'0.8rem', borderRadius:'6px', marginTop:'0.5rem'}}>
                          {selectedLeave.reason}
                      </p>
                  </div>

                  {selectedLeave.last_edited_by && (
                      <div style={{marginTop:'1rem', fontSize:'0.8rem', color:'var(--text-muted)'}}>
                          Last edited by: {selectedLeave.last_edited_by}
                      </div>
                  )}

                  <div className={styles.modalActions}>
                      <button className={`${styles.modalBtn} ${styles.cancelBtn}`} onClick={() => setModalAction(null)}>Cancel</button>
                      <button className={`${styles.modalBtn} ${styles.rejectBtn}`} onClick={() => handleAction('reject')}>Reject</button>
                      <button className={`${styles.modalBtn} ${styles.confirmBtn}`} onClick={() => handleAction('approve')}>Approve</button>
                  </div>
              </div>
          </div>
      )}

      {/* Edit Modal */}
      {modalAction === 'edit' && selectedLeave && (
          <div className={styles.modalOverlay}>
              <div className={`${styles.modal} glass`}>
                  <h2 style={{marginBottom:'1rem'}}>Edit Leave Record</h2>
                  
                  <div style={{marginBottom:'1rem'}}>
                      <label style={{display:'block', marginBottom:'0.5rem', fontSize:'0.9rem', color:'var(--text-secondary)'}}>Leave Type</label>
                      <select className={styles.select} value={editType} onChange={(e) => setEditType(e.target.value)}>
                            <option value="Paid Leave">Paid Leave</option>
                            <option value="Unpaid Leave">Unpaid Leave</option>
                            <option value="Sick Leave">Sick Leave</option>
                            <option value="Casual Leave">Casual Leave</option>
                      </select>
                  </div>

                  <div style={{marginBottom:'1rem'}}>
                      <label style={{display:'block', marginBottom:'0.5rem', fontSize:'0.9rem', color:'var(--text-secondary)'}}>Reason (Note)</label>
                      <textarea className={styles.textarea} value={editReason} onChange={(e) => setEditReason(e.target.value)} />
                  </div>

                  <div className={styles.modalActions}>
                      <button className={`${styles.modalBtn} ${styles.cancelBtn}`} onClick={() => setModalAction(null)}>Cancel</button>
                      <button className={`${styles.modalBtn} ${styles.confirmBtn}`} onClick={handleUpdate}>Save Changes</button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { LuUserCheck, LuCircleCheck, LuCircleX, LuSearch, LuMail, LuLoaderCircle, LuUserPlus, LuTriangleAlert } from 'react-icons/lu';
import { getApprovals, approveRequest, rejectRequest, acknowledgeApprovals } from '@/lib/wordpress';
import { useToast } from '@/components/ui/Toast';
import Modal from '@/components/ui/Modal';
import styles from './approvals.module.css';

export default function AdminApprovals() {
  const [approvals, setApprovals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [approvalModal, setApprovalModal] = useState<any>(null);
  const [rejectModal, setRejectModal] = useState<any>(null);
  const [selectedApprovals, setSelectedApprovals] = useState<number[]>([]);
  const [isAcknowledging, setIsAcknowledging] = useState(false);
  
  // Form State
  const [jobProfile, setJobProfile] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [selectedRole, setSelectedRole] = useState('employee');
  const [joiningDate, setJoiningDate] = useState('');
  const [username, setUsername] = useState('');
  const { showToast } = useToast();

  const fetchApprovals = async () => {
    setLoading(true);
    try {
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      const token = user?.token || localStorage.getItem('token') || undefined;
      const pending = await getApprovals(token);
      setApprovals(pending);
    } catch (e: any) {
      console.error(e);
      showToast('error', 'Failed to load approvals');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchApprovals();
  }, []);

  const handleAcknowledge = async (ids: number[]) => {
    setIsAcknowledging(true);
    try {
      const token = localStorage.getItem('token') || undefined;
      await acknowledgeApprovals(ids, token);
      showToast('success', 'Successfully acknowledged selected requests');
      setSelectedApprovals([]);
      fetchApprovals(); // Refresh list to get updated acknowledged flags
    } catch (e) {
      console.error(e);
      showToast('error', 'Failed to acknowledge requests');
    }
    setIsAcknowledging(false);
  };

  const toggleSelection = (id: number) => {
    setSelectedApprovals(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (selectedApprovals.length === approvals.length && approvals.length > 0) {
      setSelectedApprovals([]);
    } else {
      setSelectedApprovals(approvals.map(a => a.id));
    }
  };

  const openApproveModal = (req: any) => {
    setApprovalModal(req);
    setJobProfile('');
    setSelectedRole(req.requested_role || 'employee');
    setJoiningDate(new Date().toISOString().split('T')[0]); // Default to today
    setUsername(req.username_preference || req.email);
    // Generate a default ID
    const nextId = (approvals.length + 100).toString(); 
    setEmployeeId(`VMS-2026-${nextId}`);
  };

  const confirmApprove = async () => {
    if (!approvalModal) return;
    if (!jobProfile || !employeeId || !joiningDate || !username) {
      showToast('error', 'Please fill all required fields');
      return; 
    }

    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    const token = user?.token || localStorage.getItem('token') || undefined;
    try {
      await approveRequest({
        request_id: approvalModal.id,
        role: selectedRole,
        secret_code: approvalModal.requested_secret_code,
        job_title: jobProfile,
        employee_id: employeeId,
        joining_date: joiningDate,
        username: username
      }, token);
      
      showToast('success', 'User approved and account created!');
      setApprovalModal(null);
      fetchApprovals();
    } catch (e: any) {
      console.error('Approval failed: ' + e.message);
      showToast('error', e.message || 'Approval failed');
    }
  };

  const confirmReject = async () => {
    if (!rejectModal) return;
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    const token = user?.token || localStorage.getItem('token') || undefined;
    try {
      await rejectRequest(rejectModal.id, token);
      setRejectModal(null);
      fetchApprovals();
    } catch (e: any) {
      console.error('Rejection failed: ' + e.message);
    }
  };

  if (loading) return (
    <div className={styles.loadingContainer}>
      <LuLoaderCircle size={40} className="spinner" />
      <p>Loading pending requests...</p>
    </div>
  );

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Pending <span className="gradient-text">Registrations</span></h1>
          <p className={styles.subtitle}>Review and approve new employee registration requests.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {approvals.length > 0 && typeof window !== 'undefined' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-secondary)', padding: '0.5rem 1rem', borderRadius: '12px' }}>
              <input 
                type="checkbox" 
                checked={selectedApprovals.length === approvals.length}
                onChange={toggleAll}
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                id="selectAllApprovals"
              />
              <label htmlFor="selectAllApprovals" style={{ fontSize: '0.9rem', fontWeight: 'bold', cursor: 'pointer' }}>
                Select All
              </label>
            </div>
          )}
          {selectedApprovals.length > 0 && (
            <button 
              className="btn-brand" 
              style={{ background: '#10b981' }} 
              onClick={() => handleAcknowledge(selectedApprovals)}
              disabled={isAcknowledging}
            >
              <LuCircleCheck size={20} />
              {isAcknowledging ? 'Acknowledging...' : `Acknowledge (${selectedApprovals.length})`}
            </button>
          )}
        </div>
      </header>

      <div className={styles.approvalsGrid}>
        {approvals.length === 0 ? (
          <div className={styles.emptyState}>
            <LuUserCheck size={64} />
            <h2>No Pending Approvals</h2>
            <p>All registration requests have been processed.</p>
          </div>
        ) : (
          approvals.map((req) => (
            <div key={req.id} className={styles.approvalCard} style={{ opacity: req.is_acknowledged ? 0.7 : 1 }}>
              <div className={styles.cardHeader} style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', top: '-10px', right: '-10px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                   {req.is_acknowledged ? (
                     <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: '#10b981', background: 'rgba(16, 185, 129, 0.1)', padding: '4px 8px', borderRadius: '12px', fontWeight: 'bold' }}>
                       <LuCircleCheck size={12} /> Acknowledged
                     </span>
                   ) : (
                     <button onClick={() => handleAcknowledge([req.id])} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: '#f6a74b', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', fontWeight: 'bold', padding: '4px 8px', borderRadius: '12px', }}>
                        <LuCircleCheck size={12} /> Mark Seen
                     </button>
                   )}
                  <input 
                    type="checkbox" 
                    checked={selectedApprovals.includes(req.id)}
                    onChange={() => toggleSelection(req.id)}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                </div>
                <div className={styles.avatar}>{req.name.charAt(0)}</div>
                <div className={styles.userInfo}>
                  <h3>{req.name}</h3>
                  <div className={styles.metaInfo}>
                    <span><LuMail size={14} /> {req.email}</span>
                    <span><LuUserPlus size={14} /> {req.requested_role || 'Employee'}</span>
                  </div>
                </div>
              </div>

              <div className={styles.cardBody}>
                 <p><strong>Proposed Role:</strong> {req.requested_role}</p>
                 <p><strong>Submitted:</strong> {new Date(req.date).toLocaleDateString()}</p>
                 {req.face_image_url && (
                    <div className={styles.faceIdPreview}>
                       <img src={req.face_image_url} alt="Face ID" />
                    </div>
                 )}
              </div>

              <div className={styles.actions}>
                <button 
                  className={styles.rejectBtn}
                  onClick={() => setRejectModal(req)}
                >
                  <LuCircleX size={18} /> Reject
                </button>
                <button 
                  className={styles.approveBtn}
                  onClick={() => openApproveModal(req)}
                >
                  <LuCircleCheck size={18} /> Approve
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Approval Modal */}
      <Modal 
        isOpen={!!approvalModal} 
        onClose={() => setApprovalModal(null)} 
        title="Approve User"
      >
        {approvalModal && (
          <div className={styles.modalContent}>
            <div className={styles.modalUserSummary}>
              <div className={styles.modalAvatar}>{approvalModal.name.charAt(0)}</div>
              <div>
                <h3>{approvalModal.name}</h3>
                <p>{approvalModal.email}</p>
              </div>
            </div>
            
            <div className={styles.formGroup}>
              <label>Assign Role</label>
              <select 
                value={selectedRole} 
                onChange={(e) => setSelectedRole(e.target.value)}
                className={styles.input}
              >
                  <option value="employee">Employee</option>
                  <option value="contributor">Contributor (Can Publish Blogs)</option>
                  <option value="hr_management">HR Admin</option>
                  <option value="administrator">Administrator</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label>Assign Username</label>
              <input 
                type="text" 
                placeholder="username" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={styles.input}
              />
              <p className={styles.inputHint}>Use a unique username for the employee.</p>
            </div>

            <div className={styles.formGroup}>
              <label>Assign Job Profile</label>
              <input 
                type="text" 
                placeholder="e.g. Senior Developer" 
                value={jobProfile}
                onChange={(e) => setJobProfile(e.target.value)}
                className={styles.input}
              />
            </div>
            
            <div className={styles.formGroup}>
              <label>Assign Employee ID</label>
              <input 
                type="text" 
                placeholder="VMS-2026-XXX" 
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                className={styles.input}
              />
            </div>

            <div className={styles.formGroup}>
              <label>Joining Date</label>
              <input 
                type="date" 
                value={joiningDate}
                onChange={(e) => setJoiningDate(e.target.value)}
                className={styles.input}
              />
            </div>

            <div className={styles.modalActions}>
              <button className={styles.cancelBtn} onClick={() => setApprovalModal(null)}>Cancel</button>
              <button className={styles.confirmBtn} onClick={confirmApprove}>Confirm Approval</button>
            </div>
          </div>
        )}
      </Modal>

      {/* Reject Modal */}
      <Modal 
        isOpen={!!rejectModal} 
        onClose={() => setRejectModal(null)} 
        title="Reject Request"
      >
        <div className={styles.modalContent}>
          <div className={styles.warningIcon}>
            <LuTriangleAlert size={48} color="#ef4444" />
          </div>
          <p style={{textAlign: 'center', margin: '1rem 0'}}>
            Are you sure you want to reject <strong>{rejectModal?.name}</strong>? This action cannot be undone.
          </p>
          <div className={styles.modalActions}>
             <button className={styles.cancelBtn} onClick={() => setRejectModal(null)}>Cancel</button>
             <button className={styles.dangerBtn} onClick={confirmReject}>Yes, Reject</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

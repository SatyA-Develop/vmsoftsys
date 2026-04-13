'use client';

import React, { useState, useEffect } from 'react';
import { LuUsers, LuUserPlus, LuSave, LuSearch, LuIndianRupee, LuBriefcase, LuHash, LuMail } from 'react-icons/lu';
import { getUsers, updateUser, getApprovals, approveRequest, rejectRequest } from '@/lib/wordpress';
import { useToast } from '@/components/ui/Toast';
import styles from './hr.module.css';
import { customConfirm } from '@/components/ui/ConfirmDialog';

export default function AdminHR() {
  const { showToast } = useToast();
  const [employees, setEmployees] = useState<any[]>([]);
  const [approvals, setApprovals] = useState<any[]>([]);
  const [selectedEmp, setSelectedEmp] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [view, setView] = useState<'active' | 'pending'>('active');

  const fetchEmployees = async () => {
    setIsLoading(true);
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    const token = user?.token || localStorage.getItem('token') || undefined;
    const data = await getUsers(token);
    setEmployees(data || []);
    
    try {
      const pending = await getApprovals(token);
      setApprovals(pending || []);
    } catch (e) {
      console.error(e);
    }
    
    setIsLoading(false);
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleUpdateHR = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmp) return;

    try {
      const token = localStorage.getItem('token') || undefined;
      await updateUser(selectedEmp.id, {
        employee_id: selectedEmp.employee_id,
        job_profile: selectedEmp.job_profile,
        compensation: selectedEmp.compensation,
      }, token);
      showToast('success', 'Employee HR details updated successfully!');
      fetchEmployees();
    } catch (err) {
      showToast('error', 'Error updating employee details');
    }
  };

  const handleApprove = async (req: any) => {
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    const token = user?.token || localStorage.getItem('token') || undefined;
    try {
      await approveRequest({
        request_id: req.id,
        role: req.requested_role || 'employee',
        secret_code: req.requested_secret_code,
        job_title: 'Unassigned'
      }, token);
      showToast('success', 'Request Approved!');
      fetchEmployees();
    } catch (e: any) {
      showToast('error', 'Approval failed: ' + e.message);
    }
  };

  const handleReject = async (reqId: number) => {
    if(!(await customConfirm('Are you sure you want to reject this request?'))) return;
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    const token = user?.token || localStorage.getItem('token') || undefined;
    try {
      await rejectRequest(reqId, token);
      showToast('success', 'Request Rejected');
      fetchEmployees();
    } catch (e: any) {
      showToast('error', 'Rejection failed: ' + e.message);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>HR & <span className="gradient-text">Personnel Management</span></h1>
        <p className={styles.subtitle}>Set job roles, compensation, and track employee details.</p>
      </header>

      <div className={styles.mainGrid}>
        {/* Employee List */}
        <div className={`${styles.empList} glass`}>
          <div className={styles.searchBar}>
            <LuSearch size={18} />
            <input type="text" placeholder="Search employees..." />
          </div>
          <div className={styles.listContent}>
            {employees.map((emp) => (
              <div 
                key={emp.id} 
                className={`${styles.empItem} ${selectedEmp?.id === emp.id ? styles.active : ''}`}
                onClick={() => setSelectedEmp(emp)}
              >
                <div className={styles.empAvatar}>{emp.name.charAt(0)}</div>
                <div className={styles.empInfo}>
                  <h4>{emp.name}</h4>
                  <span>{emp.job_profile || 'No Profile Set'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* HR Editor */}
        <div className={`${styles.hrEditor} glass`}>
          {selectedEmp ? (
            <form onSubmit={handleUpdateHR} className={styles.form}>
              <div className={styles.formHeader}>
                <h2>Edit HR Profile: {selectedEmp.name}</h2>
                <button type="submit" className={styles.saveBtn}>
                  <LuSave size={18} />
                  <span>Update Profile</span>
                </button>
              </div>

              <div className={styles.inputGrid}>
                <div className={styles.inputGroup}>
                  <label><LuHash size={16} /> Employee ID</label>
                  <input 
                    type="text" 
                    value={selectedEmp.employee_id || ''} 
                    onChange={(e) => setSelectedEmp({...selectedEmp, employee_id: e.target.value})}
                    placeholder="E.g. VMS-2026-001"
                  />
                </div>
                <div className={styles.inputGroup}>
                  <label><LuBriefcase size={16} /> Job Profile</label>
                  <input 
                    type="text" 
                    value={selectedEmp.job_profile || ''} 
                    onChange={(e) => setSelectedEmp({...selectedEmp, job_profile: e.target.value})}
                    placeholder="E.g. Senior Developer"
                  />
                </div>
                <div className={styles.inputGroup}>
                  <label><LuIndianRupee size={16} /> Monthly Compensation (INR)</label>
                  <input 
                    type="text" 
                    value={selectedEmp.compensation || ''} 
                    onChange={(e) => setSelectedEmp({...selectedEmp, compensation: e.target.value})}
                    placeholder="E.g. 45000"
                  />
                </div>
                <div className={styles.inputGroup}>
                  <label><LuMail size={16} /> Professional Email</label>
                  <input 
                    type="email" 
                    value={selectedEmp.email || ''} 
                    disabled
                  />
                </div>
              </div>

              <div className={styles.previewSection}>
                <h3>Live Preview</h3>
                <div className={styles.idCard}>
                  <div className={styles.cardHeader}>VM SoftSys Identity</div>
                  <div className={styles.cardMain}>
                    <div className={styles.cardAvatar}>{selectedEmp.name.charAt(0)}</div>
                    <div className={styles.cardInfo}>
                      <h4>{selectedEmp.name}</h4>
                      <p>{selectedEmp.job_profile || 'TITLE PENDING'}</p>
                      <small>ID: {selectedEmp.employee_id || 'ID PENDING'}</small>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          ) : (
            <div className={styles.emptyState}>
              <LuUsers size={64} />
              <p>Select an employee from the list to manage their HR profile.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

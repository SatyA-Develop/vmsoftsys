'use client';
import { useState, useEffect } from 'react';
import { LuCalendar, LuFileText, LuCircleCheck, LuCircleX, LuClock, LuPlus } from 'react-icons/lu';
import { applyLeave, getLeaves } from '@/lib/wordpress';
import { useToast } from '@/components/ui/Toast';
import { useUser } from '@/context/UserContext';
import styles from './leaves.module.css';

interface Leave {
  id: number;
  employee_id?: number; // Added to interface
  start_date: string;
  end_date: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  leave_type: string;
  approver_name?: string;
  approval_date?: string;
  created_at?: string;
}

export default function LeaveManagement() {
  const { showToast } = useToast();
  const { user } = useUser();
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Form
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [type, setType] = useState('Paid Leave');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchLeaves = async () => {
    try {
      const token = localStorage.getItem('token') || undefined;
      let data = await getLeaves(token);
      
      if (Array.isArray(data) && user) {
        // Filter to only show current user's leaves
        data = data.filter((leave: any) => {
          const leaveUserId = leave.employee_id || leave.user_id || leave.author;
          return !leaveUserId || String(leaveUserId) === String(user.id);
        });
      }
      
      setLeaves(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate || !reason) {
      showToast('error', 'Please fill all fields');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token') || undefined;
      await applyLeave({
        start_date: startDate,
        end_date: endDate,
        reason,
        leave_type: type
      }, token);
      
      showToast('success', 'Leave request submitted successfully');
      setStartDate('');
      setEndDate('');
      setReason('');
      fetchLeaves();
    } catch (err: any) {
      showToast('error', err.message || 'Failed to submit leave request');
    } finally {
      setSubmitting(false);
    }
  };

  const statusColor = (status: string) => {
    switch (status) {
      case 'approved': return styles.approved;
      case 'rejected': return styles.rejected;
      default: return styles.pending;
    }
  };

  const statusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <LuCircleCheck size={16} />;
      case 'rejected': return <LuCircleX size={16} />;
      default: return <LuClock size={16} />;
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Leave <span className="gradient-text">Management</span></h1>
          <p className={styles.subtitle}>Apply for leave and track your application status.</p>
        </div>
      </header>

      <div className={styles.contentGrid}>
        {/* Application Form */}
        <div className={`${styles.formCard} glass`}>
          <h3 className={styles.sectionTitle}><LuPlus size={20} /> New Request</h3>
          <form onSubmit={handleApply}>
            <div className={styles.inputGroup}>
              <label className={styles.label}>Leave Type</label>
              <select 
                className={styles.select}
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="Paid Leave">Paid Leave</option>
                <option value="Unpaid Leave">Unpaid Leave</option>
                <option value="Sick Leave">Sick Leave</option>
                <option value="Casual Leave">Casual Leave</option>
              </select>
            </div>

            <div className={styles.inputGroup} style={{display:'flex', gap:'1rem'}}>
              <div style={{flex:1}}>
                <label className={styles.label}>Start Date</label>
                <input 
                  type="date" 
                  className={styles.input}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
              <div style={{flex:1}}>
                <label className={styles.label}>End Date</label>
                <input 
                  type="date" 
                  className={styles.input}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  min={startDate || new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.label}>Reason</label>
              <textarea 
                className={styles.textarea}
                placeholder="Briefly explain the reason..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
              />
            </div>

            <button type="submit" className={styles.submitBtn} disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </form>
        </div>

        {/* History List */}
        <div className={styles.historySection}>
          <h3 className={styles.sectionTitle}><LuFileText size={20} /> My Leave History</h3>
          
          {loading ? (
            <div style={{textAlign:'center', padding:'2rem', color:'#94a3b8'}}>Loading records...</div>
          ) : leaves.length === 0 ? (
            <div style={{textAlign:'center', padding:'3rem', background:'rgba(255,255,255,0.05)', borderRadius:'10px'}}>
              <LuCalendar size={48} color="#475569" style={{margin: 'auto', marginBottom:'1rem'}} />
              <p>No leave history found.</p>
            </div>
          ) : (
            <div className={styles.historyList}>
              {leaves.map((leave) => (
                <div key={leave.id} className={`${styles.leaveCard} glass`}>
                  <div className={styles.cardHeader}>
                    <div className={styles.dateRange}>
                      {new Date(leave.start_date).toLocaleDateString()} 
                      <span style={{margin:'0 0.5rem', color:'#64748b'}}>➔</span> 
                      {new Date(leave.end_date).toLocaleDateString()}
                    </div>
                    <span className={`${styles.statusBadge} ${statusColor(leave.status)}`}>
                        <span style={{display:'flex', alignItems:'center', gap:'0.3rem'}}>
                            {statusIcon(leave.status)} {leave.status}
                        </span>
                    </span>
                  </div>
                  
                  <div className={styles.cardDetails}>
                    <strong>Type:</strong> {leave.leave_type}
                  </div>
                  <div className={styles.cardDetails}>
                    <strong>Reason:</strong> {leave.reason}
                  </div>

                  {leave.status !== 'pending' && (
                    <div className={styles.metaInfo}>
                       <span>
                          {leave.status === 'approved' ? 'Approved' : 'Rejected'} by <strong>{leave.approver_name || 'Admin'}</strong>
                       </span>
                       <span>
                          {leave.approval_date ? new Date(leave.approval_date).toLocaleDateString() : ''}
                       </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

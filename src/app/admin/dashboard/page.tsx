'use client';

import React, { useEffect, useState } from 'react';
import { 
  LuUsers, LuBriefcase, LuMessageSquare, LuShieldCheck, 
  LuTrendingUp, LuSearch, LuFilter, LuEllipsisVertical, LuExternalLink,
  LuMail, LuTrash2, LuUserPlus, LuFileText, LuSettings, LuKey
} from 'react-icons/lu';
import { getEmployees, getApprovals, approveRequest, rejectRequest, manageUser } from '@/lib/wordpress';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/Toast';
import ResetPasswordForm from '@/components/ResetPasswordForm';
import styles from './page.module.css';
import { customConfirm } from '@/components/ui/ConfirmDialog';

interface Employee {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
}

export default function AdminDashboard() {
  const { showToast } = useToast();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [approvals, setApprovals] = useState<any[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [approvalDetails, setApprovalDetails] = useState<{roles: string[], secret_code: string, job_title: string}>({ roles: ['employee'], secret_code: '', job_title: '' });
  const [approving, setApproving] = useState(false);
  const [activeMenu, setActiveMenu] = useState<number | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) setUser(JSON.parse(savedUser));

    const fetchData = async () => {
      try {
        const [empData, approvalData] = await Promise.all([
          getEmployees(),
          getApprovals()
        ]);
        setEmployees(empData || []);
        setApprovals(approvalData || []);
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleApprove = async () => {
    if (!selectedRequest || !approvalDetails.secret_code) {
      showToast('error', 'Please enter a secret code');
      return;
    }

    setApproving(true);
    try {
      await approveRequest({
        request_id: selectedRequest.id,
        role: approvalDetails.roles.join(','),
        secret_code: approvalDetails.secret_code,
        job_title: approvalDetails.job_title
      });
      showToast('success', 'Account created and email sent successfully!');
      
      // Refresh data
      const [empData, approvalData] = await Promise.all([
        getEmployees(),
        getApprovals()
      ]);
      setEmployees(empData || []);
      setApprovals(approvalData || []);
      setApprovals(approvalData || []);
      setSelectedRequest(null);
      setApprovalDetails({ roles: ['employee'], secret_code: '', job_title: '' });
    } catch (err: any) {
      showToast('error', err.message || 'Failed to approve request');
    } finally {
      setApproving(false);
    }
  };

  const handleReject = async (id: number) => {
    if (!(await customConfirm('Are you sure you want to permanently delete this request?'))) return;

    try {
      await rejectRequest(id);
      showToast('success', 'Request deleted successfully');
      
      // Refresh data
      const approvalData = await getApprovals();
      setApprovals(approvalData || []);
      if (selectedRequest?.id === id) setSelectedRequest(null);
    } catch (err: any) {
      showToast('error', err.message || 'Failed to delete request');
    }
  };

  const handleDeactivate = async (id: number) => {
    if (!(await customConfirm('Are you sure you want to deactivate this employee? This will prevent them from logging in.'))) return;

    try {
      // Assuming manageUser with delete action handles deactivation or deletion
      await manageUser('delete', { id }, localStorage.getItem('token') || '');
      showToast('success', 'Employee deactivated successfully');
      
      // Refresh data
      const empData = await getEmployees();
      setEmployees(empData || []);
      setActiveMenu(null);
    } catch (err: any) {
      showToast('error', err.message || 'Failed to deactivate employee');
    }
  };

  const handleViewProfile = (emp: Employee) => {
    setSelectedEmployee(emp);
    setShowProfileModal(true);
    setActiveMenu(null);
  };

  const handleEmailEmployee = (email: string) => {
    window.location.href = `mailto:${email}`;
    setActiveMenu(null);
  };

  const stats = [
    { label: 'Total Employees', value: employees.length.toString(), icon: <LuUsers />, color: '#3b82f6' },
    { label: 'Pending Approvals', value: approvals.length.toString(), icon: <LuShieldCheck />, color: '#f59e0b' },
    { label: 'Active Projects', value: '18', icon: <LuBriefcase />, color: '#10b981' },
    { label: 'System Health', value: '99.9%', icon: <LuShieldCheck />, color: '#8b5cf6' },
  ];

  const [filterRole, setFilterRole] = useState('all');
  const [showSearch, setShowSearch] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleReport = () => {
    const reportContent = `System Report\nDate: ${new Date().toLocaleString()}\n\nEmployees: ${employees.length}\nPending Approvals: ${approvals.length}`;
    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `system_report_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredApprovals = approvals.filter(req => 
    req.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    req.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         emp.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || emp.role === filterRole;
    return matchesSearch && matchesRole;
  });

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <div style={{ fontSize: '0.9rem', color: 'var(--primary-blue)', fontWeight: 700, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
            {user ? 'Admin Dashboard' : 'Admin Portal'}
          </div>
          <h1>Admin Command Center</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Overview of all business operations and personnel.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {showSearch && (
            <div className={styles.inputWrapper} style={{ width: '200px' }}>
              <input 
                type="text" 
                placeholder="Search..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                autoFocus
                style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--glass-border)', background: 'rgba(255,255,255,0.05)', color: 'white', width: '100%' }}
              />
            </div>
          )}
          <button 
            className={`btn-outline ${showSearch ? 'active' : ''}`} 
            style={{ padding: '0.6rem 1rem', background: showSearch ? 'rgba(255,255,255,0.1)' : 'transparent' }} 
            onClick={() => setShowSearch(!showSearch)}
            title="Toggle Search"
          >
            <LuSearch size={18} />
          </button>
          <div style={{ position: 'relative' }}>
            <select 
              className="btn-outline" 
              style={{ padding: '0.6rem 2.5rem 0.6rem 1rem', appearance: 'none' }}
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
            >
              <option value="all">All Roles</option>
              <option value="administrator">Administrators</option>
              <option value="employee">Employees</option>
              <option value="contributor">Contributors</option>
            </select>
            <LuFilter size={16} style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', opacity: 0.6 }} />
          </div>
          <button className="btn-brand" style={{ padding: '0.6rem 1.25rem' }} onClick={handleReport}>
            Generate Report
          </button>
        </div>
      </header>

      {/* Stats Grid */}
      <div className={styles.statsGrid}>
        {stats.map((stat, i) => (
          <div key={i} className={`${styles.statCard} glass`}>
            <div className={styles.statIcon} style={{ background: `${stat.color}15`, color: stat.color }}>
              {stat.icon}
            </div>
            <span className={styles.statLabel}>{stat.label}</span>
            <span className={styles.statValue}>{stat.value}</span>
          </div>
        ))}
      </div>

      <div className={styles.contentGrid}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Pending Approvals Section */}
          <div className={`${styles.card} glass`} style={{ border: approvals.length > 0 ? '1px solid #f59e0b' : '1px solid var(--glass-border)' }}>
            <div className={styles.cardTitle}>
              <LuShieldCheck size={20} color="#f59e0b" />
              Pending Registration Approvals
              {approvals.length > 0 && <span style={{ background: '#f59e0b', color: 'white', fontSize: '0.7rem', padding: '0.2rem 0.5rem', borderRadius: '1rem', marginLeft: 'auto' }}>{approvals.length} New</span>}
            </div>
            
            {approvals.length === 0 ? (
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>No pending approval requests.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {approvals.map((req) => (
                  <div key={req.id} style={{ padding: '1.25rem', borderRadius: 'var(--radius-lg)', background: 'rgba(245, 158, 11, 0.05)', border: '1px solid rgba(245, 158, 11, 0.1)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '1rem' }}>{req.name}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{req.email}</div>
                        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem', fontSize: '0.75rem' }}>
                          <span style={{ background: 'rgba(255,255,255,0.05)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>Role: <strong>{req.requested_role}</strong></span>
                          <span style={{ background: 'rgba(255,255,255,0.05)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>Code: <strong>{req.requested_secret_code}</strong></span>
                        </div>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Requested {new Date(req.date).toLocaleDateString()}
                      </div>
                    </div>

                    {selectedRequest?.id === req.id ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', background: 'var(--glass)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                        {req.face_image_url && (
                          <div style={{ width: '100%', marginBottom: '1rem' }}>
                            <label style={{ fontSize: '0.8rem', marginBottom: '0.5rem', display: 'block' }}>Face ID Photo</label>
                            <div style={{ width: '120px', height: '120px', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '2px solid var(--primary-blue)', background: '#000' }}>
                              <img src={req.face_image_url} alt="Face Registration" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </div>
                          </div>
                        )}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                          <div className={styles.inputGroup} style={{ gridColumn: 'span 2' }}>
                            <label style={{ fontSize: '0.8rem', marginBottom: '0.5rem', display: 'block' }}>Assign Roles</label>
                            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                              {['employee', 'contributor', 'administrator'].map((role) => (
                                <label key={role} style={{ 
                                  display: 'flex', 
                                  alignItems: 'center', 
                                  gap: '0.5rem', 
                                  fontSize: '0.9rem', 
                                  cursor: 'pointer',
                                  padding: '0.5rem 0.75rem',
                                  background: 'rgba(255,255,255,0.03)',
                                  border: '1px solid var(--glass-border)',
                                  borderRadius: 'var(--radius-md)'
                                }}>
                                  <input 
                                    type="checkbox" 
                                    checked={approvalDetails.roles.includes(role)}
                                    onChange={(e) => {
                                      const newRoles = e.target.checked 
                                        ? [...approvalDetails.roles, role]
                                        : approvalDetails.roles.filter(r => r !== role);
                                      setApprovalDetails({ ...approvalDetails, roles: newRoles });
                                    }}
                                  />
                                  {role.charAt(0).toUpperCase() + role.slice(1)}
                                </label>
                              ))}
                            </div>
                          </div>
                          <div className={styles.inputGroup}>
                            <label style={{ fontSize: '0.8rem' }}>Secret Code</label>
                            <input 
                              type="text" 
                              placeholder="e.g. VMS-2024"
                              style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', color: 'white' }}
                              value={approvalDetails.secret_code}
                              onChange={(e) => setApprovalDetails({...approvalDetails, secret_code: e.target.value})}
                            />
                          </div>
                          <div className={styles.inputGroup}>
                            <label style={{ fontSize: '0.8rem' }}>Job Title</label>
                            <input 
                              type="text" 
                              placeholder="e.g. Senior Developer"
                              style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', color: 'white' }}
                              value={approvalDetails.job_title}
                              onChange={(e) => setApprovalDetails({...approvalDetails, job_title: e.target.value})}
                            />
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                          <button 
                            className="btn-brand" 
                            style={{ flex: 1, padding: '0.5rem' }} 
                            onClick={handleApprove}
                            disabled={approving}
                          >
                            {approving ? 'Processing...' : 'Confirm Approval'}
                          </button>
                          <button 
                            className="btn-outline" 
                            style={{ flex: 1, padding: '0.5rem' }}
                            onClick={() => setSelectedRequest(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', gap: '1rem' }}>
                        <button 
                          className="btn-brand" 
                          style={{ flex: 1, padding: '0.5rem', background: '#f59e0b', border: 'none' }}
                          onClick={() => {
                            setSelectedRequest(req);
                            setApprovalDetails({ 
                              roles: req.requested_role ? req.requested_role.split(',').map((r: string) => r.trim()) : ['employee'], 
                            secret_code: req.requested_secret_code || '',
                            job_title: ''
                          });
                          }}
                        >
                          Review Request
                        </button>
                        <button 
                          className="btn-outline"
                          style={{ padding: '0.5rem 1rem', borderColor: '#ef4444', color: '#ef4444' }}
                          onClick={() => handleReject(req.id)}
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Employee List */}
          <div className={`${styles.card} glass`}>
            <div className={styles.cardTitle}>
              <LuUsers size={20} />
              Employee Management
            </div>
            <div className={styles.tableContainer}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Role</th>
                    <th>Joining Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.map((emp) => (
                    <tr key={emp.id}>
                      <td>
                        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem' }}>
                            {emp.name.charAt(0)}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600 }}>{emp.name}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{emp.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`${styles.userRole} ${emp.role === 'administrator' ? styles.roleAdmin : styles.roleEmployee}`}>
                          {emp.role}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {emp.status === 'active' ? 'Oct 12, 2023' : 'N/A'}
                      </td>
                      <td style={{ position: 'relative' }}>
                        <button 
                          className={styles.actionBtn}
                          onClick={() => setActiveMenu(activeMenu === emp.id ? null : emp.id)}
                        >
                          <LuEllipsisVertical size={16} />
                        </button>
                        
                        {activeMenu === emp.id && (
                          <div className={styles.dropdownMenu}>
                            <button onClick={() => handleViewProfile(emp)}>
                              <LuExternalLink size={14} /> View Profile
                            </button>
                            <button onClick={() => handleEmailEmployee(emp.email)}>
                              <LuMail size={14} /> Send Email
                            </button>
                            <button style={{ color: '#ef4444' }} onClick={() => handleDeactivate(emp.id)}>
                              <LuTrash2 size={14} /> Deactivate
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Insights & Content */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className={`${styles.card} glass`}>
            <div className={styles.cardTitle}>
              <LuMessageSquare size={20} />
              Recent Content
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[
                { title: 'The Future of AI in SaaS', date: 'Oct 12' },
                { title: 'Top 10 Security Best Practices', date: 'Oct 10' },
                { title: 'Modernizing Legacy Infrastructure', date: 'Oct 05' },
              ].map((post, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', borderRadius: 'var(--radius-lg)', background: 'var(--glass)' }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 500 }}>{post.title}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{post.date}</div>
                </div>
              ))}
            </div>
          </div>

          <div className={`${styles.card} glass`}>
            <div className={styles.cardTitle}>
              <LuTrendingUp size={20} />
              Quick Actions
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <button 
                className="btn-outline" 
                style={{ width: '100%', justifyContent: 'space-between' }}
                onClick={() => router.push('/admin/projects')}
              >
                Manage Projects <LuExternalLink size={16} />
              </button>
              <button 
                className="btn-outline" 
                style={{ width: '100%', justifyContent: 'space-between' }}
                onClick={() => router.push('/admin/inquiries')}
              >
                Review Inquiries <LuExternalLink size={16} />
              </button>
              <button 
                className="btn-outline" 
                style={{ width: '100%', justifyContent: 'space-between' }}
                onClick={() => router.push('/admin/payroll')}
              >
                Payroll Settings <LuExternalLink size={16} />
              </button>
            </div>
          </div>

          <div className={`${styles.card} glass`} style={{ background: 'var(--gradient-brand)', color: 'white' }}>
            <h3 style={{ marginBottom: '1rem' }}>Admin Notice</h3>
            <p style={{ fontSize: '0.9rem', opacity: 0.9 }}>
              Review system notifications and pending requests to ensure smooth business operation.
            </p>
          </div>

          <ResetPasswordForm />
        </div>
      </div>

      {/* Profile Modal */}
      {showProfileModal && selectedEmployee && (
        <div className={styles.modalOverlay} onClick={() => setShowProfileModal(false)}>
          <div className={`${styles.modalContent} glass`} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>Employee Profile</h2>
              <button className={styles.closeBtn} onClick={() => setShowProfileModal(false)}>&times;</button>
            </div>
            <div className={styles.modalBody}>
              <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
                <div style={{ width: '120px', height: '120px', borderRadius: '50%', background: 'var(--gradient-brand)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', fontWeight: 800, color: 'white' }}>
                  {selectedEmployee.name.charAt(0)}
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{selectedEmployee.name}</h3>
                  <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>{selectedEmployee.email}</p>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginTop: '1.5rem' }}>
                    <div className={styles.infoGroup}>
                      <span className={styles.infoLabel}>Role</span>
                      <span className={`${styles.userRole} ${selectedEmployee.role === 'administrator' ? styles.roleAdmin : styles.roleEmployee}`}>
                        {selectedEmployee.role}
                      </span>
                    </div>
                    <div className={styles.infoGroup}>
                      <span className={styles.infoLabel}>Status</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#10b981', fontWeight: 600 }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }}></div>
                        Active
                      </span>
                    </div>
                    <div className={styles.infoGroup}>
                      <span className={styles.infoLabel}>Employee ID</span>
                      <span style={{ fontWeight: 600 }}>VMS-EMP-{selectedEmployee.id.toString().padStart(4, '0')}</span>
                    </div>
                    <div className={styles.infoGroup}>
                      <span className={styles.infoLabel}>Joining Date</span>
                      <span style={{ fontWeight: 600 }}>Oct 12, 2023</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button className="btn-brand" onClick={() => handleEmailEmployee(selectedEmployee.email)}>
                <LuMail size={16} /> Contact Employee
              </button>
              <button className="btn-outline" onClick={() => setShowProfileModal(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

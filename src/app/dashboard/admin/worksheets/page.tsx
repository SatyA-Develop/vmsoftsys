'use client';

import React, { useState, useEffect } from 'react';
import { getUsers, getWorksheets, manageWorksheet } from '@/lib/wordpress';
import { LuCalendar, LuFileText, LuUser, LuClock, LuCircleCheck, LuSearch, LuChevronDown, LuChevronUp, LuListTodo, LuChartBar, LuTrash2 } from 'react-icons/lu';
import PageLoader from '@/components/ui/PageLoader';
import { useToast } from '@/components/ui/Toast';
import { customConfirm } from '@/components/ui/ConfirmDialog';
import styles from './worksheets.module.css';

export default function AdminWorksheetsPage() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [worksheets, setWorksheets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingWorksheets, setLoadingWorksheets] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedWs, setExpandedWs] = useState<Record<string, boolean>>({});
  const { showToast } = useToast();

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const token = localStorage.getItem('token') || undefined;
      const data = await getUsers(token);
      const list = Array.isArray(data) ? data : [];
      setEmployees(list);
      if (list.length > 0) {
        setSelectedUser(list[0]);
        fetchUserWorksheets(list[0].id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserWorksheets = async (userId: number) => {
    setLoadingWorksheets(true);
    setWorksheets([]);
    try {
      const token = localStorage.getItem('token') || undefined;
      const data = await getWorksheets(userId, token);
      setWorksheets(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingWorksheets(false);
    }
  };

  const handleUserSelect = (user: any) => {
    setSelectedUser(user);
    setExpandedWs({});
    fetchUserWorksheets(user.id);
  };

  const toggleExpand = (id: string) => {
    setExpandedWs(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDeleteWorksheet = async (e: React.MouseEvent, wsId: string) => {
    e.stopPropagation();
    if (!(await customConfirm('Are you sure you want to delete this worksheet?'))) return;
    
    try {
      setLoadingWorksheets(true);
      const token = localStorage.getItem('token') || undefined;
      await manageWorksheet('delete', { id: wsId }, token);
      
      setWorksheets(prev => prev.filter(ws => ws.id !== wsId));
      showToast('success', 'Worksheet deleted successfully.');
    } catch (err) {
      showToast('error', 'Error deleting worksheet');
    } finally {
      setLoadingWorksheets(false);
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
      });
    } catch { return dateStr; }
  };

  const filteredEmployees = employees.filter(e =>
    e.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalEntries = worksheets.reduce((sum, ws) => sum + (ws.worksheet_entries?.length || 0), 0);

  if (loading) return <PageLoader isLoading />;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Employee <span className="gradient-text">Worksheets</span></h1>
          <p className={styles.subtitle}>Monitor and review daily work submitted by your team</p>
        </div>
      </header>

      <div className={styles.mainGrid}>
        {/* Employee Sidebar */}
        <aside className={styles.sidebar}>
          <div className={styles.sidebarSearch}>
            <LuSearch size={16} />
            <input
              type="text"
              placeholder="Search employees..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
          </div>
          <h3 className={styles.sidebarTitle}>Team Members</h3>
          <div className={styles.userList}>
            {filteredEmployees.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', padding: '1rem' }}>No employees found.</p>
            ) : (
              filteredEmployees.map(emp => (
                <button
                  key={emp.id}
                  className={`${styles.userTab} ${selectedUser?.id === emp.id ? styles.active : ''}`}
                  onClick={() => handleUserSelect(emp)}
                >
                  <div className={styles.avatar}>{emp.name?.charAt(0)?.toUpperCase()}</div>
                  <div className={styles.empInfo}>
                    <span className={styles.empName}>{emp.name}</span>
                    <span className={styles.empRole}>{emp.role || 'Employee'}</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </aside>

        {/* Main Content */}
        <main className={styles.content}>
          {/* Employee Header */}
          {selectedUser && (
            <div className={`${styles.contentHeader} glass`}>
              <div className={styles.userInfo}>
                <div className={styles.largeAvatar}>{selectedUser.name?.charAt(0)?.toUpperCase()}</div>
                <div>
                  <h2>{selectedUser.name}</h2>
                  <p>{selectedUser.job_profile || selectedUser.role || 'Team Member'}</p>
                </div>
              </div>
              <div className={styles.stats}>
                <div className={styles.statBox}>
                  <LuChartBar size={20} style={{ color: 'var(--primary)' }} />
                  <span className={styles.statValue}>{worksheets.length}</span>
                  <span className={styles.statLabel}>Total Logs</span>
                </div>
                <div className={styles.statBox}>
                  <LuListTodo size={20} style={{ color: '#10b981' }} />
                  <span className={styles.statValue}>{totalEntries}</span>
                  <span className={styles.statLabel}>Total Tasks</span>
                </div>
              </div>
            </div>
          )}

          {/* Worksheets List */}
          <div className={styles.worksheetsList}>
            {loadingWorksheets ? (
              <div className={styles.loadingState}>
                <div className={styles.spinner}></div>
                <p>Loading worksheets...</p>
              </div>
            ) : worksheets.length === 0 ? (
              <div className={`${styles.emptyState} glass`}>
                <LuFileText size={48} />
                <h3>No worksheets submitted</h3>
                <p>{selectedUser?.name} hasn't submitted any work logs yet.</p>
              </div>
            ) : (
              worksheets.map(ws => {
                const entries: any[] = Array.isArray(ws.worksheet_entries) ? ws.worksheet_entries : [];
                const isExpanded = expandedWs[ws.id];
                const completedCount = entries.filter(e => e.status === 'Completed').length;

                return (
                  <div key={ws.id} className={`${styles.wsCard} glass`}>
                    <div className={styles.wsHeader} onClick={() => toggleExpand(ws.id)}>
                      <div className={styles.wsHeaderLeft}>
                        <div className={styles.wsIconSmall}><LuCalendar size={18} /></div>
                        <div>
                          <h3 className={styles.wsTitle}>{ws.title?.rendered || 'Worksheet'}</h3>
                          <div className={styles.wsMeta}>
                            <span><LuCalendar size={12} /> {formatDate(ws.worksheet_date || ws.date)}</span>
                            <span>•</span>
                            <span><LuClock size={12} /> {ws.total_hours || '8h'} hrs</span>
                            <span>•</span>
                            <span><LuListTodo size={12} /> {entries.length} tasks</span>
                          </div>
                        </div>
                      </div>
                      <div className={styles.wsHeaderRight}>
                        <span className={styles.completedBadge}>{completedCount}/{entries.length} done</span>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', zIndex: 10 }}>
                          <button 
                            onClick={(e) => handleDeleteWorksheet(e, ws.id)} 
                            style={{ background: 'none', border:'none', color: '#ef4444', cursor:'pointer', padding: '4px' }}
                            title="Delete Worksheet"
                          >
                            <LuTrash2 size={16} />
                          </button>
                          {isExpanded ? <LuChevronUp size={18} /> : <LuChevronDown size={18} />}
                        </div>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className={styles.wsBody}>
                        {entries.length === 0 ? (
                          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>No entries in this worksheet.</p>
                        ) : (
                          <table className={styles.entryTable}>
                            <thead>
                              <tr>
                                <th>Time</th>
                                <th>Task</th>
                                <th>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {entries.map((entry: any, i: number) => (
                                <tr key={i}>
                                  <td className={styles.timeCell}>{entry.time || '—'}</td>
                                  <td>{entry.task || '—'}</td>
                                  <td>
                                    <span className={`${styles.statusBadge} ${styles[entry.status?.toLowerCase()?.replace(/\s/g, '') || 'completed']}`}>
                                      <LuCircleCheck size={12} /> {entry.status || 'Completed'}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

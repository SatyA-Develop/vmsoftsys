'use client';

import React, { useState, useEffect } from 'react';
import { LuPlus, LuCalendar, LuFileText, LuChevronRight, LuClock, LuCircleCheck, LuTrash2, LuListTodo, LuSearch, LuFilter, LuX } from 'react-icons/lu';
import { getWorksheets, manageWorksheet } from '@/lib/wordpress';
import Link from 'next/link';
import { useToast } from '@/components/ui/Toast';
import { customConfirm } from '@/components/ui/ConfirmDialog';
import styles from './worksheet.module.css';

export default function WorksheetListPage() {
  const [worksheets, setWorksheets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const { showToast } = useToast();

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [employeeFilter, setEmployeeFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const fetchWorksheets = async () => {
    setIsLoading(true);
    try {
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      const token = localStorage.getItem('token') || undefined;

      const adminCheck = user?.role === 'administrator' || user?.role === 'hr_management';
      setIsAdmin(adminCheck);

      // Employees only see their own. Admin/HR see all (pass their own id, backend handles it)
      const userIdToFetch = adminCheck ? undefined : user?.id;

      const data = await getWorksheets(userIdToFetch, token);
      setWorksheets(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching worksheets:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWorksheets();
  }, []);

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'
      });
    } catch { return dateStr; }
  };

  const handleDeleteWorksheet = async (e: React.MouseEvent, wsId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!(await customConfirm('Are you sure you want to delete this worksheet?'))) return;
    try {
      const token = localStorage.getItem('token') || undefined;
      await manageWorksheet('delete', { id: wsId }, token);
      setWorksheets(prev => prev.filter(ws => ws.id !== wsId));
      showToast('success', 'Worksheet deleted successfully.');
    } catch (err) {
      showToast('error', 'Error deleting worksheet.');
    }
  };

  // Derived filtered list
  const filteredWorksheets = worksheets.filter(ws => {
    const title = (ws.title?.rendered || '').toLowerCase();
    const wsDate = ws.worksheet_date || ws.date || '';
    const userName = (ws.user_name || '').toLowerCase();
    if (searchQuery && !title.includes(searchQuery.toLowerCase())) return false;
    if (dateFrom && wsDate && wsDate < dateFrom) return false;
    if (dateTo && wsDate && wsDate > dateTo) return false;
    if (employeeFilter && !userName.includes(employeeFilter.toLowerCase())) return false;
    return true;
  });

  const activeFilterCount = [searchQuery, dateFrom, dateTo, employeeFilter].filter(Boolean).length;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h2 className={styles.title}>Worksheet <span className="gradient-text">History</span></h2>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem', fontSize: '0.9rem' }}>
            Your submitted daily work logs
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <button
            onClick={() => setShowFilters(p => !p)}
            className={styles.createBtnLink}
            style={{ background: activeFilterCount > 0 ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.06)', border: activeFilterCount > 0 ? '1px solid rgba(99,102,241,0.5)' : '1px solid rgba(255,255,255,0.1)', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px', padding: '0.5rem 1rem', borderRadius: '10px', cursor: 'pointer', fontSize: '0.9rem' }}
          >
            <LuFilter size={16} />
            Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
          </button>
          <Link href="/dashboard/worksheet/new" className={styles.createBtnLink} prefetch={false}>
            <LuPlus size={20} /> New Worksheet
          </Link>
        </div>
      </header>

      {showFilters && (
        <div className={`glass`} style={{ marginBottom: '1.5rem', padding: '1rem 1.25rem', borderRadius: '12px', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'flex-end' }}>
          {/* Search */}
          <div style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Search title</label>
            <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.06)', borderRadius: '8px', padding: '0 10px', gap: '6px' }}>
              <LuSearch size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              <input type="text" placeholder="Search worksheets..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                style={{ background: 'none', border: 'none', outline: 'none', color: 'var(--text-primary)', padding: '8px 0', width: '100%', fontSize: '0.9rem' }}
              />
            </div>
          </div>

          {/* Date From */}
          <div style={{ flex: '1 1 150px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Date From</label>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'var(--text-primary)', padding: '8px 10px', fontSize: '0.9rem' }}
            />
          </div>

          {/* Date To */}
          <div style={{ flex: '1 1 150px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Date To</label>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'var(--text-primary)', padding: '8px 10px', fontSize: '0.9rem' }}
            />
          </div>

          {/* Employee filter (admin only) */}
          {isAdmin && (
            <div style={{ flex: '1 1 170px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Employee name</label>
              <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.06)', borderRadius: '8px', padding: '0 10px', gap: '6px' }}>
                <input type="text" placeholder="Filter by employee..." value={employeeFilter} onChange={e => setEmployeeFilter(e.target.value)}
                  style={{ background: 'none', border: 'none', outline: 'none', color: 'var(--text-primary)', padding: '8px 0', width: '100%', fontSize: '0.9rem' }}
                />
              </div>
            </div>
          )}

          {activeFilterCount > 0 && (
            <button onClick={() => { setSearchQuery(''); setDateFrom(''); setDateTo(''); setEmployeeFilter(''); }}
              style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', color: '#ef4444', padding: '8px 14px', cursor: 'pointer', fontSize: '0.85rem', alignSelf: 'flex-end' }}
            >
              Clear All
            </button>
          )}
        </div>
      )}

      {isLoading ? (
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          Loading worksheets...
        </div>
      ) : (
        <div className={styles.worksheetList}>
          {filteredWorksheets.length === 0 ? (
            <div className={`${styles.emptyState} glass`}>
              <LuFileText size={48} />
              <p>{worksheets.length === 0 ? 'No worksheets found. Start tracking your daily tasks!' : 'No worksheets match your filters.'}</p>
              {worksheets.length === 0 && <Link href="/dashboard/worksheet/new" className={styles.btnSecondary} prefetch={false}>Create First Worksheet</Link>}
            </div>
          ) : (
            <div className={styles.grid}>
              {filteredWorksheets.map((ws) => {
                const entries: any[] = Array.isArray(ws.worksheet_entries) ? ws.worksheet_entries : [];
                const completedCount = entries.filter(e => e.status === 'Completed').length;
                return (
                  <div key={ws.id} className={`${styles.wsCard} glass`}>
                    <div className={styles.wsTop}>
                      <div className={styles.wsIcon}><LuCalendar size={22} /></div>
                      <div className={styles.wsInfo}>
                        <h3>{ws.title?.rendered || 'Worksheet'}</h3>
                        <div className={styles.wsMeta}>
                          <span><LuClock size={13} /> {ws.total_hours || '8h'} worked</span>
                          <span>•</span>
                          <span>{formatDate(ws.worksheet_date || ws.date)}</span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        {isAdmin && (
                          <button
                            onClick={(e) => handleDeleteWorksheet(e, ws.id)}
                            style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '4px' }}
                            title="Delete Worksheet"
                          >
                            <LuTrash2 size={16} />
                          </button>
                        )}
                        <Link href={`/dashboard/worksheet/details?id=${ws.id}`} className={styles.viewDetailedBtn} title="View Details" prefetch={false}>
                          <LuChevronRight size={20} />
                        </Link>
                      </div>
                    </div>

                    {/* Task Preview */}
                    {entries.length > 0 && (
                      <div className={styles.entryPreview}>
                        <div className={styles.entryPreviewHeader}>
                          <LuListTodo size={14} />
                          <span>{entries.length} tasks &mdash; {completedCount} completed</span>
                        </div>
                        <div className={styles.entryPreviewList}>
                          {entries.slice(0, 3).map((entry, i) => (
                            <div key={i} className={styles.entryRow}>
                              <LuCircleCheck size={13} style={{ color: '#10b981', flexShrink: 0 }} />
                              <span className={styles.entryTask}>{entry.task}</span>
                              <span className={styles.entryTime}>{entry.time}</span>
                            </div>
                          ))}
                          {entries.length > 3 && (
                            <p className={styles.moreEntries}>+{entries.length - 3} more tasks</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

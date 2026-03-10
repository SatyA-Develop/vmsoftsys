'use client';

import React, { useState, useEffect } from 'react';
import { LuPlus, LuCalendar, LuFileText, LuChevronRight, LuClock, LuCircleCheck, LuTrash2, LuListTodo } from 'react-icons/lu';
import { getWorksheets } from '@/lib/wordpress';
import Link from 'next/link';
import styles from './worksheet.module.css';

export default function WorksheetListPage() {
  const [worksheets, setWorksheets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchWorksheets = async () => {
    setIsLoading(true);
    try {
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      const token = localStorage.getItem('token') || undefined;

      const isAdmin = user?.role === 'administrator';
      const isHR = user?.role === 'hr_management';

      // Employees only see their own. Admin/HR see all (pass their own id, backend handles it)
      const userIdToFetch = (isAdmin || isHR) ? undefined : user?.id;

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

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h2 className={styles.title}>Worksheet <span className="gradient-text">History</span></h2>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem', fontSize: '0.9rem' }}>
            Your submitted daily work logs
          </p>
        </div>
        <Link href="/dashboard/worksheet/new" className={styles.createBtnLink} prefetch={false}>
          <LuPlus size={20} /> New Worksheet
        </Link>
      </header>

      {isLoading ? (
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          Loading worksheets...
        </div>
      ) : (
        <div className={styles.worksheetList}>
          {worksheets.length === 0 ? (
            <div className={`${styles.emptyState} glass`}>
              <LuFileText size={48} />
              <p>No worksheets found. Start tracking your daily tasks!</p>
              <Link href="/dashboard/worksheet/new" className={styles.btnSecondary} prefetch={false}>Create First Worksheet</Link>
            </div>
          ) : (
            <div className={styles.grid}>
              {worksheets.map((ws) => {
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
                      <Link href={`/dashboard/worksheet/details?id=${ws.id}`} className={styles.viewDetailedBtn} title="View Details" prefetch={false}>
                        <LuChevronRight size={20} />
                      </Link>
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

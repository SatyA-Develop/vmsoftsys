'use client';

import { useState, useEffect } from 'react';
import { LuClock, LuUser, LuCalendar, LuTrendingUp, LuFilter, LuSearch } from 'react-icons/lu';
import { getAllTaskHistory } from '@/lib/wordpress';
import PageLoader from '@/components/ui/PageLoader';
import styles from './task-history.module.css';

interface HistoryEntry {
  status: string;
  old_status: string;
  changed_by: number;
  changed_by_name: string;
  changed_at: string;
  timestamp: number;
}

interface TaskHistoryData {
  task_id: number;
  task_title: string;
  current_status: string;
  assigned_to: string;
  created_by: string;
  created_at: string;
  history: HistoryEntry[];
  history_count: number;
}

export default function TaskHistoryPage() {
  const [historyData, setHistoryData] = useState<TaskHistoryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || undefined;
      const data = await getAllTaskHistory(token);
      setHistoryData(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching task history:', error);
    } finally {
      setTimeout(() => setLoading(false), 800);
    }
  };

  const filteredData = historyData.filter(task => {
    const matchesSearch = task.task_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         task.assigned_to.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || task.current_status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalChanges = historyData.reduce((sum, task) => sum + task.history_count, 0);
  const tasksWithHistory = historyData.filter(t => t.history_count > 0).length;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'Pending': '#FAB446',
      'In Progress': '#1478B4',
      'Completed': '#008C46',
      'On Hold': '#ef4444',
      'Testing': '#8338ec',
      'Deployed': '#008C46'
    };
    return colors[status] || '#64748b';
  };

  return (
    <div className={styles.container}>
      <PageLoader isLoading={loading} />
      
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Task Status <span className="gradient-text">History</span></h1>
          <p className={styles.subtitle}>Complete audit trail of all task status changes</p>
        </div>
      </div>

      {/* Statistics */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: 'rgba(20, 120, 180, 0.1)' }}>
            <LuTrendingUp size={24} color="#1478B4" />
          </div>
          <div>
            <div className={styles.statValue}>{totalChanges}</div>
            <div className={styles.statLabel}>Total Status Changes</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: 'rgba(0, 140, 70, 0.1)' }}>
            <LuClock size={24} color="#008C46" />
          </div>
          <div>
            <div className={styles.statValue}>{tasksWithHistory}</div>
            <div className={styles.statLabel}>Tasks with History</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: 'rgba(250, 180, 70, 0.1)' }}>
            <LuUser size={24} color="#FAB446" />
          </div>
          <div>
            <div className={styles.statValue}>{historyData.length}</div>
            <div className={styles.statLabel}>Total Tasks</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className={styles.filters}>
        <div className={styles.searchBox}>
          <LuSearch size={20} />
          <input
            type="text"
            placeholder="Search by task or assignee..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className={styles.filterGroup}>
          <LuFilter size={20} />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="On Hold">On Hold</option>
            <option value="Testing">Testing</option>
            <option value="Deployed">Deployed</option>
          </select>
        </div>
      </div>

      {/* History List */}
      <div className={styles.historyList}>
        {filteredData.length === 0 ? (
          <div className={styles.emptyState}>
            <LuClock size={48} />
            <p>No task history found</p>
          </div>
        ) : (
          filteredData.map((task) => (
            <div key={task.task_id} className={styles.taskCard}>
              <div className={styles.taskHeader}>
                <div>
                  <h3>{task.task_title}</h3>
                  <div className={styles.taskMeta}>
                    <span><LuUser size={14} /> Assigned to: {task.assigned_to}</span>
                    <span><LuCalendar size={14} /> Created: {formatDate(task.created_at)}</span>
                    <span>Created by: {task.created_by}</span>
                  </div>
                </div>
                <div 
                  className={styles.currentStatus}
                  style={{ 
                    background: `${getStatusColor(task.current_status)}20`,
                    color: getStatusColor(task.current_status)
                  }}
                >
                  {task.current_status}
                </div>
              </div>

              {task.history && task.history.length > 0 ? (
                <div className={styles.timeline}>
                  {task.history.map((entry, index) => (
                    <div key={index} className={styles.timelineItem}>
                      <div className={styles.timelineDot} style={{ background: getStatusColor(entry.status) }} />
                      <div className={styles.timelineContent}>
                        <div className={styles.timelineHeader}>
                          <span className={styles.statusChange}>
                            {entry.old_status} → <strong>{entry.status}</strong>
                          </span>
                          <span className={styles.timelineDate}>{formatDate(entry.changed_at)}</span>
                        </div>
                        <div className={styles.timelineUser}>
                          Changed by: {entry.changed_by_name}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className={styles.noHistory}>No status changes yet</div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

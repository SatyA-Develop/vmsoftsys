'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  LuUsers, 
  LuSquareCheck, 
  LuCalendar, 
  LuTrendingUp, 
  LuClock, 
  LuAward,
  LuFileText,
  LuUserCheck,
  LuActivity,
  LuShield,
  LuRefreshCw,
  LuKey,
  LuHistory
} from 'react-icons/lu';
import { getUsers, getLeaves, WP_URL, getSecurityCodes, generateSecurityCodes } from '@/lib/wordpress';
import styles from './overview.module.css';

interface Stats {
  totalEmployees: number;
  pendingApprovals: number;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  totalLeaves: number;
  pendingLeaves: number;
  approvedLeaves: number;
}

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<Stats>({
    totalEmployees: 0,
    pendingApprovals: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    totalLeaves: 0,
    pendingLeaves: 0,
    approvedLeaves: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [securityData, setSecurityData] = useState<{ active: string[], used: any[] }>({ active: [], used: [] });
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token') || undefined;
      
      // Fetch all data in parallel
      const [usersData, tasksData, leavesData, security, approvalsData] = await Promise.all([
        getUsers(token),
        fetch(`${WP_URL}/wp/v2/task?per_page=100`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        }).then(r => r.ok ? r.json() : []),
        getLeaves(token),
        getSecurityCodes(token),
        fetch(`${WP_URL}/vmsoftsys/v1/admin/approvals/`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        }).then(r => r.ok ? r.json() : [])
      ]);


      setSecurityData(security);
      const approvals = Array.isArray(approvalsData) ? approvalsData : [];


      // Calculate statistics
      const users = Array.isArray(usersData) ? usersData : [];
      const tasks = Array.isArray(tasksData) ? tasksData : [];
      const leaves = Array.isArray(leavesData) ? leavesData : [];

      // Count pending employee approvals from the actual approvals list
      const pendingApprovalsCount = approvals.length;


      const completedTasks = tasks.filter((t: any) => t.status === 'Completed' || t.meta?.status === 'Completed');
      const pendingTasks = tasks.filter((t: any) => t.status === 'Pending' || t.meta?.status === 'Pending' || !t.meta?.status);
      const pendingLeaves = leaves.filter((l: any) => l.status === 'pending');
      const approvedLeaves = leaves.filter((l: any) => l.status === 'approved');

      setStats({
        totalEmployees: users.length,
        pendingApprovals: pendingApprovalsCount,

        totalTasks: tasks.length,
        completedTasks: completedTasks.length,
        pendingTasks: pendingTasks.length,
        totalLeaves: leaves.length,
        pendingLeaves: pendingLeaves.length,
        approvedLeaves: approvedLeaves.length
      });

      // Create recent activity feed
      const activity = [
        ...tasks.slice(0, 3).map((t: any) => ({
          type: 'task',
          title: t.title?.rendered || 'Untitled Task',
          status: t.meta?.status || t.status || 'Pending',
          date: t.date
        })),
        ...leaves.slice(0, 3).map((l: any) => ({
          type: 'leave',
          title: `${l.employee_name} - Leave Request`,
          status: l.status,
          date: l.created_at
        }))
      ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

      setRecentActivity(activity);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateCodes = async () => {
    setGenerating(true);
    try {
      const token = localStorage.getItem('token') || undefined;
      const res = await generateSecurityCodes(token);
      if (res.success) {
        setSecurityData(prev => ({ ...prev, active: res.codes }));
      }
    } catch (error) {
      console.error('Error generating codes:', error);
    } finally {
      setGenerating(false);
    }
  };

  const statCards = [
    {
      title: 'Total Employees',
      value: stats.totalEmployees,
      icon: <LuUsers size={28} />,
      color: '#1478B4',
      link: '/dashboard/admin/employees'
    },
    {
      title: 'Pending Approvals',
      value: stats.pendingApprovals,
      icon: <LuUserCheck size={28} />,
      color: '#FAB446',
      link: '/dashboard/admin/approvals'
    },
    {
      title: 'Total Tasks',
      value: stats.totalTasks,
      icon: <LuSquareCheck size={28} />,
      color: '#008C46',
      link: '/dashboard/admin/tasks'
    },
    {
      title: 'Completed Tasks',
      value: stats.completedTasks,
      icon: <LuTrendingUp size={28} />,
      color: '#10b981',
      link: '/dashboard/admin/task-history'
    },
    {
      title: 'Pending Tasks',
      value: stats.pendingTasks,
      icon: <LuClock size={28} />,
      color: '#ef4444',
      link: '/dashboard/admin/tasks'
    },
    {
      title: 'Leave Requests',
      value: stats.totalLeaves,
      icon: <LuCalendar size={28} />,
      color: '#8b5cf6',
      link: '/dashboard/admin/leaves'
    },
    {
      title: 'Pending Leaves',
      value: stats.pendingLeaves,
      icon: <LuFileText size={28} />,
      color: '#f59e0b',
      link: '/dashboard/admin/leaves'
    },
    {
      title: 'Approved Leaves',
      value: stats.approvedLeaves,
      icon: <LuAward size={28} />,
      color: '#14b8a6',
      link: '/dashboard/admin/leaves'
    }
  ];

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'Completed': '#008C46',
      'Pending': '#FAB446',
      'In Progress': '#1478B4',
      'pending': '#FAB446',
      'approved': '#008C46',
      'rejected': '#ef4444'
    };
    return colors[status] || '#64748b';
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1>Admin Overview</h1>
          <p>Complete system analytics and insights</p>
        </div>
      </div>

      {/* Registration Security Section - MOVED TO TOP FOR VISIBILITY */}
      <div className={styles.securitySection} style={{ marginBottom: '2.5rem' }}>
        <div className={styles.sectionHeader}>
          <h2>Registration Security (Employee Codes)</h2>
          <LuShield size={24} color="var(--primary-blue)" />
        </div>
        <p className={styles.summaryText}>Spam prevention: users must provide one of these secret codes to register. Give these to your employees.</p>
        
        <div className={styles.securityGrid}>
          <div className={styles.activeCodesCard}>
            <div style={{display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'1rem'}}>
              <LuKey size={20} color="var(--primary-blue)" />
              <h3 style={{margin:0, fontSize:'1rem'}}>Active Secret Codes</h3>
            </div>
            <div className={styles.codesList}>
              {securityData.active.map((code, i) => (
                <div key={i} className={styles.codeItem}>
                   <span style={{ fontSize: '1.25rem', letterSpacing: '2px', fontWeight: 800 }}>{code}</span>
                </div>
              ))}
              {securityData.active.length === 0 && <p className={styles.emptyState}>No active codes</p>}
            </div>
            <button 
              className={styles.generateBtn} 
              onClick={handleGenerateCodes}
              disabled={generating}
            >
              <LuRefreshCw size={18} className={generating ? 'spin' : ''} />
              {generating ? 'Generating...' : 'Generate New Codes'}
            </button>
          </div>

          <div className={styles.usedCodesCard}>
             <div style={{display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'1rem'}}>
               <LuHistory size={20} color="var(--text-muted)" />
               <h3 style={{margin:0, fontSize:'1rem'}}>Recent Registrations</h3>
             </div>
             <table className={styles.usedCodesTable}>
               <thead>
                 <tr>
                   <th>Code</th>
                   <th>Name</th>
                   <th>Date</th>
                 </tr>
               </thead>
               <tbody>
                 {securityData.used.slice(0, 3).map((u, i) => (
                   <tr key={i}>
                     <td style={{fontWeight:'700', color:'var(--primary-blue)'}}>{u.code}</td>
                     <td>{u.name}</td>
                     <td>{new Date(u.date).toLocaleDateString()}</td>
                   </tr>
                 ))}
                 {securityData.used.length === 0 && <tr><td colSpan={3} className={styles.emptyState}>No history</td></tr>}
               </tbody>
             </table>
          </div>
        </div>
      </div>

      {/* Statistics Grid */}
      <div className={styles.statsGrid}>
        {statCards.map((card, index) => (
          <Link href={card.link} key={index} className={styles.statCard} prefetch={false}>
            <div className={styles.statIcon} style={{ background: `${card.color}20` }}>
              <div style={{ color: card.color }}>{card.icon}</div>
            </div>
            <div className={styles.statContent}>
              <div className={styles.statValue}>{card.value}</div>
              <div className={styles.statLabel}>{card.title}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Stats Summary */}
      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <h3>Task Completion Rate</h3>
          <div className={styles.percentage}>
            {stats.totalTasks > 0 
              ? Math.round((stats.completedTasks / stats.totalTasks) * 100)
              : 0}%
          </div>
          <div className={styles.progressBar}>
            <div 
              className={styles.progressFill}
              style={{ 
                width: `${stats.totalTasks > 0 ? (stats.completedTasks / stats.totalTasks) * 100 : 0}%`,
                background: '#008C46'
              }}
            />
          </div>
        </div>

        <div className={styles.summaryCard}>
          <h3>Leave Approval Rate</h3>
          <div className={styles.percentage}>
            {stats.totalLeaves > 0 
              ? Math.round((stats.approvedLeaves / stats.totalLeaves) * 100)
              : 0}%
          </div>
          <div className={styles.progressBar}>
            <div 
              className={styles.progressFill}
              style={{ 
                width: `${stats.totalLeaves > 0 ? (stats.approvedLeaves / stats.totalLeaves) * 100 : 0}%`,
                background: '#1478B4'
              }}
            />
          </div>
        </div>

        <div className={styles.summaryCard}>
          <h3>Pending Actions</h3>
          <div className={styles.percentage}>
            {stats.pendingApprovals + stats.pendingLeaves + stats.pendingTasks}
          </div>
          <p className={styles.summaryText}>
            Items requiring attention
          </p>
        </div>
      </div>

      {/* Recent Activity */}
      <div className={styles.activitySection}>
        <div className={styles.sectionHeader}>
          <h2>Recent Activity</h2>
          <LuActivity size={24} />
        </div>
        <div className={styles.activityList}>
          {recentActivity.length === 0 ? (
            <div className={styles.emptyState}>No recent activity</div>
          ) : (
            recentActivity.map((item, index) => (
              <div key={index} className={styles.activityItem}>
                <div className={styles.activityIcon} style={{ background: `${getStatusColor(item.status)}20` }}>
                  {item.type === 'task' ? <LuSquareCheck size={18} color={getStatusColor(item.status)} /> : <LuCalendar size={18} color={getStatusColor(item.status)} />}
                </div>
                <div className={styles.activityContent}>
                  <div className={styles.activityTitle}>{item.title}</div>
                  <div className={styles.activityMeta}>
                    <span className={styles.activityType}>{item.type === 'task' ? 'Task' : 'Leave'}</span>
                    <span>•</span>
                    <span style={{ color: getStatusColor(item.status) }}>{item.status}</span>
                    <span>•</span>
                    <span>{new Date(item.date).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Quick Links */}
      <div className={styles.quickLinks}>
        <h2>Quick Actions</h2>
        <div className={styles.linksGrid}>
          <Link href="/dashboard/admin/users" className={styles.quickLink} prefetch={false}>
            <LuUsers size={24} />
            <span>Manage Users</span>
          </Link>
          <Link href="/dashboard/admin/tasks" className={styles.quickLink} prefetch={false}>
            <LuSquareCheck size={24} />
            <span>Assign Tasks</span>
          </Link>
          <Link href="/dashboard/admin/leaves" className={styles.quickLink} prefetch={false}>
            <LuCalendar size={24} />
            <span>Review Leaves</span>
          </Link>
          <Link href="/dashboard/admin/task-history" className={styles.quickLink} prefetch={false}>
            <LuClock size={24} />
            <span>Task History</span>
          </Link>
          <Link href="/dashboard/admin/worksheets" className={styles.quickLink} prefetch={false}>
            <LuFileText size={24} />
            <span>Employee Worksheets</span>
          </Link>
          <Link href="/dashboard/admin/attendance" className={styles.quickLink} prefetch={false}>
            <LuTrendingUp size={24} />
            <span>Attendance Summary</span>
          </Link>
        </div>

      </div>
    </div>
  );
}

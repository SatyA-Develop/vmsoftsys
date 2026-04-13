'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { LuClock, LuCircleCheck, LuCircleAlert, LuTrendingUp, LuLogIn, LuLogOut, LuAward, LuCalendar } from 'react-icons/lu';
import { clockAttendance, getTodayAttendance, getAchievements, getUserTasks, getLeaves, getWeekends, WP_URL } from '@/lib/wordpress';
import { assetUrl } from '@/lib/paths';
import { useToast } from '@/components/ui/Toast';
import AnalyticsGraph from '@/components/AnalyticsGraph';
import ResetPasswordForm from '@/components/ResetPasswordForm';
import PageLoader from '@/components/ui/PageLoader';
import { useUser } from '@/context/UserContext';
import { useLanguage } from '@/context/LanguageContext';
import styles from './overview.module.css';

export default function DashboardOverview() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const { user } = useUser();
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [hasClockedOut, setHasClockedOut] = useState(false);
  const [loginTime, setLoginTime] = useState<string | null>(null);
  const [logoutTime, setLogoutTime] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showConfirm, setShowConfirm] = useState<'login' | 'logout' | null>(null);
  const [workHours, setWorkHours] = useState<number>(0);
  const [elapsedTime, setElapsedTime] = useState<string>("00:00:00");
  const [achievements, setAchievements] = useState<any[]>([]);
  const [achLoading, setAchLoading] = useState(true);
  const [showRealtimeAnalytics, setShowRealtimeAnalytics] = useState(false);
  const [recentTasks, setRecentTasks] = useState<any[]>([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [holidays, setHolidays] = useState<any[]>([]);
  const [isHolidayToday, setIsHolidayToday] = useState<{ isHoliday: boolean, name: string }>({ isHoliday: false, name: '' });
  const [isWeekendToday, setIsWeekendToday] = useState(false);
  const [isOnLeaveToday, setIsOnLeaveToday] = useState(false);

  const formatWorkHours = (hours: number) => {
    const totalSeconds = Math.round(hours * 3600);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const getLocalDate = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const calculateHours = (loginTime: string, logoutTime: string) => {
    if (!loginTime || !logoutTime) return 0;
    
    const toSeconds = (timeStr: string) => {
      const timeOnly = timeStr.includes('T') ? timeStr.split('T')[1].split('.')[0] : timeStr;
      const parts = timeOnly.split(':').map(val => parseInt(val, 10));
      if (parts.length < 2 || isNaN(parts[0]) || isNaN(parts[1])) return null;
      return (parts[0] * 3600) + (parts[1] * 60) + (parts[2] || 0);
    };

    const startSecs = toSeconds(loginTime);
    const endSecs = toSeconds(logoutTime);
    
    if (startSecs === null || endSecs === null) return 0;

    let diffSecs = endSecs - startSecs;
    if (diffSecs < 0) diffSecs += 24 * 3600;
    
    return diffSecs / 3600;
  };

  const calculateElapsedTime = (startTime: string) => {
    if (!startTime) return "00:00:00";
    const now = new Date();
    const [h, m, s] = startTime.split(':').map(Number);
    const start = new Date();
    start.setHours(h, m, s, 0);
    let diffMs = now.getTime() - start.getTime();
    // Handle case where startTime was before midnight and now is after midnight
    if (diffMs < 0) diffMs += 24 * 60 * 60 * 1000;
    const hrs = Math.floor(diffMs / 3600000);
    const mins = Math.floor((diffMs % 3600000) / 60000);
    const secs = Math.floor((diffMs % 60000) / 1000);
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Timer Effect
  useEffect(() => {
    let interval: any;
    if (isClockedIn && loginTime) {
      interval = setInterval(() => {
        setElapsedTime(calculateElapsedTime(loginTime));
        const currentHours = calculateHours(loginTime, new Date().toLocaleTimeString('en-GB', { hour12: false }));
        setWorkHours(currentHours);
        
        // Midnight Auto-Clockout Check
        const now = new Date();
        const [h, m] = loginTime.split(':').map(Number);
        const start = new Date();
        start.setHours(h, m, 0, 0);
        if (now.getDate() !== start.getDate()) {
            handleClockAction('logout');
        }
      }, 1000);
    } else if (!isClockedIn && !hasClockedOut) {
        setElapsedTime("00:00:00");
    }
    return () => clearInterval(interval);
  }, [isClockedIn, loginTime]);

  useEffect(() => {
    if (user) {
      checkTodayAttendance(user.id);
    }
  }, [user]);

  // Fetch achievements, leaves and holidays after user is set
  useEffect(() => {
    if (user) {
      fetchAchievements();
      fetchRecentTasks();
      fetchHolidays();
      fetchUserLeaves();
    }
  }, [user]);

  const fetchUserLeaves = async () => {
    try {
      const token = localStorage.getItem('token') || undefined;
      const data = await getLeaves(token);
      if (Array.isArray(data)) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const onLeave = data.some((leave: any) => {
          if (leave.status !== 'approved') return false;
          
          // Check if this leave belongs to the current user
          const leaveUserId = leave.employee_id || leave.user_id || leave.author;
          if (leaveUserId && String(leaveUserId) !== String(user?.id)) return false;
          
          const start = new Date(leave.start_date);
          const end = new Date(leave.end_date);
          start.setHours(0, 0, 0, 0);
          end.setHours(0, 0, 0, 0);
          return today >= start && today <= end;
        });
        setIsOnLeaveToday(onLeave);
      }
    } catch (err) {
      console.error('Error fetching leaves:', err);
    }
  };

  const fetchHolidays = async () => {
    try {
      const token = localStorage.getItem('token') || undefined;
      const res = await fetch(`${WP_URL}/vmsoftsys/v1/holidays`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const data = await res.json();
      setHolidays(data);
      
      const todayStr = getLocalDate();
      const holiday = data.find((h: any) => h.date === todayStr);
      if (holiday) {
        setIsHolidayToday({ isHoliday: true, name: holiday.title });
      }

      // Use configurable weekends from the API instead of hardcoded Sat/Sun
      const weekendsData = await getWeekends();
      const configuredWeekends: number[] = weekendsData?.weekends ?? [0, 6];
      const todayDay = new Date().getDay(); // 0=Sun, 1=Mon ... 6=Sat
      if (configuredWeekends.includes(todayDay)) {
        setIsWeekendToday(true);
      }
    } catch (err) {
      console.error('Error fetching holidays:', err);
    }
  };

  const fetchRecentTasks = async () => {
    if (!user) return;
    try {
      setTasksLoading(true);
      const token = localStorage.getItem('token') || undefined;
      const data = await getUserTasks(user.id, token);
      if (Array.isArray(data)) {
        setRecentTasks(data.slice(0, 5)); // Show only latest 5
      }
    } catch (err) {
      console.error('Error fetching tasks for dashboard:', err);
    } finally {
      setTasksLoading(false);
    }
  };

  const fetchAchievements = async () => {
    try {
      setAchLoading(true);
      const token = localStorage.getItem('token') || undefined;
      const data = await getAchievements(token);
      
      // Filter achievements assigned to current user
      if (Array.isArray(data) && user) {
        const userAchievements = data.filter((ach: any) => 
          ach.assigned_users && Array.isArray(ach.assigned_users) && ach.assigned_users.includes(user.id)
        );
        setAchievements(userAchievements);
      } else {
        setAchievements([]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAchLoading(false);
    }
  };

  const checkTodayAttendance = async (userId: number) => {
    try {
      const token = localStorage.getItem('token') || undefined;
      const data = await getTodayAttendance(token);

      if (data.clocked_out && data.login_time && data.logout_time) {
        setHasClockedOut(true);
        setIsClockedIn(false);
        setLoginTime(data.login_time);
        setLogoutTime(data.logout_time);
        setWorkHours(calculateHours(data.login_time, data.logout_time));
      } else if (data.clocked_in && data.login_time) {
        setIsClockedIn(true);
        setHasClockedOut(false);
        setLoginTime(data.login_time);
        setElapsedTime(calculateElapsedTime(data.login_time));
        const currentHours = calculateHours(data.login_time, new Date().toLocaleTimeString('en-GB', { hour12: false }));
        setWorkHours(currentHours);
      } else {
        setIsClockedIn(false);
        setHasClockedOut(false);
      }
    } catch (err) {
      console.error('Attendance check fail:', err);
    } finally {
      setTimeout(() => setLoading(false), 200);
    }
  };


  const handleClockAction = async (type: 'login' | 'logout') => {
    if (!user) return;
    try {
      const token = localStorage.getItem('token') || undefined;
      const result = await clockAttendance(type, token);
      
      const timeNow = result.time || new Date().toLocaleTimeString('en-US', { hour12: false });
      if (type === 'login') {
        setIsClockedIn(true);
        setLoginTime(timeNow);
        showToast('success', 'Clocked in successfully at ' + timeNow);
      } else {
        setIsClockedIn(false);
        setHasClockedOut(true);
        setLogoutTime(timeNow);
        if (loginTime) {
          setWorkHours(calculateHours(loginTime, timeNow));
        }
        showToast('success', 'Clocked out successfully at ' + timeNow);
      }
      setShowConfirm(null);
    } catch (err: any) {
      console.error(err);
      showToast('error', err.message || 'Action failed');
    }
  };

  const isFullDay = workHours >= 8.5;

  return (
    <div className={styles.container}>
      <PageLoader isLoading={loading} />
      {showConfirm && (
        <div className={styles.modalOverlay}>
            <div className={`${styles.modal} glass`}>
                <LuCircleAlert size={48} color="var(--primary)" style={{ marginBottom: '1rem' }} />
                <h3>Confirm {showConfirm === 'login' ? 'Clock In' : 'Clock Out'}</h3>
                <p style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
                    {showConfirm === 'login' 
                        ? 'Are you ready to start your work shift?' 
                        : 'Note: Once you clock out, you cannot clock in again for today. Are you sure?'}
                </p>
                <div className={styles.modalActions}>
                    <button onClick={() => setShowConfirm(null)} className="btn-secondary">Cancel</button>
                    <button onClick={() => handleClockAction(showConfirm)} className="btn-brand">
                        Confirm {showConfirm === 'login' ? 'Clock In' : 'Clock Out'}
                    </button>
                </div>
            </div>
        </div>
      )}

      <div className={styles.header}>
        <h1>
          {user ? `${t('dashboard.overview_page.hello')}, ${user.name}` : t('dashboard.overview_page.welcome')}
        </h1>
        <p>{t('dashboard.overview_page.subtitle')}</p>
      </div>

      {/* Stats Row */}
      <div className={styles.statsGrid}>
        <div className={`${styles.statCard} ${styles.secondaryCard}`}>
            <div className={styles.statIcon}>
                <LuClock size={24} />
            </div>
            <div className={styles.statLabel}>{t('dashboard.overview_page.session_duration')}</div>
            <div className={styles.statValue}>
                {isClockedIn ? elapsedTime : (hasClockedOut ? t('dashboard.overview_page.shift_ended') : '00:00:00')}
            </div>
        </div>
        <div className={`${styles.statCard} ${styles.accentCard}`}>
            <div className={styles.statIcon}>
                <LuCircleCheck size={24} />
            </div>
            <div className={styles.statLabel}>{t('dashboard.overview_page.total_today')}</div>
            <div className={styles.statValue}>
                {hasClockedOut || isClockedIn ? formatWorkHours(workHours) : '00:00:00'}
            </div>
        </div>
        <div className={`${styles.statCard} ${styles.secondaryCard}`}>
            <div className={styles.statIcon}>
                <LuTrendingUp size={24} />
            </div>
            <div className={styles.statLabel}>{t('dashboard.overview_page.active_tasks')}</div>
            <div className={styles.statValue}>
                {recentTasks.filter(t => t.task_status !== 'Completed' && t.phase !== 'Completed').length}
            </div>
        </div>
      </div>

      {/* Analytics Section */}
      <div className={`${styles.card} ${styles.cardFull} ${styles.analyticsCard}`}>
        <div className={styles.cardHeader}>
          <div>
            <h3 className={styles.cardTitle}>{t('dashboard.overview_page.analytics_title')}</h3>
            <p className={styles.subtitle}>{t('dashboard.overview_page.analytics_subtitle')}</p>
          </div>
          <button 
            className={styles.viewAllLink}
            onClick={() => {
              setShowRealtimeAnalytics(!showRealtimeAnalytics);
              showToast('info', showRealtimeAnalytics ? 'Switched to historical view' : 'Real-time API simulation enabled');
            }}
          >
            {showRealtimeAnalytics ? 'Real-time Active' : 'Enable Real-time'}
          </button>
        </div>
        <AnalyticsGraph />
      </div>

      <div className={styles.contentGrid}>
        <div className={`${styles.card} ${styles.activityCard}`}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>{t('dashboard.overview_page.recent_activity')}</h3>
            <Link href="/dashboard/tasks" className={styles.viewAllLink} prefetch={false}>{t('dashboard.overview_page.view_all_tasks')}</Link>
          </div>
          <div className={styles.activityList}>
            {tasksLoading ? (
              <div className={styles.mutedText}>Loading tasks...</div>
            ) : recentTasks.length === 0 ? (
              <div className={styles.mutedText}>No recent tasks assigned.</div>
            ) : (
              recentTasks.map((task) => (
                <div key={task.id} className={styles.activityItem}>
                  <div className={styles.activityCircle}></div>
                  <div className={styles.activityDetails}>
                    <p className={styles.activityText}>
                      <strong>{task.title?.rendered || 'Untitled Task'}</strong>
                      <br />
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        Status: {task.task_status || task.phase || 'Pending'} | By: {task.assigned_by_name || 'System'}
                      </span>
                    </p>
                    <span className={styles.activityTime}>
                      {new Date(task.date).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className={`${styles.card} ${styles.attendanceCard}`}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>{t('dashboard.overview_page.attendance_status')}</h3>
          </div>
          <div className={styles.attendanceContent}>
            {loading ? (
              <div className={styles.loading}>Checking...</div>
            ) : (
              <>
                <div className={styles.statusBadgeRow}>
                    {t('dashboard.overview_page.status')}: 
                    {isWeekendToday ? (
                      <span className={`${styles.mark} ${styles.blueMark}`}>
                        {t('dashboard.overview_page.week_off')}
                      </span>
                    ) : isHolidayToday.isHoliday ? (
                      <span className={`${styles.mark} ${styles.blueMark}`}>
                        {t('dashboard.overview_page.holiday')}: {isHolidayToday.name}
                      </span>
                    ) : isOnLeaveToday ? (
                      <span className={`${styles.mark} ${styles.blueMark}`}>
                        {t('dashboard.overview_page.on_leave')}
                      </span>
                    ) : hasClockedOut ? (
                        <span className={`${styles.mark} ${isFullDay ? styles.greenMark : styles.blueMark}`}>
                            {isFullDay ? t('dashboard.overview_page.complete_shift') : t('dashboard.overview_page.partial_shift')}
                        </span>
                    ) : (
                        <span className={`${styles.mark} ${isClockedIn ? styles.onlineMark : styles.offlineMark}`}>
                            {isClockedIn ? t('dashboard.overview_page.working') : t('dashboard.overview_page.absent')}
                        </span>
                    )}
                </div>

                {isClockedIn && !hasClockedOut && (
                  <div className={styles.progressSection}>
                    <div className={styles.progressHeader}>
                      <span>Shift Progress</span>
                      <span>{Math.min(100, Math.round((workHours / 8.5) * 100))}%</span>
                    </div>
                    <div className={styles.progressBar}>
                      <div 
                        className={styles.progressFill} 
                        style={{ width: `${Math.min(100, (workHours / 8.5) * 100)}%` }}
                      ></div>
                    </div>
                    <p className={styles.progressTarget}>Target: 8.5 hours for full shift</p>
                  </div>
                )}

                {(loginTime || logoutTime) && (
                  <div className={styles.attendanceDetails}>
                    {loginTime && (
                      <p className={styles.lastAction}>
                        Clocked in at: <strong>{loginTime}</strong>
                      </p>
                    )}
                    {logoutTime && (
                      <p className={styles.lastAction}>
                        Clocked out at: <strong>{logoutTime}</strong>
                      </p>
                    )}
                  </div>
                )}
                
                <div className={styles.actionGrid}>
                  {hasClockedOut ? (
                    <div className={styles.completedBadge}>
                      <LuCircleCheck size={20} /> You're done for today!
                    </div>
                  ) : isClockedIn ? (
                    <button className={styles.clockOutBtn} onClick={() => setShowConfirm('logout')}>
                      <LuLogOut size={20} />
                      <span>{t('dashboard.overview_page.clock_out')}</span>
                    </button>
                  ) : isOnLeaveToday || isHolidayToday.isHoliday || isWeekendToday ? (
                    <button className={styles.clockInBtn} style={{ opacity: 0.5, cursor: 'not-allowed', filter: 'grayscale(100%)' }} disabled>
                      <LuLogIn size={20} />
                      <span>{isWeekendToday ? t('dashboard.overview_page.week_off') : isHolidayToday.isHoliday ? t('dashboard.overview_page.holiday') : t('dashboard.overview_page.on_leave')}</span>
                    </button>
                  ) : (
                    <button className={styles.clockInBtn} onClick={() => setShowConfirm('login')}>
                      <LuLogIn size={20} />
                      <span>{t('dashboard.overview_page.clock_in')}</span>
                    </button>
                  )}
                </div>

                {(isHolidayToday.isHoliday || isWeekendToday || isOnLeaveToday) && (
                   <div style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', gap: '0.5rem', opacity: 0.8 }}>
                     <LuCalendar size={14} />
                     {isWeekendToday ? 'Today is a weekly off day.' : isHolidayToday.isHoliday ? `Today is a holiday: ${isHolidayToday.name}` : 'Today is an approved leave day for you.'}
                   </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Achievements Section */}
        {(achLoading || achievements.length > 0) && (
          <div className={`${styles.card} ${styles.achievementsCard}`}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>{t('dashboard.overview_page.my_achievements')}</h3>
              <LuAward size={20} color="var(--primary-orange)" />
            </div>
            <div className={styles.achievementList}>
              {achLoading ? (
                <div className={styles.loading}>Loading awards...</div>
              ) : (
                achievements.map((ach) => (
                  <div key={ach.id} className={styles.achievementItem}>
                    {ach.image ? (
                      <img src={ach.image} alt="" className={styles.achievementImage} />
                    ) : (
                      <div className={styles.achievementIcon}>
                        <LuAward size={20} />
                      </div>
                    )}
                    <div className={styles.achievementDetails}>
                      <div className={styles.achievementTitle}>{ach.title}</div>
                      <div className={styles.achievementMeta}>
                        <LuCalendar size={12} />
                        <span>{new Date(ach.date).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

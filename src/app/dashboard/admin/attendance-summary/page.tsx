'use client';

import React, { useState, useEffect } from 'react';
import { LuArrowLeft, LuDownload, LuCalendar, LuChevronDown, LuChevronUp, LuInfo } from 'react-icons/lu';
import { getAttendance, getUsers, getHolidays, getWeekends, getLeaves, WP_URL } from '@/lib/wordpress';
import Link from 'next/link';
import styles from './summary.module.css';
import { useToast } from '@/components/ui/Toast';

export default function AttendanceSummary() {
  const { showToast } = useToast();
  const [employees, setEmployees] = useState<any[]>([]);
  const [records, setRecords] = useState<any[]>([]);
  const [holidays, setHolidays] = useState<any[]>([]);
  const [weekends, setWeekends] = useState<number[]>([0, 6]);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterMonth, setFilterMonth] = useState(new Date().getMonth() + 1);
  const [filterYear, setFilterYear] = useState(new Date().getFullYear());
  const [expandedEmpId, setExpandedEmpId] = useState<number | null>(null);

  useEffect(() => {
    fetchData();
  }, [filterMonth, filterYear]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || undefined;
      const [empData, attendData, holidayData, weekendData, leaveData] = await Promise.all([
        getUsers(token),
        getAttendance(undefined, undefined, token),
        getHolidays(token),
        getWeekends(),
        getLeaves(token)
      ]);

      setEmployees(Array.isArray(empData) ? empData : []);
      setRecords(Array.isArray(attendData) ? attendData : []);
      setHolidays(Array.isArray(holidayData) ? holidayData : []);
      setWeekends(weekendData?.weekends || [0, 6]);
      setLeaves(Array.isArray(leaveData) ? leaveData : []);
    } catch (err) {
      console.error(err);
      showToast('error', 'Failed to fetch attendance data');
    } finally {
      setLoading(false);
    }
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

  const getDaysInMonth = (month: number, year: number) => {
    return new Date(year, month, 0).getDate();
  };

  const getSummary = (empId: number) => {
    const daysInMonth = getDaysInMonth(filterMonth, filterYear);
    let fullDays = 0;
    let halfDays = 0;
    let absents = 0;
    let totalHours = 0;

    const dailyData = [];

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${filterYear}-${String(filterMonth).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const dateObj = new Date(dateStr);
      const dayOfWeek = dateObj.getDay();

      const isHoliday = holidays.find(h => h.date === dateStr);
      const isWeekend = weekends.includes(dayOfWeek);
      const onLeave = leaves.find(l => {
        if (String(l.employee_id) !== String(empId) || l.status !== 'approved') return false;
        const start = new Date(l.start_date);
        const end = new Date(l.end_date);
        const current = new Date(dateStr);
        start.setHours(0,0,0,0);
        end.setHours(0,0,0,0);
        current.setHours(0,0,0,0);
        return current >= start && current <= end;
      });

      const record = records.find(r => 
        (String(r.author) === String(empId) || String(r.author_id) === String(empId)) && 
        (r.meta?.date === dateStr || (r.date && r.date.startsWith(dateStr)))
      );

      let status = 'Absent';
      let hours = 0;
      let note = '';

      if (isHoliday) {
        status = 'Full Day';
        note = `Holiday: ${isHoliday.title}`;
        fullDays++;
      } else if (isWeekend) {
        status = 'Full Day';
        note = 'Weekly Off';
        fullDays++;
      } else if (onLeave) {
        status = 'Full Day';
        note = `Approved Leave (${onLeave.leave_type})`;
        fullDays++;
      } else if (record) {
        const login = record.meta?.login_time || record.login_time;
        const logout = record.meta?.logout_time || record.logout_time;
        hours = calculateHours(login, logout);
        totalHours += hours;
        
        if (hours >= 8.5) {
          status = 'Full Day';
          fullDays++;
        } else if (hours > 0) {
          status = 'Half Day';
          halfDays++;
        } else {
          status = 'Absent';
          absents++;
        }
      } else {
        absents++;
      }

      dailyData.push({
        date: dateStr,
        status,
        hours,
        login: record?.meta?.login_time || record?.login_time || '--',
        logout: record?.meta?.logout_time || record?.logout_time || '--',
        note
      });
    }

    return { fullDays, halfDays, absents, totalHours, dailyData };
  };

  const handleExport = () => {
    showToast('success', 'Preparing export data...');
    // In a real app, generate CSV/Excel here
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.topRow}>
          <Link href="/dashboard/admin/overview" className={styles.backBtn} prefetch={false}>
            <LuArrowLeft size={20} />
            <span>Admin Overview</span>
          </Link>
          <div className={styles.filters}>
            <select value={filterYear} onChange={(e) => setFilterYear(parseInt(e.target.value))}>
              <option value="2025">2025</option>
              <option value="2026">2026</option>
            </select>
            <select value={filterMonth} onChange={(e) => setFilterMonth(parseInt(e.target.value))}>
              {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => (
                <option key={m} value={i + 1}>{m}</option>
              ))}
            </select>
            <button className={styles.exportBtn} onClick={handleExport}>
              <LuDownload size={18} />
              <span>Export Summary</span>
            </button>
          </div>
        </div>
        <h1 className={styles.title}>Attendance <span className="gradient-text">Summary</span></h1>
        <p className={styles.subtitle}>Consolidated report for {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][filterMonth-1]} {filterYear}</p>
      </header>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Full Days</th>
              <th>Half Days</th>
              <th>Absents</th>
              <th>Total Hours</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className={styles.centerText}>Calculation in progress...</td></tr>
            ) : employees.length === 0 ? (
              <tr><td colSpan={6} className={styles.centerText}>No employee data found.</td></tr>
            ) : employees.map(emp => {
              const summary = getSummary(emp.id);
              const isExpanded = expandedEmpId === emp.id;
              return (
                <React.Fragment key={emp.id}>
                  <tr className={`${styles.empRow} ${isExpanded ? styles.activeRow : ''}`} onClick={() => setExpandedEmpId(isExpanded ? null : emp.id)}>
                    <td>
                        <div className={styles.empInfo}>
                            <div className={styles.avatar}>{emp.name?.charAt(0) || 'E'}</div>
                            <div className={styles.empMeta}>
                                <span className={styles.empName}>{emp.name}</span>
                                <span className={styles.empId}>ID: VMS-{emp.id}</span>
                            </div>
                        </div>
                    </td>
                    <td>{summary.fullDays}</td>
                    <td>{summary.halfDays}</td>
                    <td>{summary.absents}</td>
                    <td>{summary.totalHours.toFixed(1)}h</td>
                    <td>
                        <div className={styles.expandIcon}>
                            {isExpanded ? <LuChevronUp size={20} /> : <LuChevronDown size={20} />}
                        </div>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr>
                      <td colSpan={6} className={styles.detailCell}>
                        <div className={styles.detailWrapper}>
                          <h4 className={styles.detailTitle}>Detailed Logs: {emp.name}</h4>
                          <table className={styles.detailTable}>
                            <thead>
                              <tr>
                                <th>Date</th>
                                <th>Login</th>
                                <th>Logout</th>
                                <th>Hours</th>
                                <th>Status</th>
                                <th>Notes</th>
                              </tr>
                            </thead>
                            <tbody>
                              {summary.dailyData.map(day => (
                                <tr key={day.date} className={day.status === 'Absent' ? styles.absentRow : ''}>
                                  <td>{day.date}</td>
                                  <td>{day.login}</td>
                                  <td>{day.logout}</td>
                                  <td>{day.hours > 0 ? `${day.hours.toFixed(1)}h` : '--'}</td>
                                  <td>
                                    <span className={`${styles.statusBadge} ${styles[day.status.replace(' ', '')]}`}>
                                      {day.status}
                                    </span>
                                  </td>
                                  <td className={styles.note}>{day.note}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      
      <div className={styles.legend}>
          <div className={styles.legendItem}><LuInfo size={16} /> <span>Weekly Offs, Holidays, and Approved Leaves are counted as <strong>Full Days</strong>.</span></div>
      </div>
    </div>
  );
}

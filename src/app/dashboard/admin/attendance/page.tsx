'use client';

import React, { useState, useEffect } from 'react';
import { LuUsers, LuClock, LuArrowLeft, LuDownload, LuPencil, LuSave, LuX, LuSearch, LuFilter } from 'react-icons/lu';
import { getAttendance, updateAttendance, WP_URL } from '@/lib/wordpress';
import Link from 'next/link';
import styles from './attendance.module.css';
import { useToast } from '@/components/ui/Toast';

export default function AttendanceSheet() {
  const { showToast } = useToast();
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValues, setEditValues] = useState({ login_time: '', logout_time: '' });
  const [filterMonth, setFilterMonth] = useState(new Date().getMonth() + 1);
  const [filterYear, setFilterYear] = useState(new Date().getFullYear());
  const [viewMode, setViewMode] = useState<'logs' | 'summary'>('logs');
  const [employees, setEmployees] = useState<any[]>([]);
  const [holidays, setHolidays] = useState<any[]>([]);

  useEffect(() => {
    fetchRecords();
  }, [filterMonth, filterYear]);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || undefined;
      // Get all employees, attendance records, and holidays
      const [attendData, empData, holidayData] = await Promise.all([
        getAttendance(undefined, undefined, token),
        fetch(`${WP_URL}/vmsoftsys/v1/employees`, {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }).then(res => res.json()),
        fetch(`${WP_URL}/vmsoftsys/v1/holidays`, {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }).then(res => res.json())
      ]);

      // Filter attendance records by date
      const filteredAttend = attendData.filter((item: any) => {
        const itemDate = new Date(item.meta?.date || item.date || item.date_gmt);
        return itemDate.getMonth() + 1 === filterMonth && itemDate.getFullYear() === filterYear;
      });

      const empList = Array.isArray(empData) ? empData : [];
      setEmployees(empList);
      setHolidays(Array.isArray(holidayData) ? holidayData : []);
      
      const enrichedRecords = filteredAttend.map((record: any) => {
        const emp = empList.find((e: any) => String(e.id) === String(record.author) || String(e.id) === String(record.author_id));
        return {
          ...record,
          author_name: emp?.name || emp?.display_name || record.author_name
        };
      });
      setRecords(enrichedRecords);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const calculateHours = (loginTime: string, logoutTime: string) => {
    if (!loginTime || !logoutTime) return 0;
    
    const toSeconds = (timeStr: string) => {
      // Extract time part if it's a full ISO string
      const timeOnly = timeStr.includes('T') ? timeStr.split('T')[1].split('.')[0] : timeStr;
      const parts = timeOnly.split(':').map(val => parseInt(val, 10));
      if (parts.length < 2 || isNaN(parts[0]) || isNaN(parts[1])) return null;
      return (parts[0] * 3600) + (parts[1] * 60) + (parts[2] || 0);
    };

    const startSecs = toSeconds(loginTime);
    const endSecs = toSeconds(logoutTime);
    
    if (startSecs === null || endSecs === null) return 0;

    let diffSecs = endSecs - startSecs;
    // Handle overnight shifts: if logout is before login, assume it's next day
    if (diffSecs < 0) diffSecs += 24 * 3600;
    
    return diffSecs / 3600;
  };

  const getShiftStatus = (record: any) => {
    const login = record.meta?.login_time || record.login_time;
    const logout = record.meta?.logout_time || record.logout_time;
    const date = record.meta?.date || record.date;
    
    const isHoliday = holidays.some(h => h.date === date);
    if (isHoliday) return { label: 'Holiday', class: styles.fullDayBadge };

    const d = new Date(date);
    if (d.getDay() === 0 || d.getDay() === 6) {
        return { label: 'Weekend', class: styles.workingBadge };
    }

    if (!login) return { label: 'Absent', class: styles.absentBadge };
    if (!logout) return { label: 'Working', class: styles.workingBadge };
    
    const hours = calculateHours(login, logout);
    if (hours >= 8.5) {
        return { label: `Full Day (${hours.toFixed(1)}h)`, class: styles.fullDayBadge };
    }
    return { label: `Short Shift (${hours.toFixed(1)}h)`, class: styles.shortShiftBadge };
  };

  const getWorkingDaysInMonth = (month: number, year: number) => {
    let days = 0;
    const date = new Date(year, month - 1, 1);
    while (date.getMonth() === month - 1) {
      const day = date.getDay();
      if (day !== 0 && day !== 6) days++; // Skip Sat (6) and Sun (0)
      date.setDate(date.getDate() + 1);
    }
    return days;
  };

  const getSummaryData = () => {
    const expectedDays = getWorkingDaysInMonth(filterMonth, filterYear);
    
    // Count weekdays in this month that are holidays
    const monthHolidays = holidays.filter(h => {
        const d = new Date(h.date);
        return d.getMonth() + 1 === filterMonth && d.getFullYear() === filterYear && d.getDay() !== 0 && d.getDay() !== 6;
    }).length;

    return employees.map(emp => {
      const empRecords = records.filter(r => String(r.author) === String(emp.id) || String(r.author_id) === String(emp.id));
      const actualPresent = empRecords.filter(r => (r.meta?.login_time || r.login_time)).length;
      
      // Paid Holidays: treat as present
      const daysPresent = actualPresent + monthHolidays;
      
      const totalHours = empRecords.reduce((sum, r) => {
        const login = r.meta?.login_time || r.login_time;
        const logout = r.meta?.logout_time || r.logout_time;
        return sum + calculateHours(login, logout);
      }, 0);
      
      // Credited hours for holidays (8.5h per holiday)
      const effectiveHours = totalHours + (monthHolidays * 8.5);
      
      // Performance calculation: base on weighted attendance and hours
      const attendanceRate = expectedDays > 0 ? Math.min(100, (daysPresent / expectedDays) * 100) : 0;
      const hoursRate = expectedDays > 0 ? Math.min(100, (effectiveHours / (expectedDays * 8.5)) * 100) : 0;
      const performance = Math.round((attendanceRate * 0.4) + (hoursRate * 0.6));

      return {
        ...emp,
        daysPresent,
        totalHours: effectiveHours,
        performance
      };
    });
  };

  const handleEdit = (record: any) => {
    setEditingId(record.id);
    setEditValues({
      login_time: record.meta?.login_time || '',
      logout_time: record.meta?.logout_time || ''
    });
  };

  const handleSaveEdit = async (id: number) => {
    try {
      const token = localStorage.getItem('token') || undefined;
      await updateAttendance(id, {
          meta: {
              login_time: editValues.login_time,
              logout_time: editValues.logout_time
          }
      }, token);
      showToast('success', 'Attendance updated successfully');
      setEditingId(null);
      fetchRecords();
    } catch (err) {
      showToast('error', 'Failed to update record');
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.topRow}>
          <Link href="/dashboard" className={styles.backBtn} prefetch={false}>
            <LuArrowLeft size={20} />
            <span>Dashboard Overview</span>
          </Link>
          <div className={styles.filters}>
            <div className={styles.viewToggle}>
              <button 
                className={viewMode === 'logs' ? styles.activeTab : ''} 
                onClick={() => setViewMode('logs')}
              >
                Log View
              </button>
              <button 
                className={viewMode === 'summary' ? styles.activeTab : ''} 
                onClick={() => setViewMode('summary')}
              >
                Performance Summary
              </button>
            </div>
            <select value={filterYear} onChange={(e) => setFilterYear(parseInt(e.target.value))}>
              <option value="2025">2025</option>
              <option value="2026">2026</option>
            </select>
            <select value={filterMonth} onChange={(e) => setFilterMonth(parseInt(e.target.value))}>
              {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => (
                <option key={m} value={i + 1}>{m}</option>
              ))}
            </select>
            <button className={styles.exportBtn} onClick={() => showToast('success', 'Exporting to Excel...')}>
              <LuDownload size={18} />
              <span>Export</span>
            </button>
          </div>
        </div>
        <h1 className={styles.title}>Personnel <span className="gradient-text">Attendance Sheet</span></h1>
      </header>

      <div className={styles.tableWrapper}>
        {viewMode === 'logs' ? (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Employee Info</th>
                <th>Date</th>
                <th>Login Time</th>
                <th>Logout Time</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '3rem' }}>Fetching records...</td></tr>
              ) : records.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '3rem' }}>No records found for this period.</td></tr>
              ) : records.map((record) => {
                  const status = getShiftStatus(record);
                  return (
                    <tr key={record.id}>
                      <td>
                        <div className={styles.employeeInfo}>
                          <div className={styles.avatar}>{record.author_name?.charAt(0) || 'U'}</div>
                          <div className={styles.employeeMeta}>
                            <span className={styles.empName}>{record.author_name || `User ID: ${record.author}`}</span>
                            <span className={styles.empId}>ID: VMS-{record.author}</span>
                          </div>
                        </div>
                      </td>
                      <td>{record.meta?.date || '--'}</td>
                      <td className={styles.time}>
                        {editingId === record.id ? (
                          <input type="time" value={editValues.login_time} onChange={(e) => setEditValues({ ...editValues, login_time: e.target.value })} className={styles.editInput} />
                        ) : (record.meta?.login_time || record.login_time || '--:--')}
                      </td>
                      <td className={styles.time}>
                        {editingId === record.id ? (
                          <input type="time" value={editValues.logout_time} onChange={(e) => setEditValues({ ...editValues, logout_time: e.target.value })} className={styles.editInput} />
                        ) : (record.meta?.logout_time || record.logout_time || '--:--')}
                      </td>
                      <td>
                        <span className={`${styles.statusBadge} ${status.class}`}>
                          {status.label}
                        </span>
                      </td>
                      <td>
                        {editingId === record.id ? (
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button className={styles.saveBtn} onClick={() => handleSaveEdit(record.id)}><LuSave size={16} /></button>
                            <button className={styles.cancelBtn} onClick={() => setEditingId(null)}><LuX size={16} /></button>
                          </div>
                        ) : (
                          <button className={styles.editBtnSimple} onClick={() => handleEdit(record)}><LuPencil size={16} /></button>
                        )}
                      </td>
                    </tr>
                  )
              })}
            </tbody>
          </table>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Employee Info</th>
                <th>Days Present</th>
                <th>Total Hours</th>
                <th>Avg. Hours/Day</th>
                <th>Performance Score</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                 <tr><td colSpan={5} style={{ textAlign: 'center', padding: '3rem' }}>Calculating summary...</td></tr>
              ) : getSummaryData().length === 0 ? (
                 <tr><td colSpan={5} style={{ textAlign: 'center', padding: '3rem' }}>No employee data available.</td></tr>
              ) : getSummaryData().sort((a,b) => b.performance - a.performance).map((emp) => (
                <tr key={emp.id}>
                  <td>
                    <div className={styles.employeeInfo}>
                      <div className={styles.avatar}>{emp.name?.charAt(0) || 'U'}</div>
                      <div className={styles.employeeMeta}>
                        <span className={styles.empName}>{emp.name}</span>
                        <span className={styles.empId}>{emp.role || 'Employee'}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className={styles.statCell} style={emp.daysPresent === 0 ? { color: '#ef4444' } : {}}>
                      <strong>{emp.daysPresent}</strong> days
                    </div>
                  </td>
                  <td>
                    <div className={styles.statCell}>
                      <strong>{emp.totalHours.toFixed(1)}</strong> hrs
                    </div>
                  </td>
                  <td>
                    <div className={styles.statCell}>
                      {(emp.totalHours / (emp.daysPresent || 1)).toFixed(1)}h
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div className={styles.perfBarWrapper}>
                        <div 
                          className={styles.perfBarFill} 
                          style={{ 
                            width: `${emp.performance}%`,
                            background: emp.performance > 80 ? '#10b981' : emp.performance > 50 ? '#3b82f6' : '#ef4444'
                          }} 
                        />
                      </div>
                      <span style={{ fontWeight: 800, minWidth: '35px' }}>{emp.performance}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

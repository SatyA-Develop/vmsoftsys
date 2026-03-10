'use client';
import { useState, useEffect } from 'react';
import { getUsers } from '@/lib/wordpress';
import { useRouter } from 'next/navigation';
import styles from './employees.module.css';
import { LuUsers, LuCalendar } from 'react-icons/lu';

export default function AllEmployees() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetchData();
  }, [date]);

  const fetchData = async () => {
    setLoading(true);
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    const token = user?.token || localStorage.getItem('token') || undefined;
    const data = await getUsers(token, date);
    setEmployees(data || []);
    setLoading(false);
  };

  return (
    <div className={styles.container}>
       <header className={styles.header}>
          <div style={{display:'flex', alignItems:'center', gap:'1rem'}}>
            <LuUsers size={32} color="#6366f1" />
            <h1 className={styles.title}>All Employees</h1>
          </div>
          <div className={styles.filters}>
            <LuCalendar size={20} color="#94a3b8" />
            <input 
              type="date" 
              value={date} 
              onChange={(e) => setDate(e.target.value)} 
              className={styles.dateInput}
            />
          </div>
       </header>

       <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Employee / ID</th>
                <th>Joining Date</th>
                <th>Clock In</th>
                <th>Clock Out</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} style={{textAlign:'center', padding:'4rem', color:'var(--text-muted)'}}>Loading employees...</td></tr>
              ) : employees.length === 0 ? (
                <tr><td colSpan={5} style={{textAlign:'center', padding:'4rem', color:'var(--text-muted)'}}>No employees found.</td></tr>
              ) : employees.map((emp) => (
                <tr key={emp.id} onClick={() => router.push(`/dashboard/employee/profile?id=${emp.id}`)} style={{cursor:'pointer', transition: 'background 0.2s'}}>
                  <td>
                    <div className={styles.userCell}>
                       <div className={styles.avatar}>{emp.name.charAt(0)}</div>
                       <div style={{display:'flex', flexDirection:'column'}}>
                         <span style={{fontWeight:'bold', color:'var(--text-primary)', fontSize:'1rem'}}>{emp.name}</span>
                         <span style={{fontSize:'0.85rem', color:'var(--text-muted)'}}>{emp.employee_id || `VMS-${emp.id}`}</span>
                       </div>
                    </div>
                  </td>
                  <td style={{color:'var(--text-secondary)'}}>{emp.joining_date}</td>
                  <td style={{color:'#10b981', fontWeight:'600'}}>{emp.clock_in}</td>
                  <td style={{color:'#ef4444', fontWeight:'600'}}>{emp.clock_out}</td>
                  <td>
                     <span className={styles.statusBadge} style={{
                        background: emp.clock_out !== '-' 
                            ? 'rgba(59, 130, 246, 0.2)' 
                            : emp.clock_in !== '-' 
                                ? 'rgba(16, 185, 129, 0.2)' 
                                : 'rgba(148, 163, 184, 0.2)',
                        color: emp.clock_out !== '-' 
                            ? '#3b82f6' 
                            : emp.clock_in !== '-' 
                                ? '#10b981' 
                                : '#94a3b8'
                     }}>
                        {emp.clock_out !== '-' 
                            ? 'Shift Completed' 
                            : emp.clock_in !== '-' 
                                ? 'Working' 
                                : 'Absent'}
                     </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
       </div>
    </div>
  );
}

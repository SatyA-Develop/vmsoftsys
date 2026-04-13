'use client';

import { useState, useEffect } from 'react';
import { getUsers, toggleExEmployee } from '@/lib/wordpress';
import { useRouter } from 'next/navigation';
import styles from './employees.module.css';
import { LuUsers, LuCalendar, LuUserMinus, LuUserCheck } from 'react-icons/lu';
import { useToast } from '@/components/ui/Toast';
import { customConfirm } from '@/components/ui/ConfirmDialog';
import PageLoader from '@/components/ui/PageLoader';

export default function AllEmployees() {
  const { showToast } = useToast();
  const [employees, setEmployees] = useState<any[]>([]);
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'present' | 'past'>('present');
  const router = useRouter();

  useEffect(() => {
    fetchData();
  }, [date]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || undefined;
      const data = await getUsers(token, date);
      setEmployees(data || []);
    } catch (err) {
      console.error(err);
      showToast('error', 'Failed to fetch employees');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleEx = async (e: React.MouseEvent, id: number, currentStatus: boolean, name: string) => {
    e.stopPropagation();
    const action = currentStatus ? 'restore' : 'mark as ex-employee';
    const confirmed = await customConfirm(`Are you sure you want to ${action} ${name}?`);

    if (confirmed) {
      try {
        const token = localStorage.getItem('token') || undefined;
        await toggleExEmployee(id, !currentStatus, token);
        showToast('success', `${name} status updated`);
        fetchData();
      } catch (err: any) {
        showToast('error', err.message);
      }
    }
  };

  const filteredEmployees = employees.filter(emp => {
    if (activeTab === 'past') return emp.is_ex_employee;
    return !emp.is_ex_employee;
  });

  if (loading && employees.length === 0) return <PageLoader isLoading={true} />;

  return (
    <div className={styles.container}>
       <header className={styles.header}>
          <div style={{display:'flex', alignItems:'center', gap:'1rem'}}>
            <LuUsers size={32} color="#1478B4" />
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

       <div className={styles.tabContainer}>
         <button 
           className={`${styles.tab} ${activeTab === 'present' ? styles.activeTab : ''}`}
           onClick={() => setActiveTab('present')}
         >
           Present Employees <span className={styles.badge}>{employees.filter(e => !e.is_ex_employee).length}</span>
         </button>
         <button 
           className={`${styles.tab} ${activeTab === 'past' ? styles.activeTab : ''}`}
           onClick={() => setActiveTab('past')}
         >
           Past Employees <span className={styles.badge}>{employees.filter(e => e.is_ex_employee).length}</span>
         </button>
       </div>

       <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Employee / ID</th>
                <th>Joining Date</th>
                {activeTab === 'present' && (
                  <>
                    <th>Clock In</th>
                    <th>Clock Out</th>
                  </>
                )}
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading && filteredEmployees.length === 0 ? (
                <tr><td colSpan={6} style={{textAlign:'center', padding:'4rem', color:'var(--text-muted)'}}>Loading employees...</td></tr>
              ) : filteredEmployees.length === 0 ? (
                <tr><td colSpan={6} style={{textAlign:'center', padding:'4rem', color:'var(--text-muted)'}}>No {activeTab} employees found.</td></tr>
              ) : filteredEmployees.map((emp) => (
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
                  {activeTab === 'present' && (
                    <>
                      <td style={{color:'#10b981', fontWeight:'600'}}>{emp.clock_in}</td>
                      <td style={{color:'#ef4444', fontWeight:'600'}}>{emp.clock_out}</td>
                    </>
                  )}
                  <td>
                     <span className={styles.statusBadge} style={{
                        background: emp.is_ex_employee 
                          ? 'rgba(239, 68, 68, 0.1)'
                          : emp.clock_out !== '-' 
                             ? 'rgba(59, 130, 246, 0.2)' 
                             : emp.clock_in !== '-' 
                                 ? 'rgba(16, 185, 129, 0.2)' 
                                 : 'rgba(148, 163, 184, 0.2)',
                        color: emp.is_ex_employee 
                          ? '#ef4444'
                          : emp.clock_out !== '-' 
                             ? '#3b82f6' 
                             : emp.clock_in !== '-' 
                                 ? '#10b981' 
                                 : '#94a3b8'
                     }}>
                        {emp.is_ex_employee 
                          ? 'Ex-Employee'
                          : emp.clock_out !== '-' 
                             ? 'Shift Completed' 
                             : emp.clock_in !== '-' 
                                 ? 'Working' 
                                 : 'Absent'}
                     </span>
                  </td>
                  <td>
                    <button 
                      className={styles.actionBtn}
                      onClick={(e) => handleToggleEx(e, emp.id, emp.is_ex_employee, emp.name)}
                      title={emp.is_ex_employee ? "Restore to Active" : "Mark as Ex-Employee"}
                    >
                      {emp.is_ex_employee ? <LuUserCheck size={18} /> : <LuUserMinus size={18} />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
       </div>
    </div>
  );
}

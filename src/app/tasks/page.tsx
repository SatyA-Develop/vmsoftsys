'use client';

import { useState, useEffect } from 'react';
import { 
  LuPlus, LuCalendar, LuUser, LuClock, LuCircleCheck, 
  LuCircleAlert, LuChevronRight, LuMessageSquare, LuSend 
} from 'react-icons/lu';
import { WP_URL } from '@/lib/wordpress';
import { useToast } from '@/components/ui/Toast';
import SEO from '@/components/SEO';
import styles from './page.module.css';

interface Employee {
  id: number;
  name: string;
}

interface Task {
  id: number;
  title: string;
  description: string;
  assigned_to: number;
  status: string;
  phase: string;
}

export default function TasksPage() {
  const { showToast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assigned_to: '',
  });

  const fetchTasks = async () => {
    try {
      const res = await fetch(`${WP_URL}/wp/v2/task`);
      const data = await res.json();
      setTasks(data);
    } catch (err) {
      console.error('Failed to fetch tasks', err);
    }
  };

  const fetchEmployees = async () => {
    try {
      const res = await fetch(`${WP_URL}/vmsoftsys/v1/employees`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      setEmployees(data);
    } catch (err) {
      console.error('Failed to fetch employees', err);
    }
  };

  useEffect(() => {
    fetchTasks();
    fetchEmployees();
  }, []);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`${WP_URL}/vmsoftsys/v1/tasks/create`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}` 
        },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error('Creation failed');
      
      setFormData({ title: '', description: '', assigned_to: '' });
      setShowAddForm(false);
      fetchTasks();
    } catch (err) {
      showToast('error', 'Error creating task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO title="Task Management - VM Softsys" />
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h1>Team <span className="gradient-text">tasks</span></h1>
            <p>Assign and track project milestones</p>
          </div>
          <button className="btn-brand" onClick={() => setShowAddForm(true)}>
            <LuPlus size={20} />
            Create New Task
          </button>
        </div>

        {showAddForm && (
          <div className={styles.modalOverlay}>
            <div className={styles.modal}>
              <h2>Assign New Task</h2>
              <form onSubmit={handleCreateTask} className={styles.taskForm}>
                <div className={styles.inputGroup}>
                  <label>Task Title</label>
                  <input 
                    type="text" 
                    value={formData.title} 
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    placeholder="e.g. Implement Login API"
                    required 
                  />
                </div>
                <div className={styles.inputGroup}>
                  <label>Assign To</label>
                  <select 
                    value={formData.assigned_to} 
                    onChange={(e) => setFormData({...formData, assigned_to: e.target.value})}
                    required
                  >
                    <option value="">Select Employee</option>
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.name}</option>
                    ))}
                  </select>
                </div>
                <div className={styles.inputGroup}>
                  <label>Description</label>
                  <textarea 
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="Provide details about the task..."
                    rows={4}
                  />
                </div>
                <div className={styles.modalButtons}>
                  <button type="button" onClick={() => setShowAddForm(false)} className="btn-outline">Cancel</button>
                  <button type="submit" className="btn-brand" disabled={loading}>
                    {loading ? 'Creating...' : 'Send Task'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className={styles.taskGrid}>
          {tasks.map(task => (
            <div key={task.id} className={styles.taskCard}>
              <div className={styles.taskHeader}>
                <span className={styles.statusBadge}>{task.status || 'Pending'}</span>
                <span className={styles.phaseBadge}>{task.phase}</span>
              </div>
              <h3>{task.title}</h3>
              <p className={styles.taskDesc}>{task.description?.replace(/<[^>]*>?/gm, '')}</p>
              
              <div className={styles.taskFooter}>
                <div className={styles.assignee}>
                  <LuUser size={16} />
                  <span>Assigned #ID: {task.assigned_to}</span>
                </div>
                <button className={styles.viewMore}>
                  Details <LuChevronRight size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

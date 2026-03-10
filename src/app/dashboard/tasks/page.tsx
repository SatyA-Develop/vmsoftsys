'use client';

import React, { useState, useEffect } from 'react';
import { LuPlus, LuSearch, LuFilter, LuMessageSquare, LuEllipsisVertical, LuLayoutGrid, LuList, LuTrash2, LuCircleCheck, LuClock, LuArrowRight, LuCalendar } from 'react-icons/lu';
import { manageTask, WP_URL, getUsers } from '@/lib/wordpress';
import { useToast } from '@/components/ui/Toast';
import Link from 'next/link';
import PageLoader from '@/components/ui/PageLoader';
import { decodeHTML } from '@/lib/dom-utils';
import styles from './tasks.module.css';

export default function EmployeeTasks() {
  const { showToast } = useToast();
  const [tasks, setTasks] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [selectedAssignees, setSelectedAssignees] = useState<string[]>([]);
  const [deadline, setDeadline] = useState('');

  const fetchTasks = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${WP_URL}/vmsoftsys/v1/user-tasks`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const data = await res.json();
      if (Array.isArray(data)) {
        setTasks(data);
      }
    } catch (err) {
      console.error('Error fetching tasks:', err);
    } finally {
      // Simulate a bit of loading for the "Beautiful" effect
      setTimeout(() => setIsLoading(false), 800);
    }
  };

  const fetchEmployees = async () => {
    try {
      const token = localStorage.getItem('token') || undefined;
      const data = await getUsers(token);
      setEmployees(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchTasks();
    fetchEmployees();
  }, []);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedAssignees.length === 0) {
      showToast('error', 'Please select at least one employee');
      return;
    }

    try {
      const token = localStorage.getItem('token') || undefined;
      const assigneeIds = selectedAssignees.map(id => parseInt(id));
      
      await manageTask('create', {
        title: newTaskTitle,
        status: 'publish',
        task_status: 'Pending',
        phase: 'Requirement Analysis',
        assigned_to: assigneeIds,
        task_deadline: deadline,
        type: 'task'
      }, token);
      
      setNewTaskTitle('');
      setSelectedAssignees([]);
      setDeadline('');
      setIsModalOpen(false);
      fetchTasks();
      showToast('success', 'Task assigned successfully!');
    } catch (err) {
      showToast('error', 'Error adding task');
    }
  };

  const handleAssigneeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (!selectedAssignees.includes(value)) {
        setSelectedAssignees([...selectedAssignees, value]);
    }
  };

  const removeAssignee = (idToRemove: string) => {
      setSelectedAssignees(selectedAssignees.filter(id => id !== idToRemove));
  };

  const getAssignedNames = (task: any) => {
    // Use server-resolved names if available
    const names = task.assigned_to_names || [];
    if (Array.isArray(names) && names.length > 0) {
      if (names.length <= 2) return names.join(', ');
      return `${names[0]}, ${names[1]} +${names.length - 2}`;
    }

    // Fallback: client-side matching
    const ids = task.assigned_to || []; 
    const idArray = (Array.isArray(ids) ? ids : [ids]).map(String);
    const matched = employees
        .filter(emp => idArray.includes(String(emp.id)))
        .map(emp => emp.name);
        
    if (matched.length === 0) return 'Unassigned';
    if (matched.length <= 2) return matched.join(', ');
    return `${matched[0]}, ${matched[1]} +${matched.length - 2}`;
  };

  const isOverdue = (taskDateStr: string) => {
      if(!taskDateStr) return false;
      const deadlineDate = new Date(taskDateStr);
      const today = new Date();
      today.setHours(0,0,0,0);
      deadlineDate.setHours(0,0,0,0);
      return today > deadlineDate;
  };

  return (
    <div className={styles.container}>
      <PageLoader isLoading={isLoading} />
      
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Team <span className="gradient-text">Task Board</span></h1>
          <p className={styles.subtitle}>Collaborate and assign tasks to anyone in the team.</p>
        </div>
        <button className={styles.addBtn} onClick={() => setIsModalOpen(true)}>
          <LuPlus size={20} />
          <span>New Task</span>
        </button>
      </header>

      {!isLoading && (
        <div className={styles.taskGrid}>
          {tasks.map((task) => {
            const overdue = isOverdue(task.task_deadline) && task.phase !== 'Completed';
            return (
                <Link 
                key={task.id} 
                href={`/dashboard/tasks/details?id=${task.id}&type=${task.post_type}`}
                className={`${styles.taskCard} glass`}
                style={overdue ? { borderColor: '#ef4444', boxShadow: '0 4px 12px rgba(239, 68, 68, 0.2)' } : {}}
                prefetch={false}
                >
                <div className={styles.taskCardHeader}>
                    <span className={styles.statusBadgeSmall}>{task.phase || 'Requirement Analysis'}</span>
                    <div style={{display:'flex', flexDirection:'column', alignItems:'flex-end', fontSize:'0.7rem', color:'var(--text-muted)'}}>
                        <span>Created: {new Date(task.date).toLocaleDateString()}</span>
                        <span className={styles.date} style={{marginTop:'2px'}}>
                            {overdue && <span style={{color: '#ef4444', fontWeight: 'bold', marginRight: '5px'}}>!</span>}
                            <LuCalendar size={12} style={{marginRight:'4px'}}/> 
                            {task.task_deadline ? new Date(task.task_deadline).toLocaleDateString() : 'No Deadline'}
                        </span>
                    </div>
                </div>
                
                <h3 className={styles.taskCardTitle}>{decodeHTML(task.title.rendered)}</h3>
                
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                    <p style={{marginBottom: '0.2rem'}}><strong>From:</strong> {task.assigned_by_name || 'System'}</p>
                    <p><strong>To:</strong> {getAssignedNames(task)}</p>
                </div>

                <div className={styles.taskCardFooter}>
                    <span className={styles.viewLink}>View Details <LuArrowRight size={16} /></span>
                    <div className={styles.commentCount}>
                    <LuMessageSquare size={14} />
                    <span>{task.progress_comments?.length || 0}</span>
                    </div>
                </div>
                </Link>
            );
          })}
          {tasks.length === 0 && (
            <div className={styles.emptyState}>
              <p>No tasks found. Create one to get started!</p>
            </div>
          )}
        </div>
      )}

      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={`${styles.modal} glass`}>
            <h2>Assign New Task</h2>
            <form className={styles.modalForm} onSubmit={handleAddTask}>
              <input 
                type="text" 
                placeholder="Task Title" 
                className={styles.input} 
                required 
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
              />
              
              <div className={styles.inputGroup}>
                <label className={styles.inputLabel}>Deadline</label>
                <input 
                    type="date" 
                    className={styles.input} 
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                />
              </div>

              <div className={styles.inputGroup}>
                 <label className={styles.inputLabel}>Assign To (Select Multiple)</label>
                 <select 
                    className={styles.input} 
                    onChange={handleAssigneeChange}
                    value=""
                  >
                    <option value="" disabled>Select Employee...</option>
                    {employees.filter(e => !selectedAssignees.includes(String(e.id))).map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.name}</option>
                    ))}
                  </select>
                  
                  {/* Selected Chips */}
                  <div style={{display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.5rem'}}>
                      {selectedAssignees.map(id => {
                          const emp = employees.find(e => String(e.id) === id);
                          return (
                              <div key={id} className={styles.assigneeChip}>
                                  {emp?.name}
                                  <button type="button" className={styles.removeChip} onClick={() => removeAssignee(id)}>×</button>
                              </div>
                          );
                      })}
                  </div>
              </div>

              <div className={styles.modalActions}>
                <button type="button" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className={styles.createBtn}>Assign Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

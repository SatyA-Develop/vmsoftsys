'use client';

import React, { useState, useEffect } from 'react';
import { LuPlus, LuSearch, LuFilter, LuMessageSquare, LuEllipsisVertical, LuLayoutGrid, LuList, LuTrash2 } from 'react-icons/lu';
import Link from 'next/link';
import { manageTask, WP_URL, getUsers } from '@/lib/wordpress';
import { useToast } from '@/components/ui/Toast';
import styles from './tasks.module.css';
import { customConfirm } from '@/components/ui/ConfirmDialog';

const PHASES = [
  'Requirement Analysis',
  'Design & Development',
  'Testing',
  'Client Review',
  'Completed'
];

interface Task {
  id: number;
  title: { rendered: string };
  phase?: string;
  author_name?: string;
}

export default function AdminTasks() {
  const { showToast } = useToast();
  const [tasks, setTasks] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [selectedAssignees, setSelectedAssignees] = useState<string[]>([]);
  const [deadline, setDeadline] = useState('');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const triggerRefresh = () => setRefreshTrigger(prev => prev + 1);

  const fetchTasks = async () => {
    try {
      const token = localStorage.getItem('token');
      // Fetch embedded to ensure we have all data
      const res = await fetch(`${WP_URL}/vmsoftsys/v1/user-tasks`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const data = await res.json();
      setTasks(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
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
  }, [refreshTrigger]);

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
        description: newTaskDescription,
        status: 'publish',
        task_status: 'Pending',
        phase: 'Requirement Analysis',
        assigned_to: assigneeIds,
        task_deadline: deadline,
        type: 'task'
      }, token);
      
      setNewTaskTitle('');
      setNewTaskDescription('');
      setSelectedAssignees([]);
      setDeadline('');
      setIsModalOpen(false);
      triggerRefresh();
      showToast('success', 'Task assigned successfully!');
    } catch (err) {
      showToast('error', 'Error adding task');
    }
  };

  const handleDeleteTask = async (task: any) =>{
    // Check permission - only creator or admin can delete
    const currentUser = localStorage.getItem('user');
    if (currentUser) {
      const user = JSON.parse(currentUser);
      const isAdmin = user.role === 'administrator' || user.role === 'hr_management';
      const isCreator = task.author === user.id || task.author === String(user.id);

      
      if (!isAdmin && !isCreator) {
        showToast('error', 'You do not have permission to delete this task');
        return;
      }
    }
    
    if (!(await customConfirm('Are you sure you want to delete this task?'))) return;
    try {
      const token = localStorage.getItem('token') || undefined;
      await manageTask('delete', { id: task.id, post_type: task.post_type }, token);
      triggerRefresh();
      showToast('success', 'Task deleted.');
    } catch (err) {
      showToast('error', 'Error deleting task');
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
      <header className={styles.header}>
        <div className={styles.titleArea}>
          <h1 className={styles.title}>Project <span className="gradient-text">Assignments</span></h1>
          <p className={styles.subtitle}>Assign and track project progress across 5 phases.</p>
        </div>
        <button className={styles.addBtn} onClick={() => setIsModalOpen(true)}>
          <LuPlus size={20} />
          <span>New Task</span>
        </button>
      </header>

      <div className={styles.kanbanBoard}>
        {PHASES.map((phase) => (
          <div key={phase} className={styles.phaseColumn}>
            <div className={styles.columnHeader}>
              <h3>{phase}</h3>
              <span className={styles.count}>
                {tasks.filter(t => (t.phase || 'Requirement Analysis') === phase).length}
              </span>
            </div>
            
            <div className={styles.taskList}>
              {tasks.filter(t => (t.phase || 'Requirement Analysis') === phase).map((task) => {
                 const overdue = isOverdue(task.task_deadline) && task.phase !== 'Completed';
                 return (
                    <div 
                        key={task.id} 
                        className={`${styles.taskCard} glass`}
                        style={overdue ? { borderColor: '#ef4444', boxShadow: '0 4px 12px rgba(239, 68, 68, 0.2)' } : {}}
                    >
                    <Link href={`/dashboard/tasks/details?id=${task.id}&type=${task.post_type}`} prefetch={false}>
                        <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem'}}>
                            {overdue && <span style={{color: '#ef4444', fontSize: '0.7rem', fontWeight: 'bold'}}>OVERDUE</span>}
                            {task.task_deadline && <span style={{fontSize: '0.7rem', color: 'var(--text-muted)'}}>{new Date(task.task_deadline).toLocaleDateString()}</span>}
                        </div>
                        <h4 className={styles.taskTitle}>{task.title.rendered}</h4>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                           <p>By: {task.assigned_by_name || 'System'}</p>
                           <p>To: {getAssignedNames(task)}</p>
                        </div>
                    </Link>
                    <div className={styles.taskFooter}>
                        <button className={styles.deleteBtn} onClick={() => handleDeleteTask(task)}>
                        <LuTrash2 size={16} />
                        </button>
                    </div>
                    </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={`${styles.modal} glass`}>
            <h2 className='text-white'>Assign New Task</h2>
            <form className={styles.modalForm} onSubmit={handleAddTask}>
              <input 
                type="text" 
                placeholder="Task Title" 
                className={styles.input} 
                required 
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
              />
              
              <textarea 
                placeholder="Task Description (Optional)" 
                className={styles.input} 
                style={{ minHeight: '80px', resize: 'vertical' }}
                value={newTaskDescription}
                onChange={(e) => setNewTaskDescription(e.target.value)}
              />

              <div style={{display: 'flex', flexDirection: 'column', gap: '0.5rem'}}>
                <label style={{color: 'var(--text-secondary)', fontSize: '0.9rem'}}>Deadline</label>
                <input 
                    type="date" 
                    className={styles.input} 
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                />
              </div>

              <div style={{display: 'flex', flexDirection: 'column', gap: '0.5rem'}}>
                 <label style={{color: 'var(--text-secondary)', fontSize: '0.9rem'}}>Assign To (Select Multiple)</label>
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
                  
                  <div style={{display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem'}}>
                      {selectedAssignees.map(id => {
                          const emp = employees.find(e => String(e.id) === id);
                          return (
                              <div key={id} style={{
                                  background: 'rgba(99, 102, 241, 0.2)', 
                                  padding: '0.3rem 0.6rem', 
                                  borderRadius: '50px',
                                  fontSize: '0.85rem',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '0.5rem',
                                  border: '1px solid rgba(99, 102, 241, 0.4)'
                              }}>
                                  {emp?.name}
                                  <button type="button" onClick={() => removeAssignee(id)} style={{background: 'none', border:'none', color:'white', cursor:'pointer'}}>×</button>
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

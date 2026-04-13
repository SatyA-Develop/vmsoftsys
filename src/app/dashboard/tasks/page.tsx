'use client';

import React, { useState, useEffect } from 'react';
import { LuPlus, LuSearch, LuFilter, LuMessageSquare, LuEllipsisVertical, LuLayoutGrid, LuList, LuTrash2, LuCircleCheck, LuClock, LuArrowRight, LuCalendar } from 'react-icons/lu';
import { manageTask, WP_URL, getUsers } from '@/lib/wordpress';
import { useToast } from '@/components/ui/Toast';
import { customConfirm } from '@/components/ui/ConfirmDialog';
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
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [selectedAssignees, setSelectedAssignees] = useState<string[]>([]);
  const [deadline, setDeadline] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [phaseFilter, setPhaseFilter] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const PHASES = ['All', 'Requirement Analysis', 'Design & Development', 'Testing', 'Client Review', 'Completed'];

  const fetchTasks = async () => {
    setIsLoading(true);
    try {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        const userObj = JSON.parse(userStr);
        setIsAdmin(userObj.role === 'administrator' || userObj.role === 'hr_management');
      }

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

  const handleDeleteTask = async (e: React.MouseEvent, taskId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!(await customConfirm('Are you sure you want to delete this task?'))) return;
    try {
      const token = localStorage.getItem('token') || undefined;
      await manageTask('delete', { id: taskId }, token);
      setTasks(prev => prev.filter(t => t.id !== taskId));
      showToast('success', 'Task deleted successfully.');
    } catch (err) {
      showToast('error', 'Error deleting task.');
    }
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

  const filteredTasks = tasks.filter(task => {
    const title = decodeHTML(task.title?.rendered || '').toLowerCase();
    const phase = task.phase || 'Requirement Analysis';
    const deadline = task.task_deadline || task.date || '';
    if (searchQuery && !title.includes(searchQuery.toLowerCase())) return false;
    if (phaseFilter !== 'All' && phase !== phaseFilter) return false;
    if (dateFrom && deadline && deadline < dateFrom) return false;
    if (dateTo && deadline && deadline > dateTo) return false;
    if (overdueOnly && !isOverdue(task.task_deadline)) return false;
    return true;
  });

  const activeFilterCount = [searchQuery, phaseFilter !== 'All' ? phaseFilter : '', dateFrom, dateTo, overdueOnly ? 'o' : ''].filter(Boolean).length;

  return (
    <div className={styles.container}>
      <PageLoader isLoading={isLoading} />
      
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Team <span className="gradient-text">Task Board</span></h1>
          <p className={styles.subtitle}>Collaborate and assign tasks to anyone in the team.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <button
            className={styles.addBtn}
            style={{ background: activeFilterCount > 0 ? 'rgba(99,102,241,0.2)' : undefined, border: activeFilterCount > 0 ? '1px solid rgba(99,102,241,0.5)' : undefined }}
            onClick={() => setShowFilters(p => !p)}
          >
            <LuFilter size={18} />
            <span>Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
          </button>
          <button className={styles.addBtn} onClick={() => setIsModalOpen(true)}>
            <LuPlus size={20} />
            <span>New Task</span>
          </button>
        </div>
      </header>

      {showFilters && (
        <div className={`${styles.filterBar} glass`} style={{ marginBottom: '1.5rem', padding: '1rem 1.25rem', borderRadius: '12px', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'flex-end' }}>
          {/* Search */}
          <div style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Search</label>
            <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.06)', borderRadius: '8px', padding: '0 10px', gap: '6px' }}>
              <LuSearch size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ background: 'none', border: 'none', outline: 'none', color: 'var(--text-primary)', padding: '8px 0', width: '100%', fontSize: '0.9rem' }}
              />
            </div>
          </div>

          {/* Phase filter */}
          <div style={{ flex: '1 1 180px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Phase</label>
            <select
              value={phaseFilter}
              onChange={e => setPhaseFilter(e.target.value)}
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'var(--text-primary)', padding: '8px 10px', fontSize: '0.9rem' }}
            >
              {PHASES.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>

          {/* Date From */}
          <div style={{ flex: '1 1 150px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Deadline From</label>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'var(--text-primary)', padding: '8px 10px', fontSize: '0.9rem' }}
            />
          </div>

          {/* Date To */}
          <div style={{ flex: '1 1 150px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Deadline To</label>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'var(--text-primary)', padding: '8px 10px', fontSize: '0.9rem' }}
            />
          </div>

          {/* Overdue toggle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingBottom: '2px' }}>
            <input type="checkbox" id="overdueOnly" checked={overdueOnly} onChange={e => setOverdueOnly(e.target.checked)}
              style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#ef4444' }}
            />
            <label htmlFor="overdueOnly" style={{ fontSize: '0.87rem', color: '#ef4444', cursor: 'pointer', userSelect: 'none' }}>Overdue only</label>
          </div>

          {/* Clear Filters */}
          {activeFilterCount > 0 && (
            <button onClick={() => { setSearchQuery(''); setPhaseFilter('All'); setDateFrom(''); setDateTo(''); setOverdueOnly(false); }}
              style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', color: '#ef4444', padding: '8px 14px', cursor: 'pointer', fontSize: '0.85rem', alignSelf: 'flex-end' }}
            >
              Clear All
            </button>
          )}
        </div>
      )}

      {!isLoading && (
        <div className={styles.taskGrid}>
          {filteredTasks.map((task) => {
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
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                      {isAdmin && (
                        <button 
                          onClick={(e) => handleDeleteTask(e, task.id)}
                          style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', zIndex: 10 }}
                          title="Delete Task"
                        >
                          <LuTrash2 size={16} />
                        </button>
                      )}
                      <div className={styles.commentCount}>
                        <LuMessageSquare size={14} />
                        <span>{task.progress_comments?.length || 0}</span>
                      </div>
                    </div>
                </div>
                </Link>
            );
          })}
          {filteredTasks.length === 0 && (
            <div className={styles.emptyState}>
              <p>{tasks.length === 0 ? 'No tasks found. Create one to get started!' : 'No tasks match your filters.'}</p>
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
              
              <textarea 
                placeholder="Task Description (Optional)" 
                className={styles.input} 
                style={{ minHeight: '80px', resize: 'vertical' }}
                value={newTaskDescription}
                onChange={(e) => setNewTaskDescription(e.target.value)}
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

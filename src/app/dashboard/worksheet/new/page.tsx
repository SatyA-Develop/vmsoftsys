'use client';

import React, { useState, useEffect } from 'react';
import { LuPlus, LuClock, LuSave, LuTrash2, LuChevronLeft, LuCircleCheck } from 'react-icons/lu';
import { manageWorksheet } from '@/lib/wordpress';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from '../worksheet.module.css';

interface Entry {
  id: number;
  time: string;
  task: string;
  status: string;
}

import { useToast } from '@/components/ui/Toast';

export default function NewWorksheetPage() {
  const { showToast } = useToast();
  const router = useRouter();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [newTask, setNewTask] = useState('');
  const [newTime, setNewTime] = useState('');
  const [workDate, setWorkDate] = useState(new Date().toISOString().split('T')[0]);
  const [totalHours, setTotalHours] = useState('8');
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');

  // Load draft from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('draft_worksheet_entries');
    if (saved) {
      try { setEntries(JSON.parse(saved)); } catch (e) { /* ignore */ }
    }
  }, []);

  // Auto-save draft to localStorage
  useEffect(() => {
    if (entries.length > 0) {
      localStorage.setItem('draft_worksheet_entries', JSON.stringify(entries));
    } else {
      localStorage.removeItem('draft_worksheet_entries');
    }
  }, [entries]);

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim() || !newTime.trim()) return;
    setEntries(prev => [...prev, {
      id: Date.now(),
      time: newTime.trim(),
      task: newTask.trim(),
      status: 'Completed',
    }]);
    setNewTask('');
    setNewTime('');
  };

  const updateEntryStatus = (id: number, status: string) => {
    setEntries(prev => prev.map(e => e.id === id ? { ...e, status } : e));
  };

  const handleSave = async () => {
    if (entries.length === 0) {
      showToast('error', 'Please add at least one entry before submitting.');
      return;
    }

    setIsSaving(true);
    setSaveStatus('saving');

    try {
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      const token = localStorage.getItem('token') || undefined;

      const payload = {
        title: `Worksheet - ${user?.name || 'User'} - ${workDate}`,
        date: workDate,
        total_hours: `${totalHours}h`,
        worksheet_entries: entries.map(({ time, task, status }) => ({ time, task, status })),
      };

      console.log('[NewWorksheet] Submitting payload:', payload);
      const result = await manageWorksheet('create', payload, token);
      console.log('[NewWorksheet] Result:', result);

      if (result?.success) {
        setSaveStatus('success');
        showToast('success', 'Worksheet submitted successfully');
        localStorage.removeItem('draft_worksheet_entries');
        setTimeout(() => router.push('/dashboard/worksheet'), 1200);
      } else {
        throw new Error(result?.message || 'Unexpected response');
      }
    } catch (err: any) {
      console.error('[NewWorksheet] Error:', err);
      setSaveStatus('error');
      showToast('error', `Failed to save: ${err.message || 'Unknown error'}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <Link href="/dashboard/worksheet" className={styles.backLink} prefetch={false}>
            <LuChevronLeft size={18} /> Back to History
          </Link>
          <h2 className={styles.title}>New Daily <span className="gradient-text">Worksheet</span></h2>
        </div>
        <button
          className={`${styles.saveBtn} ${saveStatus === 'success' ? styles.saveBtnSuccess : ''}`}
          onClick={handleSave}
          disabled={isSaving}
        >
          {saveStatus === 'success' ? (
            <><LuCircleCheck size={18} /> Saved!</>
          ) : isSaving ? (
            <><div className={styles.btnSpinner}></div> Saving...</>
          ) : (
            <><LuSave size={18} /> Submit Worksheet</>
          )}
        </button>
      </header>

      {/* Worksheet Meta */}
      <div className={`${styles.entryForm} glass`} style={{ marginBottom: 0 }}>
        <h3 style={{ marginBottom: '1rem', fontSize: '0.95rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Worksheet Details</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>Work Date</label>
            <input
              type="date"
              value={workDate}
              onChange={e => setWorkDate(e.target.value)}
              className={styles.input}
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>Total Hours Worked</label>
            <input
              type="number"
              min="1"
              max="24"
              value={totalHours}
              onChange={e => setTotalHours(e.target.value)}
              className={styles.input}
              style={{ width: '100%' }}
            />
          </div>
        </div>
      </div>

      {/* Add Entry Form */}
      <div className={`${styles.entryForm} glass`}>
        <h3>Add Work Entry</h3>
        <form onSubmit={handleAddEntry} className={styles.form}>
          <input
            type="text"
            placeholder="Time (e.g. 09:00 AM – 11:00 AM)"
            value={newTime}
            onChange={e => setNewTime(e.target.value)}
            className={styles.input}
          />
          <input
            type="text"
            placeholder="What did you work on?"
            value={newTask}
            onChange={e => setNewTask(e.target.value)}
            className={styles.input}
          />
          <button type="submit" className={styles.addBtn}><LuPlus size={20} /></button>
        </form>
      </div>

      {/* Entries Table */}
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th style={{ width: '30%' }}>Time</th>
              <th>Task Description</th>
              <th style={{ width: '130px' }}>Status</th>
              <th style={{ width: '60px' }}></th>
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 ? (
              <tr>
                <td colSpan={4} className={styles.emptyRow}>
                  No entries yet — add your first work entry above.
                </td>
              </tr>
            ) : (
              entries.map((entry) => (
                <tr key={entry.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.88rem', color: 'var(--text-muted)' }}>{entry.time}</td>
                  <td>{entry.task}</td>
                  <td>
                    <select
                      value={entry.status}
                      onChange={e => updateEntryStatus(entry.id, e.target.value)}
                      style={{
                        background: 'var(--bg-primary)',
                        border: '1px solid var(--glass-border)',
                        borderRadius: '6px',
                        color: entry.status === 'Completed' ? '#10b981' : entry.status === 'Processing' ? '#3b82f6' : '#f59e0b',
                        padding: '0.25rem 0.5rem',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      <option value="Completed">Completed</option>
                      <option value="Processing">Processing</option>
                      <option value="Pending">Pending</option>
                    </select>
                  </td>
                  <td>
                    <button
                      onClick={() => setEntries(entries.filter(e => e.id !== entry.id))}
                      style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.25rem' }}
                      title="Remove"
                    >
                      <LuTrash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {entries.length > 0 && (
        <div style={{ textAlign: 'right', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          {entries.length} {entries.length === 1 ? 'entry' : 'entries'} · Draft auto-saved ✓
        </div>
      )}
    </div>
  );
}

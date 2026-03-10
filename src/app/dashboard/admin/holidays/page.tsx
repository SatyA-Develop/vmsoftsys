'use client';

import React, { useState, useEffect } from 'react';
import { LuPlus, LuCalendar, LuTrash2, LuUser, LuInfo } from 'react-icons/lu';
import { WP_URL } from '@/lib/wordpress';
import { useToast } from '@/components/ui/Toast';
import styles from './holidays.module.css';
import { customConfirm } from '@/components/ui/ConfirmDialog';

export default function HolidayManagement() {
  const { showToast } = useToast();
  const [holidays, setHolidays] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newHoliday, setNewHoliday] = useState({ title: '', date: '' });

  const fetchHolidays = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${WP_URL}/vmsoftsys/v1/holidays`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const data = await res.json();
      setHolidays(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHolidays();
  }, []);

  const handleAddHoliday = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${WP_URL}/vmsoftsys/v1/holidays/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newHoliday)
      });
      const data = await res.json();
      if (data.success) {
        setShowAddModal(false);
        setNewHoliday({ title: '', date: '' });
        fetchHolidays();
        showToast('success', 'Holiday added successfully!');
      }
    } catch (err) {
      showToast('error', 'Error adding holiday');
    }
  };

  const handleDelete = async (id: number) => {
    if (!(await customConfirm('Are you sure you want to remove this holiday?'))) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${WP_URL}/vmsoftsys/v1/holidays/delete/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.success) {
        fetchHolidays();
        showToast('success', 'Holiday removed');
      }
    } catch (err) {
      showToast('error', 'Error deleting holiday');
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Holiday <span className="gradient-text">Management</span></h1>
          <p className={styles.subtitle}>Set and manage company holidays for the current year.</p>
        </div>
        <button className={styles.addBtn} onClick={() => setShowAddModal(true)}>
          <LuPlus size={20} />
          <span>Add Holiday</span>
        </button>
      </header>

      <div className={styles.grid}>
        <div className={`${styles.card} glass`}>
          <div className={styles.cardHeader}>
            <h3>Upcoming Holidays</h3>
          </div>
          <div className={styles.holidayList}>
            {loading ? (
              <div className={styles.loading}>Loading holidays...</div>
            ) : holidays.length === 0 ? (
              <div className={styles.empty}>No holidays scheduled yet.</div>
            ) : (
              holidays.map((h) => (
                <div key={h.id} className={styles.holidayItem}>
                  <div className={styles.holidayDate}>
                    <LuCalendar size={18} />
                    <span>{h.date}</span>
                  </div>
                  <div className={styles.holidayInfo}>
                    <div className={styles.holidayTitle}>{h.title}</div>
                    <div className={styles.auditLog}>
                        <LuUser size={12} />
                        <span>Modified by: <strong>{h.modified_by || 'System'}</strong></span>
                    </div>
                  </div>
                  <button className={styles.deleteBtn} onClick={() => handleDelete(h.id)}>
                    <LuTrash2 size={18} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className={`${styles.card} glass`}>
            <div className={styles.cardHeader}>
                <h3>Audit Information</h3>
            </div>
            <div className={styles.auditContent}>
                <LuInfo size={32} color="var(--primary)" />
                <p>All changes to the holiday schedule are logged with the name of the administrator who performed the action.</p>
                <div className={styles.infoBox}>
                    <strong>Total Holidays:</strong> {holidays.length}
                </div>
            </div>
        </div>
      </div>

      {showAddModal && (
        <div className={styles.modalOverlay}>
          <div className={`${styles.modal} glass`}>
            <h2>Schedule New Holiday</h2>
            <form onSubmit={handleAddHoliday} className={styles.form}>
              <div className={styles.inputGroup}>
                <label>Holiday Title</label>
                <input 
                  type="text" 
                  placeholder="e.g. Independence Day" 
                  value={newHoliday.title}
                  onChange={e => setNewHoliday({...newHoliday, title: e.target.value})}
                  required 
                />
              </div>
              <div className={styles.inputGroup}>
                <label>Date</label>
                <input 
                  type="date" 
                  value={newHoliday.date}
                  onChange={e => setNewHoliday({...newHoliday, date: e.target.value})}
                  required 
                />
              </div>
              <div className={styles.modalActions}>
                <button type="button" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className={styles.createBtn}>Add to Calendar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

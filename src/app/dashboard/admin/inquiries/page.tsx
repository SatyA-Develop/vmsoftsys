'use client';

import { useState, useEffect } from 'react';
import { LuMail, LuPhone, LuCalendar, LuMessageSquare, LuDownload, LuTrash2, LuSearch, LuCircleCheck } from 'react-icons/lu';
import { useToast } from '@/components/ui/Toast';
import PageLoader from '@/components/ui/PageLoader';
import { getContactSubmissions, deleteContactSubmission, acknowledgeContact } from '@/lib/wordpress';
import { customConfirm } from '@/components/ui/ConfirmDialog';
import styles from './inquiries.module.css';

interface Submission {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  date: string;
  created_at: string;
  is_acknowledged?: boolean;
}

export default function InquiriesPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedDay, setSelectedDay] = useState('');
  const [selectedSource, setSelectedSource] = useState('all'); 
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedInquiries, setSelectedInquiries] = useState<number[]>([]);
  const [isAcknowledging, setIsAcknowledging] = useState(false);

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const token = localStorage.getItem('token');
      const data = await getContactSubmissions(token || undefined);
      setSubmissions(data);
    } catch (error) {
      console.error('Error fetching submissions:', error);
      showToast('error', 'Error loading submissions');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (await customConfirm('Are you sure you want to delete this inquiry? This action cannot be undone.')) {
      try {
        const token = localStorage.getItem('token');
        await deleteContactSubmission(id, token || undefined);
        showToast('success', 'Inquiry deleted successfully');
        fetchSubmissions();
      } catch (e: any) {
        showToast('error', e.message || 'Failed to delete inquiry');
      }
    }
  };

  const handleBulkDelete = async () => {
    if (selectedInquiries.length === 0) return;
    
    if (await customConfirm(`Are you sure you want to delete ${selectedInquiries.length} selected inquiries?`)) {
      try {
        const token = localStorage.getItem('token');
        await Promise.all(selectedInquiries.map(id => deleteContactSubmission(id, token || undefined)));
        showToast('success', `${selectedInquiries.length} inquiries deleted`);
        setSelectedInquiries([]);
        fetchSubmissions();
      } catch (e: any) {
        showToast('error', 'Some inquiries failed to delete');
        fetchSubmissions();
      }
    }
  };

  const handleAcknowledge = async (ids: number[]) => {
    setIsAcknowledging(true);
    try {
      const token = localStorage.getItem('token');
      await acknowledgeContact(ids, token || undefined);
      showToast('success', 'Successfully acknowledged selected inquiries');
      setSelectedInquiries([]);
      fetchSubmissions(); // Refresh list to get updated acknowledged flags
    } catch (e) {
      console.error(e);
      showToast('error', 'Failed to acknowledge inquiries');
    }
    setIsAcknowledging(false);
  };

  const toggleSelection = (id: number) => {
    setSelectedInquiries(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (selectedInquiries.length === filteredSubmissions.length) {
      setSelectedInquiries([]);
    } else {
      setSelectedInquiries(filteredSubmissions.map(s => s.id));
    }
  };

  const downloadCSV = () => {
    const headers = ['Name', 'Email', 'Phone', 'Subject', 'Message', 'Date'];
    const csvContent = [
      headers.join(','),
      ...filteredSubmissions.map(s => [
        `"${s.name}"`,
        `"${s.email}"`,
        `"${s.phone || 'N/A'}"`,
        `"${s.subject}"`,
        `"${s.message.replace(/"/g, '""')}"`,
        `"${new Date(s.created_at).toLocaleString()}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `contact-submissions-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredSubmissions = submissions.filter(sub => {
    const matchesSearch = 
      sub.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSubject = selectedSubject === '' || sub.subject === selectedSubject;
    
    // Source filter logic
    const isChat = sub.subject === 'Live Chat Submission';
    const matchesSource = selectedSource === 'all' || 
                         (selectedSource === 'chat' && isChat) || 
                         (selectedSource === 'form' && !isChat);

    const submissionDate = new Date(sub.created_at);
    const subYear = submissionDate.getFullYear().toString();
    const subMonth = (submissionDate.getMonth() + 1).toString();
    const subDay = submissionDate.getDate().toString();

    const matchesDateGranular = (selectedYear === '' || subYear === selectedYear) &&
                               (selectedMonth === '' || subMonth === selectedMonth) &&
                               (selectedDay === '' || subDay === selectedDay);

    const subTime = submissionDate.setHours(0, 0, 0, 0);
    const start = startDate ? new Date(startDate).setHours(0, 0, 0, 0) : null;
    const end = endDate ? new Date(endDate).setHours(0, 0, 0, 0) : null;
    const matchesRange = (!start || subTime >= start) && (!end || subTime <= end);

    return matchesSearch && matchesSubject && matchesSource && matchesDateGranular && matchesRange;
  });

  const subjects = Array.from(new Set(submissions.map(s => s.subject))).filter(s => s && s !== 'Live Chat Submission');
  const years = Array.from(new Set(submissions.map(s => new Date(s.created_at).getFullYear().toString()))).sort().reverse();
  const months = [
    { v: '1', n: 'January' }, { v: '2', n: 'February' }, { v: '3', n: 'March' },
    { v: '4', n: 'April' }, { v: '5', n: 'May' }, { v: '6', n: 'June' },
    { v: '7', n: 'July' }, { v: '8', n: 'August' }, { v: '9', n: 'September' },
    { v: '10', n: 'October' }, { v: '11', n: 'November' }, { v: '12', n: 'December' }
  ];
  const days = Array.from({length: 31}, (_, i) => (i + 1).toString());


  if (loading) {
    return <PageLoader isLoading={true} />;
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1>Contact Inquiries</h1>
          <p>All form submissions from your website</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {selectedInquiries.length > 0 && (
            <>
              <button 
                className="btn-brand" 
                style={{ background: '#10b981' }} 
                onClick={() => handleAcknowledge(selectedInquiries)}
                disabled={isAcknowledging}
              >
                <LuCircleCheck size={20} />
                {isAcknowledging ? 'Acknowledging...' : `Acknowledge (${selectedInquiries.length})`}
              </button>
              <button 
                className="btn-brand" 
                style={{ background: '#ef4444' }} 
                onClick={handleBulkDelete}
              >
                <LuTrash2 size={20} />
                Delete Selected
              </button>
            </>
          )}
          <button className="btn-brand" onClick={downloadCSV}>
            <LuDownload size={20} />
            Export CSV
          </button>
        </div>
      </header>

      <div className={styles.statsGrid}>
        <div className={styles.statCard} style={{borderLeft: '4px solid var(--primary-blue)'}}>
          <div className={styles.statIcon} style={{background: 'rgba(31, 136, 201, 0.1)', color: 'var(--primary-blue)'}}>
            <LuMessageSquare size={28} />
          </div>
          <div>
            <div className={styles.statValue}>{submissions.length}</div>
            <div className={styles.statLabel}>Total Submissions</div>
          </div>
        </div>
        <div className={styles.statCard} style={{borderLeft: '4px solid #10b981'}}>
          <div className={styles.statIcon} style={{background: 'rgba(16, 185, 129, 0.1)', color: '#10b981'}}>
            <LuCalendar size={28} />
          </div>
          <div>
            <div className={styles.statValue}>
              {submissions.filter(s => {
                const date = new Date(s.created_at);
                const today = new Date();
                return date.toDateString() === today.toDateString();
              }).length}
            </div>
            <div className={styles.statLabel}>Today</div>
          </div>
        </div>
      </div>

      <div className={styles.filterSection}>
        <div className={styles.filterRow}>
          <div className={styles.searchBar}>
            <LuSearch size={20} />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
{/* 
          <div className={styles.sourceTabs}>
            <button 
              className={`${styles.tab} ${selectedSource === 'all' ? styles.activeTab : ''}`}
              onClick={() => setSelectedSource('all')}
            >
              All Data
            </button>
            <button 
              className={`${styles.tab} ${selectedSource === 'form' ? styles.activeTab : ''}`}
              onClick={() => setSelectedSource('form')}
            >
              Website CRM
            </button>
            <button 
              className={`${styles.tab} ${selectedSource === 'chat' ? styles.activeTab : ''}`}
              onClick={() => setSelectedSource('chat')}
            >
              Live Chat Leads
            </button>
          </div> */}
        </div>

        <div className={styles.filterGrid}>
          {/* Year/Month/Day Filters */}
          <div className={styles.selectGroup}>
            <select className={styles.filterSelect} value={selectedYear} onChange={(e)=>setSelectedYear(e.target.value)}>
              <option value="">Year</option>
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
            <select className={styles.filterSelect} value={selectedMonth} onChange={(e)=>setSelectedMonth(e.target.value)}>
              <option value="">Month</option>
              {months.map(m => <option key={m.v} value={m.v}>{m.n}</option>)}
            </select>
            <select className={styles.filterSelect} value={selectedDay} onChange={(e)=>setSelectedDay(e.target.value)}>
              <option value="">Day</option>
              {days.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          {/* Service Filter */}
          <select 
            className={styles.filterSelect}
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
          >
            <option value="">All Services</option>
            {subjects.map(subject => (
              <option key={subject} value={subject}>{subject}</option>
            ))}
          </select>

          {/* Date Range fallback */}
          <div className={styles.dateRange}>
            <input type="date" value={startDate} onChange={(e)=>setStartDate(e.target.value)} className={styles.dateInput} />
            <span>-</span>
            <input type="date" value={endDate} onChange={(e)=>setEndDate(e.target.value)} className={styles.dateInput} />
          </div>

          {(selectedSubject || startDate || endDate || searchTerm || selectedYear || selectedMonth || selectedDay || selectedSource !== 'all') && (
            <button 
              className={styles.clearBtn}
              onClick={() => {
                setSelectedSubject('');
                setStartDate('');
                setEndDate('');
                setSearchTerm('');
                setSelectedYear('');
                setSelectedMonth('');
                setSelectedDay('');
                setSelectedSource('all');
              }}
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th style={{ width: '40px' }}>
                <input 
                  type="checkbox" 
                  checked={filteredSubmissions.length > 0 && selectedInquiries.length === filteredSubmissions.length}
                  onChange={toggleAll}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
              </th>
              <th>Contact Info</th>
              <th>Subject</th>
              <th>Message</th>
              <th>Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredSubmissions.length === 0 ? (
              <tr>
                <td colSpan={4} style={{textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)'}}>
                  No submissions found
                </td>
              </tr>
            ) : (
              filteredSubmissions.map((submission) => (
                <tr key={submission.id} style={{ background: submission.is_acknowledged ? 'transparent' : 'rgba(246, 167, 75, 0.05)' }}>
                  <td>
                    <input 
                      type="checkbox" 
                      checked={selectedInquiries.includes(submission.id)}
                      onChange={() => toggleSelection(submission.id)}
                      style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                    />
                  </td>
                  <td>
                    <div className={styles.contactCell}>
                      <div className={styles.avatar} style={{ opacity: submission.is_acknowledged ? 0.6 : 1 }}>{submission.name.charAt(0)}</div>
                      <div>
                        <div style={{fontWeight: 800, fontSize: '1rem', color: submission.is_acknowledged ? 'var(--text-secondary)' : 'var(--text-primary)'}}>{submission.name}</div>
                        <div style={{fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem'}}>
                          <LuMail size={14} />
                          {submission.email}
                        </div>
                        {submission.phone && (
                          <div style={{fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem'}}>
                            <LuPhone size={14} />
                            {submission.phone}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className={styles.subjectBadge}>
                      {submission.subject || 'No Subject'}
                    </div>
                  </td>
                  <td>
                    <div className={styles.messagePreview} style={{ opacity: submission.is_acknowledged ? 0.7 : 1 }}>
                      {submission.message.substring(0, 100)}
                      {submission.message.length > 100 && '...'}
                    </div>
                  </td>
                  <td style={{fontSize: '0.9rem', color: 'var(--text-secondary)'}}>
                    {new Date(submission.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </td>
                  <td>
                     <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
                      {submission.is_acknowledged ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: '#10b981', background: 'rgba(16, 185, 129, 0.1)', padding: '4px 8px', borderRadius: '12px', fontWeight: 'bold' }}>
                          <LuCircleCheck size={14} /> Acknowledged
                        </span>
                      ) : (
                        <button onClick={() => handleAcknowledge([submission.id])} style={{ background: 'none', border: 'none', color: '#f6a74b', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem', fontWeight: 'bold' }}>
                            <LuCircleCheck size={16} /> Mark Seen
                        </button>
                      )}
                     </div>
                  </td>
                  <td>
                    <button 
                      onClick={() => handleDelete(submission.id)}
                      style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '6px' }}
                      title="Delete Inquiry"
                    >
                      <LuTrash2 size={20} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

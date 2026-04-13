'use client';

import React, { useState, useEffect } from 'react';
import { LuFileText, LuSend, LuDownload, LuPlus, LuSearch, LuMail, LuLoaderCircle, LuTrash2, LuCreditCard, LuCircleCheck } from 'react-icons/lu';
import { getPayslips, getUsers, managePayslip, sendPayslipEmail, WP_URL } from '@/lib/wordpress';
import { assetUrl } from '@/lib/paths';
import { useToast } from '@/components/ui/Toast';
import Modal from '@/components/ui/Modal';
import PageLoader from '@/components/ui/PageLoader';
import styles from './payslips.module.css';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function PayslipsAdmin() {
  const { showToast } = useToast();
  const [payslips, setPayslips] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sendingEmail, setSendingEmail] = useState<number | null>(null);
  const [batchLoading, setBatchLoading] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState<{title: string, message: string, action: () => void} | null>(null);

  // Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYear, setSelectedYear] = useState('All');
  const [selectedMonth, setSelectedMonth] = useState('All');

  // Dynamically derive years from actual payslip data so no payslip is ever excluded
  const years = ['All', ...Array.from(new Set(payslips.map((p: any) => p.year).filter(Boolean))).sort((a: any, b: any) => parseInt(b) - parseInt(a))];
  const months = ['All', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  // Form State
  const [formData, setFormData] = useState({
    id: '',
    employee_id: '',
    month: '',
    year: new Date().getFullYear().toString(),
    basic_salary: '0',
    hra: '0',
    conveyance: '0',
    medical_allowance: '0',
    special_allowance: '0',
    pf_deduction: '0',
    pt_deduction: '0',
    tds_deduction: '0',
  });

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || undefined;
      const [payslipData, employeeData] = await Promise.all([
        getPayslips(token),
        getUsers(token)
      ]);
      setPayslips(payslipData);
      setEmployees(employeeData);
    } catch (e) {
      console.error(e);
      showToast('error', 'Failed to fetch payslips');
    } finally {
      setLoading(false);
    }
  };

  const filteredPayslips = payslips.filter(p => {
    const employee = employees.find(e => e.id == p.employee_id);
    const searchMatch = !searchQuery || 
      employee?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      employee?.employee_id?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const yearMatch = selectedYear === 'All' || p.year === selectedYear;
    const monthMatch = selectedMonth === 'All' || p.month === selectedMonth;

    return searchMatch && yearMatch && monthMatch;
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  const handleCreate = () => {
    setFormData({
      id: '',
      employee_id: '',
      month: '',
      year: new Date().getFullYear().toString(),
      basic_salary: '0',
      hra: '0',
      conveyance: '0',
      medical_allowance: '0',
      special_allowance: '0',
      pf_deduction: '0',
      pt_deduction: '0',
      tds_deduction: '0',
    });
    setIsModalOpen(true);
  };

  const handleEdit = (p: any) => {
    setFormData({
      id: p.id || '',
      employee_id: p.employee_id?.toString() || '',
      month: p.month || '',
      year: p.year || new Date().getFullYear().toString(),
      basic_salary: p.basic_salary || '0',
      hra: p.hra || '0',
      conveyance: p.conveyance || '0',
      medical_allowance: p.medical_allowance || '0',
      special_allowance: p.special_allowance || '0',
      pf_deduction: p.pf_deduction || '0',
      pt_deduction: p.pt_deduction || '0',
      tds_deduction: p.tds_deduction || '0',
    });
    setIsModalOpen(true);
  };

  const calculateNet = (data: any) => {
    const f = (val: string) => parseFloat(val || '0') || 0;
    const earnings = f(data.basic_salary) + f(data.hra) + f(data.conveyance) + f(data.medical_allowance) + f(data.special_allowance);
    const deductions = f(data.pf_deduction) + f(data.pt_deduction) + f(data.tds_deduction);
    return earnings - deductions;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token') || undefined;
      const net_salary = calculateNet(formData).toString();
      const payload = {
        ...formData,
        title: `${formData.month} ${formData.year} - Employee #${formData.employee_id}`,
        status: 'publish',
        net_salary
      };
      
      await managePayslip(formData.id ? 'update' : 'create', payload, token);
      showToast('success', `Payslip ${formData.id ? 'updated' : 'created'} successfully`);
      setIsModalOpen(false);
      fetchInitialData();
    } catch (err: any) {
      showToast('error', err.message);
    }
  };

  const handleDelete = async (id: number) => {
    setConfirmConfig({
      title: 'Confirm Deletion',
      message: 'Are you sure you want to delete this payslip?',
      action: async () => {
        try {
          const token = localStorage.getItem('token') || undefined;
          await managePayslip('delete', { id }, token);
          showToast('success', 'Payslip deleted');
          fetchInitialData();
        } catch (err: any) {
          showToast('error', err.message);
        }
      }
    });
    setIsConfirmModalOpen(true);
  };

  const handleSendEmail = async (p: any) => {
    setSendingEmail(p.id);
    try {
      const token = localStorage.getItem('token') || undefined;
      await sendPayslipEmail({
        employee_id: parseInt(p.employee_id),
        payslip_id: p.id
      }, token);
      showToast('success', 'Payslip sent to employee dashboard!');
    } catch (err: any) {
      showToast('error', err.message);
    } finally {
      setSendingEmail(null);
      fetchInitialData();
    }
  };

  const handleBulkGenerate = async () => {
    setConfirmConfig({
      title: 'Bulk Generation',
      message: 'This will generate payslips for ALL employees based on their current month attendance. Continue?',
      action: async () => {
        setBatchLoading(true);
        try {
          const token = localStorage.getItem('token') || undefined;
          const res = await fetch(`${WP_URL}/payroll/v1/generate`, {
            method: 'POST',
            headers: token ? { Authorization: `Bearer ${token}` } : {}
          });
          const data = await res.json();
          if (data.success) {
            showToast('success', data.message);
            fetchInitialData();
          } else {
            throw new Error(data.message || 'Bulk generation failed');
          }
        } catch (err: any) {
          showToast('error', err.message);
        } finally {
          setBatchLoading(false);
        }
      }
    });
    setIsConfirmModalOpen(true);
  };


  const generatePDF = async (p: any) => {
    const employee = employees.find(e => e.id == p.employee_id);
    const element = document.createElement('div');
    element.style.padding = '40px';
    element.style.width = '800px';
    element.style.backgroundColor = 'white';
    element.style.color = '#333';
    element.style.fontFamily = 'Arial, sans-serif';

    const earnings = [
      { label: 'Basic Salary', value: p.basic_salary },
      { label: 'HRA', value: p.hra },
      { label: 'Conveyance', value: p.conveyance },
      { label: 'Medical Allowance', value: p.medical_allowance },
      { label: 'Special Allowance', value: p.special_allowance },
    ];

    const deductions = [
      { label: 'PF Deduction', value: p.pf_deduction },
      { label: 'Professional Tax', value: p.pt_deduction },
      { label: 'TDS Deduction', value: p.tds_deduction },
    ];

    const totalEarnings = earnings.reduce((acc, curr) => acc + parseFloat(curr.value), 0);
    const totalDeductions = deductions.reduce((acc, curr) => acc + parseFloat(curr.value), 0);

    element.innerHTML = `
      <div style="display: flex; justify-content: space-between; border-bottom: 3px solid #1f88c9; padding-bottom: 20px;">
        <div style="display: flex; align-items: center; gap: 15px;">
           <img src="${assetUrl('/vmsoftsys/logo.png')}" style="height: 60px;" onerror="this.src='https://vmssoftsys.com/wp-content/uploads/2023/07/logo.png'" />
           <div>
              <h1 style="margin: 0; color: #1f88c9; font-size: 24px;">VM Softsys LLP</h1>
              <p style="margin: 0; font-size: 12px; color: #4d4d4d;">#75, Sirimudi Complex, Basaveshwar Nagar, Bengaluru</p>
           </div>
        </div>
        <div style="text-align: right;">
           <h2 style="margin: 0; color: #333;">PAYSLIP</h2>
           <p style="margin: 0; color: #666;">${p.month} ${p.year}</p>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin: 30px 0;">
         <div>
            <p style="margin: 5px 0;"><strong>Employee Name:</strong> ${employee?.name || 'N/A'}</p>
            <p style="margin: 5px 0;"><strong>Employee ID:</strong> ${employee?.employee_id || 'N/A'}</p>
            <p style="margin: 5px 0;"><strong>Designation:</strong> ${employee?.job_title || employee?.job_profile || 'N/A'}</p>
         </div>
         <div>
            <p style="margin: 5px 0;"><strong>Email:</strong> ${employee?.email || 'N/A'}</p>
            <p style="margin: 5px 0;"><strong>Joining Date:</strong> ${employee?.joining_date || 'N/A'}</p>
         </div>
      </div>

      <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
         <thead>
            <tr style="background-color: #f4f4f4;">
               <th style="padding: 12px; border: 1px solid #ddd; text-align: left;">Earnings</th>
               <th style="padding: 12px; border: 1px solid #ddd; text-align: right;">Amount</th>
               <th style="padding: 12px; border: 1px solid #ddd; text-align: left;">Deductions</th>
               <th style="padding: 12px; border: 1px solid #ddd; text-align: right;">Amount</th>
            </tr>
         </thead>
         <tbody>
            ${[0, 1, 2, 3, 4].map(i => `
               <tr>
                  <td style="padding: 10px; border: 1px solid #ddd;">${earnings[i]?.label || ''}</td>
                  <td style="padding: 10px; border: 1px solid #ddd; text-align: right;">${earnings[i]?.value ? '₹' + earnings[i].value : ''}</td>
                  <td style="padding: 10px; border: 1px solid #ddd;">${deductions[i]?.label || ''}</td>
                  <td style="padding: 10px; border: 1px solid #ddd; text-align: right;">${deductions[i]?.value ? '₹' + deductions[i].value : ''}</td>
               </tr>
            `).join('')}
            <tr style="font-weight: bold; background-color: #f9f9f9;">
               <td style="padding: 12px; border: 1px solid #ddd;">Total Earnings</td>
               <td style="padding: 12px; border: 1px solid #ddd; text-align: right;">₹${totalEarnings}</td>
               <td style="padding: 12px; border: 1px solid #ddd;">Total Deductions</td>
               <td style="padding: 12px; border: 1px solid #ddd; text-align: right;">₹${totalDeductions}</td>
            </tr>
         </tbody>
      </table>

      <div style="margin-top: 30px; padding: 20px; background-color: #1f88c9; color: white; border-radius: 8px; display: flex; justify-content: space-between; align-items: center;">
         <span style="font-size: 18px; font-weight: bold;">Net Pay (Take Home)</span>
         <span style="font-size: 24px; font-weight: 900;">₹${p.net_salary}</span>
      </div>

      <div style="margin-top: 50px; display: flex; justify-content: space-between;">
         <div style="text-align: center; width: 150px;">
            <div style="border-bottom: 1px solid #333; margin-bottom: 10px;"></div>
            <p style="margin: 0; font-size: 12px;">Employee Signature</p>
         </div>
         <div style="text-align: center; width: 150px;">
            <div style="border-bottom: 1px solid #333; margin-bottom: 10px;"></div>
            <p style="margin: 0; font-size: 12px;">Director / HR</p>
         </div>
      </div>
      <p style="margin-top: 40px; font-size: 10px; color: #999; text-align: center;">This is a computer-generated payslip and does not require a physical seal.</p>
    `;

    document.body.appendChild(element);
    const canvas = await html2canvas(element, { scale: 2 });
    document.body.removeChild(element);

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`Payslip_${employee?.name || 'Employee'}_${p.month}_${p.year}.pdf`);
  };

  return (
    <div className={styles.container}>
      <PageLoader isLoading={loading} />
      
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Payroll <span>Management</span></h1>
          <p style={{color: 'var(--text-secondary)'}}>Create and manage employee payslips efficiently.</p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.bulkBtn} onClick={handleBulkGenerate} disabled={batchLoading}>
            {batchLoading ? <LuLoaderCircle className="spinner" size={18} /> : 'Auto Generate (All)'}
          </button>
          <button className={styles.createBtn} onClick={handleCreate}>
            <LuPlus size={20} /> Manual Entry
          </button>
        </div>
      </header>

      <div className={styles.statsGrid}>
        <div className={styles.statCard} style={{borderLeft: '4px solid var(--primary-blue)'}}>
          <div className={styles.statIcon} style={{background: 'rgba(31, 136, 201, 0.1)', color: 'var(--primary-blue)'}}>
            <LuFileText size={28} />
          </div>
          <div>
            <div className={styles.statValue}>{filteredPayslips.length}</div>
            <div className={styles.statLabel}>Found Payslips</div>
          </div>
        </div>
        <div className={styles.statCard} style={{borderLeft: '4px solid #10b981'}}>
          <div className={styles.statIcon} style={{background: 'rgba(16, 185, 129, 0.1)', color: '#10b981'}}>
            <LuMail size={28} />
          </div>
          <div>
            <div className={styles.statValue}>{new Set(filteredPayslips.map(p => p.employee_id)).size}</div>
            <div className={styles.statLabel}>Filtered Employees</div>
          </div>
        </div>
        <div className={styles.statCard} style={{borderLeft: '4px solid var(--primary-orange)'}}>
          <div className={styles.statIcon} style={{background: 'rgba(243, 147, 19, 0.1)', color: 'var(--primary-orange)'}}>
            <LuCreditCard size={28} />
          </div>
          <div>
            <div className={styles.statValue}>₹{filteredPayslips.reduce((acc, p) => acc + parseFloat(p.net_salary || 0), 0).toLocaleString()}</div>
            <div className={styles.statLabel}>Filtered Payout</div>
          </div>
        </div>
      </div>

      <div className={styles.searchBar} style={{marginBottom: '2rem', display: 'flex', gap: '1rem', background: 'var(--card-bg)', padding: '1.5rem', borderRadius: '12px', boxShadow: 'var(--shadow-sm)'}}>
        <div style={{flex: 2, position: 'relative'}}>
          <LuSearch style={{position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)'}} size={18} />
          <input 
            type="text" 
            placeholder="Search employee by name or ID..." 
            className={styles.input}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{paddingLeft: '3rem', width: '100%'}}
          />
        </div>
        <div style={{flex: 1}}>
           <select 
             className={styles.input} 
             value={selectedYear} 
             onChange={(e) => setSelectedYear(e.target.value)}
             style={{width: '100%'}}
           >
             {years.map(y => <option key={y} value={y}>{y === 'All' ? 'All Years' : y}</option>)}
           </select>
        </div>
        <div style={{flex: 1}}>
           <select 
             className={styles.input} 
             value={selectedMonth} 
             onChange={(e) => setSelectedMonth(e.target.value)}
             style={{width: '100%'}}
           >
             {months.map(m => <option key={m} value={m}>{m === 'All' ? 'All Months' : m}</option>)}
           </select>
        </div>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Period</th>
              <th>Net Salary</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredPayslips.map((p) => {
              const employee = employees.find(e => e.id == p.employee_id);
              const displayName = p.employee_name || employee?.name || 'Unknown Employee';
              const displayRole = p.job_profile || employee?.job_profile || 'Staff';
              const displayId = p.employee_vms_id || employee?.employee_id || 'No ID';
              
              return (
                <tr key={p.id}>
                  <td>
                    <div className={styles.userCell}>
                      <div className={styles.avatar}>{displayName.charAt(0)}</div>
                      <div>
                        <div style={{fontWeight: 800, fontSize: '1rem'}}>{displayName}</div>
                        <div style={{fontSize: '0.75rem', color: 'var(--text-secondary)'}}>{displayRole} • {displayId}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className={styles.periodBadge}>
                      {p.month} {p.year}
                    </div>
                  </td>
                  <td style={{fontWeight: 900, color: 'var(--primary-blue)', fontSize: '1.1rem'}}>₹{parseFloat(p.net_salary || 0).toLocaleString()}</td>
                  <td className={styles.actionCell}>
                    <button className={styles.iconBtn} title="Download PDF" onClick={() => generatePDF(p)}>
                      <LuDownload size={18} />
                    </button>
                    <button 
                       className={`${styles.iconBtn} ${styles.email}`} 
                       title="Send to Dashboard" 
                       onClick={() => handleSendEmail(p)}
                       disabled={sendingEmail === p.id}
                       style={{ background: p.is_sent === '1' ? '#10b981' : '' }}
                    >
                      {sendingEmail === p.id ? <LuLoaderCircle className="spinner" size={18} /> : (p.is_sent === '1' ? <LuCircleCheck size={18} style={{color: 'white'}} /> : <LuSend size={18} />)}
                    </button>
                    <button className={styles.iconBtn} title="Edit" onClick={() => handleEdit(p)}>
                      <LuFileText size={18} />
                    </button>
                    <button className={styles.iconBtn} title="Delete" onClick={() => handleDelete(p.id)}>
                      <LuTrash2 size={18} />
                    </button>
                  </td>
                </tr>
              );
            })}
            {filteredPayslips.length === 0 && (
              <tr><td colSpan={4} style={{textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)'}}>No payslips found matching your criteria.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={formData.id ? "Edit Payslip" : "New Payslip"}>
        <form onSubmit={handleSubmit} className={styles.formGrid}>
          <div className={styles.formGroup}>
            <label>Select Employee</label>
            <select 
              className={styles.input} 
              value={formData.employee_id} 
              onChange={e => setFormData({...formData, employee_id: e.target.value})}
              required
            >
              <option value="">Choose employee...</option>
              {employees.map(e => <option key={e.id} value={e.id}>{e.name} ({e.employee_id || 'No ID'})</option>)}
            </select>
          </div>
          <div className={styles.formGroup}>
            <label>Month</label>
            <select 
              className={styles.input} 
              value={formData.month} 
              onChange={e => setFormData({...formData, month: e.target.value})}
              required
            >
              <option value="">Select month...</option>
              {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div className={styles.formGroup}>
            <label>Year</label>
            <input 
              type="text" 
              className={styles.input} 
              value={formData.year} 
              onChange={e => setFormData({...formData, year: e.target.value})}
              required
            />
          </div>

          <div className={styles.sectionTitle}>Earnings</div>
          <div className={styles.formGroup}>
            <label>Basic Salary</label>
            <input type="number" className={styles.input} value={formData.basic_salary} onChange={e => setFormData({...formData, basic_salary: e.target.value})} />
          </div>
          <div className={styles.formGroup}>
            <label>HRA</label>
            <input type="number" className={styles.input} value={formData.hra} onChange={e => setFormData({...formData, hra: e.target.value})} />
          </div>
          <div className={styles.formGroup}>
            <label>Conveyance</label>
            <input type="number" className={styles.input} value={formData.conveyance} onChange={e => setFormData({...formData, conveyance: e.target.value})} />
          </div>
          <div className={styles.formGroup}>
            <label>Medical Allowance</label>
            <input type="number" className={styles.input} value={formData.medical_allowance} onChange={e => setFormData({...formData, medical_allowance: e.target.value})} />
          </div>
          <div className={styles.formGroup}>
            <label>Special Allowance</label>
            <input type="number" className={styles.input} value={formData.special_allowance} onChange={e => setFormData({...formData, special_allowance: e.target.value})} />
          </div>

          <div className={styles.sectionTitle}>Deductions</div>
          <div className={styles.formGroup}>
            <label>PF Deduction</label>
            <input type="number" className={styles.input} value={formData.pf_deduction} onChange={e => setFormData({...formData, pf_deduction: e.target.value})} />
          </div>
          <div className={styles.formGroup}>
            <label>Professional Tax</label>
            <input type="number" className={styles.input} value={formData.pt_deduction} onChange={e => setFormData({...formData, pt_deduction: e.target.value})} />
          </div>
          <div className={styles.formGroup}>
            <label>TDS Deduction</label>
            <input type="number" className={styles.input} value={formData.tds_deduction} onChange={e => setFormData({...formData, tds_deduction: e.target.value})} />
          </div>

          <div className={styles.divider}></div>
          <div className={`${styles.formGroup} ${styles.fullWidth}`} style={{textAlign: 'right'}}>
             <div style={{fontSize: '1.25rem', fontWeight: 900}}>Net Take Home: ₹{calculateNet(formData)}</div>
          </div>

          <div className={`${styles.modalFooter} ${styles.fullWidth}`}>
            <button type="button" className={styles.cancelBtn} onClick={() => setIsModalOpen(false)}>Cancel</button>
            <button type="submit" className={styles.submitBtn}>
              {formData.id ? 'Save Changes' : 'Generate Payslip'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Confirmation Modal */}
      <Modal 
        isOpen={isConfirmModalOpen} 
        onClose={() => setIsConfirmModalOpen(false)} 
        title={confirmConfig?.title || 'Confirm Action'}
      >
        <div style={{padding: '1.5rem 0'}}>
          <p style={{fontSize: '1.1rem', color: 'var(--text-secondary)', marginBottom: '2rem'}}>
            {confirmConfig?.message}
          </p>
          <div style={{display: 'flex', gap: '1rem', justifyContent: 'flex-end'}}>
            <button className={styles.cancelBtn} onClick={() => setIsConfirmModalOpen(false)}>Cancel</button>
            <button 
              className={styles.submitBtn} 
              style={{background: confirmConfig?.title.includes('Delete') ? '#ef4444' : 'var(--gradient-brand)'}}
              onClick={() => {
                confirmConfig?.action();
                setIsConfirmModalOpen(false);
              }}
            >
              Confirm
            </button>
          </div>
        </div>
      </Modal>

    </div>
  );
}

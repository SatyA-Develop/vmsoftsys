'use client';

import React, { useState, useEffect } from 'react';
import { LuFileText, LuDownload, LuSearch, LuCreditCard, LuChevronRight } from 'react-icons/lu';
import { getMyPayslips } from '@/lib/wordpress';
import { assetUrl } from '@/lib/paths';
import { useToast } from '@/components/ui/Toast';
import PageLoader from '@/components/ui/PageLoader';
import styles from '../../admin/payslips/payslips.module.css';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function EmployeePayslips() {
  const { showToast } = useToast();
  const [payslips, setPayslips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [selectedYear, setSelectedYear] = useState<string>('All');
  const [selectedMonth, setSelectedMonth] = useState<string>('All');

  // Dynamically derive years from actual payslip data so no payslip is ever excluded
  const years = ['All', ...Array.from(new Set(payslips.map(p => p.year).filter(Boolean))).sort((a: string, b: string) => parseInt(b) - parseInt(a))];
  const months = [
    'All', 'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
    
    const fetchPayslips = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token') || undefined;
        const data = await getMyPayslips(token);
        setPayslips(data);
      } catch (e) {
        console.error(e);
        showToast('error', 'Failed to fetch your payslips');
      } finally {
        setLoading(false);
      }
    };

    fetchPayslips();
  }, []);

  const filteredPayslips = payslips.filter(p => {
    const yearMatch = selectedYear === 'All' || p.year === selectedYear;
    const monthMatch = selectedMonth === 'All' || p.month === selectedMonth;
    return yearMatch && monthMatch;
  });

  const generatePDF = async (p: any) => {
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

    const totalEarnings = earnings.reduce((acc, curr) => acc + parseFloat(curr.value || '0'), 0);
    const totalDeductions = deductions.reduce((acc, curr) => acc + parseFloat(curr.value || '0'), 0);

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
            <p style="margin: 5px 0;"><strong>Employee Name:</strong> ${user?.name || 'N/A'}</p>
            <p style="margin: 5px 0;"><strong>Employee ID:</strong> ${user?.employee_id || 'N/A'}</p>
            <p style="margin: 5px 0;"><strong>Designation:</strong> ${user?.job_title || user?.job_profile || 'N/A'}</p>
         </div>
         <div>
            <p style="margin: 5px 0;"><strong>Email:</strong> ${user?.email || 'N/A'}</p>
            <p style="margin: 5px 0;"><strong>Period:</strong> ${p.month} ${p.year}</p>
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
         <span style="font-size: 24px; font-weight: 900;">₹${parseFloat(p.net_salary || '0').toLocaleString()}</span>
      </div>

      <p style="margin-top: 50px; font-size: 10px; color: #999; text-align: center;">This is a computer-generated payslip and does not require a physical seal.</p>
    `;

    document.body.appendChild(element);
    const canvas = await html2canvas(element, { scale: 2 });
    document.body.removeChild(element);

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`Payslip_${p.month}_${p.year}.pdf`);
  };

  return (
    <div className={styles.container}>
      <PageLoader isLoading={loading} />
      
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>My <span>Payslips</span></h1>
          <p style={{color: 'var(--text-secondary)'}}>Access and download your salary statements.</p>
        </div>
      </header>

      <div className={styles.statsGrid}>
        <div className={styles.statCard} style={{borderLeft: '4px solid var(--primary-blue)'}}>
          <div className={styles.statIcon} style={{background: 'rgba(31, 136, 201, 0.1)', color: 'var(--primary-blue)'}}>
            <LuCreditCard size={28} />
          </div>
          <div>
            <div className={styles.statValue}>{filteredPayslips.length}</div>
            <div className={styles.statLabel}>Found Statements</div>
          </div>
        </div>
        <div className={styles.statCard} style={{borderLeft: '4px solid #10b981'}}>
          <div className={styles.statIcon} style={{background: 'rgba(16, 185, 129, 0.1)', color: '#10b981'}}>
            <LuFileText size={28} />
          </div>
          <div>
            <div className={styles.statValue}>{filteredPayslips[0] ? `${filteredPayslips[0].month} ${filteredPayslips[0].year}` : 'N/A'}</div>
            <div className={styles.statLabel}>Latest Filtered</div>
          </div>
        </div>
      </div>

      <div className={styles.searchBar} style={{marginBottom: '2rem', display: 'flex', gap: '1rem', background: 'var(--card-bg)', padding: '1.5rem', borderRadius: '12px', boxShadow: 'var(--shadow-sm)'}}>
        <div style={{flex: 1}}>
           <label style={{display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Filter by Year</label>
           <select 
             className={styles.input} 
             value={selectedYear} 
             onChange={(e) => setSelectedYear(e.target.value)}
             style={{width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)'}}
           >
             {years.map(y => <option key={y} value={y}>{y}</option>)}
           </select>
        </div>
        <div style={{flex: 1}}>
           <label style={{display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Filter by Month</label>
           <select 
             className={styles.input} 
             value={selectedMonth} 
             onChange={(e) => setSelectedMonth(e.target.value)}
             style={{width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)'}}
           >
             {months.map(m => <option key={m} value={m}>{m}</option>)}
           </select>
        </div>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Statement Period</th>
              <th>Net Salary</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredPayslips.map((p) => (
              <tr key={p.id}>
                <td>
                  <div className={styles.userCell}>
                    <div className={styles.avatar} style={{background: 'rgba(31, 136, 201, 0.1)', color: 'var(--primary-blue)'}}>
                        <LuFileText size={20} />
                    </div>
                    <div>
                      <div style={{fontWeight: 800, fontSize: '1.1rem'}}>{p.month} {p.year}</div>
                      <div style={{fontSize: '0.75rem', color: 'var(--text-secondary)'}}>Statement generated on {new Date(p.date).toLocaleDateString()}</div>
                    </div>
                  </div>
                </td>
                <td style={{fontWeight: 900, color: 'var(--primary-blue)', fontSize: '1.2rem'}}>₹{parseFloat(p.net_salary || 0).toLocaleString()}</td>
                <td className={styles.actionCell}>
                  <button className={styles.createBtn} onClick={() => generatePDF(p)} style={{fontSize: '0.85rem', padding: '0.5rem 1rem'}}>
                    <LuDownload size={16} /> Download PDF
                  </button>
                </td>
              </tr>
            ))}
            {filteredPayslips.length === 0 && !loading && (
              <tr><td colSpan={3} style={{textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)'}}>No payslips found for selected filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

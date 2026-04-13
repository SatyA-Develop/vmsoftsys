'use client';

import React, { useState } from 'react';
import { saveOfferLetter, sendOfferLetterEmail } from '@/lib/wordpress';
import { LuFileText, LuDownload, LuUser, LuCalendar, LuBriefcase, LuCreditCard, LuSend, LuLoaderCircle, LuMail } from 'react-icons/lu';
import { assetUrl } from '@/lib/paths';

import { useToast } from '@/components/ui/Toast';
import PageLoader from '@/components/ui/PageLoader';
import styles from './offer-letter.module.css';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function OfferLetterAdmin() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  const [showPreview, setShowPreview] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    position: '',
    salary_annual: '',
    joining_date: '',
    probation_months: '3',
    notice_period: '30',
    work_location: 'Bangalore Office',
    work_time_start: '10:00',
    work_time_end: '18:30',
    offer_date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const getTemplateHTML = (page: number) => {
    const header = `
      <div style="display: flex; justify-content: space-between; border-bottom: 2px solid #1f88c9; padding-bottom: 15px; margin-bottom: 30px;">
         <img src="${assetUrl('/vmsoftsys/logo.png')}" style="height: 60px;" onerror="this.src='https://vmssoftsys.com/wp-content/uploads/2023/07/logo.png'" />
         <div style="text-align: right; color: #1f88c9; font-size: 10px; font-family: sans-serif;">
            Web Designing | Web Development | Content Marketing | Search Engine Optimization<br/>
            Search Engine Marketing | Online Reputation Management | Social Media Marketing
         </div>
      </div>
    `;

    const footer = `
      <div style="margin-top: 50px; border-top: 1px solid #1f88c9; padding-top: 20px;">
        <h3 style="color: #1f88c9; margin: 0; font-family: sans-serif;">VM Softsys LLP</h3>
        <p style="font-size: 10px; margin: 5px 0; font-family: sans-serif;">55/2, 2nd Floor, Chick Bazar Road, Off Queens Rd, Tasker Town, Bengaluru - 560051</p>
        <p style="font-size: 10px; margin: 5px 0; font-family: sans-serif;">www.VM Softsys.com | contact@vmsoftsys.com | +91 99642 55005</p>
      </div>
    `;

    if (page === 1) {
      return `
        ${header}
        <div style="text-align: center; margin: 40px 0; font-weight: bold; text-decoration: underline; font-size: 18px;">
           PRIVATE & CONFIDENTIAL
        </div>

        <div style="text-align: right; margin-bottom: 30px;">
           Date: ${formData.offer_date}
        </div>

        <div style="margin-bottom: 40px;">
           <strong>To,</strong><br/>
           <strong>Mr./Ms. ${formData.name || '[Candidate Name]'}</strong><br/>
           <br/>
           <strong>Sub: Letter of Offer & Employment</strong>
        </div>

        <p>Dear ${formData.name ? formData.name.split(' ')[0] : 'Candidate'},</p>

        <p>With reference to your application and subsequent interview you had with us, we are pleased to offer you the position <strong>${formData.position || '[Position]'}</strong> in <strong>VM Softsys LLP.</strong> (hereinafter referred to as "the company") under the following terms and conditions:</p>

        <div style="margin-top: 25px;">
           <strong style="color: #1f88c9;">1. Role and Responsibilities</strong>
           <p>You will be responsible for the execution of various tasks/ assignments given to you from time to time and for the efficient functioning of your section / department. You will abide by the rules and regulations framed from time to time by the Company. Detailed roles will be explained upon joining.</p>
        </div>

        <div style="margin-top: 20px;">
           <strong style="color: #1f88c9;">2. Location and Transferability</strong>
           <p>Your current place of work will be <strong>${formData.work_location}</strong> and you will be reporting to the Director. You may be transferred to any other department, subsidiary, associate company or joint venture at any other location at the same terms as outlined in this employment contract subject to our business requirements.</p>
        </div>

        <div style="margin-top: 20px;">
           <strong style="color: #1f88c9;">3. Remuneration</strong>
           <p>Your annual remuneration (Cost to Company) shall be <strong>Rs. ${formData.salary_annual || '[Amount]'}</strong>. This includes all statutory and variable allowances as applicable. Detailed breakup will be provided in the appointment letter.</p>
        </div>

        <div style="margin-top: 20px;">
           <strong style="color: #1f88c9;">4. Date of Joining</strong>
           <p>You are requested to join the services of the company latest by <strong>${formData.joining_date ? new Date(formData.joining_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '[Joining Date]'}</strong> failing which this contract stands cancelled and will hence be null and void.</p>
        </div>
        <div style="flex: 1;"></div>
        ${footer}
      `;
    } else {
      return `
        ${header}
        <div style="margin-top: 10px;">
           <strong style="color: #1f88c9;">5. Probation Period</strong>
           <p>You will be on probation for a period of <strong>${formData.probation_months} months</strong> from the date of joining. On satisfactory completion of this period, your appointment will be confirmed in writing. The company reserves the right to extend the probation period based on performance.</p>
        </div>

        <div style="margin-top: 20px;">
           <strong style="color: #1f88c9;">6. Hours of Work</strong>
           <p>The normal working hours of the company are from <strong>${formData.work_time_start} hrs to ${formData.work_time_end} hrs</strong> - Monday to Friday with a normal break for lunch. However, based on business requirements, it may be necessary to work during additional hours.</p>
        </div>

        <div style="margin-top: 20px;">
           <strong style="color: #1f88c9;">7. Leave Policy</strong>
           <p>You will be entitled to leave as per the prevailing policies of the company which the company has the right to amend from time to time.</p>
        </div>

        <div style="margin-top: 20px;">
           <strong style="color: #1f88c9;">8. Termination & Notice Period</strong>
           <p>During the probationary period, the service may be terminated by either party by giving <strong>15 days</strong> notice. Post confirmation, the notice period will be <strong>${formData.notice_period} days</strong> or salary in lieu thereof. The company reserves the right to terminate employment without notice for integrity issues or misconduct.</p>
        </div>

        <div style="margin-top: 20px;">
           <strong style="color: #1f88c9;">9. Confidentiality</strong>
           <p>You shall maintain absolute confidentiality and secrecy of all information, documents, and business processes that come to your knowledge during your employment with the Company.</p>
        </div>

        <div style="margin-top: 40px; display: flex; justify-content: space-between;">
           <div style="text-align: center; width: 200px;">
              <p style="margin-bottom: 50px;">Accepted by:</p>
              <div style="border-top: 1px solid #333; padding-top: 5px;">${formData.name || 'Candidate Signature'}</div>
           </div>
           <div style="text-align: center; width: 200px;">
              <p style="margin-bottom: 50px;">For VM Softsys LLP:</p>
              <div style="border-top: 1px solid #333; padding-top: 5px;">Authorized Signatory</div>
           </div>
        </div>
        <div style="flex: 1;"></div>
        ${footer}
      `;
    }
  };

  const generateOfferLetterPDF = async (shouldEmail: boolean = false) => {
    if (!formData.name || !formData.position || !formData.salary_annual || !formData.joining_date) {
      showToast('error', 'Please fill all required details');
      return;
    }

    setGenerating(true);
    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      
      for (let i = 1; i <= 2; i++) {
        const element = document.createElement('div');
        element.style.padding = '60px';
        element.style.width = '800px';
        element.style.minHeight = '1120px';
        element.style.display = 'flex';
        element.style.flexDirection = 'column';
        element.style.backgroundColor = 'white';
        element.style.color = '#333';
        element.style.fontFamily = 'Georgia, serif';
        element.style.lineHeight = '1.6';
        element.innerHTML = getTemplateHTML(i);

        document.body.appendChild(element);
        const canvas = await html2canvas(element, { scale: 2 });
        document.body.removeChild(element);

        const imgData = canvas.toDataURL('image/png');
        const imgHeight = (canvas.height * pdfWidth) / canvas.width;
        
        if (i > 1) pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, imgHeight);
      }
      
      pdf.save(`Offer_Letter_${formData.name.replace(' ', '_')}.pdf`);
      
      if (shouldEmail) {
        if (!formData.email) {
          showToast('error', 'Candidate email is required to send!');
          setGenerating(false);
          return;
        }

        // Save to WordPress
        const token = localStorage.getItem('token') || undefined;
        const combinedContent = getTemplateHTML(1) + '<hr/>' + getTemplateHTML(2);
        
        await saveOfferLetter({
          title: `Offer Letter - ${formData.name}`,
          content: combinedContent,
          email: formData.email
        }, token);

        // Send Email
        const emailRes = await sendOfferLetterEmail({
          name: formData.name,
          email: formData.email,
          content: combinedContent
        }, token);

        if (emailRes.success) {
          showToast('success', 'Offer Letter Generated, Saved & Emailed Successfully!');
        } else {
          showToast('success', 'Offer Letter Saved! (Note: Email deliverability depends on server mail configuration)');
        }
      } else {
        showToast('success', 'Offer Letter PDF Generated for Preview!');
      }
    } catch (err) {
      console.error(err);
      showToast('error', 'Failed to complete process');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className={styles.container}>
      <PageLoader isLoading={loading} />
      
      <header className={styles.header}>
        <h1 className={styles.title}>Offer Letter <span>Generator</span></h1>
        <p style={{color: 'var(--text-secondary)'}}>Automatically generate professional offer letters for prospective employees.</p>
      </header>

      <div className={styles.card}>
        <div className={styles.formGrid}>
          <div className={styles.formGroup}>
            <label><LuUser size={18} /> Candidate Name</label>
            <input 
              type="text" 
              name="name"
              placeholder="Full Name" 
              className={styles.input}
              value={formData.name}
              onChange={handleInputChange}
            />
          </div>
          <div className={styles.formGroup}>
            <label><LuMail size={18} /> Email Address</label>
            <input 
              type="email" 
              name="email"
              placeholder="candidate@example.com" 
              className={styles.input}
              value={formData.email}
              onChange={handleInputChange}
            />
          </div>
          <div className={styles.formGroup}>
            <label><LuBriefcase size={18} /> Position / Job Title</label>
            <input 
              type="text" 
              name="position"
              placeholder="e.g. Senior Website Developer" 
              className={styles.input}
              value={formData.position}
              onChange={handleInputChange}
            />
          </div>
          <div className={styles.formGroup}>
            <label><LuCreditCard size={18} /> Annual Remuneration (Rs)</label>
            <input 
              type="text" 
              name="salary_annual"
              placeholder="e.g. 6,00,000" 
              className={styles.input}
              value={formData.salary_annual}
              onChange={handleInputChange}
            />
          </div>
          <div className={styles.formGroup}>
            <label><LuCalendar size={18} /> Latest Joining Date</label>
            <input 
              type="date" 
              name="joining_date"
              className={styles.input}
              value={formData.joining_date}
              onChange={handleInputChange}
            />
          </div>
          <div className={styles.formGroup}>
            <label><LuCalendar size={18} /> Offer Issue Date</label>
            <input 
              type="text" 
              name="offer_date"
              className={styles.input}
              value={formData.offer_date}
              onChange={handleInputChange}
            />
          </div>
          <div className={styles.formGroup}>
            <label><LuCalendar size={18} /> Probation Period (Months)</label>
            <input 
              type="number" 
              name="probation_months"
              className={styles.input}
              value={formData.probation_months}
              onChange={handleInputChange}
            />
          </div>
          <div className={styles.formGroup}>
            <label><LuCalendar size={18} /> Notice Period (Days)</label>
            <input 
              type="number" 
              name="notice_period"
              className={styles.input}
              value={formData.notice_period}
              onChange={handleInputChange}
            />
          </div>
          <div className={styles.formGroup}>
            <label><LuBriefcase size={18} /> Work Location</label>
            <input 
              type="text" 
              name="work_location"
              className={styles.input}
              value={formData.work_location}
              onChange={handleInputChange}
            />
          </div>
          <div className={styles.formGroup}>
            <label><LuCalendar size={18} /> Start Time</label>
            <input 
              type="time" 
              name="work_time_start"
              className={styles.input}
              value={formData.work_time_start}
              onChange={handleInputChange}
            />
          </div>
          <div className={styles.formGroup}>
            <label><LuCalendar size={18} /> End Time</label>
            <input 
              type="time" 
              name="work_time_end"
              className={styles.input}
              value={formData.work_time_end}
              onChange={handleInputChange}
            />
          </div>
        </div>

        <div className={styles.actions}>
          <button className={`${styles.actionBtn} ${styles.previewBtn}`} onClick={() => setShowPreview(true)}>
            <LuFileText size={20} /> Preview Template
          </button>
          <button 
            className={`${styles.actionBtn} ${styles.generateBtn}`}
            onClick={() => generateOfferLetterPDF(false)}
            disabled={generating}
          >
            {generating ? <LuLoaderCircle className="spinner" size={20} /> : <LuDownload size={20} />}
            Generate & Download PDF
          </button>
          <button 
            className={`${styles.actionBtn} ${styles.generateBtn}`} 
            style={{background: 'var(--accent-orange)'}}
            onClick={() => generateOfferLetterPDF(true)}
            disabled={generating}
          >
            <LuSend size={20} /> Generate, Save & Email
          </button>

        </div>
      </div>

      {showPreview && (
        <div className={styles.previewModalOverlay} onClick={() => setShowPreview(false)}>
           <div className={styles.previewModal} onClick={e => e.stopPropagation()}>
              <div className={styles.previewHeader}>
                 <h3>Offer Letter Preview</h3>
                 <button className={styles.closePreview} onClick={() => setShowPreview(false)}><LuSend size={20} style={{transform: 'rotate(45deg)'}} /></button>
              </div>
              <div className={styles.previewContent}>
                 <div className={styles.a4Page} dangerouslySetInnerHTML={{ __html: getTemplateHTML(1) }} />
                 <div className={styles.a4Page} dangerouslySetInnerHTML={{ __html: getTemplateHTML(2) }} />
              </div>
           </div>
        </div>
      )}
    </div>
  );
}

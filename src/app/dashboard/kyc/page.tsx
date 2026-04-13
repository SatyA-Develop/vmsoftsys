'use client';

import React, { useState, useEffect } from 'react';
import { LuUpload, LuCreditCard, LuUserCheck, LuFileImage, LuCircleAlert, LuTrash2 } from 'react-icons/lu';
import { useToast } from '@/components/ui/Toast';
import { getMyKYC, updateKYC } from '@/lib/wordpress';
import PageLoader from '@/components/ui/PageLoader';
import styles from './kyc.module.css';

export default function KYCPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [kycData, setKycData] = useState({
    bank_name: '',
    account_number: '',
    ifsc_code: '',
    branch_name: '',
    account_holder: '',
    aadhar_front_url: '',
    aadhar_back_url: '',
    pan_front_url: ''
  });

  const [files, setFiles] = useState<{ [key: string]: File | null }>({
    aadhar_front: null,
    aadhar_back: null,
    pan_front: null
  });

  const [previews, setPreviews] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    fetchKYC();
  }, []);

  const fetchKYC = async () => {
    try {
      const token = localStorage.getItem('token');
      const data = await getMyKYC(token || undefined);
      if (data) {
        setKycData(data);
      }
    } catch (error) {
      console.error('Error fetching KYC:', error);
      showToast('error', 'Failed to load KYC details');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setKycData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        showToast('error', 'File size should be less than 2MB');
        return;
      }
      setFiles(prev => ({ ...prev, [field]: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviews(prev => ({ ...prev, [field]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeFile = (field: string) => {
    setFiles(prev => ({ ...prev, [field]: null }));
    setPreviews(prev => {
      const newPreviews = { ...prev };
      delete newPreviews[field];
      return newPreviews;
    });
    // Clear the existing URL in kycData to show the upload placeholder
    setKycData(prev => ({ ...prev, [`${field}_url`]: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      
      // Add all fields from kycData (including image URLs)
      Object.keys(kycData).forEach(f => {
        formData.append(f, (kycData as any)[f]);
      });
 
      // Add new files (will override existing URLs on backend if provided)
      Object.keys(files).forEach(f => {
        if (files[f]) {
          formData.append(f, files[f] as File);
        }
      });

      await updateKYC(formData, token || undefined);
      showToast('success', 'KYC details updated successfully');
      fetchKYC();
      setFiles({ aadhar_front: null, aadhar_back: null, pan_front: null });
      setPreviews({});
    } catch (error: any) {
      showToast('error', error.message || 'Failed to update KYC');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader isLoading={true} />;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1>KYC Verification</h1>
          <p>Please provide your identification and banking details for verified records.</p>
        </div>
        <LuUserCheck size={32} className={styles.headerIcon} />
      </header>

      <div className={styles.alertCard}>
        <LuCircleAlert size={20} />
        <p>Your details are securely stored and visible only to the HR & Administration team.</p>
      </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <LuCreditCard />
            <h2>Bank Account Details</h2>
          </div>
          <div className={styles.grid}>
            <div className={styles.inputGroup}>
              <label>Full Name in Bank Account</label>
              <input 
                type="text" 
                name="account_holder" 
                value={kycData.account_holder} 
                onChange={handleInputChange} 
                placeholder="As per passbook" 
                className="glass"
              />
            </div>
            <div className={styles.inputGroup}>
              <label>Bank Name</label>
              <input 
                type="text" 
                name="bank_name" 
                value={kycData.bank_name} 
                onChange={handleInputChange} 
                placeholder="E.g. HDFC Bank" 
                className="glass"
              />
            </div>
            <div className={styles.inputGroup}>
              <label>Account Number</label>
              <input 
                type="text" 
                name="account_number" 
                value={kycData.account_number} 
                onChange={handleInputChange} 
                placeholder="Enter account number" 
                className="glass"
              />
            </div>
            <div className={styles.inputGroup}>
              <label>IFSC Code</label>
              <input 
                type="text" 
                name="ifsc_code" 
                value={kycData.ifsc_code} 
                onChange={handleInputChange} 
                placeholder="E.g. HDFC0001234" 
                className="glass"
              />
            </div>
            <div className={styles.inputGroup}>
              <label>Branch Name</label>
              <input 
                type="text" 
                name="branch_name" 
                value={kycData.branch_name} 
                onChange={handleInputChange} 
                placeholder="E.g. MG Road, Bengaluru" 
                className="glass"
              />
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <LuFileImage />
            <h2>Identity Documents</h2>
          </div>
          <div className={styles.uploadGrid}>
            {[
              { id: 'aadhar_front', label: 'Aadhar Card (Front)', url: kycData.aadhar_front_url },
              { id: 'aadhar_back', label: 'Aadhar Card (Back)', url: kycData.aadhar_back_url },
              { id: 'pan_front', label: 'PAN Card (Front)', url: kycData.pan_front_url }
            ].map((doc) => (
              <div key={doc.id} className={styles.uploadCard}>
                <label className={styles.uploadLabel}>{doc.label}</label>
                <div className={`${styles.dropzone} glass`}>
                  {(previews[doc.id] || doc.url) ? (
                    <div className={styles.preview}>
                      <img src={previews[doc.id] || doc.url} alt={doc.id} />
                      <button 
                        type="button" 
                        onClick={() => removeFile(doc.id)}
                        className={styles.removeBtn}
                      >
                        <LuTrash2 size={16} />
                      </button>
                    </div>
                  ) : (
                    <div className={styles.uploadPlaceholder}>
                      <LuUpload size={24} />
                      <p>Click to upload image</p>
                      <span>Max 2MB</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={(e) => handleFileChange(e, doc.id)} 
                        className={styles.fileInput}
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className={styles.actions}>
          <button type="submit" className="btn-brand" disabled={saving}>
            {saving ? 'Saving Details...' : 'Save KYC Information'}
          </button>
        </div>
      </form>
    </div>
  );
}

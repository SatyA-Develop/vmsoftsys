'use client';

import React, { useState, useEffect } from 'react';
import { LuUserCheck, LuSearch, LuExternalLink, LuCreditCard, LuFileImage, LuX, LuCircleCheck, LuArrowRight } from 'react-icons/lu';
import { useToast } from '@/components/ui/Toast';
import { getAdminKYCList } from '@/lib/wordpress';
import PageLoader from '@/components/ui/PageLoader';
import styles from './adminKyc.module.css';

interface KYCRecord {
  id: number;
  name: string;
  email: string;
  vms_id: string;
  has_kyc: boolean;
  details: {
    bank_name: string;
    account_number: string;
    ifsc_code: string;
    branch_name: string;
    account_holder: string;
    aadhar_front_url: string;
    aadhar_back_url: string;
    pan_front_url: string;
  };
}

export default function AdminKYCPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<KYCRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<KYCRecord | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    try {
      const token = localStorage.getItem('token');
      const data = await getAdminKYCList(token || undefined);
      setRecords(data);
    } catch (error) {
      console.error('Error fetching KYC list:', error);
      showToast('error', 'Failed to load KYC records');
    } finally {
      setLoading(false);
    }
  };

  const filteredRecords = records.filter(r => {
    const matchesSearch = 
      r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.vms_id?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (statusFilter === 'pending') return matchesSearch && !r.has_kyc;
    if (statusFilter === 'submitted') return matchesSearch && r.has_kyc;
    return matchesSearch;
  });

  if (loading) return <PageLoader isLoading={true} />;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1>KYC Verification</h1>
          <p>Review and verify employee identification and banking information.</p>
        </div>
        <LuUserCheck size={32} />
      </header>

      <div className={styles.controls}>
        <div className={styles.searchBar}>
          <LuSearch size={20} />
          <input 
            type="text" 
            placeholder="Search by name or Employee ID..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className={styles.filterTabs}>
          {['all', 'submitted', 'pending'].map(f => (
            <button 
              key={f}
              className={`${styles.tab} ${statusFilter === f ? styles.activeTab : ''}`}
              onClick={() => setStatusFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
              {f === 'submitted' && <span className={styles.badge}>{records.filter(r=>r.has_kyc).length}</span>}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.userGrid}>
        {filteredRecords.map(user => (
          <div 
            key={user.id} 
            className={`${styles.userCard} glass`}
            onClick={() => setSelectedUser(user)}
          >
            <div className={styles.cardHeader}>
              <div className={styles.avatarMini}>{user.name.charAt(0)}</div>
              <div className={styles.userInfo}>
                <h3>{user.name}</h3>
                <p>VMS-{user.id}</p>
              </div>
              {user.has_kyc ? (
                <span className={styles.statusBadge} style={{backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981'}}>
                  <LuCircleCheck size={14} /> Submitted
                </span>
              ) : (
                <span className={styles.statusBadge} style={{backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444'}}>
                  Pending
                </span>
              )}
            </div>
            <div className={styles.cardFooter}>
              <span>View Details</span>
              <LuArrowRight size={16} />
            </div>
          </div>
        ))}
      </div>

      {selectedUser && (
        <div className={styles.modalOverlay} onClick={() => setSelectedUser(null)}>
          <div className={`${styles.modal} glass`} onClick={e => e.stopPropagation()}>
            <header className={styles.modalHeader}>
              <div className={styles.modalTitle}>
                <div className={styles.avatarLarge}>{selectedUser.name.charAt(0)}</div>
                <div>
                  <h2>{selectedUser.name}</h2>
                  <p>{selectedUser.email} • VMS-{selectedUser.id}</p>
                </div>
              </div>
              <button 
                className={styles.closeBtn}
                onClick={() => setSelectedUser(null)}
              >
                <LuX size={24} />
              </button>
            </header>

            <div className={styles.modalContent}>
              {!selectedUser.has_kyc ? (
                <div className={styles.emptyDetails}>
                  <LuFileImage size={48} />
                  <p>This user has not submitted any KYC documentation yet.</p>
                </div>
              ) : (
                <>
                  <section className={styles.modalSection}>
                    <div className={styles.sectionHeader}>
                      <LuCreditCard />
                      <h3>Bank Details</h3>
                    </div>
                    <div className={styles.bankInfoGrid}>
                      <div className={styles.infoItem}>
                        <label>Account Holder</label>
                        <p>{selectedUser.details.account_holder || 'N/A'}</p>
                      </div>
                      <div className={styles.infoItem}>
                        <label>Bank Name</label>
                        <p>{selectedUser.details.bank_name || 'N/A'}</p>
                      </div>
                      <div className={styles.infoItem}>
                        <label>Account Number</label>
                        <p>{selectedUser.details.account_number || 'N/A'}</p>
                      </div>
                      <div className={styles.infoItem}>
                        <label>IFSC Code</label>
                        <p>{selectedUser.details.ifsc_code || 'N/A'}</p>
                      </div>
                      <div className={styles.infoItem}>
                        <label>Branch</label>
                        <p>{selectedUser.details.branch_name || 'N/A'}</p>
                      </div>
                    </div>
                  </section>

                  <section className={styles.modalSection}>
                    <div className={styles.sectionHeader}>
                      <LuFileImage />
                      <h3>Documents</h3>
                    </div>
                    <div className={styles.docGrid}>
                      {[
                        { label: 'Aadhar Front', url: selectedUser.details.aadhar_front_url },
                        { label: 'Aadhar Back', url: selectedUser.details.aadhar_back_url },
                        { label: 'PAN Card', url: selectedUser.details.pan_front_url }
                      ].map((doc, idx) => (
                        <div key={idx} className={styles.docCard}>
                          <label>{doc.label}</label>
                          {doc.url ? (
                            <div className={styles.docPreview}>
                              <img src={doc.url} alt={doc.label} />
                              <a href={doc.url} target="_blank" rel="noopener noreferrer" className={styles.zoomBtn}>
                                <LuExternalLink size={14} />
                              </a>
                            </div>
                          ) : (
                            <div className={styles.noDoc}>Not provided</div>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

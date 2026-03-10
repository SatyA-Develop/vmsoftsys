'use client';

import React, { useState, useEffect } from 'react';
import { LuSettings as SettingsIcon, LuBell, LuLock, LuEye, LuGlobe, LuUser, LuMail, LuSave, LuCamera } from 'react-icons/lu';
import { updateUserProfile } from '@/lib/wordpress';
import { useToast } from '@/components/ui/Toast';
import ResetPasswordForm from '@/components/ResetPasswordForm';
import { useUser } from '@/context/UserContext';
import { useLanguage } from '@/context/LanguageContext';
import styles from './settings.module.css';

export default function SettingsPage() {
  const { showToast } = useToast();
  const { user, updateUser } = useUser();
  const { language: currentLanguage, setLanguage: updateGlobalLanguage, t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  // Settings State
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [taskUpdates, setTaskUpdates] = useState(true);
  const [publicProfile, setPublicProfile] = useState(false);
  const [language, setLanguage] = useState('en-US');

  // Profile State  
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [bio, setBio] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (user) {
      const nameParts = (user.name || '').split(' ');
      setFirstName(user.first_name || nameParts[0] || '');
      setLastName(user.last_name || nameParts.slice(1).join(' ') || '');
      setEmail(user.email || '');
      setBio(user.description || '');
      setProfileImage(user.profile_image_url || user.avatar_url || '');
    }

    // Load saved preferences from localStorage
    const savedPrefs = localStorage.getItem('userPreferences');
    if (savedPrefs) {
      const prefs = JSON.parse(savedPrefs);
      setEmailNotifications(prefs.emailNotifications ?? true);
      setTaskUpdates(prefs.taskUpdates ?? true);
      setLanguage(prefs.language || currentLanguage || 'en-US');
    } else {
      setLanguage(currentLanguage);
    }
  }, []);

  const savePreferences = () => {
    updateGlobalLanguage(language);
    const preferences = {
      emailNotifications,
      taskUpdates,
      language
    };
    localStorage.setItem('userPreferences', JSON.stringify(preferences));
    showToast('success', 'Preferences saved successfully!');
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const token = localStorage.getItem('token') || undefined;
      const res = await (await import('@/lib/wordpress')).uploadMedia(file, token);
      setProfileImage(res.source_url);
      showToast('success', 'Image uploaded! Remember to save profile.');
    } catch (error) {
      console.error(error);
      showToast('error', 'Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('token') || undefined;
      const result = await updateUserProfile({
        id: user.id,
        name: `${firstName} ${lastName}`.trim(),
        email: email,
        description: bio,
        profile_image_url: profileImage
      }, token);

      // Update context (and local storage via context)
      updateUser({
        first_name: firstName,
        last_name: lastName,
        email,
        description: bio,
        name: `${firstName} ${lastName}`.trim(),
        profile_image_url: profileImage,
        avatar_url: profileImage
      });

      showToast('success', 'Profile updated successfully!');
    } catch (error) {
      console.error(error);
      showToast('error', 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      {/* ... header remains same ... */}
      <header className={styles.header}>
        <h1 className={styles.title}>{t('settings.title').split(' ')[0]} <span className="gradient-text">{t('settings.title').split(' ')[1]}</span></h1>
        <p className={styles.subtitle}>{t('settings.subtitle')}</p>
      </header>

      {/* Profile Section */}
      <section className={`${styles.settingCard} glass`} style={{ marginBottom: '2rem' }}>
        <div className={styles.cardHeader}>
          <LuUser size={24} className={styles.icon} />
          <div>
            <h3>{t('settings.profile')}</h3>
            <p>Update your personal information</p>
          </div>
        </div>
        <form onSubmit={handleProfileUpdate}>
          <div className={styles.cardBody}>
            <div className={styles.avatarSection}>
              <div className={styles.avatarWrapper}>
                {profileImage ? (
                  <img src={profileImage} alt="Profile" className={styles.avatarPreview} />
                ) : (
                  <div className={styles.avatarPlaceholder}>{user?.name?.charAt(0) || 'U'}</div>
                )}
                <label className={styles.uploadOverlay}>
                  <LuCamera size={20} />
                  <input type="file" hidden accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                </label>
              </div>
              <div className={styles.avatarInfo}>
                <h4>Profile Photo</h4>
                <p>{uploading ? 'Uploading...' : 'Click the camera icon to update your photo'}</p>
              </div>
            </div>

            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label>First Name</label>
                <input 
                  type="text" 
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className={styles.input}
                  placeholder="John"
                />
              </div>
              <div className={styles.formGroup}>
                <label>Last Name</label>
                <input 
                  type="text" 
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className={styles.input}
                  placeholder="Doe"
                />
              </div>
            </div>

            <div className={styles.formGroup} style={{ marginBottom: '1.5rem' }}>
              <label>Email Address</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={styles.input}
                placeholder="john@example.com"
              />
            </div>

            <div className={styles.formGroup}>
              <label>Bio / Description</label>
              <textarea 
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className={styles.textarea}
                placeholder="Tell us about yourself..."
              />
            </div>

            <button 
              type="submit" 
              className={styles.saveBtn}
              disabled={loading}
            >
              <LuSave size={18} />
              {loading ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </section>

      <div className={styles.settingsGrid}>
        {/* Notifications */}
        <section className={`${styles.settingCard} glass`}>
          <div className={styles.cardHeader}>
            <LuBell size={24} className={styles.icon} />
            <div>
              <h3>{t('settings.notifications')}</h3>
              <p>Choose when and how you want to be notified.</p>
            </div>
          </div>
          <div className={styles.cardBody}>
            <div className={styles.settingItem}>
              <span>Email Notifications</span>
              <label className={styles.switch}>
                <input 
                  type="checkbox" 
                  checked={emailNotifications}
                  onChange={(e) => setEmailNotifications(e.target.checked)}
                />
                <span className={styles.slider}></span>
              </label>
            </div>
            <div className={styles.settingItem}>
              <span>Task Updates</span>
              <label className={styles.switch}>
                <input 
                  type="checkbox" 
                  checked={taskUpdates}
                  onChange={(e) => setTaskUpdates(e.target.checked)}
                />
                <span className={styles.slider}></span>
              </label>
            </div>
          </div>
        </section>

        {/* Security */}
        <section className={`${styles.settingCard} glass`}>
          <div className={styles.cardHeader}>
            <LuLock size={24} className={styles.icon} />
            <div>
              <h3>{t('settings.security')}</h3>
              <p>Keep your account secure.</p>
            </div>
          </div>
          <div className={styles.cardBody}>
            <button 
              className={styles.actionBtn}
              onClick={() => setShowPasswordModal(true)}
            >
              Change Password
            </button>
            <button className={styles.actionBtn} style={{ opacity: 0.5 }}>
              Enable Two-Factor Auth <span style={{ fontSize: '0.75rem' }}>(Coming Soon)</span>
            </button>
          </div>
        </section>

        {/* Language & Region */}
        <section className={`${styles.settingCard} glass`}>
          <div className={styles.cardHeader}>
            <LuGlobe size={24} className={styles.icon} />
            <div>
              <h3>{t('settings.language')}</h3>
              <p>Set your native language and timezone.</p>
            </div>
          </div>
          <div className={styles.cardBody}>
            <select 
              className={styles.select}
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="en-US">English (US)</option>
              <option value="en-GB">English (UK)</option>
              <option value="hi-IN">Hindi</option>
              <option value="es-ES">Spanish</option>
              <option value="fr-FR">French</option>
            </select>
          </div>
        </section>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem' }}>
        <button 
          className={styles.saveBtn} 
          onClick={savePreferences}
          style={{ width: '250px' }}
        >
          <LuSave size={20} /> Update All Settings
        </button>
      </div>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className={styles.modalOverlay}>
          <div className={`${styles.modal} glass`}>
            <div className={styles.modalHeader}>
              <h2>Change Password</h2>
              <button 
                className={styles.closeBtn} 
                onClick={() => setShowPasswordModal(false)}
              >
                ×
              </button>
            </div>
            <ResetPasswordForm />
          </div>
        </div>
      )}
    </div>
  );
}

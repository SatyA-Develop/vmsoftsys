'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { LuUser, LuMail, LuBriefcase, LuAward, LuPencil, LuSave, LuCamera, LuLoaderCircle } from 'react-icons/lu';
import { updateUser as updateWordpressUser, getUserProfile, uploadMedia, updateUserProfile, updateUserRole, getWorksheets, getUserTasks } from '@/lib/wordpress';
import { useUser } from '@/context/UserContext';
import { useToast } from '@/components/ui/Toast';
import styles from '../employee.module.css';
import { LuClipboardList, LuCircleCheck, LuClock } from 'react-icons/lu';

function EmployeeProfileContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const { showToast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [worksheets, setWorksheets] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  
  const { user: currentUser, updateUser: updateContextUser } = useUser();
  const [viewerRole, setViewerRole] = useState<string>('');
  const [isSelf, setIsSelf] = useState(false);
  const [selectedRole, setSelectedRole] = useState('');

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
     const file = e.target.files?.[0];
     if (!file || !id) return;

     setUploading(true);
     try {
       const token = localStorage.getItem('token') || undefined;
       const mediaRes = await uploadMedia(file, token);
       
       if (mediaRes.id) {
         await updateUserProfile({
           id: parseInt(id),
           avatar_id: mediaRes.id
         }, token);
         
         setProfile((prev: any) => ({ 
           ...prev, 
           profile_image_url: mediaRes.source_url 
         }));
         
         // Update context so the sidebar reflects the new image immediately
         if (isSelf) {
             updateContextUser({ 
                 avatar_url: mediaRes.source_url,
                 profile_image_url: mediaRes.source_url 
             });
         }
         
         showToast('success', 'Profile picture updated!');
       }
     } catch (err) {
       console.error('Upload error:', err);
       showToast('error', 'Failed to upload image');
     } finally {
       setUploading(false);
     }
  };

  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      try {
        const userStr = localStorage.getItem('user');
        const user = userStr ? JSON.parse(userStr) : null;
        if(user) {
          setViewerRole(user.role);
          setIsSelf(parseInt(id) === user.id);
        }

        const token = localStorage.getItem('token') || undefined;
        
        const [profileData, worksheetData, taskData] = await Promise.all([
          getUserProfile(id, token),
          getWorksheets(parseInt(id), token),
          getUserTasks(id, token)
        ]);
        
        setProfile({
          id: profileData.id,
          name: profileData.name,
          role: profileData.role || 'Member',
          description: profileData.description || 'No description provided.',
          profile_image_url: profileData.avatar_url || '',
          employee_id: profileData.employee_id || `VMS-2026-${profileData.id.toString().padStart(3, '0')}`,
          job_title: profileData.job_title || profileData.job_profile || 'Team Member',
          joining_date: profileData.joining_date || '2026-01-01',
          awards: profileData.awards || []
        });
        setSelectedRole(profileData.role || 'employee');
        setWorksheets(Array.isArray(worksheetData) ? worksheetData : []);
        setTasks(Array.isArray(taskData) ? taskData : []);

      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleSave = async () => {
    if (!id) return;
    try {
      const token = localStorage.getItem('token') || undefined;
      
      // Update basic info and meta fields
      await Promise.all([
        updateWordpressUser(parseInt(id), {
          description: profile.description,
        }, token),
        updateUserProfile({
            id: parseInt(id),
            job_title: profile.job_title,
            employee_id: profile.employee_id
        }, token)
      ]);

      if (isSelf) {
          updateContextUser({ 
              description: profile.description,
              name: profile.name
          });
      }
      
      setIsEditing(false);
      showToast('success', 'Profile updated successfully!');
    } catch (err) {
      showToast('error', 'Error updating profile');
    }
  };

  const handleRoleUpdate = async () => {
      if (!id) return;
      try {
          const token = localStorage.getItem('token') || undefined;
          await updateUserRole(id, selectedRole, token);
          setProfile((prev: any) => ({ ...prev, role: selectedRole }));
          showToast('success', 'User role updated successfully');
      } catch (err) {
          showToast('error', 'Failed to update role');
      }
  };

  if (loading) return (
    <div className={styles.loadingContainer}>
      <LuLoaderCircle size={40} className={styles.spinner} />
      <p>Loading profile...</p>
    </div>
  );

  if (error || !id) return (
    <div className={styles.errorContainer}>
      <h2>Error</h2>
      <p>{error || 'No employee ID provided'}</p>
    </div>
  );

  return (
    <div className={styles.container}>
      <div className={`${styles.profileCard} glass`}>
        <div className={styles.avatarArea}>
          <div className={styles.avatarWrapper}>
            {profile.profile_image_url ? (
              <img src={profile.profile_image_url} className={styles.profileImg} alt="Profile" />
            ) : (
              <div className={styles.avatar}>{profile.name.charAt(0)}</div>
            )}
            {isEditing && (
              <div 
                className={styles.cameraOverlay}
                onClick={() => document.getElementById('profile-upload')?.click()}
              >
                {uploading ? <LuLoaderCircle className="animate-spin" /> : <LuCamera size={20} />}
                <input 
                  type="file" 
                  id="profile-upload" 
                  hidden 
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                />
              </div>
            )}
          </div>
        </div>

        <div className={styles.infoArea}>
          {isEditing ? (
            <input 
              className={styles.nameInput}
              value={profile.name} 
              onChange={(e) => setProfile({...profile, name: e.target.value})} 
            />
          ) : (
            <h1 className={styles.name}>{profile.name}</h1>
          )}
          
          {isEditing ? (
            <input 
              className={styles.roleInput}
              value={profile.job_title} 
              onChange={(e) => setProfile({...profile, job_title: e.target.value})} 
            />
          ) : (
            <p className={styles.role}>{profile.job_title}</p>
          )}

          <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
             {isEditing ? (
               <input 
                 className={styles.empIdBadge}
                 value={profile.employee_id}
                 onChange={(e) => setProfile({...profile, employee_id: e.target.value})}
               />
             ) : (
               <p className={styles.empIdBadge}>ID: {profile.employee_id}</p>
             )}
             <p className={styles.empIdBadge} style={{ background: 'rgba(52, 211, 153, 0.1)', color: '#10b981', borderColor: 'rgba(52, 211, 153, 0.2)' }}>
               Joined: {new Date(profile.joining_date).toLocaleDateString()}
             </p>
          </div>
          
          {(isSelf || viewerRole === 'administrator') && (
            <button className={styles.editBtn} onClick={() => isEditing ? handleSave() : setIsEditing(true)}>
              {isEditing ? <LuSave size={18} /> : <LuPencil size={18} />}
              <span>{isEditing ? 'Save Changes' : 'Edit Profile'}</span>
            </button>
          )}
        </div>
      </div>

        <div className={styles.details}>
          {viewerRole === 'administrator' && !isSelf && (
              <div className={`${styles.section} glass`} style={{marginBottom: '1rem', border: '1px solid rgba(31,136,201,0.3)'}}>
                  <h3><LuBriefcase size={18} /> Manage Access & Role</h3>
                  <div style={{display:'flex', gap:'1rem', alignItems:'center', marginTop:'1rem'}}>
                      <select 
                        value={selectedRole} 
                        onChange={(e) => setSelectedRole(e.target.value)}
                        className={styles.input}
                        style={{padding: '0.5rem', borderRadius: '5px', border: '1px solid #ccc', flex: 1}}
                      >
                          <option value="employee">Employee</option>
                          <option value="contributor">Contributor (Blogs)</option>
                          <option value="hr_management">HR Admin</option>
                          <option value="administrator">Administrator</option>
                      </select>
                      <button 
                        onClick={handleRoleUpdate}
                        className={styles.editBtn} 
                        style={{width: 'auto', padding: '0.5rem 1rem'}}
                      >
                          Update Role
                      </button>
                  </div>
              </div>
          )}

          <div className={styles.section}>
            <h3><LuBriefcase size={18} /> About Me</h3>
            {isEditing ? (
              <div className={styles.editGroups}>
                <textarea 
                  value={profile.description}
                  onChange={(e) => setProfile({...profile, description: e.target.value})}
                  className={styles.textarea}
                  placeholder="Tell us about yourself..."
                />
              </div>
            ) : (
              <p>{profile.description}</p>
            )}
          </div>

          {(isSelf || viewerRole === 'administrator' || viewerRole === 'hr_management') && (
            <div className={styles.section}>
               <h3><LuClipboardList size={18} /> Worksheet History</h3>
               {worksheets.length === 0 ? (
                 <p className={styles.mutedText}>No worksheets submitted yet.</p>
               ) : (
                 <div className={styles.tableWrapper}>
                   <table className={styles.table}>
                     <thead>
                       <tr>
                         <th>Date</th>
                         <th>Title</th>
                         <th>Hours</th>
                       </tr>
                     </thead>
                     <tbody>
                       {worksheets.slice(0, 5).map((ws: any) => (
                         <tr key={ws.id}>
                           <td>{new Date(ws.date || ws.date_lowercased).toLocaleDateString()}</td>
                           <td>{ws.title.rendered}</td>
                           <td>{ws.meta?.total_hours || ws.total_hours || '-'}</td>
                         </tr>
                       ))}
                     </tbody>
                   </table>
                 </div>
               )}
            </div>
          )}

          {(isSelf || viewerRole === 'administrator' || viewerRole === 'hr_management') && (
            <div className={styles.section}>
              <h3><LuCircleCheck size={18} /> Assigned Tasks</h3>
              {tasks.length === 0 ? (
                <p className={styles.mutedText}>No tasks assigned yet.</p>
              ) : (
                <div className={styles.taskList}>
                  {tasks.slice(0, 5).map((task: any) => (
                    <div key={task.id} className={styles.taskItem}>
                       <div className={styles.taskTitle}>{task.title.rendered}</div>
                       <div className={styles.taskStatus}>
                          <LuClock size={14} /> {task.phase || task.task_status || 'Pending'}
                       </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {profile.awards && profile.awards.length > 0 && (
            <div className={styles.section}>
              <h3><LuAward size={18} /> Awards & Recognitions</h3>
              <div className={styles.badgeList}>
                {profile.awards.map((award: string, i: number) => (
                  <span key={i} className={styles.badge}>{award}</span>
                ))}
              </div>
            </div>
          )}
      </div>
    </div>
  );
}

export default function EmployeeProfile() {
  return (
    <Suspense fallback={<div>Loading profile...</div>}>
      <EmployeeProfileContent />
    </Suspense>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { 
  LuPlus, 
  LuPencil, 
  LuTrash2, 
  LuSearch, 
  LuX, 
  LuUserPlus, 
  LuLoaderCircle,
  LuMail,
  LuUser,
  LuShield,
  LuKey
} from 'react-icons/lu';
import { getUsers, manageUser } from '@/lib/wordpress';
import PasswordInput from '@/components/ui/PasswordInput';
import { useToast } from '@/components/ui/Toast';
import styles from '../../content/content.module.css';
import { customConfirm } from '@/components/ui/ConfirmDialog';

interface UserData {
  id: number;
  username: string;
  name: string;
  first_name: string;
  last_name: string;
  email: string;
  roles: string[];
  description: string;
  job_profile?: string;
  job_title?: string;
}

const AVAILABLE_ROLES = [
  { id: 'administrator', label: 'Administrator' },
  { id: 'hr_management', label: 'HR Admin' },
  { id: 'editor', label: 'Editor' },
  { id: 'author', label: 'Author' },
  { id: 'contributor', label: 'Contributor' },
  { id: 'employee', label: 'Employee' },
  { id: 'subscriber', label: 'Subscriber' },
];

export default function UserManagement() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Form states
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRoles, setSelectedRoles] = useState<string[]>(['subscriber']);
  const [description, setDescription] = useState('');
  const [jobProfile, setJobProfile] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      const data = await getUsers(user?.token || localStorage.getItem('token') || undefined);
      setUsers(data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (user: UserData | null = null) => {
    if (user) {
      setEditingUser(user);
      setUsername(user.username);
      setEmail(user.email);
      setFirstName(user.first_name);
      setLastName(user.last_name);
      setSelectedRoles(user.roles || []);
      setDescription(user.description || '');
      setJobProfile(user.job_profile || user.job_title || '');
      setPassword(''); // Don't show password
    } else {
      setEditingUser(null);
      setUsername('');
      setEmail('');
      setFirstName('');
      setLastName('');
      setPassword('');
      setSelectedRoles(['subscriber']);
      setDescription('');
      setJobProfile('');
    }
    setIsModalOpen(true);
  };

  const handleRoleToggle = (roleId: string) => {
    setSelectedRoles(prev => 
      prev.includes(roleId) 
        ? prev.filter(r => r !== roleId) 
        : [...prev, roleId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      const userStr = localStorage.getItem('user');
      const adminUser = userStr ? JSON.parse(userStr) : null;
      const token = adminUser?.token;

      const userData: any = {
        id: editingUser?.id,
        username,
        email,
        first_name: firstName,
        last_name: lastName,
        roles: selectedRoles,
        description,
        job_title: jobProfile,
      };

      if (password) userData.password = password;

      const result = await manageUser(
        editingUser ? 'update' : 'create',
        userData,
        token
      );

      if (result.id || result.success) {
        showToast('success', editingUser ? 'User updated successfully' : 'User created successfully');
        setIsModalOpen(false);
        fetchUsers(); // Refresh list in background
      } else if (result.message) {
        showToast('error', result.message);
      }
    } catch (error: any) {
      console.error('Failed to save user:', error);
      showToast('error', error.message || 'Error saving user. Please check your permissions.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (userId: number) => {
    if (!(await customConfirm('Are you sure you want to delete this user?'))) return;

    try {
      const userStr = localStorage.getItem('user');
      const adminUser = userStr ? JSON.parse(userStr) : null;
      // Use current admin's ID for reassign to avoid "Invalid user ID" errors if ID 1 doesn't exist
      const reassignId = adminUser?.id || 1;
      await manageUser('delete', { id: userId, reassign: reassignId }, adminUser?.token);
      showToast('success', 'User deleted successfully');
      fetchUsers();
    } catch (error: any) {
      console.error('Failed to delete user:', error);
      showToast('error', error.message || 'Failed to delete user');
    }
  };

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>User Management</h1>
          <p className={styles.subtitle}>Add and manage portal users and their roles</p>
        </div>
        <button className={styles.addButton} onClick={() => handleOpenModal()}>
          <LuUserPlus size={20} />
          Add New User
        </button>
      </header>

      <div className={styles.searchBar}>
        <LuSearch size={20} className={styles.searchIcon} />
        <input 
          type="text" 
          placeholder="Search by name, email or username..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <div className={styles.loadingState}>
          <LuLoaderCircle size={40} className="animate-spin" />
          <p>Loading users...</p>
        </div>
      ) : (
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>User</th>
                <th>Username</th>
                <th>Position</th>
                <th>Roles</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div className={styles.userAvatar}>
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600 }}>{user.name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>{user.username}</td>
                  <td>
                    <div style={{ fontWeight: 500, color: 'var(--primary-blue)' }}>
                      {user.job_title || user.job_profile || 'N/A'}
                    </div>
                  </td>
                  <td>
                    {user.roles?.map(role => (
                      <span key={role} className={styles.roleBadge}>{role}</span>
                    ))}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className={`${styles.actionBtn} ${styles.editBtn}`} onClick={() => handleOpenModal(user)} title="Edit User">
                        <LuPencil size={16} />
                      </button>
                      <button className={`${styles.actionBtn} ${styles.deleteBtn}`} onClick={() => handleDelete(user.id)} title="Delete User">
                        <LuTrash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal} style={{ maxWidth: '600px' }}>
            <header className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>{editingUser ? 'Edit User' : 'Create New User'}</h2>
              <button className={styles.closeBtn} onClick={() => setIsModalOpen(false)}>
                <LuX size={24} />
              </button>
            </header>

            {formLoading && (
              <div className={styles.loadingOverlay}>
                <LuLoaderCircle size={40} className="animate-spin" />
              </div>
            )}

            <form className={styles.form} onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div className={styles.formGroup}>
                  <label>Username</label>
                  <input 
                    type="text" 
                    value={username} 
                    onChange={(e) => setUsername(e.target.value)} 
                    placeholder="johndoe"
                    disabled={!!editingUser}
                    required 
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Email Address</label>
                  <input 
                    type="email" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    placeholder="john@example.com"
                    required 
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div className={styles.formGroup}>
                  <label>First Name</label>
                  <input 
                    type="text" 
                    value={firstName} 
                    onChange={(e) => setFirstName(e.target.value)} 
                    placeholder="John"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Last Name</label>
                  <input 
                    type="text" 
                    value={lastName} 
                    onChange={(e) => setLastName(e.target.value)} 
                    placeholder="Doe"
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Job Title / Position</label>
                <input 
                  type="text" 
                  value={jobProfile} 
                  onChange={(e) => setJobProfile(e.target.value)} 
                  placeholder="e.g. Senior Developer"
                />
              </div>

              <div className={styles.formGroup}>
                <label>{editingUser ? 'Change Password (leave blank to keep current)' : 'Password'}</label>
                <PasswordInput 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  placeholder="••••••••"
                  required={!editingUser} 
                  icon={<LuKey size={18} />}
                  className={styles.modalInput}
                />
              </div>

              <div className={styles.formGroup}>
                <label>Assign Roles (Select Multiple)</label>
                <div className={styles.checkboxGroup}>
                  {AVAILABLE_ROLES.map(role => (
                    <label key={role.id} className={styles.checkboxItem}>
                      <input 
                        type="checkbox" 
                        checked={selectedRoles.includes(role.id)} 
                        onChange={() => handleRoleToggle(role.id)}
                      />
                      <span>{role.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Description / Bio</label>
                <textarea 
                  rows={3} 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  placeholder="A short bio about the user..."
                />
              </div>

              <div className={styles.formActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className={styles.submitBtn}>
                  {editingUser ? 'Update User' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

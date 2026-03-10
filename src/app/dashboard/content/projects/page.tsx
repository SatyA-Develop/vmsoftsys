'use client';

import React, { useState, useEffect } from 'react';
import { 
  LuSave, 
  LuCode, 
  LuEye, 
  LuLoaderCircle, 
  LuCopy, 
  LuCheck,
  LuFileJson
} from 'react-icons/lu';
import { getProjectsJson, updateProjectsJson } from '@/lib/wordpress';
import { useToast } from '@/components/ui/Toast';
import styles from '../content.module.css';

const DEFAULT_TEMPLATE = [
  {
    "title": "Healthcare Digital Transformation",
    "slug": "healthcare-digital-transformation",
    "featured_image_url": "/assets/blog1.png",
    "challenge": "The existing system was fragmented across different departments and hospitals, leading to data silos and poor user experience for patients.",
    "solution": "We implemented a centralized React-based dashboard with a Node.js microservices backend, ensuring high availability and HIPAA compliance.",
    "time_taken": "12 Months",
    "technology_used": "React, Node.js, PostgreSQL, AWS, Socket.io",
    "key_results": "2M+ Active Patients, 45% Faster Booking, 99.9% Uptime",
    "short_description": "Comprehensive patient management system and digital healthcare ecosystem.",
    "client": "Apollo Hospitals",
    "year": "2024",
    "category": "Web",
    "website_url": "https://apollohospitals.com"
  }
];

export default function ProjectsJsonManagement() {
  const { showToast } = useToast();
  const [jsonContent, setJsonContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isValidJson, setIsValidJson] = useState(true);

  useEffect(() => {
    fetchJson();
  }, []);

  const fetchJson = async () => {
    try {
      setLoading(true);
      const data = await getProjectsJson();
      // Ensure it's an array for the state
      const projectsArray = Array.isArray(data) ? data : [];
      setJsonContent(JSON.stringify(projectsArray, null, 2));
    } catch (error) {
      console.error('Failed to fetch projects JSON:', error);
      showToast('error', 'Failed to load projects data');
      setJsonContent('[]');
    } finally {
      setLoading(false);
    }
  };

  const handleJsonChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setJsonContent(value);
    
    try {
      if (value.trim() === '') {
        setIsValidJson(true);
      } else {
        JSON.parse(value);
        setIsValidJson(true);
      }
    } catch {
      setIsValidJson(false);
    }
  };

  const handleSave = async () => {
    if (!isValidJson) {
      showToast('error', 'Cannot save invalid JSON code');
      return;
    }

    try {
      setSaving(true);
      const token = localStorage.getItem('token') || undefined;
      let projects = [];
      
      try {
        projects = JSON.parse(jsonContent);
        if (!Array.isArray(projects)) {
          showToast('error', 'JSON must be an array of project objects');
          setSaving(false);
          return;
        }
      } catch (e) {
        showToast('error', 'Invalid JSON syntax');
        setSaving(false);
        return;
      }

      await updateProjectsJson(projects, token);
      showToast('success', 'Projects updated successfully!');
    } catch (error: any) {
      console.error('Failed to save projects:', error);
      showToast('error', error.message || 'Failed to save. Check your permissions.');
    } finally {
      setSaving(false);
    }
  };

  const copyTemplate = () => {
    const template = JSON.stringify(DEFAULT_TEMPLATE, null, 2);
    navigator.clipboard.writeText(template);
    setCopied(true);
    showToast('success', 'Template copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className={styles.loadingState}>
        <LuLoaderCircle size={40} className="animate-spin" />
        <p>Loading projects editor...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Projects JSON Editor</h1>
          <p className={styles.subtitle}>Directly manage projects data via JSON</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button 
            className={`${styles.addButton} ${styles.secondaryButton}`} 
            onClick={copyTemplate}
          >
            {copied ? <LuCheck size={20} /> : <LuCopy size={20} />}
            {copied ? 'Copied!' : 'Copy Template'}
          </button>
          <button 
            className={styles.addButton} 
            onClick={handleSave}
            disabled={saving || !isValidJson}
          >
            {saving ? <LuLoaderCircle size={20} className="animate-spin" /> : <LuSave size={20} />}
            {saving ? 'Saving...' : 'Save Projects'}
          </button>
        </div>
      </header>

      <div className={styles.editorWrapper} style={{ border: !isValidJson ? '1px solid #ef4444' : '1px solid var(--glass-border)' }}>
        <div style={{ 
          padding: '0.75rem 1.5rem', 
          background: 'rgba(0,0,0,0.05)', 
          borderBottom: '1px solid var(--glass-border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            <LuFileJson size={16} />
            PROJECTS_DATA.JSON
          </div>
          {!isValidJson && (
            <span style={{ color: '#ef4444', fontSize: '0.8rem', fontWeight: 600 }}>
              Invalid JSON Syntax
            </span>
          )}
        </div>
        <textarea
          className={styles.textEditor}
          value={jsonContent}
          onChange={handleJsonChange}
          placeholder="[ { ... } ]"
          spellCheck={false}
          style={{ minHeight: '600px', outline: 'none' }}
        />
      </div>

      <div style={{ marginTop: '2rem', padding: '1.5rem', background: 'rgba(59, 130, 246, 0.05)', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <LuCode size={18} /> Schema Guide
        </h3>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
          Your JSON should be an <strong>array of objects</strong>. Required fields for display:
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.5rem', fontSize: '0.85rem' }}>
          <code>• title</code>
          <code>• slug</code>
          <code>• featured_image_url</code>
          <code>• challenge</code>
          <code>• solution</code>
          <code>• time_taken</code>
          <code>• technology_used</code>
          <code>• key_results</code>
          <code>• short_description</code>
          <code>• client</code>
          <code>• year</code>
          <code>• category</code>
          <code>• website_url</code>
        </div>
      </div>
    </div>
  );
}

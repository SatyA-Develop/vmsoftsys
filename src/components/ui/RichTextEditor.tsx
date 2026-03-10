'use client';

import React, { useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { LuEye, LuCode } from 'react-icons/lu';
import 'react-quill-new/dist/quill.snow.css';
import styles from '@/app/dashboard/content/content.module.css';

const ReactQuill = dynamic(() => import('react-quill-new'), { 
  ssr: false,
  loading: () => <div className="animate-pulse bg-gray-200 h-64 rounded-md"></div>
});

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({ value, onChange, placeholder }) => {
  const [mode, setMode] = useState<'visual' | 'text'>('visual');

  const modules = useMemo(() => ({
    toolbar: [
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'script': 'sub'}, { 'script': 'super' }],
      [{ 'indent': '-1'}, { 'indent': '+1' }],
      [{ 'direction': 'rtl' }],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'align': [] }],
      ['link', 'image', 'video', 'table'],
      ['blockquote', 'code-block'],
      ['clean']
    ],
    table: true,
  }), []);

  const formats = [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'list',
    'script',
    'indent', 'direction',
    'color', 'background',
    'align',
    'link', 'image', 'video',
    'blockquote', 'code-block',
    'table'
  ];

  return (
    <div className={styles.richEditorContainer}>
      <div className={styles.editorModeToggle}>
        <button 
          type="button"
          onClick={() => setMode('visual')}
          className={`${styles.modeToggleBtn} ${mode === 'visual' ? styles.active : ''}`}
        >
          <LuEye size={16} />
          Visual
        </button>
        <button 
          type="button"
          onClick={() => setMode('text')}
          className={`${styles.modeToggleBtn} ${mode === 'text' ? styles.active : ''}`}
        >
          <LuCode size={16} />
          Text
        </button>
      </div>

      <div className={styles.editorWrapper}>
        {mode === 'visual' ? (
          <ReactQuill 
            theme="snow"
            value={value}
            onChange={onChange}
            modules={modules}
            formats={formats}
            placeholder={placeholder}
          />
        ) : (
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className={styles.textEditor}
          />
        )}
      </div>
    </div>
  );
};

export default RichTextEditor;

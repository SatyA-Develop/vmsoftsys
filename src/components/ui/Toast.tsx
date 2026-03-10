'use client';

import React, { useState, useEffect, createContext, useContext } from 'react';
import { LuCircleCheck, LuCircleAlert, LuInfo, LuX } from 'react-icons/lu';
import styles from './toast.module.css';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: number;
  type: ToastType;
  message: string;
}

interface ToastContextType {
  showToast: (type: ToastType, message: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within a ToastProvider');
  return context;
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = (type: ToastType, message: string) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  const removeToast = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className={styles.toastContainer}>
        {toasts.map((toast) => (
          <div key={toast.id} className={`${styles.toast} ${styles[toast.type]} glass`}>
            <div className={styles.icon}>
              {toast.type === 'success' && <LuCircleCheck size={20} />}
              {toast.type === 'error' && <LuCircleAlert size={20} />}
              {toast.type === 'info' && <LuInfo size={20} />}
            </div>
            <div className={styles.message}>{toast.message}</div>
            <button className={styles.closeBtn} onClick={() => removeToast(toast.id)}>
              <LuX size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

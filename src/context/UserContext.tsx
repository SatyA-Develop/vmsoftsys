'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

interface User {
  id: number;
  name: string;
  email: string;
  first_name?: string;
  last_name?: string;
  description?: string;
  avatar_url?: string;
  profile_image_url?: string;
  role?: string;
}

interface UserContextType {
  user: User | null;
  loading: boolean;
  updateUser: (userData: Partial<User>) => void;
  refreshUser: () => Promise<void>;
  logout: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error('Failed to parse user from localStorage');
        localStorage.removeItem('user');
        setUser(null);
      }
    } else {
      setUser(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadUser();
    
    // Listen for storage events (other tabs)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'user') {
        loadUser();
      }
    };
    
    // Listen for custom events (same tab)
    const handleCustomUpdate = () => {
      loadUser();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('userUpdate', handleCustomUpdate);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('userUpdate', handleCustomUpdate);
    };
  }, [loadUser]);

  const updateUser = (userData: Partial<User>) => {
    const storedUser = localStorage.getItem('user');
    let currentUser = user;
    
    if (!currentUser && storedUser) {
      currentUser = JSON.parse(storedUser);
    }

    if (currentUser) {
      const updated = { ...currentUser, ...userData };
      localStorage.setItem('user', JSON.stringify(updated));
      setUser(updated);
      
      // Dispatch custom event for same-tab updates
      window.dispatchEvent(new Event('userUpdate'));
    }
  };

  const refreshUser = async () => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (!storedUser || !token) return;

    try {
      const parsed = JSON.parse(storedUser);
      const { getUserProfile } = await import('@/lib/wordpress');
      const latestUser = await getUserProfile(parsed.id, token);
      
      if (latestUser) {
        updateUser({
          name: latestUser.name,
          email: latestUser.email,
          avatar_url: latestUser.avatar_url,
          profile_image_url: latestUser.avatar_url,
          role: latestUser.role,
        });
      }
    } catch (err) {
      console.error('User context sync failed:', err);
    }
  };

  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    window.dispatchEvent(new Event('userUpdate'));
  };

  return (
    <UserContext.Provider value={{ user, loading, updateUser, refreshUser, logout }}>
      {children}
    </UserContext.Provider>
  );
};

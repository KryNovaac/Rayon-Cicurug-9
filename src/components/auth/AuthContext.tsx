import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../../lib/api';

interface UserProfile {
  _id: string;
  id: string; // for compatibility
  uid: string; // for compatibility
  name: string;
  role: 'student' | 'teacher' | 'admin';
  nis?: string;
  batch?: number;
  major?: string;
  isApproved: boolean;
  photoURL?: string;
  [key: string]: any;
}

interface AuthContextType {
  user: any | null;
  profile: UserProfile | null;
  loading: boolean;
  login: (token: string, user: any) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({ 
  user: null, 
  profile: null, 
  loading: true,
  login: () => {},
  logout: () => {}
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const data = await api.get('/auth/me');
        // Map MongoDB fields to match previous expectations if needed
        const mappedProfile = {
          ...data,
          id: data._id,
          uid: data._id,
          batch: data.batch,
          major: data.major
        };
        setUser(mappedProfile);
        setProfile(mappedProfile);
      } catch (err) {
        localStorage.removeItem('token');
        setUser(null);
        setProfile(null);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const login = (token: string, userData: any) => {
    localStorage.setItem('token', token);
    const mapped = { ...userData, id: userData.id, uid: userData.id };
    setUser(mapped);
    setProfile(mapped);
    fetchProfile(); // refresh full data
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

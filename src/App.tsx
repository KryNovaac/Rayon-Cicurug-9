import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './components/auth/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Feed from './pages/Feed';
import Students from './pages/Students';
import Achievements from './pages/Achievements';
import Activities from './pages/Activities';
import Navbar from './components/layout/Navbar';
import { cn } from './lib/utils';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, profile } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (profile && !profile.isApproved && profile.role === 'student') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-white p-4">
        <div className="max-w-md text-center space-y-4">
          <h1 className="text-2xl font-bold">Akun Belum Disetujui</h1>
          <p className="text-zinc-400">Tunggu admin atau guru menyetujui akun Anda untuk mengakses fitur lengkap.</p>
          <button onClick={() => window.location.reload()} className="px-4 py-2 bg-zinc-800 rounded-lg hover:bg-zinc-700 transition-colors">Cek Status</button>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}

function AppContent() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('theme') as 'dark' | 'light') || 'dark';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light');
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  return (
    <div className={cn(
      "min-h-screen transition-colors duration-300 overflow-x-hidden",
      theme === 'dark' ? "bg-zinc-950 text-zinc-100 dark" : "bg-white text-zinc-900 light"
    )}>
      <Navbar theme={theme} toggleTheme={toggleTheme} />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/feed" element={<Feed />} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="/students" element={<Students />} />
          <Route path="/achievements" element={<Achievements />} />
          <Route path="/activities" element={<Activities />} />
        </Routes>
      </main>
      <footer className="border-t border-zinc-800 py-8 text-center text-zinc-500 text-sm">
        <p>&copy; {new Date().getFullYear()} Rayon Cicurug 9. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

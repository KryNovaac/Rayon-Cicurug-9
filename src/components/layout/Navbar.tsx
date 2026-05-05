import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { 
  GraduationCap, 
  LayoutDashboard, 
  User, 
  LogOut, 
  MessageSquare, 
  Trophy, 
  Users, 
  Sun, 
  Moon, 
  Image as ImageIcon,
  Menu,
  X
} from 'lucide-react';
import { cn } from '../../lib/utils';

export default function Navbar({ theme, toggleTheme }: { theme?: string, toggleTheme?: () => void }) {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  const navLinks = [
    { to: '/students', icon: Users, label: 'Siswa' },
    { to: '/achievements', icon: Trophy, label: 'Prestasi' },
    { to: '/activities', icon: ImageIcon, label: 'Galeri' },
    { to: '/feed', icon: MessageSquare, label: 'Komunitas' },
  ];

  return (
    <nav className="border-b border-zinc-800 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 bg-zinc-100 rounded-lg flex items-center justify-center group-hover:bg-white transition-colors">
                <GraduationCap className="w-5 h-5 text-zinc-950" />
              </div>
              <span className="font-bold text-lg tracking-tight">Cicurug 9</span>
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link key={link.to} to={link.to} className="text-sm font-medium text-zinc-400 hover:text-zinc-100 transition-colors flex items-center gap-1.5">
                <link.icon className="w-4 h-4" /> {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <button
              onClick={toggleTheme}
              className="p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-all"
              title="Ganti Tema"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <div className="hidden md:block h-6 w-px bg-zinc-800" />
            
            {user ? (
              <div className="hidden md:flex items-center gap-3">
                <Link to="/dashboard" className="p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-all">
                  <LayoutDashboard className="w-5 h-5" />
                </Link>
                <div className="h-6 w-px bg-zinc-800" />
                <button
                  onClick={() => navigate('/profile')}
                  className="flex items-center gap-2 hover:bg-zinc-800 p-1.5 pr-3 rounded-full transition-all border border-zinc-800"
                >
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-zinc-800 border border-zinc-700">
                    {profile?.photoURL ? (
                      <img src={profile.photoURL} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-full h-full p-1.5 text-zinc-500" />
                    )}
                  </div>
                  <span className="text-xs font-semibold">{profile?.name.split(' ')[0]}</span>
                </button>
                <button onClick={handleLogout} className="text-zinc-500 hover:text-red-400 transition-colors">
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link to="/login" className="text-sm font-medium px-4 py-2 hover:bg-zinc-800 rounded-lg transition-colors">Login</Link>
                <Link to="/signup" className="text-sm font-medium bg-zinc-100 text-zinc-950 px-4 py-2 rounded-lg hover:bg-white transition-colors">Daftar</Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-zinc-800 bg-zinc-950 px-4 py-6 space-y-6 animate-in slide-in-from-top duration-300">
          <div className="grid grid-cols-2 gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setIsMenuOpen(false)}
                className="flex flex-col items-center gap-2 p-4 bg-zinc-900 rounded-2xl border border-zinc-800 hover:bg-zinc-800 transition-colors"
              >
                <link.icon className="w-6 h-6 text-zinc-400" />
                <span className="text-xs font-semibold">{link.label}</span>
              </Link>
            ))}
          </div>

          <div className="h-px bg-zinc-800 w-full" />

          {user ? (
            <div className="space-y-4">
              <div className="flex items-center gap-4 bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-zinc-800 border border-zinc-700">
                  {profile?.photoURL ? (
                    <img src={profile.photoURL} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-full h-full p-2 text-zinc-500" />
                  )}
                </div>
                <div>
                  <p className="font-bold text-sm">{profile?.name}</p>
                  <p className="text-xs text-zinc-500 uppercase font-mono">{profile?.role}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Link
                  to="/dashboard"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-center gap-2 py-3 bg-zinc-900 rounded-xl border border-zinc-800 text-sm font-bold"
                >
                  <LayoutDashboard className="w-4 h-4" /> Dashboard
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-center gap-2 py-3 bg-zinc-900 rounded-xl border border-zinc-800 text-sm font-bold"
                >
                  <User className="w-4 h-4" /> Profil
                </Link>
              </div>
              <button
                onClick={handleLogout}
                className="w-full py-3 bg-zinc-900 rounded-xl border border-zinc-800 text-sm font-bold text-red-500 flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <Link
                to="/login"
                onClick={() => setIsMenuOpen(false)}
                className="py-3 text-center border border-zinc-800 rounded-xl text-sm font-bold"
              >
                Login
              </Link>
              <Link
                to="/signup"
                onClick={() => setIsMenuOpen(false)}
                className="py-3 text-center bg-zinc-100 text-zinc-950 rounded-xl text-sm font-bold"
              >
                Daftar
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

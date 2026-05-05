import React, { useState } from 'react';
import { useAuth } from '../components/auth/AuthContext';
import { api } from '../lib/api';
import { User, Mail, Shield, Instagram, Linkedin, Camera, Check, Loader2, Save } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Profile() {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  if (!profile) return null;

  const handleUpdateProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name') as string,
      bio: formData.get('bio') as string,
      photoURL: formData.get('photoURL') as string || profile.photoURL,
      socialLinks: {
        instagram: formData.get('instagram') as string,
        linkedin: formData.get('linkedin') as string,
      },
      password: (formData.get('newPassword') as string) || undefined
    };

    try {
      await api.put('/auth/profile', data);
      setSuccess('Profil berhasil diperbaharui!');
      setTimeout(() => setSuccess(''), 3000);
      window.location.reload(); // Quick way to refresh AuthContext
    } catch (err: any) {
      setError(err.message || 'Gagal memperbaharui profil.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 md:py-12 space-y-8 md:space-y-12">
      <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start">
        {/* Sidebar Info */}
        <div className="w-full md:w-80 space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl md:rounded-3xl p-6 text-center space-y-4">
            <div className="relative w-24 h-24 md:w-32 md:h-32 mx-auto">
              <div className="w-full h-full rounded-full overflow-hidden border-4 border-zinc-800 bg-zinc-950">
                <img src={profile.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.nis}`} alt="Avatar" className="w-full h-full object-cover" />
              </div>
              <div className="absolute bottom-0 right-0 p-1.5 md:p-2 bg-zinc-100 rounded-full text-zinc-950 border-4 border-zinc-900">
                <Camera className="w-3 h-3 md:w-4 md:h-4" />
              </div>
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold italic tracking-tight">{profile.name}</h2>
              <p className="text-xs md:text-sm text-zinc-500 font-medium italic">Angkatan {profile.batch}</p>
            </div>
            <div className="flex justify-center gap-3">
              {profile.socialLinks?.instagram && (
                <a href={profile.socialLinks.instagram} target="_blank" rel="noreferrer" className="p-2 bg-zinc-800 rounded-lg hover:bg-zinc-700 transition-colors">
                  <Instagram className="w-5 h-5" />
                </a>
              )}
              {profile.socialLinks?.linkedin && (
                <a href={profile.socialLinks.linkedin} target="_blank" rel="noreferrer" className="p-2 bg-zinc-800 rounded-lg hover:bg-zinc-700 transition-colors">
                  <Linkedin className="w-5 h-5" />
                </a>
              )}
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl md:rounded-3xl p-6 space-y-4">
            <h3 className="text-[10px] md:text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1 italic">Informasi Akademik</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-xs md:text-sm italic">
                <span className="text-zinc-500">NIS</span>
                <span className="font-mono font-medium">{profile.nis}</span>
              </div>
              <div className="flex justify-between text-xs md:text-sm italic">
                <span className="text-zinc-500">Jurusan</span>
                <span className="font-medium">{profile.major}</span>
              </div>
              <div className="flex justify-between text-xs md:text-sm italic">
                <span className="text-zinc-500">Status Akun</span>
                <span className={cn("font-bold px-2 py-0.5 rounded text-[10px] uppercase", profile.isApproved ? "bg-green-500/10 text-green-500" : "bg-yellow-500/10 text-yellow-500")}>
                  {profile.isApproved ? 'Aktif' : 'Menunggu Persetujuan'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="flex-grow w-full bg-zinc-900 border border-zinc-800 rounded-2xl md:rounded-3xl p-6 md:p-8 space-y-6 md:space-y-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h1 className="text-xl md:text-2xl font-bold italic tracking-tight">Pengaturan Akun</h1>
            {success && <div className="text-green-500 text-xs md:text-sm font-bold flex items-center gap-1"><Check className="w-4 h-4" /> {success}</div>}
            {error && <div className="text-red-500 text-xs md:text-sm font-bold">{error}</div>}
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">Nama Lengkap</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input name="name" defaultValue={profile.name} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-12 pr-4 py-3 focus:ring-2 focus:ring-zinc-700 outline-none transition-all" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">Photo URL</label>
                <input name="photoURL" defaultValue={profile.photoURL} placeholder="https://..." className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-zinc-700 outline-none transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">Ganti Password</label>
                <div className="relative">
                  <Shield className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input name="newPassword" type="password" placeholder="Minimal 6 karakter" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-12 pr-4 py-3 focus:ring-2 focus:ring-zinc-700 outline-none transition-all" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">Bio Singkat</label>
              <textarea name="bio" defaultValue={profile.bio} rows={3} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-zinc-700 outline-none transition-all resize-none" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">Instagram URL</label>
                <input name="instagram" defaultValue={profile.socialLinks?.instagram} placeholder="https://instagram.com/u" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-zinc-700 outline-none transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">LinkedIn URL</label>
                <input name="linkedin" defaultValue={profile.socialLinks?.linkedin} placeholder="https://linkedin.com/in/u" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-zinc-700 outline-none transition-all" />
              </div>
            </div>

            <button
              disabled={loading}
              type="submit"
              className="w-full py-4 bg-zinc-100 text-zinc-950 font-bold rounded-2xl hover:bg-white transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-5 h-5" /> Simpan Perubahan</>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

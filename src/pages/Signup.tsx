import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../lib/api';
import { GraduationCap, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { getBatchInfo } from '../lib/batchUtils';

const JURUSAN = ["PPLG", "MPLB", "DKV", "HTL", "TJKT", "KLN"];

export default function Signup() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const batchInfo = getBatchInfo();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    const data = {
      nis: formData.get('nis'),
      name: formData.get('name'),
      major: formData.get('jurusan'),
      email: formData.get('schoolEmail'),
      batch: parseInt(formData.get('angkatan') as string),
      password: formData.get('password'),
    };

    try {
      await api.post('/auth/register', data);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err: any) {
      setError(err.message || 'Pendaftaran gagal.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl p-8 text-center space-y-4">
          <div className="w-16 h-16 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <GraduationCap className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold italic tracking-tight">Pendaftaran Berhasil!</h1>
          <p className="text-zinc-500">Akun Anda telah dibuat. Silakan tunggu persetujuan dari Admin atau Guru sebelum Anda bisa masuk.</p>
          <p className="text-zinc-400 text-sm">Anda akan dialihkan ke halaman login sejenak...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 py-20">
      <div className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-3xl p-8 md:p-12 space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-zinc-100 rounded-2xl mb-4">
            <GraduationCap className="w-6 h-6 text-zinc-950" />
          </div>
          <h1 className="text-3xl font-bold italic tracking-tight">Daftar Akun Siswa</h1>
          <p className="text-zinc-500 text-sm italic italic">Masukan informasi yang diperlukan untuk verifikasi rayon.</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-3 rounded-xl flex items-center gap-3 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">NIS (Nomor Induk Siswa)</label>
              <input name="nis" required type="text" placeholder="1220xxx" className="w-full mt-2 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-zinc-700 outline-none transition-all" />
            </div>
            <div>
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">Nama Lengkap</label>
              <input name="name" required type="text" placeholder="John Doe" className="w-full mt-2 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-zinc-700 outline-none transition-all" />
            </div>
            <div>
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">Jurusan</label>
              <select name="jurusan" required className="w-full mt-2 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-zinc-700 outline-none transition-all appearance-none cursor-pointer">
                {JURUSAN.map(j => <option key={j} value={j}>{j}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">Angkatan</label>
              <select name="angkatan" required className="w-full mt-2 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-zinc-700 outline-none transition-all appearance-none cursor-pointer">
                <option value={batchInfo.grade10}>Angkatan {batchInfo.grade10} (Kelas 10)</option>
                <option value={batchInfo.grade11}>Angkatan {batchInfo.grade11} (Kelas 11)</option>
                <option value={batchInfo.grade12}>Angkatan {batchInfo.grade12} (Kelas 12)</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">Email Sekolah</label>
              <input name="schoolEmail" required type="email" placeholder="john@smkwikrama.sch.id" className="w-full mt-2 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-zinc-700 outline-none transition-all" />
            </div>
            <div>
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">Password</label>
              <input name="password" required type="password" placeholder="••••••••" className="w-full mt-2 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-zinc-700 outline-none transition-all" />
            </div>
          </div>

          <div className="md:col-span-2 pt-4">
            <button
              disabled={loading}
              type="submit"
              className="w-full py-4 bg-zinc-100 text-zinc-950 font-bold rounded-2xl hover:bg-white transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Daftar Akun <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></>}
            </button>
            <p className="text-center mt-6 text-sm text-zinc-500 italic">
              Sudah punya akun? <Link to="/login" className="text-zinc-100 font-semibold hover:underline">Masuk di sini</Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

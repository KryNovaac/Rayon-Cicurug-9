import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../components/auth/AuthContext';
import { GraduationCap, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    const identifier = formData.get('identifier') as string;
    const password = formData.get('password') as string;

    try {
      const { token, user } = await api.post('/auth/login', { identifier, password });
      login(token, user);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Email/NIS atau password salah.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl p-8 space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-zinc-100 rounded-2xl mb-4">
            <GraduationCap className="w-6 h-6 text-zinc-950" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Selamat Datang</h1>
          <p className="text-zinc-500 text-sm">Masuk menggunakan NIS atau Email sekolah Anda.</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-3 rounded-xl flex items-center gap-3 text-sm font-medium animate-shake">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">NIS atau Email Sekolah</label>
            <input name="identifier" required type="text" placeholder="1220xxx atau name@smkwikrama.sch.id" className="w-full mt-2 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-zinc-700 outline-none transition-all" />
          </div>
          
          <div>
            <div className="flex justify-between items-center px-1">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Password</label>
            </div>
            <input name="password" required type="password" placeholder="••••••••" className="w-full mt-2 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:ring-2 focus:ring-zinc-700 outline-none transition-all" />
          </div>

          <button
            disabled={loading}
            type="submit"
            className="w-full py-4 bg-zinc-100 text-zinc-950 font-bold rounded-2xl hover:bg-white transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Masuk Sekarang <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></>}
          </button>
        </form>

        <p className="text-center text-sm text-zinc-500">
          Belum punya akun? <Link to="/signup" className="text-zinc-100 font-semibold hover:underline">Daftar di sini</Link>
        </p>
      </div>
    </div>
  );
}

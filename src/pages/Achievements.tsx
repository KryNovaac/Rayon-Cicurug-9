import React, { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { Trophy, Plus, Medal, Star, Loader2, X } from 'lucide-react';
import { useAuth } from '../components/auth/AuthContext';
import { motion } from 'framer-motion';

export default function Achievements() {
  const { profile } = useAuth();
  const [achievements, setAchievements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  const fetchData = async () => {
    try {
      const data = await api.get('/achievements');
      setAchievements(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!profile) return;
    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get('title'),
      studentName: formData.get('studentName'),
      description: formData.get('description'),
      imageUrl: formData.get('imageUrl') || 'https://picsum.photos/seed/medal/800/600',
      date: formData.get('date'),
      category: formData.get('category'),
    };

    try {
      await api.post('/achievements', data);
      setShowAdd(false);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12 space-y-8 md:space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-2 md:space-y-4">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight italic">Prestasi Siswa</h1>
          <p className="text-sm md:text-base text-zinc-500 italic">Kumpulan kebanggaan dan dedikasi Rayon Cicurug 9.</p>
        </div>
        {(profile?.role === 'admin' || profile?.role === 'teacher') && (
          <button 
            onClick={() => setShowAdd(true)}
            className="w-full md:w-auto px-6 py-3 bg-zinc-100 text-zinc-950 font-bold rounded-2xl hover:bg-white transition-all flex items-center justify-center gap-2 italic tracking-tight"
          >
            <Plus className="w-5 h-5" /> Tambah Prestasi
          </button>
        )}
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-8 relative shadow-2xl"
          >
            <button onClick={() => setShowAdd(false)} className="absolute top-6 right-6 text-zinc-500 hover:text-white transition-colors">
              <X className="w-6 h-6" />
            </button>
            <h2 className="text-2xl font-bold mb-6 italic tracking-tight">Tambah Prestasi Baru</h2>
            <form onSubmit={handleAdd} className="space-y-4 font-mono italic">
              <input name="title" required placeholder="Judul Prestasi (e.g., Juara 1 LKS Web)" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-zinc-700" />
              <input name="studentName" required placeholder="Nama Siswa" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-zinc-700" />
              <input name="date" required type="date" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-zinc-700" />
              <select name="category" required className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-zinc-700">
                <option value="Akademik">Akademik</option>
                <option value="Olahraga">Olahraga</option>
                <option value="Seni">Seni</option>
                <option value="Religius">Religius</option>
              </select>
              <textarea name="description" placeholder="Deskripsi singkat..." rows={3} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-zinc-700 resize-none" />
              <input name="imageUrl" placeholder="URL Gambar (Opsional)" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-zinc-700" />
              <button type="submit" className="w-full py-4 bg-zinc-100 text-zinc-950 font-bold rounded-2xl hover:bg-white transition-all uppercase tracking-widest">Simpan Prestasi</button>
            </form>
          </motion.div>
        </div>
      )}

      {loading ? (
        <div className="py-24 text-center">
          <Loader2 className="w-10 h-10 animate-spin mx-auto text-zinc-800 mb-4" />
          <p className="text-zinc-500 font-mono italic text-xs uppercase tracking-widest">Memuat Prestasi...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {achievements.map((item) => (
             <div key={item._id} className="group bg-zinc-900 border border-zinc-800 rounded-[2.5rem] overflow-hidden hover:border-zinc-700 transition-all flex flex-col shadow-xl">
                <div className="aspect-video relative overflow-hidden">
                   <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                   <div className="absolute top-4 left-4">
                      <div className="bg-white text-zinc-950 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 shadow-2xl">
                        <Star className="w-3 h-3 fill-current" /> {item.category}
                      </div>
                   </div>
                </div>
                <div className="p-8 space-y-4 flex-grow italic">
                   <div className="text-zinc-500 text-xs font-mono font-bold uppercase tracking-widest">{item.date}</div>
                   <h2 className="text-xl font-bold group-hover:text-white transition-colors italic tracking-tight">{item.title}</h2>
                   <div className="flex items-center gap-2 text-zinc-400 font-mono">
                      <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center">
                         <Medal className="w-3 h-3" />
                      </div>
                      <span className="text-sm font-medium">{item.studentName}</span>
                   </div>
                   <p className="text-zinc-500 text-sm line-clamp-2 leading-relaxed">{item.description}</p>
                </div>
             </div>
          ))}
        </div>
      )}
      
      {!loading && achievements.length === 0 && (
        <div className="py-24 text-center border-2 border-dashed border-zinc-900 rounded-[3rem]">
           <Trophy className="w-16 h-16 text-zinc-900 mx-auto mb-4" />
           <p className="text-zinc-500 font-mono font-bold uppercase tracking-widest text-xs italic">Belum ada prestasi tercatat.</p>
        </div>
      )}
    </div>
  );
}

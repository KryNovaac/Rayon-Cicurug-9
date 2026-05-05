import React, { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { Image as ImageIcon, Plus, X, Loader2, Calendar } from 'lucide-react';
import { useAuth } from '../components/auth/AuthContext';
import { motion } from 'framer-motion';

export default function Activities() {
  const { profile } = useAuth();
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  const fetchData = async () => {
    try {
      const data = await api.get('/activities');
      setActivities(data);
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
      description: formData.get('description'),
      imageUrl: formData.get('imageUrl') || 'https://picsum.photos/seed/activity/1200/800',
      date: formData.get('date'),
    };

    try {
      await api.post('/activities', data);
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
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight italic">Galeri Kegiatan</h1>
          <p className="text-sm md:text-base text-zinc-500 italic">Momen berharga dan dokumentasi kegiatan Rayon Cicurug 9.</p>
        </div>
        {(profile?.role === 'admin' || profile?.role === 'teacher') && (
          <button 
            onClick={() => setShowAdd(true)}
            className="w-full md:w-auto px-6 py-3 bg-zinc-100 text-zinc-950 font-bold rounded-2xl hover:bg-white transition-all flex items-center justify-center gap-2 italic tracking-tight shadow-xl"
          >
            <Plus className="w-5 h-5" /> Tambah Kegiatan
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
            <h2 className="text-2xl font-bold mb-6 italic tracking-tight">Tambah Kegiatan Baru</h2>
            <form onSubmit={handleAdd} className="space-y-4 text-zinc-100 font-mono italic">
              <input name="title" required placeholder="Nama Kegiatan" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-zinc-700" />
              <input name="date" required type="date" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-zinc-700" />
              <textarea name="description" placeholder="Deskripsi kegiatan..." rows={3} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-zinc-700 resize-none" />
              <input name="imageUrl" placeholder="URL Foto Kegiatan" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-zinc-700" />
              <button type="submit" className="w-full py-4 bg-zinc-100 text-zinc-950 font-bold rounded-2xl hover:bg-white transition-all uppercase tracking-widest">Simpan Kegiatan</button>
            </form>
          </motion.div>
        </div>
      )}

      {loading ? (
        <div className="py-24 text-center">
          <Loader2 className="w-10 h-10 animate-spin mx-auto text-zinc-800 border-2 border-zinc-800 rounded-full" />
          <p className="text-zinc-500 font-mono italic text-xs uppercase tracking-widest mt-4">Memuat Galeri...</p>
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          {activities.map((activity) => (
            <motion.div 
              key={activity._id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="break-inside-avoid bg-zinc-900 border border-zinc-800 rounded-[2rem] overflow-hidden group hover:border-zinc-700 transition-all flex flex-col shadow-lg"
            >
              <div className="relative aspect-auto select-none">
                <img src={activity.imageUrl} alt={activity.title} className="w-full object-cover group-hover:scale-105 transition-transform duration-700" referrerPolicy="no-referrer" />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-6 flex flex-col justify-end">
                   <p className="text-sm text-zinc-300 line-clamp-3 italic leading-relaxed">{activity.description}</p>
                </div>
              </div>
              <div className="p-6 space-y-2 italic">
                 <div className="flex items-center gap-2 text-zinc-500 text-[10px] font-mono font-bold uppercase tracking-widest">
                   <Calendar className="w-3 h-3" /> {activity.date}
                 </div>
                 <h2 className="text-lg font-bold group-hover:text-white transition-colors tracking-tight italic">{activity.title}</h2>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {!loading && activities.length === 0 && (
        <div className="py-24 text-center border-2 border-dashed border-zinc-900 rounded-[3rem]">
           <ImageIcon className="w-16 h-16 text-zinc-900 mx-auto mb-4" />
           <p className="text-zinc-500 font-mono font-bold uppercase tracking-widest text-xs italic">Belum ada foto kegiatan.</p>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { Search, UserCircle, Instagram, Linkedin, Loader2, GraduationCap } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Students() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'current' | 'alumni'>('current');

  useEffect(() => {
    const fetchStudents = async () => {
      setLoading(true);
      try {
        const data = await api.get('/public/members');
        if (activeTab === 'current') {
          setStudents(data.filter((u: any) => u.role === 'student' && !u.isAlumni));
        } else {
          setStudents(data.filter((u: any) => u.isAlumni));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, [activeTab]);

  const filtered = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.nis?.includes(searchTerm)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-12">
      <div className="space-y-4">
        <h1 className="text-4xl font-bold tracking-tight italic">Keluarga Besar Rayon</h1>
        <p className="text-zinc-500 italic">Menghubungkan seluruh angkatan Rayon Cicurug 9.</p>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex bg-zinc-900 border border-zinc-800 p-1 rounded-2xl w-full md:w-auto font-mono">
          <button 
            onClick={() => setActiveTab('current')}
            className={cn("px-6 py-2 rounded-xl text-sm font-bold transition-all italic", activeTab === 'current' ? "bg-zinc-100 text-zinc-950" : "text-zinc-500 hover:text-zinc-300")}
          >
            Siswa Aktif
          </button>
          <button 
            onClick={() => setActiveTab('alumni')}
            className={cn("px-6 py-2 rounded-xl text-sm font-bold transition-all italic", activeTab === 'alumni' ? "bg-zinc-100 text-zinc-950" : "text-zinc-500 hover:text-zinc-300")}
          >
            Alumni
          </button>
        </div>
        <div className="relative w-full md:w-96 font-mono italic">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari nama atau NIS..."
            className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl pl-12 pr-4 py-3 text-sm focus:ring-2 focus:ring-zinc-700 outline-none transition-all"
          />
        </div>
      </div>

      {loading ? (
        <div className="py-24 text-center">
          <Loader2 className="w-10 h-10 animate-spin mx-auto text-zinc-800 mb-4" />
          <p className="text-zinc-500 font-mono font-bold tracking-widest uppercase text-xs italic">Menyelaraskan Data...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((s) => (
            <div key={s.id} className="bg-zinc-900 border border-zinc-800 rounded-[2rem] p-6 space-y-4 group hover:border-zinc-700 transition-all hover:-translate-y-1 flex flex-col">
              <div className="relative">
                <div className="aspect-square rounded-2xl overflow-hidden bg-zinc-800 border border-zinc-700">
                  <img 
                    src={s.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${s.nis}`} 
                    alt={s.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                {s.isAlumni && (
                  <div className="absolute top-2 right-2 bg-zinc-100 text-zinc-950 p-1.5 rounded-lg shadow-xl">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                )}
              </div>
              
              <div className="space-y-1 flex-grow">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-sm leading-tight line-clamp-1 italic">{s.name}</h3>
                  <span className="text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-tighter">{s.major}</span>
                </div>
                <p className="text-xs text-zinc-500 font-medium italic">Angkatan {s.batch}</p>
              </div>

              <div className="flex gap-2 pt-2">
                {s.socialLinks?.instagram && (
                   <a href={s.socialLinks.instagram} target="_blank" rel="noreferrer" className="p-2 bg-zinc-800 rounded-lg hover:border-zinc-700 border border-transparent transition-all">
                     <Instagram className="w-4 h-4 text-zinc-400" />
                   </a>
                )}
                {s.socialLinks?.linkedin && (
                   <a href={s.socialLinks.linkedin} target="_blank" rel="noreferrer" className="p-2 bg-zinc-800 rounded-lg hover:border-zinc-700 border border-transparent transition-all">
                     <Linkedin className="w-4 h-4 text-zinc-400" />
                   </a>
                )}
                <div className="flex-grow" />
                <button title="Lihat Profil" className="p-2 bg-zinc-800 rounded-lg hover:bg-zinc-700 transition-colors">
                  <UserCircle className="w-4 h-4 text-zinc-400" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="py-24 text-center space-y-4 border-2 border-dashed border-zinc-900 rounded-[3rem]">
           <div className="w-16 h-16 bg-zinc-900 border border-zinc-800 rounded-2xl flex items-center justify-center mx-auto shadow-2xl">
             <Search className="w-8 h-8 text-zinc-800" />
           </div>
           <p className="text-zinc-500 font-mono italic uppercase tracking-widest text-xs font-bold">Tidak ada siswa yang ditemukan.</p>
        </div>
      )}
    </div>
  );
}

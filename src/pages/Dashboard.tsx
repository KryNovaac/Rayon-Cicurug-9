import React, { useState, useEffect } from 'react';
import { useAuth } from '../components/auth/AuthContext';
import { api } from '../lib/api';
import { UserCheck, Trash2, Edit3, Search, GraduationCap, ShieldAlert, Check, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Dashboard() {
  const { profile } = useAuth();
  const [students, setStudents] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const data = await api.get('/users');
      setStudents(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile && (profile.role === 'admin' || profile.role === 'teacher')) {
      fetchData();
    }
  }, [profile]);

  if (profile?.role === 'student') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <ShieldAlert className="w-16 h-16 text-yellow-500 mx-auto" />
          <h1 className="text-2xl font-bold italic tracking-tight">Akses Dibatasi</h1>
          <p className="text-zinc-500 italic">Hanya Admin dan Guru yang dapat mengakses dashboard pengelolaan.</p>
        </div>
      </div>
    );
  }

  const handleApprove = async (id: string) => {
    try {
      await api.put(`/users/${id}/approve`, {});
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteUser = async (id: string) => {
    if (confirm('Hapus akun ini secara permanen?')) {
      try {
        await api.del(`/users/${id}`);
        fetchData();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const toggleAlumni = async (id: string) => {
    try {
      await api.put(`/users/${id}/alumni`, {});
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.nis?.includes(searchTerm)
  );

  const pendingApprovals = students.filter(s => s.role === 'student' && !s.isApproved);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12 space-y-8 md:space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold italic tracking-tight">Dashboard Pengelolaan</h1>
          <p className="text-zinc-500 italic">Kelola data siswa, verifikasi pendaftaran, dan alumni.</p>
        </div>
        <div className="flex bg-zinc-900 border border-zinc-800 rounded-2xl p-4 gap-6 md:gap-8 w-full md:w-auto overflow-x-auto">
           <div className="text-center min-w-[100px]">
             <p className="text-[10px] md:text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">Total Siswa</p>
             <p className="text-xl md:text-2xl font-bold italic tracking-tight">{students.filter(s => s.role === 'student').length}</p>
           </div>
           <div className="h-10 w-px bg-zinc-800 shrink-0" />
           <div className="text-center min-w-[100px]">
             <p className="text-[10px] md:text-xs font-bold text-zinc-500 uppercase tracking-widest text-yellow-500 pl-1">Menunggu</p>
             <p className="text-xl md:text-2xl font-bold text-yellow-500 italic tracking-tight">{pendingApprovals.length}</p>
           </div>
        </div>
      </div>

      {/* Pending Approvals */}
      {pendingApprovals.length > 0 && (
        <div className="space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2 italic tracking-tight">
            <UserCheck className="w-5 h-5 text-yellow-500" /> Menunggu Persetujuan
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pendingApprovals.map(s => (
              <div key={s._id} className="bg-zinc-900 border border-zinc-800 rounded-3xl p-4 md:p-6 flex items-center justify-between group">
                <div className="flex items-center gap-3 md:gap-4 overflow-hidden">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-zinc-800 overflow-hidden shrink-0">
                    <img src={s.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${s.nis}`} alt="Avatar" className="w-full h-full object-cover" />
                  </div>
                  <div className="overflow-hidden">
                    <h3 className="font-bold text-sm italic truncate">{s.name}</h3>
                    <p className="text-[10px] text-zinc-500 font-mono italic truncate">NIS: {s.nis}</p>
                  </div>
                </div>
                <div className="flex gap-1.5 md:gap-2 shrink-0 ml-2">
                  <button onClick={() => handleApprove(s._id)} className="p-2 bg-green-500/10 text-green-500 rounded-xl hover:bg-green-500 hover:text-white transition-all">
                    <Check className="w-4 h-4" />
                  </button>
                  <button onClick={() => deleteUser(s._id)} className="p-2 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Student List Table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl md:rounded-3xl overflow-hidden">
        <div className="p-4 md:p-6 border-b border-zinc-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <h2 className="text-lg md:text-xl font-bold italic tracking-tight">Daftar Akun</h2>
          <div className="relative w-full md:w-80 font-mono italic">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama atau NIS..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-12 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-zinc-700 outline-none transition-all"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono">
            <thead className="bg-zinc-950/50 text-zinc-500 text-[10px] uppercase tracking-widest font-bold">
              <tr>
                <th className="px-6 py-4 italic">Nama & Identitas</th>
                <th className="px-6 py-4 italic">Jurusan</th>
                <th className="px-6 py-4 italic">Angkatan</th>
                <th className="px-6 py-4 italic">Status</th>
                <th className="px-6 py-4 text-right italic">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {filteredStudents.map((s) => (
                <tr key={s._id} className="hover:bg-zinc-800/30 transition-colors group italic">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-zinc-800 overflow-hidden ring-1 ring-zinc-700">
                        <img src={s.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${s.nis}`} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="text-sm font-bold italic">{s.name}</p>
                        <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-tighter">{s.role === 'admin' ? 'Admin / Guru' : `NIS: ${s.nis}`}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-zinc-400">{s.major || '-'}</td>
                  <td className="px-6 py-4 text-sm font-medium text-zinc-100">{s.batch || '-'}</td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider",
                      s.isApproved ? "bg-green-500/10 text-green-500" : "bg-yellow-500/10 text-yellow-500"
                    )}>
                      {s.role === 'admin' ? 'Admin' : (s.isApproved ? 'Disetujui' : 'Pending')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                       {s.role === 'student' && s.isApproved && (
                         <button 
                           onClick={() => toggleAlumni(s._id)}
                           className={cn("p-2 rounded-lg transition-all", s.isAlumni ? "text-zinc-100 bg-zinc-800" : "text-zinc-500 hover:text-zinc-100 hover:bg-zinc-800")}
                           title={s.isAlumni ? "Kembalikan ke Siswa Aktif" : "Jadikan Alumni"}
                         >
                           <GraduationCap className="w-4 h-4" />
                         </button>
                       )}
                       <button className="p-2 text-zinc-500 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition-all">
                        <Edit3 className="w-4 h-4" />
                       </button>
                       {s.role !== 'admin' && (
                        <button onClick={() => deleteUser(s._id)} className="p-2 text-zinc-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all">
                          <Trash2 className="w-4 h-4" />
                        </button>
                       )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {loading && (
          <div className="p-12 text-center text-zinc-500">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
            <p className="text-sm font-mono tracking-widest italic uppercase">Memuat data...</p>
          </div>
        )}
      </div>
    </div>
  );
}

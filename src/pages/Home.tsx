import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, GraduationCap, Users, Trophy, Image as ImageIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getBatchInfo } from '../lib/batchUtils';
import { api } from '../lib/api';

interface Member {
  id: string;
  name: string;
  role: string;
  batch?: number;
  major?: string;
  photoURL?: string;
  nis?: string;
}

export default function Home() {
  const batchInfo = getBatchInfo();
  const carouselRef = useRef<HTMLDivElement>(null);
  const studentCarouselRef = useRef<HTMLDivElement>(null);
  const [teachers, setTeachers] = useState<Member[]>([]);
  const [featuredStudents, setFeaturedStudents] = useState<Member[]>([]);
  const [constraints, setConstraints] = useState({ left: 0, right: 0 });
  const [studentConstraints, setStudentConstraints] = useState({ left: 0, right: 0 });

  const batchPhotos = {
    grade12: 'https://picsum.photos/seed/batch28/800/600',
    grade11: 'https://picsum.photos/seed/batch29/800/600',
    grade10: 'https://picsum.photos/seed/batch30/800/600',
  };

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const members: Member[] = await api.get('/public/members');
        setTeachers(members.filter(m => m.role === 'teacher' || m.role === 'admin'));
        setFeaturedStudents(members.filter(m => m.role === 'student'));
      } catch (err) {
        console.error('Failed to fetch members:', err);
      }
    };
    fetchMembers();
  }, []);

  useEffect(() => {
    // Recalculate constraints whenever data or window size changes
    const timer = setTimeout(() => {
      if (carouselRef.current) {
        const { scrollWidth, offsetWidth } = carouselRef.current;
        setConstraints({ left: Math.min(0, -(scrollWidth - offsetWidth)), right: 0 });
      }
      if (studentCarouselRef.current) {
        const { scrollWidth, offsetWidth } = studentCarouselRef.current;
        setStudentConstraints({ left: Math.min(0, -(scrollWidth - offsetWidth)), right: 0 });
      }
    }, 500); // Small delay to ensure DOM is ready
    return () => clearTimeout(timer);
  }, [teachers, featuredStudents]);

  return (
    <div className="flex flex-col">
      {/* ... Hero Section remains same ... */}
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/20 to-zinc-950 z-10" />
        <img 
          src="https://picsum.photos/seed/rayon/1920/1080" 
          alt="Rayon Background" 
          className="absolute inset-0 w-full h-full object-cover opacity-40"
          referrerPolicy="no-referrer"
        />
        
        <div className="relative z-20 text-center px-4 max-w-4xl mx-auto space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-800/50 border border-zinc-700 text-xs font-medium text-zinc-300 backdrop-blur-sm"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            Tahun Ajaran {batchInfo.schoolYear} • Semester {batchInfo.semester}
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight leading-tight"
          >
            Generasi Unggul <br /> 
            <span className="text-zinc-500">Rayon Cicurug 9</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-base sm:text-lg text-zinc-400 max-w-2xl mx-auto font-medium"
          >
            Wadah komunikasi, prestasi, dan kebersamaan seluruh siswa Rayon Cicurug 9 lintas angkatan.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/signup" className="w-full sm:w-auto px-8 py-4 bg-zinc-100 text-zinc-950 font-bold rounded-xl hover:bg-white transition-all flex items-center justify-center gap-2 group">
              Daftar Sekarang <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/achievements" className="w-full sm:w-auto px-8 py-4 bg-zinc-900 text-zinc-100 font-bold rounded-xl border border-zinc-800 hover:bg-zinc-800 transition-all text-center">
              Lihat Prestasi
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Batch Stats */}
      <section className="py-12 md:py-24 px-4 bg-zinc-950 dark:bg-zinc-950 light:bg-zinc-50 transition-colors relative">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          <div className="group rounded-3xl md:rounded-[2.5rem] bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 transition-all overflow-hidden flex flex-col">
            <div className="aspect-video w-full overflow-hidden">
               <img src={batchPhotos.grade12} alt="Batch 28" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
            </div>
            <div className="p-6 md:p-8">
              <h3 className="text-zinc-500 font-mono text-[10px] md:text-sm uppercase tracking-widest mb-2 font-semibold">Kelas 12</h3>
              <div className="text-2xl md:text-4xl font-bold mb-4">Angkatan {batchInfo.grade12}</div>
              <p className="text-zinc-400 text-xs md:text-sm italic">"Pelepasan & Kelulusan Segera"</p>
            </div>
          </div>
          <div className="group rounded-3xl md:rounded-[2.5rem] bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 transition-all overflow-hidden flex flex-col">
            <div className="aspect-video w-full overflow-hidden">
               <img src={batchPhotos.grade11} alt="Batch 29" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
            </div>
            <div className="p-6 md:p-8">
              <h3 className="text-zinc-500 font-mono text-[10px] md:text-sm uppercase tracking-widest mb-2 font-semibold">Kelas 11</h3>
              <div className="text-2xl md:text-4xl font-bold mb-4">Angkatan {batchInfo.grade11}</div>
              <p className="text-zinc-400 text-xs md:text-sm italic">"Tahun Kedisiplinan"</p>
            </div>
          </div>
          <div className="group rounded-3xl md:rounded-[2.5rem] bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 transition-all overflow-hidden flex flex-col">
            <div className="aspect-video w-full overflow-hidden">
               <img src={batchPhotos.grade10} alt="Batch 30" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
            </div>
            <div className="p-6 md:p-8">
              <h3 className="text-zinc-500 font-mono text-[10px] md:text-sm uppercase tracking-widest mb-2 font-semibold">Kelas 10</h3>
              <div className="text-2xl md:text-4xl font-bold mb-4">Angkatan {batchInfo.grade10}</div>
              <p className="text-zinc-400 text-xs md:text-sm italic">"Calon Pemimpin Baru"</p>
            </div>
          </div>
        </div>
      </section>

      {/* Keluarga Rayon Cicurug 9 - Animated Marquee Section */}
      <section className="py-24 md:py-32 bg-zinc-950 overflow-hidden relative">
        <div className="max-w-7xl mx-auto px-4 mb-16 text-center space-y-4">
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight italic">Keluarga Rayon Cicurug 9</h2>
          <p className="text-zinc-500 text-lg md:text-xl max-w-2xl mx-auto">
            Harmoni dalam keberagaman, disatukan oleh rasa kekeluargaan yang abadi.
          </p>
        </div>

        <div className="space-y-12 relative">
          {/* Row 1: Mixed (Teachers First + Random Students) */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center px-4 md:px-12">
               <h3 className="text-[10px] font-mono font-bold uppercase tracking-[0.4em] text-zinc-600">Keluarga Utama</h3>
            </div>
            <div className="flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
              <motion.div 
                animate={{ x: [0, -2000] }}
                transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
                className="flex gap-6 whitespace-nowrap py-4"
              >
                {/* Teachers first */}
                {[...teachers, ...featuredStudents, ...teachers, ...featuredStudents].map((member, idx) => (
                  <div key={`${member.id}-${idx}`} className="flex-shrink-0 w-64 md:w-80 group relative aspect-[4/5] rounded-[2rem] overflow-hidden bg-zinc-900 border border-zinc-800">
                    <img 
                      src={member.photoURL || (member.role === 'student' ? `https://api.dicebear.com/7.x/avataaars/svg?seed=${member.nis || member.name}` : `https://picsum.photos/seed/${member.id}/400/500`)} 
                      alt={member.name} 
                      loading="lazy"
                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />
                    <div className="absolute bottom-6 left-6 right-6">
                      <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-500">
                        {member.role === 'student' ? `Angkatan ${member.batch}` : (member.role === 'admin' ? 'Pembimbing Utama' : 'Pembimbing Rayon')}
                      </p>
                      <h4 className="text-lg font-bold text-white truncate">{member.name}</h4>
                    </div>
                  </div>
                ))}
              </motion.div>
            </div>
          </div>

          {/* Row 2: Angkatan 28 (R to L) */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center px-4 md:px-12">
               <h3 className="text-[10px] font-mono font-bold uppercase tracking-[0.4em] text-zinc-600">Angkatan {batchInfo.grade12}</h3>
            </div>
            <div className="flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
              <motion.div 
                animate={{ x: [0, -1500] }}
                transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                className="flex gap-6 whitespace-nowrap py-4"
              >
                {[...featuredStudents.filter(s => s.batch === batchInfo.grade12), ...featuredStudents.filter(s => s.batch === batchInfo.grade12)].map((student, idx) => (
                  <div key={`28-${student.id}-${idx}`} className="flex-shrink-0 w-48 md:w-56 p-4 rounded-3xl bg-zinc-900/50 border border-zinc-900 flex items-center gap-4">
                    <img 
                      src={student.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${student.name}`} 
                      className="w-12 h-12 rounded-xl object-cover" 
                      alt={student.name}
                      loading="lazy"
                    />
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-zinc-200 truncate">{student.name}</h4>
                      <p className="text-[10px] font-mono text-zinc-500 uppercase">{student.major || 'PPLG'}</p>
                    </div>
                  </div>
                ))}
                {featuredStudents.filter(s => s.batch === batchInfo.grade12).length === 0 && Array(10).fill(0).map((_, i) => (
                  <div key={i} className="flex-shrink-0 w-48 md:w-56 p-4 rounded-3xl bg-zinc-900/20 border border-zinc-900/50 flex items-center gap-4 animate-pulse">
                    <div className="w-12 h-12 rounded-xl bg-zinc-800" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-20 bg-zinc-800 rounded" />
                      <div className="h-2 w-12 bg-zinc-800 rounded" />
                    </div>
                  </div>
                ))}
              </motion.div>
            </div>
          </div>

          {/* Row 3: Angkatan 29 (R to L) */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center px-4 md:px-12">
               <h3 className="text-[10px] font-mono font-bold uppercase tracking-[0.4em] text-zinc-600">Angkatan {batchInfo.grade11}</h3>
            </div>
            <div className="flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
              <motion.div 
                animate={{ x: [-1500, 0] }} // This one goes Left to Right? User asked: "selanjutnya, kiri ke kanan"
                transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
                className="flex gap-6 whitespace-nowrap py-4"
              >
                {[...featuredStudents.filter(s => s.batch === batchInfo.grade11), ...featuredStudents.filter(s => s.batch === batchInfo.grade11)].map((student, idx) => (
                  <div key={`29-${student.id}-${idx}`} className="flex-shrink-0 w-48 md:w-56 p-4 rounded-3xl bg-zinc-900/50 border border-zinc-900 flex items-center gap-4">
                    <img 
                      src={student.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${student.name}`} 
                      className="w-12 h-12 rounded-xl object-cover" 
                      alt={student.name}
                      loading="lazy"
                    />
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-zinc-200 truncate">{student.name}</h4>
                      <p className="text-[10px] font-mono text-zinc-500 uppercase">{student.major || 'DKV'}</p>
                    </div>
                  </div>
                ))}
                {featuredStudents.filter(s => s.batch === batchInfo.grade11).length === 0 && Array(10).fill(0).map((_, i) => (
                  <div key={i} className="flex-shrink-0 w-48 md:w-56 p-4 rounded-3xl bg-zinc-900/20 border border-zinc-900/50 flex items-center gap-4 animate-pulse">
                    <div className="w-12 h-12 rounded-xl bg-zinc-800" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-20 bg-zinc-800 rounded" />
                      <div className="h-2 w-12 bg-zinc-800 rounded" />
                    </div>
                  </div>
                ))}
              </motion.div>
            </div>
          </div>

          {/* Row 4: Angkatan 30 (L to R) with Blur Overlay */}
          <div className="flex flex-col gap-4 relative">
            <div className="flex items-center px-4 md:px-12">
               <h3 className="text-[10px] font-mono font-bold uppercase tracking-[0.4em] text-zinc-600">Angkatan {batchInfo.grade10}</h3>
            </div>
            <div className="flex overflow-hidden [mask-image:linear-gradient(to_bottom,black_40%,transparent_100%)]">
              <motion.div 
                animate={{ x: [0, -1200] }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                className="flex gap-6 whitespace-nowrap py-4 pb-24"
              >
                {[...featuredStudents.filter(s => s.batch === batchInfo.grade10), ...featuredStudents.filter(s => s.batch === batchInfo.grade10)].map((student, idx) => (
                  <div key={`30-${student.id}-${idx}`} className="flex-shrink-0 w-48 md:w-56 p-4 rounded-3xl bg-zinc-900/50 border border-zinc-900 flex items-center gap-4">
                    <img 
                      src={student.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${student.name}`} 
                      className="w-12 h-12 rounded-xl object-cover" 
                      alt={student.name}
                      loading="lazy"
                    />
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-zinc-200 truncate">{student.name}</h4>
                      <p className="text-[10px] font-mono text-zinc-500 uppercase">{student.major || 'TJKT'}</p>
                    </div>
                  </div>
                ))}
                {featuredStudents.filter(s => s.batch === batchInfo.grade10).length === 0 && Array(10).fill(0).map((_, i) => (
                  <div key={i} className="flex-shrink-0 w-48 md:w-56 p-4 rounded-3xl bg-zinc-900/20 border border-zinc-900/50 flex items-center gap-4 animate-pulse">
                    <div className="w-12 h-12 rounded-xl bg-zinc-800" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-20 bg-zinc-800 rounded" />
                      <div className="h-2 w-12 bg-zinc-800 rounded" />
                    </div>
                  </div>
                ))}
              </motion.div>
            </div>
            
            {/* The Blur & See More Bottom Overlay */}
            <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-zinc-950 via-zinc-950/90 to-transparent flex items-center justify-center">
              <Link 
                to="/students" 
                className="group flex items-center gap-3 px-8 py-3 rounded-full border border-zinc-800 hover:border-zinc-700 transition-all text-sm font-bold italic text-zinc-400 hover:text-white"
              >
                <Users className="w-4 h-4" />
                Masuk ke Lingkaran Keluarga
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Access Menu */}
      <section className="py-12 md:py-24 px-4 max-w-7xl mx-auto w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/students" className="p-6 md:p-8 bg-zinc-900 rounded-2xl md:rounded-3xl border border-zinc-800 hover:bg-zinc-800 transition-all flex flex-col gap-4 md:gap-6 group">
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-zinc-100 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Users className="w-5 h-5 md:w-6 md:h-6 text-zinc-950" />
          </div>
          <div>
            <h3 className="text-base md:text-lg font-bold mb-1">Daftar Siswa</h3>
            <p className="text-xs md:text-sm text-zinc-400">Lihat profil dan angkatan siswa rayon.</p>
          </div>
        </Link>
        <Link to="/achievements" className="p-6 md:p-8 bg-zinc-900 rounded-2xl md:rounded-3xl border border-zinc-800 hover:bg-zinc-800 transition-all flex flex-col gap-4 md:gap-6 group">
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-zinc-100 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Trophy className="w-5 h-5 md:w-6 md:h-6 text-zinc-950" />
          </div>
          <div>
            <h3 className="text-base md:text-lg font-bold mb-1">Prestasi</h3>
            <p className="text-xs md:text-sm text-zinc-400">Kumpulan medali dan kebanggaan rayon.</p>
          </div>
        </Link>
        <Link to="/activities" className="p-6 md:p-8 bg-zinc-900 rounded-2xl md:rounded-3xl border border-zinc-800 hover:bg-zinc-800 transition-all flex flex-col gap-4 md:gap-6 group">
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-zinc-100 flex items-center justify-center group-hover:scale-110 transition-transform">
            <ImageIcon className="w-5 h-5 md:w-6 md:h-6 text-zinc-950" />
          </div>
          <div>
            <h3 className="text-base md:text-lg font-bold mb-1">Galeri Kegiatan</h3>
            <p className="text-xs md:text-sm text-zinc-400">Dokumentasi momen berharga kita.</p>
          </div>
        </Link>
        <div className="p-6 md:p-8 bg-zinc-100 rounded-2xl md:rounded-3xl flex flex-col gap-4 md:gap-6 group justify-between">
          <GraduationCap className="w-10 h-10 md:w-12 md:h-12 text-zinc-950" />
          <div className="space-y-3 md:space-y-4">
            <p className="text-zinc-950 font-bold leading-tight uppercase text-base md:text-lg italic">
              Seorang Siswa Rayon Cicurug 9?
            </p>
            <Link to="/signup" className="block text-center py-3 bg-zinc-950 text-white rounded-xl text-xs md:text-sm font-bold hover:bg-zinc-800 transition-colors">
              Segera Daftarkan Diri
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

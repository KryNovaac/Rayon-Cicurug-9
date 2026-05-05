import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('admin123', 10);
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@smkwikrama.sch.id' },
    update: {},
    create: {
      email: 'admin@smkwikrama.sch.id',
      nis: 'ADMIN',
      name: 'Super Admin',
      password: adminPassword,
      role: 'admin',
      isApproved: true,
      bio: 'Administrator sistem Rayon Cicurug 9',
    },
  });

  console.log({ admin });
  
  // Add a sample teacher if needed
  const teacherPassword = await bcrypt.hash('teacher123', 10);
  const teacher = await prisma.user.upsert({
    where: { email: 'pembimbing@smkwikrama.sch.id' },
    update: {},
    create: {
      email: 'pembimbing@smkwikrama.sch.id',
      nis: 'TEACHER',
      name: 'Ibu Guru Pembimbing',
      password: teacherPassword,
      role: 'teacher',
      isApproved: true,
      bio: 'Wali Kelas / Pembimbing Rayon Cicurug 9',
      photoURL: 'https://picsum.photos/seed/teacher1/400/500'
    },
  });

  console.log({ teacher });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import dotenv from 'dotenv';
import { prisma } from './src/lib/prisma.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Auth Middleware
const authenticate = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Unauthorized' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

const isAdminOrTeacher = async (req: any, res: any, next: any) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user || (user.role !== 'admin' && user.role !== 'teacher')) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    next();
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// --- Auth Routes ---
app.post('/api/auth/register', async (req, res) => {
  try {
    const { nis, name, email, password, batch, major } = req.body;
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { nis: nis || undefined }] }
    });
    if (existing) return res.status(400).json({ message: 'Email or NIS already registered' });

    // First user is admin
    const userCount = await prisma.user.count();
    const role = userCount === 0 ? 'admin' : 'student';
    const isApproved = userCount === 0;

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        nis,
        name,
        email,
        password: hashedPassword,
        batch: batch ? parseInt(batch) : undefined,
        major,
        role,
        isApproved
      }
    });
    res.status(201).json({ message: 'Registration successful. Waiting for approval.' });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;
    const user = await prisma.user.findFirst({
      where: { OR: [{ email: identifier }, { nis: identifier }] }
    });
    if (!user) return res.status(401).json({ message: 'User not found' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, name: user.name, role: user.role, isApproved: user.isApproved } });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/auth/me', authenticate, async (req: any, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });
    if (!user) return res.status(404).json({ message: 'User not found' });
    const { password, ...userData } = user;
    res.json(userData);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

app.put('/api/auth/profile', authenticate, async (req: any, res) => {
  try {
    const { name, bio, photoURL, socialLinks, password } = req.body;
    const currentData: any = {};
    if (name) currentData.name = name;
    if (bio !== undefined) currentData.bio = bio;
    if (photoURL !== undefined) currentData.photoURL = photoURL;
    if (socialLinks) currentData.socialLinks = socialLinks;
    if (password) currentData.password = await bcrypt.hash(password, 10);

    await prisma.user.update({
      where: { id: req.user.id },
      data: currentData
    });
    res.json({ message: 'Profile updated' });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

// --- Post Routes ---
app.get('/api/posts', async (req, res) => {
  try {
    const posts = await prisma.post.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(posts);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/posts', authenticate, async (req: any, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user?.isApproved) return res.status(403).json({ message: 'Account not approved' });

    const post = await prisma.post.create({
      data: {
        authorId: user.id,
        authorName: user.name,
        content: req.body.content,
        imageUrl: req.body.imageUrl,
      }
    });
    res.json(post);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/posts/:id/like', authenticate, async (req: any, res) => {
  try {
    const post = await prisma.post.findUnique({ where: { id: req.params.id } });
    if (!post) return res.status(404).json({ message: 'Post not found' });
    
    const userId = req.user.id;
    let newLikes = [...post.likes];
    if (newLikes.includes(userId)) {
      newLikes = newLikes.filter(id => id !== userId);
    } else {
      newLikes.push(userId);
    }
    
    const updatedPost = await prisma.post.update({
      where: { id: req.params.id },
      data: { likes: newLikes }
    });
    res.json(updatedPost);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

// --- Management Routes ---
app.get('/api/users', authenticate, isAdminOrTeacher, async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true, nis: true, name: true, email: true, role: true,
        isApproved: true, batch: true, major: true, isAlumni: true,
        bio: true, photoURL: true, socialLinks: true, createdAt: true
      }
    });
    res.json(users);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/public/members', async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      where: { isApproved: true },
      select: {
        id: true,
        name: true,
        role: true,
        batch: true,
        major: true,
        photoURL: true,
        nis: true
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(users);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

app.put('/api/users/:id/approve', authenticate, isAdminOrTeacher, async (req, res) => {
  try {
    await prisma.user.update({
      where: { id: req.params.id },
      data: { isApproved: true }
    });
    res.json({ message: 'User approved' });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

app.put('/api/users/:id/alumni', authenticate, isAdminOrTeacher, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (user) {
      await prisma.user.update({
        where: { id: user.id },
        data: { isAlumni: !user.isAlumni }
      });
    }
    res.json({ message: 'Status updated' });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

app.delete('/api/users/:id', authenticate, isAdminOrTeacher, async (req, res) => {
  try {
    await prisma.user.delete({ where: { id: req.params.id } });
    res.json({ message: 'User deleted' });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

// --- Content Routes ---
app.get('/api/achievements', async (req, res) => {
  try {
    const data = await prisma.achievement.findMany({
      orderBy: { date: 'desc' }
    });
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/achievements', authenticate, isAdminOrTeacher, async (req: any, res) => {
  try {
    const data = await prisma.achievement.create({
      data: { ...req.body, addedById: req.user.id }
    });
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/activities', async (req, res) => {
  try {
    const data = await prisma.activity.findMany({
      orderBy: { date: 'desc' }
    });
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/activities', authenticate, isAdminOrTeacher, async (req: any, res) => {
  try {
    const data = await prisma.activity.create({
      data: { ...req.body, addedById: req.user.id }
    });
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

// Vite/Prod handling
if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.join(__dirname, 'dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Start server only if not on Vercel
if (!process.env.VERCEL) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

export default app;

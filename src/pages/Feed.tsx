import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../components/auth/AuthContext';
import { api } from '../lib/api';
import { MessageSquare, Heart, Image as ImageIcon, Send, Loader2, User } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { id } from 'date-fns/locale';
import { cn } from '../lib/utils';

interface Post {
  _id: string;
  authorId: string;
  authorName: string;
  content: string;
  imageUrl?: string;
  likes: string[];
  createdAt: string;
}

export default function Feed() {
  const { profile } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchPosts = async () => {
    try {
      const data = await api.get('/posts');
      setPosts(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !profile) return;
    setLoading(true);

    try {
      await api.post('/posts', { content, imageUrl });
      setContent('');
      setImageUrl('');
      fetchPosts();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const toggleLike = async (postId: string) => {
    if (!profile) return;
    try {
      await api.post(`/posts/${postId}/like`, {});
      fetchPosts();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 md:py-12 space-y-6 md:space-y-8">
      {profile ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl md:rounded-3xl p-4 md:p-6 space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-zinc-500" /> Sampaikan Sesuatu
          </h2>
          <form onSubmit={handlePost} className="space-y-4">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`Apa yang ada di hatimu, ${profile?.name.split(' ')[0]}?`}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-zinc-700 outline-none transition-all resize-none min-h-[100px]"
            />
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="relative group">
                  <button type="button" className="p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-xl transition-all flex items-center gap-2 border border-zinc-800">
                    <ImageIcon className="w-5 h-5" /> <span className="text-xs font-semibold">Lampirkan Foto</span>
                  </button>
                  <div className="absolute top-full mt-2 left-0 w-64 bg-zinc-900 border border-zinc-800 p-3 rounded-2xl shadow-2xl opacity-0 invisible group-focus-within:opacity-100 group-focus-within:visible transition-all z-20">
                    <input 
                      type="text" 
                      placeholder="Tempel URL Foto di sini..." 
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-xs"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <button
                disabled={loading || !content.trim()}
                className="px-6 py-2.5 bg-zinc-100 text-zinc-950 font-bold rounded-xl hover:bg-white transition-all flex items-center gap-2 disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-4 h-4" /> Kirim</>}
              </button>
            </div>
            {imageUrl && (
              <div className="mt-4 rounded-2xl overflow-hidden border border-zinc-800 max-h-48">
                <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
              </div>
            )}
          </form>
        </div>
      ) : (
        <div className="bg-zinc-900/50 border border-zinc-800 border-dashed rounded-3xl p-8 text-center space-y-4">
           <MessageSquare className="w-12 h-12 text-zinc-800 mx-auto" />
           <p className="text-zinc-500 font-medium">Anda dapat melihat kiriman komunitas, namun perlu <Link to="/login" className="text-zinc-100 underline underline-offset-4">Login</Link> untuk berinteraksi.</p>
        </div>
      )}

      <div className="space-y-6">
        {posts.map((post) => (
          <div key={post._id} className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-zinc-800 ring-2 ring-zinc-800 flex items-center justify-center">
                   <User className="w-5 h-5 text-zinc-500" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">{post.authorName}</h3>
                  <p className="text-[10px] text-zinc-500 font-mono uppercase">
                    {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true, locale: id })}
                  </p>
                </div>
              </div>
            </div>
            <div className="px-4 pb-4 space-y-4">
              <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">{post.content}</p>
              {post.imageUrl && (
                <div className="rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950">
                   <img src={post.imageUrl} alt="Post" className="w-full h-auto" referrerPolicy="no-referrer" />
                </div>
              )}
              <div className="flex items-center gap-4 pt-2">
                <button
                  onClick={() => toggleLike(post._id)}
                  className={cn(
                    "flex items-center gap-2 text-sm font-bold transition-all px-3 py-1.5 rounded-full border",
                    post.likes.includes(profile?._id || '') 
                      ? "bg-pink-500/10 border-pink-500/20 text-pink-500" 
                      : "border-zinc-800 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800"
                  )}
                >
                  <Heart className={cn("w-4 h-4", post.likes.includes(profile?._id || '') && "fill-current")} />
                  {post.likes.length}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
